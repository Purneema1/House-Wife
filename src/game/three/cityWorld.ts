import * as THREE from 'three';
import { ObstacleBox } from './house';
import { createDetailedGrassTuftGeometry, createMeadowFlowerGeometry } from './materials';

export interface CityRoadDef {
  id: string;
  points: [number, number][];
  width: number;
  closed?: boolean;
}

export interface CityDistrictZone {
  id: string;
  name: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export const CITY_DISTRICTS: CityDistrictZone[] = [
  { id: 'lalitpur', name: 'Lalitpur City', minX: -158, maxX: -94, minZ: 38, maxZ: 92 },
  { id: 'pokhara', name: 'Pokhara Lakeside', minX: -202, maxX: -132, minZ: -48, maxZ: 50 },
  { id: 'suryanagar', name: 'Surya Nagar City', minX: 60, maxX: 122, minZ: 48, maxZ: 98 },
  { id: 'birat', name: 'Birat Metro', minX: 244, maxX: 306, minZ: -34, maxZ: 68 },
];

export const ROUNDABOUT_CENTERS: { id: string; x: number; z: number; innerR: number; outerR: number }[] = [
  { id: 'lalitpur_chowk', x: -124, z: 64, innerR: 4.8, outerR: 10.6 },
  { id: 'suryanagar_chowk', x: 92, z: 64, innerR: 4.8, outerR: 10.6 },
  { id: 'birat_chowk', x: 274, z: 34, innerR: 4.6, outerR: 10.2 },
];

export const WINDING_ROADS: CityRoadDef[] = [
  {
    id: 'lalitpur_boulevard',
    width: 5.6,
    points: [
      [-56, 13.8],
      [-58, 25],
      [-70, 36],
      [-92, 46],
      [-116, 60],
    ],
  },
  {
    id: 'pokhara_mountain_loop',
    width: 5.4,
    points: [
      [-62, 13.8],
      [-74, 4],
      [-94, -10],
      [-120, -22],
      [-148, -25.5],
      [-169, -25.5],
      [-186, -15],
      [-194, 4],
      [-216, 14],
      [-262, 18],
      [-304, 34],
      [-318, 76],
      [-304, 124],
      [-262, 148],
      [-208, 150],
      [-162, 128],
      [-154, 92],
      [-146, 62],
      [-132, 62],
    ],
  },
  {
    id: 'lakeside_east_ave',
    width: 5.2,
    points: [
      [-142, 13.8],
      [-138, 32],
      [-132, 50],
      [-124, 57],
    ],
  },
  {
    id: 'north_pahadi_switchback',
    width: 5.6,
    points: [
      [-74, 4],
      [-62, -16],
      [-44, -34],
      [-22, -40],
      [4, -36],
      [28, -36],
      [42.5, -36],
      [60, -34],
      [84, -44],
      [104, -22],
      [106, 13.8],
    ],
  },
  {
    id: 'south_river_ring',
    width: 5.6,
    points: [
      [-42, 13.8],
      [-44, 32],
      [-34, 48],
      [-8, 56],
      [24, 56],
      [42.5, 56],
      [66, 58],
      [84, 64],
    ],
  },
  {
    id: 'surya_highway_link',
    width: 5.6,
    points: [
      [106, 13.8],
      [108, 32],
      [104, 48],
      [94, 56],
    ],
  },
  {
    id: 'airport_south_boulevard',
    width: 5.6,
    points: [
      [100, 64],
      [132, 68],
      [178, 66],
      [224, 58],
      [252, 46],
      [266, 36],
    ],
  },
  {
    id: 'airport_north_bypass',
    width: 5.6,
    points: [
      [106, 13.8],
      [114, -12],
      [146, -24],
      [196, -24],
      [242, -14],
      [258, -14],
      [274, -14],
    ],
  },
  {
    id: 'airport_terminal_drive',
    width: 5.0,
    points: [
      [120, 13.8],
      [128, 11.4],
      [144, 11.4],
      [152, 13.8],
    ],
  },
  {
    id: 'lalitpur_market_ave',
    width: 4.4,
    points: [
      [-148, 74.8],
      [-124, 74.8],
      [-102, 74.8],
    ],
  },
  {
    id: 'pokhara_hotel_street',
    width: 4.8,
    points: [
      [-169, -25.5],
      [-169, -12],
      [-169, 4],
      [-169, 13.8],
    ],
  },
  {
    id: 'suryanagar_hospital_ave',
    width: 4.6,
    points: [
      [70, 74.8],
      [92, 74.8],
      [116, 74.8],
    ],
  },
  {
    id: 'birat_center_ave',
    width: 5.2,
    points: [
      [274, -14],
      [274, 0],
      [274, 13.8],
      [274, 24.5],
    ],
  },
  {
    id: 'birat_south_avenue',
    width: 5.2,
    points: [
      [274, 43.2],
      [279, 53],
      [274, 64.5],
      [257, 65.5],
      [245, 56],
      [252, 46],
    ],
  },
];

// Continuous closed traffic circuits aligned strictly to paved curved roads, highways & roundabouts
export const WEST_CITY_TRAFFIC_POINTS: [number, number][] = [
  [-56, 13.8],
  [-58, 25],
  [-70, 36],
  [-92, 46],
  [-116, 60],
  [-118.5, 57.5],
  [-124, 56.3],
  [-130, 58.2],
  [-132, 62],
  [-146, 62],
  [-154, 92],
  [-162, 128],
  [-208, 150],
  [-262, 148],
  [-304, 124],
  [-318, 76],
  [-304, 34],
  [-262, 18],
  [-216, 14],
  [-194, 4],
  [-186, -15],
  [-169, -25.5],
  [-148, -25.5],
  [-120, -22],
  [-94, -10],
  [-74, 4],
  [-62, 13.8],
];

export const NORTH_LOOP_TRAFFIC_POINTS: [number, number][] = [
  [-74, 4],
  [-62, -16],
  [-44, -34],
  [-22, -40],
  [4, -36],
  [28, -36],
  [42.5, -36],
  [60, -34],
  [84, -44],
  [104, -22],
  [106, 13.8],
  [96, 13.8],
  [68, 13.8],
  [42.5, 13.8],
  [16, 13.8],
  [-12, 13.8],
  [-40, 13.8],
  [-62, 13.8],
];

export const EAST_CITY_TRAFFIC_POINTS: [number, number][] = [
  [106, 13.8],
  [114, -12],
  [146, -24],
  [196, -24],
  [242, -14],
  [258, -14],
  [274, -14],
  [274, 13.8],
  [274, 24.5],
  [279.5, 28],
  [281.4, 34],
  [278, 40.5],
  [271, 40.8],
  [266, 36],
  [252, 46],
  [224, 58],
  [178, 66],
  [132, 68],
  [100, 64],
  [98, 69],
  [92, 71.7],
  [85.8, 68.5],
  [84.6, 62.5],
  [88.5, 57.5],
  [94, 56],
  [104, 48],
  [108, 32],
];

export const SOUTH_LOOP_TRAFFIC_POINTS: [number, number][] = [
  [-42, 13.8],
  [-44, 32],
  [-34, 48],
  [-8, 56],
  [24, 56],
  [42.5, 56],
  [66, 58],
  [84, 64],
  [86, 59],
  [94, 56],
  [104, 48],
  [108, 32],
  [106, 13.8],
  [95, 13.8],
  [70, 13.8],
  [42.5, 13.8],
  [14, 13.8],
  [-14, 13.8],
  [-34, 13.8],
];

// Dedicated inner-city circuits keeping lively local cars, bikes & scooters right inside Pokhara, Lalitpur & Birat Metro
export const POKHARA_LALITPUR_LOCAL_POINTS: [number, number][] = [
  [-142, 13.8],
  [-138, 32],
  [-132, 50],
  [-124, 57],
  [-128.5, 58],
  [-132, 62],
  [-146, 62],
  [-154, 92],
  [-162, 128],
  [-208, 150],
  [-262, 148],
  [-304, 124],
  [-318, 76],
  [-304, 34],
  [-262, 18],
  [-216, 14],
  [-194, 4],
  [-186, -15],
  [-169, -25.5],
  [-169, -12],
  [-169, 4],
  [-169, 13.8],
  [-156, 13.8],
];

export const BIRAT_METRO_TRAFFIC_POINTS: [number, number][] = [
  [274, -14],
  [274, 0],
  [274, 13.8],
  [274, 24.5],
  [279.5, 28],
  [281.4, 34],
  [278, 40.5],
  [274, 43.2],
  [279, 53],
  [274, 64.5],
  [257, 65.5],
  [245, 56],
  [252, 46],
  [266, 36],
  [274, 24.5],
  [274, 13.8],
  [256, 13.8],
  [210, 13.8],
  [162, 13.8],
  [120, 13.8],
  [106, 13.8],
  [114, -12],
  [146, -24],
  [196, -24],
  [242, -14],
  [258, -14],
];

// Vast scenic Phewa Mirror Lake ("Phewa Taal") in Pokhara Lakeside south-west!
// Sweeping 148m x 120m Himalayan basin with Tal Barahi Island Temple at its center.
export const PHEWA_LAKE = {
  cx: -234,
  cz: 82,
  rx: 74,
  rz: 60,
};

export function isInPhewaLake(x: number, z: number): boolean {
  const dx = (x - PHEWA_LAKE.cx) / (PHEWA_LAKE.rx - 0.8);
  const dz = (z - PHEWA_LAKE.cz) / (PHEWA_LAKE.rz - 0.8);
  return dx * dx + dz * dz < 1.0;
}

export const TAL_BARAHI_ISLAND = {
  cx: PHEWA_LAKE.cx + 4.0,
  cz: PHEWA_LAKE.cz - 2.0,
  rx: 11.4,
  rz: 9.0,
};

/**
 * Strictly keeps boats inside Phewa Lake water & outside Tal Barahi Island stone walls.
 */
export function clampToPhewaLakeWater(
  x: number,
  z: number,
  shoreMargin = 3.4
): { x: number; z: number; hitShore: boolean } {
  let outX = x;
  let outZ = z;
  let hitShore = false;

  // 1. Keep inside lake water ellipse with safety shore margin
  const safeRx = Math.max(8, PHEWA_LAKE.rx - shoreMargin);
  const safeRz = Math.max(8, PHEWA_LAKE.rz - shoreMargin);
  const dx = (outX - PHEWA_LAKE.cx) / safeRx;
  const dz = (outZ - PHEWA_LAKE.cz) / safeRz;
  const d = Math.hypot(dx, dz);
  if (d > 1.0) {
    outX = PHEWA_LAKE.cx + (dx / d) * safeRx;
    outZ = PHEWA_LAKE.cz + (dz / d) * safeRz;
    hitShore = true;
  }

  // 2. Push outside Tal Barahi Island oval so boat hull never hits temple rock walls
  const ix = (outX - TAL_BARAHI_ISLAND.cx) / TAL_BARAHI_ISLAND.rx;
  const iz = (outZ - TAL_BARAHI_ISLAND.cz) / TAL_BARAHI_ISLAND.rz;
  const iDist = Math.hypot(ix, iz);
  if (iDist < 1.0) {
    if (iDist > 0.001) {
      outX = TAL_BARAHI_ISLAND.cx + (ix / iDist) * TAL_BARAHI_ISLAND.rx;
      outZ = TAL_BARAHI_ISLAND.cz + (iz / iDist) * TAL_BARAHI_ISLAND.rz;
    } else {
      outX = TAL_BARAHI_ISLAND.cx;
      outZ = TAL_BARAHI_ISLAND.cz - TAL_BARAHI_ISLAND.rz;
    }
    hitShore = true;
  }

  return { x: outX, z: outZ, hitShore };
}

// Precompute polyline samples for fast O(N) hill flattening & tree clearance queries
const ROAD_POLYLINES: [number, number][][] = WINDING_ROADS.map((road) => {
  const curve = new THREE.CatmullRomCurve3(
    road.points.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    Boolean(road.closed),
    'catmullrom',
    0.45
  );
  const segs = Math.max(16, road.points.length * 6);
  const pts: [number, number][] = [];
  for (let i = 0; i <= segs; i++) {
    const p = curve.getPointAt(i / segs);
    pts.push([p.x, p.z]);
  }
  return pts;
});

function distSqToSegment2D(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number
): number {
  const vx = bx - ax;
  const vz = bz - az;
  const lenSq = vx * vx + vz * vz;
  const t = lenSq > 1e-5 ? THREE.MathUtils.clamp(((px - ax) * vx + (pz - az) * vz) / lenSq, 0, 1) : 0;
  const dx = px - (ax + vx * t);
  const dz = pz - (az + vz * t);
  return dx * dx + dz * dz;
}

function boxClearMask2D(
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
 * Returns 0 on curved roads, roundabouts, Phewa Lake & all 4 city plazas,
 * feathering smoothly to 1 on surrounding Himalayan terrain hills.
 */
export function getCityHillClearMask(x: number, z: number): number {
  let mask = 1;

  for (let i = 0; i < CITY_DISTRICTS.length; i++) {
    const c = CITY_DISTRICTS[i];
    // 4.0m flat apron outside every city district edge + 9.0m smooth feather prevents coarse terrain triangles from ramping into plazas/planters
    const m = boxClearMask2D(x, z, c.minX - 4.0, c.maxX + 4.0, c.minZ - 4.0, c.maxZ + 4.0, 9.0);
    if (m <= 0) return 0;
    mask *= m;
  }

  for (let i = 0; i < ROUNDABOUT_CENTERS.length; i++) {
    const rb = ROUNDABOUT_CENTERS[i];
    const d = Math.hypot(x - rb.x, z - rb.z);
    if (d <= rb.outerR + 4.0) return 0;
    if (d < rb.outerR + 11.5) {
      mask *= THREE.MathUtils.smoothstep(d, rb.outerR + 4.0, rb.outerR + 11.5);
    }
  }

  let minRoadDistSq = Infinity;
  for (let r = 0; r < ROAD_POLYLINES.length; r++) {
    const poly = ROAD_POLYLINES[r];
    for (let k = 0; k < poly.length - 1; k++) {
      const d2 = distSqToSegment2D(x, z, poly[k][0], poly[k][1], poly[k + 1][0], poly[k + 1][1]);
      if (d2 < minRoadDistSq) minRoadDistSq = d2;
    }
  }
  const roadDist = Math.sqrt(minRoadDistSq);
  if (roadDist <= 5.6) return 0;
  if (roadDist < 12.0) {
    mask *= THREE.MathUtils.smoothstep(roadDist, 5.6, 12.0);
  }

  // Keep Phewa Lake basin & entire sandy shore flat (zero terrain hills clipping through water!)
  const ldx = (x - PHEWA_LAKE.cx) / (PHEWA_LAKE.rx + 4.5);
  const ldz = (z - PHEWA_LAKE.cz) / (PHEWA_LAKE.rz + 4.5);
  const lDist = Math.hypot(ldx, ldz);
  if (lDist <= 1.0) return 0;
  if (lDist < 1.32) {
    mask *= THREE.MathUtils.smoothstep(lDist, 1.0, 1.32);
  }

  return mask;
}

export function isOnCurvedRoadOrCity(x: number, z: number, extraMargin = 0): boolean {
  for (let i = 0; i < CITY_DISTRICTS.length; i++) {
    const c = CITY_DISTRICTS[i];
    if (
      x >= c.minX - extraMargin &&
      x <= c.maxX + extraMargin &&
      z >= c.minZ - extraMargin &&
      z <= c.maxZ + extraMargin
    ) {
      return true;
    }
  }
  for (let r = 0; r < ROAD_POLYLINES.length; r++) {
    const poly = ROAD_POLYLINES[r];
    for (let k = 0; k < poly.length - 1; k++) {
      const d2 = distSqToSegment2D(x, z, poly[k][0], poly[k][1], poly[k + 1][0], poly[k + 1][1]);
      const rad = 4.6 + extraMargin;
      if (d2 < rad * rad) return true;
    }
  }
  return false;
}

export function getCityBridgeFloorY(x: number, z: number): number | null {
  // North Khola Arched Road Bridge (z: -39.0..-33.0, x: 36.0..49.0)
  if (z >= -39.0 && z <= -33.0 && x >= 36.0 && x <= 49.0) {
    const t = THREE.MathUtils.clamp((x - 36.0) / 13.0, 0, 1);
    return Math.sin(t * Math.PI) * 0.44;
  }
  // South Khola Arched Road Bridge (z: 53.0..59.0, x: 36.0..49.0)
  if (z >= 53.0 && z <= 59.0 && x >= 36.0 && x <= 49.0) {
    const t = THREE.MathUtils.clamp((x - 36.0) / 13.0, 0, 1);
    return Math.sin(t * Math.PI) * 0.44;
  }
  return null;
}

export interface NepaliBoatOptions {
  hullColor: number;
  accentColor: number;
  woodColor: number;
  canopy: boolean;
  canopyStripeColor?: number;
  canopyCreamColor?: number;
  label?: string;
  hasBasket?: boolean;
  length?: number;
  beam?: number;
}

/**
 * Builds a realistic lofted double-ended Nepali wooden Doonga / tourist rowboat
 * (hollow curved plank hull, keel, inner frame ribs, slatted floorboards, sheer gunwales,
 *  carved brass-capped bow/stern stems, cushioned benches, oars + oarlocks, lifebuoy,
 *  coiled mooring rope, optional curved striped awning canopy & warm bow lantern).
 */
export function createDetailedNepaliBoat(
  track: <T extends { dispose: () => void }>(item: T) => T,
  opts: NepaliBoatOptions
): THREE.Group {
  const grp = new THREE.Group();
  const L = opts.length ?? 3.25;
  const B = opts.beam ?? 1.04;
  const halfL = L * 0.5;
  const halfB = B * 0.5;
  const hullDepth = 0.36;

  // 1. Procedural painted lapstrake plank & waterline boot-stripe hull texture
  const hullCanvas = document.createElement('canvas');
  hullCanvas.width = 256;
  hullCanvas.height = 128;
  const hctx = hullCanvas.getContext('2d');
  const hexCss = (n: number) => `#${n.toString(16).padStart(6, '0')}`;
  if (hctx) {
    const mainHex = hexCss(opts.hullColor);
    const accHex = hexCss(opts.accentColor);
    // Upper painted topsides
    hctx.fillStyle = mainHex;
    hctx.fillRect(0, 0, 256, 128);
    // Plank seam shading lines
    hctx.fillStyle = 'rgba(0,0,0,0.16)';
    for (let y = 14; y < 128; y += 16) {
      hctx.fillRect(0, y, 256, 2);
    }
    // Crisp cream + accent gold sheer pinstripe along upper hull band (both starboard & port sides symmetrically!)
    hctx.fillStyle = '#fef3c7';
    hctx.fillRect(0, 18, 256, 5);
    hctx.fillRect(0, 105, 256, 5);
    hctx.fillStyle = accHex;
    hctx.fillRect(0, 24, 256, 5);
    hctx.fillRect(0, 99, 256, 5);
    // Dark anti-fouling lower bilge/keel strip near waterline (center of V cross-section!)
    hctx.fillStyle = '#1e293b';
    hctx.fillRect(0, 52, 256, 24);
    hctx.fillStyle = '#fef3c7';
    hctx.fillRect(0, 48, 256, 4);
    hctx.fillRect(0, 76, 256, 4);
  }
  const hullTex = track(new THREE.CanvasTexture(hullCanvas));
  hullTex.colorSpace = THREE.SRGBColorSpace;
  hullTex.needsUpdate = true;

  // Inner teak/cedar plank texture
  const teakCanvas = document.createElement('canvas');
  teakCanvas.width = 256;
  teakCanvas.height = 128;
  const tctx = teakCanvas.getContext('2d');
  if (tctx) {
    tctx.fillStyle = hexCss(opts.woodColor);
    tctx.fillRect(0, 0, 256, 128);
    for (let y = 0; y < 128; y += 16) {
      tctx.fillStyle = y % 32 === 0 ? 'rgba(255,235,200,0.08)' : 'rgba(0,0,0,0.14)';
      tctx.fillRect(0, y, 256, 8);
      tctx.fillStyle = 'rgba(0,0,0,0.28)';
      tctx.fillRect(0, y + 14, 256, 2);
    }
  }
  const teakTex = track(new THREE.CanvasTexture(teakCanvas));
  teakTex.colorSpace = THREE.SRGBColorSpace;
  teakTex.needsUpdate = true;

  const outerHullMat = track(new THREE.MeshStandardMaterial({ map: hullTex, roughness: 0.34, metalness: 0.08 }));
  const innerHullMat = track(new THREE.MeshStandardMaterial({ map: teakTex, roughness: 0.62, side: THREE.DoubleSide }));
  const darkWoodMat = track(new THREE.MeshStandardMaterial({ color: 0x3f2314, roughness: 0.68 }));
  const trimWoodMat = track(new THREE.MeshStandardMaterial({ color: 0x7c4522, roughness: 0.56 }));
  const brassMat = track(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.24, metalness: 0.88 }));
  const ropeMat = track(new THREE.MeshStandardMaterial({ color: 0xd6b98b, roughness: 0.94 }));
  const cushionMat = track(new THREE.MeshStandardMaterial({ color: opts.hullColor, roughness: 0.78 }));
  const creamMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 }));
  const buoyRedMat = track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 }));

  // Cross-section beam & sheer height profile helper along normalized length t ∈ [0..1] (stern->bow)
  const sampleHull = (t: number) => {
    const s = Math.sin(t * Math.PI);
    const beamFactor = Math.pow(s, 0.68); // Smoothly tapered double-ended Doonga silhouette
    const endRise = Math.pow(Math.abs(t * 2 - 1), 2.3);
    const sheerY = 0.34 + endRise * 0.27; // Generous dry freeboard curving up at bow & stern
    const keelY = -0.095 + endRise * 0.25; // Deep outer hull bottom resting realistically in water
    const innerKeelY = 0.055 + endRise * 0.19; // Elevated watertight inner cockpit floor above water surface!
    const hw = Math.max(0.02, halfB * beamFactor);
    const z = (t - 0.5) * L;
    return { z, hw, sheerY, keelY, innerKeelY };
  };

  // Build lofted outer & elevated watertight inner curved hull shells
  const buildBoatShell = (inset: number, useInnerKeel: boolean): THREE.BufferGeometry => {
    const zSegs = 22;
    const uSegs = 12;
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];

    for (let i = 0; i <= zSegs; i++) {
      const t = i / zSegs;
      const st = sampleHull(t);
      const effHW = Math.max(0.012, st.hw - inset);
      const effKeel = useInnerKeel ? st.innerKeelY : st.keelY + inset * 0.65;
      const effSheer = st.sheerY - inset * 0.12;
      for (let j = 0; j <= uSegs; j++) {
        const v = j / uSegs; // 0 = port sheer, 0.5 = keel, 1 = starboard sheer
        const ang = (v - 0.5) * Math.PI; // -pi/2..+pi/2
        const x = Math.sin(ang) * effHW;
        // Flared flat-ish bottom bilge curving smoothly up into rounded chines
        const yNorm = 1 - Math.pow(Math.cos(ang), useInnerKeel ? 0.88 : 0.72);
        const y = THREE.MathUtils.lerp(effKeel, effSheer, yNorm);
        pos.push(x, y, st.z);
        uv.push(t, v);
      }
    }
    const stride = uSegs + 1;
    for (let i = 0; i < zSegs; i++) {
      for (let j = 0; j < uSegs; j++) {
        const a = i * stride + j;
        const b = a + stride;
        const c = a + 1;
        const d = b + 1;
        idx.push(a, c, b, c, d, b);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  };

  // Build flat watertight interior polygon matching exact hull shape at a given inset & height
  const buildInteriorHullCap = (inset: number, capYOffset: number): THREE.BufferGeometry => {
    const zSegs = 22;
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= zSegs; i++) {
      const t = i / zSegs;
      const st = sampleHull(t);
      const effHW = Math.max(0.008, st.hw - inset);
      const y = Math.max(capYOffset, st.innerKeelY + 0.008);
      pos.push(-effHW, y, st.z, effHW, y, st.z);
      uv.push(0, t, 1, t);
    }
    for (let i = 0; i < zSegs; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      idx.push(a, c, b, b, c, d);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  };

  const outerHull = new THREE.Mesh(track(buildBoatShell(0, false)), outerHullMat);
  outerHull.castShadow = true;
  outerHull.receiveShadow = true;
  grp.add(outerHull);

  const innerHull = new THREE.Mesh(track(buildBoatShell(0.042, true)), innerHullMat);
  innerHull.receiveShadow = true;
  grp.add(innerHull);

  // Solid raised dry teak bilge floor sealed tightly wall-to-wall inside the hull
  const dryFloor = new THREE.Mesh(track(buildInteriorHullCap(0.046, 0.068)), innerHullMat);
  dryFloor.receiveShadow = true;
  grp.add(dryFloor);

  // Invisible Z-buffer water-cutout shield seated just under the dry floor (renderOrder=1)
  // so transparent lake/river surfaces (renderOrder=2..3) NEVER bleed inside the boat!
  const waterCutoutMat = track(
    new THREE.MeshBasicMaterial({
      colorWrite: false,
      depthWrite: true,
      side: THREE.DoubleSide,
    })
  );
  const waterCutout = new THREE.Mesh(track(buildInteriorHullCap(0.025, 0.056)), waterCutoutMat);
  waterCutout.renderOrder = 1;
  grp.add(waterCutout);

  // Sealed wooden sheer gunwale cap strip between outer & inner shells so edges look thick & watertight
  [-1, 1].forEach((side) => {
    const capPos: number[] = [];
    const capIdx: number[] = [];
    const segs = 20;
    for (let i = 0; i <= segs; i++) {
      const st = sampleHull(i / segs);
      const ow = st.hw;
      const iw = Math.max(0.008, st.hw - 0.045);
      capPos.push(side * ow, st.sheerY + 0.004, st.z);
      capPos.push(side * iw, st.sheerY - 0.002, st.z);
    }
    for (let i = 0; i < segs; i++) {
      const a = i * 2;
      capIdx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
    const capGeo = new THREE.BufferGeometry();
    capGeo.setAttribute('position', new THREE.Float32BufferAttribute(capPos, 3));
    capGeo.setIndex(capIdx);
    capGeo.computeVertexNormals();
    grp.add(new THREE.Mesh(track(capGeo), track(new THREE.MeshStandardMaterial({ color: 0x3f2314, roughness: 0.68, side: THREE.DoubleSide }))));
  });

  // 2. Curved Sheer Gunwale Rails (Port & Starboard) + External Keel Skeg + Brass Stem Caps
  [-1, 1].forEach((side) => {
    const gunPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 20; i++) {
      const st = sampleHull(i / 20);
      gunPts.push(new THREE.Vector3(side * st.hw, st.sheerY + 0.012, st.z));
    }
    const gunTube = new THREE.Mesh(
      track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(gunPts), 24, 0.032, 8, false)),
      darkWoodMat
    );
    gunTube.castShadow = true;
    grp.add(gunTube);
  });

  const keelPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 16; i++) {
    const st = sampleHull(i / 16);
    keelPts.push(new THREE.Vector3(0, st.keelY - 0.015, st.z));
  }
  grp.add(
    new THREE.Mesh(track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(keelPts), 18, 0.028, 7, false)), darkWoodMat)
  );

  // Raised curved Nepali bow & stern finial posts with gleaming brass caps
  [-1, 1].forEach((endDir) => {
    const st = sampleHull(endDir > 0 ? 1 : 0);
    const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.044, 0.28, 8)), darkWoodMat);
    post.position.set(0, st.sheerY + 0.07, st.z + endDir * 0.02);
    post.rotation.x = endDir * 0.22;
    grp.add(post);
    const cap = new THREE.Mesh(track(new THREE.SphereGeometry(0.042, 10, 8)), brassMat);
    cap.position.set(0, st.sheerY + 0.22, st.z + endDir * 0.055);
    grp.add(cap);
  });

  // 3. Exposed Inner Curved Wooden Frame Ribs + Slatted Teak Floorboards (elevated well above waterline)
  for (let r = 1; r <= 7; r++) {
    const rt = r / 8;
    const st = sampleHull(rt);
    const ribPts: THREE.Vector3[] = [];
    for (let j = 0; j <= 8; j++) {
      const ang = (j / 8 - 0.5) * Math.PI;
      const rx = Math.sin(ang) * Math.max(0.02, st.hw - 0.048);
      const ry = THREE.MathUtils.lerp(st.innerKeelY + 0.022, st.sheerY - 0.015, 1 - Math.pow(Math.cos(ang), 0.88));
      ribPts.push(new THREE.Vector3(rx, ry, st.z));
    }
    grp.add(
      new THREE.Mesh(track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ribPts), 10, 0.017, 6, false)), darkWoodMat)
    );
  }
  // Longitudinal slatted duckboard planks resting cleanly atop the dry bilge deck
  [-0.22, -0.075, 0.075, 0.22].forEach((fx) => {
    const plank = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.022, L * 0.52)), trimWoodMat);
    plank.position.set(fx, 0.088, 0);
    plank.receiveShadow = true;
    grp.add(plank);
  });

  // 4. Triangular Foredeck, Stern Deck & 3 Cushioned Thwart Benches
  const deckGeo = track(new THREE.BoxGeometry(B * 0.62, 0.036, 0.34));
  const foreDeck = new THREE.Mesh(deckGeo, trimWoodMat);
  foreDeck.position.set(0, 0.37, halfL * 0.66);
  grp.add(foreDeck);
  const aftDeck = new THREE.Mesh(deckGeo, trimWoodMat);
  aftDeck.position.set(0, 0.37, -halfL * 0.66);
  grp.add(aftDeck);

  [-L * 0.21, 0.0, L * 0.21].forEach((bz) => {
    const st = sampleHull(bz / L + 0.5);
    const benchW = Math.max(0.45, st.hw * 1.78);
    const bench = new THREE.Mesh(track(new THREE.BoxGeometry(benchW, 0.042, 0.3)), trimWoodMat);
    bench.position.set(0, 0.26, bz);
    bench.castShadow = true;
    bench.receiveShadow = true;
    grp.add(bench);
    const cush = new THREE.Mesh(track(new THREE.BoxGeometry(benchW * 0.86, 0.048, 0.25)), cushionMat);
    cush.position.set(0, 0.3, bz);
    grp.add(cush);
  });

  // 5. Bow Brass Nameplate Board (if labeled)
  if (opts.label) {
    const nc = document.createElement('canvas');
    nc.width = 256;
    nc.height = 64;
    const nctx = nc.getContext('2d');
    if (nctx) {
      nctx.fillStyle = '#0f172a';
      nctx.fillRect(0, 0, 256, 64);
      nctx.strokeStyle = '#fbbf24';
      nctx.lineWidth = 5;
      nctx.strokeRect(4, 4, 248, 56);
      nctx.fillStyle = '#fef3c7';
      nctx.font = 'bold 28px Georgia, serif';
      nctx.textAlign = 'center';
      nctx.textBaseline = 'middle';
      nctx.fillText(opts.label, 128, 33);
    }
    const nTex = track(new THREE.CanvasTexture(nc));
    nTex.colorSpace = THREE.SRGBColorSpace;
    const nMat = track(new THREE.MeshStandardMaterial({ map: nTex, roughness: 0.35 }));
    const signGeo = track(new THREE.PlaneGeometry(0.56, 0.14));
    [-1, 1].forEach((side) => {
      const sign = new THREE.Mesh(signGeo, nMat);
      sign.position.set(side * (halfB * 0.72), 0.22, halfL * 0.44);
      sign.rotation.y = side * (Math.PI / 2 - 0.34);
      grp.add(sign);
    });
  }

  // 6. Brass Oarlocks + Pair of Carved Wooden Oars with Painted Blades
  [-1, 1].forEach((side) => {
    const oarlockPost = new THREE.Mesh(track(new THREE.CylinderGeometry(0.014, 0.016, 0.085, 6)), brassMat);
    oarlockPost.position.set(side * (halfB - 0.02), 0.38, 0.1);
    grp.add(oarlockPost);
    const oarlockU = new THREE.Mesh(track(new THREE.TorusGeometry(0.032, 0.008, 6, 10, Math.PI)), brassMat);
    oarlockU.rotation.z = Math.PI;
    oarlockU.position.set(side * (halfB - 0.02), 0.43, 0.1);
    grp.add(oarlockU);

    // Oar resting diagonally along gunwale / inside cockpit
    const oarGrp = new THREE.Group();
    oarGrp.position.set(side * (halfB * 0.72), 0.38, -0.08);
    oarGrp.rotation.set(0.08, side * 0.22, side * 0.12);
    const shaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.02, 1.52, 8)), trimWoodMat);
    shaft.rotation.x = Math.PI / 2;
    oarGrp.add(shaft);
    const grip = new THREE.Mesh(track(new THREE.CylinderGeometry(0.021, 0.021, 0.16, 8)), darkWoodMat);
    grip.rotation.x = Math.PI / 2;
    grip.position.z = 0.72;
    oarGrp.add(grip);
    const blade = new THREE.Mesh(track(new THREE.BoxGeometry(0.115, 0.018, 0.38)), cushionMat);
    blade.position.z = -0.86;
    oarGrp.add(blade);
    const bladeTip = new THREE.Mesh(track(new THREE.BoxGeometry(0.118, 0.02, 0.055)), brassMat);
    bladeTip.position.z = -1.03;
    oarGrp.add(bladeTip);
    grp.add(oarGrp);
  });

  // 7. Classic Red-and-White Life Buoy Ring + Coiled Hemp Mooring Rope on Foredeck
  const buoyGrp = new THREE.Group();
  buoyGrp.position.set(halfB * 0.85, 0.31, -halfL * 0.38);
  buoyGrp.rotation.y = Math.PI / 2 - 0.25;
  const buoyMain = new THREE.Mesh(track(new THREE.TorusGeometry(0.145, 0.044, 8, 18)), creamMat);
  buoyGrp.add(buoyMain);
  for (let q = 0; q < 4; q++) {
    const band = new THREE.Mesh(track(new THREE.TorusGeometry(0.145, 0.047, 7, 6, 0.42)), buoyRedMat);
    band.rotation.z = (q * Math.PI) / 2 - 0.21;
    buoyGrp.add(band);
  }
  grp.add(buoyGrp);

  const ropeCoil = new THREE.Mesh(track(new THREE.TorusGeometry(0.095, 0.026, 7, 14)), ropeMat);
  ropeCoil.rotation.x = Math.PI / 2;
  ropeCoil.position.set(-0.08, 0.405, halfL * 0.64);
  grp.add(ropeCoil);
  const bowRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.045, 0.01, 6, 10)), brassMat);
  bowRing.position.set(0, 0.46, halfL * 0.88);
  grp.add(bowRing);

  // Optional Traditional Woven Bamboo Basket (for Khola river fishing Dunga!)
  if (opts.hasBasket) {
    const basket = new THREE.Mesh(track(new THREE.CylinderGeometry(0.17, 0.12, 0.22, 10)), ropeMat);
    basket.position.set(0.14, 0.2, -0.32);
    grp.add(basket);
    const bRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.17, 0.018, 6, 12)), darkWoodMat);
    bRim.rotation.x = Math.PI / 2;
    bRim.position.set(0.14, 0.31, -0.32);
    grp.add(bRim);
  }

  // 8. Optional Curved Arched Striped Tourist Sun-Canopy + Brass Finials + Hanging Bow Lantern!
  if (opts.canopy) {
    const cLen = L * 0.54;
    const cW = B * 0.98;
    const cTopY = 1.48;
    const cSideY = 1.06;
    const stripeHex = hexCss(opts.canopyStripeColor ?? opts.hullColor);
    const creamHex = hexCss(opts.canopyCreamColor ?? 0xfef3c7);

    const awningCanvas = document.createElement('canvas');
    awningCanvas.width = 256;
    awningCanvas.height = 128;
    const actx = awningCanvas.getContext('2d');
    if (actx) {
      for (let i = 0; i < 8; i++) {
        actx.fillStyle = i % 2 === 0 ? stripeHex : creamHex;
        actx.fillRect(i * 32, 0, 32, 128);
      }
      actx.fillStyle = hexCss(opts.accentColor);
      actx.fillRect(0, 0, 256, 8);
      actx.fillRect(0, 120, 256, 8);
    }
    const awnTex = track(new THREE.CanvasTexture(awningCanvas));
    awnTex.colorSpace = THREE.SRGBColorSpace;
    awnTex.needsUpdate = true;
    const awnMat = track(new THREE.MeshStandardMaterial({ map: awnTex, roughness: 0.72, side: THREE.DoubleSide }));

    // Sweeping arched canopy roof geometry (real barrel arch, zero boxy slabs!)
    const archPts: number[] = [];
    const archUvs: number[] = [];
    const archIdx: number[] = [];
    const wSegs = 12;
    const lSegs = 4;
    for (let i = 0; i <= lSegs; i++) {
      const tz = i / lSegs;
      const z = (tz - 0.5) * cLen;
      for (let j = 0; j <= wSegs; j++) {
        const tv = j / wSegs;
        const x = (tv - 0.5) * cW;
        const arch = Math.sin(tv * Math.PI);
        const y = cSideY + arch * (cTopY - cSideY);
        archPts.push(x, y, z);
        archUvs.push(tz, tv);
      }
    }
    const rowS = wSegs + 1;
    for (let i = 0; i < lSegs; i++) {
      for (let j = 0; j < wSegs; j++) {
        const a = i * rowS + j;
        const b = a + rowS;
        const c = a + 1;
        const d = b + 1;
        archIdx.push(a, b, c, c, b, d);
      }
    }
    const awnGeo = new THREE.BufferGeometry();
    awnGeo.setAttribute('position', new THREE.Float32BufferAttribute(archPts, 3));
    awnGeo.setAttribute('uv', new THREE.Float32BufferAttribute(archUvs, 2));
    awnGeo.setIndex(archIdx);
    awnGeo.computeVertexNormals();
    const awnMesh = new THREE.Mesh(track(awnGeo), awnMat);
    awnMesh.castShadow = true;
    grp.add(awnMesh);

    // 4 curved wooden canopy hoops & 4 vertical brass-collared stanchion posts
    [-cLen * 0.48, -cLen * 0.16, cLen * 0.16, cLen * 0.48].forEach((rz, ri) => {
      const hPts: THREE.Vector3[] = [];
      for (let j = 0; j <= 10; j++) {
        const tv = j / 10;
        const x = (tv - 0.5) * cW;
        const y = cSideY - 0.01 + Math.sin(tv * Math.PI) * (cTopY - cSideY);
        hPts.push(new THREE.Vector3(x, y, rz));
      }
      grp.add(
        new THREE.Mesh(track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hPts), 12, 0.016, 6, false)), darkWoodMat)
      );
      if (ri === 0 || ri === 3) {
        [-1, 1].forEach((side) => {
          const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.024, cSideY - 0.28, 7)), darkWoodMat);
          post.position.set(side * (cW * 0.48), (cSideY + 0.28) * 0.5, rz);
          grp.add(post);
          const collar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.028, 0.05, 8)), brassMat);
          collar.position.set(side * (cW * 0.48), cSideY - 0.02, rz);
          grp.add(collar);
        });
      }
    });
    // Small hanging brass bow lantern glowing gently
    const lant = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.045, 0.036, 0.095, 8)),
      track(new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.55, roughness: 0.2 }))
    );
    lant.position.set(0, cTopY - 0.09, cLen * 0.48);
    grp.add(lant);
  }

  // 9. Soft Waterline Contact Ripple Ring around the hull
  const rippleGeo = track(new THREE.RingGeometry(halfB * 0.88, halfB * 1.16, 26));
  rippleGeo.rotateX(-Math.PI / 2);
  rippleGeo.scale(1.0, 1.0, L / B);
  const rippleMat = track(
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.34, depthWrite: false })
  );
  const ripple = new THREE.Mesh(rippleGeo, rippleMat);
  ripple.position.y = -0.02;
  grp.add(ripple);

  // Subtle unused safeguard
  void hullDepth;
  return grp;
}

