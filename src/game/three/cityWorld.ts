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
      [-191, 6],
      [-186, 32],
      [-164, 50],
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
  [-164, 50],
  [-186, 32],
  [-191, 6],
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
  [-164, 50],
  [-186, 32],
  [-191, 6],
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

// Phewa Mirror Lake bounds (Pokhara Lakeside south-west scenic waterfront!)
export const PHEWA_LAKE = {
  cx: -161,
  cz: 33,
  rx: 15.5,
  rz: 11.5,
};

export function isInPhewaLake(x: number, z: number): boolean {
  const dx = (x - PHEWA_LAKE.cx) / (PHEWA_LAKE.rx - 0.8);
  const dz = (z - PHEWA_LAKE.cz) / (PHEWA_LAKE.rz - 0.8);
  return dx * dx + dz * dz < 1.0;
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
    const sheerY = 0.28 + endRise * 0.26; // Graceful curved upward bow & stern rocker!
    const keelY = -0.07 + endRise * 0.24; // Curved bottom rising cleanly to stems
    const hw = Math.max(0.02, halfB * beamFactor);
    const z = (t - 0.5) * L;
    return { z, hw, sheerY, keelY };
  };

  // Build lofted outer & slightly-inset inner curved hull shells
  const buildBoatShell = (inset: number): THREE.BufferGeometry => {
    const zSegs = 22;
    const uSegs = 12;
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];

    for (let i = 0; i <= zSegs; i++) {
      const t = i / zSegs;
      const st = sampleHull(t);
      const effHW = Math.max(0.012, st.hw - inset);
      const effKeel = st.keelY + inset * 0.65;
      const effSheer = st.sheerY - inset * 0.12;
      for (let j = 0; j <= uSegs; j++) {
        const v = j / uSegs; // 0 = port sheer, 0.5 = keel, 1 = starboard sheer
        const ang = (v - 0.5) * Math.PI; // -pi/2..+pi/2
        const x = Math.sin(ang) * effHW;
        // Flared flat-ish bottom bilge curving smoothly up into rounded chines
        const yNorm = 1 - Math.pow(Math.cos(ang), 0.72);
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

  const outerHull = new THREE.Mesh(track(buildBoatShell(0)), outerHullMat);
  outerHull.castShadow = true;
  outerHull.receiveShadow = true;
  grp.add(outerHull);

  const innerHull = new THREE.Mesh(track(buildBoatShell(0.042)), innerHullMat);
  innerHull.receiveShadow = true;
  grp.add(innerHull);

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

  // 3. Exposed Inner Curved Wooden Frame Ribs + Slatted Teak Floorboards
  for (let r = 1; r <= 7; r++) {
    const rt = r / 8;
    const st = sampleHull(rt);
    const ribPts: THREE.Vector3[] = [];
    for (let j = 0; j <= 8; j++) {
      const ang = (j / 8 - 0.5) * Math.PI;
      const rx = Math.sin(ang) * Math.max(0.02, st.hw - 0.048);
      const ry = THREE.MathUtils.lerp(st.keelY + 0.038, st.sheerY - 0.02, 1 - Math.pow(Math.cos(ang), 0.72));
      ribPts.push(new THREE.Vector3(rx, ry, st.z));
    }
    grp.add(
      new THREE.Mesh(track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ribPts), 10, 0.017, 6, false)), darkWoodMat)
    );
  }
  // Longitudinal slatted duckboard planks inside bilge floor
  [-0.14, 0, 0.14].forEach((fx) => {
    const plank = new THREE.Mesh(track(new THREE.BoxGeometry(0.095, 0.02, L * 0.54)), trimWoodMat);
    plank.position.set(fx, 0.01, 0);
    plank.receiveShadow = true;
    grp.add(plank);
  });

  // 4. Triangular Foredeck, Stern Deck & 3 Cushioned Thwart Benches
  const deckGeo = track(new THREE.BoxGeometry(B * 0.62, 0.036, 0.34));
  const foreDeck = new THREE.Mesh(deckGeo, trimWoodMat);
  foreDeck.position.set(0, 0.33, halfL * 0.66);
  grp.add(foreDeck);
  const aftDeck = new THREE.Mesh(deckGeo, trimWoodMat);
  aftDeck.position.set(0, 0.33, -halfL * 0.66);
  grp.add(aftDeck);

  [-0.56, 0.0, 0.56].forEach((bz) => {
    const st = sampleHull(bz / L + 0.5);
    const benchW = Math.max(0.45, st.hw * 1.78);
    const bench = new THREE.Mesh(track(new THREE.BoxGeometry(benchW, 0.042, 0.28)), trimWoodMat);
    bench.position.set(0, 0.225, bz);
    bench.castShadow = true;
    bench.receiveShadow = true;
    grp.add(bench);
    const cush = new THREE.Mesh(track(new THREE.BoxGeometry(benchW * 0.86, 0.046, 0.24)), cushionMat);
    cush.position.set(0, 0.262, bz);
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
    oarlockPost.position.set(side * (halfB - 0.02), 0.32, 0.1);
    grp.add(oarlockPost);
    const oarlockU = new THREE.Mesh(track(new THREE.TorusGeometry(0.032, 0.008, 6, 10, Math.PI)), brassMat);
    oarlockU.rotation.z = Math.PI;
    oarlockU.position.set(side * (halfB - 0.02), 0.37, 0.1);
    grp.add(oarlockU);

    // Oar resting diagonally along gunwale / inside cockpit
    const oarGrp = new THREE.Group();
    oarGrp.position.set(side * (halfB * 0.72), 0.32, -0.08);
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
  buoyGrp.position.set(halfB * 0.85, 0.26, -halfL * 0.38);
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
  ropeCoil.position.set(-0.08, 0.365, halfL * 0.64);
  grp.add(ropeCoil);
  const bowRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.045, 0.01, 6, 10)), brassMat);
  bowRing.position.set(0, 0.41, halfL * 0.88);
  grp.add(bowRing);

  // Optional Traditional Woven Bamboo Basket (for Khola river fishing Dunga!)
  if (opts.hasBasket) {
    const basket = new THREE.Mesh(track(new THREE.CylinderGeometry(0.17, 0.12, 0.22, 10)), ropeMat);
    basket.position.set(0.14, 0.15, -0.32);
    grp.add(basket);
    const bRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.17, 0.018, 6, 12)), darkWoodMat);
    bRim.rotation.x = Math.PI / 2;
    bRim.position.set(0.14, 0.26, -0.32);
    grp.add(bRim);
  }

  // 8. Optional Curved Arched Striped Tourist Sun-Canopy + Brass Finials + Hanging Bow Lantern!
  if (opts.canopy) {
    const cLen = L * 0.5;
    const cW = B * 0.96;
    const cTopY = 1.08;
    const cSideY = 0.82;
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

function createLakeWaterTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size * 0.65);
    g.addColorStop(0, '#0ea5e9');
    g.addColorStop(0.55, '#0284c7');
    g.addColorStop(1, '#0c4a6e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 65; i++) {
      const rx = (i * 47) % size;
      const ry = (i * 71) % size;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(224,242,254,0.34)' : 'rgba(125,211,252,0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + 18, ry - 4, rx + 36, ry);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;
  return tex;
}

