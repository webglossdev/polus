/* eslint-disable */
// Globe — Originkit

"use client";

import { memo, useEffect, useRef, useState, type CSSProperties } from "react";
import {
  Scene,
  PerspectiveCamera,
  WebGLRenderer,
  SphereGeometry,
  MeshBasicMaterial,
  Color,
  Mesh,
  Group,
  InstancedMesh,
  Matrix4,
  Raycaster,
  Vector2,
  TubeGeometry,
  CatmullRomCurve3,
  Vector3,
  CanvasTexture,
  Fog,
  RingGeometry,
  DoubleSide,
  FrontSide,
  ShaderMaterial,
  AdditiveBlending,
} from "three";
import { geoEquirectangular, geoPath } from "d3-geo";

type Rgba = { r: number; g: number; b: number; a: number };

function parseColorToRgba(input: string): Rgba {
  if (!input || input.trim() === "") return { r: 0, g: 0, b: 0, a: 0 };
  const str = input.trim();
  const rgbaMatch = str.match(
    /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)/i
  );
  if (rgbaMatch) {
    const r = Math.max(0, Math.min(255, parseFloat(rgbaMatch[1]))) / 255;
    const g = Math.max(0, Math.min(255, parseFloat(rgbaMatch[2]))) / 255;
    const b = Math.max(0, Math.min(255, parseFloat(rgbaMatch[3]))) / 255;
    const a =
      rgbaMatch[4] !== undefined
        ? Math.max(0, Math.min(1, parseFloat(rgbaMatch[4])))
        : 1;
    return { r, g, b, a };
  }
  const hex = str.replace(/^#/, "");
  if (hex.length === 8) {
    return {
      r: parseInt(hex.slice(0, 2), 16) / 255,
      g: parseInt(hex.slice(2, 4), 16) / 255,
      b: parseInt(hex.slice(4, 6), 16) / 255,
      a: parseInt(hex.slice(6, 8), 16) / 255,
    };
  }
  if (hex.length === 6) {
    return {
      r: parseInt(hex.slice(0, 2), 16) / 255,
      g: parseInt(hex.slice(2, 4), 16) / 255,
      b: parseInt(hex.slice(4, 6), 16) / 255,
      a: 1,
    };
  }
  if (hex.length === 4) {
    return {
      r: parseInt(hex[0] + hex[0], 16) / 255,
      g: parseInt(hex[1] + hex[1], 16) / 255,
      b: parseInt(hex[2] + hex[2], 16) / 255,
      a: parseInt(hex[3] + hex[3], 16) / 255,
    };
  }
  if (hex.length === 3) {
    return {
      r: parseInt(hex[0] + hex[0], 16) / 255,
      g: parseInt(hex[1] + hex[1], 16) / 255,
      b: parseInt(hex[2] + hex[2], 16) / 255,
      a: 1,
    };
  }
  return { r: 0, g: 0, b: 0, a: 1 };
}

function mapLinear(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
): number {
  if (inMax === inMin) return outMin;
  const t = (value - inMin) / (inMax - inMin);
  return outMin + t * (outMax - outMin);
}

function mapSpeedUiToInternal(ui: number): number {
  if (ui === 0) return 0;
  const clamped = Math.max(0, Math.min(10, ui));
  return mapLinear(clamped, 0, 10, 0, 0.9);
}
function mapDensityUiToSpacing(ui: number): number {
  const clamped = Math.max(1, Math.min(10, ui));
  return mapLinear(clamped, 1, 10, 24, 8);
}
function mapScaleUiToMultiplier(ui: number): number {
  const clamped = Math.max(1, Math.min(20, ui));
  return mapLinear(clamped, 1, 20, 0.2, 2);
}
function mapDotSizeUiToMultiplier(ui: number): number {
  const clamped = Math.max(1, Math.min(10, ui));
  return mapLinear(clamped, 1, 10, 0.1, 0.5);
}
function mapMarkerDotSizeUiToMultiplier(ui: number): number {
  const clamped = Math.max(0, Math.min(100, ui));
  return mapLinear(clamped, 0, 100, 0.1, 2.5);
}
function normalizeSmoothing(ui: number): number {
  return Math.max(0, Math.min(1, ui / 10));
}
function mapDragSpeedUiToSensitivity(ui: number): number {
  return mapLinear(Math.max(0, Math.min(10, ui)), 0, 10, 0.001, 0.02);
}
function mapDetailToStepSize(ui: number): number {
  const clamped = Math.max(1, Math.min(10, ui));
  return mapLinear(clamped, 1, 10, 10, 1);
}

function simplifyRing(ring: number[][], detail: number): number[][] {
  if (ring.length < 2) return ring;
  if (detail >= 10) return ring;
  const stepSize = Math.max(1, Math.floor(mapDetailToStepSize(detail)));
  const simplified: number[][] = [];
  simplified.push(ring[0]);
  for (let i = stepSize; i < ring.length - 1; i += stepSize) {
    const idx = Math.min(i, ring.length - 1);
    simplified.push(ring[idx]);
  }
  const lastPoint = ring[ring.length - 1];
  const firstPoint = ring[0];
  const isClosed =
    Math.abs(lastPoint[0] - firstPoint[0]) < 1e-4 &&
    Math.abs(lastPoint[1] - firstPoint[1]) < 1e-4;
  if (!isClosed) {
    simplified.push(lastPoint);
  }
  return simplified.length >= 2 ? simplified : ring;
}

function latLngToPosition(
  lat: number,
  lng: number
): { x: number; y: number; z: number } {
  const latRad = lat * (Math.PI / 180);
  const lngRad = lng * (Math.PI / 180);
  const x = Math.cos(latRad) * Math.sin(lngRad);
  const y = Math.sin(latRad);
  const z = Math.cos(latRad) * Math.cos(lngRad);
  return { x, y, z };
}

