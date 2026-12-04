/**
 * Generates seamless PBR WebP textures (diffuse, normal, roughness) and
 * Meshopt-compressed GLB architectural detail models for P. Moore Roofing Ltd.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { Document, NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { meshopt, quantize, weld } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const texDir = path.join(rootDir, 'public', 'textures');
const modelDir = path.join(rootDir, 'public', 'models');

fs.mkdirSync(texDir, { recursive: true });
fs.mkdirSync(modelDir, { recursive: true });

// Deterministic pseudo-random & 2D value noise (tileable)
function hash2(x, y, seed = 1) {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function tileableNoise(u, v, period, seed = 1) {
  const x = u * period;
  const y = v * period;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);

  const x0 = ((ix % period) + period) % period;
  const y0 = ((iy % period) + period) % period;
  const x1 = (x0 + 1) % period;
  const y1 = (y0 + 1) % period;

  const n00 = hash2(x0, y0, seed);
  const n10 = hash2(x1, y0, seed);
  const n01 = hash2(x0, y1, seed);
  const n11 = hash2(x1, y1, seed);

  const nx0 = n00 * (1 - sx) + n10 * sx;
  const nx1 = n01 * (1 - sx) + n11 * sx;
  return nx0 * (1 - sy) + nx1 * sy;
}

function fbmTileable(u, v, basePeriod = 4, octaves = 4, seed = 1) {
  let value = 0;
  let amp = 0.5;
  let freq = basePeriod;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    value += amp * tileableNoise(u, v, freq, seed + i * 19);
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return value / norm;
}

async function saveTextureSet(name, size, generatorFn, mobileSize = 256) {
  const colorBuf = Buffer.alloc(size * size * 4);
  const heightArr = new Float32Array(size * size);
  const roughBuf = Buffer.alloc(size * size * 4);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = y * size + x;
      const pIdx = idx * 4;
      const { r, g, b, h, rough } = generatorFn(u, v, x, y, size);

      colorBuf[pIdx] = Math.max(0, Math.min(255, Math.round(r)));
      colorBuf[pIdx + 1] = Math.max(0, Math.min(255, Math.round(g)));
      colorBuf[pIdx + 2] = Math.max(0, Math.min(255, Math.round(b)));
      colorBuf[pIdx + 3] = 255;

      heightArr[idx] = h;

      const rv = Math.max(0, Math.min(255, Math.round(rough * 255)));
      roughBuf[pIdx] = rv;
      roughBuf[pIdx + 1] = rv;
      roughBuf[pIdx + 2] = rv;
      roughBuf[pIdx + 3] = 255;
    }
  }

  // Sobel normal map
  const normalBuf = Buffer.alloc(size * size * 4);
  const strength = 3.2;
  const sampleH = (x, y) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return heightArr[wy * size + wx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tl = sampleH(x - 1, y - 1);
      const t = sampleH(x, y - 1);
      const tr = sampleH(x + 1, y - 1);
      const l = sampleH(x - 1, y);
      const r = sampleH(x + 1, y);
      const bl = sampleH(x - 1, y + 1);
      const b = sampleH(x, y + 1);
      const br = sampleH(x + 1, y + 1);

      const dX = tr + 2 * r + br - (tl + 2 * l + bl);
      const dY = bl + 2 * b + br - (tl + 2 * t + tr);

      let nx = -dX * strength;
      let ny = -dY * strength;
      let nz = 1.0;
      const len = Math.hypot(nx, ny, nz);
      nx /= len;
      ny /= len;
      nz /= len;

      const pIdx = (y * size + x) * 4;
      normalBuf[pIdx] = Math.round((nx * 0.5 + 0.5) * 255);
      normalBuf[pIdx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      normalBuf[pIdx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      normalBuf[pIdx + 3] = 255;
    }
  }

  await sharp(colorBuf, { raw: { width: size, height: size, channels: 4 } })
    .webp({ quality: 86 })
    .toFile(path.join(texDir, `${name}-color.webp`));

  await sharp(normalBuf, { raw: { width: size, height: size, channels: 4 } })
    .webp({ quality: 88 })
    .toFile(path.join(texDir, `${name}-normal.webp`));

  await sharp(roughBuf, { raw: { width: size, height: size, channels: 4 } })
    .webp({ quality: 84 })
    .toFile(path.join(texDir, `${name}-roughness.webp`));

  // Mobile-optimized smaller color & roughness maps
  await sharp(colorBuf, { raw: { width: size, height: size, channels: 4 } })
    .resize(mobileSize, mobileSize)
    .webp({ quality: 78 })
    .toFile(path.join(texDir, `${name}-color-mobile.webp`));
}

async function saveRgbaCutoutTexture(name, size, generatorFn, mobileSize = 256) {
  const buf = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const pIdx = (y * size + x) * 4;
      const { r, g, b, a } = generatorFn(u, v);
      buf[pIdx] = Math.max(0, Math.min(255, Math.round(r)));
      buf[pIdx + 1] = Math.max(0, Math.min(255, Math.round(g)));
      buf[pIdx + 2] = Math.max(0, Math.min(255, Math.round(b)));
      buf[pIdx + 3] = Math.max(0, Math.min(255, Math.round(a)));
    }
  }
  await sharp(buf, { raw: { width: size, height: size, channels: 4 } })
    .webp({ quality: 88, alphaQuality: 90 })
    .toFile(path.join(texDir, `${name}.webp`));
  await sharp(buf, { raw: { width: size, height: size, channels: 4 } })
    .resize(mobileSize, mobileSize)
    .webp({ quality: 80, alphaQuality: 85 })
    .toFile(path.join(texDir, `${name}-mobile.webp`));
}

async function generateTextures() {
  console.log('Generating WebP PBR textures...');

  // 1. Natural Welsh/Spanish Dark Slate (deep charcoal blue with realistic cleavage & sheen)
  await saveTextureSet('slate', 512, (u, v) => {
    const strata = fbmTileable(u, v * 0.35 + 0.1, 6, 4, 11);
    const fine = fbmTileable(u, v, 24, 3, 27);
    const vein = Math.pow(Math.abs(fbmTileable(u * 2, v, 8, 3, 53) - 0.5) * 2, 0.35);
    const base = 30 + strata * 16 + fine * 9 - (1 - vein) * 6;
    return {
      r: base * 0.92,
      g: base * 0.98,
      b: base * 1.1,
      h: strata * 0.65 + fine * 0.35,
      rough: 0.42 + (1 - strata) * 0.28,
    };
  });

  // 2. Authentic Rustic Essex Multi-Stock Brickwork (rich smoked headers + warm terracotta + lime mortar)
  await saveTextureSet('brick', 512, (u, v) => {
    const rows = 8;
    const cols = 4;
    const fy = v * rows;
    const rowIdx = Math.floor(fy);
    const rowFrac = fy - rowIdx;

    const offset = rowIdx % 2 === 1 ? 0.5 : 0.0;
    const fx = (u * cols + offset) % cols;
    const colIdx = Math.floor(fx);
    const colFrac = fx - colIdx;

    const mortarH = 0.14;
    const mortarW = 0.055;
    const wobble = (fbmTileable(u, v, 32, 2, 17) - 0.5) * 0.025;
    const inMortar =
      rowFrac < mortarH + wobble ||
      rowFrac > 1 - mortarH * 0.32 + wobble ||
      colFrac < mortarW + wobble ||
      colFrac > 1 - mortarW * 0.32 + wobble;

    const brickSeed = hash2(colIdx, rowIdx, 91);
    const grain = fbmTileable(u, v, 18, 4, 33);
    const micro = fbmTileable(u, v, 48, 2, 77);
    const soot = fbmTileable(u * 1.3, v * 0.9, 6, 3, 55);

    if (inMortar) {
      const m = 114 + grain * 14 + micro * 10 - soot * 10;
      return {
        r: m * 1.01,
        g: m * 0.97,
        b: m * 0.89,
        h: 0.16 + micro * 0.08,
        rough: 0.95,
      };
    }

    // Authentic Essex weathered red-brown multi-stock with dark kiln-burnt headers
    const isBurntHeader = brickSeed > 0.84;
    const isDarkClinker = brickSeed < 0.14;
    const isWarmTerracotta = brickSeed >= 0.14 && brickSeed < 0.36;
    let r, g, b;
    if (isBurntHeader) {
      r = 68 + grain * 16;
      g = 48 + grain * 12;
      b = 44 + grain * 10;
    } else if (isDarkClinker) {
      r = 90 + grain * 18;
      g = 56 + grain * 13;
      b = 45 + grain * 10;
    } else if (isWarmTerracotta) {
      r = 142 + grain * 20;
      g = 82 + grain * 14;
      b = 56 + grain * 11;
    } else {
      const tone = 0.86 + brickSeed * 0.22;
      r = (118 + grain * 20) * tone;
      g = (69 + grain * 14) * tone;
      b = (52 + grain * 10) * tone;
    }

    const wear = 0.86 + soot * 0.18;
    const edgeDist = Math.min(
      rowFrac - mortarH,
      1 - mortarH * 0.32 - rowFrac,
      colFrac - mortarW,
      1 - mortarW * 0.32 - colFrac
    );
    const bevel = Math.max(0, Math.min(1, edgeDist / 0.065));

    return {
      r: r * wear * (0.86 + 0.14 * bevel),
      g: g * wear * (0.86 + 0.14 * bevel),
      b: b * wear * (0.86 + 0.14 * bevel),
      h: 0.54 + bevel * 0.28 + grain * 0.14 + micro * 0.04,
      rough: 0.78 + (1 - grain) * 0.16,
    };
  });

  // 3. Flat Roof GRP / EPDM Membrane
  await saveTextureSet('flatroof', 512, (u, v) => {
    const n1 = fbmTileable(u, v, 12, 4, 15);
    const n2 = fbmTileable(u, v, 40, 2, 62);
    const seam = Math.abs((u * 3) % 1 - 0.5) < 0.012 ? 0.15 : 0;
    const c = 44 + n1 * 12 + n2 * 8 - seam * 18;
    return {
      r: c,
      g: c * 1.02,
      b: c * 1.05,
      h: 0.5 + n1 * 0.25 + n2 * 0.15 - seam * 0.25,
      rough: 0.72 + n2 * 0.15,
    };
  });

  // 4. Permeable Block Paving Driveway
  await saveTextureSet('driveway', 512, (u, v) => {
    const rows = 10;
    const cols = 6;
    const fy = v * rows;
    const rIdx = Math.floor(fy);
    const rf = fy - rIdx;
    const fx = (u * cols + (rIdx % 2) * 0.5) % cols;
    const cIdx = Math.floor(fx);
    const cf = fx - cIdx;

    const joint = rf < 0.08 || cf < 0.05;
    const stoneVar = hash2(cIdx, rIdx, 42);
    const grain = fbmTileable(u, v, 24, 3, 88);

    if (joint) {
      return { r: 62, g: 64, b: 68, h: 0.2, rough: 0.95 };
    }
    const base = 76 + stoneVar * 26 + grain * 14;
    return {
      r: base * 0.98,
      g: base * 0.99,
      b: base * 1.02,
      h: 0.65 + grain * 0.2,
      rough: 0.78 + grain * 0.12,
    };
  });

  // 5. Timber Batten / Slatted Cedar
  await saveTextureSet('timber', 512, (u, v) => {
    const grain = fbmTileable(u * 4, v * 0.5, 8, 4, 101);
    const ring = Math.sin(u * 48 + grain * 6) * 0.5 + 0.5;
    return {
      r: 158 + ring * 26 + grain * 18,
      g: 112 + ring * 20 + grain * 14,
      b: 68 + ring * 14 + grain * 10,
      h: 0.5 + ring * 0.25 + grain * 0.2,
      rough: 0.72 + (1 - ring) * 0.15,
    };
  });

  // 6. Yorkshire Stone Patio / Coping
  await saveTextureSet('stone', 512, (u, v) => {
    const rows = 4;
    const cols = 3;
    const fy = v * rows;
    const rIdx = Math.floor(fy);
    const rf = fy - rIdx;
    const fx = (u * cols + (rIdx % 2) * 0.35) % cols;
    const cIdx = Math.floor(fx);
    const cf = fx - cIdx;
    const joint = rf < 0.04 || cf < 0.03;
    const slabVar = hash2(cIdx, rIdx, 19);
    const grain = fbmTileable(u, v, 16, 4, 44);
    if (joint) {
      return { r: 80, g: 78, b: 72, h: 0.25, rough: 0.92 };
    }
    const c = 152 + slabVar * 22 + grain * 18;
    return {
      r: c * 1.03,
      g: c * 0.99,
      b: c * 0.91,
      h: 0.65 + grain * 0.25,
      rough: 0.8 + grain * 0.1,
    };
  });

  // 7. Manicured British Twilight Lawn
  await saveTextureSet('lawn', 512, (u, v) => {
    const patch = fbmTileable(u, v, 8, 4, 71);
    const blade = fbmTileable(u, v, 56, 3, 12);
    const mowStripe = Math.sin(u * Math.PI * 10) * 0.04;
    return {
      r: (28 + patch * 14 + blade * 9) * (1 + mowStripe),
      g: (49 + patch * 18 + blade * 13) * (1 + mowStripe),
      b: (26 + patch * 10 + blade * 6) * (1 + mowStripe),
      h: 0.35 + blade * 0.5,
      rough: 0.92,
    };
  });

  // 8. Fissured Deciduous Tree Bark
  await saveTextureSet('bark', 256, (u, v) => {
    const groove = fbmTileable(u * 5, v * 0.7, 6, 4, 131);
    const ridge = Math.pow(groove, 1.3);
    const lichen = fbmTileable(u, v, 14, 2, 19);
    const c = 38 + ridge * 32 + lichen * 8;
    return {
      r: c * 1.05,
      g: c * 0.96,
      b: c * 0.86,
      h: 0.25 + ridge * 0.7,
      rough: 0.95,
    };
  }, 128);

  // 9. Alpha-Cutout Oak/Deciduous Foliage Leaf Cluster Card (RGBA WebP)
  const leafCenters = Array.from({ length: 42 }, (_, i) => {
    const angle = hash2(i, 1, 7) * Math.PI * 2;
    const rad = 0.08 + Math.sqrt(hash2(i, 2, 13)) * 0.36;
    return {
      cx: 0.5 + Math.cos(angle) * rad,
      cy: 0.5 + Math.sin(angle) * rad,
      rx: 0.055 + hash2(i, 3, 21) * 0.045,
      ry: 0.08 + hash2(i, 4, 29) * 0.055,
      rot: angle + (hash2(i, 5, 37) - 0.5) * 0.9,
      shade: 0.75 + hash2(i, 6, 41) * 0.45,
    };
  });

  await saveRgbaCutoutTexture('foliage-leaf', 512, (u, v) => {
    let bestHit = 0;
    let bestShade = 1;
    let veinDist = 1;
    for (let i = 0; i < leafCenters.length; i++) {
      const lc = leafCenters[i];
      const dx = u - lc.cx;
      const dy = v - lc.cy;
      if (Math.abs(dx) > 0.14 || Math.abs(dy) > 0.14) continue;
      const c = Math.cos(lc.rot);
      const s = Math.sin(lc.rot);
      const lx = (dx * c + dy * s) / lc.rx;
      const ly = (-dx * s + dy * c) / lc.ry;
      // Organic pointed oval leaf silhouette with subtle serration
      const serrate = 0.08 * Math.sin(Math.atan2(ly, lx) * 7.0);
      const d = Math.hypot(lx * (1 + Math.abs(ly) * 0.25), ly) + serrate;
      if (d < 1.0) {
        const edge = 1.0 - d;
        bestHit = Math.max(bestHit, Math.min(1, edge * 8.0));
        bestShade = lc.shade;
        veinDist = Math.min(veinDist, Math.abs(lx));
      }
    }
    const fine = tileableNoise(u, v, 32, 83);
    const vein = veinDist < 0.1 ? 0.18 : 0;
    const gBase = (128 + fine * 48) * bestShade + vein * 28;
    return {
      r: gBase * 0.66,
      g: gBase,
      b: gBase * 0.56,
      a: bestHit * 255,
    };
  }, 256);

  // 10. Alpha-Cutout Boxwood & Hedge Leaf Cluster Card (RGBA WebP)
  const boxLeaves = Array.from({ length: 78 }, (_, i) => {
    const angle = hash2(i, 7, 103) * Math.PI * 2;
    const rad = Math.sqrt(hash2(i, 8, 109)) * 0.43;
    return {
      cx: 0.5 + Math.cos(angle) * rad,
      cy: 0.5 + Math.sin(angle) * rad,
      r: 0.042 + hash2(i, 9, 113) * 0.032,
      rot: angle,
      shade: 0.72 + hash2(i, 10, 127) * 0.46,
    };
  });

  await saveRgbaCutoutTexture('boxwood-leaf', 512, (u, v) => {
    let bestHit = 0;
    let bestShade = 1;
    for (let i = 0; i < boxLeaves.length; i++) {
      const bl = boxLeaves[i];
      const dx = u - bl.cx;
      const dy = v - bl.cy;
      if (Math.abs(dx) > 0.09 || Math.abs(dy) > 0.09) continue;
      const d = Math.hypot(dx / bl.r, dy / (bl.r * 1.35));
      if (d < 1.0) {
        bestHit = Math.max(bestHit, Math.min(1, (1.0 - d) * 10.0));
        bestShade = bl.shade;
      }
    }
    const fine = tileableNoise(u, v, 40, 149);
    const gBase = (138 + fine * 44) * bestShade;
    return {
      r: gBase * 0.68,
      g: gBase,
      b: gBase * 0.58,
      a: bestHit * 255,
    };
  }, 256);

  console.log('Generated all WebP texture sets in public/textures');
}

// Helper to build a lathe/revolved mesh primitive in gltf-transform
function createLathePrimitive(doc, buffer, profile, segments = 16) {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);

    for (let j = 0; j < profile.length; j++) {
      const [radius, y] = profile[j];
      positions.push(radius * cos, y, radius * sin);
      uvs.push(i / segments, j / (profile.length - 1));

      // Approximate normal from profile slope
      const prev = profile[Math.max(0, j - 1)];
      const next = profile[Math.min(profile.length - 1, j + 1)];
      const dr = next[0] - prev[0];
      const dy = next[1] - prev[1];
      let nr = dy;
      let ny = -dr;
      const len = Math.hypot(nr, ny) || 1;
      nr /= len;
      ny /= len;
      normals.push(nr * cos, ny, nr * sin);
    }
  }

  const stride = profile.length;
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < stride - 1; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const posAcc = doc.createAccessor()
    .setType('VEC3')
    .setArray(new Float32Array(positions))
    .setBuffer(buffer);
  const normAcc = doc.createAccessor()
    .setType('VEC3')
    .setArray(new Float32Array(normals))
    .setBuffer(buffer);
  const uvAcc = doc.createAccessor()
    .setType('VEC2')
    .setArray(new Float32Array(uvs))
    .setBuffer(buffer);
  const idxAcc = doc.createAccessor()
    .setType('SCALAR')
    .setArray(new Uint16Array(indices))
    .setBuffer(buffer);

  return doc.createPrimitive()
    .setAttribute('POSITION', posAcc)
    .setAttribute('NORMAL', normAcc)
    .setAttribute('TEXCOORD_0', uvAcc)
    .setIndices(idxAcc);
}

function createBoxPrimitive(doc, buffer, w, h, d) {
  const hw = w / 2;
  const hh = h / 2;
  const hd = d / 2;
  // 24 verts for crisp flat normals
  const positions = new Float32Array([
    // +Z
    -hw, -hh, hd, hw, -hh, hd, hw, hh, hd, -hw, hh, hd,
    // -Z
    hw, -hh, -hd, -hw, -hh, -hd, -hw, hh, -hd, hw, hh, -hd,
    // +Y
    -hw, hh, hd, hw, hh, hd, hw, hh, -hd, -hw, hh, -hd,
    // -Y
    -hw, -hh, -hd, hw, -hh, -hd, hw, -hh, hd, -hw, -hh, hd,
    // +X
    hw, -hh, hd, hw, -hh, -hd, hw, hh, -hd, hw, hh, hd,
    // -X
    -hw, -hh, -hd, -hw, -hh, hd, -hw, hh, hd, -hw, hh, -hd,
  ]);
  const normals = new Float32Array([
    0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1,
    0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1,
    0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0,
    0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0,
    1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0,
    -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0,
  ]);
  const indices = new Uint16Array([
    0, 1, 2, 0, 2, 3,
    4, 5, 6, 4, 6, 7,
    8, 9, 10, 8, 10, 11,
    12, 13, 14, 12, 14, 15,
    16, 17, 18, 16, 18, 19,
    20, 21, 22, 20, 22, 23,
  ]);

  return doc.createPrimitive()
    .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(positions).setBuffer(buffer))
    .setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(normals).setBuffer(buffer))
    .setIndices(doc.createAccessor().setType('SCALAR').setArray(indices).setBuffer(buffer));
}

async function generateCompressedGLB() {
  console.log('Generating Meshopt-compressed GLB architectural detail assets...');
  await MeshoptEncoder.ready;

  const doc = new Document();
  const buffer = doc.createBuffer();
  const scene = doc.createScene('ArchitecturalDetails');

  const terracottaMat = doc.createMaterial('TerracottaPot')
    .setBaseColorFactor([0.38, 0.15, 0.10, 1.0])
    .setRoughnessFactor(0.84)
    .setMetallicFactor(0.02);

  const bronzeMat = doc.createMaterial('ArchitecturalBronze')
    .setBaseColorFactor([0.24, 0.20, 0.16, 1.0])
    .setRoughnessFactor(0.38)
    .setMetallicFactor(0.85);

  // 1. British Collared Chimney Pot (octagonal profile)
  const potProfile = [
    [0.18, 0.0],
    [0.19, 0.08],
    [0.165, 0.14],
    [0.15, 0.42],
    [0.17, 0.46],
    [0.145, 0.50],
    [0.165, 0.56],
    [0.13, 0.57],
    [0.12, 0.42],
  ];
  const potPrim = createLathePrimitive(doc, buffer, potProfile, 12).setMaterial(terracottaMat);
  const potMesh = doc.createMesh('ChimneyPotMesh').addPrimitive(potPrim);
  const potNode = doc.createNode('ChimneyPot').setMesh(potMesh);
  scene.addChild(potNode);

  // 2. Architectural Garden Bollard Light
  const bollardPrim = createBoxPrimitive(doc, buffer, 0.11, 0.68, 0.11).setMaterial(bronzeMat);
  const bollardCap = createBoxPrimitive(doc, buffer, 0.13, 0.05, 0.13).setMaterial(bronzeMat);
  const bollardMesh = doc.createMesh('BollardMesh').addPrimitive(bollardPrim);
  const bollardCapMesh = doc.createMesh('BollardCapMesh').addPrimitive(bollardCap);
  const bollardNode = doc.createNode('GardenBollard').setMesh(bollardMesh);
  const bollardCapNode = doc.createNode('GardenBollardCap').setMesh(bollardCapMesh).setTranslation([0, 0.36, 0]);
  bollardNode.addChild(bollardCapNode);
  scene.addChild(bollardNode);

  // 3. Exterior Architectural Wall Sconce
  const sconcePrim = createBoxPrimitive(doc, buffer, 0.10, 0.28, 0.12).setMaterial(bronzeMat);
  const sconceMesh = doc.createMesh('WallSconceMesh').addPrimitive(sconcePrim);
  const sconceNode = doc.createNode('ExteriorWallSconce').setMesh(sconceMesh);
  scene.addChild(sconceNode);

  doc.createExtension(EXTMeshoptCompression)
    .setRequired(true);
  await doc.transform(
    weld(),
    quantize(),
    meshopt({ encoder: MeshoptEncoder, level: 'medium' })
  );

  const io = new NodeIO()
    .registerExtensions([EXTMeshoptCompression, KHRMeshQuantization])
    .registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
  const glbBytes = await io.writeBinary(doc);
  const outPath = path.join(modelDir, 'architectural-details.glb');
  fs.writeFileSync(outPath, glbBytes);
  console.log(`Saved Meshopt-compressed GLB (${glbBytes.byteLength} bytes) to public/models/architectural-details.glb`);
}

await generateTextures();
await generateCompressedGLB();
