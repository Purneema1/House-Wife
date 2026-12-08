import * as THREE from 'three';
import { ObstacleBox } from './house';

export interface NepalSurroundingsRig {
  group: THREE.Group;
  waterTexture: THREE.CanvasTexture;
  prayerFlagMeshes: THREE.Mesh[];
  diyoFlames: THREE.Mesh[];
  mandalLight: THREE.PointLight;
  ghatLight: THREE.PointLight;
  stupaLight: THREE.PointLight;
  bellPivot: THREE.Group;
  foamRings: THREE.Mesh[];
  triggerBellRing: () => void;
  update: (elapsed: number, delta: number, isNightOrDusk: boolean) => void;
  dispose: () => void;
}

export function getNepalRiverCenterX(z: number): number {
  return 42.5 + Math.sin(z * 0.065) * 1.15;
}

export function getNepalSurfaceFloorY(x: number, z: number): number {
  // Arched Road Bridge over the Khola river (z: 11.0..16.6, x: 36.0..49.0)
  if (z >= 10.9 && z <= 16.7 && x >= 36.0 && x <= 49.0) {
    const t = THREE.MathUtils.clamp((x - 36.0) / 13.0, 0, 1);
    return Math.sin(t * Math.PI) * 0.44;
  }
  // Walkable Nepali Jholunge Suspension Bridge deck (z: 21.5..23.5, x: 35.4..49.2)
  if (z >= 21.5 && z <= 23.5 && x >= 35.4 && x <= 49.2) {
    const t = THREE.MathUtils.clamp((x - 35.4) / 13.8, 0, 1);
    // Gentle upward camber + natural walkway deck above river
    return 0.12 + Math.sin(t * Math.PI) * 0.62;
  }
  // Mandir Courtyard raised flagstone plaza (x: 24.4..32.8, z: 17.8..27.4)
  if (x >= 24.4 && x <= 32.8 && z >= 17.8 && z <= 27.4) {
    return 0.06;
  }
  return 0.0;
}

function createHimalayanWaterTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, size, 0);
    grad.addColorStop(0, '#0c4a6e');
    grad.addColorStop(0.18, '#0284c7');
    grad.addColorStop(0.5, '#0ea5e9');
    grad.addColorStop(0.82, '#0284c7');
    grad.addColorStop(1, '#0c4a6e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle glacial current ripples & bright sunlit surface threads
    for (let i = 0; i < 160; i++) {
      const rx = ((i * 73) % (size - 40)) + 20;
      const ry = (i * 41) % size;
      const len = 36 + (i % 5) * 22;
      const w = 1.5 + (i % 3) * 1.4;
      ctx.strokeStyle =
        i % 3 === 0
          ? 'rgba(224, 242, 254, 0.42)'
          : i % 2 === 0
            ? 'rgba(125, 211, 252, 0.34)'
            : 'rgba(186, 230, 253, 0.25)';
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + ((i % 2 === 0 ? 1 : -1) * 10), ry + len * 0.5, rx, ry + len);
      ctx.stroke();

      // Tile vertically across seam
      if (ry + len > size) {
        ctx.beginPath();
        ctx.moveTo(rx, ry - size);
        ctx.quadraticCurveTo(
          rx + ((i % 2 === 0 ? 1 : -1) * 10),
          ry - size + len * 0.5,
          rx,
          ry - size + len
        );
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 14);
  tex.needsUpdate = true;
  return tex;
}

function createNepaliBrickTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(0, 0, size, size);
    const rows = 12;
    const cols = 6;
    const rh = size / rows;
    const cw = size / cols;
    const palette = ['#9a3412', '#b91c1c', '#991b1b', '#c2410c', '#881337'];
    for (let r = 0; r < rows; r++) {
      const shift = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        ctx.fillStyle = palette[(r * 5 + c + 7) % palette.length];
        ctx.fillRect(c * cw + shift + 2, r * rh + 2, cw - 4, rh - 4);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;
  return tex;
}

function createStupaEyesTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Rich gilded gold Harmika background
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    // Pair of Wisdom Eyes
    [76, 180].forEach((ex) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex, 46, 26, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3.5;
      ctx.stroke();

      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath();
      ctx.arc(ex, 46, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(ex, 46, 4, 0, Math.PI * 2);
      ctx.fill();

      // Eyebrow arch
      ctx.strokeStyle = '#1e3a8a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(ex - 28, 30);
      ctx.quadraticCurveTo(ex, 16, ex + 28, 30);
      ctx.stroke();
    });

    // Third eye urnaa + Nepali numeral '1' (Ek / Unity) nose symbol
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(128, 30, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(128, 66, 7, Math.PI * 0.9, Math.PI * 2.2);
    ctx.quadraticCurveTo(132, 84, 124, 96);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a jagged 3D Himalayan snow-capped mountain peak geometry
 * using vertex colors blending slate granite rock -> glacial ice -> sunlit snow.
 */
function createHimalayanPeakGeometry(
  baseRadius: number,
  height: number,
  seed: number,
  twinFishtail = false
): THREE.BufferGeometry {
  const radSegs = 28;
  const hSegs = 12;
  const geo = new THREE.ConeGeometry(baseRadius, height, radSegs, hSegs, false);
  geo.translate(0, height * 0.5, 0);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);

  const rockCol = new THREE.Color(0x475569);
  const darkRockCol = new THREE.Color(0x334155);
  const mossBaseCol = new THREE.Color(0x3f6212);
  const iceCol = new THREE.Color(0xbae6fd);
  const snowCol = new THREE.Color(0xf8fafc);
  const workCol = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    let vx = pos.getX(i);
    let vy = pos.getY(i);
    let vz = pos.getZ(i);

    const normY = THREE.MathUtils.clamp(vy / height, 0, 1);
    const angle = Math.atan2(vz, vx);
    const dist = Math.hypot(vx, vz);

    // Multi-harmonic mountain ridges & sharp glacial flutes
    const ridge1 = Math.sin(angle * 4 + seed) * 0.24;
    const ridge2 = Math.cos(angle * 7 - seed * 1.7) * 0.12;
    const ridge3 = Math.sin(angle * 11 + vy * 0.35 + seed) * 0.06;
    const radialScale = 1 + (ridge1 + ridge2 + ridge3) * (1 - normY * 0.45);

    if (dist > 0.01) {
      vx *= radialScale;
      vz *= radialScale;
    }

    // Add iconic Machhapuchhre twin spire saddle if requested
    if (twinFishtail && normY > 0.72) {
      const saddle = Math.abs(Math.cos(angle));
      vy -= (1 - saddle) * height * 0.11 * ((normY - 0.72) / 0.28);
    } else if (normY > 0.15 && normY < 0.96) {
      vy += Math.sin(angle * 5 + seed * 2) * height * 0.03 * (1 - normY);
    }

    pos.setXYZ(i, vx, vy, vz);

    // Snowline varies organically with ridge gullies (snow dips lower in valleys)
    const gullyDrop = Math.sin(angle * 4 + seed) * 0.09 + Math.cos(angle * 7 - seed) * 0.04;
    const snowThresh = 0.43 + gullyDrop;

    if (normY < 0.16) {
      workCol.copy(mossBaseCol).lerp(darkRockCol, normY / 0.16);
    } else if (normY < snowThresh - 0.08) {
      const t = (normY - 0.16) / Math.max(0.05, snowThresh - 0.24);
      workCol.copy(darkRockCol).lerp(rockCol, t);
    } else if (normY < snowThresh + 0.04) {
      const t = (normY - (snowThresh - 0.08)) / 0.12;
      workCol.copy(rockCol).lerp(iceCol, t * 0.78);
    } else {
      const t = THREE.MathUtils.clamp((normY - (snowThresh + 0.04)) / 0.16, 0, 1);
      workCol.copy(iceCol).lerp(snowCol, t);
    }

    colors[i * 3] = workCol.r;
    colors[i * 3 + 1] = workCol.g;
    colors[i * 3 + 2] = workCol.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates terraced Nepalese green hillside ("Pahad") with sculpted contour khet steps.
 */
function createTerracedHillGeometry(
  radiusX: number,
  radiusZ: number,
  height: number,
  seed: number
): THREE.BufferGeometry {
  const radialSegs = 26;
  const ringSegs = 10;
  const geo = new THREE.ConeGeometry(1, height, radialSegs, ringSegs, false);
  geo.translate(0, height * 0.5, 0);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);

  const lushGreen = new THREE.Color(0x22c55e);
  const oliveKhet = new THREE.Color(0x65a30d);
  const forestTop = new THREE.Color(0x15803d);
  const earthTerrace = new THREE.Color(0x854d0e);
  const c = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    let vx = pos.getX(i);
    let vy = pos.getY(i);
    let vz = pos.getZ(i);

    const normY = THREE.MathUtils.clamp(vy / height, 0, 1);
    const angle = Math.atan2(vz, vx);
    const organic = 1 + Math.sin(angle * 3 + seed) * 0.18 + Math.cos(angle * 5 - seed) * 0.09;

    vx *= radiusX * organic;
    vz *= radiusZ * organic;

    // Stepped terrace profile (khet contours!)
    const steps = 6;
    const steppedY =
      normY < 0.85
        ? Math.floor(normY * steps) / steps * height +
          ((normY * steps) % 1) * (height / steps) * 0.45
        : vy;
    vy = THREE.MathUtils.lerp(vy, steppedY, 0.42);
    pos.setXYZ(i, vx, vy, vz);

    const band = (normY * steps) % 1;
    if (normY > 0.72) {
      c.copy(lushGreen).lerp(forestTop, (normY - 0.72) / 0.28);
    } else if (band < 0.25) {
      c.copy(earthTerrace).lerp(oliveKhet, 0.35);
    } else {
      c.copy(oliveKhet).lerp(lushGreen, 0.55);
    }
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

export function createNepalSurroundings(
  obstacles: ObstacleBox[],
  indoorLights: THREE.PointLight[],
  isSoftwareGl: boolean
): NepalSurroundingsRig {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const prayerFlagMeshes: THREE.Mesh[] = [];
  const diyoFlames: THREE.Mesh[] = [];
  const foamRings: THREE.Mesh[] = [];

  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Shared materials for Nepal landmarks
  const brickTex = track(createNepaliBrickTexture());
  const stupaEyesTex = track(createStupaEyesTexture());
  const waterTexture = track(createHimalayanWaterTexture());

  const redBrickMat = track(
    new THREE.MeshStandardMaterial({
      map: brickTex,
      color: 0xdc4a2d,
      roughness: 0.84,
    })
  );
  const stoneGreyMat = track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.86 }));
  const stoneDarkMat = track(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 }));
  const newariWoodMat = track(new THREE.MeshStandardMaterial({ color: 0x5c2c16, roughness: 0.72 }));
  const pagodaRoofMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xb91c1c,
      roughness: 0.56,
      metalness: 0.14,
    })
  );
  const copperTrimMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.32,
      metalness: 0.72,
    })
  );
  const goldMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xb45309,
      emissiveIntensity: 0.25,
      roughness: 0.22,
      metalness: 0.88,
    })
  );
  const marigoldMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 0.18,
      roughness: 0.65,
    })
  );
  const whitewashMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.88 }));

  const prayerFlagColors = [0x2563eb, 0xf8fafc, 0xdc2626, 0x16a34a, 0xfacc15];
  const prayerFlagMats = prayerFlagColors.map((hex) =>
    track(
      new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.75,
        side: THREE.DoubleSide,
      })
    )
  );
  const sharedFlagGeo = track(new THREE.PlaneGeometry(0.28, 0.34, 1, 2));
  sharedFlagGeo.translate(0, -0.17, 0);

  const addPrayerFlagLine = (
    p1: THREE.Vector3,
    p2: THREE.Vector3,
    sag = 0.45,
    count = 15
  ) => {
    const linePts: THREE.Vector3[] = [];
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const pt = new THREE.Vector3().lerpVectors(p1, p2, t);
      pt.y -= Math.sin(t * Math.PI) * sag;
      linePts.push(pt);
    }
    const ropeGeo = track(new THREE.BufferGeometry().setFromPoints(linePts));
    const ropeMat = track(new THREE.LineBasicMaterial({ color: 0x334155 }));
    group.add(new THREE.Line(ropeGeo, ropeMat));

    const spanYaw = Math.atan2(p2.x - p1.x, p2.z - p1.z);
    for (let i = 1; i < count; i++) {
      const t = i / count;
      const fx = THREE.MathUtils.lerp(p1.x, p2.x, t);
      const fz = THREE.MathUtils.lerp(p1.z, p2.z, t);
      const fy = THREE.MathUtils.lerp(p1.y, p2.y, t) - Math.sin(t * Math.PI) * sag;
      const flag = new THREE.Mesh(
        sharedFlagGeo,
        prayerFlagMats[(i - 1) % prayerFlagMats.length]
      );
      flag.position.set(fx, fy, fz);
      flag.rotation.y = spanYaw + Math.PI / 2;
      flag.userData.phase = i * 0.55 + p1.x * 0.1;
      group.add(flag);
      prayerFlagMeshes.push(flag);
    }
  };

  // =========================================================================
  // 1. GRAND 3D NEPAL HIMALAYAS (HIMAL) + TERRACED GREEN HILLS (PAHAD)
  // =========================================================================
  const himalGroup = new THREE.Group();
  const peakMat = track(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.82,
      flatShading: true,
    })
  );
  const hillMat = track(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.9,
      flatShading: true,
    })
  );

  // Ring A: Iconic High Snow-Capped Himalayan Peaks arching around North, NW & NE
  const himalPeakSpecs: {
    x: number;
    z: number;
    r: number;
    h: number;
    seed: number;
    fishtail?: boolean;
  }[] = [
    { x: -102, z: -48, r: 24, h: 36, seed: 1.2 },
    { x: -82, z: -74, r: 28, h: 46, seed: 2.6 },
    { x: -54, z: -88, r: 30, h: 52, seed: 3.9 },
    { x: -24, z: -96, r: 32, h: 58, seed: 5.1, fishtail: true }, // Machhapuchhre-style twin spire
    { x: 6, z: -100, r: 34, h: 64, seed: 6.4 }, // Sagarmatha majestic central peak
    { x: 38, z: -92, r: 30, h: 54, seed: 7.8 },
    { x: 68, z: -78, r: 29, h: 48, seed: 9.1 },
    { x: 96, z: -56, r: 25, h: 38, seed: 10.5 },
    { x: -108, z: -12, r: 22, h: 31, seed: 11.7 },
    { x: 106, z: -10, r: 22, h: 32, seed: 12.9 },
  ];

  himalPeakSpecs.forEach((p) => {
    const pGeo = track(createHimalayanPeakGeometry(p.r, p.h, p.seed, Boolean(p.fishtail)));
    const mesh = new THREE.Mesh(pGeo, peakMat);
    mesh.position.set(p.x, -0.5, p.z);
    mesh.rotation.y = p.seed;
    himalGroup.add(mesh);
  });

  // Ring B: Terraced Green Nepalese Foothills ("Pahad") & Khet contours
  const terracedHillSpecs: { x: number; z: number; rx: number; rz: number; h: number; seed: number }[] = [
    { x: -64, z: -42, rx: 22, rz: 16, h: 13.5, seed: 1.1 },
    { x: -34, z: -48, rx: 24, rz: 16, h: 15.0, seed: 2.4 },
    { x: -4, z: -52, rx: 26, rz: 18, h: 16.5, seed: 3.7 },
    { x: 24, z: -48, rx: 23, rz: 16, h: 14.5, seed: 4.9 },
    { x: 66, z: -44, rx: 22, rz: 16, h: 14.0, seed: 6.2 },
    { x: -72, z: -4, rx: 18, rz: 24, h: 12.5, seed: 7.4 },
    { x: -72, z: 32, rx: 18, rz: 24, h: 11.5, seed: 8.6 },
    { x: 76, z: -6, rx: 18, rz: 24, h: 13.0, seed: 9.8 },
    { x: 76, z: 34, rx: 18, rz: 24, h: 12.0, seed: 10.9 },
  ];

  terracedHillSpecs.forEach((h) => {
    const hGeo = track(createTerracedHillGeometry(h.rx, h.rz, h.h, h.seed));
    const mesh = new THREE.Mesh(hGeo, hillMat);
    mesh.position.set(h.x, -0.2, h.z);
    himalGroup.add(mesh);
  });

  // InstancedMesh Himalayan Chir Pine & Red Laligurans (Rhododendron) trees on Foothills
  const pineCount = isSoftwareGl ? 65 : 130;
  const pineTrunkGeo = track(new THREE.CylinderGeometry(0.14, 0.24, 1.4, 6));
  const pineConeGeo = track(new THREE.ConeGeometry(1.15, 3.6, 7));
  const pineTrunkMat = track(new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.92 }));
  const pineLeafMat = track(new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.84 }));

  const pineTrunks = new THREE.InstancedMesh(pineTrunkGeo, pineTrunkMat, pineCount);
  const pineCones = new THREE.InstancedMesh(pineConeGeo, pineLeafMat, pineCount);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < pineCount; i++) {
    let px = 0;
    let pz = 0;
    let py = 0;
    if (i < pineCount * 0.6) {
      // North foothills
      const t = i / (pineCount * 0.6);
      px = -74 + t * 148 + Math.sin(i * 3.1) * 4;
      pz = -28 - (i % 5) * 4.2;
      if (Math.abs(px - 42.5) < 6.5) px += 10; // Keep river gorge clear
      py = (i % 4) * 1.4;
    } else if (i < pineCount * 0.8) {
      // West side hills
      const j = i - Math.floor(pineCount * 0.6);
      px = -56 - (j % 4) * 3.6;
      pz = -24 + j * 3.4;
      py = (j % 3) * 1.3;
    } else {
      // East side hills
      const j = i - Math.floor(pineCount * 0.8);
      px = 58 + (j % 4) * 3.8;
      pz = -24 + j * 3.4;
      py = (j % 3) * 1.3;
    }
    const sc = 0.85 + (i % 5) * 0.16;
    dummy.position.set(px, py + 0.7 * sc, pz);
    dummy.scale.setScalar(sc);
    dummy.rotation.y = i * 1.1;
    dummy.updateMatrix();
    pineTrunks.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px, py + 2.5 * sc, pz);
    dummy.updateMatrix();
    pineCones.setMatrixAt(i, dummy.matrix);
  }
  pineTrunks.instanceMatrix.needsUpdate = true;
  pineCones.instanceMatrix.needsUpdate = true;
  himalGroup.add(pineTrunks, pineCones);

  // InstancedMesh Crimson Laligurans (Nepali Rhododendron) Tree Blossoms + Rural Terraced Pahad Cottages ("Ghar")
  const hutCount = isSoftwareGl ? 6 : 12;
  const hutWallGeo = track(new THREE.BoxGeometry(2.8, 1.8, 2.2));
  const hutRoofGeo = track(new THREE.ConeGeometry(2.35, 1.15, 4));
  const hutWallMat = track(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 }));
  const hutRoofMat = track(new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.72 }));
  const hutWalls = new THREE.InstancedMesh(hutWallGeo, hutWallMat, hutCount);
  const hutRoofs = new THREE.InstancedMesh(hutRoofGeo, hutRoofMat, hutCount);
  const hutSpecs: [number, number, number, number][] = [
    [-58, 3.6, -34, 0.3],
    [-46, 5.2, -38, -0.4],
    [-28, 4.4, -36, 0.15],
    [-10, 5.0, -40, -0.2],
    [14, 4.8, -38, 0.4],
    [30, 3.8, -34, -0.35],
    [-64, 4.0, -14, 1.2],
    [-64, 3.5, 18, 1.5],
    [68, 4.2, -16, -1.3],
    [68, 3.6, 22, -1.6],
    [54, 4.8, -36, 0.25],
    [-18, 6.4, -44, -0.15],
  ];
  for (let i = 0; i < hutCount; i++) {
    const [hx, hy, hz, hrot] = hutSpecs[i];
    dummy.position.set(hx, hy, hz);
    dummy.scale.setScalar(1);
    dummy.rotation.set(0, hrot, 0);
    dummy.updateMatrix();
    hutWalls.setMatrixAt(i, dummy.matrix);

    dummy.position.set(hx, hy + 1.42, hz);
    dummy.rotation.set(0, hrot + Math.PI / 4, 0);
    dummy.updateMatrix();
    hutRoofs.setMatrixAt(i, dummy.matrix);
  }
  hutWalls.instanceMatrix.needsUpdate = true;
  hutRoofs.instanceMatrix.needsUpdate = true;
  himalGroup.add(hutWalls, hutRoofs);

  // Instanced Crimson Laligurans Blooms scattered on hillside pines
  const bloomCount = isSoftwareGl ? 24 : 48;
  const bloomGeo = track(new THREE.SphereGeometry(0.42, 6, 5));
  const bloomMat = track(new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.65 }));
  const blooms = new THREE.InstancedMesh(bloomGeo, bloomMat, bloomCount);
  for (let i = 0; i < bloomCount; i++) {
    const t = i / bloomCount;
    let bx = -68 + t * 136;
    if (Math.abs(bx - 42.5) < 6.5) bx += 11;
    const bz = -27 - (i % 4) * 3.8;
    const by = 2.6 + (i % 4) * 1.35;
    dummy.position.set(bx, by, bz);
    dummy.scale.setScalar(0.85 + (i % 3) * 0.22);
    dummy.rotation.set(0, i, 0);
    dummy.updateMatrix();
    blooms.setMatrixAt(i, dummy.matrix);
  }
  blooms.instanceMatrix.needsUpdate = true;
  himalGroup.add(blooms);

  // Wispy Alpine Mist/Cloud Collars drifting near high Himalayas
  const mistMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xf8fafc,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    })
  );
  const mistGeo = track(new THREE.SphereGeometry(1, 10, 8));
  [-48, -14, 18, 52].forEach((mx, idx) => {
    for (let k = 0; k < 3; k++) {
      const m = new THREE.Mesh(mistGeo, mistMat);
      m.position.set(mx + k * 6 - 6, 17 + (idx % 2) * 4, -76 + k * 2);
      m.scale.set(9.5, 1.5, 3.2);
      himalGroup.add(m);
    }
  });

  // =========================================================================
  // 2. HILLTOP WHITE STUPA (CHORTEN) & PRAYER FLAGS BEHIND BACKYARD (-24, -18)
  // =========================================================================
  const stupaGroup = new THREE.Group();
  stupaGroup.position.set(-24.5, 0, -18.5);
  obstacles.push({ minX: -27.2, maxX: -21.8, minZ: -21.2, maxZ: -15.8 });

  const stupaMound = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 5.2, 0.85, 16), hillMat);
  stupaMound.position.y = 0.42;
  stupaGroup.add(stupaMound);

  const plinth1 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.45, 3.8), stoneGreyMat);
  plinth1.position.y = 1.05;
  stupaGroup.add(plinth1);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1.55, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
    whitewashMat
  );
  dome.position.y = 1.25;
  dome.castShadow = true;
  stupaGroup.add(dome);

  const harmikaMat = track(new THREE.MeshStandardMaterial({ map: stupaEyesTex, roughness: 0.35 }));
  const harmika = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.52, 0.95), harmikaMat);
  harmika.position.y = 2.95;
  stupaGroup.add(harmika);

  const spireBase = new THREE.Mesh(new THREE.ConeGeometry(0.54, 1.35, 12), goldMat);
  spireBase.position.y = 3.85;
  stupaGroup.add(spireBase);

  const stupaTop = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), goldMat);
  stupaTop.position.y = 4.6;
  stupaGroup.add(stupaTop);

  const stupaLight = new THREE.PointLight(0xfde68a, 0.0, 14, 1.8);
  stupaLight.position.set(-24.5, 4.2, -16.5);
  indoorLights.push(stupaLight);
  himalGroup.add(stupaLight);

  // Prayer flag lines radiating from Stupa spire out to 4 wooden poles!
  [
    [-4.8, 3.2, -3.5],
    [4.8, 3.2, -3.5],
    [-4.8, 3.0, 4.2],
    [4.8, 3.0, 4.2],
  ].forEach(([px, py, pz]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, py + 0.3, 8), newariWoodMat);
    pole.position.set(px, (py + 0.3) / 2, pz);
    stupaGroup.add(pole);
    addPrayerFlagLine(
      new THREE.Vector3(-24.5, 4.35, -18.5),
      new THREE.Vector3(-24.5 + px, py, -18.5 + pz),
      0.38,
      11
    );
  });

  himalGroup.add(stupaGroup);
  group.add(himalGroup);

  // =========================================================================
  // 3. FLOWING 3D HIMALAYAN KHOLA RIVER + STONES + ROAD BRIDGE + JHOLUNGE PUL
  // =========================================================================
  const riverGroup = new THREE.Group();
  const zMin = -88;
  const zMax = 76;
  const zSegs = 132;
  const riverHalfW = 3.15;

  // Build curved ribbon geometry for both dark riverbed and animated water surface
  const buildRiverRibbon = (yOffset: number, halfWidth: number): THREE.BufferGeometry => {
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let i = 0; i <= zSegs; i++) {
      const t = i / zSegs;
      const z = THREE.MathUtils.lerp(zMin, zMax, t);
      const cx = getNepalRiverCenterX(z);
      const hw = halfWidth + Math.sin(z * 0.14) * 0.28;

      positions.push(cx - hw, yOffset, z);
      positions.push(cx, yOffset, z);
      positions.push(cx + hw, yOffset, z);

      uvs.push(0, t * 2.2);
      uvs.push(0.5, t * 2.2);
      uvs.push(1, t * 2.2);

      if (i < zSegs) {
        const row = i * 3;
        const next = (i + 1) * 3;
        indices.push(row, next, row + 1);
        indices.push(row + 1, next, next + 1);
        indices.push(row + 1, next + 1, next + 2);
        indices.push(row + 1, next + 2, row + 2);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  };

  // Correct triangle winding on outer strip
  const riverBedGeo = track(buildRiverRibbon(0.028, riverHalfW + 0.55));
  const riverBedMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0f293a, roughness: 0.92 })
  );
  const riverBedMesh = new THREE.Mesh(riverBedGeo, riverBedMat);
  riverBedMesh.receiveShadow = true;
  riverGroup.add(riverBedMesh);

  const waterGeo = track(buildRiverRibbon(0.09, riverHalfW));
  const waterMat = track(
    new THREE.MeshStandardMaterial({
      map: waterTexture,
      color: 0x7dd3fc,
      emissive: 0x0284c7,
      emissiveIntensity: 0.14,
      roughness: 0.12,
      metalness: 0.28,
      transparent: true,
      opacity: 0.86,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  riverGroup.add(waterMesh);

  // Riverbank pebbles & smooth rounded granite boulders along both banks + mid-stream rapids
  const boulderGeo = track(new THREE.DodecahedronGeometry(1, 1));
  const boulderMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.72,
    })
  );
  const bankRocks: { x: number; y: number; z: number; sx: number; sy: number; sz: number; rot: number; col: number }[] = [];
  const rockTints = [0x94a3b8, 0x64748b, 0xa8a29e, 0x78716c, 0xcbd5e1];

  for (let rz = -52; rz <= 54; rz += 1.65) {
    // Keep Road Bridge approach clean (z: 10.6..17.0) and Ghat steps clear (z: 19.6..25.4 on west bank)
    const cx = getNepalRiverCenterX(rz);
    const bankW = riverHalfW + 0.25 + Math.sin(rz * 0.14) * 0.28;

    if (rz < 10.5 || rz > 17.2) {
      if (!(rz >= 19.4 && rz <= 25.6)) {
        bankRocks.push({
          x: cx - bankW - ((Math.abs(rz * 7) % 5) * 0.08),
          y: 0.08,
          z: rz,
          sx: 0.45 + (Math.abs(rz) % 3) * 0.18,
          sy: 0.24 + (Math.abs(rz) % 2) * 0.1,
          sz: 0.48 + (Math.abs(rz * 3) % 3) * 0.16,
          rot: rz * 0.7,
          col: rockTints[Math.abs(Math.floor(rz)) % rockTints.length],
        });
      }
      bankRocks.push({
        x: cx + bankW + ((Math.abs(rz * 11) % 5) * 0.08),
        y: 0.08,
        z: rz + 0.45,
        sx: 0.48 + (Math.abs(rz * 2) % 3) * 0.18,
        sy: 0.25 + (Math.abs(rz) % 2) * 0.1,
        sz: 0.5,
        rot: -rz * 0.5,
        col: rockTints[Math.abs(Math.floor(rz) + 2) % rockTints.length],
      });
    }
  }

  // Mid-stream river boulders with whitewater foam rings!
  const foamMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    })
  );
  const foamRingGeo = track(new THREE.RingGeometry(0.42, 0.72, 18));
  foamRingGeo.rotateX(-Math.PI / 2);

  [-26, -12, 2.5, 8.2, 19.2, 28.5, 39.0].forEach((rz, idx) => {
    const cx = getNepalRiverCenterX(rz) + (idx % 2 === 0 ? -0.95 : 0.85);
    bankRocks.push({
      x: cx,
      y: 0.09,
      z: rz,
      sx: 0.52,
      sy: 0.34,
      sz: 0.46,
      rot: idx * 1.2,
      col: 0x64748b,
    });
    const foam = new THREE.Mesh(foamRingGeo, foamMat);
    foam.position.set(cx, 0.105, rz);
    foam.userData.phase = idx * 1.4;
    riverGroup.add(foam);
    foamRings.push(foam);
  });

  const bankInstanced = new THREE.InstancedMesh(boulderGeo, boulderMat, bankRocks.length);
  const rockColor = new THREE.Color();
  bankRocks.forEach((rk, idx) => {
    dummy.position.set(rk.x, rk.y, rk.z);
    dummy.scale.set(rk.sx, rk.sy, rk.sz);
    dummy.rotation.set(0.12, rk.rot, 0.08);
    dummy.updateMatrix();
    bankInstanced.setMatrixAt(idx, dummy.matrix);
    rockColor.setHex(rk.col);
    bankInstanced.setColorAt(idx, rockColor);
  });
  bankInstanced.instanceMatrix.needsUpdate = true;
  if (bankInstanced.instanceColor) bankInstanced.instanceColor.needsUpdate = true;
  bankInstanced.receiveShadow = true;
  riverGroup.add(bankInstanced);

  // River Obstacle Boxes (leave BOTH Road Bridge z:10.9..16.7 AND Suspension Bridge z:21.55..23.45 wide open!)
  obstacles.push(
    { minX: 39.3, maxX: 46.2, minZ: -35.0, maxZ: 10.85 },
    { minX: 39.3, maxX: 46.2, minZ: 16.75, maxZ: 21.48 },
    { minX: 39.3, maxX: 46.2, minZ: 23.52, maxZ: 36.0 }
  );

  // 3A. Arched Stone Road Bridge across the Khola (z = 13.8, x = 36.0..49.0)
  const roadBridge = new THREE.Group();
  const roadBridgeAsphalt = track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.82 }));
  const segCount = 14;
  for (let i = 0; i < segCount; i++) {
    const t0 = i / segCount;
    const t1 = (i + 1) / segCount;
    const tm = (t0 + t1) * 0.5;
    const x0 = 36.0 + t0 * 13.0;
    const x1 = 36.0 + t1 * 13.0;
    const y0 = Math.sin(t0 * Math.PI) * 0.44;
    const y1 = Math.sin(t1 * Math.PI) * 0.44;
    const segLen = Math.hypot(x1 - x0, y1 - y0) + 0.05;
    const ang = Math.atan2(y1 - y0, x1 - x0);

    const deckSeg = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.14, 5.7), roadBridgeAsphalt);
    deckSeg.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5 - 0.04, 13.8);
    deckSeg.rotation.z = ang;
    deckSeg.receiveShadow = true;
    roadBridge.add(deckSeg);

    // Carved stone parapet walls on North & South road edges
    [-2.82, 2.82].forEach((dz) => {
      const curb = new THREE.Mesh(
        new THREE.BoxGeometry(segLen, 0.46, 0.24),
        i % 2 === 0 ? stoneGreyMat : redBrickMat
      );
      curb.position.set((x0 + x1) * 0.5, Math.sin(tm * Math.PI) * 0.44 + 0.22, 13.8 + dz);
      curb.rotation.z = ang;
      roadBridge.add(curb);
    });
  }
  // Bridge Corner Stone Pillars
  [
    [36.0, 10.95],
    [49.0, 10.95],
    [36.0, 16.65],
    [49.0, 16.65],
  ].forEach(([bx, bz]) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.95, 0.55), stoneGreyMat);
    pillar.position.set(bx, 0.475, bz);
    roadBridge.add(pillar);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.68), copperTrimMat);
    cap.position.set(bx, 1.0, bz);
    roadBridge.add(cap);
  });
  riverGroup.add(roadBridge);

  // 3B. Walkable Nepali Jholunge Suspension Bridge (z = 22.5, x = 35.4..49.2)
  const suspBridge = new THREE.Group();
  const steelTowerMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.42, metalness: 0.68 })
  );
  const deckPlankMat = track(
    new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.78 })
  );
  const cableMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.85 })
  );

  // Twin Blue Painted Steel A-Frame Towers
  [36.2, 48.4].forEach((tx) => {
    [-0.92, 0.92].forEach((tz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 3.6, 8), steelTowerMat);
      post.position.set(tx, 1.8, 22.5 + tz);
      suspBridge.add(post);
    });
    const crossTop = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 2.1), steelTowerMat);
    crossTop.position.set(tx, 3.45, 22.5);
    suspBridge.add(crossTop);
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.45, 8), goldMat);
    finial.position.set(tx, 3.75, 22.5);
    suspBridge.add(finial);

    // Concrete anchor abutment blocks
    const abutt = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 2.2), stoneGreyMat);
    abutt.position.set(tx, 0.21, 22.5);
    suspBridge.add(abutt);
  });

  // Bridge Wooden Deck Planks (with slight natural upward arch)
  const plankCount = 26;
  for (let i = 0; i <= plankCount; i++) {
    const t = i / plankCount;
    const px = 35.4 + t * 13.8;
    const py = 0.12 + Math.sin(t * Math.PI) * 0.62;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 1.72), deckPlankMat);
    plank.position.set(px, py - 0.03, 22.5);
    plank.receiveShadow = true;
    suspBridge.add(plank);
  }

  // Sweeping Catenary Suspension Cables & Vertical Suspender Rods + Side Railings
  [-0.86, 0.86].forEach((rz) => {
    const cablePts: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const cx = 36.2 + t * 12.2;
      // Catenary sag from tower top y=3.45 down to mid-span y=1.82
      const sag = Math.sin(t * Math.PI) * 1.65;
      const cy = 3.45 - sag;
      cablePts.push(new THREE.Vector3(cx, cy, 22.5 + rz));
    }
    const cableCurve = new THREE.CatmullRomCurve3(cablePts);
    const cableGeo = track(new THREE.TubeGeometry(cableCurve, 24, 0.032, 6, false));
    suspBridge.add(new THREE.Mesh(cableGeo, cableMat));

    // Handrail mesh cable
    const railPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const rx = 35.6 + t * 13.4;
      const ry = 1.05 + Math.sin(t * Math.PI) * 0.62;
      railPts.push(new THREE.Vector3(rx, ry, 22.5 + rz));
    }
    const railCurve = new THREE.CatmullRomCurve3(railPts);
    const railGeo = track(new THREE.TubeGeometry(railCurve, 16, 0.022, 6, false));
    suspBridge.add(new THREE.Mesh(railGeo, cableMat));

    // Suspender vertical drop cables
    for (let i = 1; i < 12; i++) {
      const t = i / 12;
      const sx = 36.2 + t * 12.2;
      const topY = 3.45 - Math.sin(t * Math.PI) * 1.65;
      const botY = 0.14 + Math.sin(((sx - 35.4) / 13.8) * Math.PI) * 0.62;
      const rodH = Math.max(0.2, topY - botY);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, rodH, 5), cableMat);
      rod.position.set(sx, botY + rodH * 0.5, 22.5 + rz);
      suspBridge.add(rod);
    }
  });

  // Bridge side-rail obstacles so Purnima stays on the bridge deck safely when crossing
  obstacles.push(
    { minX: 35.8, maxX: 48.8, minZ: 21.4, maxZ: 21.62 },
    { minX: 35.8, maxX: 48.8, minZ: 23.38, maxZ: 23.62 }
  );

  // Prayer Flags fluttering along BOTH Suspension Bridge Cables!
  addPrayerFlagLine(
    new THREE.Vector3(36.2, 3.45, 21.64),
    new THREE.Vector3(48.4, 3.45, 21.64),
    1.52,
    18
  );
  addPrayerFlagLine(
    new THREE.Vector3(36.2, 3.45, 23.36),
    new THREE.Vector3(48.4, 3.45, 23.36),
    1.52,
    18
  );
  riverGroup.add(suspBridge);

  // 3C. Carved Nepali Stone River Ghat & Dhunge Dhara Water Spout (x = 34.4..39.2, z = 19.6..25.4)
  const ghatGroup = new THREE.Group();
  for (let step = 0; step < 4; step++) {
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.08, 5.2),
      step % 2 === 0 ? stoneGreyMat : stoneDarkMat
    );
    slab.position.set(35.2 + step * 0.85, 0.14 - step * 0.025, 22.5);
    slab.receiveShadow = true;
    ghatGroup.add(slab);
  }
  // Carved Stone Dhunge Dhara Spout pouring into river
  const dharaFrame = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.85, 0.9), stoneDarkMat);
  dharaFrame.position.set(38.1, 0.44, 20.3);
  ghatGroup.add(dharaFrame);
  const dharaSpout = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.16, 0.22), copperTrimMat);
  dharaSpout.position.set(38.55, 0.58, 20.3);
  ghatGroup.add(dharaSpout);
  const dharaStream = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.045, 0.55, 8),
    track(
      new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: 0.78,
      })
    )
  );
  dharaStream.position.set(38.92, 0.3, 20.3);
  ghatGroup.add(dharaStream);

  // Ghat Aarti Oil Lamp Pillars
  [19.9, 25.1].forEach((gz) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.95, 8), stoneDarkMat);
    post.position.set(36.2, 0.48, gz);
    ghatGroup.add(post);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.08, 0.12, 10), copperTrimMat);
    bowl.position.set(36.2, 0.98, gz);
    ghatGroup.add(bowl);
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.075, 0.18, 8),
      track(
        new THREE.MeshBasicMaterial({
          color: 0xfef08a,
        })
      )
    );
    flame.position.set(36.2, 1.12, gz);
    ghatGroup.add(flame);
    diyoFlames.push(flame);
  });

  const ghatLight = new THREE.PointLight(0xfbbf24, 0.0, 11, 1.8);
  ghatLight.position.set(36.6, 1.6, 22.5);
  indoorLights.push(ghatLight);
  ghatGroup.add(ghatLight);

  // Wooden Nepali Khola Dunga Boat moored near the Ghat steps
  const dungaBoat = new THREE.Group();
  dungaBoat.position.set(40.15, 0.14, 24.8);
  dungaBoat.rotation.y = 0.12;
  const boatHull = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.24, 2.45), newariWoodMat);
  dungaBoat.add(boatHull);
  const boatBow = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.8, 4), newariWoodMat);
  boatBow.rotation.x = Math.PI / 2;
  boatBow.rotation.y = Math.PI / 4;
  boatBow.position.z = 1.48;
  dungaBoat.add(boatBow);
  const boatBench = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 0.28), copperTrimMat);
  boatBench.position.set(0, 0.12, 0.15);
  dungaBoat.add(boatBench);
  ghatGroup.add(dungaBoat);

  riverGroup.add(ghatGroup);

  group.add(riverGroup);

  // =========================================================================
  // 4. AUTHENTIC 3D NEPALI PAGODA MANDIR COMPLEX (cx = 28.6, cz = 22.8)
  // Facing North (-Z) toward main street & overlooking the Khola Ghat!
  // =========================================================================
  const mandirRoot = new THREE.Group();
  mandirRoot.position.set(28.6, 0, 22.8);
  mandirRoot.rotation.y = Math.PI; // +Z local is facing North (-Z world) toward main street!

  // 4A. Flagstone Temple Plaza ("Prangan")
  const courtyard = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.08, 9.6), stoneGreyMat);
  courtyard.position.set(0, 0.03, 0);
  courtyard.receiveShadow = true;
  mandirRoot.add(courtyard);

  // Sidewalk connecting path from main road sidewalk (z = 17.2) to Mandir steps
  const entryPath = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.05, 1.8), stoneDarkMat);
  entryPath.position.set(0, 0.025, 5.1);
  entryPath.receiveShadow = true;
  mandirRoot.add(entryPath);

  // 4B. 3-Step Carved Plinth ("Pedi") + Entrance Stairs
  const pedi1 = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.18, 4.8), redBrickMat);
  pedi1.position.y = 0.13;
  pedi1.castShadow = true;
  pedi1.receiveShadow = true;
  mandirRoot.add(pedi1);

  const pedi2 = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.18, 4.1), stoneDarkMat);
  pedi2.position.y = 0.31;
  pedi2.castShadow = true;
  pedi2.receiveShadow = true;
  mandirRoot.add(pedi2);

  const pedi3 = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.18, 3.5), redBrickMat);
  pedi3.position.y = 0.49;
  pedi3.castShadow = true;
  pedi3.receiveShadow = true;
  mandirRoot.add(pedi3);

  // Grand Stone Staircase on front (+Z local -> North world)
  [0, 1, 2].forEach((s) => {
    const stair = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.16, 0.44), stoneGreyMat);
    stair.position.set(0, 0.12 + s * 0.16, 2.55 - s * 0.38);
    stair.castShadow = true;
    stair.receiveShadow = true;
    mandirRoot.add(stair);
  });

  // Twin Carved Stone Guardian Lions ("Singha") + Brass Kalash Urns flanking entrance steps
  [-1.35, 1.35].forEach((lx) => {
    const lion = new THREE.Group();
    lion.position.set(lx, 0.06, 2.75);
    const lBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.32, 0.68), stoneDarkMat);
    lBase.position.y = 0.16;
    lion.add(lBase);
    const lBody = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.48, 0.44), stoneGreyMat);
    lBody.position.set(0, 0.56, -0.04);
    lion.add(lBody);
    const lHead = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), stoneGreyMat);
    lHead.position.set(0, 0.88, 0.1);
    lion.add(lHead);
    const lMane = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 6, 12), stoneDarkMat);
    lMane.position.set(0, 0.88, 0.04);
    lion.add(lMane);
    mandirRoot.add(lion);

    const kalash = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), copperTrimMat);
    kalash.position.set(lx * 0.78, 0.24, 2.55);
    mandirRoot.add(kalash);
  });

  // Sacred Brass Nandi Bull Statue on Plinth in front of Shivling Sanctuary
  const nandi = new THREE.Group();
  nandi.position.set(1.9, 0.06, 2.65);
  nandi.rotation.y = -0.32;
  const nPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.28, 0.95), stoneDarkMat);
  nPlinth.position.y = 0.14;
  nandi.add(nPlinth);
  const nBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.32, 6, 10), copperTrimMat);
  nBody.rotation.x = Math.PI / 2;
  nBody.position.set(0, 0.42, -0.04);
  nandi.add(nBody);
  const nHump = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), copperTrimMat);
  nHump.position.set(0, 0.56, 0.08);
  nandi.add(nHump);
  const nHead = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.26), copperTrimMat);
  nHead.position.set(0, 0.52, -0.32);
  nandi.add(nHead);
  [-0.08, 0.08].forEach((hx) => {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.12, 6), goldMat);
    horn.position.set(hx, 0.66, -0.3);
    horn.rotation.z = hx > 0 ? -0.35 : 0.35;
    nandi.add(horn);
  });
  mandirRoot.add(nandi);

  // 4C. Lower Carved Sanctum ("Garbhagriha") + Timber Pillars ("Thaam")
  const sanctumW = 2.45;
  const sanctumH = 2.05;
  const pillarBaseY = 0.58;

  // Back, West, and East brick walls (Front +Z left open as sacred entrance!)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(sanctumW, sanctumH, 0.24), redBrickMat);
  backWall.position.set(0, pillarBaseY + sanctumH / 2, -sanctumW / 2 + 0.12);
  backWall.castShadow = true;
  mandirRoot.add(backWall);

  [-1, 1].forEach((side) => {
    const sideWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, sanctumH, sanctumW - 0.2),
      redBrickMat
    );
    sideWall.position.set(side * (sanctumW / 2 - 0.12), pillarBaseY + sanctumH / 2, -0.1);
    sideWall.castShadow = true;
    mandirRoot.add(sideWall);
  });

  // Ornate Carved Timber Entrance Arch + Gilded Torana Tympanum
  [-0.78, 0.78].forEach((px) => {
    const frameP = new THREE.Mesh(new THREE.BoxGeometry(0.16, sanctumH, 0.22), newariWoodMat);
    frameP.position.set(px, pillarBaseY + sanctumH / 2, sanctumW / 2 - 0.12);
    mandirRoot.add(frameP);
  });
  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.34, 0.24), newariWoodMat);
  doorHeader.position.set(0, pillarBaseY + sanctumH - 0.17, sanctumW / 2 - 0.12);
  mandirRoot.add(doorHeader);
  const torana = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.82, 0.12, 16, 1, false, 0, Math.PI), goldMat);
  torana.rotation.x = Math.PI / 2;
  torana.rotation.z = Math.PI;
  torana.position.set(0, pillarBaseY + sanctumH - 0.1, sanctumW / 2 + 0.02);
  mandirRoot.add(torana);

  // Outer Veranda Carved Wood Pillars (12 columns around plinth)
  [-1.55, -0.55, 0.55, 1.55].forEach((px) => {
    [-1.55, 1.55].forEach((pz) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.92, 0.14), newariWoodMat);
      col.position.set(px, pillarBaseY + 0.96, pz);
      col.castShadow = true;
      mandirRoot.add(col);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.28), newariWoodMat);
      cap.position.set(px, pillarBaseY + 1.88, pz);
      mandirRoot.add(cap);
    });
  });

  // Sacred Interior Shrine: Stone Shivling on Brass Jalhari + Marigold Garland + Diyo
  const jalhari = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.28, 16), copperTrimMat);
  jalhari.position.set(0, pillarBaseY + 0.14, -0.18);
  mandirRoot.add(jalhari);
  const shivling = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.24, 8, 14), stoneDarkMat);
  shivling.position.set(0, pillarBaseY + 0.42, -0.18);
  mandirRoot.add(shivling);
  const tikaSpot = new THREE.Mesh(
    new THREE.SphereGeometry(0.04, 8, 8),
    track(new THREE.MeshBasicMaterial({ color: 0xef4444 }))
  );
  tikaSpot.position.set(0, pillarBaseY + 0.48, -0.02);
  mandirRoot.add(tikaSpot);
  const garlandRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 6, 14), marigoldMat);
  garlandRing.rotation.x = Math.PI / 2;
  garlandRing.position.set(0, pillarBaseY + 0.3, -0.18);
  mandirRoot.add(garlandRing);

  // Front Panash Diyo Lamps + Sanctum Light
  [-0.58, 0.58].forEach((dx) => {
    const dStand = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.42, 10), copperTrimMat);
    dStand.position.set(dx, pillarBaseY + 0.21, 1.12);
    mandirRoot.add(dStand);
    const dFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.055, 0.14, 8),
      track(new THREE.MeshBasicMaterial({ color: 0xfef08a }))
    );
    dFlame.position.set(dx, pillarBaseY + 0.49, 1.12);
    mandirRoot.add(dFlame);
    diyoFlames.push(dFlame);
  });

  const mandalLight = new THREE.PointLight(0xfbbf24, 1.6, 12, 1.6);
  mandalLight.position.set(0, 1.9, 0.7);
  indoorLights.push(mandalLight);
  mandirRoot.add(mandalLight);

  // 4D. Hung Interactive Brass Temple Bell ("Ghanta") at Entrance!
  const bellArch = new THREE.Group();
  bellArch.position.set(0, pillarBaseY, 2.02);
  [-0.52, 0.52].forEach((bx) => {
    const bPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.85, 8), newariWoodMat);
    bPost.position.set(bx, 0.92, 0);
    bellArch.add(bPost);
  });
  const bBeam = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.14, 0.14), newariWoodMat);
  bBeam.position.set(0, 1.85, 0);
  bellArch.add(bBeam);

  const bellPivot = new THREE.Group();
  bellPivot.position.set(0, 1.78, 0);
  const bellChain = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 6), goldMat);
  bellChain.position.y = -0.14;
  bellPivot.add(bellChain);
  const bellCrown = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), goldMat);
  bellCrown.position.y = -0.32;
  bellPivot.add(bellCrown);
  const bellBody = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.26, 14, 1, false), goldMat);
  bellBody.position.y = -0.44;
  bellBody.castShadow = true;
  bellPivot.add(bellBody);
  const bellRim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 8, 16), copperTrimMat);
  bellRim.rotation.x = Math.PI / 2;
  bellRim.position.y = -0.57;
  bellPivot.add(bellRim);
  const bellRope = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.018, 0.45, 6),
    track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.8 }))
  );
  bellRope.position.y = -0.78;
  bellPivot.add(bellRope);
  bellArch.add(bellPivot);
  mandirRoot.add(bellArch);

  // 4E. Two-Tier Sweeping Nepali Pagoda Roofs + Angled Tundal Struts + Golden Gajur Spire!
  // Tier 1 Roof
  const roof1 = new THREE.Mesh(new THREE.ConeGeometry(3.45, 1.25, 4), pagodaRoofMat);
  roof1.rotation.y = Math.PI / 4;
  roof1.position.y = pillarBaseY + sanctumH + 0.58;
  roof1.castShadow = true;
  mandirRoot.add(roof1);

  const roof1Trim = new THREE.Mesh(new THREE.BoxGeometry(4.92, 0.1, 4.92), copperTrimMat);
  roof1Trim.position.y = pillarBaseY + sanctumH - 0.02;
  mandirRoot.add(roof1Trim);

  // Angled Carved Newari Roof Struts ("Tundal")
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    [-0.9, 0, 0.9].forEach((offset) => {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.95, 0.14), newariWoodMat);
      const lx = Math.cos(a) * 1.48 - Math.sin(a) * offset;
      const lz = Math.sin(a) * 1.48 + Math.cos(a) * offset;
      strut.position.set(lx, pillarBaseY + sanctumH - 0.38, lz);
      strut.rotation.order = 'YXZ';
      strut.rotation.y = -a + Math.PI / 2;
      strut.rotation.x = 0.62;
      mandirRoot.add(strut);
    });
  }

  // Tier 2 Upper Pavilion
  const tier2Box = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.15, 2.15), redBrickMat);
  tier2Box.position.y = pillarBaseY + sanctumH + 1.38;
  tier2Box.castShadow = true;
  mandirRoot.add(tier2Box);

  const roof2 = new THREE.Mesh(new THREE.ConeGeometry(2.38, 1.1, 4), pagodaRoofMat);
  roof2.rotation.y = Math.PI / 4;
  roof2.position.y = pillarBaseY + sanctumH + 2.38;
  roof2.castShadow = true;
  mandirRoot.add(roof2);

  const roof2Trim = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.09, 3.4), copperTrimMat);
  roof2Trim.position.y = pillarBaseY + sanctumH + 1.84;
  mandirRoot.add(roof2Trim);

  // Gleaming Golden Gajur Kalash Spire
  const gajurBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 0.28, 12), goldMat);
  gajurBase.position.y = pillarBaseY + sanctumH + 2.98;
  mandirRoot.add(gajurBase);
  const gajurKalash = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 12), goldMat);
  gajurKalash.position.y = pillarBaseY + sanctumH + 3.24;
  mandirRoot.add(gajurKalash);
  const gajurSpire = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.78, 10), goldMat);
  gajurSpire.position.y = pillarBaseY + sanctumH + 3.74;
  mandirRoot.add(gajurSpire);

  // Sacred Brass Pataka Banner strip streaming down front roofs
  const pataka = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.95, 0.05), goldMat);
  pataka.position.set(0, pillarBaseY + sanctumH + 1.65, 1.48);
  pataka.rotation.x = -0.45;
  mandirRoot.add(pataka);

  // 4F. Courtyard Sacred Tulsi Math + Trishul + Peepal Chautara
  // Tulsi Math on West-Front Courtyard
  const tulsiGroup = new THREE.Group();
  tulsiGroup.position.set(-2.95, 0.07, 2.85);
  const tulsiBase = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.65, 0.85), redBrickMat);
  tulsiBase.position.y = 0.325;
  tulsiBase.castShadow = true;
  tulsiGroup.add(tulsiBase);
  const tulsiCap = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.1, 0.95), whitewashMat);
  tulsiCap.position.y = 0.7;
  tulsiGroup.add(tulsiCap);
  const tulsiPlant = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 8, 8),
    track(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.78 }))
  );
  tulsiPlant.position.y = 0.92;
  tulsiGroup.add(tulsiPlant);
  mandirRoot.add(tulsiGroup);

  // Brass Trishul Stand on East-Front Courtyard
  const trishulGroup = new THREE.Group();
  trishulGroup.position.set(2.95, 0.07, 2.85);
  const triPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.4, 10), stoneDarkMat);
  triPedestal.position.y = 0.2;
  trishulGroup.add(triPedestal);
  const triShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 2.35, 8), goldMat);
  triShaft.position.y = 1.48;
  trishulGroup.add(triShaft);
  const triProngs = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.032, 6, 12, Math.PI),
    goldMat
  );
  triProngs.rotation.z = Math.PI;
  triProngs.position.y = 2.48;
  trishulGroup.add(triProngs);
  [-0.24, 0, 0.24].forEach((tx, idx) => {
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.045, idx === 1 ? 0.42 : 0.32, 6), goldMat);
    tip.position.set(tx, idx === 1 ? 2.78 : 2.66, 0);
    trishulGroup.add(tip);
  });
  mandirRoot.add(trishulGroup);

  // Sacred Peepal Chautara at courtyard corner away from River Ghat
  const chautara = new THREE.Group();
  chautara.position.set(2.95, 0.07, -2.95);
  const chBase = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.42, 1.75), stoneGreyMat);
  chBase.position.y = 0.21;
  chBase.castShadow = true;
  chautara.add(chBase);
  const pTrunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.28, 2.1, 8),
    track(new THREE.MeshStandardMaterial({ color: 0x6b3e26, roughness: 0.9 }))
  );
  pTrunk.position.y = 1.4;
  pTrunk.castShadow = true;
  chautara.add(pTrunk);
  const pCrownMat = track(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78 }));
  [
    [0, 2.85, 0, 1.15],
    [-0.68, 2.55, 0.2, 0.78],
    [0.68, 2.6, -0.22, 0.82],
    [0.12, 3.35, 0.06, 0.72],
  ].forEach(([cx, cy, cz, r]) => {
    const cMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), pCrownMat);
    cMesh.position.set(cx, cy, cz);
    cMesh.castShadow = true;
    chautara.add(cMesh);
  });
  mandirRoot.add(chautara);

  // Prayer Flags connecting courtyard corners
  addPrayerFlagLine(
    new THREE.Vector3(25.65, 2.4, 19.95),
    new THREE.Vector3(31.55, 2.4, 19.95),
    0.26,
    13
  );
  addPrayerFlagLine(
    new THREE.Vector3(25.65, 2.4, 25.75),
    new THREE.Vector3(31.55, 2.4, 25.75),
    0.26,
    13
  );

  // Mandir Obstacle Boxes (Keep North entry stair approach at x: 27.6..29.6, z: 18.2..20.1 walkable!)
  obstacles.push(
    { minX: 26.15, maxX: 31.05, minZ: 20.35, maxZ: 25.25 }, // Main plinth & sanctum
    { minX: 25.15, maxX: 26.25, minZ: 19.45, maxZ: 20.45 }, // East/West courtyard Tulsi
    { minX: 30.95, maxX: 32.05, minZ: 19.45, maxZ: 20.45 }, // Courtyard Trishul
    { minX: 24.7, maxX: 26.6, minZ: 24.8, maxZ: 26.7 } // Peepal Chautara
  );

  group.add(mandirRoot);

  // Bell oscillation physics state
  let bellAmp = 0;
  let bellTime = 0;
  const triggerBellRing = () => {
    bellAmp = 0.56;
    bellTime = 0;
  };

  const update = (elapsed: number, delta: number, isNightOrDusk: boolean) => {
    // 1. Continuous downstream Himalayan Khola water animation
    waterTexture.offset.y -= delta * 0.42;

    // 2. Whitewater boulder foam pulse
    for (let i = 0; i < foamRings.length; i++) {
      const fm = foamRings[i];
      const ph = (fm.userData.phase as number) || 0;
      const sc = 0.9 + Math.sin(elapsed * 3.8 + ph) * 0.16;
      fm.scale.set(sc, sc, 1);
    }

    // 3. Fluttering Nepali Prayer Flags ("Lungta")
    for (let i = 0; i < prayerFlagMeshes.length; i++) {
      const fl = prayerFlagMeshes[i];
      const ph = (fl.userData.phase as number) || 0;
      fl.rotation.x = 0.16 + Math.sin(elapsed * 4.4 + ph) * 0.24;
    }

    // 4. Flickering Diyo oil lamp flames & dusk/night Mandir/Ghat/Stupa lights
    for (let i = 0; i < diyoFlames.length; i++) {
      const df = diyoFlames[i];
      const flicker = 0.86 + Math.sin(elapsed * 14 + i * 2.1) * 0.18;
      df.scale.set(flicker, 0.85 + Math.cos(elapsed * 18 + i) * 0.22, flicker);
    }
    mandalLight.intensity = isNightOrDusk
      ? 2.6 + Math.sin(elapsed * 9) * 0.22
      : 1.15;
    ghatLight.intensity = isNightOrDusk ? 1.85 + Math.sin(elapsed * 7) * 0.18 : 0;
    stupaLight.intensity = isNightOrDusk ? 1.75 : 0;

    // 5. Temple Bell damped swing + gentle Dunga boat bobbing on Khola water
    dungaBoat.position.y = 0.14 + Math.sin(elapsed * 2.1) * 0.035;
    dungaBoat.rotation.z = Math.sin(elapsed * 1.6) * 0.045;

    if (bellAmp > 0.002) {
      bellTime += delta;
      bellAmp *= Math.exp(-delta * 1.45);
      bellPivot.rotation.x = Math.sin(bellTime * 11.5) * bellAmp;
    } else {
      bellPivot.rotation.x = THREE.MathUtils.damp(bellPivot.rotation.x, 0, 8, delta);
    }
  };

  return {
    group,
    waterTexture,
    prayerFlagMeshes,
    diyoFlames,
    mandalLight,
    ghatLight,
    stupaLight,
    bellPivot,
    foamRings,
    triggerBellRing,
    update,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