export interface GlobeMarker {
  lat: number;
  lng: number;
  active?: boolean;
  color?: string;
  weight?: number;
  label?: string;
}
export interface GlobeArc {
  from: { lat: number; lng: number };
  to: { lat: number; lng: number };
  primary?: boolean;
}
export interface GlobeRegionAffinity {
  lat: number;
  lng: number;
  affinity: number;
}
export interface GlobeMarkerConfig {
  markers: GlobeMarker[];
  color: string;
  size: number;
  activeColor?: string;
}
export interface GlobeDotsConfig {
  color: string;
  size: number;
  density: number;
  allDots: boolean;
}
export interface GlobeProps {
  speed?: number;
  smoothing?: number;
  dots?: GlobeDotsConfig;
  fill?: "dots" | "solid";
  fillColor?: string;
  scale?: number;
  stopOnHover?: boolean;
  markerConfig?: GlobeMarkerConfig;
  markers?: GlobeMarker[];
  arcs?: GlobeArc[];
  regions?: GlobeRegionAffinity[];
  direction?: "left" | "right";
  initialLatitude?: number;
  initialLongitude?: number;
  focusCoords?: { lat: number; lng: number } | null;
  oceanColor?: string;
  outlineColor?: string;
  showOutline?: boolean;
  graticuleColor?: string;
  showGrid?: boolean;
  outlineWidth?: number;
  dragSpeed?: number;
  detail?: number;
  style?: CSSProperties;
  className?: string;
}

const DEFAULT_DOTS: GlobeDotsConfig = {
  color: "rgba(92, 108, 134, 0.45)",
  size: 2.3,
  density: 5,
  allDots: false,
};

const DEFAULT_MARKER_CONFIG: GlobeMarkerConfig = {
  markers: [
    { lat: -15.79, lng: -47.88 },
    { lat: 43.21, lng: -71.54 },
    { lat: 40.71, lng: -74.01 },
    { lat: 23.13, lng: -82.36 },
    { lat: 51.51, lng: -0.13 },
    { lat: 47.5, lng: 19.04 },
    { lat: 52.52, lng: 13.4 },
    { lat: 59.33, lng: 18.07 },
    { lat: 12.37, lng: -1.52 },
    { lat: 37.05, lng: 41.22 },
    { lat: 22.32, lng: 114.17 },
    { lat: 35.68, lng: 139.65 },
    { lat: -33.87, lng: 151.21 },
  ],
  color: "#5A6B84",
  activeColor: "#9AC2EC",
  size: 38,
};

