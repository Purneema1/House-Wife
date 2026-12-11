import * as THREE from 'three';
import { ObstacleBox } from './house';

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
      [-114, 59],
    ],
  },
  {
    id: 'pokhara_mountain_loop',
    width: 5.6,
    points: [
      [-62, 13.8],
      [-74, 4],
      [-94, -10],
      [-120, -22],
      [-148, -24],
      [-174, -15],
      [-188, 6],
      [-184, 32],
      [-164, 50],
      [-133, 62],
    ],
  },
  {
    id: 'lakeside_east_ave',
    width: 5.2,
    points: [
      [-142, 13.8],
      [-138, 32],
      [-132, 50],
      [-124, 55],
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
      [83, 64],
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
      [101, 64],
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
      [266, 2],
      [268, 13.8],
      [272, 26],
    ],
  },
  {
    id: 'birat_north_avenue',
    width: 5.2,
    points: [
      [274, 25],
      [286, 4],
      [274, -18],
      [248, -14],
    ],
  },
  {
    id: 'birat_south_avenue',
    width: 5.2,
    points: [
      [274, 43],
      [288, 54],
      [268, 62],
      [248, 50],
    ],
  },
];

// Continuous closed traffic circuits for AI vehicles driving through curved roads & city districts
export const WEST_CITY_TRAFFIC_POINTS: [number, number][] = [
  [-56, 15.1],
  [-62, 28],
  [-78, 40],
  [-104, 52],
  [-120, 56],
  [-132, 61],
  [-164, 50],
  [-184, 32],
  [-188, 6],
  [-174, -15],
  [-148, -24],
  [-120, -22],
  [-94, -10],
  [-74, 4],
  [-62, 12.6],
];

export const EAST_CITY_TRAFFIC_POINTS: [number, number][] = [
  [54, 15.1],
  [92, 15.1],
  [106, 15.1],
  [108, 34],
  [102, 52],
  [96, 62],
  [126, 67],
  [178, 66],
  [224, 58],
  [254, 45],
  [272, 34],
  [268, 14],
  [254, -6],
  [222, -21],
  [172, -25],
  [124, -19],
  [105, -2],
  [100, -24],
  [82, -43],
  [58, -34],
  [42.5, -36],
  [12, -36],
  [-22, -40],
  [-44, -34],
  [-62, -16],
  [-72, 4],
  [-58, 12.6],
  [22, 15.1],
];

