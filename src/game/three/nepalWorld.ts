import * as THREE from 'three';
import { AirportRig, createAirportComplex } from './airport';
import {
  AircraftBuildingBox,
  CityWorldRig,
  ROUNDABOUT_CENTERS,
  createCityWorld,
  createDetailedNepaliBoat,
  getCityBridgeFloorY,
  getCityHillClearMask,
  isInPhewaLake,
  isOnCurvedRoadOrCity,
} from './cityWorld';
import { ObstacleBox } from './house';
import { createDetailedGrassTuftGeometry, createMeadowFlowerGeometry } from './materials';
import { createRealisticTree } from './outdoor';

export interface NepalViewZone {
  id: string;
  group: THREE.Group;
  detailGroup?: THREE.Group;
  x: number;
  z: number;
  radius: number;
  hideWhenEnclosed?: boolean;
}

export interface NepalSurroundingsRig {
  group: THREE.Group;
  airport: AirportRig;
  cityWorld: CityWorldRig;
  aircraftBuildings: AircraftBuildingBox[];
  viewZones: NepalViewZone[];
  waterTexture: THREE.CanvasTexture;
  prayerFlagMeshes: THREE.Mesh[];
  diyoFlames: THREE.Mesh[];
  mandalLight: THREE.PointLight;
  ghatLight: THREE.PointLight;
  stupaLight: THREE.PointLight;
  bellPivot: THREE.Group;
  foamRings: THREE.Mesh[];
  triggerBellRing: () => void;
  update: (
    elapsed: number,
    delta: number,
    isNightOrDusk: boolean,
    planeDriven?: boolean,
    planeBoost?: boolean,
    heliDriven?: boolean,
    heliBoost?: boolean,
    highDetail?: boolean,
    camY?: number
  ) => void;
  dispose: () => void;
}

export function getNepalRiverCenterX(z: number): number {
  return 42.5 + Math.sin(z * 0.065) * 1.15;
}

export function isInNepalRiverWater(x: number, z: number): boolean {
  if (z < -580 || z > 580) return false;
  // Clear on Arched Road Bridge + Bridge Sidewalks (main z: 9.95..17.65, North z: -39..-33, South z: 53..59) & Jholunge Bridge (z: 21.48..23.52)
  if (z >= 9.95 && z <= 17.65) return false;
  if (z >= 21.48 && z <= 23.52) return false;
  if (z >= -39.0 && z <= -33.0) return false;
  if (z >= 53.0 && z <= 59.0) return false;
  return Math.abs(x - getNepalRiverCenterX(z)) < 3.15;
}

// Endless Tributary Mountain Streams ("Khola haru") stretching past the far horizon into Phewa Lake & East Jungle Valley
export const HARPAN_KHOLA_PTS: [number, number][] = [
  [-540, -320],
  [-475, -245],
  [-420, -172],
  [-382, -108],
  [-356, -48],
  [-338, 6],
  [-326, 48],
  [-306, 78],
];

export const EAST_FOREST_KHOLA_PTS: [number, number][] = [
  [510, -420],
  [458, -320],
  [412, -225],
  [368, -142],
  [348, -86],
  [338, -32],
  [336, 16],
  [324, 72],
  [292, 132],
  [262, 225],
  [235, 340],
  [212, 460],
];

function distToPolyline2D(px: number, pz: number, pts: [number, number][]): number {
  let minD = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, z1] = pts[i];
    const [x2, z2] = pts[i + 1];
    const vx = x2 - x1;
    const vz = z2 - z1;
    const lenSq = vx * vx + vz * vz;
    const t = lenSq > 0 ? THREE.MathUtils.clamp(((px - x1) * vx + (pz - z1) * vz) / lenSq, 0, 1) : 0;
    const d = Math.hypot(px - (x1 + vx * t), pz - (z1 + vz * t));
    if (d < minD) minD = d;
  }
  return minD;
}

export function isNearTributaryStream(x: number, z: number, margin = 4.2): boolean {
  return (
    distToPolyline2D(x, z, HARPAN_KHOLA_PTS) < margin ||
    distToPolyline2D(x, z, EAST_FOREST_KHOLA_PTS) < margin
  );
}

function smoothHillDome(
  x: number,
  z: number,
  cx: number,
  cz: number,
  rx: number,
  rz: number,
  peakH: number
): number {
  const dx = (x - cx) / rx;
  const dz = (z - cz) / rz;
  const d2 = dx * dx + dz * dz;
  if (d2 >= 1) return 0;
  const c = Math.cos(Math.sqrt(d2) * Math.PI * 0.5);
  return peakH * c * c;
}

function boxClearMask(
  x: number,
  z: number,
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number,
  feather: number
): number {
  const dx = x < minX ? minX - x : x > maxX ? x - maxX : 0;
  const dz = z < minZ ? minZ - z : z > maxZ ? z - maxZ : 0;
  const d = Math.hypot(dx, dz);
  if (d <= 0) return 0;
  if (d >= feather) return 1;
  return THREE.MathUtils.smoothstep(d, 0, feather);
}

/**
 * Continuous climbable/drivable terrain height for Dhadha hills & Jungle ridges.
 * Strictly 0 across the entire East-West highway corridor, river gorge, and village plateau!
 */
export function getNepalHillHeight(x: number, z: number): number {
  const rawH = Math.max(
    smoothHillDome(x, z, -82, -28, 34, 24, 7.6), // West Dhadha Peak
    smoothHillDome(x, z, -8, -46, 36, 18, 8.0), // North Himal Stupa Ridge
    smoothHillDome(x, z, 86, -28, 34, 24, 7.8), // East Dhadha Peak
    smoothHillDome(x, z, -72, 74, 24, 16, 4.0), // South-West Jungle Hill (clear of Lalitpur & ring road)
    smoothHillDome(x, z, 186, 102, 38, 22, 5.4), // South-East Valley Ridge (moved clear of Surya Nagar & Airport!)
    smoothHillDome(x, z, -168, -44, 38, 26, 8.2), // Far West Valley Ridge
    smoothHillDome(x, z, -196, 98, 36, 22, 5.8), // Far South-West Jungle Ridge
    smoothHillDome(x, z, -20, -96, 52, 22, 9.0), // Far North Alpine Foothill
    smoothHillDome(x, z, 6, 104, 48, 24, 5.4), // Far South Meadow Rise (clear of river bank!)
    smoothHillDome(x, z, 274, -66, 36, 24, 7.6), // Far East Pine Ridge (clear of Birat Metro)
    smoothHillDome(x, z, 276, 100, 36, 22, 5.6), // Far South-East Hill (clear of Birat Metro)
    // Expanded Outer Valley Scenic Rolling Pahad Hills
    smoothHillDome(x, z, -345, -80, 48, 36, 11.2), // NW Harpan Foothills
    smoothHillDome(x, z, -338, 112, 46, 34, 8.8), // SW Phewa Ridge
    smoothHillDome(x, z, -120, -148, 56, 30, 11.5), // Far NW Foothill
    smoothHillDome(x, z, 148, -146, 56, 30, 11.0), // Far NE Foothill
    smoothHillDome(x, z, 378, -42, 46, 38, 10.6), // Far East Ridge
    smoothHillDome(x, z, 362, 112, 48, 34, 8.4), // Far SE Jungle Hill
    smoothHillDome(x, z, -65, 168, 58, 30, 7.8), // Far South-West Valley Slope
    smoothHillDome(x, z, 140, 172, 58, 30, 7.6) // Far South-East Valley Slope
  );
  if (rawH <= 0.001) return 0;

  // 1. Keep entire extended East-West Highway + both sidewalks 100% flat (z: 6.2..21.0)
  let roadMask = 1;
  if (z >= 6.2 && z <= 21.0) {
    return 0;
  } else if (z < 6.2 && z > 0.2) {
    roadMask = THREE.MathUtils.smoothstep(6.2 - z, 0, 6.0);
  } else if (z > 21.0 && z < 27.0) {
    roadMask = THREE.MathUtils.smoothstep(z - 21.0, 0, 6.0);
  }

  // 2. Keep Khola river channel and both tributary streams flat and scenic
  const riverDist = Math.abs(x - getNepalRiverCenterX(z));
  const riverMask = THREE.MathUtils.smoothstep(riverDist, 7.6, 13.8);
  const harpanDist = distToPolyline2D(x, z, HARPAN_KHOLA_PTS);
  const eastKholaDist = distToPolyline2D(x, z, EAST_FOREST_KHOLA_PTS);
  const streamMask =
    THREE.MathUtils.smoothstep(harpanDist, 4.2, 10.5) *
    THREE.MathUtils.smoothstep(eastKholaDist, 4.2, 10.5);

  // 3. Keep Village compound, Dream Mart, Office, Neighbors, Mandir & Stupa flat
  const villageMask = boxClearMask(x, z, -48, 54, -25, 40, 8.5);
  // 4. Keep West Tea Plaza, East Chautari/Gazebo & Tribhuvan Airport complex flat
  const westPlazaMask = boxClearMask(x, z, -57, -40, -3, 13, 6.0);
  const eastPlazaMask = boxClearMask(x, z, 46, 68, -1, 30, 6.5);
  const airportMask = boxClearMask(x, z, 112, 246, -24, 54, 8.5);

  const finalH =
    rawH *
    roadMask *
    riverMask *
    streamMask *
    villageMask *
    westPlazaMask *
    eastPlazaMask *
    airportMask *
    getCityHillClearMask(x, z);
  return finalH < 0.01 ? 0 : finalH;
}

export function getNepalSurfaceFloorY(x: number, z: number): number {
  // Arched Road Bridge + Pedestrian Sidewalks over the Khola river (z: 9.95..17.65, x: 36.0..49.0)
  if (z >= 9.95 && z <= 17.65 && x >= 36.0 && x <= 49.0) {
    const t = THREE.MathUtils.clamp((x - 36.0) / 13.0, 0, 1);
    const isSidewalk = z < 11.0 || z > 16.6;
    return Math.sin(t * Math.PI) * 0.44 + (isSidewalk ? 0.04 : 0);
  }
  // North & South Khola Arched Road Bridges connecting curved highways
  const cityBridgeY = getCityBridgeFloorY(x, z);
  if (cityBridgeY !== null) {
    return cityBridgeY;
  }
  // Walkable Nepali Jholunge Suspension Bridge deck (z: 21.5..23.5, x: 35.4..49.2)
  if (z >= 21.5 && z <= 23.5 && x >= 35.4 && x <= 49.2) {
    const t = THREE.MathUtils.clamp((x - 35.4) / 13.8, 0, 1);
    return 0.12 + Math.sin(t * Math.PI) * 0.62;
  }
  // Mandir Courtyard raised flagstone plaza (x: 24.4..32.8, z: 17.8..27.4)
  if (x >= 24.4 && x <= 32.8 && z >= 17.8 && z <= 27.4) {
    return 0.06;
  }
  return getNepalHillHeight(x, z);
}

function createHimalayanWaterTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Clear shallow turquoise-teal edges graduating to deep glacial Himalayan blue center
    const grad = ctx.createLinearGradient(0, 0, size, 0);
    grad.addColorStop(0, 'rgba(13, 148, 136, 0.58)');
    grad.addColorStop(0.14, 'rgba(14, 165, 233, 0.68)');
    grad.addColorStop(0.5, 'rgba(2, 132, 199, 0.80)');
    grad.addColorStop(0.86, 'rgba(14, 165, 233, 0.68)');
    grad.addColorStop(1, 'rgba(13, 148, 136, 0.58)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Organic silky flowing glacial current threads & bright sunlit foam lines
    for (let i = 0; i < 200; i++) {
      const rx = ((i * 73) % (size - 32)) + 16;
      const ry = (i * 41) % size;
      const len = 42 + (i % 5) * 26;
      const w = 1.4 + (i % 3) * 1.5;
      ctx.strokeStyle =
        i % 4 === 0
          ? 'rgba(240, 249, 255, 0.52)'
          : i % 2 === 0
            ? 'rgba(125, 211, 252, 0.36)'
            : 'rgba(165, 243, 252, 0.28)';
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + (i % 2 === 0 ? 1 : -1) * 14, ry + len * 0.5, rx, ry + len);
      ctx.stroke();

      if (ry + len > size) {
        ctx.beginPath();
        ctx.moveTo(rx, ry - size);
        ctx.quadraticCurveTo(
          rx + (i % 2 === 0 ? 1 : -1) * 14,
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
  tex.repeat.set(1, 22);
  tex.needsUpdate = true;
  return tex;
}

function createRiverBedPebbleTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Sandy-olive shallow shores graduating to cool dark mossy pebble channel
    const bg = ctx.createLinearGradient(0, 0, size, 0);
    bg.addColorStop(0, '#9c8a6b');
    bg.addColorStop(0.14, '#6b6556');
    bg.addColorStop(0.32, '#2d4a53');
    bg.addColorStop(0.5, '#173747');
    bg.addColorStop(0.68, '#2d4a53');
    bg.addColorStop(0.86, '#6b6556');
    bg.addColorStop(1, '#9c8a6b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    const pebbleCols = ['#94a3b8', '#78716c', '#a8a29e', '#57534e', '#64748b', '#b8a98f', '#475569'];
    for (let i = 0; i < 650; i++) {
      const px = ((i * 97 + (i % 13) * 19) % size);
      const py = ((i * 61 + (i % 7) * 29) % size);
      const rx = 5 + (i % 7) * 2.4;
      const ry = 4 + ((i * 3) % 5) * 2.0;
      const rot = (i * 0.7) % Math.PI;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.fillStyle = pebbleCols[i % pebbleCols.length];
      ctx.globalAlpha = 0.48 + (i % 4) * 0.1;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.beginPath();
      ctx.ellipse(-rx * 0.25, -ry * 0.25, rx * 0.42, ry * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 28);
  tex.needsUpdate = true;
  return tex;
}

function createWaterCausticsTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.5)';
    ctx.lineWidth = 2.0;
    for (let i = 0; i < 42; i++) {
      const cx = (i * 67 + 19) % size;
      const cy = (i * 43 + 31) % size;
      const r = 14 + (i % 5) * 8;
      ctx.globalAlpha = 0.24 + (i % 3) * 0.12;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 0.72, r * 1.15, (i % 5) * 0.3, 0, Math.PI * 2);
      ctx.stroke();
      // Tile seamlessly
      if (cy - r * 1.2 < 0) {
        ctx.beginPath();
        ctx.ellipse(cx, cy + size, r * 0.72, r * 1.15, (i % 5) * 0.3, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (cy + r * 1.2 > size) {
        ctx.beginPath();
        ctx.ellipse(cx, cy - size, r * 0.72, r * 1.15, (i % 5) * 0.3, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 32);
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
  const aircraftBuildings: AircraftBuildingBox[] = [];
  const prayerFlagMeshes: THREE.Mesh[] = [];
  const diyoFlames: THREE.Mesh[] = [];
  const foamRings: THREE.Mesh[] = [];
  const hutWindowGlowMats: THREE.MeshStandardMaterial[] = [];
  const tributaryWaterTextures: THREE.CanvasTexture[] = [];

  // Register core village buildings (Dream Mart Shop, Skyline Office, Police Office) for aircraft collision
  aircraftBuildings.push(
    { minX: -18.9, maxX: -12.3, minZ: 1.4, maxZ: 7.6, maxY: 5.5 }, // Dream Mart Shop
    { minX: 14.7, maxX: 22.3, minZ: 1.0, maxZ: 7.4, maxY: 6.9 }, // Skyline Office
    { minX: 66.75, maxX: 74.45, minZ: 1.25, maxZ: 5.75, maxY: 5.8 }, // Nepal Police Office
    { minX: 125.8, maxX: 146.2, minZ: -1.2, maxZ: 7.5, maxY: 7.4 }, // Airport Terminal
    { minX: 148.8, maxX: 154.2, minZ: 1.8, maxZ: 7.2, maxY: 14.3 }, // ATC Control Tower
    { minX: 117.8, maxX: 129.2, minZ: 36.6, maxZ: 45.8, maxY: 6.2 } // Airport Hangar
  );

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
    count = 15,
    targetParent: THREE.Object3D = group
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
    targetParent.add(new THREE.Line(ropeGeo, ropeMat));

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
      targetParent.add(flag);
      prayerFlagMeshes.push(flag);
    }
  };

  // =========================================================================
  // 1. GRAND 3D NEPAL HIMALAYAS (HIMAL) + TERRACED GREEN HILLS (PAHAD)
  // =========================================================================
  const himalGroup = new THREE.Group();
  const himalDetailGroup = new THREE.Group();
  himalGroup.add(himalDetailGroup);
  const himalBackdropGroup = new THREE.Group();
  const westValleyGrassGroup = new THREE.Group();
  const westValleyGrassDetail = new THREE.Group();
  westValleyGrassGroup.add(westValleyGrassDetail);
  const eastValleyGrassGroup = new THREE.Group();
  const eastValleyGrassDetail = new THREE.Group();
  eastValleyGrassGroup.add(eastValleyGrassDetail);
  const westForestGroup = new THREE.Group();
  const eastForestGroup = new THREE.Group();
  const peakMat = track(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.82,
      flatShading: true,
    })
  );
  peakMat.userData.snowRole = 'lawn';
  const hillMat = track(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.9,
      flatShading: true,
    })
  );
  hillMat.userData.snowRole = 'lawn';

  // Ring A: Iconic High Snow-Capped Himalayan Peaks arching completely around the expanded valley skyline
  const himalPeakSpecs: {
    x: number;
    z: number;
    r: number;
    h: number;
    seed: number;
    fishtail?: boolean;
  }[] = [
    // Far North Grand Himalaya Arc
    { x: -342, z: -188, r: 46, h: 68, seed: 0.3 },
    { x: -272, z: -206, r: 48, h: 74, seed: 0.9 },
    { x: -202, z: -222, r: 50, h: 78, seed: 1.5 },
    { x: -132, z: -234, r: 52, h: 82, seed: 2.3 },
    { x: -64, z: -242, r: 52, h: 88, seed: 3.4 },
    { x: -8, z: -252, r: 56, h: 96, seed: 5.1, fishtail: true }, // Machhapuchhre twin spire
    { x: 52, z: -256, r: 58, h: 102, seed: 6.4 }, // Sagarmatha majestic central peak
    { x: 118, z: -244, r: 54, h: 90, seed: 7.8 },
    { x: 184, z: -230, r: 50, h: 80, seed: 9.1 },
    { x: 252, z: -214, r: 48, h: 74, seed: 10.5 },
    { x: 324, z: -198, r: 48, h: 72, seed: 12.1 },
    { x: 386, z: -176, r: 46, h: 68, seed: 13.7, fishtail: true },
    // West & East Flank Alpine Peaks enclosing the expanded valley
    { x: -398, z: -102, r: 46, h: 66, seed: 14.3 },
    { x: -412, z: -8, r: 44, h: 62, seed: 15.6 },
    { x: -404, z: 98, r: 42, h: 58, seed: 16.9 },
    { x: 426, z: -88, r: 46, h: 68, seed: 18.2 },
    { x: 438, z: 16, r: 44, h: 62, seed: 19.5 },
    { x: 426, z: 120, r: 44, h: 60, seed: 20.8 },
    // Distant South Horizon Snow-Ridge Silhouettes
    { x: -315, z: 248, r: 44, h: 56, seed: 22.1 },
    { x: -165, z: 266, r: 46, h: 60, seed: 23.4 },
    { x: 14, z: 274, r: 48, h: 64, seed: 24.7 },
    { x: 192, z: 264, r: 46, h: 60, seed: 26.0 },
    { x: 344, z: 244, r: 44, h: 58, seed: 27.3 },
  ];

  himalPeakSpecs.forEach((p) => {
    const pGeo = track(createHimalayanPeakGeometry(p.r, p.h, p.seed, Boolean(p.fishtail)));
    const mesh = new THREE.Mesh(pGeo, peakMat);
    mesh.position.set(p.x, -0.5, p.z);
    mesh.rotation.y = p.seed;
    himalBackdropGroup.add(mesh);
  });

  // Ring B: Scenic Terraced Foothill Backdrop ("Pahad") framing all four sides of the huge valley
  const terracedHillSpecs: { x: number; z: number; rx: number; rz: number; h: number; seed: number }[] = [
    // North Foothills
    { x: -292, z: -158, rx: 38, rz: 24, h: 20.5, seed: 0.5 },
    { x: -210, z: -176, rx: 40, rz: 24, h: 22.0, seed: 1.1 },
    { x: -124, z: -186, rx: 40, rz: 24, h: 23.0, seed: 2.4 },
    { x: -22, z: -194, rx: 42, rz: 24, h: 24.5, seed: 3.7 },
    { x: 102, z: -194, rx: 40, rz: 24, h: 22.5, seed: 4.9 }, // Opens clear canyon vista for far-reaching Khola river!
    { x: 186, z: -180, rx: 40, rz: 24, h: 22.0, seed: 6.2 },
    { x: 272, z: -168, rx: 38, rz: 24, h: 21.0, seed: 9.8 },
    { x: 356, z: -150, rx: 36, rz: 24, h: 20.0, seed: 11.4 },
    // West & East Side Pahad Hills
    { x: -358, z: -56, rx: 32, rz: 30, h: 19.0, seed: 7.4 },
    { x: -368, z: 54, rx: 32, rz: 28, h: 18.0, seed: 8.1 },
    { x: -348, z: 164, rx: 34, rz: 28, h: 19.5, seed: 8.6 },
    { x: 386, z: -48, rx: 32, rz: 28, h: 19.5, seed: 10.2 },
    { x: 394, z: 58, rx: 32, rz: 28, h: 18.5, seed: 10.9 },
    { x: 376, z: 158, rx: 34, rz: 28, h: 18.5, seed: 12.6 },
    // South Terraced Pahad Hills
    { x: -225, z: 206, rx: 40, rz: 24, h: 17.5, seed: 13.8 },
    { x: -92, z: 218, rx: 42, rz: 24, h: 18.5, seed: 14.9 },
    { x: 132, z: 218, rx: 40, rz: 24, h: 18.0, seed: 16.2 },
    { x: 266, z: 204, rx: 38, rz: 24, h: 17.5, seed: 17.5 },
  ];

  terracedHillSpecs.forEach((h) => {
    const hGeo = track(createTerracedHillGeometry(h.rx, h.rz, h.h, h.seed));
    const mesh = new THREE.Mesh(hGeo, hillMat);
    mesh.position.set(h.x, -0.2, h.z);
    himalBackdropGroup.add(mesh);
  });

  // Ring C: Continuous Walkable & Drivable 3D Dhadha Hills & Jungle Terrain Heightfield stretching to the horizon!
  const terrainW = 1260;
  const terrainD = 1140;
  const terrainGeo = track(new THREE.PlaneGeometry(terrainW, terrainD, 240, 175));
  terrainGeo.rotateX(-Math.PI / 2);
  terrainGeo.translate(14, 0, 0);
  const tPos = terrainGeo.attributes.position as THREE.BufferAttribute;
  const tColors = new Float32Array(tPos.count * 3);
  const cGrass = new THREE.Color(0xffffff); // Matches flat lawn plane 1:1 seamlessly!
  const cKhet = new THREE.Color(0xd2e48a);
  const cJungle = new THREE.Color(0x7fb37a);
  const cSummit = new THREE.Color(0x9fd19b);
  const cTrail = new THREE.Color(0xd9a06a);
  const cWork = new THREE.Color();

  // Matching fine meadow turf texture for Himalayan terrain so ZERO sharp seam exists against the village lawn!
  const terrainGrassCanvas = document.createElement('canvas');
  terrainGrassCanvas.width = isSoftwareGl ? 128 : 256;
  terrainGrassCanvas.height = isSoftwareGl ? 128 : 256;
  const tgCtx = terrainGrassCanvas.getContext('2d');
  if (tgCtx) {
    const tw = terrainGrassCanvas.width;
    const th = terrainGrassCanvas.height;
    tgCtx.fillStyle = '#4e8a43';
    tgCtx.fillRect(0, 0, tw, th);
    for (let i = 0; i < 120; i++) {
      const cx = (i * 97 + 31) % tw;
      const cy = (i * 151 + 19) % th;
      const rad = 10 + (i % 4) * 7;
      const grad = tgCtx.createRadialGradient(cx, cy, 1, cx, cy, rad);
      grad.addColorStop(
        0,
        i % 3 === 0
          ? 'rgba(104, 166, 78, 0.16)'
          : i % 2 === 0
            ? 'rgba(54, 110, 48, 0.14)'
            : 'rgba(130, 174, 86, 0.1)'
      );
      grad.addColorStop(1, 'rgba(78, 138, 67, 0)');
      tgCtx.fillStyle = grad;
      tgCtx.beginPath();
      tgCtx.arc(cx, cy, rad, 0, Math.PI * 2);
      tgCtx.fill();
    }
    for (let i = 0; i < 720; i++) {
      const bx = (i * 73 + 11) % tw;
      const by = (i * 139 + 17) % th;
      tgCtx.strokeStyle =
        i % 4 === 0
          ? 'rgba(148, 198, 92, 0.22)'
          : i % 2 === 0
            ? 'rgba(92, 152, 72, 0.2)'
            : 'rgba(42, 92, 38, 0.18)';
      tgCtx.lineWidth = 1.0;
      tgCtx.beginPath();
      tgCtx.moveTo(bx, by + 2);
      tgCtx.lineTo(bx + ((i % 3) - 1) * 1.1, by - 2);
      tgCtx.stroke();
    }
  }
  const terrainGrassTex = track(new THREE.CanvasTexture(terrainGrassCanvas));
  terrainGrassTex.colorSpace = THREE.SRGBColorSpace;
  terrainGrassTex.wrapS = THREE.RepeatWrapping;
  terrainGrassTex.wrapT = THREE.RepeatWrapping;
  terrainGrassTex.repeat.set(Math.round(terrainW / 6.2), Math.round(terrainD / 6.2));
  terrainGrassTex.anisotropy = isSoftwareGl ? 1 : 8;
  terrainGrassTex.needsUpdate = true;

  // Distance to a segment (helper for Dhadha footpath trail tinting)
  const distToSeg = (px: number, pz: number, x1: number, z1: number, x2: number, z2: number) => {
    const vx = x2 - x1;
    const vz = z2 - z1;
    const lenSq = vx * vx + vz * vz;
    const t = lenSq > 0 ? THREE.MathUtils.clamp(((px - x1) * vx + (pz - z1) * vz) / lenSq, 0, 1) : 0;
    return Math.hypot(px - (x1 + vx * t), pz - (z1 + vz * t));
  };

  for (let i = 0; i < tPos.count; i++) {
    const wx = tPos.getX(i);
    const wz = tPos.getZ(i);
    const hy = getNepalHillHeight(wx, wz);
    // Smooth vertical transition with zero cliff-step where hills meet the flat valley lawn!
    const hBlend = THREE.MathUtils.smoothstep(hy, 0.0, 0.42);
    tPos.setY(i, THREE.MathUtils.lerp(-0.026, hy, hBlend));

    const onWestTrail = distToSeg(wx, wz, -64, 9.5, -82, -28) < 2.25;
    const onEastTrail = distToSeg(wx, wz, 68, 9.5, 86, -28) < 2.25;
    const onNorthTrail = distToSeg(wx, wz, -20, -20, -8, -46) < 2.1;

    if (onWestTrail || onEastTrail || onNorthTrail) {
      cWork.copy(cTrail).lerp(cKhet, 0.2);
    } else if (hy > 0.08) {
      const hillFade = THREE.MathUtils.smoothstep(hy, 0.08, 1.4);
      const band = (hy * 0.78) % 1;
      if (hy > 5.8) {
        cWork.copy(cSummit).lerp(cGrass, 0.25);
      } else if (band < 0.28) {
        cWork.copy(cGrass).lerp(cKhet, 0.72 * hillFade);
      } else {
        cWork.copy(cGrass).lerp(cJungle, Math.min(0.65, (Math.abs(wx) > 54 ? 0.5 : 0.24) * hillFade));
      }
    } else {
      cWork.copy(cGrass);
    }
    tColors[i * 3] = cWork.r;
    tColors[i * 3 + 1] = cWork.g;
    tColors[i * 3 + 2] = cWork.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(tColors, 3));
  terrainGeo.computeVertexNormals();
  const terrainMat = track(
    new THREE.MeshStandardMaterial({
      map: terrainGrassTex,
      vertexColors: true,
      roughness: 0.9,
      metalness: 0.0,
    })
  );
  terrainMat.userData.snowRole = 'lawn';
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.userData.snowRole = 'lawn';
  terrainMesh.receiveShadow = true;
  himalGroup.add(terrainMesh);

  // Sample the ACTUAL rendered terrainGeo triangle height (matches Three.js PlaneGeometry diagonal split)
  // so structures & trees on coarse hill triangles NEVER float above the visible green mesh!
  const tSegX = 240;
  const tSegZ = 175;
  const tStepX = terrainW / tSegX;
  const tStepZ = terrainD / tSegZ;
  const tOriginX = 14 - terrainW * 0.5;
  const tOriginZ = -terrainD * 0.5;
  const tRowStride = tSegX + 1;
  const sampleRenderedTerrainY = (wx: number, wz: number): number => {
    const fx = THREE.MathUtils.clamp((wx - tOriginX) / tStepX, 0, tSegX - 1e-4);
    const fz = THREE.MathUtils.clamp((wz - tOriginZ) / tStepZ, 0, tSegZ - 1e-4);
    const ix = Math.floor(fx);
    const iz = Math.floor(fz);
    const tx = fx - ix;
    const tz = fz - iz;
    const h00 = tPos.getY(iz * tRowStride + ix);
    const h10 = tPos.getY(iz * tRowStride + (ix + 1));
    const h01 = tPos.getY((iz + 1) * tRowStride + ix);
    const h11 = tPos.getY((iz + 1) * tRowStride + (ix + 1));
    if (tx + tz <= 1) {
      return h00 + tx * (h10 - h00) + tz * (h01 - h00);
    }
    return h11 + (1 - tx) * (h01 - h11) + (1 - tz) * (h10 - h11);
  };
  const getGroundSeatY = (wx: number, wz: number): number => {
    const surf = getNepalSurfaceFloorY(wx, wz);
    if (getNepalHillHeight(wx, wz) > 0.01) {
      return Math.min(surf, sampleRenderedTerrainY(wx, wz));
    }
    return surf;
  };

  // Dhadha Hilltop Chautari Overlooks & Fluttering Prayer Flags on West, East & North Peaks
  // Anchored to the ACTUAL rendered terrain triangles with deep tapered stacked-stone retaining walls!
  const buildDhadhaSummit = (sx: number, sz: number, nameTag: 'west' | 'east' | 'north') => {
    const centerMeshY = sampleRenderedTerrainY(sx, sz);
    const rimSamples: number[] = [centerMeshY];
    for (let k = 0; k < 12; k++) {
      const ang = (k / 12) * Math.PI * 2;
      rimSamples.push(sampleRenderedTerrainY(sx + Math.cos(ang) * 4.0, sz + Math.sin(ang) * 4.0));
      rimSamples.push(sampleRenderedTerrainY(sx + Math.cos(ang) * 2.2, sz + Math.sin(ang) * 2.2));
    }
    const minRimY = Math.min(...rimSamples);
    const maxRimY = Math.max(...rimSamples);
    // Seat deck snugly onto actual hilltop crest (never floating above coarse mesh or road cut)
    const sy = Math.max(centerMeshY + 0.05, maxRimY - 0.18);
    const summit = new THREE.Group();
    summit.position.set(sx, sy, sz);

    // Deep tapered circular stacked-stone retaining fort wall anchoring the terrace solidly into the hillside
    const deckTopLocal = 0.19;
    const wallBotWorld = Math.min(minRimY - 2.2, sy - 2.8);
    const wallH = Math.max(1.8, sy + deckTopLocal - wallBotWorld);
    const retainingWall = new THREE.Mesh(
      new THREE.CylinderGeometry(3.48, 4.35, wallH, 10),
      stoneDarkMat
    );
    retainingWall.position.y = deckTopLocal - wallH * 0.5 - 0.06;
    retainingWall.receiveShadow = true;
    summit.add(retainingWall);

    // Terracotta brick band collar framing the stone terrace rim
    const rimBand = new THREE.Mesh(
      new THREE.CylinderGeometry(3.52, 3.62, 0.34, 10),
      redBrickMat
    );
    rimBand.position.y = -0.02;
    rimBand.receiveShadow = true;
    summit.add(rimBand);

    const deck = new THREE.Mesh(new THREE.CylinderGeometry(3.38, 3.66, 0.28, 10), stoneGreyMat);
    deck.position.y = 0.08;
    deck.receiveShadow = true;
    summit.add(deck);

    if (nameTag === 'east') {
      // Hilltop Rest Shelter Pavilion
      for (let k = 0; k < 4; k++) {
        const ang = (k / 4) * Math.PI * 2 + Math.PI / 4;
        const postX = Math.cos(ang) * 1.9;
        const postZ = Math.sin(ang) * 1.9;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.38, 8), newariWoodMat);
        post.position.set(postX, 1.18, postZ);
        summit.add(post);
        obstacles.push({
          minX: sx + postX - 0.16,
          maxX: sx + postX + 0.16,
          minZ: sz + postZ - 0.16,
          maxZ: sz + postZ + 0.16,
        });
      }
      const roof = new THREE.Mesh(new THREE.ConeGeometry(2.85, 1.1, 4), pagodaRoofMat);
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 2.85;
      summit.add(roof);
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 8), goldMat);
      finial.position.y = 3.6;
      summit.add(finial);
    } else {
      // Prayer Flag Poles & Stone Mani Wall Cairn
      const cairn = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.15, 0.72, 10), redBrickMat);
      cairn.position.y = 0.48;
      summit.add(cairn);
      const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 0.38, 10), whitewashMat);
      topCap.position.y = 1.02;
      summit.add(topCap);
      obstacles.push({ minX: sx - 1.12, maxX: sx + 1.12, minZ: sz - 1.12, maxZ: sz + 1.12 });
    }

    const poleCoords: [number, number][] = [
      [-2.8, -2.2],
      [2.8, -2.2],
      [-2.8, 2.2],
      [2.8, 2.2],
    ];
    poleCoords.forEach(([px, pz]) => {
      const poleBot = Math.min(sampleRenderedTerrainY(sx + px, sz + pz) - 1.1, sy - 0.8);
      const poleTop = sy + 3.08;
      const poleH = poleTop - poleBot;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, poleH, 7), newariWoodMat);
      pole.position.set(px, (poleTop + poleBot) * 0.5 - sy, pz);
      summit.add(pole);
      // Small stone collar anchoring each outer flag pole directly into the terrace rim
      const collarH = Math.max(0.45, sy + 0.28 - poleBot);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, collarH, 8), stoneDarkMat);
      collar.position.set(px, sy + 0.24 - collarH * 0.5 - sy, pz);
      summit.add(collar);
      obstacles.push({ minX: sx + px - 0.14, maxX: sx + px + 0.14, minZ: sz + pz - 0.14, maxZ: sz + pz + 0.14 });
    });
    const summitParent =
      nameTag === 'west'
        ? westForestGroup
        : nameTag === 'east'
          ? eastForestGroup
          : himalGroup;

    addPrayerFlagLine(
      new THREE.Vector3(sx - 2.8, sy + 2.95, sz - 2.2),
      new THREE.Vector3(sx + 2.8, sy + 2.95, sz + 2.2),
      0.42,
      11,
      summitParent
    );
    addPrayerFlagLine(
      new THREE.Vector3(sx + 2.8, sy + 2.95, sz - 2.2),
      new THREE.Vector3(sx - 2.8, sy + 2.95, sz + 2.2),
      0.42,
      11,
      summitParent
    );

    // Rest Bench
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.12, 0.5), newariWoodMat);
    bench.position.set(0, 0.48, 2.15);
    summit.add(bench);
    [-0.68, 0.68].forEach((lx) => {
      const bLeg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.44, 0.42), stoneDarkMat);
      bLeg.position.set(lx, 0.24, 2.15);
      summit.add(bLeg);
    });
    obstacles.push({ minX: sx - 0.9, maxX: sx + 0.9, minZ: sz + 1.82, maxZ: sz + 2.48 });
    summitParent.add(summit);
  };

  buildDhadhaSummit(-82, -28, 'west');
  buildDhadhaSummit(86, -28, 'east');
  buildDhadhaSummit(-8, -46, 'north');

  // Detailed 3-Tier InstancedMesh Himalayan Chir Pine trees placed cleanly on Hills & Outer Woods (NEVER on highway z: 7..21)
  const pineCoords: { x: number; z: number; sc: number; rot: number }[] = [];
  const tryAddPine = (px: number, pz: number, seed: number) => {
    if (pz >= 7.0 && pz <= 21.0) return; // Highway & sidewalks completely clear!
    if (Math.abs(px - getNepalRiverCenterX(pz)) < 6.8) return; // Keep river gorge open
    if (px > -48 && px < 52 && pz > -24 && pz < 38) return; // Keep main neighborhood clear
    if (px > 112 && px < 248 && pz > -24 && pz < 54) return; // Keep airport tarmac, runway & apron clear
    // Keep summit overlooks, curved roads, roundabouts, huge Phewa Lake & cities clear
    if (isInPhewaLake(px, pz)) return;
    if (isNearTributaryStream(px, pz, 4.8)) return;
    if (Math.hypot(px + 82, pz + 28) < 5.5) return;
    if (Math.hypot(px - 86, pz + 28) < 5.5) return;
    if (Math.hypot(px + 8, pz + 46) < 5.5) return;
    if (isOnCurvedRoadOrCity(px, pz, 2.4)) return;
    const sc = 0.85 + (seed % 5) * 0.16;
    pineCoords.push({
      x: px,
      z: pz,
      sc,
      rot: seed * 1.13,
    });
    obstacles.push({
      minX: px - 0.28 * sc,
      maxX: px + 0.28 * sc,
      minZ: pz - 0.28 * sc,
      maxZ: pz + 0.28 * sc,
    });
  };

  const maxPines = isSoftwareGl ? 132 : 284;
  for (let i = 0; i < maxPines; i++) {
    let px = 0;
    let pz = 0;
    if (i < maxPines * 0.42) {
      // North Foothills & Alpine Slopes across expanded valley
      const t = i / (maxPines * 0.42);
      px = -330 + t * 680 + Math.sin(i * 2.9) * 6.5;
      pz = -34 - (i % 9) * 14.5;
    } else if (i < maxPines * 0.64) {
      // West Harpan Hills & Phewa Rim Woods
      const j = i - Math.floor(maxPines * 0.42);
      px = -66 - (j % 14) * 20.5 + Math.cos(j * 1.7) * 5.0;
      pz = j % 2 === 0 ? -12 - (j % 6) * 19.5 : 32 + (j % 6) * 22.0;
    } else if (i < maxPines * 0.84) {
      // East Birat & Forest Khola Slopes
      const j = i - Math.floor(maxPines * 0.64);
      px = 64 + (j % 15) * 21.0 + Math.sin(j * 2.3) * 4.5;
      pz = j % 2 === 0 ? -10 - (j % 6) * 18.5 : 30 + (j % 6) * 22.0;
    } else {
      // Far South Valley Forest Belt
      const j = i - Math.floor(maxPines * 0.84);
      px = -310 + ((j * 43) % 640);
      pz = 112 + (j % 5) * 17.5 + Math.cos(j * 3.1) * 4.0;
    }
    tryAddPine(px, pz, i);
  }

  const pineTrunkGeo = track(new THREE.CylinderGeometry(0.15, 0.26, 1.55, 7));
  const pineCone1Geo = track(new THREE.ConeGeometry(1.35, 1.85, 8));
  const pineCone2Geo = track(new THREE.ConeGeometry(1.05, 1.65, 8));
  const pineCone3Geo = track(new THREE.ConeGeometry(0.72, 1.35, 7));
  const pineTrunkMat = track(new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.92 }));
  const pineLeafMat1 = track(new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.86 }));
  const pineLeafMat2 = track(new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.82 }));
  const pineLeafMat3 = track(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78 }));
  pineLeafMat1.userData.snowRole = 'foliage';
  pineLeafMat2.userData.snowRole = 'foliage';
  pineLeafMat3.userData.snowRole = 'foliage';

  const dummy = new THREE.Object3D();
  if (pineCoords.length > 0) {
    const pineTrunks = new THREE.InstancedMesh(pineTrunkGeo, pineTrunkMat, pineCoords.length);
    const pineTier1 = new THREE.InstancedMesh(pineCone1Geo, pineLeafMat1, pineCoords.length);
    const pineTier2 = new THREE.InstancedMesh(pineCone2Geo, pineLeafMat2, pineCoords.length);
    const pineTier3 = new THREE.InstancedMesh(pineCone3Geo, pineLeafMat3, pineCoords.length);

    pineCoords.forEach((p, i) => {
      const py = getGroundSeatY(p.x, p.z) - 0.16;
      dummy.position.set(p.x, py + 0.75 * p.sc, p.z);
      dummy.scale.setScalar(p.sc);
      dummy.rotation.set(0, p.rot, 0);
      dummy.updateMatrix();
      pineTrunks.setMatrixAt(i, dummy.matrix);

      dummy.position.set(p.x, py + 1.85 * p.sc, p.z);
      dummy.updateMatrix();
      pineTier1.setMatrixAt(i, dummy.matrix);

      dummy.position.set(p.x, py + 2.85 * p.sc, p.z);
      dummy.rotation.set(0, p.rot + 0.45, 0);
      dummy.updateMatrix();
      pineTier2.setMatrixAt(i, dummy.matrix);

      dummy.position.set(p.x, py + 3.72 * p.sc, p.z);
      dummy.rotation.set(0, p.rot + 0.9, 0);
      dummy.updateMatrix();
      pineTier3.setMatrixAt(i, dummy.matrix);
    });
    pineTrunks.instanceMatrix.needsUpdate = true;
    pineTier1.instanceMatrix.needsUpdate = true;
    pineTier2.instanceMatrix.needsUpdate = true;
    pineTier3.instanceMatrix.needsUpdate = true;
    himalGroup.add(pineTrunks, pineTier1, pineTier2, pineTier3);
  }

  // Dense Instanced Broadleaf Sal / Jungle Trees & Lush Undergrowth Shrubs across Expanded Valley
  const broadCoords: { x: number; z: number; sc: number; rot: number; tint: number }[] = [];
  const shrubCoords: { x: number; z: number; sc: number; rot: number; tint: number }[] = [];
  const maxBroad = isSoftwareGl ? 105 : 230;
  for (let i = 0; i < maxBroad; i++) {
    const u = ((i * 73) % 1000) / 1000;
    const v = ((i * 197 + 31) % 1000) / 1000;
    const bx = -355 + u * 725;
    const bz = -165 + v * 340;
    if (bz >= 6.8 && bz <= 21.2) continue;
    if (Math.abs(bx - getNepalRiverCenterX(bz)) < 6.8) continue;
    if (bx > -50 && bx < 54 && bz > -26 && bz < 40) continue; // Main village
    if (bx > 110 && bx < 248 && bz > -24 && bz < 54) continue; // Airport
    if (isInPhewaLake(bx, bz)) continue;
    if (isNearTributaryStream(bx, bz, 4.4)) continue;
    if (isOnCurvedRoadOrCity(bx, bz, 2.8)) continue;
    const sc = 0.85 + (i % 5) * 0.16;
    broadCoords.push({ x: bx, z: bz, sc, rot: i * 1.61, tint: i % 4 });
  }
  if (broadCoords.length > 0) {
    const bTrunkGeo = track(new THREE.CylinderGeometry(0.14, 0.24, 1.8, 7));
    const bCrown1Geo = track(new THREE.IcosahedronGeometry(1.45, 1));
    const bCrown2Geo = track(new THREE.DodecahedronGeometry(1.05, 1));
    const bTrunkMat = track(new THREE.MeshStandardMaterial({ color: 0x54331d, roughness: 0.92 }));
    const bCrownMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.84 }));
    bCrownMat.userData.snowRole = 'foliage';
    const bPalette = [0x15803d, 0x16a34a, 0x166534, 0x4d7c0f];
    const tmpCol = new THREE.Color();

    const bTrunks = new THREE.InstancedMesh(bTrunkGeo, bTrunkMat, broadCoords.length);
    const bC1 = new THREE.InstancedMesh(bCrown1Geo, bCrownMat, broadCoords.length);
    const bC2 = new THREE.InstancedMesh(bCrown2Geo, bCrownMat, broadCoords.length);
    broadCoords.forEach((b, i) => {
      const by = getGroundSeatY(b.x, b.z) - 0.16;
      dummy.position.set(b.x, by + 0.88 * b.sc, b.z);
      dummy.scale.setScalar(b.sc);
      dummy.rotation.set(0, b.rot, 0);
      dummy.updateMatrix();
      bTrunks.setMatrixAt(i, dummy.matrix);

      dummy.position.set(b.x, by + 2.35 * b.sc, b.z);
      dummy.scale.set(1.12 * b.sc, 0.88 * b.sc, 1.08 * b.sc);
      dummy.updateMatrix();
      bC1.setMatrixAt(i, dummy.matrix);
      bC1.setColorAt(i, tmpCol.setHex(bPalette[b.tint]));

      dummy.position.set(b.x + Math.cos(b.rot) * 0.55 * b.sc, by + 3.05 * b.sc, b.z + Math.sin(b.rot) * 0.55 * b.sc);
      dummy.scale.set(0.88 * b.sc, 0.72 * b.sc, 0.85 * b.sc);
      dummy.updateMatrix();
      bC2.setMatrixAt(i, dummy.matrix);
      bC2.setColorAt(i, tmpCol.setHex(bPalette[(b.tint + 1) % bPalette.length]));
    });
    [bTrunks, bC1, bC2].forEach((im) => {
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
    });
    if (bC1.instanceColor) bC1.instanceColor.needsUpdate = true;
    if (bC2.instanceColor) bC2.instanceColor.needsUpdate = true;
    himalGroup.add(bTrunks, bC1, bC2);
  }

  const maxShrubs = isSoftwareGl ? 85 : 180;
  for (let i = 0; i < maxShrubs; i++) {
    const u = ((i * 113 + 17) % 1000) / 1000;
    const v = ((i * 251 + 61) % 1000) / 1000;
    const sx = -355 + u * 725;
    const sz = -160 + v * 335;
    if (sz >= 6.8 && sz <= 21.2) continue;
    if (Math.abs(sx - getNepalRiverCenterX(sz)) < 5.6) continue;
    if (sx > -48 && sx < 52 && sz > -24 && sz < 38) continue;
    if (sx > 110 && sx < 248 && sz > -24 && sz < 54) continue;
    if (isInPhewaLake(sx, sz)) continue;
    if (isNearTributaryStream(sx, sz, 3.6)) continue;
    if (isOnCurvedRoadOrCity(sx, sz, 2.2)) continue;
    shrubCoords.push({ x: sx, z: sz, sc: 0.72 + (i % 4) * 0.22, rot: i * 1.29, tint: i % 3 });
  }
  if (shrubCoords.length > 0) {
    const sGeo = track(new THREE.DodecahedronGeometry(0.68, 0));
    const sMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88 }));
    sMat.userData.snowRole = 'foliage';
    const sPalette = [0x15803d, 0x16a34a, 0x3f6212];
    const tmpCol = new THREE.Color();
    const shrubs = new THREE.InstancedMesh(sGeo, sMat, shrubCoords.length);
    shrubCoords.forEach((s, i) => {
      const sy = getGroundSeatY(s.x, s.z) - 0.12;
      dummy.position.set(s.x, sy + 0.24 * s.sc, s.z);
      dummy.scale.set(1.25 * s.sc, 0.58 * s.sc, 1.15 * s.sc);
      dummy.rotation.set(0, s.rot, 0);
      dummy.updateMatrix();
      shrubs.setMatrixAt(i, dummy.matrix);
      shrubs.setColorAt(i, tmpCol.setHex(sPalette[s.tint]));
    });
    shrubs.instanceMatrix.needsUpdate = true;
    if (shrubs.instanceColor) shrubs.instanceColor.needsUpdate = true;
    shrubs.computeBoundingSphere();
    himalGroup.add(shrubs);
  }

  // Rural Terraced Pahad & Valley Cottages ("Ghar haru") across 5 scenic Nepalese settlements!
  const rawHutSpecs: [number, number, number][] = [
    // Inner Foothill Terraces (original 12)
    [-70, -34, 0.3],
    [-92, -38, -0.4],
    [-22, -52, 0.15],
    [-12, -52, -0.2],
    [14, -44, 0.4],
    [72, -48, -0.35],
    [-104, -6, 1.2],
    [98, -16, -1.3],
    [-98, 36, 0.65],
    [94, 42, -0.75],
    [58, -42, 0.25],
    [-54, -44, -0.15],
    // Settlement 1: NW Harpan Foothill Hamlet (beside Harpan Khola)
    [-286, -68, 0.4],
    [-294, -56, 0.6],
    [-272, -54, -0.3],
    [-264, -76, 0.2],
    [-278, -96, -0.25],
    [-248, -92, 0.5],
    [-262, -24, 1.1],
    [-316, -12, -0.5],
    [-324, -72, 0.8],
    // Settlement 2: SW Phewa Ridge Village
    [-292, 56, 0.7],
    [-298, 72, 0.35],
    [-280, 96, -0.4],
    [-262, 112, 0.15],
    [-234, 118, -0.1],
    [-202, 122, 0.25],
    [-168, 116, -0.3],
    // Settlement 3: North Alpine Valley Settlement
    [-142, -74, 0.15],
    [-112, -82, -0.25],
    [-76, -86, 0.3],
    [-38, -88, 0.05],
    [4, -84, -0.2],
    [66, -82, 0.35],
    [118, -76, -0.3],
    [168, -72, 0.2],
    // Settlement 4: East Birat & Forest Khola Hamlet
    [318, -68, -0.4],
    [324, -22, -1.2],
    [320, 26, -1.4],
    [314, 72, 0.65],
    [352, -12, 0.9],
    [358, 42, -0.7],
    [346, 92, -0.4],
    [262, 92, 0.25],
    [224, 108, -0.35],
    [184, 126, 0.18],
    [136, 124, -0.22],
    [82, 122, 0.32],
  ];
  const hutSpecs = rawHutSpecs.filter(
    ([hx, hz]) =>
      !isOnCurvedRoadOrCity(hx, hz, 3.8) &&
      !isInPhewaLake(hx, hz) &&
      !isNearTributaryStream(hx, hz, 5.2) &&
      Math.abs(hx - getNepalRiverCenterX(hz)) > 7.5 &&
      !(hx > 110 && hx < 248 && hz > -24 && hz < 54)
  );
  const hutCount = isSoftwareGl ? Math.min(32, hutSpecs.length) : hutSpecs.length;

  // Procedural Nepali stone plinth, plaster/mud wall & slate/corrugated tile roof textures
  const makeTileTex = (
    draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
    repX = 1,
    repY = 1
  ): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    if (ctx) draw(ctx, 128, 128);
    const t = track(new THREE.CanvasTexture(c));
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repX, repY);
    t.anisotropy = isSoftwareGl ? 1 : 8;
    t.needsUpdate = true;
    return t;
  };

  const hutStoneTex = makeTileTex((ctx, w, h) => {
    ctx.fillStyle = '#6b7280';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) {
      const off = (y / 16) % 2 === 0 ? 0 : 12;
      for (let x = -12; x < w; x += 26) {
        const shade = 92 + (((x * 13 + y * 7) & 31) % 34);
        ctx.fillStyle = `rgb(${shade},${shade + 2},${shade + 5})`;
        ctx.fillRect(x + off + 1, y + 1, 24, 14);
      }
      ctx.fillStyle = 'rgba(15,23,42,0.45)';
      ctx.fillRect(0, y, w, 1.5);
    }
  }, 2, 1);

  const hutPlasterTex = makeTileTex((ctx, w, h) => {
    ctx.fillStyle = '#f8f8f6';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) {
      const px = (i * 53) % w;
      const py = (i * 97) % h;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.045)' : 'rgba(255,255,255,0.22)';
      ctx.fillRect(px, py, 3, 2);
    }
    // Subtle plaster horizontal troweling lines
    ctx.fillStyle = 'rgba(0,0,0,0.035)';
    for (let y = 0; y < h; y += 22) ctx.fillRect(0, y, w, 1);
  }, 1, 1);

  const hutRoofTex = makeTileTex((ctx, w, h) => {
    ctx.fillStyle = '#d4d4d4';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 14) {
      ctx.fillStyle = 'rgba(0,0,0,0.24)';
      ctx.fillRect(0, y, w, 2);
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(0, y + 2, w, 2);
    }
    for (let x = 0; x < w; x += 12) {
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fillRect(x, 0, 1.5, h);
    }
  }, 3, 2);

  const hutPlinthGeo = track(new THREE.BoxGeometry(3.62, 1.0, 3.05));
  const hutCourtyardGeo = track(new THREE.BoxGeometry(4.4, 1.0, 2.2));
  const hutStepGeo = track(new THREE.BoxGeometry(1.1, 1.0, 0.42));
  const hutPierGeo = track(new THREE.BoxGeometry(0.36, 1.0, 0.36));
  const hutTankPadGeo = track(new THREE.CylinderGeometry(0.46, 0.54, 1.0, 10));
  const hutBandGeo = track(new THREE.BoxGeometry(3.08, 0.72, 2.48));
  const hutWallGeo = track(new THREE.BoxGeometry(3.02, 2.18, 2.42));
  const hutGableTrimGeo = track(new THREE.BoxGeometry(3.26, 0.12, 2.66));
  const hutRoofGeo = track(new THREE.ConeGeometry(3.04, 1.54, 4));
  const hutRoofCapGeo = track(new THREE.ConeGeometry(0.46, 0.34, 4));
  const hutPorchGeo = track(new THREE.BoxGeometry(3.48, 0.12, 1.24));
  const hutPostGeo = track(new THREE.CylinderGeometry(0.055, 0.068, 1.56, 6));
  const hutBalconySlabGeo = track(new THREE.BoxGeometry(2.68, 0.09, 0.56));
  const hutBalconyRailGeo = track(new THREE.BoxGeometry(2.68, 0.08, 0.08));
  const hutChimneyGeo = track(new THREE.BoxGeometry(0.44, 1.25, 0.44));
  const hutChimneyCapGeo = track(new THREE.BoxGeometry(0.62, 0.11, 0.62));
  const hutDoorFrameGeo = track(new THREE.BoxGeometry(0.84, 1.34, 0.12));
  const hutDoorGeo = track(new THREE.BoxGeometry(0.66, 1.22, 0.13));
  const hutDoorLintelGeo = track(new THREE.BoxGeometry(1.06, 0.12, 0.24));
  const hutWinFrameGeo = track(new THREE.BoxGeometry(0.66, 0.64, 0.12));
  const hutWinGeo = track(new THREE.BoxGeometry(0.5, 0.48, 0.14));
  const hutWinBarGeo = track(new THREE.BoxGeometry(0.52, 0.045, 0.16));
  const hutSideWinGeo = track(new THREE.BoxGeometry(0.14, 0.48, 0.52));
  const hutSideWinFrameGeo = track(new THREE.BoxGeometry(0.12, 0.64, 0.68));
  const hutWaterTankGeo = track(new THREE.CylinderGeometry(0.32, 0.32, 0.66, 10));

  const hutPlinthMat = track(new THREE.MeshStandardMaterial({ map: hutStoneTex, roughness: 0.9 }));
  const hutBandMat = track(new THREE.MeshStandardMaterial({ color: 0x9a3412, map: hutPlasterTex, roughness: 0.86 }));
  const hutWallMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, map: hutPlasterTex, roughness: 0.84 }));
  const hutRoofMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, map: hutRoofTex, roughness: 0.64, metalness: 0.12 }));
  hutRoofMat.userData.snowRole = 'roof';
  const hutTimberMat = track(new THREE.MeshStandardMaterial({ color: 0x3b2113, roughness: 0.72 }));
  const hutDarkTrimMat = track(new THREE.MeshStandardMaterial({ color: 0x24130b, roughness: 0.66 }));
  const hutWaterTankMat = track(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45, metalness: 0.15 }));
  const hutWinGlowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0xfde68a,
      emissiveIntensity: 0,
      roughness: 0.28,
    })
  );
  hutWindowGlowMats.push(hutWinGlowMat);

  const hutWallPalette = [0xfef3c7, 0xf2be74, 0xe8a868, 0xfde68a, 0xdbeafe, 0xfce7f3, 0xf8fafc, 0xffedd5];
  const hutRoofPalette = [0xc2410c, 0x1d4ed8, 0x15803d, 0x991b1b, 0x7c2d12, 0x475569];
  const tmpHutCol = new THREE.Color();

  const mkInst = (g: THREE.BufferGeometry, m: THREE.Material, n = hutCount) => new THREE.InstancedMesh(g, m, n);
  const hutPlinths = mkInst(hutPlinthGeo, hutPlinthMat);
  const hutCourtyards = mkInst(hutCourtyardGeo, hutPlinthMat);
  const hutSteps = mkInst(hutStepGeo, hutPlinthMat);
  const hutPierL = mkInst(hutPierGeo, hutPlinthMat);
  const hutPierR = mkInst(hutPierGeo, hutPlinthMat);
  const hutPierC = mkInst(hutPierGeo, hutPlinthMat);
  const hutTankPads = mkInst(hutTankPadGeo, hutPlinthMat);
  const hutBands = mkInst(hutBandGeo, hutBandMat);
  const hutWalls = mkInst(hutWallGeo, hutWallMat);
  const hutGableTrims = mkInst(hutGableTrimGeo, hutTimberMat);
  const hutRoofs = mkInst(hutRoofGeo, hutRoofMat);
  hutRoofs.userData.snowRole = 'roof';
  const hutRoofCaps = mkInst(hutRoofCapGeo, hutDarkTrimMat);
  hutRoofCaps.userData.snowRole = 'roof';
  const hutPorches = mkInst(hutPorchGeo, hutRoofMat);
  hutPorches.userData.snowRole = 'roof';
  const hutPostL = mkInst(hutPostGeo, hutTimberMat);
  const hutPostR = mkInst(hutPostGeo, hutTimberMat);
  const hutPostC = mkInst(hutPostGeo, hutTimberMat);
  const hutBalcSlabs = mkInst(hutBalconySlabGeo, hutTimberMat);
  const hutBalcRails = mkInst(hutBalconyRailGeo, hutDarkTrimMat);
  const hutChimneys = mkInst(hutChimneyGeo, hutBandMat);
  const hutChimneyCaps = mkInst(hutChimneyCapGeo, hutDarkTrimMat);
  hutChimneyCaps.userData.snowRole = 'roof';
  const hutDoorFrames = mkInst(hutDoorFrameGeo, hutDarkTrimMat);
  const hutDoors = mkInst(hutDoorGeo, hutTimberMat);
  const hutDoorLintels = mkInst(hutDoorLintelGeo, hutDarkTrimMat);
  const hutWinFramesL = mkInst(hutWinFrameGeo, hutDarkTrimMat);
  const hutWinFramesR = mkInst(hutWinFrameGeo, hutDarkTrimMat);
  const hutWinFramesU = mkInst(hutWinFrameGeo, hutDarkTrimMat);
  const hutWinsL = mkInst(hutWinGeo, hutWinGlowMat);
  const hutWinsR = mkInst(hutWinGeo, hutWinGlowMat);
  const hutWinsU = mkInst(hutWinGeo, hutWinGlowMat);
  const hutWinBarsL = mkInst(hutWinBarGeo, hutDarkTrimMat);
  const hutWinBarsR = mkInst(hutWinBarGeo, hutDarkTrimMat);
  const hutSideWinFramesL = mkInst(hutSideWinFrameGeo, hutDarkTrimMat);
  const hutSideWinFramesR = mkInst(hutSideWinFrameGeo, hutDarkTrimMat);
  const hutSideWinsL = mkInst(hutSideWinGeo, hutWinGlowMat);
  const hutSideWinsR = mkInst(hutSideWinGeo, hutWinGlowMat);
  const hutWaterTanks = mkInst(hutWaterTankGeo, hutWaterTankMat);

  for (let i = 0; i < hutCount; i++) {
    const [hx, hz, hrot] = hutSpecs[i];
    const fwdX = Math.sin(hrot);
    const fwdZ = Math.cos(hrot);
    const rightX = Math.cos(hrot);
    const rightZ = -Math.sin(hrot);

    // Sample both mathematical & rendered terrain triangles so foundations anchor deeply into steep hillsides
    const sampleH = (wx: number, wz: number) =>
      Math.min(getNepalHillHeight(wx, wz), sampleRenderedTerrainY(wx, wz));
    const centerH = sampleRenderedTerrainY(hx, hz);
    const plinthSamples = [
      sampleH(hx, hz),
      sampleH(hx - rightX * 1.81 - fwdX * 1.52, hz - rightZ * 1.81 - fwdZ * 1.52),
      sampleH(hx + rightX * 1.81 - fwdX * 1.52, hz + rightZ * 1.81 - fwdZ * 1.52),
      sampleH(hx - rightX * 1.81 + fwdX * 1.52, hz - rightZ * 1.81 + fwdZ * 1.52),
      sampleH(hx + rightX * 1.81 + fwdX * 1.52, hz + rightZ * 1.81 + fwdZ * 1.52),
      sampleH(hx - rightX * 1.81, hz - rightZ * 1.81),
      sampleH(hx + rightX * 1.81, hz + rightZ * 1.81),
      sampleH(hx - fwdX * 1.52, hz - fwdZ * 1.52),
      sampleH(hx + fwdX * 1.52, hz + fwdZ * 1.52),
    ];
    const minPlinthY = Math.min(...plinthSamples);
    const maxPlinthY = Math.max(...plinthSamples);
    const baseH = Math.max(centerH, maxPlinthY - 0.34);
    const hy = baseH + 1.28;

    const cyCx = hx + fwdX * 1.65;
    const cyCz = hz + fwdZ * 1.65;
    const cySamples = [
      sampleH(cyCx, cyCz),
      sampleH(cyCx - rightX * 2.2 - fwdX * 1.1, cyCz - rightZ * 2.2 - fwdZ * 1.1),
      sampleH(cyCx + rightX * 2.2 - fwdX * 1.1, cyCz + rightZ * 2.2 - fwdZ * 1.1),
      sampleH(cyCx - rightX * 2.2 + fwdX * 1.1, cyCz - rightZ * 2.2 + fwdZ * 1.1),
      sampleH(cyCx + rightX * 2.2 + fwdX * 1.1, cyCz + rightZ * 2.2 + fwdZ * 1.1),
      sampleH(cyCx + fwdX * 1.1, cyCz + fwdZ * 1.1),
    ];
    const minCourtyardY = Math.min(...cySamples);

    const stepX = hx + fwdX * 1.66;
    const stepZ = hz + fwdZ * 1.66;
    const minStepY = Math.min(sampleH(stepX, stepZ), minCourtyardY);

    // Deep stacked-stone retaining courtyard pad ("aangan"), plinth & front step
    dummy.rotation.set(0, hrot, 0);
    const cyTop = baseH + 0.12;
    const cyBot = Math.min(minCourtyardY - 1.55, baseH - 0.3);
    const cyH = cyTop - cyBot;
    dummy.scale.set(1, cyH, 1);
    dummy.position.set(cyCx, (cyTop + cyBot) * 0.5, cyCz);
    dummy.updateMatrix();
    hutCourtyards.setMatrixAt(i, dummy.matrix);

    const plTop = baseH + 0.42;
    const plBot = Math.min(minPlinthY - 1.55, baseH - 0.3);
    const plH = plTop - plBot;
    dummy.scale.set(1, plH, 1);
    dummy.position.set(hx, (plTop + plBot) * 0.5, hz);
    dummy.updateMatrix();
    hutPlinths.setMatrixAt(i, dummy.matrix);

    const stTop = baseH + 0.25;
    const stBot = Math.min(minStepY - 1.15, baseH - 0.05);
    const stH = stTop - stBot;
    dummy.scale.set(1, stH, 1);
    dummy.position.set(stepX, (stTop + stBot) * 0.5, stepZ);
    dummy.updateMatrix();
    hutSteps.setMatrixAt(i, dummy.matrix);

    dummy.scale.setScalar(1);

    // Terracotta lower wall dado band + textured plaster upper story + timber frieze trim
    dummy.position.set(hx, baseH + 0.62, hz);
    dummy.updateMatrix();
    hutBands.setMatrixAt(i, dummy.matrix);

    dummy.position.set(hx, hy, hz);
    dummy.updateMatrix();
    hutWalls.setMatrixAt(i, dummy.matrix);
    hutWalls.setColorAt(i, tmpHutCol.setHex(hutWallPalette[i % hutWallPalette.length]));

    dummy.position.set(hx, baseH + 2.38, hz);
    dummy.updateMatrix();
    hutGableTrims.setMatrixAt(i, dummy.matrix);

    // Pitched slate/corrugated tile roof + dark ridge finial cap
    dummy.position.set(hx, hy + 1.82, hz);
    dummy.rotation.set(0, hrot + Math.PI / 4, 0);
    dummy.updateMatrix();
    hutRoofs.setMatrixAt(i, dummy.matrix);
    hutRoofs.setColorAt(i, tmpHutCol.setHex(hutRoofPalette[i % hutRoofPalette.length]));

    dummy.position.set(hx, hy + 2.52, hz);
    dummy.updateMatrix();
    hutRoofCaps.setMatrixAt(i, dummy.matrix);

    // Front veranda awning ("pindhi") with 3 turned timber pillars seated on courtyard + stone piers
    dummy.rotation.set(0.2, hrot, 0);
    dummy.position.set(hx + fwdX * 1.64, baseH + 1.72, hz + fwdZ * 1.64);
    dummy.updateMatrix();
    hutPorches.setMatrixAt(i, dummy.matrix);
    hutPorches.setColorAt(i, tmpHutCol.setHex(hutRoofPalette[i % hutRoofPalette.length]));

    dummy.rotation.set(0, hrot, 0);
    const postLX = hx + fwdX * 2.08 - rightX * 1.48;
    const postLZ = hz + fwdZ * 2.08 - rightZ * 1.48;
    const postRX = hx + fwdX * 2.08 + rightX * 1.48;
    const postRZ = hz + fwdZ * 2.08 + rightZ * 1.48;
    const postCX = hx + fwdX * 2.08 + rightX * 0.52;
    const postCZ = hz + fwdZ * 2.08 + rightZ * 0.52;

    dummy.position.set(postLX, baseH + 0.9, postLZ);
    dummy.updateMatrix();
    hutPostL.setMatrixAt(i, dummy.matrix);

    dummy.position.set(postRX, baseH + 0.9, postRZ);
    dummy.updateMatrix();
    hutPostR.setMatrixAt(i, dummy.matrix);

    dummy.position.set(postCX, baseH + 0.9, postCZ);
    dummy.updateMatrix();
    hutPostC.setMatrixAt(i, dummy.matrix);

    // Stone corner support piers extending beneath each veranda post deep into hillside
    const pierPlace = (px: number, pz: number, im: THREE.InstancedMesh) => {
      const pGround = sampleH(px, pz);
      const pTop = baseH + 0.14;
      const pBot = Math.min(pGround - 1.45, baseH - 0.4);
      dummy.scale.set(1, pTop - pBot, 1);
      dummy.position.set(px, (pTop + pBot) * 0.5, pz);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
    };
    pierPlace(postLX, postLZ, hutPierL);
    pierPlace(postRX, postRZ, hutPierR);
    pierPlace(postCX, postCZ, hutPierC);
    dummy.scale.setScalar(1);

    // Upper carved timber balcony ("balkoni") + railing bar
    dummy.position.set(hx + fwdX * 1.38, baseH + 1.84, hz + fwdZ * 1.38);
    dummy.updateMatrix();
    hutBalcSlabs.setMatrixAt(i, dummy.matrix);
    dummy.position.set(hx + fwdX * 1.62, baseH + 2.16, hz + fwdZ * 1.62);
    dummy.updateMatrix();
    hutBalcRails.setMatrixAt(i, dummy.matrix);

    // Brick chimney with overhanging rain cap + rear blue Nepali household water tank on stone pillar
    dummy.position.set(hx - rightX * 0.78 - fwdX * 0.52, hy + 1.98, hz - rightZ * 0.78 - fwdZ * 0.52);
    dummy.updateMatrix();
    hutChimneys.setMatrixAt(i, dummy.matrix);
    dummy.position.set(hx - rightX * 0.78 - fwdX * 0.52, hy + 2.64, hz - rightZ * 0.78 - fwdZ * 0.52);
    dummy.updateMatrix();
    hutChimneyCaps.setMatrixAt(i, dummy.matrix);

    const tankX = hx + rightX * 0.86 - fwdX * 1.36;
    const tankZ = hz + rightZ * 0.86 - fwdZ * 1.36;
    const tankGround = Math.min(
      sampleH(tankX, tankZ),
      sampleH(tankX + 0.45, tankZ + 0.45),
      sampleH(tankX - 0.45, tankZ - 0.45)
    );
    const tpTop = baseH + 0.4;
    const tpBot = Math.min(tankGround - 1.45, baseH - 0.35);
    dummy.scale.set(1, tpTop - tpBot, 1);
    dummy.position.set(tankX, (tpTop + tpBot) * 0.5, tankZ);
    dummy.updateMatrix();
    hutTankPads.setMatrixAt(i, dummy.matrix);
    dummy.scale.setScalar(1);

    dummy.position.set(tankX, baseH + 0.72, tankZ);
    dummy.updateMatrix();
    hutWaterTanks.setMatrixAt(i, dummy.matrix);

    // Carved timber doorway with deep frame & overhanging lintel
    dummy.position.set(hx + fwdX * 1.22, baseH + 0.95, hz + fwdZ * 1.22);
    dummy.updateMatrix();
    hutDoorFrames.setMatrixAt(i, dummy.matrix);
    dummy.position.set(hx + fwdX * 1.23, baseH + 0.92, hz + fwdZ * 1.23);
    dummy.updateMatrix();
    hutDoors.setMatrixAt(i, dummy.matrix);
    dummy.position.set(hx + fwdX * 1.28, baseH + 1.64, hz + fwdZ * 1.28);
    dummy.updateMatrix();
    hutDoorLintels.setMatrixAt(i, dummy.matrix);

    // Ground & upper framed glowing windows with horizontal mullion bars
    dummy.position.set(hx + fwdX * 1.22 - rightX * 0.94, baseH + 1.36, hz + fwdZ * 1.22 - rightZ * 0.94);
    dummy.updateMatrix();
    hutWinFramesL.setMatrixAt(i, dummy.matrix);
    hutWinsL.setMatrixAt(i, dummy.matrix);
    hutWinBarsL.setMatrixAt(i, dummy.matrix);

    dummy.position.set(hx + fwdX * 1.22 + rightX * 0.94, baseH + 1.36, hz + fwdZ * 1.22 + rightZ * 0.94);
    dummy.updateMatrix();
    hutWinFramesR.setMatrixAt(i, dummy.matrix);
    hutWinsR.setMatrixAt(i, dummy.matrix);
    hutWinBarsR.setMatrixAt(i, dummy.matrix);

    dummy.position.set(hx + fwdX * 1.22, baseH + 2.08, hz + fwdZ * 1.22);
    dummy.scale.set(1.18, 0.72, 1);
    dummy.updateMatrix();
    hutWinFramesU.setMatrixAt(i, dummy.matrix);
    hutWinsU.setMatrixAt(i, dummy.matrix);
    dummy.scale.setScalar(1);

    // 360° side wall framed windows (visible from roads & aircraft!)
    dummy.position.set(hx - rightX * 1.52, baseH + 1.48, hz - rightZ * 1.52);
    dummy.updateMatrix();
    hutSideWinFramesL.setMatrixAt(i, dummy.matrix);
    hutSideWinsL.setMatrixAt(i, dummy.matrix);

    dummy.position.set(hx + rightX * 1.52, baseH + 1.48, hz + rightZ * 1.52);
    dummy.updateMatrix();
    hutSideWinFramesR.setMatrixAt(i, dummy.matrix);
    hutSideWinsR.setMatrixAt(i, dummy.matrix);

    const halfHX = Math.abs(Math.cos(hrot)) * 1.82 + Math.abs(Math.sin(hrot)) * 1.52;
    const halfHZ = Math.abs(Math.sin(hrot)) * 1.82 + Math.abs(Math.cos(hrot)) * 1.52;
    obstacles.push({
      minX: hx - halfHX,
      maxX: hx + halfHX,
      minZ: hz - halfHZ,
      maxZ: hz + halfHZ,
    });
    aircraftBuildings.push({
      minX: hx - halfHX,
      maxX: hx + halfHX,
      minZ: hz - halfHZ,
      maxZ: hz + halfHZ,
      maxY: baseH + 4.15,
    });
  }
  const allHutMeshes = [
    hutPlinths, hutCourtyards, hutSteps, hutPierL, hutPierR, hutPierC, hutTankPads,
    hutBands, hutWalls, hutGableTrims,
    hutRoofs, hutRoofCaps, hutPorches, hutPostL, hutPostR, hutPostC,
    hutBalcSlabs, hutBalcRails, hutChimneys, hutChimneyCaps,
    hutDoorFrames, hutDoors, hutDoorLintels,
    hutWinFramesL, hutWinFramesR, hutWinFramesU,
    hutWinsL, hutWinsR, hutWinsU, hutWinBarsL, hutWinBarsR,
    hutSideWinFramesL, hutSideWinFramesR, hutSideWinsL, hutSideWinsR,
    hutWaterTanks,
  ];
  allHutMeshes.forEach((im) => {
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
  });
  if (hutWalls.instanceColor) hutWalls.instanceColor.needsUpdate = true;
  if (hutRoofs.instanceColor) hutRoofs.instanceColor.needsUpdate = true;
  if (hutPorches.instanceColor) hutPorches.instanceColor.needsUpdate = true;
  if (hutCount > 0) {
    himalGroup.add(...allHutMeshes);
  }

  // =========================================================================
  // TWO WINDING TRIBUTARY MOUNTAIN STREAMS ("KHOLA HARU") WITH FOOTBRIDGES
  // =========================================================================
  const buildTributaryStream = (
    rawPts: [number, number][],
    width: number,
    bridgeFracs: number[]
  ) => {
    const curve = new THREE.CatmullRomCurve3(
      rawPts.map(([x, z]) => new THREE.Vector3(x, 0, z)),
      false,
      'catmullrom',
      0.45
    );
    const totalLen = curve.getLength();
    const segs = Math.max(40, Math.round(totalLen / 3.5));

    const bedPos: number[] = [];
    const bedUv: number[] = [];
    const bedIdx: number[] = [];
    const watPos: number[] = [];
    const watUv: number[] = [];
    const watIdx: number[] = [];

    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      const nx = -tan.z;
      const nz = tan.x;
      const len = Math.hypot(nx, nz) || 1;
      const px = nx / len;
      const pz = nz / len;
      const wScale = 0.72 + Math.sin(t * Math.PI) * 0.28 + t * 0.32;
      const halfBed = width * 0.62 * wScale;
      const halfWat = width * 0.5 * wScale;
      const uvV = (t * totalLen) / 14;

      bedPos.push(
        p.x - px * halfBed, 0.015, p.z - pz * halfBed,
        p.x + px * halfBed, 0.015, p.z + pz * halfBed
      );
      bedUv.push(0, uvV, 1, uvV);

      watPos.push(
        p.x - px * halfWat, 0.055, p.z - pz * halfWat,
        p.x + px * halfWat, 0.055, p.z + pz * halfWat
      );
      watUv.push(0, uvV, 1, uvV);

      if (i < segs) {
        const b = i * 2;
        bedIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
        watIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }

    const bedGeo = track(new THREE.BufferGeometry());
    bedGeo.setAttribute('position', new THREE.Float32BufferAttribute(bedPos, 3));
    bedGeo.setAttribute('uv', new THREE.Float32BufferAttribute(bedUv, 2));
    bedGeo.setIndex(bedIdx);
    bedGeo.computeVertexNormals();
    const bedMat = track(new THREE.MeshStandardMaterial({ color: 0x3b4d54, roughness: 0.96 }));
    const bedMesh = new THREE.Mesh(bedGeo, bedMat);
    bedMesh.receiveShadow = true;
    himalGroup.add(bedMesh);

    const streamWaterTex = track(createHimalayanWaterTexture());
    streamWaterTex.repeat.set(1, 1);
    tributaryWaterTextures.push(streamWaterTex);
    const watGeo = track(new THREE.BufferGeometry());
    watGeo.setAttribute('position', new THREE.Float32BufferAttribute(watPos, 3));
    watGeo.setAttribute('uv', new THREE.Float32BufferAttribute(watUv, 2));
    watGeo.setIndex(watIdx);
    watGeo.computeVertexNormals();
    const watMat = track(
      new THREE.MeshStandardMaterial({
        map: streamWaterTex,
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.78,
        roughness: 0.14,
        metalness: 0.25,
      })
    );
    const watMesh = new THREE.Mesh(watGeo, watMat);
    watMesh.receiveShadow = true;
    himalGroup.add(watMesh);

    // Bank boulders lining both sides of the winding stream
    const bGeo = track(new THREE.DodecahedronGeometry(0.68, 0));
    const bMat = track(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92 }));
    const bCount = isSoftwareGl ? 24 : 52;
    const boulders = new THREE.InstancedMesh(bGeo, bMat, bCount);
    for (let i = 0; i < bCount; i++) {
      const t = (i + 0.5) / bCount;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      const side = i % 2 === 0 ? 1 : -1;
      const distOff = width * (0.52 + (i % 3) * 0.12);
      const nx = -tan.z;
      const nz = tan.x;
      const l = Math.hypot(nx, nz) || 1;
      dummy.position.set(p.x + (nx / l) * side * distOff, 0.22, p.z + (nz / l) * side * distOff);
      const sc = 0.65 + (i % 4) * 0.3;
      dummy.scale.set(sc * 1.25, sc * 0.55, sc);
      dummy.rotation.set(0.1, i * 1.4, 0.08);
      dummy.updateMatrix();
      boulders.setMatrixAt(i, dummy.matrix);
    }
    boulders.instanceMatrix.needsUpdate = true;
    boulders.computeBoundingSphere();
    himalGroup.add(boulders);

    // Charming rustic wooden footbridges spanning the tributary stream
    const brWoodMat = track(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 }));
    bridgeFracs.forEach((bf) => {
      const bp = curve.getPointAt(bf);
      const bt = curve.getTangentAt(bf);
      const brGrp = new THREE.Group();
      brGrp.position.set(bp.x, 0.36, bp.z);
      brGrp.rotation.y = Math.atan2(bt.x, bt.z);
      const deck = new THREE.Mesh(track(new THREE.BoxGeometry(width + 3.2, 0.18, 2.2)), brWoodMat);
      deck.castShadow = true;
      deck.receiveShadow = true;
      brGrp.add(deck);
      [-0.95, 0.95].forEach((rz) => {
        const rail = new THREE.Mesh(track(new THREE.BoxGeometry(width + 3.0, 0.12, 0.12)), brWoodMat);
        rail.position.set(0, 0.86, rz);
        brGrp.add(rail);
        [-width * 0.45, 0, width * 0.45].forEach((px) => {
          const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.92, 0.14)), brWoodMat);
          post.position.set(px, 0.46, rz);
          brGrp.add(post);
        });
      });
      himalGroup.add(brGrp);
    });
  };
  buildTributaryStream(HARPAN_KHOLA_PTS, 5.2, [0.42, 0.78]);
  buildTributaryStream(EAST_FOREST_KHOLA_PTS, 4.8, [0.52]);

  // Detailed Instanced 3D Meadow Grass Tufts & Himalayan Wildflowers across Hills, Riverbanks & Parks
  const valleyGrassGeo = track(createDetailedGrassTuftGeometry());
  const valleyGrassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.8,
      side: THREE.DoubleSide,
    })
  );
  valleyGrassMat.userData.snowRole = 'foliage';
  const valleyFlowerGeo = track(createMeadowFlowerGeometry());
  const valleyFlowerMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.56 }));

  const valleyGrassCoords: { x: number; z: number; sc: number; rot: number; shade: number }[] = [];
  const valleyFlowerCoords: { x: number; z: number; sc: number; colIdx: number }[] = [];
  const isValleyGrassClear = (gx: number, gz: number): boolean => {
    if (gz >= 6.4 && gz <= 21.0) return false; // Straight highway & sidewalks
    if (Math.abs(gx - getNepalRiverCenterX(gz)) < 5.8) return false; // River water & stone ghats
    if (gx >= -46 && gx <= 52 && gz >= -23 && gz <= 38) return false; // Main compound (covered by outdoor.ts yard grass)
    if (gx >= 111 && gx <= 250 && gz >= -25 && gz <= 55) return false; // Tribhuvan Airport tarmac/runway
    if (isInPhewaLake(gx, gz)) return false;
    if (isOnCurvedRoadOrCity(gx, gz, 2.0)) return false;
    for (let r = 0; r < ROUNDABOUT_CENTERS.length; r++) {
      const rb = ROUNDABOUT_CENTERS[r];
      if (Math.hypot(gx - rb.x, gz - rb.z) < rb.outerR + 3.0) return false;
    }
    if (gx >= -34 && gx <= 26 && gz >= 30.8 && gz <= 35.4) return false; // South park walkway & benches
    if (gx >= 47 && gx <= 65 && gz >= 18 && gz <= 27) return false; // East gazebo & bridge path
    if (gx >= 53.5 && gx <= 59.5 && gz >= 3.2 && gz <= 8.8) return false; // East chautara
    if (Math.hypot(gx + 82, gz + 28) < 4.5 || Math.hypot(gx - 86, gz + 28) < 4.5 || Math.hypot(gx + 8, gz + 46) < 4.5) {
      return false; // Dhadha hilltop decks
    }
    if (gx >= -14 && gx <= -2 && gz >= -30 && gz <= -18) return false; // Himalayan Stupa plaza
    return true;
  };

  const grassBudget = isSoftwareGl ? 420 : 980;
  for (let i = 0; i < grassBudget * 2 && valleyGrassCoords.length < grassBudget; i++) {
    // Deterministic Halton-like quasi-random spread covering hillsides, riverbanks & meadows
    const u = ((i * 0.6180339887) % 1);
    const v = ((i * 0.3819660113 + Math.sin(i * 1.7) * 0.13 + 1) % 1);
    const gx = -210 + u * 500;
    const gz = -76 + v * 158;
    if (!isValleyGrassClear(gx, gz)) continue;
    valleyGrassCoords.push({
      x: gx,
      z: gz,
      sc: 0.95 + (i % 6) * 0.16,
      rot: (i * 2.13) % (Math.PI * 2),
      shade: i % 4,
    });
    if (i % 4 === 0 && valleyFlowerCoords.length < (isSoftwareGl ? 105 : 240)) {
      valleyFlowerCoords.push({
        x: gx + 0.18,
        z: gz - 0.16,
        sc: 0.9 + (i % 4) * 0.2,
        colIdx: i % 5,
      });
    }
  }

  const buildInstancedGrassSide = (
    coords: { x: number; z: number; sc: number; rot: number; shade: number }[],
    targetGrp: THREE.Group
  ) => {
    if (coords.length === 0) return;
    const mesh = new THREE.InstancedMesh(valleyGrassGeo, valleyGrassMat, coords.length);
    const gCol = new THREE.Color();
    const valleyTints = [0x4ade80, 0x22c55e, 0x84cc16, 0x16a34a];
    coords.forEach((g, idx) => {
      const gy = getGroundSeatY(g.x, g.z) - 0.025;
      dummy.position.set(g.x, gy, g.z);
      dummy.rotation.set(0, g.rot, 0);
      dummy.scale.setScalar(g.sc);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
      mesh.setColorAt(idx, gCol.setHex(valleyTints[g.shade]));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    targetGrp.add(mesh);
  };
  buildInstancedGrassSide(valleyGrassCoords.filter((g) => g.x < 42), westValleyGrassGroup);
  buildInstancedGrassSide(valleyGrassCoords.filter((g) => g.x >= 42), eastValleyGrassGroup);

  const buildInstancedFlowerSide = (
    coords: { x: number; z: number; sc: number; colIdx: number }[],
    targetGrp: THREE.Group
  ) => {
    if (coords.length === 0) return;
    const mesh = new THREE.InstancedMesh(valleyFlowerGeo, valleyFlowerMat, coords.length);
    const fCol = new THREE.Color();
    const fPal = [0xfef08a, 0xfb7185, 0xffffff, 0xf97316, 0x60a5fa];
    coords.forEach((fl, idx) => {
      const fy = getGroundSeatY(fl.x, fl.z) - 0.02;
      dummy.position.set(fl.x, fy, fl.z);
      dummy.rotation.set(0, idx * 1.1, 0);
      dummy.scale.setScalar(fl.sc);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
      mesh.setColorAt(idx, fCol.setHex(fPal[fl.colIdx]));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    targetGrp.add(mesh);
  };
  buildInstancedFlowerSide(valleyFlowerCoords.filter((fl) => fl.x < 42), westValleyGrassDetail);
  buildInstancedFlowerSide(valleyFlowerCoords.filter((fl) => fl.x >= 42), eastValleyGrassDetail);

  // Detailed 3D Himalayan Laligurans (Rhododendron arboreum) Trees on Pahad Hillslopes
  // (Never floating, never on roads, trails, bridges, or plazas)
  const laliguransSpots: { x: number; z: number; sc: number; rot: number; tintIdx: number }[] = [];
  const nearTrailOrHut = (tx: number, tz: number): boolean => {
    if (distToSeg(tx, tz, -64, 9.5, -82, -28) < 3.4) return true;
    if (distToSeg(tx, tz, 68, 9.5, 86, -28) < 3.4) return true;
    if (distToSeg(tx, tz, -20, -20, -8, -46) < 3.4) return true;
    for (let h = 0; h < hutSpecs.length; h++) {
      if (Math.hypot(tx - hutSpecs[h][0], tz - hutSpecs[h][1]) < 4.5) return true;
    }
    return false;
  };

  const targetLaligurans = isSoftwareGl ? 24 : 42;
  for (let i = 0; i < 240 && laliguransSpots.length < targetLaligurans; i++) {
    const u = (i * 0.6180339887 + 0.13) % 1;
    const v = (i * 0.3819660113 + Math.cos(i * 1.9) * 0.17 + 1) % 1;
    const bx = -112 + u * 224;
    const bz = -62 + v * 116;
    if (Math.abs(bx - getNepalRiverCenterX(bz)) < 8.5) continue;
    if (!isValleyGrassClear(bx, bz)) continue;
    if (isOnCurvedRoadOrCity(bx, bz, 3.8)) continue;
    if (nearTrailOrHut(bx, bz)) continue;
    const hillY = getNepalHillHeight(bx, bz);
    if (hillY < 0.35) continue; // Only grow on natural Pahad hillslopes, never flat asphalt corridors
    let tooClose = false;
    for (let k = 0; k < laliguransSpots.length; k++) {
      if (Math.hypot(bx - laliguransSpots[k].x, bz - laliguransSpots[k].z) < 5.5) {
        tooClose = true;
        break;
      }
    }
    if (tooClose) continue;
    const sc = 0.88 + (i % 4) * 0.14;
    laliguransSpots.push({
      x: bx,
      z: bz,
      sc,
      rot: i * 1.37,
      tintIdx: i % 4,
    });
    obstacles.push({
      minX: bx - 0.32 * sc,
      maxX: bx + 0.32 * sc,
      minZ: bz - 0.32 * sc,
      maxZ: bz + 0.32 * sc,
    });
  }

  if (laliguransSpots.length > 0) {
    // 1. Gnarled Bark Trunk & Forked Upper Limbs (grounded slightly below hill slope)
    const rTrunkGeo = track(new THREE.CylinderGeometry(0.11, 0.22, 1.55, 8));
    rTrunkGeo.translate(0, 0.72, 0);
    const rLimbGeo = track(new THREE.CylinderGeometry(0.05, 0.095, 1.12, 7));
    rLimbGeo.translate(0, 0.56, 0);

    // 2. Dense Dark-Green Leathery Rhododendron Leaf Canopy Clusters
    const rLeafCrownGeo = track(new THREE.IcosahedronGeometry(0.86, 1));
    rLeafCrownGeo.scale(1.18, 0.78, 1.12);
    const rLeafTuftGeo = track(new THREE.DodecahedronGeometry(0.56, 1));
    rLeafTuftGeo.scale(1.1, 0.8, 1.1);

    // 3. Sculpted 5-Petal Cupped Bell-Flower Laligurans Cluster Geometry (no plain spheres!)
    const buildLaliguransClusterGeo = (): THREE.BufferGeometry => {
      const pos: number[] = [];
      const idx: number[] = [];
      const petalRing = 5;
      // Build 5 radially arranged bell-shaped petals per rosette
      for (let p = 0; p < petalRing; p++) {
        const ang = (p / petalRing) * Math.PI * 2;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        const cx = ca * 0.09;
        const cz = sa * 0.09;
        const ox = ca * 0.27;
        const oz = sa * 0.27;
        const px = -sa * 0.11;
        const pz = ca * 0.11;
        const base = pos.length / 3;
        // Throat center, left lobe, flared tip, right lobe
        pos.push(
          cx * 0.35, -0.04, cz * 0.35,
          ox * 0.72 - px, 0.12, oz * 0.72 - pz,
          ox * 1.12, 0.17, oz * 1.12,
          ox * 0.72 + px, 0.12, oz * 0.72 + pz
        );
        idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    };
    const rRosetteGeo = track(buildLaliguransClusterGeo());
    const rStamenGeo = track(new THREE.OctahedronGeometry(0.065, 0));
    const rFallenPetalGeo = track(new THREE.RingGeometry(0.32, 0.92, 10, 1));
    rFallenPetalGeo.rotateX(-Math.PI / 2);

    const rBarkMat = track(new THREE.MeshStandardMaterial({ color: 0x4b3222, roughness: 0.92 }));
    const rLeafMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.74 }));
    rLeafMat.userData.snowRole = 'foliage';
    const rBloomMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.52,
        side: THREE.DoubleSide,
      })
    );
    const rStamenMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xfde047,
        emissive: 0xca8a04,
        emissiveIntensity: 0.15,
        roughness: 0.45,
      })
    );
    const rFallenMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xbe123c,
        roughness: 0.82,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      })
    );

    const nTrees = laliguransSpots.length;
    const rTrunks = new THREE.InstancedMesh(rTrunkGeo, rBarkMat, nTrees);
    const rLimbs = new THREE.InstancedMesh(rLimbGeo, rBarkMat, nTrees * 3);
    const rCanopies = new THREE.InstancedMesh(rLeafCrownGeo, rLeafMat, nTrees);
    const rSubLeaves = new THREE.InstancedMesh(rLeafTuftGeo, rLeafMat, nTrees * 3);
    const rBlossoms = new THREE.InstancedMesh(rRosetteGeo, rBloomMat, nTrees * 7);
    const rStamens = new THREE.InstancedMesh(rStamenGeo, rStamenMat, nTrees * 7);
    const rFallen = new THREE.InstancedMesh(rFallenPetalGeo, rFallenMat, nTrees);

    const leafPalette = [0x14532d, 0x166534, 0x15803d, 0x1e4620];
    const bloomPalette = [0xe11d48, 0xdc2626, 0xbe123c, 0xf43f5e];
    const rCol = new THREE.Color();

    const subLeafOffsets: [number, number, number, number][] = [
      [0.58, 1.55, 0.34, 0.9],
      [-0.56, 1.68, 0.24, 0.85],
      [0.08, 1.52, -0.6, 0.88],
    ];
    const blossomOffsets: [number, number, number, number, number][] = [
      [0.0, 2.52, 0.05, 0.08, 0.0],
      [0.72, 2.02, 0.46, 0.65, 0.9],
      [-0.74, 2.1, 0.32, 0.6, -1.05],
      [0.12, 1.98, -0.76, -0.68, 0.15],
      [0.82, 1.65, -0.34, 0.52, 1.9],
      [-0.62, 1.72, -0.48, -0.5, -2.1],
      [0.36, 2.34, 0.56, 0.44, 0.55],
    ];

    laliguransSpots.forEach((sp, ti) => {
      const groundY = getGroundSeatY(sp.x, sp.z) - 0.18;
      const sc = sp.sc;
      const cosR = Math.cos(sp.rot);
      const sinR = Math.sin(sp.rot);

      // Trunk
      dummy.position.set(sp.x, groundY, sp.z);
      dummy.rotation.set(0.03, sp.rot, -0.02);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      rTrunks.setMatrixAt(ti, dummy.matrix);

      // 3 Forked limbs + 3 lush green leaf sub-crowns
      for (let li = 0; li < 3; li++) {
        const limbAng = sp.rot + (li / 3) * Math.PI * 2;
        dummy.position.set(sp.x, groundY + 1.05 * sc, sp.z);
        dummy.rotation.set(0.55 * Math.cos(limbAng), limbAng, 0.55 * Math.sin(limbAng));
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        rLimbs.setMatrixAt(ti * 3 + li, dummy.matrix);

        const [ox, oy, oz, lsc] = subLeafOffsets[li];
        const wx = sp.x + (ox * cosR - oz * sinR) * sc;
        const wz = sp.z + (ox * sinR + oz * cosR) * sc;
        dummy.position.set(wx, groundY + oy * sc, wz);
        dummy.rotation.set(0.1 * li, sp.rot + li * 0.9, 0);
        dummy.scale.setScalar(sc * lsc);
        dummy.updateMatrix();
        rSubLeaves.setMatrixAt(ti * 3 + li, dummy.matrix);
        rSubLeaves.setColorAt(ti * 3 + li, rCol.setHex(leafPalette[(sp.tintIdx + li) % leafPalette.length]));
      }

      // Main dense evergreen leaf canopy
      dummy.position.set(sp.x, groundY + 1.98 * sc, sp.z);
      dummy.rotation.set(0, sp.rot, 0);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      rCanopies.setMatrixAt(ti, dummy.matrix);
      rCanopies.setColorAt(ti, rCol.setHex(leafPalette[sp.tintIdx]));

      // 7 Clustered crimson 5-petal Laligurans blossom rosettes + golden stamens
      for (let bi = 0; bi < 7; bi++) {
        const [bxo, byo, bzo, tiltX, yawO] = blossomOffsets[bi];
        const bwx = sp.x + (bxo * cosR - bzo * sinR) * sc;
        const bwz = sp.z + (bxo * sinR + bzo * cosR) * sc;
        const bwy = groundY + byo * sc;
        dummy.position.set(bwx, bwy, bwz);
        dummy.rotation.set(tiltX, sp.rot + yawO, 0);
        dummy.scale.setScalar(sc * (0.95 + (bi % 3) * 0.14));
        dummy.updateMatrix();
        rBlossoms.setMatrixAt(ti * 7 + bi, dummy.matrix);
        rBlossoms.setColorAt(ti * 7 + bi, rCol.setHex(bloomPalette[(sp.tintIdx + bi) % bloomPalette.length]));

        dummy.position.set(bwx, bwy + 0.06 * sc, bwz);
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        rStamens.setMatrixAt(ti * 7 + bi, dummy.matrix);
      }

      // Ground fallen crimson petal halo
      dummy.position.set(sp.x, groundY + 0.13, sp.z);
      dummy.rotation.set(0, sp.rot, 0);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      rFallen.setMatrixAt(ti, dummy.matrix);
    });

    [rTrunks, rLimbs, rCanopies, rSubLeaves, rBlossoms, rStamens, rFallen].forEach((im) => {
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
    });
    if (rCanopies.instanceColor) rCanopies.instanceColor.needsUpdate = true;
    if (rSubLeaves.instanceColor) rSubLeaves.instanceColor.needsUpdate = true;
    if (rBlossoms.instanceColor) rBlossoms.instanceColor.needsUpdate = true;
    himalGroup.add(rTrunks, rLimbs, rCanopies, rSubLeaves);
    himalDetailGroup.add(rBlossoms, rStamens, rFallen);
  }

  // =========================================================================
  // EXPLORABLE WALKABLE JUNGLE GROVES (WEST FOREST & EAST SURYA JUNGLE)
  // =========================================================================
  const jungleSpots: { x: number; z: number; sc: number; blossoms: boolean }[] = [
    // East Surya Jungle Reserve (south of highway & past Gazebo)
    { x: 64, z: 28, sc: 1.08, blossoms: true },
    { x: 74, z: 25, sc: 1.15, blossoms: false },
    { x: 85, z: 28, sc: 1.02, blossoms: true },
    { x: 96, z: 26, sc: 1.18, blossoms: false },
    { x: 60, z: 38, sc: 1.12, blossoms: false },
    { x: 72, z: 39, sc: 1.24, blossoms: true },
    { x: 83, z: 41, sc: 1.05, blossoms: false },
    { x: 96, z: 38, sc: 1.16, blossoms: true },
    { x: 66, z: 49, sc: 0.96, blossoms: false },
    { x: 79, z: 50, sc: 1.2, blossoms: false },
    { x: 92, z: 51, sc: 1.08, blossoms: true },
    // East Hill Foothill Forest (north of highway)
    { x: 66, z: -6, sc: 1.05, blossoms: true },
    { x: 78, z: -9, sc: 1.18, blossoms: false },
    { x: 94, z: -7, sc: 1.12, blossoms: true },
    { x: 74, z: -20, sc: 1.0, blossoms: false },
    { x: 98, z: -22, sc: 1.15, blossoms: false },
    // West Himalayan Jungle & Dhadha Trails (south & north of West highway)
    { x: -62, z: 26, sc: 1.08, blossoms: true },
    { x: -73, z: 25, sc: 1.18, blossoms: false },
    { x: -85, z: 27, sc: 1.05, blossoms: true },
    { x: -98, z: 25, sc: 1.2, blossoms: false },
    { x: -64, z: 38, sc: 1.14, blossoms: false },
    { x: -76, z: 40, sc: 1.22, blossoms: true },
    { x: -89, z: 39, sc: 1.06, blossoms: false },
    { x: -101, z: 41, sc: 1.16, blossoms: true },
    { x: -64, z: -6, sc: 1.06, blossoms: true },
    { x: -76, z: -9, sc: 1.16, blossoms: false },
    { x: -94, z: -7, sc: 1.1, blossoms: true },
    { x: -72, z: -20, sc: 1.02, blossoms: false },
  ];

  const activeJungleCount = isSoftwareGl ? Math.min(20, jungleSpots.length) : jungleSpots.length;
  const jungleFoliagePalette = [0x15803d, 0x16a34a, 0x166534, 0x22c55e];
  for (let i = 0; i < activeJungleCount; i++) {
    const js = jungleSpots[i];
    if (isOnCurvedRoadOrCity(js.x, js.z, 2.2)) continue;
    const jy = getGroundSeatY(js.x, js.z) - 0.14;
    const treeStyle: 'shade' | 'blossom' | 'fruit' = js.blossoms
      ? 'blossom'
      : i % 3 === 0
        ? 'fruit'
        : 'shade';
    const treeGroup = createRealisticTree(
      js.sc,
      treeStyle,
      jungleFoliagePalette[i % jungleFoliagePalette.length]
    );
    treeGroup.position.set(js.x, jy, js.z);
    treeGroup.rotation.y = i * 1.17;
    (js.x < 0 ? westForestGroup : eastForestGroup).add(treeGroup);
    obstacles.push({
      minX: js.x - 0.34 * js.sc,
      maxX: js.x + 0.34 * js.sc,
      minZ: js.z - 0.34 * js.sc,
      maxZ: js.z + 0.34 * js.sc,
    });
  }

  // Jungle Ground Ferns & Mossy Forest Boulders along walking trails (split West / East for culling)
  const westFernCoords: [number, number][] = [];
  const eastFernCoords: [number, number][] = [];
  const rawFernCount = isSoftwareGl ? 36 : 72;
  for (let i = 0; i < rawFernCount; i++) {
    const isEast = i % 2 === 0;
    const isNorth = i % 4 >= 2;
    const fx = (isEast ? 1 : -1) * (58 + ((i * 13) % 44));
    const fz = isNorth ? -4 - ((i * 7) % 34) : 24 + ((i * 7) % 28);
    if (!isOnCurvedRoadOrCity(fx, fz, 1.8)) {
      if (isEast) eastFernCoords.push([fx, fz]);
      else westFernCoords.push([fx, fz]);
    }
  }
  const fernGeo = track(new THREE.DodecahedronGeometry(0.45, 0));
  const fernMat = track(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.85 }));
  const addFernGroup = (coords: [number, number][], targetGrp: THREE.Group) => {
    if (coords.length === 0) return;
    const ferns = new THREE.InstancedMesh(fernGeo, fernMat, coords.length);
    for (let i = 0; i < coords.length; i++) {
      const [fx, fz] = coords[i];
      const fy = getGroundSeatY(fx, fz) - 0.08;
      dummy.position.set(fx, fy + 0.16, fz);
      dummy.scale.set(1.2, 0.52, 1.2);
      dummy.rotation.set(0, i * 0.9, 0);
      dummy.updateMatrix();
      ferns.setMatrixAt(i, dummy.matrix);
    }
    ferns.instanceMatrix.needsUpdate = true;
    ferns.computeBoundingSphere();
    targetGrp.add(ferns);
  };
  addFernGroup(westFernCoords, westForestGroup);
  addFernGroup(eastFernCoords, eastForestGroup);

  // Wooden Trail Entrance Archways leading from Road Sidewalk into Surya Jungle & West Forest!
  [
    { x: 70.0, z: 20.6, col: 0x15803d },
    { x: -66.0, z: 20.6, col: 0xb45309 },
  ].forEach((gate) => {
    const arch = new THREE.Group();
    arch.position.set(gate.x, 0, gate.z);
    [-1.55, 1.55].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 2.95, 8), newariWoodMat);
      post.position.set(px, 1.275, 0);
      arch.add(post);
    });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.24, 0.24), newariWoodMat);
    beam.position.set(0, 2.7, 0);
    arch.add(beam);
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.5, 0.14),
      track(new THREE.MeshStandardMaterial({ color: gate.col, roughness: 0.7 }))
    );
    signBoard.position.set(0, 2.72, 0.12);
    arch.add(signBoard);
    (gate.x < 0 ? westForestGroup : eastForestGroup).add(arch);
  });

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
      himalBackdropGroup.add(m);
    }
  });

  // =========================================================================
  // 2. HILLTOP WHITE STUPA (CHORTEN) & PRAYER FLAGS BEHIND BACKYARD (-24, -18)
  // =========================================================================
  const stupaGroup = new THREE.Group();
  stupaGroup.position.set(-24.5, 0, -18.5);
  obstacles.push({ minX: -27.2, maxX: -21.8, minZ: -21.2, maxZ: -15.8 });
  aircraftBuildings.push({ minX: -27.2, maxX: -21.8, minZ: -21.2, maxZ: -15.8, maxY: 4.9 });

  const stupaMoundMat = track(new THREE.MeshStandardMaterial({ color: 0x4e8a43, roughness: 0.92 }));
  stupaMoundMat.userData.snowRole = 'lawn';
  const stupaMound = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 5.4, 1.15, 16), stupaMoundMat);
  stupaMound.position.y = 0.275;
  stupaMound.receiveShadow = true;
  stupaGroup.add(stupaMound);

  const plinth1 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.45, 3.8), stoneGreyMat);
  plinth1.position.y = 1.05;
  stupaGroup.add(plinth1);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1.55, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    whitewashMat
  );
  dome.position.y = 1.25;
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

  // Kept unattached so WebGL fragment shaders stay lean on mobile GPUs
  const stupaLight = new THREE.PointLight(0xfde68a, 0.0, 14, 1.8);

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
      new THREE.Vector3(0, 4.35, 0),
      new THREE.Vector3(px, py, pz),
      0.38,
      11,
      stupaGroup
    );
  });

  group.add(
    himalGroup,
    himalBackdropGroup,
    westValleyGrassGroup,
    eastValleyGrassGroup,
    westForestGroup,
    eastForestGroup,
    stupaGroup
  );

  // =========================================================================
  // 3. FLOWING 3D HIMALAYAN KHOLA RIVER + STONES + ROAD BRIDGE + JHOLUNGE PUL
  // =========================================================================
  const riverGroup = new THREE.Group();
  const zMin = -580;
  const zMax = 580;
  const zSegs = 420;
  const riverHalfW = 3.25;

  const riverBedTex = track(createRiverBedPebbleTexture());
  const waterCausticTex = track(createWaterCausticsTexture());

  // Build curved ribbon geometry for sandy banks, pebbled riverbed & dual-layer animated water surface
  const buildRiverRibbon = (yOffset: number, halfWidth: number): THREE.BufferGeometry => {
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let i = 0; i <= zSegs; i++) {
      const t = i / zSegs;
      const z = THREE.MathUtils.lerp(zMin, zMax, t);
      const cx = getNepalRiverCenterX(z);
      const hw = halfWidth + Math.sin(z * 0.14) * 0.3 + Math.cos(z * 0.055) * 0.18;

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

  // Warm wet sandy-gravel outer bank shelf framing the Khola smoothly into the valley grass
  const riverBankGeo = track(buildRiverRibbon(0.008, riverHalfW + 1.45));
  const riverBankMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xa8987a,
      roughness: 0.92,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const riverBankMesh = new THREE.Mesh(riverBankGeo, riverBankMat);
  riverBankMesh.receiveShadow = true;
  riverGroup.add(riverBankMesh);

  // Textured multi-stone river pebble bed visible beneath clear water!
  const riverBedGeo = track(buildRiverRibbon(0.028, riverHalfW + 0.55));
  const riverBedMat = track(
    new THREE.MeshStandardMaterial({
      map: riverBedTex,
      roughness: 0.86,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
  );
  const riverBedMesh = new THREE.Mesh(riverBedGeo, riverBedMat);
  riverBedMesh.receiveShadow = true;
  riverGroup.add(riverBedMesh);

  // Crystal-clear Himalayan glacial water surface (transparent enough to admire swimming fish & pebbles!)
  const waterGeo = track(buildRiverRibbon(0.095, riverHalfW));
  const waterMat = track(
    new THREE.MeshStandardMaterial({
      map: waterTexture,
      color: 0x7dd3fc,
      emissive: 0x0284c7,
      emissiveIntensity: 0.12,
      roughness: 0.1,
      metalness: 0.34,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    })
  );
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.renderOrder = 2;
  riverGroup.add(waterMesh);

  // Secondary sunlit caustic shimmer layer drifting at a different speed for genuine flowing-water depth!
  const causticGeo = track(buildRiverRibbon(0.102, riverHalfW - 0.12));
  const causticMat = track(
    new THREE.MeshBasicMaterial({
      map: waterCausticTex,
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    })
  );
  const causticMesh = new THREE.Mesh(causticGeo, causticMat);
  causticMesh.renderOrder = 3;
  riverGroup.add(causticMesh);

  // Far-horizon Himalayan Gorge Mist Waterfall Cascade (tucked past the distant peaks at z ≈ -510 so river feels endless!)
  const wfGroup = new THREE.Group();
  const wfCx = getNepalRiverCenterX(-510);
  wfGroup.position.set(wfCx, 0, -510);
  const cliffMat = track(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9, flatShading: true }));
  const mossCliffMat = track(new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.92 }));
  const fallCurtainMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x7dd3fc,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.78,
      roughness: 0.18,
    })
  );
  [-4.6, 4.6].forEach((ox, idx) => {
    const flank = new THREE.Mesh(track(new THREE.DodecahedronGeometry(3.8 + idx * 0.4, 1)), cliffMat);
    flank.scale.set(1.1, 2.8, 1.3);
    flank.position.set(ox, 4.8, -1.6);
    wfGroup.add(flank);
    const mossCap = new THREE.Mesh(track(new THREE.DodecahedronGeometry(2.6, 0)), mossCliffMat);
    mossCap.scale.set(1.2, 0.55, 1.1);
    mossCap.position.set(ox, 9.2, -1.2);
    wfGroup.add(mossCap);
  });
  const backLedge = new THREE.Mesh(track(new THREE.BoxGeometry(10.5, 12.0, 4.0)), cliffMat);
  backLedge.position.set(0, 5.6, -4.5);
  wfGroup.add(backLedge);
  const fallCurtain = new THREE.Mesh(track(new THREE.PlaneGeometry(5.6, 11.4)), fallCurtainMat);
  fallCurtain.position.set(0, 5.5, -1.9);
  fallCurtain.rotation.x = -0.14;
  wfGroup.add(fallCurtain);
  const wfMist = new THREE.Mesh(
    track(new THREE.CylinderGeometry(3.8, 4.5, 0.45, 18)),
    track(new THREE.MeshBasicMaterial({ color: 0xf0f9ff, transparent: true, opacity: 0.48, depthWrite: false }))
  );
  wfMist.position.set(0, 0.32, 0.4);
  wfGroup.add(wfMist);
  riverGroup.add(wfGroup);

  // Riverbank pebbles & smooth rounded granite boulders along both banks + mid-stream rapids (extended -205..195)
  const boulderGeo = track(new THREE.DodecahedronGeometry(1, 1));
  const boulderMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.72,
    })
  );
  const bankRocks: { x: number; y: number; z: number; sx: number; sy: number; sz: number; rot: number; col: number }[] = [];
  const rockTints = [0x94a3b8, 0x64748b, 0xa8a29e, 0x78716c, 0xcbd5e1, 0x8a9a5b];

  for (let rz = -360; rz <= 340; rz += 2.8) {
    // Keep Road Bridges (main z: 9.4..18.2, North z: -39.5..-32.5, South z: 52.5..59.5) and Ghat steps clear
    const cx = getNepalRiverCenterX(rz);
    const bankW = riverHalfW + 0.35 + Math.sin(rz * 0.14) * 0.3;

    const onBridgeGap =
      (rz >= 9.4 && rz <= 18.2) ||
      (rz >= -39.5 && rz <= -32.5) ||
      (rz >= 52.5 && rz <= 59.5);
    if (!onBridgeGap) {
      if (!(rz >= 19.4 && rz <= 25.6)) {
        bankRocks.push({
          x: cx - bankW - ((Math.abs(rz * 7) % 5) * 0.1),
          y: 0.08,
          z: rz,
          sx: 0.46 + (Math.abs(rz) % 3) * 0.2,
          sy: 0.24 + (Math.abs(rz) % 2) * 0.12,
          sz: 0.5 + (Math.abs(rz * 3) % 3) * 0.18,
          rot: rz * 0.7,
          col: rockTints[Math.abs(Math.floor(rz)) % rockTints.length],
        });
      }
      bankRocks.push({
        x: cx + bankW + ((Math.abs(rz * 11) % 5) * 0.1),
        y: 0.08,
        z: rz + 0.45,
        sx: 0.48 + (Math.abs(rz * 2) % 3) * 0.2,
        sy: 0.25 + (Math.abs(rz) % 2) * 0.12,
        sz: 0.52,
        rot: -rz * 0.5,
        col: rockTints[Math.abs(Math.floor(rz) + 2) % rockTints.length],
      });
    }
  }

  // Mid-stream river boulders with animated whitewater foam rings!
  const foamMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
    })
  );
  const foamRingGeo = track(new THREE.RingGeometry(0.42, 0.74, 18));
  foamRingGeo.rotateX(-Math.PI / 2);

  [-142, -108, -76, -52, -26, -12, 2.5, 8.2, 19.2, 28.5, 39.0, 68, 92, 122, 152].forEach((rz, idx) => {
    const cx = getNepalRiverCenterX(rz) + (idx % 2 === 0 ? -1.0 : 0.9);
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
    foam.position.set(cx, 0.108, rz);
    foam.userData.phase = idx * 1.4;
    foam.renderOrder = 4;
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

  // Road Bridge parapet curbs outside the pedestrian bridge footpaths (leave Khola river banks & Ghat steps open so Purnima can enter to swim!)
  obstacles.push(
    { minX: 36.2, maxX: 48.8, minZ: 9.80, maxZ: 10.04 },
    { minX: 36.2, maxX: 48.8, minZ: 17.56, maxZ: 17.80 }
  );

  // 3A. Arched Stone Road Bridge across the Khola (road z = 13.8, pedestrian footpaths z = 10.52 & 17.08, x = 36.0..49.0)
  const roadBridge = new THREE.Group();
  const roadBridgeAsphalt = track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.82 }));
  const roadBridgeWalkwayMat = track(new THREE.MeshStandardMaterial({ color: 0x82513e, roughness: 0.86 }));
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

    // Raised brick-stone pedestrian footpaths linking North & South highway sidewalks continuously across Khola river
    [-3.28, 3.28].forEach((walkDz) => {
      const walkSeg = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.16, 1.15), roadBridgeWalkwayMat);
      walkSeg.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5 - 0.01, 13.8 + walkDz);
      walkSeg.rotation.z = ang;
      walkSeg.receiveShadow = true;
      roadBridge.add(walkSeg);
    });

    // Carved stone parapet walls outside North & South pedestrian bridge walkways
    [-3.88, 3.88].forEach((dz) => {
      const curb = new THREE.Mesh(
        new THREE.BoxGeometry(segLen, 0.48, 0.24),
        i % 2 === 0 ? stoneGreyMat : redBrickMat
      );
      curb.position.set((x0 + x1) * 0.5, Math.sin(tm * Math.PI) * 0.44 + 0.25, 13.8 + dz);
      curb.rotation.z = ang;
      roadBridge.add(curb);
    });
  }
  // Bridge Corner Stone Pillars flanking both road & pedestrian bridge entrances
  [
    [36.0, 9.90],
    [49.0, 9.90],
    [36.0, 17.70],
    [49.0, 17.70],
  ].forEach(([bx, bz]) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.98, 0.55), stoneGreyMat);
    pillar.position.set(bx, 0.49, bz);
    roadBridge.add(pillar);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.68), copperTrimMat);
    cap.position.set(bx, 1.02, bz);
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
    18,
    riverGroup
  );
  addPrayerFlagLine(
    new THREE.Vector3(36.2, 3.45, 23.36),
    new THREE.Vector3(48.4, 3.45, 23.36),
    1.52,
    18,
    riverGroup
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
  obstacles.push({ minX: 37.8, maxX: 38.45, minZ: 19.75, maxZ: 20.85 });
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

  // Detailed Lofted Wooden Nepali Khola Dunga Boat moored near the Ghat steps
  const dungaBoat = createDetailedNepaliBoat(track, {
    hullColor: 0x7c2d12,
    accentColor: 0xfbbf24,
    woodColor: 0x5c2c16,
    canopy: false,
    label: 'KHOLA · 07',
    hasBasket: true,
    length: 3.15,
    beam: 0.98,
  });
  dungaBoat.position.set(40.15, 0.165, 24.8);
  dungaBoat.rotation.y = 0.12;
  obstacles.push({ minX: 39.6, maxX: 40.75, minZ: 23.3, maxZ: 26.2 });

  // Long bamboo punting pole laid diagonally across the gunwales
  const bambooPole = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.022, 0.026, 2.85, 8)),
    track(new THREE.MeshStandardMaterial({ color: 0xa3a33e, roughness: 0.65 }))
  );
  bambooPole.rotation.set(Math.PI / 2 - 0.04, 0, 0.18);
  bambooPole.position.set(-0.22, 0.4, 0.12);
  dungaBoat.add(bambooPole);

  // Curved mooring rope linking Dunga bow ring to the Ghat Aarti lamp pillar
  const moorCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(40.3, 0.54, 26.15),
    new THREE.Vector3(38.2, 0.24, 25.85),
    new THREE.Vector3(36.2, 0.42, 25.1),
  ]);
  ghatGroup.add(
    new THREE.Mesh(
      track(new THREE.TubeGeometry(moorCurve, 16, 0.018, 6, false)),
      track(new THREE.MeshStandardMaterial({ color: 0xd6b98b, roughness: 0.92 }))
    )
  );
  ghatGroup.add(dungaBoat);

  riverGroup.add(ghatGroup);

  // =========================================================================
  // 3D. RICH KHOLA FLORA & REALISTIC AQUATIC WILDLIFE
  // (Swaying Cattails, Lotus Lily Pads, Underwater Grass, 20 River Fish + Leaping Trout,
  //  5 Freshwater Turtles, 6 Swimming Mallard Ducks, 2 White Egrets & 4 Lily-Pad Frogs!)
  // =========================================================================

  // --- 3D-1. Riverbank Cattail Reeds (Typha) & Underwater Swaying River Grass ---
  const reedStalkGeo = track(new THREE.CylinderGeometry(0.018, 0.028, 1.0, 6));
  reedStalkGeo.translate(0, 0.5, 0);
  const reedHeadGeo = track(new THREE.CylinderGeometry(0.044, 0.042, 0.22, 8));
  const reedLeafGeo = track(new THREE.BoxGeometry(0.04, 0.72, 0.015));
  reedLeafGeo.translate(0, 0.36, 0);
  const reedStalkMat = track(new THREE.MeshStandardMaterial({ color: 0x3f7d20, roughness: 0.78 }));
  const reedHeadMat = track(new THREE.MeshStandardMaterial({ color: 0x5c3416, roughness: 0.92 }));
  const reedLeafMat = track(new THREE.MeshStandardMaterial({ color: 0x4d9327, roughness: 0.72 }));

  const reedSpots: { x: number; z: number; h: number; tilt: number; yaw: number }[] = [];
  for (let rz = -168; rz <= 156; rz += 6.2) {
    const onGap =
      (rz >= 8.4 && rz <= 18.8) ||
      (rz >= 19.2 && rz <= 26.0) ||
      (rz >= -40.2 && rz <= -31.8) ||
      (rz >= 51.8 && rz <= 60.2);
    if (onGap) continue;
    const cx = getNepalRiverCenterX(rz);
    const side = Math.floor(Math.abs(rz * 1.3)) % 2 === 0 ? -1 : 1;
    const baseOff = side * (riverHalfW + 0.12);
    for (let k = 0; k < 4; k++) {
      reedSpots.push({
        x: cx + baseOff + (k - 1.5) * 0.22,
        z: rz + ((k % 2) * 0.36 - 0.18),
        h: 0.78 + ((k * 3 + Math.abs(Math.floor(rz))) % 5) * 0.13,
        tilt: (k - 1.5) * 0.07,
        yaw: k * 1.4 + rz * 0.3,
      });
    }
  }
  if (reedSpots.length > 0) {
    const stalksIM = new THREE.InstancedMesh(reedStalkGeo, reedStalkMat, reedSpots.length);
    const headsIM = new THREE.InstancedMesh(reedHeadGeo, reedHeadMat, reedSpots.length);
    const leavesIM = new THREE.InstancedMesh(reedLeafGeo, reedLeafMat, reedSpots.length);
    reedSpots.forEach((rs, idx) => {
      dummy.position.set(rs.x, 0.02, rs.z);
      dummy.rotation.set(rs.tilt, rs.yaw, rs.tilt * 0.6);
      dummy.scale.set(1, rs.h, 1);
      dummy.updateMatrix();
      stalksIM.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(rs.x + Math.sin(rs.tilt) * 0.1, 0.02 + rs.h * 0.88, rs.z);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      headsIM.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(rs.x + 0.06, 0.02, rs.z);
      dummy.rotation.set(0.24 + rs.tilt, rs.yaw + 0.8, 0.18);
      dummy.scale.set(1, rs.h * 0.9, 1);
      dummy.updateMatrix();
      leavesIM.setMatrixAt(idx, dummy.matrix);
    });
    stalksIM.instanceMatrix.needsUpdate = true;
    headsIM.instanceMatrix.needsUpdate = true;
    leavesIM.instanceMatrix.needsUpdate = true;
    stalksIM.computeBoundingSphere();
    headsIM.computeBoundingSphere();
    leavesIM.computeBoundingSphere();
    riverGroup.add(stalksIM, headsIM, leavesIM);
  }

  // --- 3D-2. Floating Lily Pads & Blooming Pink/White Lotus Flowers (plus Frog Perches!) ---
  const lilyPadGeo = track(new THREE.CylinderGeometry(0.28, 0.28, 0.02, 14, 1, false, 0.3, Math.PI * 1.84));
  const lilyPadMat = track(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.62 }));
  const lotusPinkMat = track(new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.45 }));
  const lotusWhiteMat = track(new THREE.MeshStandardMaterial({ color: 0xfef9f5, roughness: 0.42 }));
  const lotusCenterMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 }));
  const lotusPetalGeo = track(new THREE.ConeGeometry(0.055, 0.14, 5));

  const lilyPadAnchors: { x: number; z: number; hasFrog: boolean; phase: number }[] = [];
  const frogClusters: { grp: THREE.Group; phase: number; baseY: number }[] = [];
  const frogBodyMat = track(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.34, metalness: 0.06 }));
  const frogDarkMat = track(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.42 }));
  const animalEyeMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1, metalness: 0.3 }));
  const frogEyeRingMat = track(new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.25 }));

  const padZones = [-88, -62, -46, -18, 1.8, 26.8, 34.5, 44.5, 65.5, 84, 118];
  let frogSpawned = 0;
  padZones.forEach((pz, zIdx) => {
    const cx = getNepalRiverCenterX(pz);
    const side = zIdx % 2 === 0 ? -1 : 1;
    for (let p = 0; p < 3; p++) {
      const lx = cx + side * (1.75 + p * 0.42) + (p === 1 ? -side * 0.22 : 0);
      const lz = pz + (p - 1) * 0.68;
      const pad = new THREE.Mesh(lilyPadGeo, lilyPadMat);
      const sc = 0.8 + ((zIdx + p) % 3) * 0.22;
      pad.scale.setScalar(sc);
      pad.position.set(lx, 0.106, lz);
      pad.rotation.y = (zIdx * 1.1 + p * 2.1) % (Math.PI * 2);
      riverGroup.add(pad);

      if (p === 0 && zIdx % 2 === 0) {
        const flower = new THREE.Group();
        flower.position.set(lx, 0.12, lz);
        const pMat = zIdx % 4 === 0 ? lotusPinkMat : lotusWhiteMat;
        for (let pt = 0; pt < 6; pt++) {
          const ang = (pt / 6) * Math.PI * 2;
          const petal = new THREE.Mesh(lotusPetalGeo, pMat);
          petal.position.set(Math.cos(ang) * 0.06, 0.03, Math.sin(ang) * 0.06);
          petal.rotation.z = -Math.cos(ang) * 0.58;
          petal.rotation.x = Math.sin(ang) * 0.58;
          flower.add(petal);
        }
        const core = new THREE.Mesh(track(new THREE.SphereGeometry(0.045, 7, 7)), lotusCenterMat);
        core.position.y = 0.04;
        flower.add(core);
        riverGroup.add(flower);
      }

      const wantFrog = p === 1 && frogSpawned < 4 && (zIdx === 3 || zIdx === 4 || zIdx === 5 || zIdx === 6);
      if (wantFrog) {
        frogSpawned++;
        const frog = new THREE.Group();
        frog.position.set(lx, 0.118, lz);
        frog.rotation.y = -side * 1.2 + zIdx * 0.4;
        const fBody = new THREE.Mesh(track(new THREE.SphereGeometry(0.085, 10, 8)), frogBodyMat);
        fBody.scale.set(0.9, 0.65, 1.22);
        fBody.position.y = 0.048;
        frog.add(fBody);
        const fHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.062, 10, 8)), frogBodyMat);
        fHead.scale.set(1.0, 0.72, 0.95);
        fHead.position.set(0, 0.065, 0.095);
        frog.add(fHead);
        [-0.036, 0.036].forEach((ex) => {
          const eBulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.024, 7, 7)), frogEyeRingMat);
          eBulb.position.set(ex, 0.105, 0.11);
          frog.add(eBulb);
          const pupil = new THREE.Mesh(track(new THREE.SphereGeometry(0.012, 6, 6)), animalEyeMat);
          pupil.position.set(ex * 1.05, 0.11, 0.128);
          frog.add(pupil);
        });
        // Folded hind thighs & front legs
        [-0.075, 0.075].forEach((hx) => {
          const hLeg = new THREE.Mesh(track(new THREE.SphereGeometry(0.048, 7, 6)), frogDarkMat);
          hLeg.scale.set(0.75, 0.55, 1.35);
          hLeg.position.set(hx, 0.035, -0.04);
          frog.add(hLeg);
          const fLeg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.015, 0.08, 6)), frogDarkMat);
          fLeg.position.set(hx * 0.75, 0.032, 0.065);
          fLeg.rotation.z = hx > 0 ? -0.35 : 0.35;
          frog.add(fLeg);
        });
        riverGroup.add(frog);
        frogClusters.push({ grp: frog, phase: zIdx * 1.7, baseY: 0.118 });
      }
      lilyPadAnchors.push({ x: lx, z: lz, hasFrog: wantFrog, phase: zIdx * 0.9 + p });
    }
  });

  // --- 3D-3. Detailed Swimming Himalayan River Fish (Golden Mahseer, Rainbow Trout, Koi Carp!) ---
  const riverFishPts = [
    new THREE.Vector2(0.0, -0.24),
    new THREE.Vector2(0.032, -0.18),
    new THREE.Vector2(0.068, -0.07),
    new THREE.Vector2(0.086, 0.04),
    new THREE.Vector2(0.076, 0.14),
    new THREE.Vector2(0.042, 0.21),
    new THREE.Vector2(0.0, 0.25),
  ];
  const riverFishBodyGeo = track(new THREE.LatheGeometry(riverFishPts, 12));
  riverFishBodyGeo.rotateX(Math.PI / 2); // +Z forward swimming nose
  riverFishBodyGeo.scale(0.46, 0.95, 1.0); // Sleek laterally-flattened profile

  const fishTailShape = new THREE.Shape();
  fishTailShape.moveTo(0, 0);
  fishTailShape.lineTo(0.11, -0.13);
  fishTailShape.lineTo(0.04, -0.1);
  fishTailShape.lineTo(0, -0.15);
  fishTailShape.lineTo(-0.04, -0.1);
  fishTailShape.lineTo(-0.11, -0.13);
  fishTailShape.closePath();
  const riverFishTailGeo = track(new THREE.ShapeGeometry(fishTailShape));
  riverFishTailGeo.rotateY(Math.PI / 2);
  riverFishTailGeo.rotateX(Math.PI / 2); // Fork extends backward along -Z

  const riverDorsalGeo = track(new THREE.BoxGeometry(0.012, 0.085, 0.14));
  const riverPecGeo = track(new THREE.BoxGeometry(0.085, 0.008, 0.045));
  const riverFishEyeGeo = track(new THREE.SphereGeometry(0.014, 7, 7));

  const fishSpeciesMats = [
    // Golden Mahseer (Sahar — iconic amber-gold Himalayan river fish)
    {
      body: track(new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0x92400e, emissiveIntensity: 0.16, roughness: 0.2, metalness: 0.65 })),
      fin: track(new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.35, side: THREE.DoubleSide })),
    },
    // Himalayan Rainbow Trout (silver-cyan shimmer with rosy flank)
    {
      body: track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x0ea5e9, emissiveIntensity: 0.14, roughness: 0.18, metalness: 0.72 })),
      fin: track(new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.36, side: THREE.DoubleSide })),
    },
    // Bright Red-Gold Koi / Carp
    {
      body: track(new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xb91c1c, emissiveIntensity: 0.18, roughness: 0.22, metalness: 0.45 })),
      fin: track(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.35, side: THREE.DoubleSide })),
    },
  ];

  interface RiverFishEntry {
    root: THREE.Group;
    tailPivot: THREE.Group;
    baseZ: number;
    laneOff: number;
    speed: number;
    dir: number;
    phase: number;
    leaper: boolean;
    splashRing?: THREE.Mesh;
    scale: number;
  }
  const riverFishList: RiverFishEntry[] = [];
  const splashRippleGeo = track(new THREE.RingGeometry(0.14, 0.24, 16));
  splashRippleGeo.rotateX(-Math.PI / 2);
  const splashRippleMat = track(
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.72, depthWrite: false })
  );

  const fishCount = isSoftwareGl ? 14 : 20;
  for (let i = 0; i < fishCount; i++) {
    const sp = fishSpeciesMats[i % fishSpeciesMats.length];
    const fishGrp = new THREE.Group();
    const sc = 1.05 + (i % 4) * 0.22;
    fishGrp.scale.setScalar(sc);

    const body = new THREE.Mesh(riverFishBodyGeo, sp.body);
    fishGrp.add(body);

    const dorsal = new THREE.Mesh(riverDorsalGeo, sp.fin);
    dorsal.position.set(0, 0.088, -0.02);
    dorsal.rotation.x = -0.35;
    fishGrp.add(dorsal);

    [-0.048, 0.048].forEach((px) => {
      const pec = new THREE.Mesh(riverPecGeo, sp.fin);
      pec.position.set(px, -0.02, 0.05);
      pec.rotation.y = px > 0 ? -0.45 : 0.45;
      fishGrp.add(pec);
    });

    [-0.028, 0.028].forEach((ex) => {
      const eye = new THREE.Mesh(riverFishEyeGeo, animalEyeMat);
      eye.position.set(ex, 0.024, 0.165);
      fishGrp.add(eye);
    });

    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0, -0.2);
    const tailFin = new THREE.Mesh(riverFishTailGeo, sp.fin);
    tailPivot.add(tailFin);
    fishGrp.add(tailPivot);

    const baseZ = -105 + (i / fishCount) * 205;
    const leaper = i === 3 || i === 10 || i === 15;
    let splashRing: THREE.Mesh | undefined;
    if (leaper) {
      splashRing = new THREE.Mesh(splashRippleGeo, splashRippleMat);
      splashRing.position.set(getNepalRiverCenterX(baseZ), 0.108, baseZ);
      splashRing.visible = false;
      riverGroup.add(splashRing);
    }

    riverGroup.add(fishGrp);
    riverFishList.push({
      root: fishGrp,
      tailPivot,
      baseZ,
      laneOff: ((i * 1.37) % 3.6) - 1.8,
      speed: 0.72 + (i % 5) * 0.24,
      dir: i % 2 === 0 ? 1 : -1,
      phase: i * 1.13,
      leaper,
      splashRing,
      scale: sc,
    });
  }

  // --- 3D-4. Freshwater River Turtles ("Kachhuwa") — 3 swimming + 2 basking on flat bank rocks ---
  const turtleShellMat = track(new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.46, metalness: 0.08 }));
  const turtleRimMat = track(new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.58 }));
  const turtleSkinMat = track(new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.65 }));

  interface TurtleEntry {
    grp: THREE.Group;
    flippers: THREE.Mesh[];
    swimming: boolean;
    baseZ: number;
    laneOff: number;
    phase: number;
    dir: number;
  }
  const turtleList: TurtleEntry[] = [];
  const turtleSpecs = [
    { z: -6, lane: -1.4, swim: true, dir: 1 },
    { z: 27.5, lane: 1.35, swim: true, dir: -1 },
    { z: 46.5, lane: -0.95, swim: true, dir: 1 },
    { z: 6.2, lane: -3.25, swim: false, dir: 1 }, // Basking on sunlit rock near main bridge bank
    { z: 31.2, lane: 3.15, swim: false, dir: -1 }, // Basking on east bank sun-rock
  ];
  turtleSpecs.forEach((ts, idx) => {
    const tGrp = new THREE.Group();
    const shellDome = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.24, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55)),
      turtleShellMat
    );
    shellDome.scale.set(0.9, 0.58, 1.18);
    shellDome.position.y = 0.03;
    tGrp.add(shellDome);
    const shellRim = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.25, 0.04, 12)), turtleRimMat);
    shellRim.scale.set(0.92, 1, 1.18);
    shellRim.position.y = 0.03;
    tGrp.add(shellRim);
    const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.068, 8, 8)), turtleSkinMat);
    head.scale.set(0.9, 0.78, 1.25);
    head.position.set(0, 0.058, 0.31);
    tGrp.add(head);
    [-0.035, 0.035].forEach((ex) => {
      const eye = new THREE.Mesh(track(new THREE.SphereGeometry(0.013, 6, 6)), animalEyeMat);
      eye.position.set(ex, 0.075, 0.355);
      tGrp.add(eye);
    });
    const tTail = new THREE.Mesh(track(new THREE.ConeGeometry(0.025, 0.12, 6)), turtleSkinMat);
    tTail.rotation.x = -Math.PI / 2;
    tTail.position.set(0, 0.04, -0.32);
    tGrp.add(tTail);

    const flippers: THREE.Mesh[] = [];
    [
      [-0.2, 0.13],
      [0.2, 0.13],
      [-0.18, -0.15],
      [0.18, -0.15],
    ].forEach(([fx, fz]) => {
      const flip = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.026, 0.075)), turtleSkinMat);
      flip.position.set(fx, 0.032, fz);
      flip.rotation.y = fx > 0 ? -0.35 : 0.35;
      tGrp.add(flip);
      flippers.push(flip);
    });

    if (!ts.swim) {
      tGrp.position.set(getNepalRiverCenterX(ts.z) + ts.lane, 0.16, ts.z);
      tGrp.rotation.y = ts.lane < 0 ? 1.15 : -1.25;
      const sunRock = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.45, 0)), boulderMat);
      sunRock.scale.set(1.25, 0.38, 1.0);
      sunRock.position.set(getNepalRiverCenterX(ts.z) + ts.lane, 0.06, ts.z);
      riverGroup.add(sunRock);
    }
    riverGroup.add(tGrp);
    turtleList.push({
      grp: tGrp,
      flippers,
      swimming: ts.swim,
      baseZ: ts.z,
      laneOff: ts.lane,
      phase: idx * 1.9,
      dir: ts.dir,
    });
  });

  // --- 3D-5. Detailed Himalayan Mallard Ducks swimming in pairs with trailing V-wake ripples ---
  const duckDrakeHeadMat = track(new THREE.MeshStandardMaterial({ color: 0x047857, roughness: 0.25, metalness: 0.35 }));
  const duckDrakeBodyMat = track(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.65 }));
  const duckHenBodyMat = track(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.72 }));
  const duckWingMat = track(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.58 }));
  const duckBillMat = track(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 }));
  const duckCollarMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 }));
  const wakeMat = track(new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.42, depthWrite: false }));

  interface DuckEntry {
    grp: THREE.Group;
    baseZ: number;
    laneOff: number;
    speed: number;
    dir: number;
    phase: number;
  }
  const duckList: DuckEntry[] = [];
  const duckPairs = [
    { z: -22, lane: -0.9, dir: 1, isDrake: true },
    { z: -20.8, lane: -0.15, dir: 1, isDrake: false },
    { z: 29.2, lane: 0.7, dir: -1, isDrake: true },
    { z: 30.6, lane: 1.45, dir: -1, isDrake: false },
    { z: 68, lane: -0.6, dir: 1, isDrake: true },
    { z: 69.3, lane: 0.2, dir: 1, isDrake: false },
  ];
  duckPairs.forEach((dp, idx) => {
    const dGrp = new THREE.Group();
    const bMat = dp.isDrake ? duckDrakeBodyMat : duckHenBodyMat;
    const hMat = dp.isDrake ? duckDrakeHeadMat : duckHenBodyMat;

    const body = new THREE.Mesh(track(new THREE.SphereGeometry(0.19, 10, 8)), bMat);
    body.scale.set(0.85, 0.68, 1.38);
    body.position.y = 0.08;
    dGrp.add(body);
    const tailUp = new THREE.Mesh(track(new THREE.ConeGeometry(0.08, 0.16, 6)), duckWingMat);
    tailUp.rotation.x = -1.15;
    tailUp.position.set(0, 0.14, -0.25);
    dGrp.add(tailUp);
    [-0.145, 0.145].forEach((wx) => {
      const wing = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 8, 6)), duckWingMat);
      wing.scale.set(0.38, 0.52, 1.35);
      wing.position.set(wx, 0.11, -0.02);
      dGrp.add(wing);
    });
    const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.072, 0.19, 8)), hMat);
    neck.position.set(0, 0.21, 0.16);
    neck.rotation.x = 0.18;
    dGrp.add(neck);
    if (dp.isDrake) {
      const collar = new THREE.Mesh(track(new THREE.TorusGeometry(0.062, 0.014, 6, 12)), duckCollarMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, 0.16, 0.15);
      dGrp.add(collar);
    }
    const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.078, 9, 8)), hMat);
    head.position.set(0, 0.31, 0.19);
    dGrp.add(head);
    const bill = new THREE.Mesh(track(new THREE.BoxGeometry(0.062, 0.024, 0.11)), duckBillMat);
    bill.position.set(0, 0.295, 0.285);
    dGrp.add(bill);
    [-0.056, 0.056].forEach((ex) => {
      const eye = new THREE.Mesh(track(new THREE.SphereGeometry(0.012, 6, 6)), animalEyeMat);
      eye.position.set(ex, 0.325, 0.22);
      dGrp.add(eye);
    });
    // Subtle V-shaped water wake ripple behind swimming duck
    [-0.24, 0.24].forEach((wx) => {
      const wake = new THREE.Mesh(track(new THREE.BoxGeometry(0.032, 0.008, 0.56)), wakeMat);
      wake.position.set(wx, 0.008, -0.34);
      wake.rotation.y = wx > 0 ? 0.42 : -0.42;
      dGrp.add(wake);
    });

    riverGroup.add(dGrp);
    duckList.push({
      grp: dGrp,
      baseZ: dp.z,
      laneOff: dp.lane,
      speed: 0.42 + (idx % 3) * 0.08,
      dir: dp.dir,
      phase: idx * 1.5,
    });
  });

  // --- 3D-6. Graceful White Wading Egrets / Herons standing in shallow shore edges ---
  const egretWhiteMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 }));
  const egretLegMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 }));
  const egretNeckGroups: { neckPivot: THREE.Group; phase: number }[] = [];
  [
    { z: 3.4, side: 1 },
    { z: 35.8, side: -1 },
  ].forEach((es, idx) => {
    const eg = new THREE.Group();
    const ex = getNepalRiverCenterX(es.z) + es.side * (riverHalfW - 0.35);
    eg.position.set(ex, 0.05, es.z);
    eg.rotation.y = es.side > 0 ? -Math.PI * 0.65 : Math.PI * 0.58;
    [-0.075, 0.075].forEach((lx) => {
      const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.012, 0.58, 6)), egretLegMat);
      leg.position.set(lx, 0.29, 0);
      eg.add(leg);
    });
    const torso = new THREE.Mesh(track(new THREE.SphereGeometry(0.18, 10, 8)), egretWhiteMat);
    torso.scale.set(0.82, 0.75, 1.48);
    torso.position.set(0, 0.62, 0);
    torso.rotation.x = -0.22;
    eg.add(torso);
    const neckPivot = new THREE.Group();
    neckPivot.position.set(0, 0.68, 0.19);
    const neckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0.22, -0.04),
      new THREE.Vector3(0, 0.44, 0.12),
    ]);
    neckPivot.add(new THREE.Mesh(track(new THREE.TubeGeometry(neckCurve, 10, 0.042, 7, false)), egretWhiteMat));
    const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.068, 8, 8)), egretWhiteMat);
    head.position.set(0, 0.47, 0.14);
    neckPivot.add(head);
    const beak = new THREE.Mesh(track(new THREE.ConeGeometry(0.025, 0.22, 6)), duckBillMat);
    beak.rotation.x = Math.PI / 2 + 0.12;
    beak.position.set(0, 0.455, 0.28);
    neckPivot.add(beak);
    eg.add(neckPivot);
    riverGroup.add(eg);
    egretNeckGroups.push({ neckPivot, phase: idx * 2.1 });
  });

  group.add(riverGroup);

  // =========================================================================
  // 4. AUTHENTIC 3D NEPALI PAGODA MANDIR COMPLEX (cx = 28.6, cz = 22.8)
  // Facing North (-Z) toward main street & overlooking the Khola Ghat!
  // =========================================================================
  const mandirRoot = new THREE.Group();
  mandirRoot.position.set(28.6, 0, 22.8);
  mandirRoot.rotation.y = Math.PI; // +Z local is facing North (-Z world) toward main street!

  // 4A. Flagstone Temple Plaza ("Prangan") deeply seated into valley ground
  const courtyard = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.34, 9.6), stoneGreyMat);
  courtyard.position.set(0, -0.1, 0);
  courtyard.receiveShadow = true;
  mandirRoot.add(courtyard);

  // Sidewalk connecting path from main road sidewalk (z = 17.2) to Mandir steps
  const entryPath = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.28, 1.8), stoneDarkMat);
  entryPath.position.set(0, -0.09, 5.1);
  entryPath.receiveShadow = true;
  mandirRoot.add(entryPath);

  // Courtyard Decorative Stone Edge Curbs + North Entrance Pravesh Dwar Gateway Archway
  [-4.2, 4.2].forEach((cx) => {
    const sideCurb = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 9.4), redBrickMat);
    sideCurb.position.set(cx, 0.14, 0);
    sideCurb.receiveShadow = true;
    mandirRoot.add(sideCurb);
    const stoneCap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 9.48), stoneGreyMat);
    stoneCap.position.set(cx, 0.27, 0);
    mandirRoot.add(stoneCap);
  });

  // Grand Pravesh Dwar Entrance Gate at North Courtyard Threshold (wide 2.4m clear passage)
  const dwarGate = new THREE.Group();
  dwarGate.position.set(0, 0.07, 4.58);
  [-1.28, 1.28].forEach((gx) => {
    const gBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.46), stoneDarkMat);
    gBase.position.set(gx, 0.17, 0);
    dwarGate.add(gBase);
    const gPillar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.35, 0.32), redBrickMat);
    gPillar.position.set(gx, 1.5, 0);
    gPillar.castShadow = true;
    dwarGate.add(gPillar);
    const gCap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.42), newariWoodMat);
    gCap.position.set(gx, 2.72, 0);
    dwarGate.add(gCap);
    const gFinial = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.32, 8), goldMat);
    gFinial.position.set(gx, 2.94, 0);
    dwarGate.add(gFinial);
  });
  const dwarBeam = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.26, 0.38), newariWoodMat);
  dwarBeam.position.set(0, 2.74, 0);
  dwarGate.add(dwarBeam);
  const dwarRoof = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.16, 0.85), pagodaRoofMat);
  dwarRoof.position.set(0, 2.96, 0);
  dwarGate.add(dwarRoof);
  const dwarTorana = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.68, 0.1, 14, 1, false, 0, Math.PI),
    goldMat
  );
  dwarTorana.rotation.x = Math.PI / 2;
  dwarTorana.rotation.z = Math.PI;
  dwarTorana.position.set(0, 2.68, 0.18);
  dwarGate.add(dwarTorana);
  mandirRoot.add(dwarGate);

  // 4B. 3-Step Carved Plinth ("Pedi") + Stone Border Molding + Entrance Stairs & Cheek Railings
  const pedi1 = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.18, 4.8), redBrickMat);
  pedi1.position.y = 0.13;
  pedi1.receiveShadow = true;
  mandirRoot.add(pedi1);
  const pedi1Trim = new THREE.Mesh(new THREE.BoxGeometry(4.92, 0.05, 4.92), stoneGreyMat);
  pedi1Trim.position.y = 0.22;
  mandirRoot.add(pedi1Trim);

  const pedi2 = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.18, 4.1), stoneDarkMat);
  pedi2.position.y = 0.31;
  pedi2.receiveShadow = true;
  mandirRoot.add(pedi2);

  const pedi3 = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.18, 3.5), redBrickMat);
  pedi3.position.y = 0.49;
  pedi3.receiveShadow = true;
  mandirRoot.add(pedi3);

  // Grand Stone Staircase on front (+Z local -> North world) with stepped cheek balustrades
  [0, 1, 2].forEach((s) => {
    const stair = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.16, 0.44), stoneGreyMat);
    stair.position.set(0, 0.12 + s * 0.16, 2.55 - s * 0.38);
    stair.receiveShadow = true;
    mandirRoot.add(stair);
  });
  [-1.08, 1.08].forEach((sx) => {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.38, 1.15), stoneDarkMat);
    cheek.position.set(sx, 0.26, 2.22);
    cheek.rotation.x = 0.36;
    mandirRoot.add(cheek);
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
  mandirRoot.add(backWall);

  [-1, 1].forEach((side) => {
    const sideWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, sanctumH, sanctumW - 0.2),
      redBrickMat
    );
    sideWall.position.set(side * (sanctumW / 2 - 0.12), pillarBaseY + sanctumH / 2, -0.1);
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

  const mandalLight = new THREE.PointLight(0xfbbf24, 0, 12, 1.6);
  mandalLight.userData.pooledExterior = true;
  mandalLight.visible = false;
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

  // Carved Aankhijhyal Lattice Windows on Garbhagriha East, West & South Brick Walls + Sacred Offering Thali
  const addAankhiWindow = (wx: number, wy: number, wz: number, rotY: number, scale = 1.0) => {
    const wg = new THREE.Group();
    wg.position.set(wx, wy, wz);
    wg.rotation.y = rotY;
    wg.scale.setScalar(scale);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.72, 0.08), newariWoodMat);
    wg.add(frame);
    const inner = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.52, 0.095),
      track(new THREE.MeshStandardMaterial({ color: 0x1c1008, roughness: 0.9 }))
    );
    wg.add(inner);
    [-0.14, 0, 0.14].forEach((bx) => {
      const v = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.54, 0.11), newariWoodMat);
      v.position.x = bx;
      wg.add(v);
    });
    [-0.12, 0.12].forEach((by) => {
      const h = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.035, 0.11), newariWoodMat);
      h.position.y = by;
      wg.add(h);
    });
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.045, 7, 7), goldMat);
    boss.position.z = 0.06;
    wg.add(boss);
    mandirRoot.add(wg);
  };

  addAankhiWindow(0, pillarBaseY + 1.08, -sanctumW / 2 - 0.01, Math.PI, 1.05);
  addAankhiWindow(-sanctumW / 2 - 0.01, pillarBaseY + 1.08, -0.1, -Math.PI / 2, 1.05);
  addAankhiWindow(sanctumW / 2 + 0.01, pillarBaseY + 1.08, -0.1, Math.PI / 2, 1.05);

  // Brass Prasad Thali & Havan Dhup Burner in front of Shivling
  const prasadThali = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.04, 14), goldMat);
  prasadThali.position.set(-0.34, pillarBaseY + 0.02, 0.42);
  mandirRoot.add(prasadThali);
  const laddoo = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), marigoldMat);
  laddoo.position.set(-0.34, pillarBaseY + 0.06, 0.42);
  mandirRoot.add(laddoo);
  const dhupKund = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.12, 8), copperTrimMat);
  dhupKund.position.set(0.36, pillarBaseY + 0.06, 0.45);
  mandirRoot.add(dhupKund);

  // 4E. Two-Tier Sweeping Nepali Pagoda Roofs + Hip Rafters + Corner Wind Bells + Golden Lotus Gajur Spire!
  // Tier 1 Roof
  const roof1 = new THREE.Mesh(new THREE.ConeGeometry(3.45, 1.25, 4), pagodaRoofMat);
  roof1.rotation.y = Math.PI / 4;
  roof1.position.y = pillarBaseY + sanctumH + 0.58;
  mandirRoot.add(roof1);

  const roof1Trim = new THREE.Mesh(new THREE.BoxGeometry(4.92, 0.1, 4.92), copperTrimMat);
  roof1Trim.position.y = pillarBaseY + sanctumH - 0.02;
  mandirRoot.add(roof1Trim);

  // Diagonal Brass/Copper Hip Ribs + Hanging Corner Wind Bells on Tier 1 Roof
  [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].forEach(([sx, sz]) => {
    const windBell = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.19, 8), goldMat);
    windBell.position.set(sx * 2.38, pillarBaseY + sanctumH - 0.16, sz * 2.38);
    mandirRoot.add(windBell);

    const hipRib = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 3.62), copperTrimMat);
    hipRib.position.set(sx * 1.22, pillarBaseY + sanctumH + 0.62, sz * 1.22);
    hipRib.rotation.order = 'YXZ';
    hipRib.rotation.y = Math.atan2(sx, sz);
    hipRib.rotation.x = 0.34;
    mandirRoot.add(hipRib);
  });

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

  // Tier 2 Upper Pavilion + Carved Aankhijhyal Lattice Windows on all 4 Sides
  const tier2Box = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.15, 2.15), redBrickMat);
  tier2Box.position.y = pillarBaseY + sanctumH + 1.38;
  mandirRoot.add(tier2Box);

  const tier2WinY = pillarBaseY + sanctumH + 1.38;
  addAankhiWindow(0, tier2WinY, 1.09, 0, 0.85);
  addAankhiWindow(0, tier2WinY, -1.09, Math.PI, 0.85);
  addAankhiWindow(-1.09, tier2WinY, 0, -Math.PI / 2, 0.85);
  addAankhiWindow(1.09, tier2WinY, 0, Math.PI / 2, 0.85);

  const roof2 = new THREE.Mesh(new THREE.ConeGeometry(2.38, 1.1, 4), pagodaRoofMat);
  roof2.rotation.y = Math.PI / 4;
  roof2.position.y = pillarBaseY + sanctumH + 2.38;
  mandirRoot.add(roof2);

  const roof2Trim = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.09, 3.4), copperTrimMat);
  roof2Trim.position.y = pillarBaseY + sanctumH + 1.84;
  mandirRoot.add(roof2Trim);

  [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].forEach(([sx, sz]) => {
    const bell2 = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.15, 8), goldMat);
    bell2.position.set(sx * 1.64, pillarBaseY + sanctumH + 1.72, sz * 1.64);
    mandirRoot.add(bell2);
  });

  // Gleaming Golden Lotus Petal Collar + Stepped Gajur Kalash Spire
  const lotusPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.28, 0.16, 12), copperTrimMat);
  lotusPedestal.position.y = pillarBaseY + sanctumH + 2.86;
  mandirRoot.add(lotusPedestal);
  const gajurBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 0.26, 12), goldMat);
  gajurBase.position.y = pillarBaseY + sanctumH + 3.04;
  mandirRoot.add(gajurBase);
  const gajurKalash = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 12), goldMat);
  gajurKalash.position.y = pillarBaseY + sanctumH + 3.28;
  mandirRoot.add(gajurKalash);
  const chhatraDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 14), goldMat);
  chhatraDisc.position.y = pillarBaseY + sanctumH + 3.52;
  mandirRoot.add(chhatraDisc);
  const gajurSpire = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.78, 10), goldMat);
  gajurSpire.position.y = pillarBaseY + sanctumH + 3.84;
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
  chautara.add(chBase);
  const pTrunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.28, 2.1, 8),
    track(new THREE.MeshStandardMaterial({ color: 0x6b3e26, roughness: 0.9 }))
  );
  pTrunk.position.y = 1.4;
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
    chautara.add(cMesh);
  });
  mandirRoot.add(chautara);

  const mandirZoneGroup = new THREE.Group();
  // Prayer Flags connecting courtyard corners
  addPrayerFlagLine(
    new THREE.Vector3(25.65, 2.4, 19.95),
    new THREE.Vector3(31.55, 2.4, 19.95),
    0.26,
    13,
    mandirZoneGroup
  );
  addPrayerFlagLine(
    new THREE.Vector3(25.65, 2.4, 25.75),
    new THREE.Vector3(31.55, 2.4, 25.75),
    0.26,
    13,
    mandirZoneGroup
  );

  // Mandir Obstacle Boxes (Keep North entry stair approach at x: 27.6..29.6, z: 18.2..20.1 walkable!)
  obstacles.push(
    { minX: 26.15, maxX: 31.05, minZ: 20.35, maxZ: 25.25 }, // Main plinth & sanctum
    { minX: 25.15, maxX: 26.25, minZ: 19.45, maxZ: 20.45 }, // East/West courtyard Tulsi
    { minX: 30.95, maxX: 32.05, minZ: 19.45, maxZ: 20.45 }, // Courtyard Trishul
    { minX: 24.7, maxX: 26.6, minZ: 24.8, maxZ: 26.7 },     // Peepal Chautara
    { minX: 27.08, maxX: 27.56, minZ: 17.98, maxZ: 18.46 }, // Pravesh Dwar East Pillar
    { minX: 29.64, maxX: 30.12, minZ: 17.98, maxZ: 18.46 }, // Pravesh Dwar West Pillar
    { minX: 24.26, maxX: 24.54, minZ: 18.06, maxZ: 27.54 }, // Courtyard East Curb
    { minX: 32.66, maxX: 32.94, minZ: 18.06, maxZ: 27.54 }, // Courtyard West Curb
    { minX: 26.96, maxX: 27.54, minZ: 19.7, maxZ: 20.4 },   // Singha Lion East
    { minX: 29.66, maxX: 30.24, minZ: 19.7, maxZ: 20.4 },   // Singha Lion West
    { minX: 26.25, maxX: 27.15, minZ: 19.65, maxZ: 20.65 }  // Sacred Nandi Plinth
  );
  aircraftBuildings.push({ minX: 26.0, maxX: 31.2, minZ: 20.2, maxZ: 25.4, maxY: 8.8 }); // Pashupati Mandir

  mandirZoneGroup.add(mandirRoot);
  group.add(mandirZoneGroup);

  // =========================================================================
  // 5. EXPANDED EAST BANK HIMALAYAN VIEWPOINT PARK & SOUTH MEADOW TRAIL
  // =========================================================================
  const eastParkGroup = new THREE.Group();
  const southParkGroup = new THREE.Group();
  const westPlazaGroup = new THREE.Group();
  const pathStoneMat = track(new THREE.MeshStandardMaterial({ color: 0x7b6d60, roughness: 0.86 }));

  // Stone trail extending east from Jholunge Suspension Bridge to Viewpoint Gazebo
  const eastBridgePath = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.04, 2.2), pathStoneMat);
  eastBridgePath.position.set(53.8, 0.02, 22.5);
  eastBridgePath.receiveShadow = true;
  eastParkGroup.add(eastBridgePath);

  // East Bank Viewpoint Belvedere Gazebo (x: 60.5, z: 22.5)
  const gazebo = new THREE.Group();
  gazebo.position.set(60.5, 0, 22.5);
  const gDeck = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.7, 0.48, 8), stoneGreyMat);
  gDeck.position.y = 0.0;
  gDeck.receiveShadow = true;
  gazebo.add(gDeck);
  for (let gi = 0; gi < 6; gi++) {
    const ang = (gi / 6) * Math.PI * 2;
    const gx = Math.cos(ang) * 2.75;
    const gz = Math.sin(ang) * 2.75;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.8, 8), newariWoodMat);
    col.position.set(gx, 1.5, gz);
    col.castShadow = true;
    gazebo.add(col);
    obstacles.push({
      minX: 60.5 + gx - 0.22,
      maxX: 60.5 + gx + 0.22,
      minZ: 22.5 + gz - 0.22,
      maxZ: 22.5 + gz + 0.22,
    });
  }
  const gRoof = new THREE.Mesh(new THREE.ConeGeometry(3.75, 1.45, 6), pagodaRoofMat);
  gRoof.position.y = 3.55;
  gRoof.castShadow = true;
  gazebo.add(gRoof);
  const gGajur = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.68, 8), goldMat);
  gGajur.position.y = 4.55;
  gazebo.add(gGajur);
  eastParkGroup.add(gazebo);
  aircraftBuildings.push({ minX: 57.1, maxX: 63.9, minZ: 19.1, maxZ: 25.9, maxY: 5.0 }); // East Viewpoint Gazebo

  // East Bank Peepal Chautara Resting Terrace (x: 56.5, z: 6.0)
  const eastChautara = new THREE.Group();
  eastChautara.position.set(56.5, 0, 6.0);
  const ecBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.68, 3.2), redBrickMat);
  ecBase.position.y = 0.1;
  ecBase.receiveShadow = true;
  eastChautara.add(ecBase);
  const ecTrunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.34, 2.3, 8),
    track(new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 }))
  );
  ecTrunk.position.y = 1.48;
  eastChautara.add(ecTrunk);
  const ecCrownMat = track(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.76 }));
  [
    [0, 3.1, 0, 1.55],
    [-0.9, 2.7, 0.35, 0.95],
    [0.95, 2.75, -0.3, 1.0],
  ].forEach(([cx, cy, cz, r]) => {
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), ecCrownMat);
    crown.position.set(cx, cy, cz);
    eastChautara.add(crown);
  });
  eastParkGroup.add(eastChautara);
  obstacles.push({ minX: 54.8, maxX: 58.2, minZ: 4.3, maxZ: 7.7 });

  // South Meadow Stroll Path & Scenic Park Benches (z: 29..38, west of river)
  const southPath = new THREE.Mesh(new THREE.BoxGeometry(58.0, 0.036, 2.1), pathStoneMat);
  southPath.position.set(-4.0, 0.018, 32.5);
  southPath.receiveShadow = true;
  southParkGroup.add(southPath);

  [-22, 0, 20].forEach((bx) => {
    const pBench = new THREE.Group();
    pBench.position.set(bx, 0, 34.4);
    const bTop = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.1, 0.58), newariWoodMat);
    bTop.position.y = 0.45;
    pBench.add(bTop);
    const bBack = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.42, 0.08), newariWoodMat);
    bBack.position.set(0, 0.72, 0.24);
    pBench.add(bBack);
    [-0.75, 0.75].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.45, 0.5), stoneDarkMat);
      leg.position.set(lx, 0.225, 0);
      pBench.add(leg);
    });
    southParkGroup.add(pBench);
    obstacles.push({ minX: bx - 1.05, maxX: bx + 1.05, minZ: 34.0, maxZ: 34.85 });
  });

  // Neighborhood Weekly Festival Courtyard Stage & Food Stall (x: 10.0, z: 31.4..34.1)
  const festGroup = new THREE.Group();
  festGroup.position.set(10.0, 0, 31.4);
  const stageDeck = new THREE.Mesh(
    track(new THREE.BoxGeometry(4.2, 0.08, 3.0)),
    track(new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 }))
  );
  stageDeck.position.y = 0.04;
  stageDeck.receiveShadow = true;
  festGroup.add(stageDeck);

  const festCrimsonMat = track(
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.75 })
  );
  const danceMat = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.4, 0.02, 2.2)),
    festCrimsonMat
  );
  danceMat.position.y = 0.085;
  danceMat.receiveShadow = true;
  festGroup.add(danceMat);

  const poleCoords: [number, number][] = [
    [-1.95, -1.35],
    [1.95, -1.35],
    [-1.95, 1.35],
    [1.95, 1.35],
  ];
  const poleGeo = track(new THREE.CylinderGeometry(0.06, 0.075, 2.7, 7));
  const lanternGeo = track(new THREE.SphereGeometry(0.14, 8, 8));
  const diyoBaseGeo = track(new THREE.CylinderGeometry(0.11, 0.07, 0.05, 8));
  const diyoFlameGeo = track(new THREE.ConeGeometry(0.045, 0.11, 6));
  const diyoBrassMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.55, roughness: 0.35 })
  );
  const diyoFlameMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.9,
      roughness: 0.3,
    })
  );

  poleCoords.forEach(([px, pz]) => {
    const pole = new THREE.Mesh(poleGeo, newariWoodMat);
    pole.position.set(px, 1.35, pz);
    pole.castShadow = true;
    festGroup.add(pole);

    const lantern = new THREE.Mesh(lanternGeo, marigoldMat);
    lantern.position.set(px, 2.55, pz);
    festGroup.add(lantern);

    // Glowing corner Diyo lamp on stage deck
    const diyoX = px * 0.86;
    const diyoZ = pz * 0.86;
    const diyoBase = new THREE.Mesh(diyoBaseGeo, diyoBrassMat);
    diyoBase.position.set(diyoX, 0.105, diyoZ);
    festGroup.add(diyoBase);
    const flame = new THREE.Mesh(diyoFlameGeo, diyoFlameMat);
    flame.position.set(diyoX, 0.18, diyoZ);
    festGroup.add(flame);
  });

  // Overhead festival beams, "NEPALI MELA" wooden sign & marigold toran swags
  const frontBeam = new THREE.Mesh(
    track(new THREE.BoxGeometry(4.1, 0.08, 0.08)),
    newariWoodMat
  );
  frontBeam.position.set(0, 2.65, -1.35);
  festGroup.add(frontBeam);

  const backBeam = new THREE.Mesh(
    track(new THREE.BoxGeometry(4.1, 0.08, 0.08)),
    newariWoodMat
  );
  backBeam.position.set(0, 2.65, 1.35);
  festGroup.add(backBeam);

  // NEPALI MELA carved wooden signboard
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 512;
  signCanvas.height = 128;
  const sctx = signCanvas.getContext('2d');
  if (sctx) {
    sctx.fillStyle = '#5c260a';
    sctx.fillRect(0, 0, 512, 128);
    sctx.strokeStyle = '#f59e0b';
    sctx.lineWidth = 8;
    sctx.strokeRect(8, 8, 496, 112);
    sctx.fillStyle = '#fde68a';
    sctx.font = 'bold 52px Georgia, serif';
    sctx.textAlign = 'center';
    sctx.textBaseline = 'middle';
    sctx.fillText('NEPALI MELA', 256, 52);
    sctx.fillStyle = '#fca5a5';
    sctx.font = 'bold 22px sans-serif';
    sctx.fillText('FOLK DANCE & STREET STALLS', 256, 94);
  }
  const melaSignTex = track(new THREE.CanvasTexture(signCanvas));
  melaSignTex.colorSpace = THREE.SRGBColorSpace;
  const melaSignMat = track(
    new THREE.MeshStandardMaterial({ map: melaSignTex, roughness: 0.65 })
  );
  const melaSignBoard = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.35, 0.56, 0.09)),
    melaSignMat
  );
  melaSignBoard.position.set(0, 2.98, -1.35);
  melaSignBoard.castShadow = true;
  festGroup.add(melaSignBoard);

  // Marigold Toran Garlands & Bunting Flags
  const marigoldBeadGeo = track(new THREE.SphereGeometry(0.075, 7, 7));
  const marigoldAltMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 })
  );
  const pennantColors = [0xf59e0b, 0xef4444, 0x10b981, 0xec4899, 0x38bdf8];
  const flagGeo = track(new THREE.ConeGeometry(0.11, 0.22, 3));

  [-1.35, 1.35].forEach((beamZ) => {
    for (let mi = 0; mi < 15; mi++) {
      const t = mi / 14;
      const mx = -1.75 + t * 3.5;
      const sag = Math.sin(t * Math.PI) * 0.26;
      const bead = new THREE.Mesh(
        marigoldBeadGeo,
        mi % 2 === 0 ? marigoldMat : marigoldAltMat
      );
      bead.position.set(mx, 2.58 - sag, beamZ);
      festGroup.add(bead);
    }
  });

  for (let pi = 0; pi < 9; pi++) {
    const flag = new THREE.Mesh(
      flagGeo,
      track(
        new THREE.MeshStandardMaterial({
          color: pennantColors[pi % pennantColors.length],
          roughness: 0.6,
        })
      )
    );
    flag.position.set(-1.6 + pi * 0.4, 2.46, -1.35);
    flag.rotation.x = Math.PI;
    festGroup.add(flag);
  }

  // 3D Nepali Madal Drum on Wooden Stand at stage corner
  const madalGroup = new THREE.Group();
  madalGroup.position.set(-1.35, 0.09, -0.82);
  const madalStandLegGeo = track(new THREE.BoxGeometry(0.05, 0.36, 0.05));
  [-0.12, 0.12].forEach((lx) => {
    const leg = new THREE.Mesh(madalStandLegGeo, newariWoodMat);
    leg.position.set(lx, 0.18, 0);
    leg.rotation.z = lx < 0 ? -0.25 : 0.25;
    madalGroup.add(leg);
  });
  const madalBody = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.14, 0.12, 0.46, 10)),
    track(new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.65 }))
  );
  madalBody.position.set(0, 0.38, 0);
  madalBody.rotation.z = Math.PI / 2 - 0.14;
  madalGroup.add(madalBody);
  const madalHeadGeo = track(new THREE.CylinderGeometry(0.142, 0.142, 0.03, 10));
  const madalHeadMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.75 })
  );
  const headL = new THREE.Mesh(madalHeadGeo, madalHeadMat);
  headL.position.set(-0.22, 0.41, 0);
  headL.rotation.z = Math.PI / 2 - 0.14;
  madalGroup.add(headL);
  const headR = new THREE.Mesh(madalHeadGeo, madalHeadMat);
  headR.position.set(0.22, 0.35, 0);
  headR.rotation.z = Math.PI / 2 - 0.14;
  madalGroup.add(headR);
  festGroup.add(madalGroup);

  // Adjacent Momo, Sel Roti & Chiya Food Stall Counter
  const foodStall = new THREE.Group();
  foodStall.position.set(0, 0, 2.7);
  const counterBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.0, 1.0, 0.95)),
    redBrickMat
  );
  counterBase.position.y = 0.5;
  counterBase.castShadow = true;
  foodStall.add(counterBase);
  const counterTop = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.15, 0.08, 1.08)),
    newariWoodMat
  );
  counterTop.position.y = 1.02;
  foodStall.add(counterTop);
  const stallRoof = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.4, 0.12, 1.7)),
    marigoldMat
  );
  stallRoof.position.set(0, 2.25, 0.05);
  stallRoof.rotation.x = -0.14;
  foodStall.add(stallRoof);
  const sPostGeo = track(new THREE.CylinderGeometry(0.05, 0.05, 2.25, 6));
  [-1.4, 1.4].forEach((sx) => {
    const sPost = new THREE.Mesh(sPostGeo, newariWoodMat);
    sPost.position.set(sx, 1.12, 0.42);
    foodStall.add(sPost);
  });

  // Multi-tier Bamboo Momo Steamer Stack
  const steamerMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.72 })
  );
  const steamerSteelMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.6, roughness: 0.35 })
  );
  const momoBasePot = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.22, 0.22, 0.18, 10)),
    steamerSteelMat
  );
  momoBasePot.position.set(-0.82, 1.15, 0);
  foodStall.add(momoBasePot);
  const momoBambooTier = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.23, 0.23, 0.16, 10)),
    steamerMat
  );
  momoBambooTier.position.set(-0.82, 1.31, 0);
  foodStall.add(momoBambooTier);
  const momoLid = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.23, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2)),
    steamerMat
  );
  momoLid.position.set(-0.82, 1.39, 0);
  foodStall.add(momoLid);

  // Brass Masala Chiya Tea Kettle
  const chiyaKettle = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.14, 0.18, 0.26, 10)),
    diyoBrassMat
  );
  chiyaKettle.position.set(-0.08, 1.19, 0.05);
  foodStall.add(chiyaKettle);
  const kettleSpout = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.025, 0.04, 0.18, 6)),
    diyoBrassMat
  );
  kettleSpout.position.set(0.08, 1.24, 0.05);
  kettleSpout.rotation.z = -0.65;
  foodStall.add(kettleSpout);

  // Golden Sel Roti Ring Bread Tray & Stacked Rings
  const selRotiTray = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.32, 0.26, 0.05, 12)),
    track(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 }))
  );
  selRotiTray.position.set(0.75, 1.08, 0);
  foodStall.add(selRotiTray);
  const selRingGeo = track(new THREE.TorusGeometry(0.12, 0.032, 6, 12));
  const selRingMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.55 })
  );
  for (let ri = 0; ri < 3; ri++) {
    const ring = new THREE.Mesh(selRingGeo, selRingMat);
    ring.position.set(0.72 + (ri % 2) * 0.05, 1.13 + ri * 0.05, (ri - 1) * 0.02);
    ring.rotation.x = Math.PI / 2;
    foodStall.add(ring);
  }

  festGroup.add(foodStall);
  southParkGroup.add(festGroup);
  obstacles.push({ minX: 8.4, maxX: 11.6, minZ: 33.45, maxZ: 34.75 });
  aircraftBuildings.push({ minX: 8.3, maxX: 11.7, minZ: 33.3, maxZ: 34.9, maxY: 2.5 });

  // West Village Roadside Plaza & Tea Stall Pavilion (x: -48, z: 5.5)
  const westPlaza = new THREE.Group();
  westPlaza.position.set(-48.5, 0, 5.5);
  const wpPad = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.06, 5.2), pathStoneMat);
  wpPad.position.y = 0.03;
  wpPad.receiveShadow = true;
  westPlaza.add(wpPad);
  const stallBody = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.1, 2.4), redBrickMat);
  stallBody.position.set(0, 1.08, -0.6);
  stallBody.castShadow = true;
  westPlaza.add(stallBody);
  const stallAwning = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.14, 3.2), marigoldMat);
  stallAwning.position.set(0, 2.25, -0.35);
  stallAwning.rotation.x = 0.14;
  westPlaza.add(stallAwning);
  westPlazaGroup.add(westPlaza);
  obstacles.push({ minX: -50.4, maxX: -46.6, minZ: 3.6, maxZ: 6.4 });
  aircraftBuildings.push({ minX: -50.6, maxX: -46.4, minZ: 3.4, maxZ: 6.6, maxY: 2.6 });

  group.add(eastParkGroup, southParkGroup, westPlazaGroup);

  // =========================================================================
  // 6. TRIBHUVAN INT'L AIRPORT, ATC TOWER, RUNWAY & FLYABLE HIMALAYAN JET
  // =========================================================================
  const airport = createAirportComplex(obstacles, isSoftwareGl);
  group.add(airport.group);

  // =========================================================================
  // 7. WINDING HIGHWAYS ("GUMAURO BATO"), ROUNDABOUTS, PHEWA LAKE & 4 CITIES
  // =========================================================================
  const cityWorld = createCityWorld(obstacles, isSoftwareGl);
  group.add(cityWorld.group);

  const viewZones: NepalViewZone[] = [
    { id: 'stupa', group: stupaGroup, x: -24.5, z: -18.5, radius: 14, hideWhenEnclosed: true },
    { id: 'mandir', group: mandirZoneGroup, x: 28.6, z: 22.8, radius: 14, hideWhenEnclosed: true },
    { id: 'east_park', group: eastParkGroup, x: 56, z: 16, radius: 18, hideWhenEnclosed: true },
    { id: 'south_park', group: southParkGroup, x: -4, z: 33, radius: 34, hideWhenEnclosed: true },
    { id: 'west_plaza', group: westPlazaGroup, x: -48.5, z: 5.5, radius: 10, hideWhenEnclosed: true },
    {
      id: 'west_valley_grass',
      group: westValleyGrassGroup,
      detailGroup: westValleyGrassDetail,
      x: -80,
      z: 0,
      radius: 132,
      hideWhenEnclosed: true,
    },
    {
      id: 'east_valley_grass',
      group: eastValleyGrassGroup,
      detailGroup: eastValleyGrassDetail,
      x: 165,
      z: 0,
      radius: 128,
      hideWhenEnclosed: true,
    },
    { id: 'west_forest', group: westForestGroup, x: -78, z: 10, radius: 52, hideWhenEnclosed: true },
    { id: 'east_forest', group: eastForestGroup, x: 78, z: 12, radius: 52, hideWhenEnclosed: true },
    { id: 'airport_static', group: airport.staticGroup, x: 178, z: 18, radius: 74, hideWhenEnclosed: true },
    { id: 'river', group: riverGroup, x: 42.5, z: 0, radius: 660, hideWhenEnclosed: true },
    { id: 'himal_terrain', group: himalGroup, detailGroup: himalDetailGroup, x: 14, z: 0, radius: 740, hideWhenEnclosed: true },
    { id: 'himal_backdrop', group: himalBackdropGroup, x: 14, z: -20, radius: 740, hideWhenEnclosed: true },
  ];

  // Bell oscillation physics state
  let bellAmp = 0;
  let bellTime = 0;
  const triggerBellRing = () => {
    bellAmp = 0.56;
    bellTime = 0;
  };

  const update = (
    elapsed: number,
    delta: number,
    isNightOrDusk: boolean,
    planeDriven = false,
    planeBoost = false,
    heliDriven = false,
    heliBoost = false,
    highDetail = true,
    camY = 6
  ) => {
    if (riverGroup.visible) {
      // 1. Continuous downstream Himalayan Khola water & dual-layer caustic animation
      waterTexture.offset.y -= delta * 0.44;
      waterCausticTex.offset.y -= delta * 0.28;
      waterCausticTex.offset.x += delta * 0.04;

      // 2. Whitewater boulder foam pulse, waterfall mist & gently bobbing Dunga boat
      if (highDetail && camY < 32) {
        for (let i = 0; i < foamRings.length; i++) {
          const fm = foamRings[i];
          const ph = (fm.userData.phase as number) || 0;
          const sc = 0.9 + Math.sin(elapsed * 3.8 + ph) * 0.16;
          fm.scale.set(sc, sc, 1);
        }
        dungaBoat.position.y = 0.165 + Math.sin(elapsed * 2.1) * 0.022;
        dungaBoat.rotation.z = Math.sin(elapsed * 1.6) * 0.03;
        wfMist.scale.set(1 + Math.sin(elapsed * 3.2) * 0.08, 1, 1 + Math.cos(elapsed * 2.8) * 0.08);

        // 2b. Animate 20 detailed swimming Himalayan fish (+ 3 leaping trout with splash ripples!)
        for (let i = 0; i < riverFishList.length; i++) {
          const f = riverFishList[i];
          const travel = ((elapsed * f.speed + f.phase * 4.5) % 42) - 21;
          const fz = f.baseZ + f.dir * travel;
          const fx = getNepalRiverCenterX(fz) + f.laneOff + Math.sin(elapsed * 1.6 + f.phase) * 0.34;
          const dxSlope = Math.cos(fz * 0.065) * 1.15 * 0.065;
          const swimYaw = Math.atan2(dxSlope * f.dir, f.dir);

          let fy = 0.062 + Math.sin(elapsed * 2.6 + f.phase) * 0.008;
          let pitchX = 0;
          if (f.leaper) {
            const leapCycle = (elapsed * 0.42 + f.phase) % 1;
            if (leapCycle < 0.24) {
              const lt = leapCycle / 0.24;
              const arc = Math.sin(lt * Math.PI);
              fy = 0.062 + arc * 0.62;
              pitchX = -Math.cos(lt * Math.PI) * 0.65;
              if (f.splashRing) {
                f.splashRing.visible = lt > 0.06;
                f.splashRing.position.set(fx, 0.108, fz);
                const rSc = 0.8 + lt * 2.4;
                f.splashRing.scale.set(rSc, rSc, 1);
              }
            } else if (f.splashRing) {
              f.splashRing.visible = false;
            }
          }
          f.root.position.set(fx, fy, fz);
          f.root.rotation.set(pitchX, swimYaw, 0);
          f.tailPivot.rotation.y = Math.sin(elapsed * (9.5 + f.speed * 4.0) + f.phase) * 0.44;
        }

        // 2c. Animate freshwater river turtles (swimming & gentle basking breath)
        for (let i = 0; i < turtleList.length; i++) {
          const t = turtleList[i];
          if (t.swimming) {
            const travel = ((elapsed * 0.34 + t.phase * 3.0) % 24) - 12;
            const tz = t.baseZ + t.dir * travel;
            const tx = getNepalRiverCenterX(tz) + t.laneOff + Math.sin(elapsed * 0.8 + t.phase) * 0.22;
            t.grp.position.set(tx, 0.072 + Math.sin(elapsed * 1.9 + t.phase) * 0.01, tz);
            t.grp.rotation.y = t.dir > 0 ? 0 : Math.PI;
            const stroke = Math.sin(elapsed * 4.2 + t.phase) * 0.34;
            t.flippers[0].rotation.y = -0.35 + stroke;
            t.flippers[1].rotation.y = 0.35 - stroke;
            t.flippers[2].rotation.y = -0.25 - stroke * 0.6;
            t.flippers[3].rotation.y = 0.25 + stroke * 0.6;
          }
        }

        // 2d. Animate cruising Mallard Ducks gently bobbing along calm river stretches
        for (let i = 0; i < duckList.length; i++) {
          const d = duckList[i];
          const travel = ((elapsed * d.speed + d.phase * 3.2) % 34) - 17;
          const dz = d.baseZ + d.dir * travel;
          const dx = getNepalRiverCenterX(dz) + d.laneOff + Math.sin(elapsed * 0.7 + d.phase) * 0.25;
          d.grp.position.set(dx, 0.085 + Math.sin(elapsed * 3.1 + d.phase) * 0.016, dz);
          d.grp.rotation.set(Math.sin(elapsed * 2.4 + d.phase) * 0.03, d.dir > 0 ? 0 : Math.PI, Math.cos(elapsed * 2.1 + d.phase) * 0.035);
        }

        // 2e. Subtle Egret neck fishing bob & Frog breathing on floating lily pads
        for (let i = 0; i < egretNeckGroups.length; i++) {
          const e = egretNeckGroups[i];
          e.neckPivot.rotation.x = Math.sin(elapsed * 1.15 + e.phase) * 0.14;
        }
        for (let i = 0; i < frogClusters.length; i++) {
          const fg = frogClusters[i];
          fg.grp.position.y = fg.baseY + Math.sin(elapsed * 2.4 + fg.phase) * 0.008;
        }
      }

      ghatLight.intensity = isNightOrDusk ? 2.35 + Math.sin(elapsed * 7) * 0.18 : 0;
      ghatLight.visible = ghatLight.intensity > 0.01;
    } else {
      ghatLight.intensity = 0;
      ghatLight.visible = false;
    }

    // 3. Fluttering Nepali Prayer Flags ("Lungta") when outdoors/horizon visible & highDetail
    if (himalGroup.visible && highDetail && camY < 28) {
      for (let i = 0; i < prayerFlagMeshes.length; i++) {
        const fl = prayerFlagMeshes[i];
        const ph = (fl.userData.phase as number) || 0;
        fl.rotation.x = 0.16 + Math.sin(elapsed * 4.4 + ph) * 0.24;
      }
    }

    // 4. Flickering Diyo oil lamp flames & dusk/night Mandir/Stupa lights
    for (let i = 0; i < diyoFlames.length; i++) {
      const df = diyoFlames[i];
      df.visible = isNightOrDusk;
      if (isNightOrDusk && highDetail) {
        const flicker = 0.88 + Math.sin(elapsed * 14 + i * 2.1) * 0.2;
        df.scale.set(flicker, 0.9 + Math.cos(elapsed * 18 + i) * 0.24, flicker);
      }
    }
    if (mandirZoneGroup.visible && isNightOrDusk) {
      mandalLight.intensity = 2.95 + Math.sin(elapsed * 9) * 0.22;
      mandalLight.visible = true;
    } else {
      mandalLight.intensity = 0;
      mandalLight.visible = false;
    }
    stupaLight.intensity = stupaGroup.visible && isNightOrDusk ? 2.4 : 0;
    stupaLight.visible = stupaLight.intensity > 0.01;

    // 5. Temple Bell damped swing
    if (bellAmp > 0.002) {
      bellTime += delta;
      bellAmp *= Math.exp(-delta * 1.45);
      bellPivot.rotation.x = Math.sin(bellTime * 11.5) * bellAmp;
    } else if (mandirZoneGroup.visible) {
      bellPivot.rotation.x = THREE.MathUtils.damp(bellPivot.rotation.x, 0, 8, delta);
    }

    // 6. Airport ATC Radar, Windsock, Runway Lights & Flyable Jet/Heli Rotors
    airport.update(elapsed, delta, isNightOrDusk, planeDriven, planeBoost, heliDriven, heliBoost);

    // 7. Scroll tributary mountain streams & illuminate dusk/night rural house windows
    if (himalGroup.visible) {
      for (let i = 0; i < tributaryWaterTextures.length; i++) {
        tributaryWaterTextures[i].offset.y -= delta * 0.42;
      }
      const wGlow = isNightOrDusk ? 1.15 : 0;
      for (let i = 0; i < hutWindowGlowMats.length; i++) {
        hutWindowGlowMats[i].emissiveIntensity = wGlow;
      }
    }

    // 8. Curved Highways, Phewa Lake Boats & 4 City District Lights
    cityWorld.update(elapsed, delta, isNightOrDusk, highDetail);
  };

  return {
    group,
    airport,
    cityWorld,
    aircraftBuildings,
    viewZones,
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
      airport.dispose();
      cityWorld.dispose();
      disposables.forEach((d) => d.dispose());
    },
  };
}
