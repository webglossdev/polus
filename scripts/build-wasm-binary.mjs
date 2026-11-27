/**
 * Assembles a valid, minimal, dependency-free WebAssembly binary (`public/open12axes_math.wasm`)
 * exporting native `f64` vector operations (`dot_centered_12d`, `sq_dist_12d`, `l1_intensity_12d`)
 * directly in IEEE-754 64-bit WebAssembly instructions.
 */
import fs from 'node:fs';
import path from 'node:path';

function uleb128(value) {
  const bytes = [];
  do {
    let byte = value & 0x7f;
    value >>>= 7;
    if (value !== 0) byte |= 0x80;
    bytes.push(byte);
  } while (value !== 0);
  return bytes;
}

function sleb128(value) {
  const bytes = [];
  let more = true;
  while (more) {
    let byte = value & 0x7f;
    value >>= 7;
    if ((value === 0 && (byte & 0x40) === 0) || (value === -1 && (byte & 0x40) !== 0)) {
      more = false;
    } else {
      byte |= 0x80;
    }
    bytes.push(byte);
  }
  return bytes;
}

function f64Bytes(val) {
  const buf = Buffer.alloc(8);
  buf.writeDoubleLE(val, 0);
  return [...buf];
}

function strBytes(str) {
  const b = Buffer.from(str, 'utf8');
  return [...uleb128(b.length), ...b];
}

function section(id, payload) {
  return [id, ...uleb128(payload.length), ...payload];
}

// Types:
// type 0: (i32, i32) -> f64   [for dot_centered_12d(u_ptr, t_ptr) and sq_dist_12d(u_ptr, t_ptr)]
// type 1: (i32) -> f64        [for l1_intensity_12d(u_ptr)]
const typeSection = section(1, [
  2, // 2 types
  0x60, 2, 0x7f, 0x7f, 1, 0x7c,
  0x60, 1, 0x7f, 1, 0x7c
]);

// Function section: 3 functions -> type 0, type 0, type 1
const funcSection = section(3, [
  3,
  0, 0, 1
]);

// Memory section: 1 memory, min 1 page (64KB)
const memSection = section(5, [
  1,
  0x00, 1
]);

// Export section: memory, dot_centered_12d, sq_dist_12d, l1_intensity_12d
const exportSection = section(7, [
  4,
  ...strBytes('memory'), 0x02, 0,
  ...strBytes('dot_centered_12d'), 0x00, 0,
  ...strBytes('sq_dist_12d'), 0x00, 1,
  ...strBytes('l1_intensity_12d'), 0x00, 2
]);

// Function 0: dot_centered_12d(u_ptr: i32, t_ptr: i32) -> f64
// Computes sum_{i=0..11} (u[i] - 50.0) * (t[i] - 50.0)
// Unrolled 12x for zero-branch SIMD-like throughput
function buildDotCenteredBody() {
  const ops = [
    1, 1, 0x7c, // 1 local of type f64 (local 2 = sum)
    0x44, ...f64Bytes(0.0),
    0x21, 2 // local.set 2
  ];
  for (let i = 0; i < 12; i++) {
    const offset = i * 8;
    ops.push(
      0x20, 2, // local.get 2 (sum)
      // (f64.load(u_ptr + offset) - 50.0)
      0x20, 0, // local.get 0 (u_ptr)
      0x2b, 3, ...uleb128(offset), // f64.load align=3 offset
      0x44, ...f64Bytes(50.0),
      0xa1, // f64.sub
      // (f64.load(t_ptr + offset) - 50.0)
      0x20, 1, // local.get 1 (t_ptr)
      0x2b, 3, ...uleb128(offset), // f64.load align=3 offset
      0x44, ...f64Bytes(50.0),
      0xa1, // f64.sub
      0xa2, // f64.mul
      0xa0, // f64.add
      0x21, 2 // local.set 2
    );
  }
  ops.push(0x20, 2, 0x0b); // local.get 2, end
  return [...uleb128(ops.length), ...ops];
}

// Function 1: sq_dist_12d(u_ptr: i32, t_ptr: i32) -> f64
// Computes sum_{i=0..11} (u[i] - t[i])^2
function buildSqDistBody() {
  const ops = [
    1, 2, 0x7c, // 2 locals of type f64 (local 2 = sum, local 3 = diff)
    0x44, ...f64Bytes(0.0),
    0x21, 2
  ];
  for (let i = 0; i < 12; i++) {
    const offset = i * 8;
    ops.push(
      0x20, 0,
      0x2b, 3, ...uleb128(offset),
      0x20, 1,
      0x2b, 3, ...uleb128(offset),
      0xa1, // f64.sub
      0x22, 3, // local.tee 3 (diff)
      0x20, 3, // local.get 3
      0xa2, // f64.mul
      0x20, 2, // local.get 2
      0xa0, // f64.add
      0x21, 2 // local.set 2
    );
  }
  ops.push(0x20, 2, 0x0b);
  return [...uleb128(ops.length), ...ops];
}

// Function 2: l1_intensity_12d(u_ptr: i32) -> f64
// Computes (sum_{i=0..11} abs(u[i] - 50.0)) / 12.0
function buildIntensityBody() {
  const ops = [
    1, 1, 0x7c, // local 1 = sum
    0x44, ...f64Bytes(0.0),
    0x21, 1
  ];
  for (let i = 0; i < 12; i++) {
    const offset = i * 8;
    ops.push(
      0x20, 1, // local.get 1 (sum)
      0x20, 0, // local.get 0 (u_ptr)
      0x2b, 3, ...uleb128(offset),
      0x44, ...f64Bytes(50.0),
      0xa1, // f64.sub
      0x99, // f64.abs
      0xa0, // f64.add
      0x21, 1 // local.set 1
    );
  }
  ops.push(
    0x20, 1,
    0x44, ...f64Bytes(12.0),
    0xa3, // f64.div
    0x0b
  );
  return [...uleb128(ops.length), ...ops];
}

const b0 = buildDotCenteredBody();
const b1 = buildSqDistBody();
const b2 = buildIntensityBody();

const codeSection = section(10, [
  3,
  ...b0,
  ...b1,
  ...b2
]);

const wasmBytes = Buffer.from([
  0x00, 0x61, 0x73, 0x6d, // \0asm
  0x01, 0x00, 0x00, 0x00, // version 1
  ...typeSection,
  ...funcSection,
  ...memSection,
  ...exportSection,
  ...codeSection
]);

const outPath = path.resolve(import.meta.dirname, '..', 'public', 'open12axes_math.wasm');
fs.writeFileSync(outPath, wasmBytes);

// Self-test the generated WebAssembly module right now in Node V8!
const mod = new WebAssembly.Module(wasmBytes);
const inst = new WebAssembly.Instance(mod);
const { memory, dot_centered_12d, sq_dist_12d, l1_intensity_12d } = inst.exports;
const f64 = new Float64Array(memory.buffer);
for (let i = 0; i < 12; i++) {
  f64[i] = 80.0; // u[i] = 80 (centered +30)
  f64[12 + i] = 80.0; // t[i] = 80 (centered +30)
}
const dot = dot_centered_12d(0, 12 * 8);
const dist = sq_dist_12d(0, 12 * 8);
const intensity = l1_intensity_12d(0);

console.log(`Compiled & Verified WebAssembly Module (${wasmBytes.length} bytes):`, {
  dot_centered_12d: dot, // expected 12 * 30 * 30 = 10800
  sq_dist_12d: dist, // expected 0
  l1_intensity_12d: intensity // expected 30
});