function createNeonSignTexture(
  title: string,
  subtitle: string,
  bgHex: string,
  accentHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 7;
    ctx.strokeRect(6, 6, 500, 116);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 40px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 256, 48);

    ctx.fillStyle = accentHex;
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(subtitle, 256, 92);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function createCityFacadeTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f8f8f6';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 16) {
      const off = (y / 16) % 2 === 0 ? 0 : 16;
      for (let x = -16; x < size; x += 32) {
        const v = 236 + (((x * 17 + y * 11) & 15) % 18);
        ctx.fillStyle = `rgb(${v},${v},${v - 2})`;
        ctx.fillRect(x + off + 1, y + 1, 30, 14);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.06)';
      ctx.fillRect(0, y, size, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 3);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function createAwningStripeTexture(accentHex: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    const col = `#${accentHex.toString(16).padStart(6, '0')}`;
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? col : '#fffbeb';
      ctx.fillRect(i * 16, 0, 16, 64);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, 56, 128, 8);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function createLakeBedTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Realistic Phewa bathymetry: warm pebbled sandy shallows graduating to deep glacial teal-navy
    const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.52);
    g.addColorStop(0.0, '#052236');
    g.addColorStop(0.45, '#083344');
    g.addColorStop(0.76, '#0e4f5c');
    g.addColorStop(0.91, '#2b6a64');
    g.addColorStop(1.0, '#7c6f52');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    // Subtle river-stone pebbles & sand ripples around shallow perimeter
    const pebblePalette = ['#57534e', '#78716c', '#a8a29e', '#44403c', '#3b5249', '#928162'];
    for (let i = 0; i < 650; i++) {
      const ang = (i * 2.39996) % (Math.PI * 2);
      const rad = size * (0.28 + ((i * 37) % 100) / 420);
      const px = size / 2 + Math.cos(ang) * rad;
      const py = size / 2 + Math.sin(ang) * rad;
      const rw = 2 + (i % 5) * 1.4;
      const rh = 1.6 + ((i * 3) % 4) * 1.1;
      ctx.fillStyle = pebblePalette[i % pebblePalette.length];
      ctx.globalAlpha = rad > size * 0.41 ? 0.55 : 0.25;
      ctx.beginPath();
      ctx.ellipse(px, py, rw, rh, (i * 0.7) % Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createLakeWaterTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Himalayan mirror lake gradient: luminous turquoise-cyan shallows to deep sapphire water
    const g = ctx.createRadialGradient(size / 2, size / 2, 24, size / 2, size / 2, size * 0.58);
    g.addColorStop(0, '#0369a1');
    g.addColorStop(0.55, '#0284c7');
    g.addColorStop(0.84, '#0891b2');
    g.addColorStop(1, '#0d9488');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    // Gentle wind-swept Himalayan ripples & sky sheen
    for (let i = 0; i < 190; i++) {
      const rx = (i * 67) % size;
      const ry = (i * 113) % size;
      const len = 28 + (i % 4) * 14;
      ctx.strokeStyle =
        i % 5 === 0
          ? 'rgba(240,249,255,0.34)'
          : i % 2 === 0
            ? 'rgba(186,230,253,0.22)'
            : 'rgba(103,232,249,0.20)';
      ctx.lineWidth = i % 5 === 0 ? 1.8 : 1.3;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + len * 0.5, ry - 4.5, rx + len, ry);
      ctx.stroke();
      if (rx + len > size) {
        ctx.beginPath();
        ctx.moveTo(rx - size, ry);
        ctx.quadraticCurveTo(rx - size + len * 0.5, ry - 4.5, rx - size + len, ry);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  tex.needsUpdate = true;
  return tex;
}

function createLakeCausticsTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(224,242,254,0.36)';
    for (let i = 0; i < 42; i++) {
      const cx = (i * 59) % size;
      const cy = (i * 97) % size;
      const r = 14 + (i % 5) * 8;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 1.3, r * 0.72, (i * 0.55) % Math.PI, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  tex.needsUpdate = true;
  return tex;
}

export interface PhewaBoatRig {
  id: number;
  label: string;
  group: THREE.Group;
  x: number;
  z: number;
  y: number;
  yaw: number;
  speed: number;
  homeX: number;
  homeZ: number;
  homeYaw: number;
  phase: number;
  isCruising: boolean;
  orbitRx: number;
  orbitRz: number;
  orbitSpeed: number;
  orbitAngle: number;
  orbitDir: number;
  riddenByPlayer: boolean;
  parkedByPlayer: boolean;
  wakeMesh: THREE.Mesh;
}

export interface CityViewZone {
  id: string;
  group: THREE.Group;
  detailGroup: THREE.Group;
  x: number;
  z: number;
  radius: number;
}

export interface AircraftBuildingBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  maxY: number;
}

export interface CityWorldRig {
  group: THREE.Group;
  districtZones: CityViewZone[];
  phewaBoats: PhewaBoatRig[];
  aircraftBuildings: AircraftBuildingBox[];
  trafficCurves: {
    westLoop: THREE.CatmullRomCurve3;
    northLoop: THREE.CatmullRomCurve3;
    eastLoop: THREE.CatmullRomCurve3;
    southLoop: THREE.CatmullRomCurve3;
    pokharaLalitpurLoop: THREE.CatmullRomCurve3;
    biratLoop: THREE.CatmullRomCurve3;
  };
  update: (elapsed: number, delta: number, isNightOrDusk: boolean, highDetail?: boolean) => void;
  dispose: () => void;
}

export function createCityWorld(
  obstacles: ObstacleBox[],
  isSoftwareGl: boolean
): CityWorldRig {
  const aircraftBuildings: AircraftBuildingBox[] = [];
  const group = new THREE.Group();
  const lalitpurGroup = new THREE.Group();
  const pokharaGroup = new THREE.Group();
  const suryaGroup = new THREE.Group();
  const biratGroup = new THREE.Group();
  const lalitpurDetail = new THREE.Group();
  const pokharaDetail = new THREE.Group();
  const suryaDetail = new THREE.Group();
  const biratDetail = new THREE.Group();
  lalitpurGroup.add(lalitpurDetail);
  pokharaGroup.add(pokharaDetail);
  suryaGroup.add(suryaDetail);
  biratGroup.add(biratDetail);
  const phewaLakeZoneGroup = new THREE.Group();
  const phewaLakeDetailGroup = new THREE.Group();
  phewaLakeZoneGroup.add(phewaLakeDetailGroup);
  group.add(lalitpurGroup, pokharaGroup, phewaLakeZoneGroup, suryaGroup, biratGroup);

  const districtZones: CityViewZone[] = [
    { id: 'lalitpur', group: lalitpurGroup, detailGroup: lalitpurDetail, x: -126, z: 65, radius: 44 },
    { id: 'pokhara', group: pokharaGroup, detailGroup: pokharaDetail, x: -166, z: -2, radius: 66 },
    {
      id: 'phewa_lake',
      group: phewaLakeZoneGroup,
      detailGroup: phewaLakeDetailGroup,
      x: PHEWA_LAKE.cx,
      z: PHEWA_LAKE.cz,
      radius: 175,
    },
    { id: 'suryanagar', group: suryaGroup, detailGroup: suryaDetail, x: 91, z: 72, radius: 46 },
    { id: 'birat', group: biratGroup, detailGroup: biratDetail, x: 274, z: 22, radius: 58 },
  ];

  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(res: T): T => {
    disposables.push(res);
    return res;
  };

  // Shared PBR Materials for Roads, Plazas, Towers & Landmarks
  const roadTexCanvas = document.createElement('canvas');
  roadTexCanvas.width = 256;
  roadTexCanvas.height = 256;
  const rCtx = roadTexCanvas.getContext('2d');
  if (rCtx) {
    // Seamless fine-grain asphalt matching the main East-West highway (#2d343e) with zero boxy polka dots!
    rCtx.fillStyle = '#2d343e';
    rCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 720; i++) {
      rCtx.fillStyle =
        i % 3 === 0
          ? 'rgba(72, 82, 96, 0.2)'
          : i % 2 === 0
            ? 'rgba(56, 65, 78, 0.16)'
            : 'rgba(28, 34, 42, 0.22)';
      rCtx.fillRect((i * 53) % 256, (i * 89) % 256, 1.5, 1.5);
    }
    // Crisp continuous off-white outer lane edge lines hugging BOTH sides of every curve
    rCtx.fillStyle = 'rgba(242, 236, 224, 0.8)';
    rCtx.fillRect(6, 0, 6, 256);
    rCtx.fillRect(244, 0, 6, 256);
    // Smooth UV-aligned dashed yellow centerline (bends mathematically perfectly along every curve!)
    rCtx.fillStyle = 'rgba(250, 204, 21, 0.92)';
    rCtx.fillRect(124, 18, 8, 92);
    rCtx.fillRect(124, 146, 8, 92);
  }
  const curvedRoadTex = track(new THREE.CanvasTexture(roadTexCanvas));
  curvedRoadTex.colorSpace = THREE.SRGBColorSpace;
  curvedRoadTex.wrapS = THREE.ClampToEdgeWrapping;
  curvedRoadTex.wrapT = THREE.RepeatWrapping;
  curvedRoadTex.repeat.set(1, 1);
  curvedRoadTex.anisotropy = isSoftwareGl ? 1 : 8;

  const curvedAsphaltMat = track(
    new THREE.MeshStandardMaterial({
      map: curvedRoadTex,
      roughness: 0.84,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  // Plain matching asphalt texture (no center dashes) for junctions & roundabouts so intersections blend seamlessly
  const juncAsphCanvas = document.createElement('canvas');
  juncAsphCanvas.width = 128;
  juncAsphCanvas.height = 128;
  const jaCtx = juncAsphCanvas.getContext('2d');
  if (jaCtx) {
    jaCtx.fillStyle = '#2d343e';
    jaCtx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 300; i++) {
      jaCtx.fillStyle = i % 2 === 0 ? 'rgba(68, 78, 92, 0.18)' : 'rgba(26, 32, 40, 0.2)';
      jaCtx.fillRect((i * 37) % 128, (i * 71) % 128, 1.5, 1.5);
    }
  }
  const juncAsphTex = track(new THREE.CanvasTexture(juncAsphCanvas));
  juncAsphTex.colorSpace = THREE.SRGBColorSpace;
  juncAsphTex.wrapS = THREE.RepeatWrapping;
  juncAsphTex.wrapT = THREE.RepeatWrapping;
  juncAsphTex.anisotropy = isSoftwareGl ? 1 : 8;

  const roundaboutAsphaltMat = track(
    new THREE.MeshStandardMaterial({
      map: juncAsphTex,
      roughness: 0.84,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
  );
  const roadShoulderMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x7c5040,
      roughness: 0.9,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    })
  );
  const dashMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.65,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    })
  );
  const whiteStripeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.75,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    })
  );

  const plazaBrickMat = track(new THREE.MeshStandardMaterial({ color: 0x9f7a68, roughness: 0.88 }));
  const plazaSlateMat = track(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.82 }));
  const darkTrimMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.55 }));
  const stoneMat = track(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.82 }));
  const terracottaMat = track(new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.78 }));
  const goldMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xb45309,
      emissiveIntensity: 0.25,
      roughness: 0.25,
      metalness: 0.86,
    })
  );
  const copperMat = track(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.35, metalness: 0.7 }));
  const woodMat = track(new THREE.MeshStandardMaterial({ color: 0x6b3e26, roughness: 0.76 }));
  const windowGlowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0xfef08a,
      emissiveIntensity: 0,
      roughness: 0.16,
      metalness: 0.32,
    })
  );
  const glassCurtainMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0,
      roughness: 0.14,
      metalness: 0.45,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
    })
  );
  const cityLampBulbMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfbbf24,
      emissiveIntensity: 0,
      roughness: 0.2,
    })
  );
  const spireBeaconMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 0,
      roughness: 0.2,
    })
  );
  const citySignMats: THREE.MeshStandardMaterial[] = [];
  const cityNightGlassMats: THREE.MeshStandardMaterial[] = [];

  // =========================================================================
  // 1. CURVED WINDING HIGHWAYS ("GUMAURO BATO") + CURBS + DASHES + STREETLAMPS
  // =========================================================================
  const buildCurvedRoadRibbon = (
    curve: THREE.CatmullRomCurve3,
    width: number,
    yBase: number,
    segments: number,
    isShoulder = false
  ): THREE.BufferGeometry => {
    const pos: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    let accDist = 0;

    // Pre-sample curve points and smooth vertex normals to prevent inner-curve kinks or bowtie twists
    const pts: THREE.Vector3[] = [];
    const tans: THREE.Vector3[] = [];
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      pts.push(curve.getPointAt(t));
      tans.push(curve.getTangentAt(t));
    }

    for (let i = 0; i <= segments; i++) {
      const pt = pts[i];
      if (i > 0) accDist += pt.distanceTo(pts[i - 1]);

      const tPrev = tans[Math.max(0, i - 1)];
      const tCurr = tans[i];
      const tNext = tans[Math.min(segments, i + 1)];
      const tx = tPrev.x * 0.25 + tCurr.x * 0.5 + tNext.x * 0.25;
      const tz = tPrev.z * 0.25 + tCurr.z * 0.5 + tNext.z * 0.25;
      const len = Math.hypot(tx, tz) || 1;
      const nx = -tz / len;
      const nz = tx / len;

      // Keep bridge segments neatly tucked inside arched stone parapets and cleanly proud of bridge deck
      const bridgeY = getCityBridgeFloorY(pt.x, pt.z);
      const halfW = bridgeY !== null ? Math.min(width * 0.5, 2.58) : width * 0.5;
      const y = bridgeY !== null ? bridgeY + (isShoulder ? -0.1 : 0.038) : yBase;

      pos.push(pt.x - nx * halfW, y, pt.z - nz * halfW);
      pos.push(pt.x + nx * halfW, y, pt.z + nz * halfW);

      const v = accDist * 0.22;
      uvs.push(0, v);
      uvs.push(1, v);

      if (i < segments) {
        const b = i * 2;
        indices.push(b, b + 1, b + 2);
        indices.push(b + 1, b + 3, b + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  };

  const dashPositions: { x: number; y: number; z: number; yaw: number }[] = [];
  const rawCityLampCandidates: { x: number; z: number; yaw: number }[] = [];

  const isPointNearRoundabout = (x: number, z: number, extra: number): boolean => {
    for (let i = 0; i < ROUNDABOUT_CENTERS.length; i++) {
      const rb = ROUNDABOUT_CENTERS[i];
      if (Math.hypot(x - rb.x, z - rb.z) < rb.outerR + extra) return true;
    }
    return false;
  };

  const isPointNearOtherRoad = (x: number, z: number, ownRoadIdx: number, extra: number): boolean => {
    for (let r = 0; r < WINDING_ROADS.length; r++) {
      if (r === ownRoadIdx) continue;
      const poly = ROAD_POLYLINES[r];
      const rad = WINDING_ROADS[r].width * 0.5 + extra;
      const radSq = rad * rad;
      for (let k = 0; k < poly.length - 1; k++) {
        if (distSqToSegment2D(x, z, poly[k][0], poly[k][1], poly[k + 1][0], poly[k + 1][1]) < radSq) {
          return true;
        }
      }
    }
    return false;
  };

  const isPointOnMainHighway = (x: number, z: number, extra: number): boolean => {
    const inWest = x >= -193 && x <= 36 + extra;
    const inEast = x >= 48.5 - extra && x <= 274 + extra;
    return (inWest || inEast) && Math.abs(z - 13.8) < 2.8 + extra;
  };

  const JUNCTION_CENTERS: [number, number][] = [
    [-190.5, 13.8],
    [-169, -25.5],
    [-169, 13.8],
    [-142, 13.8],
    [-74, 4],
    [-62, 13.8],
    [-56, 13.8],
    [-42, 13.8],
    [106, 13.8],
    [120, 13.8],
    [152, 13.8],
    [252, 46],
    [274, -14],
    [274, 13.8],
  ];

  const isPointNearJunction = (x: number, z: number, radius: number): boolean => {
    const rSq = radius * radius;
    for (let i = 0; i < JUNCTION_CENTERS.length; i++) {
      const dx = x - JUNCTION_CENTERS[i][0];
      const dz = z - JUNCTION_CENTERS[i][1];
      if (dx * dx + dz * dz < rSq) return true;
    }
    return false;
  };

  const sampledRoadClearPts: { x: number; z: number; minDist: number }[] = [];

  WINDING_ROADS.forEach((road, roadIdx) => {
    const curve = new THREE.CatmullRomCurve3(
      road.points.map(([x, z]) => new THREE.Vector3(x, 0, z)),
      Boolean(road.closed),
      'centripetal',
      0.5
    );
    const totalLen = curve.getLength();
    // High-density smooth segments (~0.6m each) eliminate blocky/faceted polygon bends!
    const segs = Math.max(48, Math.round(totalLen / (isSoftwareGl ? 1.1 : 0.6)));

    // Record dense curve samples so NO streetlamp ever spawns inside any road or curb shoulder
    const sampleCount = Math.max(18, Math.round(totalLen / 2.2));
    for (let s = 0; s <= sampleCount; s++) {
      const sp = curve.getPointAt(s / sampleCount);
      sampledRoadClearPts.push({ x: sp.x, z: sp.z, minDist: road.width * 0.5 + 0.92 });
    }

    // Unified smooth curb shoulder strictly below ALL asphalt surfaces (zero overlapping spikes!)
    const curbGeo = track(buildCurvedRoadRibbon(curve, road.width + 1.32, 0.011 + roadIdx * 0.0001, segs, true));
    const curbMesh = new THREE.Mesh(curbGeo, roadShoulderMat);
    curbMesh.receiveShadow = true;
    group.add(curbMesh);

    // Seamless curved asphalt ribbon with crisp UV-aligned edge lines & curved yellow center dashes
    const roadGeo = track(buildCurvedRoadRibbon(curve, road.width, 0.028 + roadIdx * 0.0005, segs, false));
    const roadMesh = new THREE.Mesh(roadGeo, curvedAsphaltMat);
    roadMesh.receiveShadow = true;
    roadMesh.renderOrder = 1;
    group.add(roadMesh);

    const lampStep = isSoftwareGl ? 28 : 20;
    const numLamps = Math.max(2, Math.floor(totalLen / lampStep));
    for (let l = 1; l < numLamps; l++) {
      const t = l / numLamps;
      const p = curve.getPointAt(t);
      if (getCityBridgeFloorY(p.x, p.z) !== null) continue;
      const tan = curve.getTangentAt(t);
      const len = Math.hypot(tan.x, tan.z) || 1;
      const nx = -tan.z / len;
      const nz = tan.x / len;
      const side = l % 2 === 0 ? 1 : -1;
      // Place poles cleanly OUTSIDE the terracotta shoulder curb so they never clip onto roads!
      const lx = p.x + nx * side * (road.width * 0.5 + 1.08);
      const lz = p.z + nz * side * (road.width * 0.5 + 1.08);
      rawCityLampCandidates.push({
        x: lx,
        z: lz,
        yaw: Math.atan2(-nx * side, -nz * side),
      });
    }
  });
  void dashPositions;

  // City lamp pools container (populated cleanly after buildings & props register obstacles)
  const cityLampPoolsGroup = new THREE.Group();
  cityLampPoolsGroup.visible = false;
  group.add(cityLampPoolsGroup);

  // Smooth high-segment paved asphalt junction aprons matching road color (#2d343e) cleanly
  const juncGeo = track(new THREE.CircleGeometry(3.85, 48));
  const juncCurbGeo = track(new THREE.CircleGeometry(4.48, 48));
  JUNCTION_CENTERS.forEach(([jx, jz]) => {
    // Keep straight south road edge & brick sidewalk crisp along the airport frontage (north-only loop merges)
    if (jz === 13.8 && (jx === 120 || jx === 152)) return;
    const jCurb = new THREE.Mesh(juncCurbGeo, roadShoulderMat);
    jCurb.rotation.x = -Math.PI / 2;
    jCurb.position.set(jx, 0.0115, jz);
    group.add(jCurb);
    const jAsphalt = new THREE.Mesh(juncGeo, roundaboutAsphaltMat);
    jAsphalt.rotation.x = -Math.PI / 2;
    jAsphalt.position.set(jx, 0.039, jz);
    jAsphalt.receiveShadow = true;
    jAsphalt.renderOrder = 1;
    group.add(jAsphalt);
  });

  // =========================================================================
  // 2. THREE GRANITE-CURBED CITY ROUNDABOUTS ("CHOWKS") WITH MONUMENTS
  // =========================================================================
  const buildRoundaboutChowk = (
    cx: number,
    cz: number,
    innerR: number,
    outerR: number,
    style: 'clocktower' | 'fountain' | 'globe',
    targetParent: THREE.Group = group
  ) => {
    const rb = new THREE.Group();
    rb.position.set(cx, 0, cz);

    // Smooth 72-segment outer shoulder curb ring
    const shoulder = new THREE.Mesh(
      track(new THREE.RingGeometry(innerR - 0.1, outerR + 0.78, 72)),
      roadShoulderMat
    );
    shoulder.rotation.x = -Math.PI / 2;
    shoulder.position.y = 0.012;
    rb.add(shoulder);

    // Smooth 72-segment asphalt ring matching curved highways seamlessly
    const ring = new THREE.Mesh(
      track(new THREE.RingGeometry(innerR, outerR, 72)),
      roundaboutAsphaltMat
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.042;
    ring.receiveShadow = true;
    ring.renderOrder = 1;
    rb.add(ring);

    // Dashed inner lane guide ring (flat plane geometry to avoid z-fighting)
    const midR = (innerR + outerR) * 0.5;
    const rbDashGeo = track(new THREE.PlaneGeometry(0.14, 1.35));
    rbDashGeo.rotateX(-Math.PI / 2);
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      const d = new THREE.Mesh(rbDashGeo, whiteStripeMat);
      d.position.set(Math.cos(a) * midR, 0.058, Math.sin(a) * midR);
      d.rotation.y = -a;
      d.renderOrder = 2;
      rb.add(d);
    }

    // Center landscaped traffic island
    const island = new THREE.Mesh(
      track(new THREE.CylinderGeometry(innerR - 0.15, innerR, 0.24, 28)),
      stoneMat
    );
    island.position.y = 0.12;
    island.receiveShadow = true;
    rb.add(island);

    const lawnTop = new THREE.Mesh(
      track(new THREE.CylinderGeometry(innerR - 0.48, innerR - 0.45, 0.05, 24)),
      track(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.88 }))
    );
    lawnTop.position.y = 0.25;
    rb.add(lawnTop);

    obstacles.push({
      minX: cx - (innerR - 0.25),
      maxX: cx + (innerR - 0.25),
      minZ: cz - (innerR - 0.25),
      maxZ: cz + (innerR - 0.25),
    });
    aircraftBuildings.push({
      minX: cx - 1.5,
      maxX: cx + 1.5,
      minZ: cz - 1.5,
      maxZ: cz + 1.5,
      maxY: style === 'clocktower' ? 7.1 : style === 'globe' ? 5.3 : 4.6,
    });

    if (style === 'clocktower') {
      // Lalitpur Heritage Ghanta Ghar Clocktower
      const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 0.9, 2.4)), stoneMat);
      plinth.position.y = 0.7;
      rb.add(plinth);
      const shaft = new THREE.Mesh(track(new THREE.BoxGeometry(1.65, 3.8, 1.65)), terracottaMat);
      shaft.position.y = 3.05;
      shaft.castShadow = true;
      rb.add(shaft);
      const dialMat = track(new THREE.MeshStandardMaterial({ color: 0xfefce8, emissive: 0xfde047, emissiveIntensity: 0.35 }));
      [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((ang) => {
        const dial = new THREE.Mesh(track(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 16)), dialMat);
        dial.rotation.x = Math.PI / 2;
        dial.rotation.z = ang;
        dial.position.set(Math.sin(ang) * 0.85, 4.15, Math.cos(ang) * 0.85);
        rb.add(dial);
      });
      const roof = new THREE.Mesh(track(new THREE.ConeGeometry(1.55, 1.45, 4)), copperMat);
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 5.65;
      rb.add(roof);
      const finial = new THREE.Mesh(track(new THREE.ConeGeometry(0.18, 0.65, 8)), goldMat);
      finial.position.y = 6.65;
      rb.add(finial);
    } else if (style === 'fountain') {
      // Surya Nagar Sleek Modern Starburst Fountain
      const pool = new THREE.Mesh(
        track(new THREE.CylinderGeometry(2.6, 2.8, 0.42, 20)),
        track(new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.32, roughness: 0.14 }))
      );
      pool.position.y = 0.45;
      rb.add(pool);
      const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.42, 0.65, 3.2, 12)), stoneMat);
      col.position.y = 2.05;
      rb.add(col);
      const ringArch = new THREE.Mesh(track(new THREE.TorusGeometry(1.05, 0.11, 8, 24)), goldMat);
      ringArch.position.y = 4.1;
      rb.add(ringArch);
      const orb = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.42, 0)), glassCurtainMat);
      orb.position.y = 4.1;
      rb.add(orb);
    } else {
      // Birat Metro Illuminated Monument Arch & Golden Sphere
      const plinth = new THREE.Mesh(track(new THREE.CylinderGeometry(1.8, 2.1, 0.65, 16)), darkTrimMat);
      plinth.position.y = 0.55;
      rb.add(plinth);
      [-0.85, 0.85].forEach((px) => {
        const leg = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 3.8, 0.28)), stoneMat);
        leg.position.set(px, 2.75, 0);
        leg.rotation.z = px > 0 ? 0.18 : -0.18;
        rb.add(leg);
      });
      const ringTop = new THREE.Mesh(track(new THREE.TorusGeometry(0.95, 0.12, 8, 24)), copperMat);
      ringTop.position.y = 4.7;
      rb.add(ringTop);
      const globe = new THREE.Mesh(track(new THREE.SphereGeometry(0.52, 14, 12)), glassCurtainMat);
      globe.position.y = 4.7;
      rb.add(globe);
    }

    targetParent.add(rb);
  };

  buildRoundaboutChowk(-124, 64, 4.8, 10.6, 'clocktower', lalitpurGroup);
  buildRoundaboutChowk(92, 64, 4.8, 10.6, 'fountain', suryaGroup);
  buildRoundaboutChowk(274, 34, 4.6, 10.2, 'globe', biratGroup);

  // =========================================================================
  // 3. TWO NEW ARCHED STONE BRIDGES ACROSS KHOLA RIVER (z = -36 & z = 56)
  // =========================================================================
  const buildExtraRiverBridge = (centerZ: number) => {
    const bridge = new THREE.Group();
    const deckMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.82 }));
    const segs = 14;
    for (let i = 0; i < segs; i++) {
      const t0 = i / segs;
      const t1 = (i + 1) / segs;
      const tm = (t0 + t1) * 0.5;
      const x0 = 36.0 + t0 * 13.0;
      const x1 = 36.0 + t1 * 13.0;
      const y0 = Math.sin(t0 * Math.PI) * 0.44;
      const y1 = Math.sin(t1 * Math.PI) * 0.44;
      const segLen = Math.hypot(x1 - x0, y1 - y0) + 0.05;
      const ang = Math.atan2(y1 - y0, x1 - x0);

      const deckSeg = new THREE.Mesh(track(new THREE.BoxGeometry(segLen, 0.14, 5.7)), deckMat);
      deckSeg.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5 - 0.04, centerZ);
      deckSeg.rotation.z = ang;
      deckSeg.receiveShadow = true;
      bridge.add(deckSeg);

      [-2.82, 2.82].forEach((dz) => {
        const curb = new THREE.Mesh(
          track(new THREE.BoxGeometry(segLen, 0.46, 0.24)),
          i % 2 === 0 ? stoneMat : terracottaMat
        );
        curb.position.set((x0 + x1) * 0.5, Math.sin(tm * Math.PI) * 0.44 + 0.22, centerZ + dz);
        curb.rotation.z = ang;
        bridge.add(curb);
      });
    }
    [
      [36.0, centerZ - 2.85],
      [49.0, centerZ - 2.85],
      [36.0, centerZ + 2.85],
      [49.0, centerZ + 2.85],
    ].forEach(([bx, bz]) => {
      const pillar = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.95, 0.55)), stoneMat);
      pillar.position.set(bx, 0.475, bz);
      bridge.add(pillar);
      const cap = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.14, 0.68)), copperMat);
      cap.position.set(bx, 1.0, bz);
      bridge.add(cap);
    });
    obstacles.push(
      { minX: 36.2, maxX: 48.8, minZ: centerZ - 2.94, maxZ: centerZ - 2.68 },
      { minX: 36.2, maxX: 48.8, minZ: centerZ + 2.68, maxZ: centerZ + 2.94 }
    );
    group.add(bridge);
  };
  buildExtraRiverBridge(-36.0);
  buildExtraRiverBridge(56.0);

  // =========================================================================
  // 4. HUGE PHEWA TAAL (96m x 64m) + TAL BARAHI ISLAND TEMPLE + PIERS + FLEET
  // =========================================================================
  const lakeBedTex = track(createLakeBedTexture());
  const lakeTex = track(createLakeWaterTexture());
  const lakeCausticsTex = track(createLakeCausticsTexture());
  const lakeGroup = new THREE.Group();
  lakeGroup.position.set(PHEWA_LAKE.cx, 0, PHEWA_LAKE.cz);

  // Outer natural sandy-pebble beach shelf wrapping the entire basin
  const sandShore = new THREE.Mesh(
    track(new THREE.CircleGeometry(1, 64)),
    track(new THREE.MeshStandardMaterial({ color: 0xb8a37e, roughness: 0.96 }))
  );
  sandShore.rotation.x = -Math.PI / 2;
  sandShore.scale.set(PHEWA_LAKE.rx + 2.6, PHEWA_LAKE.rz + 2.6, 1);
  sandShore.position.y = 0.008;
  sandShore.receiveShadow = true;
  lakeGroup.add(sandShore);

  // Textured pebbled-to-deep-teal bathymetry lakebed
  const lakeBed = new THREE.Mesh(
    track(new THREE.CircleGeometry(1, 64)),
    track(new THREE.MeshStandardMaterial({ map: lakeBedTex, roughness: 0.92 }))
  );
  lakeBed.rotation.x = -Math.PI / 2;
  lakeBed.scale.set(PHEWA_LAKE.rx + 0.9, PHEWA_LAKE.rz + 0.9, 1);
  lakeBed.position.y = 0.018;
  lakeBed.receiveShadow = true;
  lakeGroup.add(lakeBed);

  // Subtle stone promenade curb ring around the waterfront
  const shoreRing = new THREE.Mesh(
    track(new THREE.RingGeometry(0.995, 1.032, 64)),
    stoneMat
  );
  shoreRing.rotation.x = -Math.PI / 2;
  shoreRing.scale.set(PHEWA_LAKE.rx, PHEWA_LAKE.rz, 1);
  shoreRing.position.y = 0.036;
  lakeGroup.add(shoreRing);

  // Translucent shimmering glacial turquoise-to-sapphire water surface
  const lakeSurface = new THREE.Mesh(
    track(new THREE.CircleGeometry(1, 64)),
    track(
      new THREE.MeshStandardMaterial({
        map: lakeTex,
        color: 0x7dd3fc,
        emissive: 0x0284c7,
        emissiveIntensity: 0.14,
        roughness: 0.1,
        metalness: 0.34,
        transparent: true,
        opacity: 0.66,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      })
    )
  );
  lakeSurface.rotation.x = -Math.PI / 2;
  lakeSurface.scale.set(PHEWA_LAKE.rx, PHEWA_LAKE.rz, 1);
  lakeSurface.position.y = 0.105;
  lakeSurface.renderOrder = 2;
  lakeGroup.add(lakeSurface);

  // Drifting sunlit caustic shimmer layer over the water
  const lakeCaustics = new THREE.Mesh(
    track(new THREE.CircleGeometry(1, 64)),
    track(
      new THREE.MeshBasicMaterial({
        map: lakeCausticsTex,
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.24,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
  );
  lakeCaustics.rotation.x = -Math.PI / 2;
  lakeCaustics.scale.set(PHEWA_LAKE.rx - 0.8, PHEWA_LAKE.rz - 0.8, 1);
  lakeCaustics.position.y = 0.118;
  lakeCaustics.renderOrder = 3;
  lakeGroup.add(lakeCaustics);

  // --- ICONIC TAL BARAHI ISLAND & 2-TIER NEPALI PAGODA TEMPLE (Lake Centerpiece!) ---
  const islandGroup = new THREE.Group();
  islandGroup.position.set(4.0, 0, -2.0);
  const islandWallMat = track(new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.86 }));
  const islandBrickMat = track(new THREE.MeshStandardMaterial({ color: 0xa14933, roughness: 0.82 }));
  const islandCopperMat = track(new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.42, metalness: 0.35 }));
  const islandGoldMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.88 }));
  const islandFoliageMat = track(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.82 }));
  const islandFoliageLightMat = track(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.8 }));
  const templeDiyoMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.2,
      roughness: 0.2,
    })
  );

  // Raised stone retaining wall island oval (14m x 10.6m)
  const islandBase = new THREE.Mesh(track(new THREE.CylinderGeometry(6.8, 7.6, 0.72, 28)), islandWallMat);
  islandBase.scale.set(1.04, 1, 0.78);
  islandBase.position.y = 0.28;
  islandBase.receiveShadow = true;
  islandBase.castShadow = true;
  islandGroup.add(islandBase);

  // Brick courtyard paving top
  const islandDeck = new THREE.Mesh(track(new THREE.CylinderGeometry(6.45, 6.45, 0.12, 28)), islandBrickMat);
  islandDeck.scale.set(1.04, 1, 0.78);
  islandDeck.position.y = 0.66;
  islandDeck.receiveShadow = true;
  islandGroup.add(islandDeck);

  // Stone perimeter parapet wall posts around island rim
  for (let i = 0; i < 16; i++) {
    if (i === 12 || i === 13) continue; // Boat jetty entrance on NE side
    const a = (i / 16) * Math.PI * 2;
    const rx = 6.35 * 1.04;
    const rz = 6.35 * 0.78;
    const bollard = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.17, 0.56, 8)), islandWallMat);
    bollard.position.set(Math.cos(a) * rx, 0.94, Math.sin(a) * rz);
    islandGroup.add(bollard);
    if (i % 4 === 0) {
      const lamp = new THREE.Mesh(track(new THREE.SphereGeometry(0.12, 8, 8)), templeDiyoMat);
      lamp.position.set(Math.cos(a) * rx, 1.32, Math.sin(a) * rz);
      islandGroup.add(lamp);
    }
  }

  // Island Boat Landing Jetty (north-east side facing Main Boating Ghat)
  const islandJetty = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.16, 4.4)), woodMat);
  islandJetty.position.set(0.0, 0.36, -6.2);
  islandJetty.receiveShadow = true;
  islandGroup.add(islandJetty);
  [-1.05, 1.05].forEach((jx) => {
    [-7.9, -6.1, -4.6].forEach((jz) => {
      const jp = new THREE.Mesh(track(new THREE.CylinderGeometry(0.075, 0.09, 0.86, 7)), woodMat);
      jp.position.set(jx, 0.34, jz);
      islandGroup.add(jp);
    });
  });

  // Two-tier Nepali Pagoda Temple (Tal Barahi Mandir)
  const mandirGrp = new THREE.Group();
  mandirGrp.position.set(0, 0.72, 0.3);
  const plinth1 = new THREE.Mesh(track(new THREE.BoxGeometry(4.6, 0.42, 4.2)), stoneMat);
  plinth1.position.y = 0.21;
  mandirGrp.add(plinth1);
  const plinth2 = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 0.3, 3.4)), islandBrickMat);
  plinth2.position.y = 0.56;
  mandirGrp.add(plinth2);

  // Lower carved sanctuary & pillars
  const sanctum = new THREE.Mesh(track(new THREE.BoxGeometry(2.75, 2.3, 2.45)), islandBrickMat);
  sanctum.position.y = 1.85;
  sanctum.castShadow = true;
  mandirGrp.add(sanctum);
  const doorway = new THREE.Mesh(track(new THREE.BoxGeometry(0.92, 1.45, 0.14)), islandGoldMat);
  doorway.position.set(0, 1.45, -1.24);
  mandirGrp.add(doorway);
  [-1.55, 0, 1.55].forEach((px) => {
    [-1.4, 1.4].forEach((pz) => {
      if (px === 0 && pz < 0) return;
      const pil = new THREE.Mesh(track(new THREE.CylinderGeometry(0.09, 0.11, 2.15, 8)), woodMat);
      pil.position.set(px, 1.78, pz);
      mandirGrp.add(pil);
    });
  });

  // Lower Tier Pagoda Roof
  const roof1 = new THREE.Mesh(track(new THREE.ConeGeometry(3.55, 1.38, 4)), islandCopperMat);
  roof1.rotation.y = Math.PI / 4;
  roof1.scale.set(1.06, 1, 0.96);
  roof1.position.y = 3.52;
  roof1.castShadow = true;
  mandirGrp.add(roof1);
  const eaveGold1 = new THREE.Mesh(track(new THREE.BoxGeometry(4.95, 0.11, 4.45)), islandGoldMat);
  eaveGold1.position.y = 2.9;
  mandirGrp.add(eaveGold1);

  // Upper Story & Upper Tier Pagoda Roof
  const upperStory = new THREE.Mesh(track(new THREE.BoxGeometry(1.95, 1.25, 1.75)), islandBrickMat);
  upperStory.position.y = 4.42;
  mandirGrp.add(upperStory);
  const roof2 = new THREE.Mesh(track(new THREE.ConeGeometry(2.55, 1.32, 4)), islandCopperMat);
  roof2.rotation.y = Math.PI / 4;
  roof2.scale.set(1.06, 1, 0.96);
  roof2.position.y = 5.56;
  roof2.castShadow = true;
  mandirGrp.add(roof2);
  const eaveGold2 = new THREE.Mesh(track(new THREE.BoxGeometry(3.55, 0.09, 3.2)), islandGoldMat);
  eaveGold2.position.y = 4.96;
  mandirGrp.add(eaveGold2);

  // Gleaming Golden Gajur Spire
  const gajurBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.42, 0.34, 10)), islandGoldMat);
  gajurBase.position.y = 6.32;
  mandirGrp.add(gajurBase);
  const gajurTip = new THREE.Mesh(track(new THREE.ConeGeometry(0.18, 1.15, 10)), islandGoldMat);
  gajurTip.position.y = 7.02;
  mandirGrp.add(gajurTip);
  const gajurOrb = new THREE.Mesh(track(new THREE.SphereGeometry(0.19, 10, 10)), islandGoldMat);
  gajurOrb.position.y = 6.62;
  mandirGrp.add(gajurOrb);

  islandGroup.add(mandirGrp);

  // Sacred Peepal Trees & Brass Bell on Tal Barahi Island
  [
    { tx: -4.2, tz: 0.4, sc: 1.05 },
    { tx: 4.3, tz: 0.8, sc: 0.96 },
    { tx: -3.6, tz: -2.4, sc: 0.78 },
  ].forEach((tr, ti) => {
    const tTrunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14 * tr.sc, 0.24 * tr.sc, 2.2 * tr.sc, 7)), woodMat);
    tTrunk.position.set(tr.tx, 0.72 + 1.1 * tr.sc, tr.tz);
    tTrunk.castShadow = true;
    islandGroup.add(tTrunk);
    const cMat = ti % 2 === 0 ? islandFoliageMat : islandFoliageLightMat;
    const c1 = new THREE.Mesh(track(new THREE.DodecahedronGeometry(1.35 * tr.sc, 1)), cMat);
    c1.position.set(tr.tx, 0.72 + 2.6 * tr.sc, tr.tz);
    c1.castShadow = true;
    islandGroup.add(c1);
    const c2 = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.95 * tr.sc, 1)), islandFoliageLightMat);
    c2.position.set(tr.tx + 0.55 * tr.sc, 0.72 + 3.05 * tr.sc, tr.tz - 0.35 * tr.sc);
    islandGroup.add(c2);
  });

  // Brass Temple Bell Frame in Courtyard
  [-0.55, 0.55].forEach((bx) => {
    const bp = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.065, 2.0, 6)), woodMat);
    bp.position.set(2.85 + bx, 1.72, -2.55);
    islandGroup.add(bp);
  });
  const bellBeam = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 0.12, 0.12)), woodMat);
  bellBeam.position.set(2.85, 2.68, -2.55);
  islandGroup.add(bellBeam);
  const bell = new THREE.Mesh(track(new THREE.ConeGeometry(0.24, 0.38, 10)), islandGoldMat);
  bell.position.set(2.85, 2.38, -2.55);
  islandGroup.add(bell);

  lakeGroup.add(islandGroup);
  // Keep players and aircraft from clipping through Tal Barahi Island Temple
  obstacles.push({
    minX: PHEWA_LAKE.cx + 4.0 - 2.3,
    maxX: PHEWA_LAKE.cx + 4.0 + 2.3,
    minZ: PHEWA_LAKE.cz - 2.0 - 1.85,
    maxZ: PHEWA_LAKE.cz - 2.0 + 2.45,
  });
  aircraftBuildings.push({
    minX: PHEWA_LAKE.cx + 4.0 - 2.6,
    maxX: PHEWA_LAKE.cx + 4.0 + 2.6,
    minZ: PHEWA_LAKE.cz - 2.0 - 2.2,
    maxZ: PHEWA_LAKE.cz - 2.0 + 2.6,
    maxY: 7.5,
  });

  // --- DUAL SCENIC WOODEN BOATING PIERS ---
  const addLakePier = (px: number, pz: number, w: number, len: number, alongZ: boolean) => {
    const pDeck = new THREE.Mesh(track(new THREE.BoxGeometry(alongZ ? w : len, 0.18, alongZ ? len : w)), woodMat);
    pDeck.position.set(px, 0.24, pz);
    pDeck.receiveShadow = true;
    lakeGroup.add(pDeck);

    const steps = 4;
    for (let s = 0; s < steps; s++) {
      const f = -0.45 + (s / (steps - 1)) * 0.9;
      [-w * 0.44, w * 0.44].forEach((side) => {
        const postX = alongZ ? px + side : px + f * len;
        const postZ = alongZ ? pz + f * len : pz + side;
        const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.1, 0.86, 7)), woodMat);
        post.position.set(postX, 0.42, postZ);
        lakeGroup.add(post);
        if (s === 0 || s === steps - 1) {
          const glow = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 7, 7)), templeDiyoMat);
          glow.position.set(postX, 0.9, postZ);
          lakeGroup.add(glow);
        }
        const wx = PHEWA_LAKE.cx + postX;
        const wz = PHEWA_LAKE.cz + postZ;
        obstacles.push({ minX: wx - 0.14, maxX: wx + 0.14, minZ: wz - 0.14, maxZ: wz + 0.14 });
      });
    }
  };

  // North-East Main Boating Ghat Pier (connects directly from Pokhara promenade at z=22 into deep water!)
  addLakePier(34.0, -49.0, 3.6, 22.0, true);
  // T-head mooring dock at the end of Main Ghat Pier (world x=-200, z=44)
  addLakePier(34.0, -38.0, 2.6, 14.0, false);
  // West Lakeside Viewpoint Pier (world x=-300, z=78)
  addLakePier(-66.0, -4.0, 2.8, 13.5, false);

  // --- FLEET OF 7 RIDEABLE, WATER-LOCKED ROOMY REALISTIC NEPALI DOONGA BOATS ---
  const phewaBoats: PhewaBoatRig[] = [];
  const boatWakeGeo = track(new THREE.RingGeometry(0.65, 1.35, 18, 1, Math.PI * 0.62, Math.PI * 0.76));
  boatWakeGeo.rotateX(-Math.PI / 2);
  const boatWakeMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );

  // 4 larger moored boats strictly inside Phewa Lake water right beside the wooden piers
  [
    { bx: 29.0, bz: -33.2, rot: 0.25, col: 0xdc2626, stripe: 0xfef3c7, name: 'PHEWA · 01', ph: 0.3 },
    { bx: 39.2, bz: -33.2, rot: -0.22, col: 0xd97706, stripe: 0xfef9c3, name: 'MACHHA · 02', ph: 2.1 },
    { bx: 24.5, bz: -39.2, rot: 1.48, col: 0x0f766e, stripe: 0xe0f2fe, name: 'TAAL · 03', ph: 3.8 },
    { bx: -57.2, bz: -0.4, rot: 0.95, col: 0x2563eb, stripe: 0xeff6ff, name: 'SARANG · 04', ph: 5.0 },
  ].forEach((bt, idx) => {
    const safe = clampToPhewaLakeWater(PHEWA_LAKE.cx + bt.bx, PHEWA_LAKE.cz + bt.bz, 4.8);
    const localX = safe.x - PHEWA_LAKE.cx;
    const localZ = safe.z - PHEWA_LAKE.cz;
    const bGrp = createDetailedNepaliBoat(track, {
      hullColor: bt.col,
      accentColor: 0xfbbf24,
      woodColor: 0x6b3b1e,
      canopy: true,
      canopyStripeColor: bt.col,
      canopyCreamColor: bt.stripe,
      label: bt.name,
      hasBasket: false,
      length: 5.05,
      beam: 1.76,
    });
    const wakeMesh = new THREE.Mesh(boatWakeGeo, boatWakeMat);
    wakeMesh.position.set(0, -0.055, -2.35);
    wakeMesh.visible = false;
    bGrp.add(wakeMesh);
    bGrp.position.set(localX, 0.175, localZ);
    bGrp.rotation.y = bt.rot;
    lakeGroup.add(bGrp);
    phewaBoats.push({
      id: idx + 1,
      label: bt.name,
      group: bGrp,
      x: safe.x,
      z: safe.z,
      y: 0.175,
      yaw: bt.rot,
      speed: 0,
      homeX: safe.x,
      homeZ: safe.z,
      homeYaw: bt.rot,
      phase: bt.ph,
      isCruising: false,
      orbitRx: 0,
      orbitRz: 0,
      orbitSpeed: 0,
      orbitAngle: 0,
      orbitDir: 1,
      riddenByPlayer: false,
      parkedByPlayer: false,
      wakeMesh,
    });
  });

  // 3 actively cruising spacious tourist Doonga boats gliding across the huge lake around Tal Barahi Island!
  [
    { rx: 24.5, rz: 19.0, speed: 0.088, angle0: 0.4, dir: 1, col: 0xe11d48, stripe: 0xfff1f2, name: 'BARAHI · 05', ph: 0.9 },
    { rx: 36.5, rz: 28.0, speed: 0.068, angle0: 2.5, dir: -1, col: 0x0284c7, stripe: 0xf0f9ff, name: 'ANNAPURNA · 06', ph: 2.8 },
    { rx: 49.0, rz: 37.5, speed: 0.056, angle0: 4.7, dir: 1, col: 0x16a34a, stripe: 0xf0fdf4, name: 'HIMAL · 08', ph: 4.4 },
  ].forEach((bt, idx) => {
    const startWX = TAL_BARAHI_ISLAND.cx + Math.cos(bt.angle0) * bt.rx;
    const startWZ = TAL_BARAHI_ISLAND.cz + Math.sin(bt.angle0) * bt.rz;
    const safe = clampToPhewaLakeWater(startWX, startWZ, 5.2);
    const localX = safe.x - PHEWA_LAKE.cx;
    const localZ = safe.z - PHEWA_LAKE.cz;
    const tx = -Math.sin(bt.angle0) * bt.rx * bt.dir;
    const tz = Math.cos(bt.angle0) * bt.rz * bt.dir;
    const startYaw = Math.atan2(tx, tz);
    const bGrp = createDetailedNepaliBoat(track, {
      hullColor: bt.col,
      accentColor: 0xfbbf24,
      woodColor: 0x6b3b1e,
      canopy: true,
      canopyStripeColor: bt.col,
      canopyCreamColor: bt.stripe,
      label: bt.name,
      hasBasket: true,
      length: 5.25,
      beam: 1.84,
    });
    const wakeMesh = new THREE.Mesh(boatWakeGeo, boatWakeMat);
    wakeMesh.position.set(0, -0.055, -2.45);
    bGrp.add(wakeMesh);
    bGrp.position.set(localX, 0.175, localZ);
    bGrp.rotation.y = startYaw;
    lakeGroup.add(bGrp);
    phewaBoats.push({
      id: 5 + idx,
      label: bt.name,
      group: bGrp,
      x: safe.x,
      z: safe.z,
      y: 0.175,
      yaw: startYaw,
      speed: bt.speed * bt.rx,
      homeX: safe.x,
      homeZ: safe.z,
      homeYaw: startYaw,
      phase: bt.ph,
      isCruising: true,
      orbitRx: bt.rx,
      orbitRz: bt.rz,
      orbitSpeed: bt.speed,
      orbitAngle: bt.angle0,
      orbitDir: bt.dir,
      riddenByPlayer: false,
      parkedByPlayer: false,
      wakeMesh,
    });
  });

  // --- SHORELINE GRANITE BOULDERS, CATTAIL REEDS & LOTUS LILY PADS ---
  const lakeBoulderMat = track(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92 }));
  const reedStalkMat = track(new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.85 }));
  const reedHeadMat = track(new THREE.MeshStandardMaterial({ color: 0x5c2d12, roughness: 0.95 }));
  const lilyPadMat = track(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.68 }));
  const lotusPinkMat = track(new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.55 }));

  const boulderAngles = [0.22, 0.55, 0.92, 1.35, 1.82, 2.25, 2.68, 3.05, 3.45, 3.85, 4.18, 4.55, 5.95];
  const boulderGeo = track(new THREE.DodecahedronGeometry(1, 1));
  boulderAngles.forEach((a, bi) => {
    const rFactor = 0.985 + (bi % 3) * 0.02;
    const bx = Math.cos(a) * PHEWA_LAKE.rx * rFactor;
    const bz = Math.sin(a) * PHEWA_LAKE.rz * rFactor;
    const sc = 0.65 + (bi % 4) * 0.28;
    const rock = new THREE.Mesh(boulderGeo, lakeBoulderMat);
    rock.position.set(bx, sc * 0.26, bz);
    rock.scale.set(sc * 1.25, sc * 0.62, sc * 0.95);
    rock.rotation.set(bi * 0.4, bi * 1.1, 0);
    phewaLakeDetailGroup.add(rock);
  });

  // Cattail reeds in natural marshy bays (West, South & East corners)
  const reedGeo = track(new THREE.CylinderGeometry(0.022, 0.036, 1.15, 5));
  const reedTipGeo = track(new THREE.CylinderGeometry(0.048, 0.048, 0.24, 6));
  const reedBays = [0.7, 1.1, 1.65, 2.1, 2.55, 2.9, 3.4, 3.8];
  reedBays.forEach((a, ri) => {
    const baseX = Math.cos(a) * (PHEWA_LAKE.rx - 1.2);
    const baseZ = Math.sin(a) * (PHEWA_LAKE.rz - 1.2);
    for (let k = 0; k < 5; k++) {
      const ox = ((k * 37 + ri * 11) % 10 - 5) * 0.42;
      const oz = ((k * 53 + ri * 7) % 10 - 5) * 0.42;
      const stalk = new THREE.Mesh(reedGeo, reedStalkMat);
      stalk.position.set(baseX + ox, 0.56, baseZ + oz);
      stalk.rotation.z = (k - 2) * 0.07;
      phewaLakeDetailGroup.add(stalk);
      if (k % 2 === 0) {
        const tip = new THREE.Mesh(reedTipGeo, reedHeadMat);
        tip.position.set(baseX + ox - (k - 2) * 0.04, 1.04, baseZ + oz);
        phewaLakeDetailGroup.add(tip);
      }
    }
  });

  // Floating lotus lily pads & pink lotus blossoms in calm lakeside coves
  const padGeo = track(new THREE.CircleGeometry(0.46, 10, 0.25, Math.PI * 1.82));
  const lotusGeo = track(new THREE.ConeGeometry(0.18, 0.24, 6));
  const lilyClusters = [
    { cx: -42, cz: 26 },
    { cx: -48, cz: -22 },
    { cx: -18, cz: 38 },
    { cx: 24, cz: 32 },
    { cx: 48, cz: 10 },
    { cx: -10, cz: -14 },
    { cx: 34, cz: -20 },
    { cx: -28, cz: -38 },
  ];
  lilyClusters.forEach((cl, ci) => {
    for (let p = 0; p < 5; p++) {
      const px = cl.cx + Math.cos(p * 1.3 + ci) * 1.45;
      const pz = cl.cz + Math.sin(p * 1.7 + ci) * 1.25;
      const pad = new THREE.Mesh(padGeo, lilyPadMat);
      pad.rotation.x = -Math.PI / 2;
      pad.rotation.z = p * 1.1;
      pad.scale.setScalar(0.75 + (p % 3) * 0.25);
      pad.position.set(px, 0.125, pz);
      phewaLakeDetailGroup.add(pad);
      if (p % 2 === 0) {
        const bloom = new THREE.Mesh(lotusGeo, lotusPinkMat);
        bloom.rotation.x = Math.PI;
        bloom.position.set(px, 0.21, pz);
        phewaLakeDetailGroup.add(bloom);
      }
    }
  });

  // --- 24 REALISTIC SCULPTED HIMALAYAN LAKE FISH (Golden Mahseer, Rainbow Trout, Royal Koi) ---
  const createLakeFishTexture = (species: 'mahseer' | 'trout' | 'koi'): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 0, 128);
      if (species === 'mahseer') {
        grad.addColorStop(0.0, '#78350f');
        grad.addColorStop(0.32, '#d97706');
        grad.addColorStop(0.62, '#fbbf24');
        grad.addColorStop(1.0, '#fef3c7');
      } else if (species === 'trout') {
        grad.addColorStop(0.0, '#1e3a5f');
        grad.addColorStop(0.35, '#475569');
        grad.addColorStop(0.55, '#fb7185');
        grad.addColorStop(0.8, '#cbd5e1');
        grad.addColorStop(1.0, '#f8fafc');
      } else {
        grad.addColorStop(0.0, '#f8fafc');
        grad.addColorStop(0.55, '#fff7ed');
        grad.addColorStop(1.0, '#e2e8f0');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 128);

      // Delicate fish scale diamond shimmer pattern
      ctx.strokeStyle =
        species === 'mahseer'
          ? 'rgba(255,247,205,0.34)'
          : species === 'trout'
            ? 'rgba(224,242,254,0.28)'
            : 'rgba(254,202,202,0.25)';
      ctx.lineWidth = 1.2;
      for (let sy = 8; sy < 118; sy += 12) {
        for (let sx = 0; sx < 256; sx += 16) {
          const ox = ((sy / 12) % 2) * 8;
          ctx.beginPath();
          ctx.arc(sx + ox, sy, 8, -0.7, 0.7);
          ctx.stroke();
        }
      }

      if (species === 'trout') {
        // Dark trout speckles across dorsal back & upper flank
        ctx.fillStyle = 'rgba(15,23,42,0.62)';
        for (let i = 0; i < 48; i++) {
          const px = (i * 41) % 256;
          const py = 10 + ((i * 23) % 52);
          ctx.beginPath();
          ctx.arc(px, py, 1.8 + (i % 2) * 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (species === 'koi') {
        // Authentic Kohaku vermilion-red patches + black Sanke ink accents
        ctx.fillStyle = '#dc2626';
        [
          [42, 40, 32, 22],
          [122, 34, 42, 26],
          [206, 46, 28, 22],
        ].forEach(([cx, cy, rx, ry]) => {
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, ry, 0.25, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = '#1e293b';
        [
          [82, 52, 11, 7],
          [168, 42, 14, 9],
        ].forEach(([cx, cy, rx, ry]) => {
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, ry, -0.2, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // Subtle operculum gill cover curve near nose (+Z side)
      ctx.strokeStyle = 'rgba(30,41,59,0.5)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(198, 64, 24, Math.PI * 0.72, Math.PI * 1.28);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  // Sculpted contoured Himalayan fish body (LatheGeometry, +Z nose)
  const lakeFishPts = [
    new THREE.Vector2(0.0, -0.34),
    new THREE.Vector2(0.036, -0.26),
    new THREE.Vector2(0.088, -0.12),
    new THREE.Vector2(0.118, 0.04),
    new THREE.Vector2(0.106, 0.19),
    new THREE.Vector2(0.056, 0.29),
    new THREE.Vector2(0.0, 0.35),
  ];
  const lakeFishBodyGeo = track(new THREE.LatheGeometry(lakeFishPts, 14));
  lakeFishBodyGeo.rotateX(Math.PI / 2);
  lakeFishBodyGeo.scale(0.46, 0.94, 1.0);

  // Swept dorsal fin
  const lDorsalShape = new THREE.Shape();
  lDorsalShape.moveTo(0, 0);
  lDorsalShape.lineTo(-0.08, 0.13);
  lDorsalShape.lineTo(-0.24, 0.07);
  lDorsalShape.lineTo(-0.22, 0);
  lDorsalShape.closePath();
  const lakeDorsalGeo = track(new THREE.ShapeGeometry(lDorsalShape));
  lakeDorsalGeo.rotateY(Math.PI / 2);

  // Forked caudal tail fin
  const lTailShape = new THREE.Shape();
  lTailShape.moveTo(0, 0);
  lTailShape.lineTo(0.16, -0.19);
  lTailShape.lineTo(0.06, -0.13);
  lTailShape.lineTo(0, -0.21);
  lTailShape.lineTo(-0.06, -0.13);
  lTailShape.lineTo(-0.16, -0.19);
  lTailShape.closePath();
  const lakeTailGeo = track(new THREE.ShapeGeometry(lTailShape));
  lakeTailGeo.rotateY(Math.PI / 2);
  lakeTailGeo.rotateX(Math.PI / 2);

  // Angled paired pectoral & pelvic fins
  const lPecShape = new THREE.Shape();
  lPecShape.moveTo(0, 0);
  lPecShape.lineTo(0.15, -0.05);
  lPecShape.lineTo(0.11, -0.14);
  lPecShape.lineTo(0, -0.04);
  lPecShape.closePath();
  const lakePecGeo = track(new THREE.ShapeGeometry(lPecShape));
  lakePecGeo.rotateX(-Math.PI / 2);

  const lakeAnalGeo = track(new THREE.BoxGeometry(0.012, 0.05, 0.08));
  const lakeFishEyeGeo = track(new THREE.SphereGeometry(0.02, 8, 8));
  const lakeFishIrisGeo = track(new THREE.SphereGeometry(0.013, 7, 7));
  const fishEyeWhiteMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.12 }));
  const fishEyePupilMat = track(new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.08, metalness: 0.4 }));

  const lakeFishSpecies = [
    {
      body: track(
        new THREE.MeshStandardMaterial({
          map: track(createLakeFishTexture('mahseer')),
          roughness: 0.18,
          metalness: 0.62,
          emissive: 0x92400e,
          emissiveIntensity: 0.08,
        })
      ),
      fin: track(
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          roughness: 0.3,
          transparent: true,
          opacity: 0.88,
          side: THREE.DoubleSide,
        })
      ),
    },
    {
      body: track(
        new THREE.MeshStandardMaterial({
          map: track(createLakeFishTexture('trout')),
          roughness: 0.16,
          metalness: 0.68,
          emissive: 0x0369a1,
          emissiveIntensity: 0.08,
        })
      ),
      fin: track(
        new THREE.MeshStandardMaterial({
          color: 0xfda4af,
          roughness: 0.32,
          transparent: true,
          opacity: 0.86,
          side: THREE.DoubleSide,
        })
      ),
    },
    {
      body: track(
        new THREE.MeshStandardMaterial({
          map: track(createLakeFishTexture('koi')),
          roughness: 0.2,
          metalness: 0.38,
          emissive: 0x991b1b,
          emissiveIntensity: 0.06,
        })
      ),
      fin: track(
        new THREE.MeshStandardMaterial({
          color: 0xfef3c7,
          roughness: 0.3,
          transparent: true,
          opacity: 0.9,
          side: THREE.DoubleSide,
        })
      ),
    },
  ];

  const fishSplashGeo = track(new THREE.RingGeometry(0.18, 0.34, 18));
  fishSplashGeo.rotateX(-Math.PI / 2);
  const fishSplashMat = track(
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.72, depthWrite: false })
  );

  const lakeFish: {
    group: THREE.Group;
    tailPivot: THREE.Group;
    pecL: THREE.Mesh;
    pecR: THREE.Mesh;
    cx: number;
    cz: number;
    rx: number;
    rz: number;
    speed: number;
    phase: number;
    dir: number;
    leaper: boolean;
    splashRing?: THREE.Mesh;
  }[] = [];

  for (let fi = 0; fi < 24; fi++) {
    const sp = lakeFishSpecies[fi % lakeFishSpecies.length];
    const fg = new THREE.Group();
    const sc = 0.92 + (fi % 4) * 0.2;
    fg.scale.setScalar(sc);

    const body = new THREE.Mesh(lakeFishBodyGeo, sp.body);
    fg.add(body);

    const dorsal = new THREE.Mesh(lakeDorsalGeo, sp.fin);
    dorsal.position.set(0, 0.095, 0.06);
    fg.add(dorsal);

    const pecL = new THREE.Mesh(lakePecGeo, sp.fin);
    pecL.position.set(-0.048, -0.025, 0.11);
    pecL.rotation.y = 0.4;
    fg.add(pecL);

    const pecR = new THREE.Mesh(lakePecGeo, sp.fin);
    pecR.scale.x = -1;
    pecR.position.set(0.048, -0.025, 0.11);
    pecR.rotation.y = -0.4;
    fg.add(pecR);

    [-0.024, 0.024].forEach((px) => {
      const pelvic = new THREE.Mesh(lakePecGeo, sp.fin);
      pelvic.scale.set(px < 0 ? 0.55 : -0.55, 0.55, 0.55);
      pelvic.position.set(px, -0.072, -0.02);
      fg.add(pelvic);
    });

    const anal = new THREE.Mesh(lakeAnalGeo, sp.fin);
    anal.position.set(0, -0.078, -0.14);
    anal.rotation.x = 0.35;
    fg.add(anal);

    [-0.036, 0.036].forEach((ex) => {
      const eyeW = new THREE.Mesh(lakeFishEyeGeo, fishEyeWhiteMat);
      eyeW.position.set(ex, 0.028, 0.24);
      fg.add(eyeW);
      const eyeP = new THREE.Mesh(lakeFishIrisGeo, fishEyePupilMat);
      eyeP.position.set(ex + (ex > 0 ? 0.01 : -0.01), 0.03, 0.248);
      fg.add(eyeP);
    });

    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0, -0.29);
    const tailFin = new THREE.Mesh(lakeTailGeo, sp.fin);
    tailPivot.add(tailFin);
    fg.add(tailPivot);

    const ang = (fi / 24) * Math.PI * 2;
    const rawCx = Math.cos(ang) * (22 + (fi % 3) * 14);
    const rawCz = Math.sin(ang) * (16 + (fi % 2) * 12);
    const safeFish = clampToPhewaLakeWater(PHEWA_LAKE.cx + rawCx, PHEWA_LAKE.cz + rawCz, 6.2);
    const fcx = safeFish.x - PHEWA_LAKE.cx;
    const fcz = safeFish.z - PHEWA_LAKE.cz;
    fg.position.set(fcx, 0.072, fcz);
    phewaLakeDetailGroup.add(fg);

    const leaper = fi === 2 || fi === 8 || fi === 15 || fi === 21;
    let splashRing: THREE.Mesh | undefined;
    if (leaper) {
      splashRing = new THREE.Mesh(fishSplashGeo, fishSplashMat);
      splashRing.position.set(fcx, 0.125, fcz);
      splashRing.visible = false;
      phewaLakeDetailGroup.add(splashRing);
    }

    lakeFish.push({
      group: fg,
      tailPivot,
      pecL,
      pecR,
      cx: fcx,
      cz: fcz,
      rx: 3.1 + (fi % 3) * 1.1,
      rz: 2.0 + (fi % 2) * 0.9,
      speed: 0.44 + (fi % 4) * 0.13,
      phase: fi * 1.15,
      dir: fi % 2 === 0 ? 1 : -1,
      leaper,
      splashRing,
    });
  }

  // Mallard ducks gliding gracefully with soft white V-wake ripples
  const lakeDucks: {
    group: THREE.Group;
    cx: number;
    cz: number;
    rx: number;
    rz: number;
    speed: number;
    phase: number;
  }[] = [];
  const duckBodyGeo = track(new THREE.SphereGeometry(0.18, 8, 7));
  duckBodyGeo.scale(0.95, 0.72, 1.45);
  const duckHeadGeo = track(new THREE.SphereGeometry(0.1, 8, 7));
  const duckBillGeo = track(new THREE.ConeGeometry(0.05, 0.14, 5));
  duckBillGeo.rotateX(Math.PI / 2);
  const duckWakeGeo = track(new THREE.RingGeometry(0.22, 0.34, 12, 1, Math.PI * 0.65, Math.PI * 0.7));
  duckWakeGeo.rotateX(-Math.PI / 2);
  const duckBodyMat = track(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.78 }));
  const duckHeadMat = track(new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.55 }));
  const duckBillMat = track(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 }));
  const duckWakeMat = track(
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.45, depthWrite: false })
  );
  for (let di = 0; di < 8; di++) {
    const dg = new THREE.Group();
    const dBody = new THREE.Mesh(duckBodyGeo, duckBodyMat);
    dBody.position.y = 0.14;
    dg.add(dBody);
    const dHead = new THREE.Mesh(duckHeadGeo, di % 2 === 0 ? duckHeadMat : duckBodyMat);
    dHead.position.set(0, 0.28, 0.22);
    dg.add(dHead);
    const dBill = new THREE.Mesh(duckBillGeo, duckBillMat);
    dBill.position.set(0, 0.27, 0.34);
    dg.add(dBill);
    const wake = new THREE.Mesh(duckWakeGeo, duckWakeMat);
    wake.position.set(0, 0.122, -0.05);
    dg.add(wake);
    const dang = (di / 8) * Math.PI * 2;
    const dcx = Math.cos(dang) * (18 + (di % 2) * 11);
    const dcz = Math.sin(dang) * (11 + (di % 3) * 5);
    dg.position.set(dcx, 0, dcz);
    phewaLakeDetailGroup.add(dg);
    lakeDucks.push({
      group: dg,
      cx: dcx,
      cz: dcz,
      rx: 4.5 + (di % 3) * 1.8,
      rz: 3.1 + (di % 2) * 1.4,
      speed: 0.24 + (di % 3) * 0.08,
      phase: di * 0.9,
    });
  }

  // Offset detailGroup so fish/ducks/reeds/lotus/boulders share exact lake-centered coords
  phewaLakeDetailGroup.position.set(PHEWA_LAKE.cx, 0, PHEWA_LAKE.cz);
  phewaLakeZoneGroup.add(lakeGroup);

  // =========================================================================
  // 5. FOUR COMPOSITE 3D CITIES ("CITY CITY GARERA")
  // =========================================================================
  interface BuildingSpec {
    x: number;
    z: number;
    w: number;
    d: number;
    h: number;
    rotY?: number;
    wallHex: number;
    accentHex: number;
    roofStyle: 'flat' | 'pagoda' | 'spire' | 'canopy';
    signTitle?: string;
    signSub?: string;
    signColor?: string;
  }

  const cityFacadeTex = track(createCityFacadeTexture());
  const cityTankMat = track(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4, metalness: 0.18 }));
  const citySolarMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x1e3a8a, emissiveIntensity: 0.16, roughness: 0.22, metalness: 0.72 })
  );
  const citySteelMat = track(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.65 }));
  const cityWallMatCache = new Map<number, THREE.MeshStandardMaterial>();
  const cityAccentMatCache = new Map<number, THREE.MeshStandardMaterial>();
  const cityAwningMatCache = new Map<number, THREE.MeshStandardMaterial>();

  const getCityWallMat = (hex: number) => {
    let m = cityWallMatCache.get(hex);
    if (!m) {
      m = track(new THREE.MeshStandardMaterial({ color: hex, map: cityFacadeTex, roughness: 0.72 }));
      cityWallMatCache.set(hex, m);
    }
    return m;
  };
  const getCityAccentMat = (hex: number) => {
    let m = cityAccentMatCache.get(hex);
    if (!m) {
      m = track(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.42, metalness: 0.25 }));
      cityAccentMatCache.set(hex, m);
    }
    return m;
  };
  const getCityAwningMat = (hex: number) => {
    let m = cityAwningMatCache.get(hex);
    if (!m) {
      m = track(new THREE.MeshStandardMaterial({ map: track(createAwningStripeTexture(hex)), roughness: 0.65 }));
      cityAwningMatCache.set(hex, m);
    }
    return m;
  };

  const addCompositeCityBuilding = (b: BuildingSpec, targetParent: THREE.Group = group) => {
    const grp = new THREE.Group();
    grp.position.set(b.x, 0, b.z);
    if (b.rotY) grp.rotation.y = b.rotY;

    const wallMat = getCityWallMat(b.wallHex);
    const accentMat = getCityAccentMat(b.accentHex);
    const awningMat = getCityAwningMat(b.accentHex);

    // 1. Stone Foundation Plinth + Front Entrance Step
    const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(b.w + 0.52, 0.36, b.d + 0.52)), stoneMat);
    plinth.position.y = 0.18;
    plinth.receiveShadow = true;
    grp.add(plinth);
    const entryStep = new THREE.Mesh(track(new THREE.BoxGeometry(Math.min(b.w * 0.52, 3.2), 0.18, 0.62)), stoneMat);
    entryStep.position.set(0, 0.09, b.d * 0.5 + 0.36);
    grp.add(entryStep);

    // 2. Main Structural Body + 4 Projecting Corner Pilaster Columns
    const mainBody = new THREE.Mesh(track(new THREE.BoxGeometry(b.w, b.h, b.d)), wallMat);
    mainBody.position.y = 0.36 + b.h * 0.5;
    mainBody.castShadow = true;
    mainBody.receiveShadow = true;
    grp.add(mainBody);

    const pilGeo = track(new THREE.BoxGeometry(0.32, b.h + 0.12, 0.32));
    [
      [-b.w * 0.5, -b.d * 0.5],
      [b.w * 0.5, -b.d * 0.5],
      [-b.w * 0.5, b.d * 0.5],
      [b.w * 0.5, b.d * 0.5],
    ].forEach(([px, pz]) => {
      const pil = new THREE.Mesh(pilGeo, accentMat);
      pil.position.set(px, 0.36 + b.h * 0.5, pz);
      grp.add(pil);
    });

    // 3. Cornice Bands, Framed Windows with Mullions & Projecting Sills, and Real Balconies!
    const floors = Math.max(2, Math.round(b.h / 2.65));
    const cols = Math.max(2, Math.floor(b.w / 2.2));
    const sideCols = Math.max(2, Math.floor(b.d / 2.6));
    const floorH = b.h / floors;
    const winFrameGeo = track(new THREE.BoxGeometry(1.08, 1.16, b.d + 0.11));
    const winGlassGeo = track(new THREE.BoxGeometry(0.92, 1.0, b.d + 0.14));
    const winSillGeo = track(new THREE.BoxGeometry(1.22, 0.08, b.d + 0.24));
    const winMullGeo = track(new THREE.BoxGeometry(0.06, 1.04, b.d + 0.16));
    const sideWinFrameGeo = track(new THREE.BoxGeometry(b.w + 0.11, 1.04, 1.08));
    const sideWinGlassGeo = track(new THREE.BoxGeometry(b.w + 0.14, 0.9, 0.92));

    for (let fl = 0; fl < floors; fl++) {
      const floorBaseY = 0.36 + fl * floorH;
      const fy = floorBaseY + floorH * 0.54;
      if (fl > 0) {
        const ledge = new THREE.Mesh(
          track(new THREE.BoxGeometry(b.w + 0.3, 0.16, b.d + 0.3)),
          accentMat
        );
        ledge.position.y = floorBaseY;
        grp.add(ledge);
      }
      if (fl === 0) {
        // Ground-floor double glass lobby/shopfront with vertical center mullion, warm sconce lamps & striped awning
        const doorW = Math.min(b.w * 0.56, 3.0);
        const doorFrame = new THREE.Mesh(track(new THREE.BoxGeometry(doorW + 0.24, 2.02, b.d + 0.1)), darkTrimMat);
        doorFrame.position.set(0, 1.38, 0);
        grp.add(doorFrame);
        const doorGlass = new THREE.Mesh(track(new THREE.BoxGeometry(doorW, 1.84, b.d + 0.13)), glassCurtainMat);
        doorGlass.position.set(0, 1.32, 0);
        grp.add(doorGlass);
        const doorMull = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 1.88, b.d + 0.16)), darkTrimMat);
        doorMull.position.set(0, 1.34, 0);
        grp.add(doorMull);

        // Warm entrance wall sconce lanterns flanking the doorway
        [-doorW * 0.5 - 0.38, doorW * 0.5 + 0.38].forEach((sx) => {
          const sconce = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 7, 7)), windowGlowMat);
          sconce.position.set(sx, 1.92, b.d * 0.5 + 0.12);
          grp.add(sconce);
        });

        // Striped storefront awning + angled steel support struts
        const awnW = Math.min(b.w * 0.78, 4.5);
        const awning = new THREE.Mesh(track(new THREE.BoxGeometry(awnW, 0.12, 1.24)), awningMat);
        awning.position.set(0, 2.48, b.d * 0.5 + 0.6);
        awning.rotation.x = 0.22;
        grp.add(awning);
        [-awnW * 0.42, awnW * 0.42].forEach((ax) => {
          const strut = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.025, 0.78, 6)), citySteelMat);
          strut.position.set(ax, 2.15, b.d * 0.5 + 0.48);
          strut.rotation.x = 0.85;
          grp.add(strut);
        });
      } else {
        for (let c = 0; c < cols; c++) {
          const wx = (c - (cols - 1) * 0.5) * (b.w / (cols + 0.35));
          const wf = new THREE.Mesh(winFrameGeo, darkTrimMat);
          wf.position.set(wx, fy, 0);
          grp.add(wf);
          const win = new THREE.Mesh(winGlassGeo, windowGlowMat);
          win.position.set(wx, fy, 0);
          grp.add(win);
          const mull = new THREE.Mesh(winMullGeo, darkTrimMat);
          mull.position.set(wx, fy, 0);
          grp.add(mull);
          const sill = new THREE.Mesh(winSillGeo, accentMat);
          sill.position.set(wx, fy - 0.54, 0);
          grp.add(sill);
        }
        // Front projecting balcony with balustrade rail on alternating upper floors
        if (fl % 2 === 1 && b.w >= 6.4) {
          const balcW = Math.min(b.w * 0.68, 5.4);
          const balcSlab = new THREE.Mesh(track(new THREE.BoxGeometry(balcW, 0.11, 0.68)), stoneMat);
          balcSlab.position.set(0, floorBaseY + 0.14, b.d * 0.5 + 0.34);
          grp.add(balcSlab);
          const railTop = new THREE.Mesh(track(new THREE.BoxGeometry(balcW, 0.07, 0.07)), darkTrimMat);
          railTop.position.set(0, floorBaseY + 0.74, b.d * 0.5 + 0.62);
          grp.add(railTop);
          const railGlass = new THREE.Mesh(track(new THREE.BoxGeometry(balcW - 0.14, 0.48, 0.04)), glassCurtainMat);
          railGlass.position.set(0, floorBaseY + 0.46, b.d * 0.5 + 0.62);
          grp.add(railGlass);
          [-balcW * 0.48, 0, balcW * 0.48].forEach((rx) => {
            const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.07, 0.62, 0.07)), darkTrimMat);
            post.position.set(rx, floorBaseY + 0.44, b.d * 0.5 + 0.62);
            grp.add(post);
          });
        }
        // Framed windows on left & right side walls too (rich from 360°!)
        for (let sc = 0; sc < sideCols; sc++) {
          const wz = (sc - (sideCols - 1) * 0.5) * (b.d / (sideCols + 0.45));
          const swf = new THREE.Mesh(sideWinFrameGeo, darkTrimMat);
          swf.position.set(0, fy, wz);
          grp.add(swf);
          const sw = new THREE.Mesh(sideWinGlassGeo, windowGlowMat);
          sw.position.set(0, fy, wz);
          grp.add(sw);
        }
      }
    }

    // 4. Rooftop Silhouette Crown (2-Tier Pagoda / Flat Nepali Terrace w/ Water Tank + Solar + Stair Cabin / Glass Spire)
    const roofY = 0.36 + b.h;
    if (b.roofStyle === 'pagoda') {
      const r1 = new THREE.Mesh(
        track(new THREE.ConeGeometry(Math.max(b.w, b.d) * 0.78, 1.35, 4)),
        terracottaMat
      );
      r1.rotation.y = Math.PI / 4;
      r1.position.y = roofY + 0.64;
      grp.add(r1);
      const collar = new THREE.Mesh(track(new THREE.BoxGeometry(b.w * 0.52, 0.78, b.d * 0.52)), wallMat);
      collar.position.y = roofY + 1.15;
      grp.add(collar);
      const r2 = new THREE.Mesh(
        track(new THREE.ConeGeometry(Math.max(b.w, b.d) * 0.48, 1.05, 4)),
        terracottaMat
      );
      r2.rotation.y = Math.PI / 4;
      r2.position.y = roofY + 1.98;
      grp.add(r2);
      const gajur = new THREE.Mesh(track(new THREE.ConeGeometry(0.24, 0.78, 8)), goldMat);
      gajur.position.y = roofY + 2.75;
      grp.add(gajur);
    } else if (b.roofStyle === 'spire') {
      const collar = new THREE.Mesh(track(new THREE.BoxGeometry(b.w * 0.82, 0.42, b.d * 0.82)), accentMat);
      collar.position.y = roofY + 0.21;
      grp.add(collar);
      const penthouse = new THREE.Mesh(
        track(new THREE.BoxGeometry(b.w * 0.64, 1.48, b.d * 0.64)),
        glassCurtainMat
      );
      penthouse.position.y = roofY + 1.12;
      grp.add(penthouse);
      const mast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.12, 2.9, 8)), darkTrimMat);
      mast.position.y = roofY + 2.8;
      grp.add(mast);
      const crossBar = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.06, 0.06)), citySteelMat);
      crossBar.position.y = roofY + 3.4;
      grp.add(crossBar);
      const beacon = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 8, 8)), spireBeaconMat);
      beacon.position.y = roofY + 4.25;
      grp.add(beacon);
    } else {
      const parapet = new THREE.Mesh(
        track(new THREE.BoxGeometry(b.w + 0.34, 0.38, b.d + 0.34)),
        darkTrimMat
      );
      parapet.position.y = roofY + 0.19;
      grp.add(parapet);
      // Rooftop stairwell access cabin + door
      const cabin = new THREE.Mesh(
        track(new THREE.BoxGeometry(Math.min(2.0, b.w * 0.32), 1.45, Math.min(1.8, b.d * 0.32))),
        wallMat
      );
      cabin.position.set(-b.w * 0.22, roofY + 0.9, -b.d * 0.18);
      grp.add(cabin);
      const cabRoof = new THREE.Mesh(
        track(new THREE.BoxGeometry(Math.min(2.2, b.w * 0.35), 0.12, Math.min(2.0, b.d * 0.35))),
        darkTrimMat
      );
      cabRoof.position.set(-b.w * 0.22, roofY + 1.66, -b.d * 0.18);
      grp.add(cabRoof);
      // Classic Nepali rooftop blue water tank on steel frame!
      const tankStand = new THREE.Mesh(track(new THREE.BoxGeometry(0.92, 0.45, 0.92)), citySteelMat);
      tankStand.position.set(b.w * 0.24, roofY + 0.52, -b.d * 0.18);
      grp.add(tankStand);
      const waterTank = new THREE.Mesh(track(new THREE.CylinderGeometry(0.46, 0.46, 0.92, 12)), cityTankMat);
      waterTank.position.set(b.w * 0.24, roofY + 1.18, -b.d * 0.18);
      grp.add(waterTank);
      // Tilted rooftop solar panel array
      const solar = new THREE.Mesh(
        track(new THREE.BoxGeometry(Math.min(2.4, b.w * 0.42), 0.06, Math.min(1.2, b.d * 0.26))),
        citySolarMat
      );
      solar.position.set(0.1, roofY + 0.65, b.d * 0.2);
      solar.rotation.x = 0.38;
      grp.add(solar);
    }

    // 5. Optional Lit Business Marquee Signboard
    if (b.signTitle) {
      const tex = track(
        createNeonSignTexture(b.signTitle, b.signSub ?? '', b.signColor ?? '#0f172a', '#facc15')
      );
      const signMat = track(
        new THREE.MeshStandardMaterial({
          map: tex,
          emissive: 0xffffff,
          emissiveMap: tex,
          emissiveIntensity: 0,
          roughness: 0.25,
        })
      );
      citySignMats.push(signMat);
      const board = new THREE.Mesh(
        track(new THREE.BoxGeometry(Math.min(b.w * 0.86, 5.2), 1.15, 0.16)),
        signMat
      );
      board.position.set(0, Math.min(3.45, roofY - 0.55), b.d * 0.5 + 0.14);
      grp.add(board);
    }

    targetParent.add(grp);

    // Axis-aligned footprint collision (swap w/d on quarter turns)
    const isQuarterTurn = Math.abs(Math.sin(b.rotY ?? 0)) > 0.7;
    const hw = (isQuarterTurn ? b.d : b.w) * 0.5 + 0.2;
    const hd = (isQuarterTurn ? b.w : b.d) * 0.5 + 0.2;
    obstacles.push({
      minX: b.x - hw,
      maxX: b.x + hw,
      minZ: b.z - hd,
      maxZ: b.z + hd,
    });
    const extraCrownY = b.roofStyle === 'spire' ? 4.4 : b.roofStyle === 'pagoda' ? 3.1 : 1.72;
    aircraftBuildings.push({
      minX: b.x - hw,
      maxX: b.x + hw,
      minZ: b.z - hd,
      maxZ: b.z + hd,
      maxY: 0.36 + b.h + extraCrownY,
    });
  };

  // --- City Plaza Pavements (top at y=0.008, strictly below curbs 0.012+ & roads 0.022+) ---
  [
    { x: -126, z: 65, w: 56, d: 46, mat: plazaBrickMat, parent: lalitpurGroup }, // Lalitpur Heritage Plaza
    { x: -164, z: -4, w: 54, d: 34, mat: plazaSlateMat, parent: pokharaGroup }, // Pokhara Thamel & Hotel Strip
    { x: 91, z: 72, w: 52, d: 38, mat: plazaSlateMat, parent: suryaGroup }, // Surya Nagar Modern City
    { x: 274, z: 22, w: 52, d: 76, mat: plazaSlateMat, parent: biratGroup }, // Birat Downtown East Metro
  ].forEach((p) => {
    const pad = new THREE.Mesh(track(new THREE.BoxGeometry(p.w, 0.008, p.d)), p.mat);
    pad.position.set(p.x, 0.004, p.z);
    pad.receiveShadow = true;
    p.parent.add(pad);
  });

  // --- CITY 1: LALITPUR HERITAGE CITY (x: -158..-94, z: 38..92) ---
  const lalitpurBuildings: BuildingSpec[] = [
    { x: -145, z: 81.8, w: 8.4, d: 6.4, h: 7.4, rotY: Math.PI, wallHex: 0xc2410c, accentHex: 0xfbbf24, roofStyle: 'pagoda', signTitle: 'PATAN CAFE', signSub: 'Newari Kitchen & Tea', signColor: '#7c2d12' },
    { x: -124, z: 82, w: 9.2, d: 6.8, h: 8.6, rotY: Math.PI, wallHex: 0xb91c1c, accentHex: 0xfde68a, roofStyle: 'pagoda', signTitle: 'PATAN BAZAAR', signSub: 'Crafts · Clothes · Gifts', signColor: '#7f1d1d' },
    { x: -104, z: 81.8, w: 8.0, d: 6.2, h: 7.2, rotY: Math.PI, wallHex: 0xd97706, accentHex: 0x78350f, roofStyle: 'pagoda', signTitle: 'BOOK HOUSE', signSub: 'Library & Stationery', signColor: '#451a03' },
    { x: -100, z: 40.5, w: 7.8, d: 6.2, h: 6.8, rotY: 0, wallHex: 0xea580c, accentHex: 0xfef3c7, roofStyle: 'flat', signTitle: 'MITHAI PALACE', signSub: 'Fresh Sweets & Bakery', signColor: '#9a3412' },
    { x: -103, z: 64, w: 6.4, d: 8.4, h: 9.2, rotY: -Math.PI / 2, wallHex: 0x991b1b, accentHex: 0xfacc15, roofStyle: 'pagoda' },
  ];
  lalitpurBuildings.forEach((b) => addCompositeCityBuilding(b, lalitpurGroup));

  // --- BESPOKE LANDMARK A: REALISTIC NEPAL CITY BANK (-145, 48) ---
  const buildDetailedCityBank = (bx: number, bz: number, rotY: number) => {
    const bank = new THREE.Group();
    bank.position.set(bx, 0, bz);
    bank.rotation.y = rotY;

    const marbleMat = track(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.38, metalness: 0.08 }));
    const tealStoneMat = track(new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.55 }));
    const bankLobbyGlassMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0c4a6e,
        emissive: 0x38bdf8,
        emissiveIntensity: 0,
        roughness: 0.1,
        metalness: 0.65,
      })
    );
    const atmScreenMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0,
        roughness: 0.15,
      })
    );
    cityNightGlassMats.push(bankLobbyGlassMat, atmScreenMat);
    const steelMat = track(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.3, metalness: 0.78 }));

    // 1. Stepped Granite Plinth & Front Entry Steps
    const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(9.2, 0.42, 6.8)), stoneMat);
    plinth.position.y = 0.21;
    plinth.receiveShadow = true;
    bank.add(plinth);
    for (let st = 0; st < 3; st++) {
      const step = new THREE.Mesh(
        track(new THREE.BoxGeometry(3.8, 0.13, 0.34)),
        marbleMat
      );
      step.position.set(-0.7, 0.065 + st * 0.13, 3.45 + (2 - st) * 0.32);
      step.receiveShadow = true;
      bank.add(step);
    }

    // 2. Main Two-Tone Marble & Emerald Stone Banking Hall
    const lowerCladding = new THREE.Mesh(track(new THREE.BoxGeometry(8.5, 2.55, 6.1)), tealStoneMat);
    lowerCladding.position.y = 0.42 + 1.275;
    lowerCladding.castShadow = true;
    lowerCladding.receiveShadow = true;
    bank.add(lowerCladding);

    const upperFacade = new THREE.Mesh(track(new THREE.BoxGeometry(8.6, 5.2, 6.2)), marbleMat);
    upperFacade.position.y = 0.42 + 2.55 + 2.6;
    upperFacade.castShadow = true;
    upperFacade.receiveShadow = true;
    bank.add(upperFacade);

    // Architectural cornice bands & gold frieze trim
    [3.0, 5.65, 8.2].forEach((cy) => {
      const cornice = new THREE.Mesh(track(new THREE.BoxGeometry(8.85, 0.18, 6.42)), goldMat);
      cornice.position.y = cy;
      bank.add(cornice);
    });

    // Multi-story tall vertical banking windows
    for (let fl = 0; fl < 2; fl++) {
      const wy = 4.2 + fl * 2.55;
      [-2.85, -1.45, 0, 1.45, 2.85].forEach((wx) => {
        const winPane = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 1.55, 6.32)), windowGlowMat);
        winPane.position.set(wx, wy, 0);
        bank.add(winPane);
        const frame = new THREE.Mesh(track(new THREE.BoxGeometry(1.06, 0.1, 6.38)), darkTrimMat);
        frame.position.set(wx, wy - 0.78, 0);
        bank.add(frame);
      });
      const sideGlass = new THREE.Mesh(track(new THREE.BoxGeometry(8.7, 1.45, 3.6)), windowGlowMat);
      sideGlass.position.set(0, wy, 0);
      bank.add(sideGlass);
    }

    // 3. Classical Monumental Portico with 4 Fluted Columns & Triangular Pediment
    const porticoDeck = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 0.42, 1.4)), marbleMat);
    porticoDeck.position.set(-0.7, 0.21, 3.55);
    bank.add(porticoDeck);

    [-2.45, -1.35, -0.05, 1.05].forEach((cx) => {
      const base = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.24, 0.46)), stoneMat);
      base.position.set(cx, 0.54, 3.85);
      bank.add(base);
      const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.17, 0.21, 3.3, 12)), marbleMat);
      col.position.set(cx, 2.28, 3.85);
      col.castShadow = true;
      bank.add(col);
      const cap = new THREE.Mesh(track(new THREE.BoxGeometry(0.48, 0.22, 0.48)), goldMat);
      cap.position.set(cx, 3.98, 3.85);
      bank.add(cap);
    });

    const entablature = new THREE.Mesh(track(new THREE.BoxGeometry(4.65, 0.42, 1.55)), marbleMat);
    entablature.position.set(-0.7, 4.3, 3.45);
    bank.add(entablature);

    // Triangular pediment cap + Golden Emblem Crest + Analog Bank Clock
    const pedGeo = track(new THREE.ConeGeometry(2.65, 1.05, 4));
    const pediment = new THREE.Mesh(pedGeo, tealStoneMat);
    pediment.rotation.y = Math.PI / 4;
    pediment.scale.set(1.25, 1, 0.42);
    pediment.position.set(-0.7, 5.02, 3.6);
    bank.add(pediment);

    const emblem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.36, 0.36, 0.1, 16)), goldMat);
    emblem.rotation.x = Math.PI / 2;
    emblem.position.set(-0.7, 4.88, 4.18);
    bank.add(emblem);

    // Double Glass & Brushed Gold Revolving/Sliding Entrance Doors
    const entranceFrame = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 2.45, 0.22)), goldMat);
    entranceFrame.position.set(-0.7, 1.64, 3.06);
    bank.add(entranceFrame);
    const entranceGlass = new THREE.Mesh(track(new THREE.BoxGeometry(2.26, 2.22, 0.26)), bankLobbyGlassMat);
    entranceGlass.position.set(-0.7, 1.6, 3.08);
    bank.add(entranceGlass);
    const doorMullion = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 2.24, 0.3)), goldMat);
    doorMullion.position.set(-0.7, 1.6, 3.09);
    bank.add(doorMullion);

    // 4. 24/7 Illuminated ATM Vestibule & Dual ATM Machines (Right Wing)
    const atmAwning = new THREE.Mesh(track(new THREE.BoxGeometry(2.55, 0.16, 1.15)), tealStoneMat);
    atmAwning.position.set(2.75, 2.85, 3.55);
    bank.add(atmAwning);
    const atmStripe = new THREE.Mesh(track(new THREE.BoxGeometry(2.58, 0.12, 0.14)), goldMat);
    atmStripe.position.set(2.75, 2.77, 4.1);
    bank.add(atmStripe);

    [2.15, 3.32].forEach((ax) => {
      const atmBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 1.65, 0.48)), steelMat);
      atmBody.position.set(ax, 1.24, 3.2);
      atmBody.castShadow = true;
      bank.add(atmBody);
      const atmHood = new THREE.Mesh(track(new THREE.BoxGeometry(0.88, 0.24, 0.56)), tealStoneMat);
      atmHood.position.set(ax, 2.1, 3.24);
      bank.add(atmHood);
      const screen = new THREE.Mesh(track(new THREE.PlaneGeometry(0.46, 0.36)), atmScreenMat);
      screen.position.set(ax, 1.58, 3.45);
      bank.add(screen);
      const keypad = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.08, 0.24)), darkTrimMat);
      keypad.position.set(ax, 1.24, 3.48);
      keypad.rotation.x = 0.22;
      bank.add(keypad);
      const cardGlowMat = track(
        new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0 })
      );
      cityNightGlassMats.push(cardGlowMat);
      const cardGlow = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.14, 0.04, 0.04)),
        cardGlowMat
      );
      cardGlow.position.set(ax + 0.24, 1.46, 3.45);
      bank.add(cardGlow);
    });

    const atmSignTex = track(createNeonSignTexture('24H ATM', 'Cash · Deposit · Card', '#0f766e', '#fde047'));
    const atmSignMat = track(
      new THREE.MeshStandardMaterial({
        map: atmSignTex,
        emissive: 0xffffff,
        emissiveMap: atmSignTex,
        emissiveIntensity: 0,
        roughness: 0.25,
      })
    );
    citySignMats.push(atmSignMat);
    const atmHeader = new THREE.Mesh(track(new THREE.BoxGeometry(2.3, 0.52, 0.12)), atmSignMat);
    atmHeader.position.set(2.75, 2.86, 4.14);
    bank.add(atmHeader);

    // 5. Steel Security Bollards & Illuminated Rooftop Vault Skylight + Marquee
    [-3.6, -2.5, -1.4, 0.1, 1.25, 2.5, 3.8].forEach((sx) => {
      const bollard = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.09, 0.68, 8)), steelMat);
      bollard.position.set(sx, 0.34, 4.55);
      bank.add(bollard);
      const capRing = new THREE.Mesh(track(new THREE.CylinderGeometry(0.085, 0.085, 0.08, 8)), goldMat);
      capRing.position.set(sx, 0.62, 4.55);
      bank.add(capRing);
    });

    const parapet = new THREE.Mesh(track(new THREE.BoxGeometry(8.9, 0.44, 6.5)), marbleMat);
    parapet.position.y = 8.42;
    bank.add(parapet);
    const skylight = new THREE.Mesh(track(new THREE.BoxGeometry(3.6, 0.55, 2.4)), bankLobbyGlassMat);
    skylight.position.set(0, 8.75, -0.2);
    bank.add(skylight);

    const bankSignTex = track(createNeonSignTexture('NEPAL CITY BANK', 'Vault · Loans · 24H ATM', '#064e3b', '#facc15'));
    const bankSignMat = track(
      new THREE.MeshStandardMaterial({
        map: bankSignTex,
        emissive: 0xffffff,
        emissiveMap: bankSignTex,
        emissiveIntensity: 0,
        roughness: 0.22,
      })
    );
    citySignMats.push(bankSignMat);
    const bankSign = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 1.12, 0.18)), bankSignMat);
    bankSign.position.set(0, 6.95, 3.22);
    bank.add(bankSign);

    lalitpurGroup.add(bank);
    obstacles.push({
      minX: bx - 4.55,
      maxX: bx + 4.55,
      minZ: bz - 3.45,
      maxZ: bz + 4.25,
    });
    aircraftBuildings.push({
      minX: bx - 4.65,
      maxX: bx + 4.65,
      minZ: bz - 3.55,
      maxZ: bz + 4.35,
      maxY: 9.2,
    });
  };
  buildDetailedCityBank(-144.8, 45.8, 0);

  // --- CITY 2: POKHARA LAKESIDE & THAMEL METRO (x: -198..-132, z: -44..10) ---
  const pokharaBuildings: BuildingSpec[] = [
    { x: -162, z: -36, w: 10.6, d: 7.2, h: 13.5, rotY: 0, wallHex: 0xf8fafc, accentHex: 0x0284c7, roofStyle: 'spire', signTitle: 'HOTEL EVEREST', signSub: 'Lakeside Luxury Resort', signColor: '#0c4a6e' },
    { x: -142, z: -36, w: 8.8, d: 6.6, h: 10.4, rotY: 0, wallHex: 0x3b82f6, accentHex: 0xe0f2fe, roofStyle: 'flat', signTitle: 'THAMEL MALL', signSub: 'Fashion & Cinema', signColor: '#1e3a8a' },
    { x: -184, z: -33, w: 8.4, d: 6.4, h: 11.2, rotY: 0.25, wallHex: 0xf43f5e, accentHex: 0xfef08a, roofStyle: 'flat', signTitle: 'LAKE CINEMA', signSub: '24H Multiplex & Arcade', signColor: '#881337' },
    { x: -180, z: -4.5, w: 8.0, d: 6.2, h: 8.8, rotY: Math.PI / 2, wallHex: 0x8b5cf6, accentHex: 0xfde047, roofStyle: 'flat', signTitle: 'PHOENIX CLUB', signSub: 'Music & Rooftop Lounge', signColor: '#4c1d95' },
    { x: -156, z: 2, w: 8.6, d: 6.0, h: 6.4, rotY: 0, wallHex: 0x10b981, accentHex: 0xfef3c7, roofStyle: 'flat', signTitle: 'BOAT CAFE', signSub: 'Phewa View Terrace', signColor: '#064e3b' },
    { x: -142, z: 2, w: 7.6, d: 6.0, h: 8.4, rotY: 0, wallHex: 0xf59e0b, accentHex: 0x7c2d12, roofStyle: 'pagoda' },
  ];
  pokharaBuildings.forEach((b) => addCompositeCityBuilding(b, pokharaGroup));

  // --- CITY 3: SURYA NAGAR MODERN CITY (x: 62..118, z: 50..96) ---
  const suryaBuildings: BuildingSpec[] = [
    { x: 96, z: 82.4, w: 9.4, d: 7.2, h: 15.6, rotY: Math.PI, wallHex: 0x334155, accentHex: 0x38bdf8, roofStyle: 'spire', signTitle: 'SURYA TOWER', signSub: 'Corporate Plaza', signColor: '#0f172a' },
    { x: 114, z: 82.0, w: 8.0, d: 6.8, h: 11.4, rotY: Math.PI, wallHex: 0x0ea5e9, accentHex: 0xfacc15, roofStyle: 'flat', signTitle: 'MEGA MART', signSub: 'City Hypermarket', signColor: '#0369a1' },
    { x: 71, z: 49.5, w: 7.6, d: 6.0, h: 10.2, rotY: Math.PI, wallHex: 0x6366f1, accentHex: 0xe0e7ff, roofStyle: 'flat', signTitle: 'METRO SUITES', signSub: 'Luxury Apartments', signColor: '#312e81' },
  ];
  suryaBuildings.forEach((b) => addCompositeCityBuilding(b, suryaGroup));

  // --- BESPOKE LANDMARK B: REALISTIC CITY HOSPITAL & TRAUMA CENTER (74, 83.2) ---
  const hospRedBeacons: THREE.MeshStandardMaterial[] = [];
  const hospBlueBeacons: THREE.MeshStandardMaterial[] = [];
  const hospCrossMats: THREE.MeshStandardMaterial[] = [];

  const buildDetailedCityHospital = (hx: number, hz: number, rotY: number) => {
    const hosp = new THREE.Group();
    hosp.position.set(hx, 0, hz);
    hosp.rotation.y = rotY;

    const clinicalWhiteMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42 }));
    const medicalTealMat = track(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.18 }));
    const erCrimsonMat = track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38 }));
    const hospGlassMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        emissive: 0x38bdf8,
        emissiveIntensity: 0,
        roughness: 0.08,
        metalness: 0.72,
      })
    );
    cityNightGlassMats.push(hospGlassMat);
    const ambRedLightMat = track(
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0, roughness: 0.2 })
    );
    const ambBlueLightMat = track(
      new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 0, roughness: 0.2 })
    );
    const redCrossMat = track(
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0, roughness: 0.25 })
    );
    hospRedBeacons.push(ambRedLightMat);
    hospBlueBeacons.push(ambBlueLightMat);
    hospCrossMats.push(redCrossMat);

    // 1. Hospital Campus Plinth + Wheelchair Access Ramp
    const basePlinth = new THREE.Mesh(track(new THREE.BoxGeometry(11.8, 0.38, 7.4)), stoneMat);
    basePlinth.position.y = 0.19;
    basePlinth.receiveShadow = true;
    hosp.add(basePlinth);

    const ramp = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.22, 1.15)), stoneMat);
    ramp.position.set(-2.6, 0.22, 3.85);
    ramp.rotation.z = -0.11;
    hosp.add(ramp);
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(3.1, 0.05, 0.05)), darkTrimMat);
    rail.position.set(-2.6, 0.84, 4.35);
    rail.rotation.z = -0.11;
    hosp.add(rail);

    // 2. Main 4-Story Inpatient Medical Tower + Stepped Emergency Wing
    const mainTower = new THREE.Mesh(track(new THREE.BoxGeometry(8.0, 10.2, 6.4)), clinicalWhiteMat);
    mainTower.position.set(-1.3, 0.38 + 5.1, -0.1);
    mainTower.castShadow = true;
    mainTower.receiveShadow = true;
    hosp.add(mainTower);

    const erWing = new THREE.Mesh(track(new THREE.BoxGeometry(3.6, 5.2, 5.8)), clinicalWhiteMat);
    erWing.position.set(4.1, 0.38 + 2.6, 0.15);
    erWing.castShadow = true;
    erWing.receiveShadow = true;
    hosp.add(erWing);

    // Medical teal architectural louvers & floor bands
    for (let fl = 0; fl < 4; fl++) {
      const fy = 0.38 + (fl + 0.55) * 2.48;
      if (fl > 0) {
        const band = new THREE.Mesh(track(new THREE.BoxGeometry(8.22, 0.16, 6.62)), medicalTealMat);
        band.position.set(-1.3, 0.38 + fl * 2.48, -0.1);
        hosp.add(band);
        const wRow = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 1.32, 6.48)), windowGlowMat);
        wRow.position.set(-1.3, fy, -0.1);
        hosp.add(wRow);
        const wSide = new THREE.Mesh(track(new THREE.BoxGeometry(8.08, 1.24, 4.6)), windowGlowMat);
        wSide.position.set(-1.3, fy, -0.1);
        hosp.add(wSide);
      }
    }
    const erBand = new THREE.Mesh(track(new THREE.BoxGeometry(3.75, 0.18, 5.95)), erCrimsonMat);
    erBand.position.set(4.1, 3.0, 0.15);
    hosp.add(erBand);
    const erWin = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 1.25, 5.88)), windowGlowMat);
    erWin.position.set(4.1, 4.2, 0.15);
    hosp.add(erWin);

    // 3. Glass Atrium Entrance & Automatic Double Doors
    const lobbyGlass = new THREE.Mesh(track(new THREE.BoxGeometry(3.6, 2.75, 0.34)), hospGlassMat);
    lobbyGlass.position.set(-1.3, 1.75, 3.16);
    hosp.add(lobbyGlass);
    const lobbyCanopy = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 0.18, 1.45)), medicalTealMat);
    lobbyCanopy.position.set(-1.3, 3.12, 3.72);
    hosp.add(lobbyCanopy);

    // 4. Covered Emergency / Ambulance Portico + Red/White Bay Pavement
    const erCanopy = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 0.24, 3.2)), erCrimsonMat);
    erCanopy.position.set(4.0, 3.35, 3.95);
    erCanopy.castShadow = true;
    hosp.add(erCanopy);
    const erCanopyTrim = new THREE.Mesh(track(new THREE.BoxGeometry(4.26, 0.1, 3.26)), clinicalWhiteMat);
    erCanopyTrim.position.set(4.0, 3.48, 3.95);
    hosp.add(erCanopyTrim);
    [2.15, 5.85].forEach((px) => {
      const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.16, 3.0, 8)), clinicalWhiteMat);
      col.position.set(px, 1.85, 5.3);
      hosp.add(col);
      const colRed = new THREE.Mesh(track(new THREE.CylinderGeometry(0.155, 0.155, 0.45, 8)), erCrimsonMat);
      colRed.position.set(px, 0.72, 5.3);
      hosp.add(colRed);
    });

    // Red-striped Emergency Drop-off Bay on ground
    const bayPad = new THREE.Mesh(
      track(new THREE.BoxGeometry(3.8, 0.03, 3.6)),
      track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 }))
    );
    bayPad.position.set(4.0, 0.02, 4.35);
    hosp.add(bayPad);
    [-1.7, 1.7].forEach((bx) => {
      const stripe = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.035, 3.5)), erCrimsonMat);
      stripe.position.set(4.0 + bx, 0.024, 4.35);
      hosp.add(stripe);
    });

    // 5. Detailed Parked 3D Ambulance inside Emergency Bay
    const amb = new THREE.Group();
    amb.position.set(4.0, 0, 4.45);
    amb.rotation.y = Math.PI * 0.5;
    const ambBox = new THREE.Mesh(track(new THREE.BoxGeometry(2.15, 1.18, 1.34)), clinicalWhiteMat);
    ambBox.position.set(-0.35, 0.84, 0);
    ambBox.castShadow = true;
    amb.add(ambBox);
    const ambCab = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.92, 1.28)), clinicalWhiteMat);
    ambCab.position.set(1.12, 0.72, 0);
    ambCab.castShadow = true;
    amb.add(ambCab);
    const ambWindshield = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.46, 1.14)), hospGlassMat);
    ambWindshield.position.set(1.38, 0.96, 0);
    ambWindshield.rotation.z = -0.35;
    amb.add(ambWindshield);
    const ambStripe = new THREE.Mesh(track(new THREE.BoxGeometry(3.0, 0.18, 1.36)), erCrimsonMat);
    ambStripe.position.set(0.08, 0.68, 0);
    amb.add(ambStripe);
    // Ambulance side Red Crosses
    [-0.68, 0.68].forEach((sz) => {
      const ch = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.14, 0.02)), redCrossMat);
      ch.position.set(-0.35, 1.06, sz);
      amb.add(ch);
      const cv = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.42, 0.02)), redCrossMat);
      cv.position.set(-0.35, 1.06, sz);
      amb.add(cv);
    });
    // Flashing Red/Blue Emergency Roof Lightbar
    const barRed = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.14, 0.44)), ambRedLightMat);
    barRed.position.set(0.88, 1.26, -0.26);
    amb.add(barRed);
    const barBlue = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.14, 0.44)), ambBlueLightMat);
    barBlue.position.set(0.88, 1.26, 0.26);
    amb.add(barBlue);
    // Ambulance Wheels
    const wheelMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.78 }));
    const rimMat = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.7 }));
    [-0.95, 1.15].forEach((wx) => {
      [-0.66, 0.66].forEach((wz) => {
        const tire = new THREE.Mesh(track(new THREE.CylinderGeometry(0.26, 0.26, 0.18, 12)), wheelMat);
        tire.rotation.x = Math.PI / 2;
        tire.position.set(wx, 0.26, wz);
        amb.add(tire);
        const rim = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.14, 0.2, 10)), rimMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.set(wx, 0.26, wz);
        amb.add(rim);
      });
    });
    hosp.add(amb);

    // 6. Glowing 3D Red Medical Crosses on Tower Facade & Rooftop Beacon
    const addMedicalCross = (cx: number, cy: number, cz: number, scale: number) => {
      const cGrp = new THREE.Group();
      cGrp.position.set(cx, cy, cz);
      const back = new THREE.Mesh(track(new THREE.BoxGeometry(1.3 * scale, 1.3 * scale, 0.14)), clinicalWhiteMat);
      cGrp.add(back);
      const barH = new THREE.Mesh(track(new THREE.BoxGeometry(0.92 * scale, 0.28 * scale, 0.2)), redCrossMat);
      cGrp.add(barH);
      const barV = new THREE.Mesh(track(new THREE.BoxGeometry(0.28 * scale, 0.92 * scale, 0.2)), redCrossMat);
      cGrp.add(barV);
      hosp.add(cGrp);
    };
    addMedicalCross(-1.3, 8.95, 3.18, 1.15);
    addMedicalCross(4.1, 4.55, 3.12, 0.82);

    // 7. Rooftop Helipad ('H') & Medical HVAC Deck
    const roofY = 10.58;
    const helipadDeck = new THREE.Mesh(track(new THREE.CylinderGeometry(2.55, 2.7, 0.24, 24)), darkTrimMat);
    helipadDeck.position.set(-1.3, roofY + 0.12, -0.1);
    hosp.add(helipadDeck);
    const helipadRing = new THREE.Mesh(
      track(new THREE.RingGeometry(2.05, 2.3, 24)),
      track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 }))
    );
    helipadRing.rotation.x = -Math.PI / 2;
    helipadRing.position.set(-1.3, roofY + 0.25, -0.1);
    hosp.add(helipadRing);
    [-0.55, 0.55].forEach((hxOff) => {
      const hSide = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 0.04, 1.65)), clinicalWhiteMat);
      hSide.position.set(-1.3 + hxOff, roofY + 0.25, -0.1);
      hosp.add(hSide);
    });
    const hCross = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.04, 0.26)), clinicalWhiteMat);
    hCross.position.set(-1.3, roofY + 0.25, -0.1);
    hosp.add(hCross);
    // Perimeter helipad corner guide lights
    for (let hl = 0; hl < 4; hl++) {
      const ang = (hl / 4) * Math.PI * 2 + Math.PI / 4;
      const gLight = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 8, 8)), cityLampBulbMat);
      gLight.position.set(-1.3 + Math.cos(ang) * 2.42, roofY + 0.3, -0.1 + Math.sin(ang) * 2.42);
      hosp.add(gLight);
    }

    // Illuminated CITY HOSPITAL & EMERGENCY Signboards
    const hospSignTex = track(createNeonSignTexture('CITY HOSPITAL', '24H Emergency · ICU · Trauma', '#991b1b', '#ffffff'));
    const hospSignMat = track(
      new THREE.MeshStandardMaterial({
        map: hospSignTex,
        emissive: 0xffffff,
        emissiveMap: hospSignTex,
        emissiveIntensity: 0,
        roughness: 0.22,
      })
    );
    citySignMats.push(hospSignMat);
    const hospSign = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 1.12, 0.18)), hospSignMat);
    hospSign.position.set(-1.3, 6.7, 3.22);
    hosp.add(hospSign);

    const erSignTex = track(createNeonSignTexture('EMERGENCY 24H', 'Ambulance Drop-Off Bay', '#dc2626', '#fef08a'));
    const erSignMat = track(
      new THREE.MeshStandardMaterial({
        map: erSignTex,
        emissive: 0xffffff,
        emissiveMap: erSignTex,
        emissiveIntensity: 0,
        roughness: 0.22,
      })
    );
    citySignMats.push(erSignMat);
    const erSign = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.56, 0.14)), erSignMat);
    erSign.position.set(4.0, 3.65, 5.58);
    hosp.add(erSign);

    suryaGroup.add(hosp);
    // Footprint collision rotated by Math.PI (local +Z points to world -Z)
    const cosR = Math.cos(rotY);
    const sinR = Math.sin(rotY);
    const toWorld = (lx: number, lz: number): [number, number] => [
      hx + lx * cosR + lz * sinR,
      hz - lx * sinR + lz * cosR,
    ];
    const [b1x, b1z] = toWorld(-5.9, -3.7);
    const [b2x, b2z] = toWorld(5.9, 3.6);
    obstacles.push({
      minX: Math.min(b1x, b2x),
      maxX: Math.max(b1x, b2x),
      minZ: Math.min(b1z, b2z),
      maxZ: Math.max(b1z, b2z),
    });
    aircraftBuildings.push({
      minX: Math.min(b1x, b2x),
      maxX: Math.max(b1x, b2x),
      minZ: Math.min(b1z, b2z),
      maxZ: Math.max(b1z, b2z),
      maxY: 11.4,
    });
    // Ambulance collision box in the emergency bay
    const [a1x, a1z] = toWorld(3.0, 3.5);
    const [a2x, a2z] = toWorld(5.0, 5.4);
    obstacles.push({
      minX: Math.min(a1x, a2x),
      maxX: Math.max(a1x, a2x),
      minZ: Math.min(a1z, a2z),
      maxZ: Math.max(a1z, a2z),
    });
  };
  buildDetailedCityHospital(74, 83.2, Math.PI);

  // Sunrise Petrol & EV Charging Station near Surya Nagar (x: 113, z: 55)
  const fuelStation = new THREE.Group();
  fuelStation.position.set(113, 0, 55);
  const fuelCanopy = new THREE.Mesh(
    track(new THREE.BoxGeometry(6.8, 0.36, 4.8)),
    track(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.42 }))
  );
  fuelCanopy.position.y = 3.25;
  fuelStation.add(fuelCanopy);
  [-2.6, 2.6].forEach((fx) => {
    const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.18, 3.2, 8)), stoneMat);
    col.position.set(fx, 1.6, 0);
    fuelStation.add(col);
  });
  [-1.2, 1.2].forEach((px) => {
    const pump = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.65, 1.35, 0.55)),
      track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 }))
    );
    pump.position.set(px, 0.72, 0);
    fuelStation.add(pump);
  });
  suryaGroup.add(fuelStation);
  obstacles.push({ minX: 109.8, maxX: 116.2, minZ: 54.1, maxZ: 55.9 });
  aircraftBuildings.push({ minX: 109.5, maxX: 116.5, minZ: 52.5, maxZ: 57.5, maxY: 3.6 });

  // --- CITY 4: BIRAT DOWNTOWN EAST METRO (x: 246..304, z: -26..64) ---
  const biratBuildings: BuildingSpec[] = [
    { x: 292, z: 34, w: 7.8, d: 10.2, h: 18.5, rotY: -Math.PI / 2, wallHex: 0x1e293b, accentHex: 0x38bdf8, roofStyle: 'spire', signTitle: 'BIRAT TOWERS', signSub: 'Skyline Tech Center', signColor: '#0284c7' },
    { x: 290, z: 16, w: 7.6, d: 8.6, h: 14.2, rotY: -Math.PI / 2, wallHex: 0x0f766e, accentHex: 0xfacc15, roofStyle: 'spire', signTitle: 'GRAND MALL', signSub: 'Shopping & Dining', signColor: '#115e59' },
    { x: 290, z: 50, w: 7.8, d: 8.6, h: 12.6, rotY: -Math.PI / 2, wallHex: 0x4f46e5, accentHex: 0xf472b6, roofStyle: 'flat', signTitle: 'CITY HOTEL', signSub: 'Grand Eastern Residency', signColor: '#3730a3' },
    { x: 256, z: -21.5, w: 9.2, d: 6.4, h: 11.8, rotY: 0, wallHex: 0x0284c7, accentHex: 0xbae6fd, roofStyle: 'flat', signTitle: 'TECH HUB', signSub: 'Software & Robotics', signColor: '#0c4a6e' },
    { x: 258.5, z: 54.5, w: 8.8, d: 6.6, h: 10.6, rotY: Math.PI, wallHex: 0xd97706, accentHex: 0xfef3c7, roofStyle: 'pagoda', signTitle: 'BUS TERMINAL', signSub: 'East Highway Express', signColor: '#78350f' },
    { x: 274, z: -22, w: 8.4, d: 6.4, h: 15.2, rotY: 0, wallHex: 0x334155, accentHex: 0xf97316, roofStyle: 'spire' },
  ];
  biratBuildings.forEach((b) => addCompositeCityBuilding(b, biratGroup));

  // Detailed Multi-Tiered City Park Trees (layered canopies + blossoms) in all 4 City Districts
  const trunkGeo = track(new THREE.CylinderGeometry(0.13, 0.24, 1.55, 8));
  const crownGeo = track(new THREE.IcosahedronGeometry(0.98, 1));
  const subCrownGeo = track(new THREE.IcosahedronGeometry(0.72, 1));
  const crownMatMain = track(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.78 }));
  const crownMatLight = track(new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.74 }));
  const treeCoords: [number, number][] = [
    [-136.5, 66],
    [-111.5, 66],
    [-141.5, 54.5],
    [-112, 48],
    [-150, 8.5],
    [-174.5, 8.5],
    [-152, -30.5],
    [-174, -30.5],
    [-146, 24],
    [-141, 38],
    [76, 68],
    [106, 60],
    [82, 70.5],
    [103, 70.5],
    [260, 24],
    [257, 36],
    [285.5, 22],
    [285.5, 45],
    [262, -6],
    [282, -6],
  ];
  const trunksInst = new THREE.InstancedMesh(trunkGeo, woodMat, treeCoords.length);
  const crownsInst = new THREE.InstancedMesh(crownGeo, crownMatMain, treeCoords.length);
  const crownsTopInst = new THREE.InstancedMesh(subCrownGeo, crownMatLight, treeCoords.length);
  const crownsSideInst = new THREE.InstancedMesh(subCrownGeo, crownMatMain, treeCoords.length);
  const tDummy = new THREE.Object3D();
  treeCoords.forEach(([tx, tz], i) => {
    const sc = 0.92 + (i % 3) * 0.14;
    tDummy.position.set(tx, 0.76 * sc, tz);
    tDummy.rotation.set(0, i * 0.7, 0);
    tDummy.scale.setScalar(sc);
    tDummy.updateMatrix();
    trunksInst.setMatrixAt(i, tDummy.matrix);

    tDummy.position.set(tx, 2.05 * sc, tz);
    tDummy.scale.set(1.05 * sc, 0.95 * sc, 1.05 * sc);
    tDummy.updateMatrix();
    crownsInst.setMatrixAt(i, tDummy.matrix);

    tDummy.position.set(tx + 0.18, 2.68 * sc, tz - 0.12);
    tDummy.scale.set(sc, sc * 0.92, sc);
    tDummy.updateMatrix();
    crownsTopInst.setMatrixAt(i, tDummy.matrix);

    tDummy.position.set(tx - 0.42, 1.88 * sc, tz + 0.34);
    tDummy.scale.set(sc * 0.9, sc * 0.85, sc * 0.9);
    tDummy.updateMatrix();
    crownsSideInst.setMatrixAt(i, tDummy.matrix);

    obstacles.push({ minX: tx - 0.25, maxX: tx + 0.25, minZ: tz - 0.25, maxZ: tz + 0.25 });
  });
  [trunksInst, crownsInst, crownsTopInst, crownsSideInst].forEach((inst) => {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
  });
  group.add(trunksInst, crownsInst, crownsTopInst, crownsSideInst);

  // =========================================================================
  // 6. URBAN STREET DETAILS ACROSS ALL 4 CITIES (CROSSWALKS, BENCHES,
  //    FLOWER PLANTERS, STREET KIOSKS, LAKESIDE RAILINGS & MEADOW GRASS)
  // =========================================================================
  // 6a. City Zebra Crosswalks on internal boulevards & chowk approaches
  const addCityZebra = (cx: number, cz: number, yaw: number, targetParent: THREE.Group = group) => {
    const zGrp = new THREE.Group();
    zGrp.position.set(cx, 0.058, cz);
    zGrp.rotation.y = yaw;
    for (let s = -2; s <= 2; s++) {
      const bar = new THREE.Mesh(track(new THREE.PlaneGeometry(0.42, 2.5)), whiteStripeMat);
      bar.rotation.x = -Math.PI / 2;
      bar.position.set(s * 0.72, 0, 0);
      bar.renderOrder = 2;
      zGrp.add(bar);
    }
    targetParent.add(zGrp);
  };
  // Lalitpur
  addCityZebra(-124, 74.8, 0, lalitpurGroup);
  addCityZebra(-138, 60.0, 0.34, lalitpurGroup);
  // Pokhara
  addCityZebra(-156, -26.3, 0, pokharaGroup);
  addCityZebra(-169, -12, Math.PI / 2, pokharaGroup);
  // Surya Nagar
  addCityZebra(92, 74.8, 0, suryaGroup);
  addCityZebra(108, 65.2, -0.15, suryaGroup);
  // Birat Metro
  addCityZebra(274, 4, Math.PI / 2, biratGroup);
  addCityZebra(277.8, 50.8, Math.PI / 2 - 0.3, biratGroup);

  // 6b. City Plaza Benches & Colorful Marigold Flower Planters
  const benchWoodMat = track(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.72 }));
  const benchIronMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.6 }));
  const planterBrickMat = track(new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.85 }));
  const soilMat = track(new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.95 }));
  const leafBedMat = track(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78 }));
  const flowerColors = [0xf43f5e, 0xfacc15, 0xf97316, 0xa855f7, 0x38bdf8];
  const flowerMats = flowerColors.map((hex) =>
    track(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.48 }))
  );

  const addCityBench = (bx: number, bz: number, yaw: number, targetParent: THREE.Group = group) => {
    const bGrp = new THREE.Group();
    bGrp.position.set(bx, 0, bz);
    bGrp.rotation.y = yaw;
    const seat = new THREE.Mesh(track(new THREE.BoxGeometry(1.55, 0.08, 0.52)), benchWoodMat);
    seat.position.y = 0.44;
    bGrp.add(seat);
    const back = new THREE.Mesh(track(new THREE.BoxGeometry(1.55, 0.4, 0.07)), benchWoodMat);
    back.position.set(0, 0.68, -0.22);
    back.rotation.x = -0.15;
    bGrp.add(back);
    [-0.64, 0.64].forEach((lx) => {
      const leg = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.44, 0.48)), benchIronMat);
      leg.position.set(lx, 0.22, 0);
      bGrp.add(leg);
    });
    targetParent.add(bGrp);
    obstacles.push({ minX: bx - 0.82, maxX: bx + 0.82, minZ: bz - 0.36, maxZ: bz + 0.36 });
  };

  const addCityPlanter = (px: number, pz: number, targetParent: THREE.Group = group) => {
    const pGrp = new THREE.Group();
    pGrp.position.set(px, 0, pz);
    const box = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 0.34, 0.95)), planterBrickMat);
    box.position.y = 0.17;
    pGrp.add(box);
    const soil = new THREE.Mesh(track(new THREE.BoxGeometry(1.74, 0.08, 0.8)), soilMat);
    soil.position.y = 0.34;
    pGrp.add(soil);
    for (let f = 0; f < 5; f++) {
      const fx = -0.64 + f * 0.32;
      const fz = (f % 2 === 0 ? 1 : -1) * 0.16;
      const bush = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.18, 0)), leafBedMat);
      bush.position.set(fx, 0.44, fz);
      pGrp.add(bush);
      const bloom = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.09, 7, 7)),
        flowerMats[(f + Math.abs(Math.round(px))) % flowerMats.length]
      );
      bloom.position.set(fx, 0.57, fz);
      pGrp.add(bloom);
    }
    targetParent.add(pGrp);
    obstacles.push({ minX: px - 1.0, maxX: px + 1.0, minZ: pz - 0.52, maxZ: pz + 0.52 });
  };

  // Lalitpur benches & planters (inside high-detail LOD group)
  addCityBench(-138, 66.8, Math.PI / 2, lalitpurDetail);
  addCityBench(-138, 69.0, Math.PI / 2, lalitpurDetail);
  addCityBench(-110.5, 68.5, -Math.PI / 2, lalitpurDetail);
  addCityBench(-136.5, 54.5, Math.PI / 2, lalitpurDetail);
  addCityPlanter(-139.0, 67.5, lalitpurDetail);
  addCityPlanter(-110.5, 67.0, lalitpurDetail);
  addCityPlanter(-124, 51, lalitpurDetail);
  addCityPlanter(-138, 78.8, lalitpurDetail);

  // Pokhara Lakeside benches & planters
  addCityBench(-150, 19.6, 0, pokharaDetail);
  addCityBench(-162, 19.6, 0, pokharaDetail);
  addCityBench(-173.5, 19.6, 0, pokharaDetail);
  addCityBench(-143.5, 29.0, -Math.PI / 2, pokharaDetail);
  addCityPlanter(-156, 19.6, pokharaDetail);
  addCityPlanter(-165.5, 19.6, pokharaDetail);
  addCityPlanter(-153, -15, pokharaDetail);
  addCityPlanter(-162, -15, pokharaDetail);

  // Surya Nagar benches & planters
  addCityBench(77.5, 67.5, Math.PI / 2, suryaDetail);
  addCityBench(106, 56, -Math.PI / 2, suryaDetail);
  addCityBench(82, 78.8, Math.PI, suryaDetail);
  addCityBench(105, 78.8, Math.PI, suryaDetail);
  addCityPlanter(77.5, 69.5, suryaDetail);
  addCityPlanter(107.5, 60.5, suryaDetail);
  addCityPlanter(86, 51.5, suryaDetail);
  addCityPlanter(93, 50.0, suryaDetail);

  // Birat Metro benches & planters
  addCityBench(262, 22, Math.PI / 2, biratDetail);
  addCityBench(260, 26, Math.PI / 2, biratDetail);
  addCityBench(285.5, 24, -Math.PI / 2, biratDetail);
  addCityBench(285.5, 45, -Math.PI / 2, biratDetail);
  addCityPlanter(259, 19, biratDetail);
  addCityPlanter(258, 23, biratDetail);
  addCityPlanter(282, 8, biratDetail);
  addCityPlanter(284, 55, biratDetail);

  // 6c. Vibrant Street Market Kiosks (Tea/Momo Stalls, Boat Tickets & Book/Fruit Carts)
  const addStreetKiosk = (
    kx: number,
    kz: number,
    yaw: number,
    awningHex: number,
    stripeHex: number,
    targetParent: THREE.Group = group
  ) => {
    const kGrp = new THREE.Group();
    kGrp.position.set(kx, 0, kz);
    kGrp.rotation.y = yaw;
    const baseMat = track(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.78 }));
    const counter = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 0.92, 1.15)), baseMat);
    counter.position.y = 0.46;
    kGrp.add(counter);

    const topMat = track(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.5 }));
    const tableTop = new THREE.Mesh(track(new THREE.BoxGeometry(2.26, 0.08, 1.28)), topMat);
    tableTop.position.y = 0.95;
    kGrp.add(tableTop);

    [-0.95, 0.95].forEach((px) => {
      [-0.48, 0.48].forEach((pz) => {
        const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.04, 1.35, 6)), benchIronMat);
        post.position.set(px, 1.62, pz);
        kGrp.add(post);
      });
    });

    const roofMat = track(new THREE.MeshStandardMaterial({ color: awningHex, roughness: 0.6 }));
    roofMat.userData.snowRole = 'roof';
    const roof = new THREE.Mesh(track(new THREE.BoxGeometry(2.45, 0.14, 1.55)), roofMat);
    roof.position.y = 2.34;
    roof.rotation.x = 0.08;
    kGrp.add(roof);

    const trim = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.48, 0.14, 0.24)),
      track(new THREE.MeshStandardMaterial({ color: stripeHex, roughness: 0.5 }))
    );
    trim.position.set(0, 2.24, 0.72);
    kGrp.add(trim);

    // Display jars/crates + hanging warm bulb
    [-0.55, 0, 0.55].forEach((cx, ci) => {
      const crate = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.38, 0.22, 0.34)),
        flowerMats[(ci + 1) % flowerMats.length]
      );
      crate.position.set(cx, 1.1, 0.14);
      kGrp.add(crate);
    });
    const bulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.09, 8, 8)), cityLampBulbMat);
    bulb.position.set(0, 2.16, 0.52);
    kGrp.add(bulb);

    targetParent.add(kGrp);
    obstacles.push({ minX: kx - 1.15, maxX: kx + 1.15, minZ: kz - 0.72, maxZ: kz + 0.72 });
  };

  // Two lively street kiosks in every city!
  addStreetKiosk(-140, 70.0, 0, 0xdc2626, 0xfacc15, lalitpurDetail); // Lalitpur Newari Tea Stall
  addStreetKiosk(-109, 70.0, 0, 0x0f766e, 0xfde047, lalitpurDetail); // Lalitpur Handicraft Stand
  addStreetKiosk(-194.5, 22.8, 0, 0x0284c7, 0xf8fafc, pokharaDetail); // Pokhara Boating Ticket Booth (by Main Ghat Pier!)
  addStreetKiosk(-151, -30.5, 0, 0xf97316, 0xfef08a, pokharaDetail); // Pokhara Momo & Juice Cart
  addStreetKiosk(77, 70.2, 0, 0x16a34a, 0xfef08a, suryaDetail); // Surya Nagar Fresh Juice Kiosk
  addStreetKiosk(107, 70.2, 0, 0x2563eb, 0xfde047, suryaDetail); // Surya Nagar Book & Coffee Stall
  addStreetKiosk(258, 28, Math.PI / 2, 0xe11d48, 0xfacc15, biratDetail); // Birat Metro Snack & Chai Hub
  addStreetKiosk(258, 33, Math.PI / 2, 0x7c3aed, 0x38bdf8, biratDetail); // Birat Metro Bus Ticket Kiosk

  // Filter curved-road streetlamps against dense sampled road points, junctions, roundabouts, main highway, Phewa Lake & obstacles
  const isCityLampClear = (lx: number, lz: number): boolean => {
    if (isPointOnMainHighway(lx, lz, 1.55)) return false;
    if (isPointNearRoundabout(lx, lz, 1.6)) return false;
    if (isPointNearJunction(lx, lz, 4.9)) return false;
    for (let s = 0; s < sampledRoadClearPts.length; s++) {
      const sp = sampledRoadClearPts[s];
      if (Math.hypot(lx - sp.x, lz - sp.z) < sp.minDist) return false;
    }
    if (isInPhewaLake(lx, lz)) return false;
    for (let i = 0; i < obstacles.length; i++) {
      const ob = obstacles[i];
      if (lx >= ob.minX - 0.55 && lx <= ob.maxX + 0.55 && lz >= ob.minZ - 0.55 && lz <= ob.maxZ + 0.55) {
        return false;
      }
    }
    return true;
  };
  const cityLampSpecs = rawCityLampCandidates.filter((sp) => isCityLampClear(sp.x, sp.z));
  if (cityLampSpecs.length > 0) {
    const pGeo = track(new THREE.CylinderGeometry(0.06, 0.085, 3.4, 7));
    const aGeo = track(new THREE.BoxGeometry(0.08, 0.08, 0.62));
    const bGeo = track(new THREE.SphereGeometry(0.16, 8, 8));
    const poolGeo = track(new THREE.CircleGeometry(2.55, 16));
    const poleMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.65 }));

    const poolCanvas = document.createElement('canvas');
    poolCanvas.width = 64;
    poolCanvas.height = 64;
    const pCtx = poolCanvas.getContext('2d');
    if (pCtx) {
      const grad = pCtx.createRadialGradient(32, 32, 2, 32, 32, 32);
      grad.addColorStop(0, 'rgba(255, 232, 196, 0.78)');
      grad.addColorStop(0.45, 'rgba(255, 200, 138, 0.34)');
      grad.addColorStop(1, 'rgba(245, 168, 92, 0)');
      pCtx.fillStyle = grad;
      pCtx.fillRect(0, 0, 64, 64);
    }
    const poolTex = track(new THREE.CanvasTexture(poolCanvas));
    poolTex.colorSpace = THREE.SRGBColorSpace;
    const poolMat = track(
      new THREE.MeshBasicMaterial({
        map: poolTex,
        color: 0xffcda0,
        transparent: true,
        opacity: 0.24,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -5,
      })
    );

    const poles = new THREE.InstancedMesh(pGeo, poleMat, cityLampSpecs.length);
    const arms = new THREE.InstancedMesh(aGeo, poleMat, cityLampSpecs.length);
    const bulbs = new THREE.InstancedMesh(bGeo, cityLampBulbMat, cityLampSpecs.length);
    const pools = new THREE.InstancedMesh(poolGeo, poolMat, cityLampSpecs.length);
    pools.renderOrder = 3;
    const lDummy = new THREE.Object3D();

    cityLampSpecs.forEach((sp, i) => {
      lDummy.position.set(sp.x, 1.7, sp.z);
      lDummy.rotation.set(0, sp.yaw, 0);
      lDummy.updateMatrix();
      poles.setMatrixAt(i, lDummy.matrix);

      lDummy.position.set(sp.x + Math.sin(sp.yaw) * 0.28, 3.35, sp.z + Math.cos(sp.yaw) * 0.28);
      lDummy.updateMatrix();
      arms.setMatrixAt(i, lDummy.matrix);

      const bx = sp.x + Math.sin(sp.yaw) * 0.55;
      const bz = sp.z + Math.cos(sp.yaw) * 0.55;
      lDummy.position.set(bx, 3.24, bz);
      lDummy.updateMatrix();
      bulbs.setMatrixAt(i, lDummy.matrix);

      lDummy.position.set(bx, 0.066, bz);
      lDummy.rotation.set(-Math.PI / 2, 0, 0);
      lDummy.updateMatrix();
      pools.setMatrixAt(i, lDummy.matrix);

      obstacles.push({
        minX: sp.x - 0.18,
        maxX: sp.x + 0.18,
        minZ: sp.z - 0.18,
        maxZ: sp.z + 0.18,
      });
    });
    poles.instanceMatrix.needsUpdate = true;
    arms.instanceMatrix.needsUpdate = true;
    bulbs.instanceMatrix.needsUpdate = true;
    pools.instanceMatrix.needsUpdate = true;
    poles.computeBoundingSphere();
    arms.computeBoundingSphere();
    bulbs.computeBoundingSphere();
    pools.computeBoundingSphere();
    group.add(poles, arms, bulbs);
    cityLampPoolsGroup.add(pools);
  }

  // 6d. Extended Pokhara Phewa Lake Wooden Waterfront Railings & Lantern Bollards (North Promenade!)
  for (let lx = -248; lx <= -172; lx += 5.2) {
    if (lx > -205 && lx < -195) continue; // Open walkway leading to Main Boating Ghat Pier
    const lz = 20.6;
    const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.08, 0.78, 6)), woodMat);
    post.position.set(lx, 0.39, lz);
    pokharaDetail.add(post);
    const lantern = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 7, 7)), cityLampBulbMat);
    lantern.position.set(lx, 0.84, lz);
    pokharaDetail.add(lantern);
  }
  const lakeRailWest = new THREE.Mesh(track(new THREE.BoxGeometry(43.0, 0.07, 0.08)), woodMat);
  lakeRailWest.position.set(-226.5, 0.66, 20.6);
  pokharaDetail.add(lakeRailWest);
  const lakeRailEast = new THREE.Mesh(track(new THREE.BoxGeometry(23.0, 0.07, 0.08)), woodMat);
  lakeRailEast.position.set(-183.5, 0.66, 20.6);
  pokharaDetail.add(lakeRailEast);
  obstacles.push(
    { minX: -248.2, maxX: -204.8, minZ: 20.42, maxZ: 20.78 },
    { minX: -195.2, maxX: -171.8, minZ: 20.42, maxZ: 20.78 }
  );

  // 6e. Lush 3D Meadow Grass Tufts & Wildflowers in City Parks & Roadside Strips
  const cityGrassGeo = track(createDetailedGrassTuftGeometry());
  const cityGrassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.78,
      side: THREE.DoubleSide,
    })
  );
  const cityFlowerGeo = track(createMeadowFlowerGeometry());
  const cityFlowerMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 }));
  const cityGrassPts: { x: number; z: number; sc: number; rot: number; ci: number }[] = [];
  const cityFlowerPts: { x: number; z: number; sc: number; ci: number }[] = [];

  const grassParks: { cx: number; cz: number; rx: number; rz: number; count: number }[] = [
    { cx: -124, cz: 64, rx: 3.8, rz: 3.8, count: 24 }, // Lalitpur roundabout island
    { cx: -152, cz: 58, rx: 5.5, rz: 9.0, count: 32 }, // Lalitpur west park edge
    { cx: -206, cz: 20, rx: 34.0, rz: 1.8, count: 42 }, // Expanded Pokhara lakeside lawn strip
    { cx: -186, cz: -14, rx: 4.5, rz: 8.5, count: 28 }, // Pokhara west edge
    { cx: 92, cz: 64, rx: 3.6, rz: 3.6, count: 20 }, // Surya Nagar roundabout island
    { cx: 68, cz: 66, rx: 4.5, rz: 8.5, count: 28 }, // Surya Nagar west park edge
    { cx: 274, cz: 34, rx: 3.6, rz: 3.6, count: 20 }, // Birat roundabout island
    { cx: 252, cz: 24, rx: 4.8, rz: 14.0, count: 36 }, // Birat Metro park promenade
  ];
  let gIdx = 0;
  grassParks.forEach((pk) => {
    for (let k = 0; k < pk.count; k++) {
      gIdx += 1;
      const a = gIdx * 2.39996;
      const rad = Math.sqrt(((k + 0.5) / pk.count));
      const gx = pk.cx + Math.cos(a) * pk.rx * rad;
      const gz = pk.cz + Math.sin(a) * pk.rz * rad;
      if (isInPhewaLake(gx, gz)) continue;
      cityGrassPts.push({
        x: gx,
        z: gz,
        sc: 0.8 + (gIdx % 4) * 0.14,
        rot: (gIdx * 1.13) % (Math.PI * 2),
        ci: gIdx % 4,
      });
      if (k % 4 === 0) {
        cityFlowerPts.push({
          x: gx + 0.14,
          z: gz - 0.12,
          sc: 0.82 + (gIdx % 3) * 0.16,
          ci: gIdx % 5,
        });
      }
    }
  });

  const cityParkDetailGroup = new THREE.Group();
  group.add(cityParkDetailGroup);

  if (cityGrassPts.length > 0) {
    const cGrassInst = new THREE.InstancedMesh(cityGrassGeo, cityGrassMat, cityGrassPts.length);
    const cgDummy = new THREE.Object3D();
    const cgCol = new THREE.Color();
    const tints = [0x4ade80, 0x22c55e, 0x84cc16, 0x16a34a];
    cityGrassPts.forEach((g, idx) => {
      cgDummy.position.set(g.x, 0.015, g.z);
      cgDummy.rotation.set(0, g.rot, 0);
      cgDummy.scale.setScalar(g.sc);
      cgDummy.updateMatrix();
      cGrassInst.setMatrixAt(idx, cgDummy.matrix);
      cGrassInst.setColorAt(idx, cgCol.setHex(tints[g.ci]));
    });
    cGrassInst.instanceMatrix.needsUpdate = true;
    if (cGrassInst.instanceColor) cGrassInst.instanceColor.needsUpdate = true;
    cGrassInst.computeBoundingSphere();
    cityParkDetailGroup.add(cGrassInst);
  }
  if (cityFlowerPts.length > 0) {
    const cFlowerInst = new THREE.InstancedMesh(cityFlowerGeo, cityFlowerMat, cityFlowerPts.length);
    const cfDummy = new THREE.Object3D();
    const cfCol = new THREE.Color();
    const flPalette = [0xfef08a, 0xffffff, 0xfb7185, 0xc084fc, 0x38bdf8];
    cityFlowerPts.forEach((fl, idx) => {
      cfDummy.position.set(fl.x, 0.015, fl.z);
      cfDummy.rotation.set(0, idx * 0.85, 0);
      cfDummy.scale.setScalar(fl.sc);
      cfDummy.updateMatrix();
      cFlowerInst.setMatrixAt(idx, cfDummy.matrix);
      cFlowerInst.setColorAt(idx, cfCol.setHex(flPalette[fl.ci]));
    });
    cFlowerInst.instanceMatrix.needsUpdate = true;
    if (cFlowerInst.instanceColor) cFlowerInst.instanceColor.needsUpdate = true;
    cFlowerInst.computeBoundingSphere();
    cityParkDetailGroup.add(cFlowerInst);
  }

  // Build Traffic Loops
  const westLoop = new THREE.CatmullRomCurve3(
    WEST_CITY_TRAFFIC_POINTS.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    true,
    'catmullrom',
    0.45
  );
  const northLoop = new THREE.CatmullRomCurve3(
    NORTH_LOOP_TRAFFIC_POINTS.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    true,
    'catmullrom',
    0.45
  );
  const eastLoop = new THREE.CatmullRomCurve3(
    EAST_CITY_TRAFFIC_POINTS.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    true,
    'catmullrom',
    0.45
  );
  const southLoop = new THREE.CatmullRomCurve3(
    SOUTH_LOOP_TRAFFIC_POINTS.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    true,
    'catmullrom',
    0.45
  );
  const pokharaLalitpurLoop = new THREE.CatmullRomCurve3(
    POKHARA_LALITPUR_LOCAL_POINTS.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    true,
    'catmullrom',
    0.45
  );
  const biratLoop = new THREE.CatmullRomCurve3(
    BIRAT_METRO_TRAFFIC_POINTS.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    true,
    'catmullrom',
    0.45
  );

  const update = (elapsed: number, delta: number, isNightOrDusk: boolean, highDetail = true) => {
    if (phewaLakeZoneGroup.visible) {
      lakeTex.offset.x += delta * 0.024;
      lakeTex.offset.y -= delta * 0.015;
      lakeCausticsTex.offset.x -= delta * 0.032;
      lakeCausticsTex.offset.y += delta * 0.021;
      templeDiyoMat.emissiveIntensity = isNightOrDusk ? 2.45 : 0.22;

      // Update all 7 Phewa Lake boats strictly inside water (skip player-driven boat)
      for (let i = 0; i < phewaBoats.length; i++) {
        const bt = phewaBoats[i];
        if (bt.riddenByPlayer) continue;
        if (bt.isCruising && !bt.parkedByPlayer) {
          const ang = bt.orbitAngle + elapsed * bt.orbitSpeed * bt.orbitDir;
          const rawWX = TAL_BARAHI_ISLAND.cx + Math.cos(ang) * bt.orbitRx;
          const rawWZ = TAL_BARAHI_ISLAND.cz + Math.sin(ang) * bt.orbitRz;
          const safe = clampToPhewaLakeWater(rawWX, rawWZ, 4.0);
          bt.x = safe.x;
          bt.z = safe.z;
          const tx = -Math.sin(ang) * bt.orbitRx * bt.orbitDir;
          const tz = Math.cos(ang) * bt.orbitRz * bt.orbitDir;
          bt.yaw = Math.atan2(tx, tz);
          bt.y = 0.175 + Math.sin(elapsed * 1.9 + bt.phase) * 0.025;
          bt.group.position.set(bt.x - PHEWA_LAKE.cx, bt.y, bt.z - PHEWA_LAKE.cz);
          bt.group.rotation.set(0, bt.yaw, Math.sin(elapsed * 1.45 + bt.phase) * 0.032);
          bt.wakeMesh.visible = true;
          const wp = 0.92 + Math.sin(elapsed * 4.5 + bt.phase) * 0.14;
          bt.wakeMesh.scale.set(wp, 1, wp);
        } else {
          // Strictly keep parked/moored boats floating safely inside water
          const safe = clampToPhewaLakeWater(bt.x, bt.z, 3.6);
          bt.x = safe.x;
          bt.z = safe.z;
          bt.y = 0.175 + Math.sin(elapsed * 1.85 + bt.phase) * 0.022;
          bt.group.position.set(bt.x - PHEWA_LAKE.cx, bt.y, bt.z - PHEWA_LAKE.cz);
          bt.group.rotation.set(0, bt.yaw, Math.sin(elapsed * 1.35 + bt.phase) * 0.028);
          bt.wakeMesh.visible = false;
        }
      }

      if (highDetail) {
        for (let i = 0; i < lakeFish.length; i++) {
          const f = lakeFish[i];
          const ang = f.phase + elapsed * f.speed * f.dir;
          const rawX = f.cx + Math.cos(ang) * f.rx;
          const rawZ = f.cz + Math.sin(ang) * f.rz;
          const safe = clampToPhewaLakeWater(PHEWA_LAKE.cx + rawX, PHEWA_LAKE.cz + rawZ, 4.4);
          const fx = safe.x - PHEWA_LAKE.cx;
          const fz = safe.z - PHEWA_LAKE.cz;
          const tx = -Math.sin(ang) * f.rx * f.dir;
          const tz = Math.cos(ang) * f.rz * f.dir;

          let fy = 0.07 + Math.sin(elapsed * 2.8 + f.phase) * 0.014;
          let pitch = 0;
          if (f.leaper && f.splashRing) {
            const cycle = (elapsed * 0.42 + f.phase * 0.37) % 1.0;
            if (cycle < 0.22) {
              const u = cycle / 0.22;
              const arc = Math.sin(u * Math.PI);
              fy = 0.07 + arc * 0.92;
              pitch = -Math.cos(u * Math.PI) * 0.72;
              f.splashRing.visible = true;
              f.splashRing.position.set(fx, 0.125, fz);
              const rs = 0.8 + arc * 2.2;
              f.splashRing.scale.set(rs, 1, rs);
            } else {
              f.splashRing.visible = false;
            }
          }

          f.group.position.set(fx, fy, fz);
          f.group.rotation.set(pitch, Math.atan2(tx, tz), Math.sin(elapsed * 6.5 + f.phase) * 0.05);
          f.tailPivot.rotation.y = Math.sin(elapsed * 13 + f.phase) * 0.42;
          f.pecL.rotation.y = 0.42 + Math.sin(elapsed * 8 + f.phase) * 0.18;
          f.pecR.rotation.y = -0.42 - Math.sin(elapsed * 8 + f.phase) * 0.18;
        }
        for (let i = 0; i < lakeDucks.length; i++) {
          const dk = lakeDucks[i];
          const ang = dk.phase + elapsed * dk.speed;
          const rawX = dk.cx + Math.cos(ang) * dk.rx;
          const rawZ = dk.cz + Math.sin(ang) * dk.rz;
          const safe = clampToPhewaLakeWater(PHEWA_LAKE.cx + rawX, PHEWA_LAKE.cz + rawZ, 4.2);
          const dx = safe.x - PHEWA_LAKE.cx;
          const dz = safe.z - PHEWA_LAKE.cz;
          const tx = -Math.sin(ang) * dk.rx;
          const tz = Math.cos(ang) * dk.rz;
          dk.group.position.set(dx, Math.sin(elapsed * 2.8 + dk.phase) * 0.018, dz);
          dk.group.rotation.y = Math.atan2(tx, tz);
        }
      }
    }

    cityParkDetailGroup.visible = highDetail;
    windowGlowMat.emissiveIntensity = isNightOrDusk ? 2.05 : 0;
    glassCurtainMat.emissiveIntensity = isNightOrDusk ? 1.15 : 0;
    cityLampBulbMat.emissiveIntensity = isNightOrDusk ? 2.55 : 0;
    cityLampPoolsGroup.visible = isNightOrDusk;
    spireBeaconMat.emissiveIntensity = isNightOrDusk ? (Math.sin(elapsed * 3.8) > 0 ? 2.5 : 0.15) : 0;
    for (let i = 0; i < citySignMats.length; i++) {
      citySignMats[i].emissiveIntensity = isNightOrDusk ? 1.75 : 0;
    }
    for (let i = 0; i < cityNightGlassMats.length; i++) {
      cityNightGlassMats[i].emissiveIntensity = isNightOrDusk ? 1.45 : 0;
    }
    if (suryaGroup.visible) {
      const flash = Math.floor(elapsed * 4.5) % 2 === 0;
      for (let i = 0; i < hospRedBeacons.length; i++) {
        hospRedBeacons[i].emissiveIntensity = isNightOrDusk ? (flash ? 2.6 : 0) : 0;
      }
      for (let i = 0; i < hospBlueBeacons.length; i++) {
        hospBlueBeacons[i].emissiveIntensity = isNightOrDusk ? (flash ? 0 : 2.6) : 0;
      }
      for (let i = 0; i < hospCrossMats.length; i++) {
        hospCrossMats[i].emissiveIntensity = isNightOrDusk ? 2.05 : 0;
      }
    }
  };

  return {
    group,
    districtZones,
    phewaBoats,
    aircraftBuildings,
    trafficCurves: {
      westLoop,
      northLoop,
      eastLoop,
      southLoop,
      pokharaLalitpurLoop,
      biratLoop,
    },
    update,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