export const SOUTH_LOOP_TRAFFIC_POINTS: [number, number][] = [
  [-42, 15.1],
  [-44, 33],
  [-32, 49],
  [-6, 56],
  [24, 56],
  [42.5, 56],
  [66, 58],
  [86, 64],
  [98, 62],
  [106, 44],
  [106, 18],
  [92, 12.5],
  [42.5, 12.5],
  [-10, 12.5],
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
    const m = boxClearMask2D(x, z, c.minX, c.maxX, c.minZ, c.maxZ, 6.5);
    if (m <= 0) return 0;
    mask *= m;
  }

  for (let i = 0; i < ROUNDABOUT_CENTERS.length; i++) {
    const rb = ROUNDABOUT_CENTERS[i];
    const d = Math.hypot(x - rb.x, z - rb.z);
    if (d <= rb.outerR + 2.5) return 0;
    if (d < rb.outerR + 7.5) {
      mask *= THREE.MathUtils.smoothstep(d, rb.outerR + 2.5, rb.outerR + 7.5);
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
  if (roadDist <= 4.6) return 0;
  if (roadDist < 9.2) {
    mask *= THREE.MathUtils.smoothstep(roadDist, 4.6, 9.2);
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
  tex.anisotropy = 4;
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

export interface CityWorldRig {
  group: THREE.Group;
  trafficCurves: {
    westLoop: THREE.CatmullRomCurve3;
    eastLoop: THREE.CatmullRomCurve3;
    southLoop: THREE.CatmullRomCurve3;
  };
  update: (elapsed: number, delta: number, isNightOrDusk: boolean) => void;
  dispose: () => void;
}

export function createCityWorld(
  obstacles: ObstacleBox[],
  isSoftwareGl: boolean
): CityWorldRig {
  const group = new THREE.Group();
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
    // Clean white edge shoulder lines along U = 0 & U = 1
    rCtx.fillStyle = 'rgba(248, 250, 252, 0.78)';
    rCtx.fillRect(6, 0, 8, 256);
    rCtx.fillRect(242, 0, 8, 256);
  }
  const curvedRoadTex = track(new THREE.CanvasTexture(roadTexCanvas));
  curvedRoadTex.colorSpace = THREE.SRGBColorSpace;
  curvedRoadTex.wrapS = THREE.ClampToEdgeWrapping;
  curvedRoadTex.wrapT = THREE.RepeatWrapping;
  curvedRoadTex.repeat.set(1, 1);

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
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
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
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    })
  );
  const whiteStripeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.75,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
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
      emissiveIntensity: 0.22,
      roughness: 0.16,
      metalness: 0.32,
    })
  );
  const glassCurtainMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.18,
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
      emissiveIntensity: 0.25,
      roughness: 0.2,
    })
  );
  const citySignMats: THREE.MeshStandardMaterial[] = [];

  // =========================================================================
  // 1. CURVED WINDING HIGHWAYS ("GUMAURO BATO") + CURBS + DASHES + STREETLAMPS
  // =========================================================================
  const buildCurvedRoadRibbon = (
    curve: THREE.CatmullRomCurve3,
    width: number,
    yBase: number,
    segments: number
  ): THREE.BufferGeometry => {
    const halfW = width * 0.5;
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

      // Keep bridge segments neatly raised to match arched deck
      const bridgeY = getCityBridgeFloorY(pt.x, pt.z);
      const y = (bridgeY !== null ? bridgeY + 0.018 : yBase);

      pos.push(pt.x - nx * halfW, y, pt.z - nz * halfW);
      pos.push(pt.x + nx * halfW, y, pt.z + nz * halfW);

      const v = accDist * 0.18;
      uvs.push(0, v);
      uvs.push(1, v);

      if (i < segments) {
        const b = i * 2;
        indices.push(b, b + 2, b + 1);
        indices.push(b + 1, b + 2, b + 3);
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
  const cityLampSpecs: { x: number; z: number; yaw: number }[] = [];

  WINDING_ROADS.forEach((road) => {
    const curve = new THREE.CatmullRomCurve3(
      road.points.map(([x, z]) => new THREE.Vector3(x, 0, z)),
      Boolean(road.closed),
      'catmullrom',
      0.45
    );
    const totalLen = curve.getLength();
    const segs = Math.max(24, Math.round(totalLen / 1.8));

    // Raised paver border shoulder slightly wider beneath asphalt
    const curbGeo = track(buildCurvedRoadRibbon(curve, road.width + 1.5, 0.009, segs));
    const curbMesh = new THREE.Mesh(curbGeo, roadShoulderMat);
    curbMesh.receiveShadow = true;
    group.add(curbMesh);

    // Asphalt surface ribbon
    const roadGeo = track(buildCurvedRoadRibbon(curve, road.width, 0.017, segs));
    const roadMesh = new THREE.Mesh(roadGeo, curvedAsphaltMat);
    roadMesh.receiveShadow = true;
    group.add(roadMesh);

    // Center dashed lane dividers & roadside streetlamps
    const dashStep = 3.8;
    const numDashes = Math.floor(totalLen / dashStep);
    for (let d = 1; d < numDashes; d++) {
      const t = d / numDashes;
      const p = curve.getPointAt(t);
      // Skip centerline on top of bridges so bridge arch stays crisp
      if (getCityBridgeFloorY(p.x, p.z) !== null) continue;
      const tan = curve.getTangentAt(t);
      const yaw = Math.atan2(tan.x, tan.z);
      dashPositions.push({ x: p.x, y: 0.029, z: p.z, yaw });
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
      const lx = p.x + nx * side * (road.width * 0.5 + 0.65);
      const lz = p.z + nz * side * (road.width * 0.5 + 0.65);
      if (Math.abs(lz - 13.8) < 4.5) continue;
      cityLampSpecs.push({
        x: lx,
        z: lz,
        yaw: Math.atan2(-nx * side, -nz * side),
      });
    }
  });

  // Instanced center dashes for curved roads
  if (dashPositions.length > 0) {
    const dashGeo = track(new THREE.BoxGeometry(0.14, 0.012, 1.75));
    const dashInst = new THREE.InstancedMesh(dashGeo, dashMat, dashPositions.length);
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

  // Instanced Curved-Road Streetlamps (poles + glowing bulbs)
  if (cityLampSpecs.length > 0) {
    const pGeo = track(new THREE.CylinderGeometry(0.06, 0.085, 3.4, 7));
    const aGeo = track(new THREE.BoxGeometry(0.08, 0.08, 0.62));
    const bGeo = track(new THREE.SphereGeometry(0.16, 8, 8));
    const poleMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.65 }));

    const poles = new THREE.InstancedMesh(pGeo, poleMat, cityLampSpecs.length);
    const arms = new THREE.InstancedMesh(aGeo, poleMat, cityLampSpecs.length);
    const bulbs = new THREE.InstancedMesh(bGeo, cityLampBulbMat, cityLampSpecs.length);
    const lDummy = new THREE.Object3D();

    cityLampSpecs.forEach((sp, i) => {
      lDummy.position.set(sp.x, 1.7, sp.z);
      lDummy.rotation.set(0, sp.yaw, 0);
      lDummy.updateMatrix();
      poles.setMatrixAt(i, lDummy.matrix);

      lDummy.position.set(sp.x + Math.sin(sp.yaw) * 0.28, 3.35, sp.z + Math.cos(sp.yaw) * 0.28);
      lDummy.updateMatrix();
      arms.setMatrixAt(i, lDummy.matrix);

      lDummy.position.set(sp.x + Math.sin(sp.yaw) * 0.55, 3.24, sp.z + Math.cos(sp.yaw) * 0.55);
      lDummy.updateMatrix();
      bulbs.setMatrixAt(i, lDummy.matrix);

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
    poles.computeBoundingSphere();
    arms.computeBoundingSphere();
    bulbs.computeBoundingSphere();
    group.add(poles, arms, bulbs);
  }

  // =========================================================================
  // 2. THREE GRANITE-CURBED CITY ROUNDABOUTS ("CHOWKS") WITH MONUMENTS
  // =========================================================================
  const buildRoundaboutChowk = (
    cx: number,
    cz: number,
    innerR: number,
    outerR: number,
    style: 'clocktower' | 'fountain' | 'globe'
  ) => {
    const rb = new THREE.Group();
    rb.position.set(cx, 0, cz);

    // Outer shoulder curb ring
    const shoulder = new THREE.Mesh(
      track(new THREE.RingGeometry(innerR - 0.1, outerR + 0.85, 36)),
      roadShoulderMat
    );
    shoulder.rotation.x = -Math.PI / 2;
    shoulder.position.y = 0.011;
    rb.add(shoulder);

    // Asphalt ring
    const ring = new THREE.Mesh(
      track(new THREE.RingGeometry(innerR, outerR, 36)),
      roundaboutAsphaltMat
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    ring.receiveShadow = true;
    rb.add(ring);

    // Dashed inner lane guide ring
    const midR = (innerR + outerR) * 0.5;
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      const d = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.01, 1.35)), whiteStripeMat);
      d.position.set(Math.cos(a) * midR, 0.028, Math.sin(a) * midR);
      d.rotation.y = -a;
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

    group.add(rb);
  };

  buildRoundaboutChowk(-124, 64, 4.8, 10.6, 'clocktower');
  buildRoundaboutChowk(92, 64, 4.8, 10.6, 'fountain');
  buildRoundaboutChowk(274, 34, 4.6, 10.2, 'globe');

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
  lakeBed.position.y = 0.022;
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
  shoreRing.position.y = 0.04;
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
    });
  });

  // Two moored colorful tourist rowboats gently bobbing in Phewa Lake
  const lakeBoats: { group: THREE.Group; baseY: number; phase: number }[] = [];
  [
    { bx: 8.5, bz: -4.2, col: 0xef4444, ph: 0.3 },
    { bx: 5.5, bz: 2.8, col: 0xfacc15, ph: 2.1 },
    { bx: -5.5, bz: -3.0, col: 0x10b981, ph: 3.8 },
  ].forEach((bt) => {
    const bGrp = new THREE.Group();
    bGrp.position.set(bt.bx, 0.13, bt.bz);
    bGrp.rotation.y = bt.ph * 0.4;
    const hull = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.95, 0.26, 2.7)),
      track(new THREE.MeshStandardMaterial({ color: bt.col, roughness: 0.52 }))
    );
    bGrp.add(hull);
    const prow = new THREE.Mesh(track(new THREE.ConeGeometry(0.48, 0.85, 4)), woodMat);
    prow.rotation.x = Math.PI / 2;
    prow.rotation.y = Math.PI / 4;
    prow.position.z = 1.65;
    bGrp.add(prow);
    const canopy = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.9, 0.06, 1.35)),
      track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 }))
    );
    canopy.position.set(0, 0.95, -0.1);
    bGrp.add(canopy);
    [-0.4, 0.4].forEach((cx) => {
      [-0.55, 0.45].forEach((cz) => {
        const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.025, 0.88, 6)), woodMat);
        pole.position.set(cx, 0.52, cz);
        bGrp.add(pole);
      });
    });
    lakeGroup.add(bGrp);
    lakeBoats.push({ group: bGrp, baseY: 0.13, phase: bt.ph });
  });
  group.add(lakeGroup);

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

  const addCompositeCityBuilding = (b: BuildingSpec) => {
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
      const beacon = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 8, 8)), goldMat);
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
          emissiveIntensity: 0.38,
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

    group.add(grp);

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

  // --- City Plaza Pavements ---
  [
    { x: -126, z: 65, w: 56, d: 46, mat: plazaBrickMat }, // Lalitpur Heritage Plaza
    { x: -164, z: -4, w: 54, d: 34, mat: plazaSlateMat }, // Pokhara Thamel & Hotel Strip
    { x: 91, z: 72, w: 52, d: 38, mat: plazaSlateMat }, // Surya Nagar Modern City
    { x: 274, z: 22, w: 52, d: 76, mat: plazaSlateMat }, // Birat Downtown East Metro
  ].forEach((p) => {
    const pad = new THREE.Mesh(track(new THREE.BoxGeometry(p.w, 0.022, p.d)), p.mat);
    pad.position.set(p.x, 0.011, p.z);
    pad.receiveShadow = true;
    group.add(pad);
  });

  // --- CITY 1: LALITPUR HERITAGE CITY (x: -158..-94, z: 38..92) ---
  const lalitpurBuildings: BuildingSpec[] = [
    { x: -145, z: 80, w: 8.4, d: 6.4, h: 7.4, rotY: Math.PI, wallHex: 0xc2410c, accentHex: 0xfbbf24, roofStyle: 'pagoda', signTitle: 'PATAN CAFE', signSub: 'Newari Kitchen & Tea', signColor: '#7c2d12' },
    { x: -124, z: 82, w: 9.2, d: 6.8, h: 8.6, rotY: Math.PI, wallHex: 0xb91c1c, accentHex: 0xfde68a, roofStyle: 'pagoda', signTitle: 'PATAN BAZAAR', signSub: 'Crafts · Clothes · Gifts', signColor: '#7f1d1d' },
    { x: -104, z: 80, w: 8.0, d: 6.2, h: 7.2, rotY: Math.PI, wallHex: 0xd97706, accentHex: 0x78350f, roofStyle: 'pagoda', signTitle: 'BOOK HOUSE', signSub: 'Library & Stationery', signColor: '#451a03' },
    { x: -102, z: 48, w: 7.8, d: 6.2, h: 6.8, rotY: 0, wallHex: 0xea580c, accentHex: 0xfef3c7, roofStyle: 'flat', signTitle: 'MITHAI PALACE', signSub: 'Fresh Sweets & Bakery', signColor: '#9a3412' },
    { x: -145, z: 48, w: 7.6, d: 6.0, h: 7.8, rotY: 0, wallHex: 0x0f766e, accentHex: 0x99f6e4, roofStyle: 'flat', signTitle: 'CITY BANK', signSub: 'ATM & Finance', signColor: '#134e4a' },
    { x: -104, z: 64, w: 6.4, d: 8.4, h: 9.2, rotY: -Math.PI / 2, wallHex: 0x991b1b, accentHex: 0xfacc15, roofStyle: 'pagoda' },
  ];
  lalitpurBuildings.forEach(addCompositeCityBuilding);

  // --- CITY 2: POKHARA LAKESIDE & THAMEL METRO (x: -198..-132, z: -44..10) ---
  const pokharaBuildings: BuildingSpec[] = [
    { x: -162, z: -36, w: 10.6, d: 7.2, h: 13.5, rotY: 0, wallHex: 0xf8fafc, accentHex: 0x0284c7, roofStyle: 'spire', signTitle: 'HOTEL EVEREST', signSub: 'Lakeside Luxury Resort', signColor: '#0c4a6e' },
    { x: -142, z: -36, w: 8.8, d: 6.6, h: 10.4, rotY: 0, wallHex: 0x3b82f6, accentHex: 0xe0f2fe, roofStyle: 'flat', signTitle: 'THAMEL MALL', signSub: 'Fashion & Cinema', signColor: '#1e3a8a' },
    { x: -182, z: -32, w: 8.4, d: 6.4, h: 11.2, rotY: 0.25, wallHex: 0xf43f5e, accentHex: 0xfef08a, roofStyle: 'flat', signTitle: 'LAKE CINEMA', signSub: '24H Multiplex & Arcade', signColor: '#881337' },
    { x: -178, z: -6, w: 8.0, d: 6.2, h: 8.8, rotY: Math.PI / 2, wallHex: 0x8b5cf6, accentHex: 0xfde047, roofStyle: 'flat', signTitle: 'PHOENIX CLUB', signSub: 'Music & Rooftop Lounge', signColor: '#4c1d95' },
    { x: -158, z: 2, w: 8.6, d: 6.0, h: 6.4, rotY: 0, wallHex: 0x10b981, accentHex: 0xfef3c7, roofStyle: 'flat', signTitle: 'BOAT CAFE', signSub: 'Phewa View Terrace', signColor: '#064e3b' },
    { x: -142, z: 2, w: 7.6, d: 6.0, h: 8.4, rotY: 0, wallHex: 0xf59e0b, accentHex: 0x7c2d12, roofStyle: 'pagoda' },
  ];
  pokharaBuildings.forEach(addCompositeCityBuilding);

  // --- CITY 3: SURYA NAGAR MODERN CITY (x: 62..118, z: 50..96) ---
  const suryaBuildings: BuildingSpec[] = [
    { x: 74, z: 82, w: 10.4, d: 7.0, h: 9.8, rotY: Math.PI, wallHex: 0xf1f5f9, accentHex: 0xef4444, roofStyle: 'flat', signTitle: 'CITY HOSPITAL', signSub: '24H Emergency & Care', signColor: '#991b1b' },
    { x: 96, z: 82, w: 9.4, d: 7.2, h: 15.6, rotY: Math.PI, wallHex: 0x334155, accentHex: 0x38bdf8, roofStyle: 'spire', signTitle: 'SURYA TOWER', signSub: 'Corporate Plaza', signColor: '#0f172a' },
    { x: 114, z: 80, w: 8.0, d: 6.8, h: 11.4, rotY: Math.PI, wallHex: 0x0ea5e9, accentHex: 0xfacc15, roofStyle: 'flat', signTitle: 'MEGA MART', signSub: 'City Hypermarket', signColor: '#0369a1' },
    { x: 72, z: 54, w: 7.6, d: 6.0, h: 10.2, rotY: 0, wallHex: 0x6366f1, accentHex: 0xe0e7ff, roofStyle: 'flat', signTitle: 'METRO SUITES', signSub: 'Luxury Apartments', signColor: '#312e81' },
  ];
  suryaBuildings.forEach(addCompositeCityBuilding);

  // Sunrise Petrol & EV Charging Station near Surya Nagar (x: 113, z: 55)
  const fuelStation = new THREE.Group();
  fuelStation.position.set(113, 0, 55);
  const fuelCanopy = new THREE.Mesh(
    track(new THREE.BoxGeometry(6.8, 0.36, 4.8)),
    track(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.42 }))
  );
  fuelCanopy.position.y = 3.25;
  fuelCanopy.castShadow = true;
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
  group.add(fuelStation);
  obstacles.push({ minX: 109.8, maxX: 116.2, minZ: 54.1, maxZ: 55.9 });

  // --- CITY 4: BIRAT DOWNTOWN EAST METRO (x: 246..304, z: -26..64) ---
  const biratBuildings: BuildingSpec[] = [
    { x: 292, z: 34, w: 7.8, d: 10.2, h: 18.5, rotY: -Math.PI / 2, wallHex: 0x1e293b, accentHex: 0x38bdf8, roofStyle: 'spire', signTitle: 'BIRAT TOWERS', signSub: 'Skyline Tech Center', signColor: '#0284c7' },
    { x: 290, z: 16, w: 7.6, d: 8.6, h: 14.2, rotY: -Math.PI / 2, wallHex: 0x0f766e, accentHex: 0xfacc15, roofStyle: 'spire', signTitle: 'GRAND MALL', signSub: 'Shopping & Dining', signColor: '#115e59' },
    { x: 290, z: 50, w: 7.8, d: 8.6, h: 12.6, rotY: -Math.PI / 2, wallHex: 0x4f46e5, accentHex: 0xf472b6, roofStyle: 'flat', signTitle: 'CITY HOTEL', signSub: 'Grand Eastern Residency', signColor: '#3730a3' },
    { x: 256, z: -18, w: 9.2, d: 6.4, h: 11.8, rotY: 0, wallHex: 0x0284c7, accentHex: 0xbae6fd, roofStyle: 'flat', signTitle: 'TECH HUB', signSub: 'Software & Robotics', signColor: '#0c4a6e' },
    { x: 256, z: 54, w: 8.8, d: 6.6, h: 10.6, rotY: Math.PI, wallHex: 0xd97706, accentHex: 0xfef3c7, roofStyle: 'pagoda', signTitle: 'BUS TERMINAL', signSub: 'East Highway Express', signColor: '#78350f' },
    { x: 274, z: -22, w: 8.4, d: 6.4, h: 15.2, rotY: 0, wallHex: 0x334155, accentHex: 0xf97316, roofStyle: 'spire' },
  ];
  biratBuildings.forEach(addCompositeCityBuilding);

  // Decorative Plaza Park Trees & Benches in all 4 City Districts
  const trunkGeo = track(new THREE.CylinderGeometry(0.14, 0.22, 1.4, 7));
  const crownGeo = track(new THREE.IcosahedronGeometry(1.05, 1));
  const treeCoords: [number, number][] = [
    [-135, 65],
    [-113, 65],
    [-135, 50],
    [-113, 50],
    [-150, 10],
    [-172, 10],
    [-152, -20],
    [-172, -20],
    [80, 65],
    [104, 65],
    [82, 74],
    [102, 74],
    [260, 24],
    [260, 42],
    [282, 24],
    [282, 42],
  ];
  const trunksInst = new THREE.InstancedMesh(trunkGeo, woodMat, treeCoords.length);
  const crownsInst = new THREE.InstancedMesh(
    crownGeo,
    track(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.78 })),
    treeCoords.length
  );
  const tDummy = new THREE.Object3D();
  treeCoords.forEach(([tx, tz], i) => {
    tDummy.position.set(tx, 0.7, tz);
    tDummy.rotation.set(0, i * 0.7, 0);
    tDummy.scale.setScalar(1);
    tDummy.updateMatrix();
    trunksInst.setMatrixAt(i, tDummy.matrix);

    tDummy.position.set(tx, 2.0, tz);
    tDummy.scale.set(1.0, 1.15, 1.0);
    tDummy.updateMatrix();
    crownsInst.setMatrixAt(i, tDummy.matrix);

    obstacles.push({ minX: tx - 0.25, maxX: tx + 0.25, minZ: tz - 0.25, maxZ: tz + 0.25 });
  });
  trunksInst.instanceMatrix.needsUpdate = true;
  crownsInst.instanceMatrix.needsUpdate = true;
  trunksInst.computeBoundingSphere();
  crownsInst.computeBoundingSphere();
  group.add(trunksInst, crownsInst);

  // Build Traffic Loops
  const westLoop = new THREE.CatmullRomCurve3(
    WEST_CITY_TRAFFIC_POINTS.map(([x, z]) => new THREE.Vector3(x, 0, z)),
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

  const update = (elapsed: number, delta: number, isNightOrDusk: boolean) => {
    lakeTex.offset.x += delta * 0.03;
    lakeTex.offset.y -= delta * 0.02;

    for (let i = 0; i < lakeBoats.length; i++) {
      const b = lakeBoats[i];
      b.group.position.y = b.baseY + Math.sin(elapsed * 1.9 + b.phase) * 0.035;
      b.group.rotation.z = Math.sin(elapsed * 1.4 + b.phase) * 0.04;
    }

    windowGlowMat.emissiveIntensity = isNightOrDusk ? 1.65 : 0.22;
    glassCurtainMat.emissiveIntensity = isNightOrDusk ? 0.85 : 0.16;
    cityLampBulbMat.emissiveIntensity = isNightOrDusk ? 2.1 : 0.22;
    for (let i = 0; i < citySignMats.length; i++) {
      citySignMats[i].emissiveIntensity = isNightOrDusk ? 1.45 : 0.35;
    }
  };

  return {
    group,
    trafficCurves: {
      westLoop,
      eastLoop,
      southLoop,
    },
    update,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