function __OriginkitBase_Globe({
  speed = 0.45,
  smoothing = 8,
  dots = DEFAULT_DOTS,
  fill = "dots",
  fillColor = "#ffffff",
  scale = 8.6,
  stopOnHover = true,
  markerConfig = DEFAULT_MARKER_CONFIG,
  markers,
  arcs,
  regions,
  direction = "left",
  initialLatitude = 32,
  initialLongitude = 68,
  focusCoords = null,
  oceanColor = "#060910",
  outlineColor = "#5B7296",
  showOutline = true,
  graticuleColor = "rgba(148, 178, 224, 0.14)",
  showGrid = true,
  outlineWidth = 1.25,
  dragSpeed = 5,
  detail = 5,
  style,
  className,
}: GlobeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pinHostRef = useRef<HTMLDivElement>(null);
  const targetRotationRef = useRef<{ x: number; y: number } | null>(null);
  const kickAnimationRef = useRef<(() => void) | null>(null);
  const redrawMarkersRef = useRef<((lat?: number, lng?: number) => void) | null>(null);
  const redrawChoroplethRef = useRef<(() => void) | null>(null);
  const projectPinsRef = useRef<(() => void) | null>(null);
  const focusCoordsRef = useRef(focusCoords);
  focusCoordsRef.current = focusCoords;
  const markersRef = useRef(markers);
  markersRef.current = markers;
  const arcsRef = useRef(arcs);
  arcsRef.current = arcs;
  const regionsRef = useRef(regions);
  regionsRef.current = regions;
  const [, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const dotColor = dots.color;
  const dotSize = dots.size;
  const density = dots.density;
  const allDots = dots.allDots;
  const gridWidth = 0.45;
  const smoothingN = normalizeSmoothing(smoothing);

  const baseRotationSpeed = mapSpeedUiToInternal(speed);
  const rotationSpeed =
    direction === "left" ? -baseRotationSpeed : baseRotationSpeed;
  const dotSpacing = mapDensityUiToSpacing(density);
  const dotSizeMultiplier = mapDotSizeUiToMultiplier(dotSize);
  const markerRadiusMultiplier = mapMarkerDotSizeUiToMultiplier(
    markerConfig.size
  );
  const scaleMultiplier = mapScaleUiToMultiplier(scale);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const containerWidth =
      container.clientWidth || container.offsetWidth || 800;
    const containerHeight =
      container.clientHeight || container.offsetHeight || 600;

    const scene = new Scene();
    const camera = new PerspectiveCamera(
      50,
      containerWidth / containerHeight,
      0.1,
      1e3
    );
    const baseRadius = 1;
    const globeRadius = baseRadius * scaleMultiplier;
    const cameraDistance = 2.5 / scaleMultiplier;
    camera.position.set(0, 0, cameraDistance);
    camera.lookAt(0, 0, 0);

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setError("WebGL context unavailable");
      setIsLoading(false);
      return;
    }
    renderer.setSize(containerWidth, containerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = "srgb";
    const canvas = renderer.domElement;
    canvas.style.position = "absolute";
    canvas.style.inset = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.opacity = "0";
    canvas.style.visibility = "hidden";
    container.appendChild(canvas);

    const resolvedOceanColor = oceanColor;
    const resolvedOutlineColor = outlineColor;
    const resolvedDotColor = dotColor;
    const resolvedMarkerColor = markerConfig.color;
    const resolvedGraticuleColor = graticuleColor;
    const resolvedFillColor = fillColor;
    const oceanRgba = parseColorToRgba(resolvedOceanColor);
    const outlineRgba = parseColorToRgba(resolvedOutlineColor);
    const dotRgba = parseColorToRgba(resolvedDotColor);
    const markerRgba = parseColorToRgba(resolvedMarkerColor);
    const graticuleRgba = parseColorToRgba(resolvedGraticuleColor);
    const fillRgba = parseColorToRgba(resolvedFillColor);
    void markerRgba;

    const oceanGeometry = new SphereGeometry(globeRadius * 0.992, 64, 64);
    const oceanColorObj = resolvedOceanColor
      ? new Color(resolvedOceanColor)
      : new Color("#0A0E17");
    void oceanRgba;
    scene.fog = new Fog(
      oceanColorObj,
      Math.max(0.1, cameraDistance + globeRadius * 0.25),
      cameraDistance + globeRadius * 1.95
    );
    const oceanMaterial = new ShaderMaterial({
      uniforms: {
        uCoreColor: { value: oceanColorObj },
        uRimColor: { value: new Color("#1D304C") },
      },
      vertexShader: `
        varying vec3 vViewNormal;
        varying vec3 vViewPos;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewNormal = normalize(normalMatrix * normal);
          vViewPos = -mvPos.xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uCoreColor;
        uniform vec3 uRimColor;
        varying vec3 vViewNormal;
        varying vec3 vViewPos;
        void main() {
          vec3 N = normalize(vViewNormal);
          vec3 V = normalize(vViewPos);
          float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.5);
          float light = 0.82 + 0.18 * clamp(dot(N, normalize(vec3(-0.35, 0.45, 0.82))), 0.0, 1.0);
          vec3 col = mix(uCoreColor, uRimColor, fresnel * 0.65) * light;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
      polygonOffset: true,
      polygonOffsetFactor: 2,
      polygonOffsetUnits: 2,
    });
    const oceanMesh = new Mesh(oceanGeometry, oceanMaterial);
    scene.add(oceanMesh);

    const atmosphereGeometry = new SphereGeometry(globeRadius * 1.018, 64, 64);
    const atmosphereMaterial = new ShaderMaterial({
      uniforms: {
        uGlowColor: { value: new Color("#8CB4E0") },
      },
      vertexShader: `
        varying vec3 vViewNormal;
        varying vec3 vViewPos;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewNormal = normalize(normalMatrix * normal);
          vViewPos = -mvPos.xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uGlowColor;
        varying vec3 vViewNormal;
        varying vec3 vViewPos;
        void main() {
          vec3 N = normalize(vViewNormal);
          vec3 V = normalize(vViewPos);
          float alpha = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 5.2) * 0.26;
          gl_FragColor = vec4(uGlowColor, alpha);
        }
      `,
      side: FrontSide,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    const atmosphereMesh = new Mesh(atmosphereGeometry, atmosphereMaterial);
    scene.add(atmosphereMesh);

    let globeOutlineMesh: Mesh | null = null;
    if (showOutline && outlineColor && outlineRgba.a > 0) {
      const ratio = Math.min(0.95, globeRadius / cameraDistance);
      const horizonR = globeRadius * Math.sqrt(Math.max(0.05, 1 - ratio * ratio)) * 1.003;
      const horizonZ = globeRadius * ratio + 0.008;
      const outlinePoints: Vector3[] = [];
      const segments = 128;
      for (let i = 0; i < segments; i++) {
        const angle = (i / segments) * Math.PI * 2;
        outlinePoints.push(
          new Vector3(Math.cos(angle) * horizonR, Math.sin(angle) * horizonR, horizonZ)
        );
      }
      if (outlinePoints.length >= 3) {
        const rimMaterial = new MeshBasicMaterial({
          color: new Color("#8CB4E0"),
          transparent: true,
          opacity: 0.36,
          fog: false,
        });
        const curve = new CatmullRomCurve3(outlinePoints, true);
        const tubeGeometry = new TubeGeometry(curve, segments, 0.0014, 8, true);
        globeOutlineMesh = new Mesh(tubeGeometry, rimMaterial);
        scene.add(globeOutlineMesh);
      }
    }

    const continentOutlineGroup = new Group();

    const graticuleGroup = new Group();
    if (showGrid && resolvedGraticuleColor && graticuleRgba.a > 0) {
      const graticuleColorObj = new Color(graticuleRgba.r, graticuleRgba.g, graticuleRgba.b);
      const graticuleMaterial = new MeshBasicMaterial({
        color: graticuleColorObj,
        transparent: graticuleRgba.a < 1 || graticuleRgba.a === 0,
        opacity: graticuleRgba.a,
      });
      const gridSpacing = 15;
      for (let lat = -90; lat <= 90; lat += gridSpacing) {
        const positions: number[] = [];
        const segments = 64;
        for (let i = 0; i <= segments; i++) {
          const lng = (i / segments) * 360 - 180;
          const pos = latLngToPosition(lat, lng);
          const gridR = globeRadius * 1.001;
          positions.push(
            pos.x * gridR,
            pos.y * gridR,
            pos.z * gridR
          );
        }
        if (positions && positions.length >= 6) {
          const points: Vector3[] = [];
          for (let i = 0; i < positions.length; i += 3) {
            points.push(
              new Vector3(positions[i], positions[i + 1], positions[i + 2])
            );
          }
          if (points.length >= 2) {
            const curve = new CatmullRomCurve3(points);
            const radius = (gridWidth / 10) * 0.01;
            const tubeGeometry = new TubeGeometry(
              curve,
              points.length * 2,
              radius,
              8,
              false
            );
            const tubeMesh = new Mesh(tubeGeometry, graticuleMaterial);
            tubeMesh.renderOrder = 0;
            graticuleGroup.add(tubeMesh);
          }
        }
      }
      for (let lng = -180; lng < 180; lng += gridSpacing) {
        const positions: number[] = [];
        const segments = 64;
        for (let i = 0; i <= segments; i++) {
          const lat = (i / segments) * 180 - 90;
          const pos = latLngToPosition(lat, lng);
          const gridR = globeRadius * 1.001;
          positions.push(
            pos.x * gridR,
            pos.y * gridR,
            pos.z * gridR
          );
        }
        if (positions && positions.length >= 6) {
          const points: Vector3[] = [];
          for (let i = 0; i < positions.length; i += 3) {
            points.push(
              new Vector3(positions[i], positions[i + 1], positions[i + 2])
            );
          }
          if (points.length >= 2) {
            const curve = new CatmullRomCurve3(points);
            const radius = (gridWidth / 10) * 0.01;
            const tubeGeometry = new TubeGeometry(
              curve,
              points.length * 2,
              radius,
              8,
              false
            );
            const tubeMesh = new Mesh(tubeGeometry, graticuleMaterial);
            tubeMesh.renderOrder = 0;
            graticuleGroup.add(tubeMesh);
          }
        }
      }
    }

    let dotInstances: InstancedMesh | Mesh | null = null;
    let landDotUnits: Vector3[] = [];
    let markerMeshes: Mesh[] = [];
    let arcMeshes: Mesh[] = [];
    let pinTargets: Array<{ pos: Vector3; label: string; active: boolean }> = [];
    let cancelled = false;

    const updateChoropleth = () => {
      if (!(dotInstances instanceof InstancedMesh) || landDotUnits.length === 0) return;
      const regs = regionsRef.current ?? [];
      const regVecs = regs.map((r) => {
        const p = latLngToPosition(r.lat, r.lng);
        return {
          vec: new Vector3(p.x, p.y, p.z).normalize(),
          affinity: Math.max(0, Math.min(1, r.affinity)),
        };
      });
      const highCol = new Color("#42D4C1");
      const midCol = new Color("#4E617D");
      const lowCol = new Color("#C48447");
      const baseFallback = resolvedDotColor ? new Color(resolvedDotColor) : midCol;
      const tmp = new Color();

      for (let i = 0; i < landDotUnits.length; i++) {
        if (regVecs.length === 0) {
          dotInstances.setColorAt(i, baseFallback);
          continue;
        }
        const dotV = landDotUnits[i];
        let wSum = 0.04;
        let aSum = 0.04 * 0.5;
        for (let r = 0; r < regVecs.length; r++) {
          const rv = regVecs[r];
          const d = dotV.distanceTo(rv.vec);
          const w = Math.exp(-(d * d) / 0.24);
          wSum += w;
          aSum += w * rv.affinity;
        }
        const rawAff = aSum / wSum;
        const contrasted = Math.max(0, Math.min(1, (rawAff - 0.5) * 1.65 + 0.5));
        if (contrasted >= 0.5) {
          tmp.copy(midCol).lerp(highCol, (contrasted - 0.5) * 2);
        } else {
          tmp.copy(lowCol).lerp(midCol, contrasted * 2);
        }
        dotInstances.setColorAt(i, tmp);
      }
      if (dotInstances.instanceColor) {
        dotInstances.instanceColor.needsUpdate = true;
      }
      renderer.render(scene, camera);
    };
    redrawChoroplethRef.current = updateChoropleth;

    const loadWorldData = async () => {
      try {
        setIsLoading(true);
        const base = import.meta.env.BASE_URL ?? "/";
        const localUrl = `${base.endsWith("/") ? base : `${base}/`}ne_50m_land.json`;
        let response: Response;
        try {
          response = await fetch(localUrl);
          if (!response.ok) throw new Error("Local land data missing");
        } catch {
          response = await fetch(
            "https://raw.githubusercontent.com/martynafford/natural-earth-geojson/refs/heads/master/50m/physical/ne_50m_land.json"
          );
        }
        if (!response.ok) throw new Error("Failed to load land data");
        const landFeatures = await response.json();
        if (cancelled) return;

        while (continentOutlineGroup.children.length > 0) {
          continentOutlineGroup.remove(continentOutlineGroup.children[0]);
        }
        if (showOutline && outlineColor && outlineRgba.a > 0) {
          const outlineColorObj = new Color(resolvedOutlineColor);
          const outlineMaterial = new MeshBasicMaterial({
            color: outlineColorObj,
            transparent: outlineRgba.a < 1,
            opacity: outlineRgba.a,
            depthTest: true,
            depthWrite: true,
          });
          const projection = geoEquirectangular();
          const pathGenerator = geoPath().projection(projection);
          landFeatures.features.forEach((feature: any) => {
            const featureType =
              feature.properties?.featurecla || feature.properties?.type || "";
            const featureName = feature.properties?.name || "";
            if (
              featureType.toLowerCase().includes("graticule") ||
              featureType.toLowerCase().includes("grid") ||
              featureType.toLowerCase().includes("line") ||
              featureName.toLowerCase().includes("graticule") ||
              featureName.toLowerCase().includes("grid") ||
              featureName.toLowerCase().includes("line")
            ) {
              return;
            }
            const pathString = pathGenerator(feature);
            if (!pathString) return;
            const commands = pathString.match(/[ML][^MLZ]*/g) || [];
            if (commands.length === 0) return;

            const geometry = feature.geometry;
            if (!geometry || !geometry.coordinates) return;

            const processRing = (ring: number[][]) => {
              if (ring.length < 2) return;
              const simplifiedRing = simplifyRing(ring, detail);
              const positions: number[] = [];
              simplifiedRing.forEach((coord) => {
                const [lng, lat] = coord;
                const pos = latLngToPosition(lat, lng);
                const outlineR = globeRadius * 1.003;
                positions.push(
                  pos.x * outlineR,
                  pos.y * outlineR,
                  pos.z * outlineR
                );
              });
              if (positions && positions.length >= 6) {
                const points: Vector3[] = [];
                for (let i = 0; i < positions.length; i += 3) {
                  points.push(
                    new Vector3(positions[i], positions[i + 1], positions[i + 2])
                  );
                }
                if (
                  points.length > 0 &&
                  points[0].distanceTo(points[points.length - 1]) > 0.001
                ) {
                  points.push(points[0].clone());
                }
                if (points.length >= 2) {
                  const curve = new CatmullRomCurve3(points);
                  const radius = (outlineWidth / 10) * 0.01;
                  const tubeGeometry = new TubeGeometry(
                    curve,
                    points.length * 2,
                    radius,
                    8,
                    false
                  );
                  const tubeMesh = new Mesh(tubeGeometry, outlineMaterial);
                  tubeMesh.renderOrder = 0;
                  continentOutlineGroup.add(tubeMesh);
                }
              }
            };
            if (
              geometry.type === "Polygon" &&
              geometry.coordinates.length > 0
            ) {
              processRing(geometry.coordinates[0]);
            } else if (geometry.type === "MultiPolygon") {
              geometry.coordinates.forEach((polygon: any) => {
                if (polygon.length > 0) {
                  processRing(polygon[0]);
                }
              });
            }
          });
        }

        const bitmapWidth = 2048;
        const bitmapHeight = 1024;
        const offscreenCanvas = document.createElement("canvas");
        offscreenCanvas.width = bitmapWidth;
        offscreenCanvas.height = bitmapHeight;
        const ctx = offscreenCanvas.getContext("2d", {
          willReadFrequently: true,
        });
        if (!ctx) throw new Error("Canvas not supported");
        const projection = geoEquirectangular().fitSize(
          [bitmapWidth, bitmapHeight],
          { type: "Sphere" } as any
        );
        const pathGenerator = geoPath().projection(projection).context(ctx);
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, bitmapWidth, bitmapHeight);
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        landFeatures.features.forEach((feature: any) => {
          pathGenerator(feature);
        });
        ctx.fill();
        const imageData = ctx.getImageData(0, 0, bitmapWidth, bitmapHeight);
        const pixels = imageData.data;
        const isOnLand = (lng: number, lat: number) => {
          const x =
            Math.round(((lng + 180) / 360) * bitmapWidth) % bitmapWidth;
          const y = Math.round(((90 - lat) / 180) * bitmapHeight);
          const clampedY = Math.max(0, Math.min(bitmapHeight - 1, y));
          const idx = (clampedY * bitmapWidth + x) * 4;
          return pixels[idx] > 128;
        };

        if (fill === "solid") {
          const texW = 1024;
          const texH = 512;
          const fillCanvas = document.createElement("canvas");
          fillCanvas.width = texW;
          fillCanvas.height = texH;
          const fctx = fillCanvas.getContext("2d")!;
          const img = fctx.createImageData(texW, texH);
          const data = img.data;
          const fr = Math.round(fillRgba.r * 255);
          const fg = Math.round(fillRgba.g * 255);
          const fb = Math.round(fillRgba.b * 255);
          const fa = Math.round((fillRgba.a || 1) * 255);
          for (let ty = 0; ty < texH; ty++) {
            for (let tx = 0; tx < texW; tx++) {
              const u = tx / texW;
              const v = ty / texH;
              let lng = (u - 0.25) * 360;
              lng = ((((lng + 180) % 360) + 360) % 360) - 180;
              const lat = (v - 0.5) * 180;
              const onLand = allDots || isOnLand(lng, lat);
              const idx = (ty * texW + tx) * 4;
              if (onLand) {
                data[idx] = fr;
                data[idx + 1] = fg;
                data[idx + 2] = fb;
                data[idx + 3] = fa;
              } else {
                data[idx + 3] = 0;
              }
            }
          }
          fctx.putImageData(img, 0, 0);
          const fillTexture = new CanvasTexture(fillCanvas);
          fillTexture.flipY = false;
          fillTexture.needsUpdate = true;
          const fillGeometry = new SphereGeometry(
            globeRadius * 1.002,
            64,
            64
          );
          const fillMaterial = new MeshBasicMaterial({
            map: fillTexture,
            transparent: true,
          });
          dotInstances = new Mesh(fillGeometry, fillMaterial);
          globeGroup.add(dotInstances);
        } else {
          const dotCoordinates: number[][] = [];
          const totalSamples = Math.round(mapLinear(density, 1, 10, 4000, 15500));
          const goldenAngle = Math.PI * (3 - Math.sqrt(5));
          for (let i = 0; i < totalSamples; i++) {
            const y = 1 - ((i + 0.5) / totalSamples) * 2;
            const theta = i * goldenAngle;
            const lat = Math.asin(Math.max(-1, Math.min(1, y))) * (180 / Math.PI);
            const lng = (Math.atan2(Math.sin(theta), Math.cos(theta)) * 180) / Math.PI;
            if (allDots || isOnLand(lng, lat)) {
              dotCoordinates.push([lng, lat]);
            }
          }

          if (dotCoordinates.length > 0) {
            const dotGeometry = new SphereGeometry(
              0.0105 * dotSizeMultiplier,
              5,
              5
            );
            const dotMaterial = new MeshBasicMaterial({
              color: new Color("#FFFFFF"),
              transparent: true,
              opacity: 0.74,
            });
            const instanced = new InstancedMesh(
              dotGeometry,
              dotMaterial,
              dotCoordinates.length
            );
            const matrix = new Matrix4();
            const dotR = globeRadius * 1.006;
            landDotUnits = [];
            for (let i = 0; i < dotCoordinates.length; i++) {
              const [lng, lat] = dotCoordinates[i];
              const pos = latLngToPosition(lat, lng);
              landDotUnits.push(new Vector3(pos.x, pos.y, pos.z).normalize());
              matrix.makeScale(1, 1, 1);
              matrix.setPosition(
                pos.x * dotR,
                pos.y * dotR,
                pos.z * dotR
              );
              instanced.setMatrixAt(i, matrix);
            }
            instanced.instanceMatrix.needsUpdate = true;
            dotInstances = instanced;
            globeGroup.add(dotInstances);
            updateChoropleth();
          }
        }

        updateMarkers(focusCoordsRef.current?.lat, focusCoordsRef.current?.lng);
        renderer.render(scene, camera);
        projectPinsRef.current?.();
        canvas.style.opacity = "1";
        canvas.style.visibility = "visible";
        setIsLoading(false);
      } catch {
        if (!cancelled) {
          setError("Failed to load land map data");
          setIsLoading(false);
        }
      }
    };

    const updateMarkers = (activeLat?: number, activeLng?: number) => {
      markerMeshes.forEach((mesh) => {
        globeGroup.remove(mesh);
        mesh.geometry.dispose();
        (mesh.material as MeshBasicMaterial).dispose();
      });
      markerMeshes = [];
      arcMeshes.forEach((mesh) => {
        globeGroup.remove(mesh);
        mesh.geometry.dispose();
        (mesh.material as MeshBasicMaterial).dispose();
      });
      arcMeshes = [];

      const baseMarkers = markersRef.current ?? markerConfig.markers ?? [];
      const activeMatch =
        activeLat !== undefined && activeLng !== undefined
          ? baseMarkers.find(
              (m) => Math.abs(m.lat - activeLat) <= 0.2 && Math.abs(m.lng - activeLng) <= 0.2
            )
          : undefined;
      const resolvedMarkers: GlobeMarker[] =
        activeLat !== undefined && activeLng !== undefined
          ? [
              ...baseMarkers.filter(
                (m) => Math.abs(m.lat - activeLat) > 0.2 || Math.abs(m.lng - activeLng) > 0.2
              ),
              { lat: activeLat, lng: activeLng, active: true, label: activeMatch?.label },
            ]
          : baseMarkers;
      const labeled = resolvedMarkers
        .filter((m): m is GlobeMarker & { label: string } => Boolean(m.label))
        .sort((a, b) => (b.active ? 1 : 0) - (a.active ? 1 : 0))
        .slice(0, 3);
      pinTargets = labeled.map((m) => {
        const p = latLngToPosition(m.lat, m.lng);
        return {
          pos: new Vector3(p.x, p.y, p.z).normalize(),
          label: m.label,
          active: Boolean(m.active),
        };
      });

      if (resolvedMarkers.length > 0) {
        const markerSize = 0.0115 * markerRadiusMultiplier;
        const markerGeometry = new SphereGeometry(markerSize * 0.85, 14, 14);
        const activeCoreGeometry = new SphereGeometry(markerSize * 1.15, 18, 18);
        const activeInnerGeometry = new SphereGeometry(markerSize * 0.65, 16, 16);
        const activeRingGeometry = new RingGeometry(markerSize * 1.95, markerSize * 2.38, 40);
        const activeHaloGeometry = new SphereGeometry(markerSize * 2.0, 16, 16);
        const markerColorObj = resolvedMarkerColor
          ? new Color(resolvedMarkerColor)
          : new Color("#6F7E94");
        const activeColorObj = new Color("#56D6C4");
        const activeCoreMaterial = new MeshBasicMaterial({
          color: activeColorObj,
          fog: false,
        });
        const activeInnerMaterial = new MeshBasicMaterial({
          color: new Color("#FFFFFF"),
          fog: false,
        });
        const activeRingMaterial = new MeshBasicMaterial({
          color: activeColorObj,
          transparent: true,
          opacity: 0.82,
          side: DoubleSide,
          fog: false,
        });
        const activeHaloMaterial = new MeshBasicMaterial({
          color: activeColorObj,
          transparent: true,
          opacity: 0.16,
          fog: false,
        });
        resolvedMarkers.forEach((marker) => {
          if (
            !marker ||
            typeof marker.lat !== "number" ||
            typeof marker.lng !== "number"
          )
            return;
          const pos = latLngToPosition(marker.lat, marker.lng);
          const markerR = globeRadius * 1.011;
          if (marker.active) {
            const coreMesh = new Mesh(activeCoreGeometry, activeCoreMaterial);
            coreMesh.position.set(pos.x * markerR, pos.y * markerR, pos.z * markerR);
            const innerMesh = new Mesh(activeInnerGeometry, activeInnerMaterial);
            const innerR = globeRadius * 1.015;
            innerMesh.position.set(pos.x * innerR, pos.y * innerR, pos.z * innerR);
            const ringMesh = new Mesh(activeRingGeometry, activeRingMaterial);
            const ringR = globeRadius * 1.014;
            ringMesh.position.set(pos.x * ringR, pos.y * ringR, pos.z * ringR);
            ringMesh.lookAt(pos.x * ringR * 2, pos.y * ringR * 2, pos.z * ringR * 2);
            const haloMesh = new Mesh(activeHaloGeometry, activeHaloMaterial);
            haloMesh.position.set(pos.x * markerR, pos.y * markerR, pos.z * markerR);
            globeGroup.add(coreMesh);
            globeGroup.add(innerMesh);
            globeGroup.add(ringMesh);
            globeGroup.add(haloMesh);
            markerMeshes.push(coreMesh, innerMesh, ringMesh, haloMesh);
          } else {
            const weight = Math.max(0, Math.min(1, marker.weight ?? 0.5));
            const rScale = 0.7 + weight * 0.7;
            const col = marker.color ? new Color(marker.color) : markerColorObj;
            const mat = new MeshBasicMaterial({
              color: col,
              transparent: true,
              opacity: 0.88,
              fog: weight < 0.7,
            });
            const markerMesh = new Mesh(markerGeometry, mat);
            markerMesh.scale.setScalar(rScale);
            markerMesh.position.set(
              pos.x * markerR,
              pos.y * markerR,
              pos.z * markerR
            );
            globeGroup.add(markerMesh);
            markerMeshes.push(markerMesh);
          }
        });
      }

      const inputArcs = arcsRef.current ?? [];
      inputArcs.forEach((arc) => {
        const p0 = latLngToPosition(arc.from.lat, arc.from.lng);
        const p1 = latLngToPosition(arc.to.lat, arc.to.lng);
        const v0 = new Vector3(p0.x, p0.y, p0.z).normalize();
        const v1 = new Vector3(p1.x, p1.y, p1.z).normalize();
        const ang = v0.angleTo(v1);
        if (ang < 0.18 || ang > 1.15) return;
        const arcScale = Math.max(0.4, Math.min(1.15, ang / 1.05));
        const maxLift = arc.primary ? 0.24 : 0.14;
        const steps = 30;
        const pts: Vector3[] = [];
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const pt = new Vector3().lerpVectors(v0, v1, t).normalize();
          const lift = globeRadius * (1.012 + Math.sin(t * Math.PI) * maxLift * arcScale);
          pts.push(pt.multiplyScalar(lift));
        }
        const curve = new CatmullRomCurve3(pts);
        const tubeGeo = new TubeGeometry(curve, 32, arc.primary ? 0.0042 : 0.0022, 6, false);
        const arcMat = new MeshBasicMaterial({
          color: new Color(arc.primary ? "#6BE0CE" : "#80A9BF"),
          transparent: true,
          opacity: arc.primary ? 0.92 : 0.44,
          fog: false,
        });
        const arcMesh = new Mesh(tubeGeo, arcMat);
        globeGroup.add(arcMesh);
        arcMeshes.push(arcMesh);
      });
    };
    redrawMarkersRef.current = updateMarkers;

    const startLng = focusCoords ? -focusCoords.lng : initialLongitude;
    const startLat = focusCoords ? focusCoords.lat : initialLatitude;
    const initialLongitudeRad = (startLng * Math.PI) / 180;
    const initialLatitudeRad = (startLat * Math.PI) / 180;
    const rotation = { x: initialLongitudeRad, y: initialLatitudeRad };
    const targetRotation = {
      x: initialLongitudeRad,
      y: initialLatitudeRad,
    };
    targetRotationRef.current = targetRotation;
    const velocity = { x: 0, y: 0 };
    let isDragging = false;
    let isHovering = false;
    let lastMouseX = 0;
    let lastMouseY = 0;
    let animationFrameId: number | null = null;
    const lerpFactor =
      smoothingN === 0 ? 1 : mapLinear(smoothingN, 0, 1, 0.4, 0.03);
    const velocityDecay = mapLinear(smoothingN, 0, 1, 0.7, 0.96);

    const globeGroup = new Group();
    globeGroup.rotation.y = initialLongitudeRad;
    globeGroup.rotation.x = initialLatitudeRad;
    scene.add(globeGroup);
    globeGroup.add(oceanMesh);
    if (showGrid && graticuleColor && graticuleRgba.a > 0) {
      globeGroup.add(graticuleGroup);
    }
    globeGroup.add(continentOutlineGroup);
    markerMeshes.forEach((mesh) => globeGroup.add(mesh));

    const projectPins = () => {
      const host = pinHostRef.current;
      if (!host) return;
      const w = host.clientWidth || containerWidth;
      const h = host.clientHeight || containerHeight;
      if (w <= 0 || h <= 0) return;
      globeGroup.updateMatrixWorld();
      const placed: Array<[number, number]> = [];
      const children = host.children;
      const projVec = new Vector3();
      for (let i = 0; i < children.length; i += 1) {
        const el = children[i] as HTMLElement;
        const target = pinTargets[i];
        if (!target) {
          el.style.opacity = "0";
          continue;
        }
        projVec.copy(target.pos).multiplyScalar(globeRadius * 1.032).applyMatrix4(globeGroup.matrixWorld);
        const worldNormalZ = projVec.clone().normalize().z;
        if (worldNormalZ < 0.36) {
          el.style.opacity = "0";
          continue;
        }
        projVec.project(camera);
        const px = (projVec.x * 0.5 + 0.5) * w;
        const py = (-projVec.y * 0.5 + 0.5) * h;
        const xPct = (px / w) * 100;
        const yPct = (py / h) * 100;
        const inTopHud = yPct < 27 && (xPct < 40 || xPct > 60);
        const inBottomLegend = yPct > 81 && xPct < 58;
        const outOfBounds = xPct < 10 || xPct > 90 || yPct < 16 || yPct > 88;
        const collides = placed.some(([ox, oy]) => Math.abs(px - ox) < 116 && Math.abs(py - oy) < 30);
        if (inTopHud || inBottomLegend || outOfBounds || collides) {
          el.style.opacity = "0";
          continue;
        }
        placed.push([px, py]);
        if (el.textContent !== target.label) el.textContent = target.label;
        el.className = target.active ? "e-globe-pin is-active" : "e-globe-pin";
        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -145%)`;
        el.style.opacity = "1";
      }
    };
    projectPinsRef.current = projectPins;

    const animate = () => {
      let needsRender = false;
      const threshold = 0.01;
      if (!isDragging && rotationSpeed !== 0 && (!stopOnHover || !isHovering)) {
        targetRotation.x += rotationSpeed * 0.01;
      }
      if (!isDragging && smoothingN > 0) {
        if (
          Math.abs(velocity.x) > threshold ||
          Math.abs(velocity.y) > threshold
        ) {
          targetRotation.x += velocity.x;
          targetRotation.y += velocity.y;
          targetRotation.y = Math.max(
            -Math.PI / 2,
            Math.min(Math.PI / 2, targetRotation.y)
          );
          velocity.x *= velocityDecay;
          velocity.y *= velocityDecay;
        } else {
          velocity.x = 0;
          velocity.y = 0;
        }
      }
      const dx = targetRotation.x - rotation.x;
      const dy = targetRotation.y - rotation.y;
      if (
        Math.abs(dx) > threshold ||
        Math.abs(dy) > threshold ||
        rotationSpeed !== 0 ||
        isDragging
      ) {
        rotation.x += dx * lerpFactor;
        rotation.y += dy * lerpFactor;
        rotation.y = Math.max(
          -Math.PI / 2,
          Math.min(Math.PI / 2, rotation.y)
        );
        needsRender = true;
      }
      if (needsRender || rotationSpeed !== 0 || isDragging) {
        globeGroup.rotation.y = rotation.x;
        globeGroup.rotation.x = rotation.y;
        renderer.render(scene, camera);
        projectPins();
      }
      const hasVelocity =
        Math.abs(velocity.x) > threshold || Math.abs(velocity.y) > threshold;
      const hasLerpDelta =
        Math.abs(dx) > threshold || Math.abs(dy) > threshold;
      const needsContinue =
        isDragging || rotationSpeed !== 0 || hasVelocity || hasLerpDelta;
      if (needsContinue) {
        animationFrameId = requestAnimationFrame(animate);
      } else {
        animationFrameId = null;
      }
    };

    const startAnimation = () => {
      if (animationFrameId === null) {
        animationFrameId = requestAnimationFrame(animate);
      }
    };
    kickAnimationRef.current = startAnimation;
    if (rotationSpeed !== 0) {
      startAnimation();
    }

    const handleMouseDown = (event: MouseEvent) => {
      isDragging = true;
      velocity.x = 0;
      velocity.y = 0;
      lastMouseX = event.clientX;
      lastMouseY = event.clientY;
      startAnimation();
      const handleMouseMoveDrag = (moveEvent: MouseEvent) => {
        const sensitivity = mapDragSpeedUiToSensitivity(dragSpeed);
        const dx = moveEvent.clientX - lastMouseX;
        const dy = moveEvent.clientY - lastMouseY;
        targetRotation.x += dx * sensitivity;
        targetRotation.y += dy * sensitivity;
        targetRotation.y = Math.max(
          -Math.PI / 2,
          Math.min(Math.PI / 2, targetRotation.y)
        );
        velocity.x = dx * sensitivity * 0.3;
        velocity.y = dy * sensitivity * 0.3;
        lastMouseX = moveEvent.clientX;
        lastMouseY = moveEvent.clientY;
      };
      const handleMouseUp = () => {
        document.removeEventListener("mousemove", handleMouseMoveDrag);
        document.removeEventListener("mouseup", handleMouseUp);
        isDragging = false;
      };
      document.addEventListener("mousemove", handleMouseMoveDrag);
      document.addEventListener("mouseup", handleMouseUp);
    };
    canvas.addEventListener("mousedown", handleMouseDown);

    const raycaster = new Raycaster();
    const mouse = new Vector2();
    const handleMouseMove = (event: MouseEvent) => {
      if (!stopOnHover) return;
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObject(oceanMesh);
      isHovering = intersects.length > 0;
    };
    canvas.addEventListener("mousemove", handleMouseMove);

    let lastWidth = containerWidth;
    let lastHeight = containerHeight;
    const resizeObserver = new ResizeObserver(() => {
      const newWidth = container.clientWidth || container.offsetWidth || 800;
      const newHeight =
        container.clientHeight || container.offsetHeight || 600;
      if (newWidth === lastWidth && newHeight === lastHeight) return;
      lastWidth = newWidth;
      lastHeight = newHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
      const newCameraDistance = 2.5 / scaleMultiplier;
      camera.position.set(0, 0, newCameraDistance);
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      projectPins();
    });
    resizeObserver.observe(container);

    loadWorldData();

    return () => {
      cancelled = true;
      targetRotationRef.current = null;
      kickAnimationRef.current = null;
      redrawMarkersRef.current = null;
      redrawChoroplethRef.current = null;
      projectPinsRef.current = null;
      if (animationFrameId !== null) cancelAnimationFrame(animationFrameId);
      canvas.removeEventListener("mousedown", handleMouseDown);
      canvas.removeEventListener("mousemove", handleMouseMove);
      resizeObserver.disconnect();
      oceanGeometry.dispose();
      oceanMaterial.dispose();
      atmosphereGeometry.dispose();
      atmosphereMaterial.dispose();
      if (globeOutlineMesh) {
        globeOutlineMesh.geometry.dispose();
        (globeOutlineMesh.material as MeshBasicMaterial).dispose();
      }
      markerMeshes.forEach((mesh) => {
        mesh.geometry.dispose();
        (mesh.material as MeshBasicMaterial).dispose();
      });
      arcMeshes.forEach((mesh) => {
        mesh.geometry.dispose();
        (mesh.material as MeshBasicMaterial).dispose();
      });
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [
    speed,
    smoothing,
    fill,
    fillColor,
    allDots,
    density,
    dotSize,
    dotColor,
    scale,
    stopOnHover,
    markerConfig.color,
    markerConfig.size,
    markerConfig.markers.length,
    direction,
    oceanColor,
    outlineColor,
    showOutline,
    graticuleColor,
    showGrid,
    outlineWidth,
    dragSpeed,
    detail,
    rotationSpeed,
    dotSpacing,
    dotSizeMultiplier,
    markerRadiusMultiplier,
    scaleMultiplier,
  ]);

  useEffect(() => {
    if (focusCoords && targetRotationRef.current) {
      targetRotationRef.current.x = (-focusCoords.lng * Math.PI) / 180;
      targetRotationRef.current.y = Math.max(
        -Math.PI / 2,
        Math.min(Math.PI / 2, (focusCoords.lat * Math.PI) / 180)
      );
      kickAnimationRef.current?.();
    }
    redrawMarkersRef.current?.(focusCoords?.lat, focusCoords?.lng);
    redrawChoroplethRef.current?.();
    projectPinsRef.current?.();
  }, [focusCoords?.lat, focusCoords?.lng, markers, arcs, regions]);

  const containerStyle: CSSProperties = {
    ...style,
    position: "relative",
    width: "100%",
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  };

  if (error) {
    return (
      <div className={className} style={containerStyle}>
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            minWidth: 0,
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            color: "#ffffff",
            textAlign: "center",
            padding: "16px",
            fontFamily:
              "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          }}
        >
          <div style={{ fontSize: "16px", fontWeight: 600 }}>
            Error loading Earth visualization
          </div>
          <div style={{ fontSize: "13px", opacity: 0.7, marginTop: "4px" }}>
            {error}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={className} style={containerStyle}>
      <div ref={containerRef} style={{ position: "absolute", inset: 0 }} />
      <div className="e-globe-pins" ref={pinHostRef} aria-hidden="true">
        <span className="e-globe-pin" />
        <span className="e-globe-pin" />
        <span className="e-globe-pin" />
      </div>
    </div>
  );
}

const __originkitPresetProps = {
  initialLatitude: 32,
  initialLongitude: 68,
  showGrid: true,
};

const Globe = memo(function Globe(props: GlobeProps) {
  return <__OriginkitBase_Globe {...__originkitPresetProps} {...props} />;
});

export default Globe;