export interface CityViewZone {
  id: string;
  group: THREE.Group;
  detailGroup: THREE.Group;
  x: number;
  z: number;
  radius: number;
}

export interface CityWorldRig {
  group: THREE.Group;
  districtZones: CityViewZone[];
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
  group.add(lalitpurGroup, pokharaGroup, suryaGroup, biratGroup);

  const districtZones: CityViewZone[] = [
    { id: 'lalitpur', group: lalitpurGroup, detailGroup: lalitpurDetail, x: -126, z: 65, radius: 44 },
    { id: 'pokhara', group: pokharaGroup, detailGroup: pokharaDetail, x: -166, z: 2, radius: 54 },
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
    rCtx.fillStyle = '#1f2937';
    rCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 200; i++) {
      rCtx.fillStyle = i % 2 === 0 ? '#2b3647' : '#161f2c';
      rCtx.fillRect((i * 53) % 256, (i * 89) % 256, 3, 3);
    }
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
  const roundaboutAsphaltMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1f2937,
      roughness: 0.84,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
  );
  const roadShoulderMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x82513e,
      roughness: 0.88,
      metalness: 0.02,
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
    let prevPt: THREE.Vector3 | null = null;

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const pt = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      if (prevPt) accDist += pt.distanceTo(prevPt);
      prevPt = pt;

      const len = Math.hypot(tan.x, tan.z) || 1;
      const nx = -tan.z / len;
      const nz = tan.x / len;

      // Keep bridge segments neatly tucked inside arched stone parapets and cleanly proud of bridge deck
      const bridgeY = getCityBridgeFloorY(pt.x, pt.z);
      const halfW = bridgeY !== null ? Math.min(width * 0.5, 2.58) : width * 0.5;
      const y = bridgeY !== null ? bridgeY + (isShoulder ? -0.1 : 0.038) : yBase;

      pos.push(pt.x - nx * halfW, y, pt.z - nz * halfW);
      pos.push(pt.x + nx * halfW, y, pt.z + nz * halfW);

      const v = accDist * 0.18;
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

  WINDING_ROADS.forEach((road, roadIdx) => {
    const curve = new THREE.CatmullRomCurve3(
      road.points.map(([x, z]) => new THREE.Vector3(x, 0, z)),
      Boolean(road.closed),
      'catmullrom',
      0.45
    );
    const totalLen = curve.getLength();
    const segs = Math.max(24, Math.round(totalLen / 1.8));

    // Raised paver border shoulder slightly wider beneath asphalt, uniquely staggered per road to avoid coplanar overlap
    const curbGeo = track(buildCurvedRoadRibbon(curve, road.width + 1.5, 0.012 + roadIdx * 0.0004, segs, true));
    const curbMesh = new THREE.Mesh(curbGeo, roadShoulderMat);
    curbMesh.receiveShadow = true;
    group.add(curbMesh);

    // Asphalt surface ribbon uniquely staggered per road above straight highway (0.022) & plazas (0.008)
    const roadGeo = track(buildCurvedRoadRibbon(curve, road.width, 0.026 + roadIdx * 0.0011, segs, false));
    const roadMesh = new THREE.Mesh(roadGeo, curvedAsphaltMat);
    roadMesh.receiveShadow = true;
    roadMesh.renderOrder = 1;
    group.add(roadMesh);

    // Center dashed lane dividers (skip intersections, bridges, roundabouts & main highway crossings)
    const dashStep = 3.8;
    const numDashes = Math.floor(totalLen / dashStep);
    const startPt = road.points[0];
    const endPt = road.points[road.points.length - 1];
    for (let d = 1; d < numDashes; d++) {
      const t = d / numDashes;
      const p = curve.getPointAt(t);
      if (getCityBridgeFloorY(p.x, p.z) !== null || (Math.abs(p.x - 42.5) < 8.0 && (Math.abs(p.z + 36) < 4 || Math.abs(p.z - 56) < 4))) {
        continue;
      }
      if (!road.closed) {
        if (Math.hypot(p.x - startPt[0], p.z - startPt[1]) < 3.9) continue;
        if (Math.hypot(p.x - endPt[0], p.z - endPt[1]) < 3.9) continue;
      }
      if (isPointNearRoundabout(p.x, p.z, 2.2)) continue;
      if (isPointNearJunction(p.x, p.z, 4.0)) continue;
      if (isPointOnMainHighway(p.x, p.z, 1.8)) continue;
      if (isPointNearOtherRoad(p.x, p.z, roadIdx, 2.1)) continue;
      const tan = curve.getTangentAt(t);
      const yaw = Math.atan2(tan.x, tan.z);
      dashPositions.push({ x: p.x, y: 0.056, z: p.z, yaw });
    }

    const lampStep = isSoftwareGl ? 28 : 19;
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
      const lx = p.x + nx * side * (road.width * 0.5 + 0.72);
      const lz = p.z + nz * side * (road.width * 0.5 + 0.72);
      rawCityLampCandidates.push({
        x: lx,
        z: lz,
        yaw: Math.atan2(-nx * side, -nz * side),
      });
    }
  });

  // Flat instanced center dashes for curved roads (avoids box side/bottom z-fighting)
  if (dashPositions.length > 0) {
    const dashGeo = track(new THREE.PlaneGeometry(0.14, 1.75));
    dashGeo.rotateX(-Math.PI / 2);
    const dashInst = new THREE.InstancedMesh(dashGeo, dashMat, dashPositions.length);
    dashInst.renderOrder = 2;
    const dDummy = new THREE.Object3D();
    dashPositions.forEach((dp, i) => {
      dDummy.position.set(dp.x, dp.y, dp.z);
      dDummy.rotation.set(0, dp.yaw, 0);
      dDummy.scale.setScalar(1);
      dDummy.updateMatrix();
      dashInst.setMatrixAt(i, dDummy.matrix);
    });
    dashInst.instanceMatrix.needsUpdate = true;
    dashInst.computeBoundingSphere();
    group.add(dashInst);
  }

  // City lamp pools container (populated cleanly after buildings & props register obstacles)
  const cityLampPoolsGroup = new THREE.Group();
  cityLampPoolsGroup.visible = false;
  group.add(cityLampPoolsGroup);

  // Smooth paved asphalt junction aprons covering intersecting white highway lines & curbs cleanly
  const juncGeo = track(new THREE.CircleGeometry(3.65, 22));
  const juncCurbGeo = track(new THREE.CircleGeometry(4.35, 22));
  JUNCTION_CENTERS.forEach(([jx, jz], jIdx) => {
    // Keep straight south road edge & brick sidewalk crisp along the airport frontage (north-only loop merges)
    if (jz === 13.8 && (jx === 120 || jx === 152)) return;
    const jCurb = new THREE.Mesh(juncCurbGeo, roadShoulderMat);
    jCurb.rotation.x = -Math.PI / 2;
    jCurb.position.set(jx, 0.019 + jIdx * 0.0001, jz);
    group.add(jCurb);
    const jAsphalt = new THREE.Mesh(juncGeo, roundaboutAsphaltMat);
    jAsphalt.rotation.x = -Math.PI / 2;
    jAsphalt.position.set(jx, 0.043 + jIdx * 0.0002, jz);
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

    // Outer shoulder curb ring
    const shoulder = new THREE.Mesh(
      track(new THREE.RingGeometry(innerR - 0.1, outerR + 0.85, 36)),
      roadShoulderMat
    );
    shoulder.rotation.x = -Math.PI / 2;
    shoulder.position.y = 0.021;
    rb.add(shoulder);

    // Asphalt ring
    const ring = new THREE.Mesh(
      track(new THREE.RingGeometry(innerR, outerR, 36)),
      roundaboutAsphaltMat
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.046;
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
  // 4. PHEWA LAKESIDE BOATING LAKE + PIER + MOORED BOATS (x: -161, z: 33)
  // =========================================================================
  const lakeTex = track(createLakeWaterTexture());
  const lakeGroup = new THREE.Group();
  lakeGroup.position.set(PHEWA_LAKE.cx, 0, PHEWA_LAKE.cz);

  const lakeBed = new THREE.Mesh(
    track(new THREE.CircleGeometry(1, 32)),
    track(new THREE.MeshStandardMaterial({ color: 0x0c2d42, roughness: 0.92 }))
  );
  lakeBed.rotation.x = -Math.PI / 2;
  lakeBed.scale.set(PHEWA_LAKE.rx + 0.9, PHEWA_LAKE.rz + 0.9, 1);
  lakeBed.position.y = 0.016;
  lakeGroup.add(lakeBed);

  const lakeSurface = new THREE.Mesh(
    track(new THREE.CircleGeometry(1, 32)),
    track(
      new THREE.MeshStandardMaterial({
        map: lakeTex,
        color: 0x7dd3fc,
        emissive: 0x0284c7,
        emissiveIntensity: 0.18,
        roughness: 0.12,
        metalness: 0.28,
        transparent: true,
        opacity: 0.88,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      })
    )
  );
  lakeSurface.rotation.x = -Math.PI / 2;
  lakeSurface.scale.set(PHEWA_LAKE.rx, PHEWA_LAKE.rz, 1);
  lakeSurface.position.y = 0.085;
  lakeGroup.add(lakeSurface);

  // Stone Lakeside Rim Promenade around North/East shore
  const shoreRing = new THREE.Mesh(
    track(new THREE.RingGeometry(1, 1.09, 36)),
    stoneMat
  );
  shoreRing.rotation.x = -Math.PI / 2;
  shoreRing.scale.set(PHEWA_LAKE.rx, PHEWA_LAKE.rz, 1);
  shoreRing.position.y = 0.032;
  lakeGroup.add(shoreRing);

  // Wooden Boating Pier Dock on East Shore extending into Phewa Lake
  const pierDeck = new THREE.Mesh(track(new THREE.BoxGeometry(4.6, 0.16, 2.2)), woodMat);
  pierDeck.position.set(PHEWA_LAKE.rx - 1.2, 0.22, -1.5);
  pierDeck.receiveShadow = true;
  lakeGroup.add(pierDeck);
  [-1.0, 1.0].forEach((pz) => {
    [PHEWA_LAKE.rx - 3.2, PHEWA_LAKE.rx - 0.2].forEach((px) => {
      const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.1, 0.72, 7)), woodMat);
      post.position.set(px, 0.36, -1.5 + pz);
      lakeGroup.add(post);
      const wx = PHEWA_LAKE.cx + px;
      const wz = PHEWA_LAKE.cz - 1.5 + pz;
      obstacles.push({ minX: wx - 0.15, maxX: wx + 0.15, minZ: wz - 0.15, maxZ: wz + 0.15 });
    });
  });

  // Three moored realistic lofted Nepali tourist Doonga boats gently bobbing in Phewa Lake
  const lakeBoats: { group: THREE.Group; baseY: number; phase: number }[] = [];
  [
    { bx: 8.5, bz: -4.2, col: 0xdc2626, stripe: 0xfef3c7, name: 'PHEWA · 01', ph: 0.3 },
    { bx: 5.5, bz: 2.8, col: 0xd97706, stripe: 0xfef9c3, name: 'MACHHA · 02', ph: 2.1 },
    { bx: -5.5, bz: -3.0, col: 0x0f766e, stripe: 0xe0f2fe, name: 'TAAL · 03', ph: 3.8 },
  ].forEach((bt) => {
    const bGrp = createDetailedNepaliBoat(track, {
      hullColor: bt.col,
      accentColor: 0xfbbf24,
      woodColor: 0x6b3b1e,
      canopy: true,
      canopyStripeColor: bt.col,
      canopyCreamColor: bt.stripe,
      label: bt.name,
      hasBasket: false,
      length: 3.35,
      beam: 1.08,
    });
    bGrp.position.set(bt.bx, 0.13, bt.bz);
    bGrp.rotation.y = bt.ph * 0.4;
    lakeGroup.add(bGrp);
    lakeBoats.push({ group: bGrp, baseY: 0.13, phase: bt.ph });
  });
  pokharaGroup.add(lakeGroup);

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

  const addCompositeCityBuilding = (b: BuildingSpec, targetParent: THREE.Group = group) => {
    const grp = new THREE.Group();
    grp.position.set(b.x, 0, b.z);
    if (b.rotY) grp.rotation.y = b.rotY;

    const wallMat = track(new THREE.MeshStandardMaterial({ color: b.wallHex, roughness: 0.74 }));
    const accentMat = track(
      new THREE.MeshStandardMaterial({ color: b.accentHex, roughness: 0.42, metalness: 0.25 })
    );

    // 1. Stone Foundation Plinth
    const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(b.w + 0.45, 0.36, b.d + 0.45)), stoneMat);
    plinth.position.y = 0.18;
    plinth.receiveShadow = true;
    grp.add(plinth);

    // 2. Main Structural Body
    const mainBody = new THREE.Mesh(track(new THREE.BoxGeometry(b.w, b.h, b.d)), wallMat);
    mainBody.position.y = 0.36 + b.h * 0.5;
    mainBody.castShadow = true;
    mainBody.receiveShadow = true;
    grp.add(mainBody);

    // 3. Recessed Architectural Cornice Bands & Multi-Floor Illuminated Windows
    const floors = Math.max(2, Math.round(b.h / 2.65));
    const cols = Math.max(2, Math.floor(b.w / 2.2));
    for (let fl = 0; fl < floors; fl++) {
      const fy = 0.36 + (fl + 0.55) * (b.h / floors);
      if (fl > 0) {
        const ledge = new THREE.Mesh(
          track(new THREE.BoxGeometry(b.w + 0.26, 0.14, b.d + 0.26)),
          accentMat
        );
        ledge.position.y = 0.36 + fl * (b.h / floors);
        grp.add(ledge);
      }
      if (fl === 0) {
        // Ground-floor glass shopfront / doorway + awning
        const doorGlass = new THREE.Mesh(
          track(new THREE.BoxGeometry(Math.min(b.w * 0.55, 2.8), 1.85, b.d + 0.08)),
          glassCurtainMat
        );
        doorGlass.position.set(0, 1.32, 0);
        grp.add(doorGlass);

        const awning = new THREE.Mesh(
          track(new THREE.BoxGeometry(Math.min(b.w * 0.75, 4.4), 0.14, 1.15)),
          accentMat
        );
        awning.position.set(0, 2.48, b.d * 0.5 + 0.55);
        awning.rotation.x = 0.18;
        grp.add(awning);
      } else {
        for (let c = 0; c < cols; c++) {
          const wx = (c - (cols - 1) * 0.5) * (b.w / (cols + 0.4));
          const win = new THREE.Mesh(
            track(new THREE.BoxGeometry(0.95, 1.05, b.d + 0.08)),
            windowGlowMat
          );
          win.position.set(wx, fy, 0);
          grp.add(win);
        }
        // Side glass bands on wide towers
        const sideWin = new THREE.Mesh(
          track(new THREE.BoxGeometry(b.w + 0.08, 0.92, b.d * 0.58)),
          windowGlowMat
        );
        sideWin.position.set(0, fy, 0);
        grp.add(sideWin);
      }
    }

    // 4. Rooftop Silhouette Crown (Pagoda / Flat Parapet + HVAC / Glass Spire)
    const roofY = 0.36 + b.h;
    if (b.roofStyle === 'pagoda') {
      const r1 = new THREE.Mesh(
        track(new THREE.ConeGeometry(Math.max(b.w, b.d) * 0.78, 1.65, 4)),
        terracottaMat
      );
      r1.rotation.y = Math.PI / 4;
      r1.position.y = roofY + 0.78;
      grp.add(r1);
      const gajur = new THREE.Mesh(track(new THREE.ConeGeometry(0.24, 0.75, 8)), goldMat);
      gajur.position.y = roofY + 1.85;
      grp.add(gajur);
    } else if (b.roofStyle === 'spire') {
      const penthouse = new THREE.Mesh(
        track(new THREE.BoxGeometry(b.w * 0.65, 1.4, b.d * 0.65)),
        glassCurtainMat
      );
      penthouse.position.y = roofY + 0.7;
      grp.add(penthouse);
      const mast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.12, 2.8, 8)), darkTrimMat);
      mast.position.y = roofY + 2.6;
      grp.add(mast);
      const beacon = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 8, 8)), spireBeaconMat);
      beacon.position.y = roofY + 4.0;
      grp.add(beacon);
    } else {
      const parapet = new THREE.Mesh(
        track(new THREE.BoxGeometry(b.w + 0.3, 0.34, b.d + 0.3)),
        darkTrimMat
      );
      parapet.position.y = roofY + 0.17;
      grp.add(parapet);
      const acBox = new THREE.Mesh(
        track(new THREE.BoxGeometry(Math.min(1.6, b.w * 0.35), 0.58, Math.min(1.4, b.d * 0.35))),
        stoneMat
      );
      acBox.position.set(b.w * 0.18, roofY + 0.45, -b.d * 0.14);
      grp.add(acBox);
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
  addStreetKiosk(-142.5, 34.8, -Math.PI / 2, 0x0284c7, 0xf8fafc, pokharaDetail); // Pokhara Boating Ticket Booth
  addStreetKiosk(-151, -30.5, 0, 0xf97316, 0xfef08a, pokharaDetail); // Pokhara Momo & Juice Cart
  addStreetKiosk(77, 70.2, 0, 0x16a34a, 0xfef08a, suryaDetail); // Surya Nagar Fresh Juice Kiosk
  addStreetKiosk(107, 70.2, 0, 0x2563eb, 0xfde047, suryaDetail); // Surya Nagar Book & Coffee Stall
  addStreetKiosk(258, 28, Math.PI / 2, 0xe11d48, 0xfacc15, biratDetail); // Birat Metro Snack & Chai Hub
  addStreetKiosk(258, 33, Math.PI / 2, 0x7c3aed, 0x38bdf8, biratDetail); // Birat Metro Bus Ticket Kiosk

  // Filter curved-road streetlamps against ALL roads, junctions, roundabouts, main highway, Phewa Lake & obstacles
  const isCityLampClear = (lx: number, lz: number): boolean => {
    if (isPointOnMainHighway(lx, lz, 1.35)) return false;
    if (isPointNearRoundabout(lx, lz, 1.35)) return false;
    if (isPointNearJunction(lx, lz, 4.6)) return false;
    if (isPointNearOtherRoad(lx, lz, -1, 0.55)) return false;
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

  // 6d. Pokhara Phewa Lake Wooden Waterfront Railings & Lantern Bollards
  for (let lx = -175; lx <= -147; lx += 4.2) {
    const lz = 20.6;
    const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.08, 0.78, 6)), woodMat);
    post.position.set(lx, 0.39, lz);
    pokharaDetail.add(post);
    const lantern = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 7, 7)), cityLampBulbMat);
    lantern.position.set(lx, 0.84, lz);
    pokharaDetail.add(lantern);
  }
  const lakeRail = new THREE.Mesh(track(new THREE.BoxGeometry(28.4, 0.07, 0.08)), woodMat);
  lakeRail.position.set(-161, 0.66, 20.6);
  pokharaDetail.add(lakeRail);
  obstacles.push({ minX: -175.3, maxX: -146.7, minZ: 20.42, maxZ: 20.78 });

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
    { cx: -161, cz: 20, rx: 14.0, rz: 2.0, count: 26 }, // Pokhara lakeside lawn strip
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
    if (pokharaGroup.visible) {
      lakeTex.offset.x += delta * 0.03;
      lakeTex.offset.y -= delta * 0.02;

      if (highDetail) {
        for (let i = 0; i < lakeBoats.length; i++) {
          const b = lakeBoats[i];
          b.group.position.y = b.baseY + Math.sin(elapsed * 1.9 + b.phase) * 0.035;
          b.group.rotation.z = Math.sin(elapsed * 1.4 + b.phase) * 0.04;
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
