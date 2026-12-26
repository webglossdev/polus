#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const AUDITS_DIR = path.join(DATA_DIR, 'audits');

const CHECK_MODE = process.argv.includes('--check');

const AXIS_IDS = [
  'estrutura',
  'representacao',
  'poder',
  'imigracao',
  'geopolitica',
  'soberania',
  'economia',
  'controle',
  'comercio',
  'religiao',
  'moral',
  'ecologia',
  'tecnociencia'
];

const KINDS = [
  {
    kind: 'parties',
    dataFile: 'parties.json',
    enFile: path.join('i18n', 'en', 'parties.json'),
    profilesFile: 'parties-profiles.json',
    evidenceFile: 'parties-evidence.json',
    idField: 'partyId'
  },
  {
    kind: 'countries',
    dataFile: 'countries.json',
    enFile: path.join('i18n', 'en', 'countries.json'),
    profilesFile: 'countries-profiles.json',
    evidenceFile: 'countries-evidence.json',
    idField: 'countryId'
  },
  {
    kind: 'personalities',
    dataFile: 'personalities.json',
    enFile: path.join('i18n', 'en', 'personalities.json'),
    profilesFile: 'personality-profiles.json',
    evidenceFile: 'personalities-evidence.json',
    idField: 'personalityId'
  }
];

function round1(n) {
  return Number(n.toFixed(1));
}

