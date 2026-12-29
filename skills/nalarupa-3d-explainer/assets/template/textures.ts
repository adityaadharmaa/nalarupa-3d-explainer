import * as THREE from "three";

export interface ProceduralPBRSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.DataTexture;
}

/**
 * PRNG deterministik (Mulberry32) — mematuhi Remotion Guardrails (tanpa Math.random()).
 */
function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Konversi heightmap (0..1) menjadi tangent-space Normal Map (DataTexture) via filter Sobel.
 * Membuat pantulan rim light pada logam sikat, keramik, kayu, & alas kerja jauh lebih tajam
 * tanpa menambah jumlah poligon.
 */
export function heightToNormalTexture(
  heightField: Float32Array,
  size: number,
  strength = 2.2,
  repeatX = 1,
  repeatY = 1
): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  const sample = (x: number, y: number) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return heightField[wy * size + wx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = tl + 2 * l + bl - (tr + 2 * r + br);
      const dy = tl + 2 * t + tr - (bl + 2 * b + br);

      let nx = dx * strength;
      let ny = dy * strength;
      let nz = 1.0;
      const invLen = 1.0 / Math.hypot(nx, ny, nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      const idx = (y * size + x) * 4;
      data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }

  const normalTex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  normalTex.wrapS = THREE.RepeatWrapping;
  normalTex.wrapT = THREE.RepeatWrapping;
  normalTex.repeat.set(repeatX, repeatY);
  normalTex.colorSpace = THREE.NoColorSpace;
  normalTex.needsUpdate = true;
  return normalTex;
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 1. Logam Sikat (Brushed Steel / Copper) — ideal untuk silinder katup, rotor, & bodi mesin.
 */
export function createBrushedMetalTextures(
  baseHex = "#B8C0C8",
  seed = 101,
  normalStrength = 1.8,
  repeatX = 2,
  repeatY = 2
): ProceduralPBRSet {
  const size = 256;
  const rand = createSeededRandom(seed);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  const height = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const streak = (rand() - 0.5) * 0.28;
    const tone = Math.round(128 + streak * 110);
    ctx.fillStyle = `rgba(${tone}, ${tone}, ${tone}, 0.14)`;
    ctx.fillRect(0, y, size, 1);

    for (let x = 0; x < size; x++) {
      const micro = (rand() - 0.5) * 0.08;
      height[y * size + x] = 0.5 + streak + micro;
    }
  }

  return {
    map: finalizeColorTexture(canvas, repeatX, repeatY),
    normalMap: heightToNormalTexture(height, size, normalStrength, repeatX, repeatY),
  };
}

/**
 * 2. Lantai Keramik Garasi / Interior Muted — lengkap dengan alur nat (grout) normal map.
 */
export function createTileFloorTextures(
  tileHex = "#D8D0C5",
  groutHex = "#9E9589",
  seed = 202,
  repeatX = 6,
  repeatY = 6
): ProceduralPBRSet {
  const size = 256;
  const rand = createSeededRandom(seed);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = tileHex;
  ctx.fillRect(0, 0, size, size);

  const height = new Float32Array(size * size);
  for (let i = 0; i < size * size; i++) {
    const grain = (rand() - 0.5) * 0.06;
    height[i] = 0.85 + grain;
  }

  for (let i = 0; i < 900; i++) {
    const x = Math.floor(rand() * size);
    const y = Math.floor(rand() * size);
    ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(40,35,30,0.06)";
    ctx.fillRect(x, y, 2, 2);
  }

  const groutWidth = 6;
  ctx.fillStyle = groutHex;
  ctx.fillRect(0, 0, size, groutWidth);
  ctx.fillRect(0, 0, groutWidth, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (x < groutWidth || y < groutWidth) {
        height[y * size + x] = 0.15;
      }
    }
  }

  return {
    map: finalizeColorTexture(canvas, repeatX, repeatY),
    normalMap: heightToNormalTexture(height, size, 2.4, repeatX, repeatY),
  };
}

/**
 * 3. Alas Meja Kerja / Lab Mat — mikro-grid presisi untuk habitat elektronik & gadget.
 */
export function createSiliconeMatTextures(
  matHex = "#5A6572",
  lineHex = "#748190",
  seed = 303,
  repeatX = 4,
  repeatY = 4
): ProceduralPBRSet {
  const size = 256;
  const rand = createSeededRandom(seed);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = matHex;
  ctx.fillRect(0, 0, size, size);

  const height = new Float32Array(size * size);
  for (let i = 0; i < size * size; i++) {
    height[i] = 0.6 + (rand() - 0.5) * 0.08;
  }

  ctx.strokeStyle = lineHex;
  ctx.lineWidth = 2;
  const step = 64;
  for (let p = 0; p <= size; p += step) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (x % step < 2 || y % step < 2) {
        height[y * size + x] = 0.35;
      }
    }
  }

  return {
    map: finalizeColorTexture(canvas, repeatX, repeatY),
    normalMap: heightToNormalTexture(height, size, 1.5, repeatX, repeatY),
  };
}