function normalizeEol(s) {
  return s.replace(/\r\n/g, '\n');
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function serializeJson(data) {
  return JSON.stringify(data, null, 2) + '\n';
}

function validateVector(vec, label) {
  if (!vec || typeof vec !== 'object' || Array.isArray(vec)) {
    throw new Error(`${label}: must be an object with all 13 axis keys`);
  }
  const out = {};
  for (const ax of AXIS_IDS) {
    const val = vec[ax];
    if (typeof val !== 'number' || !Number.isFinite(val) || val < 0 || val > 100) {
      throw new Error(`${label}.${ax}: invalid value ${JSON.stringify(val)} (expected finite number in [0, 100])`);
    }
    out[ax] = round1(val);
  }
  const extraKeys = Object.keys(vec).filter((k) => !AXIS_IDS.includes(k));
  if (extraKeys.length > 0) {
    throw new Error(`${label}: unexpected extra axis keys: ${extraKeys.join(', ')}`);
  }
  return out;
}

function computeDivergence(rhetoricVector, practiceVector) {
  const divergentAxes = [];
  let totalAbsDelta = 0;
  for (const ax of AXIS_IDS) {
    const r = rhetoricVector[ax];
    const p = practiceVector[ax];
    const d = round1(p - r);
    totalAbsDelta += Math.abs(d);
    if (Math.abs(d) >= 8) {
      divergentAxes.push({
        axisId: ax,
        rhetoricLeftPercent: r,
        practiceLeftPercent: p,
        delta: d
      });
    }
  }
  divergentAxes.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
  const coherenceScore = Number(
    Math.max(0, Math.min(100, 100 - (totalAbsDelta / AXIS_IDS.length) * 2.2)).toFixed(1)
  );
  return { divergentAxes, coherenceScore };
}

function validateEvidence(evidence, label) {
  if (!Array.isArray(evidence) || evidence.length < 1) {
    throw new Error(`${label}.evidence: must be a non-empty array`);
  }
  return evidence.map((item, idx) => {
    const itemLabel = `${label}.evidence[${idx}]`;
    if (!item || typeof item !== 'object') {
      throw new Error(`${itemLabel}: must be an object`);
    }
    if (typeof item.title !== 'string' || item.title.trim().length < 3) {
      throw new Error(`${itemLabel}.title: must be a non-empty string`);
    }
    if (typeof item.institution !== 'string' || item.institution.trim().length < 3) {
      throw new Error(`${itemLabel}.institution: must have length >= 3`);
    }
    if (typeof item.url !== 'string' || !item.url.startsWith('https://')) {
      throw new Error(`${itemLabel}.url: must start with https:// (got ${JSON.stringify(item.url)})`);
    }
    const year = item.year;
    let normalizedYear;
    if (year !== undefined) {
      if (typeof year === 'number' && Number.isInteger(year)) {
        normalizedYear = String(year);
      } else if (typeof year === 'string' && /^\d{4}(?:[–-]\d{4})?$/.test(year.trim())) {
        normalizedYear = year.trim();
      } else {
        throw new Error(
          `${itemLabel}.year: expected integer year or YYYY/YYYY–YYYY string if provided (got ${JSON.stringify(year)})`
        );
      }
    }
    const cleaned = {
      title: item.title.trim(),
      institution: item.institution.trim(),
      ...(normalizedYear !== undefined ? { year: normalizedYear } : {}),
      url: item.url.trim()
    };
    return cleaned;
  });
}

function applyMetadataFixes(targetObj, fixes, label) {
  if (!fixes || typeof fixes !== 'object') return;
  for (const [k, v] of Object.entries(fixes)) {
    if (v === undefined) continue;
    if (k === 'vector' || k === 'id') {
      throw new Error(`${label}.metadataFixes: cannot override protected key "${k}"`);
    }
    targetObj[k] = v;
  }
}

function loadShardsForKind(kind, validIds) {
  const dir = path.join(AUDITS_DIR, kind);
  if (!fs.existsSync(dir)) return new Map();

  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort();

  const entries = new Map();
  for (const file of files) {
    const filePath = path.join(dir, file);
    const arr = readJson(filePath);
    if (!Array.isArray(arr)) {
      throw new Error(`${filePath}: shard file must contain a JSON array`);
    }
    for (let i = 0; i < arr.length; i++) {
      const rec = arr[i];
      const label = `${kind}/${file}[${i}]${rec?.id ? ` (${rec.id})` : ''}`;
      if (!rec || typeof rec !== 'object' || typeof rec.id !== 'string' || !rec.id.trim()) {
        throw new Error(`${label}: missing string "id"`);
      }
      const id = rec.id.trim();
      if (!validIds.has(id)) {
        throw new Error(`${label}: unknown ${kind} id "${id}"`);
      }
      if (entries.has(id)) {
        throw new Error(`${label}: duplicate audit entry for id "${id}" (already seen in ${entries.get(id)._source})`);
      }
      const practiceVector = validateVector(rec.practiceVector, `${label}.practiceVector`);
      const rhetoricVector = validateVector(rec.rhetoricVector, `${label}.rhetoricVector`);

      if (!rec.practiceSummary || typeof rec.practiceSummary !== 'object') {
        throw new Error(`${label}.practiceSummary: must be an object with pt and en strings`);
      }
      if (typeof rec.practiceSummary.pt !== 'string' || rec.practiceSummary.pt.trim().length < 40) {
        throw new Error(`${label}.practiceSummary.pt: must be >= 40 chars`);
      }
      if (typeof rec.practiceSummary.en !== 'string' || rec.practiceSummary.en.trim().length < 40) {
        throw new Error(`${label}.practiceSummary.en: must be >= 40 chars`);
      }

      const evidence = validateEvidence(rec.evidence, label);
      entries.set(id, {
        _source: file,
        id,
        practiceVector,
        rhetoricVector,
        practiceSummary: {
          pt: rec.practiceSummary.pt.trim(),
          en: rec.practiceSummary.en.trim()
        },
        evidence,
        metadataFixes: rec.metadataFixes ?? null
      });
    }
  }
  return entries;
}

function maybeWriteOrCheck(filePath, nextObj, drifts) {
  const nextStr = serializeJson(nextObj);
  const currentStr = fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : '';
  if (normalizeEol(currentStr) === normalizeEol(nextStr)) {
    return false;
  }
  if (CHECK_MODE) {
    drifts.push(path.relative(ROOT, filePath));
    return false;
  }
  fs.writeFileSync(filePath, nextStr, 'utf8');
  return true;
}

function main() {
  const drifts = [];
  let totalShards = 0;

  for (const cfg of KINDS) {
    const dataPath = path.join(DATA_DIR, cfg.dataFile);
    const enPath = path.join(DATA_DIR, cfg.enFile);
    const profilesPath = path.join(DATA_DIR, cfg.profilesFile);
    const evidencePath = path.join(DATA_DIR, cfg.evidenceFile);

    const data = readJson(dataPath);
    const enData = fs.existsSync(enPath) ? readJson(enPath) : null;
    const profiles = readJson(profilesPath);
    const evidence = readJson(evidencePath);

    const validIds = new Set(data.map((item) => item.id));
    const audits = loadShardsForKind(cfg.kind, validIds);
    if (audits.size === 0) {
      console.log(`[${cfg.kind}] no audit shards found (skipped)`);
      continue;
    }
    totalShards += audits.size;

    let updatedData = false;
    let updatedEn = false;

    const nextData = data.map((item) => {
      const audit = audits.get(item.id);
      if (!audit) return item;
      const next = { ...item };
      if (Object.prototype.hasOwnProperty.call(next, 'vector')) {
        next.vector = audit.practiceVector;
        updatedData = true;
      }
      if (audit.metadataFixes?.pt) {
        applyMetadataFixes(next, audit.metadataFixes.pt, `${cfg.kind}:${item.id}`);
        updatedData = true;
      }
      return next;
    });

    let nextEn = enData;
    if (enData && Array.isArray(enData)) {
      nextEn = enData.map((item) => {
        const audit = audits.get(item.id);
        if (!audit?.metadataFixes?.en) return item;
        const next = { ...item };
        applyMetadataFixes(next, audit.metadataFixes.en, `${cfg.kind}:en:${item.id}`);
        updatedEn = true;
        return next;
      });
    } else if (enData && typeof enData === 'object') {
      nextEn = { ...enData };
      for (const [id, audit] of audits.entries()) {
        if (!audit.metadataFixes?.en || !nextEn[id]) continue;
        const next = { ...nextEn[id] };
        applyMetadataFixes(next, audit.metadataFixes.en, `${cfg.kind}:en:${id}`);
        nextEn[id] = next;
        updatedEn = true;
      }
    }

    const nextProfiles = profiles.map((p) => {
      const id = p[cfg.idField];
      const audit = audits.get(id);
      if (!audit) return p;
      return {
        ...p,
        vector: audit.practiceVector
      };
    });

    const nextEvidence = evidence.map((ev) => {
      const id = ev[cfg.idField];
      const audit = audits.get(id);
      if (!audit) return ev;
      const { divergentAxes, coherenceScore } = computeDivergence(audit.rhetoricVector, audit.practiceVector);
      return {
        ...ev,
        audited: true,
        coherenceScore,
        rhetoricVector: audit.rhetoricVector,
        practiceVector: audit.practiceVector,
        divergentAxes,
        practiceSummary: audit.practiceSummary,
        evidence: audit.evidence
      };
    });

    const changedFiles = [];
    if (updatedData && maybeWriteOrCheck(dataPath, nextData, drifts)) changedFiles.push(cfg.dataFile);
    if (updatedEn && nextEn && maybeWriteOrCheck(enPath, nextEn, drifts)) changedFiles.push(cfg.enFile);
    if (maybeWriteOrCheck(profilesPath, nextProfiles, drifts)) changedFiles.push(cfg.profilesFile);
    if (maybeWriteOrCheck(evidencePath, nextEvidence, drifts)) changedFiles.push(cfg.evidenceFile);

    const auditedCount = nextEvidence.filter((e) => e.audited).length;
    console.log(
      `[${cfg.kind}] ${CHECK_MODE ? 'checked' : 'applied'} ${audits.size} shard entries | audited: ${auditedCount}/${nextEvidence.length}` +
        (changedFiles.length ? ` | wrote: ${changedFiles.join(', ')}` : '')
    );
  }

  if (CHECK_MODE) {
    if (drifts.length > 0) {
      console.error(`FAIL: empirical audit drift detected in: ${drifts.join(', ')}`);
      process.exit(1);
    }
    console.log(`OK: empirical audits in sync (${totalShards} shard entries verified)`);
  }
}

main();
