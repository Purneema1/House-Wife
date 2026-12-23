import * as THREE from 'three';
import { HouseLevel } from '../types';
import {
  createCuteCarOccupant,
  createCuteChibiPedestrian,
  createCuteChibiVehicleRider,
} from './characters';
import {
  BIRAT_METRO_TRAFFIC_POINTS,
  EAST_CITY_TRAFFIC_POINTS,
  NORTH_LOOP_TRAFFIC_POINTS,
  POKHARA_LALITPUR_LOCAL_POINTS,
  SOUTH_LOOP_TRAFFIC_POINTS,
  WEST_CITY_TRAFFIC_POINTS,
} from './cityWorld';
import { ObstacleBox, getHouseBounds } from './house';
import { createDetailedGrassTuftGeometry, createMeadowFlowerGeometry } from './materials';
import { getNepalRiverCenterX, getNepalSurfaceFloorY } from './nepalWorld';
import { CarRig, animateCarWheels, createCarModel } from './pets';
import {
  PoliceStationRig,
  buildNepalPoliceStation,
  createDetailedPoliceCar,
  updateNepalPoliceStation,
} from './policeStation';

export interface StreetVehicleRig {
  id: number;
  group: THREE.Group;
  kind: 'car' | 'motorbike' | 'scooter';
  label: string;
  isSports?: boolean;
  carRig?: CarRig;
  wheels: THREE.Group[];
  headlightMat: THREE.MeshStandardMaterial;
  taillightMat?: THREE.MeshStandardMaterial;
  blinkerMat?: THREE.MeshStandardMaterial;
  riderHead?: THREE.Group;
  occupantHeads?: THREE.Group[];
  npcOccupantRoots: THREE.Object3D[];
  laneZ: number;
  z: number;
  yaw: number;
  dir: 1 | -1;
  baseSpeed: number;
  speed: number;
  length: number;
  width: number;
  x: number;
  vx: number;
  vz: number;
  hijacked: boolean;
  parkedByPlayer: boolean;
  crashTimer: number;
  crashCooldown: number;
  crashRoll: number;
  crashPitch: number;
  aggressivePhase: number;
  fireHeat: number;
  explodedTimer: number;
  fireImpactCooldown: number;
  fxSpawnAcc: number;
  fireGroup?: THREE.Group;
  sootMesh?: THREE.Mesh;
  sootMat?: THREE.MeshStandardMaterial;
  curveRoute?: {
    curve: THREE.CatmullRomCurve3;
    t: number;
    len: number;
    dir: 1 | -1;
  };
}

export interface StreetPedestrianRig {
  id: number;
  root: THREE.Group;
  head?: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  laneZ: number;
  z: number;
  yaw: number;
  dir: 1 | -1;
  speed: number;
  x: number;
  vx: number;
  vz: number;
  fallTimer: number;
  fallDuration: number;
  fallAngle: number;
  fallDir: 1 | -1;
  hitCooldown: number;
  phaseOffset: number;
  crosswalk?: boolean;
  crosswalkCooldown?: number;
  targetLaneZ?: number;
  patrolBounds?: {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
    axis?: 'x' | 'z';
    homeX?: number;
  };
}

export interface ButterflyRig {
  root: THREE.Group;
  leftWingPivot: THREE.Group;
  rightWingPivot: THREE.Group;
  centerX: number;
  centerZ: number;
  baseY: number;
  radius: number;
  speed: number;
  phase: number;
}

export type BirdSpecies = 'dove' | 'swallow' | 'bulbul' | 'eagle';

export interface BirdRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  tailPivot: THREE.Group;
  leftInnerWing: THREE.Group;
  leftOuterWing: THREE.Group;
  rightInnerWing: THREE.Group;
  rightOuterWing: THREE.Group;
  legsGroup: THREE.Group;
  mode: 'sky' | 'ground';
  species: BirdSpecies;
  centerX: number;
  centerZ: number;
  baseY: number;
  radiusX: number;
  radiusZ: number;
  speed: number;
  phase: number;
  flapRate: number;
  flapSeed: number;
  groundHomeX: number;
  groundHomeZ: number;
  fleeTimer: number;
  fleeAngle: number;
  flightDuration: number;
  flightCooldown: number;
  wingFold: number;
  sitBlend: number;
  walkPhase: number;
}

export interface PoliceChaseRig {
  group: THREE.Group;
  carRig: CarRig;
  redBeaconMat: THREE.MeshStandardMaterial;
  blueBeaconMat: THREE.MeshStandardMaterial;
  grilleRedMat: THREE.MeshStandardMaterial;
  grilleBlueMat: THREE.MeshStandardMaterial;
  redHalo: THREE.Mesh;
  blueHalo: THREE.Mesh;
  driverHead: THREE.Group;
  x: number;
  z: number;
  yaw: number;
  speed: number;
  homeX: number;
  homeZ: number;
  homeYaw: number;
  wantedTimer: number;
  caughtCooldown: number;
  targetX: number;
  targetZ: number;
}

export interface CrashFxParticle {
  mesh: THREE.Mesh;
  kind: 'spark' | 'smoke' | 'fire';
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

export interface BlastShockwaveFx {
  group: THREE.Group;
  fireballMesh: THREE.Mesh;
  fireballMat: THREE.MeshBasicMaterial;
  ringMesh: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  haloMesh: THREE.Mesh;
  haloMat: THREE.MeshBasicMaterial;
  life: number;
  maxLife: number;
}

export interface StreetLampPoolItem {
  poolMat: THREE.MeshBasicMaterial;
  poolMesh: THREE.Mesh;
  bulbX: number;
  bulbZ: number;
}

export interface StreetLampRootItem {
  group: THREE.Group;
  x: number;
  z: number;
}

export interface OutdoorWorldRig {
  vehicles: StreetVehicleRig[];
  pedestrians: StreetPedestrianRig[];
  butterflies: ButterflyRig[];
  birds: BirdRig[];
  police: PoliceChaseRig;
  policeStation: PoliceStationRig;
  streetLampGlows: THREE.MeshStandardMaterial[];
  streetLampPools: StreetLampPoolItem[];
  streetLampRoots: StreetLampRootItem[];
  streetLampLights: THREE.PointLight[];
  fxPool: CrashFxParticle[];
  blastPool: BlastShockwaveFx[];
  spawnCrashFx: (x: number, y: number, z: number, kind: 'crash' | 'bump' | 'blast') => void;
  spawnSmokePuff: (x: number, y: number, z: number, heavy?: boolean) => void;
  spawnBlastShockwave: (x: number, y: number, z: number) => void;
  dispose: () => void;
}

function createWarmLightPoolTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 232, 196, 0.78)');
    grad.addColorStop(0.38, 'rgba(255, 200, 138, 0.36)');
    grad.addColorStop(0.72, 'rgba(245, 168, 92, 0.10)');
    grad.addColorStop(1, 'rgba(245, 168, 92, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

let cachedBarkTexture: THREE.CanvasTexture | null = null;
function getBarkTexture(): THREE.CanvasTexture {
  if (cachedBarkTexture) return cachedBarkTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#5c341d';
    ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 60; i++) {
      const x = (i * 19) % 128;
      const w = 2 + (i % 3);
      ctx.fillStyle = i % 2 === 0 ? '#3e2110' : '#78472a';
      ctx.fillRect(x, 0, w, 128);
    }
    for (let j = 0; j < 40; j++) {
      ctx.fillStyle = 'rgba(28, 14, 6, 0.32)';
      ctx.fillRect((j * 29) % 120, (j * 23) % 120, 4, 14);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 3);
  cachedBarkTexture = tex;
  return tex;
}

function applyBirdWingPose(
  bd: BirdRig,
  fold: number,
  flap: number,
  outerWhip: number,
  sweep: number
) {
  const f = THREE.MathUtils.clamp(fold, 0, 1);
  const open = 1 - f;
  const iScaleX = 1 - f * 0.46;
  const iScaleZ = 1 - f * 0.24;
  const oScaleX = 1 - f * 0.34;
  const oScaleZ = 1 - f * 0.22;

  bd.leftInnerWing.scale.set(iScaleX, 1, iScaleZ);
  bd.rightInnerWing.scale.set(iScaleX, 1, iScaleZ);
  bd.leftOuterWing.scale.set(oScaleX, 1, oScaleZ);
  bd.rightOuterWing.scale.set(oScaleX, 1, oScaleZ);

  bd.leftInnerWing.position.set(-0.082 - f * 0.008, 0.038 - f * 0.004, 0.035 + f * 0.008);
  bd.rightInnerWing.position.set(0.082 + f * 0.008, 0.038 - f * 0.004, 0.035 + f * 0.008);

  const rx = f * 1.24;
  const ryMag = f * 1.5 + open * sweep;
  const rzMag = open * flap - f * 0.14;
  bd.leftInnerWing.rotation.set(rx, -ryMag, -rzMag);
  bd.rightInnerWing.rotation.set(rx, ryMag, rzMag);

  const oRy = open * 0.08;
  const oRzMag = open * outerWhip - f * 0.16;
  bd.leftOuterWing.rotation.set(0, -oRy, -oRzMag);
  bd.rightOuterWing.rotation.set(0, oRy, oRzMag);
}

export function createRealisticTree(
  scale: number,
  style: 'shade' | 'blossom' | 'fruit',
  foliageHex: number
): THREE.Group {
  const tree = new THREE.Group();
  const barkTex = getBarkTexture();
  const barkMat = new THREE.MeshStandardMaterial({
    map: barkTex,
    color: 0x7a4a2b,
    roughness: 0.94,
  });
  const branchMat = new THREE.MeshStandardMaterial({
    map: barkTex,
    color: 0x8a5838,
    roughness: 0.88,
  });
  const baseLeafCol = new THREE.Color(foliageHex);
  const deepLeafCol = baseLeafCol.clone().multiplyScalar(0.72);
  const brightLeafCol = baseLeafCol.clone().lerp(new THREE.Color(0xa3e635), 0.24);
  const leafMat = new THREE.MeshStandardMaterial({ color: foliageHex, roughness: 0.78 });
  const deepLeafMat = new THREE.MeshStandardMaterial({ color: deepLeafCol, roughness: 0.84 });
  const brightLeafMat = new THREE.MeshStandardMaterial({ color: brightLeafCol, roughness: 0.7 });
  const mossMat = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.92 });

  // 1. Spreading 5-Root Buttress Flare + Mossy Collar
  const rootBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.4, 0.46, 10), barkMat);
  rootBase.position.y = 0.23;
  rootBase.castShadow = true;
  tree.add(rootBase);

  for (let r = 0; r < 5; r++) {
    const ang = (r / 5) * Math.PI * 2 + 0.3;
    const rootArm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.12, 0.56, 6), barkMat);
    rootArm.position.set(Math.cos(ang) * 0.25, 0.12, Math.sin(ang) * 0.25);
    rootArm.rotation.y = -ang;
    rootArm.rotation.z = 1.05;
    tree.add(rootArm);

    if (r % 2 === 0) {
      const mossTuft = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 5), mossMat);
      mossTuft.scale.set(1.2, 0.5, 1.0);
      mossTuft.position.set(Math.cos(ang) * 0.28, 0.06, Math.sin(ang) * 0.28);
      tree.add(mossTuft);
    }
  }

  // 2. Segmented Slightly Curved Bark Trunk + Tree Knot
  const lowerTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.26, 1.05, 10), barkMat);
  lowerTrunk.position.set(0, 0.82, 0);
  lowerTrunk.rotation.z = 0.04;
  lowerTrunk.castShadow = true;
  tree.add(lowerTrunk);

  const upperTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.19, 0.82, 9), barkMat);
  upperTrunk.position.set(-0.04, 1.62, 0.02);
  upperTrunk.rotation.z = -0.05;
  upperTrunk.castShadow = true;
  tree.add(upperTrunk);

  const trunkKnot = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.024, 6, 10), barkMat);
  trunkKnot.position.set(0.02, 1.15, 0.21);
  tree.add(trunkKnot);

  // 3. Primary & Secondary Forked Branches
  const mainBranches: [number, number, number, number, number, number][] = [
    [-0.42, 1.88, 0.16, 0.62, 0.22, 0.95],
    [0.44, 1.94, -0.16, -0.58, -0.18, 0.92],
    [0.12, 2.02, 0.42, 0.22, 0.58, 0.86],
    [-0.14, 1.98, -0.4, -0.18, -0.55, 0.84],
  ];
  mainBranches.forEach(([bx, by, bz, rz, rx, len], idx) => {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.105, len, 7), branchMat);
    br.position.set(bx, by, bz);
    br.rotation.set(rx, 0, rz);
    br.castShadow = true;
    tree.add(br);

    // Secondary forked sub-branch / twig reaching into foliage crown
    const twig = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.048, len * 0.65, 6), branchMat);
    twig.position.set(bx * 1.48, by + 0.34, bz * 1.45);
    twig.rotation.set(rx * 1.2 + (idx % 2 === 0 ? 0.22 : -0.22), 0, rz * 1.18);
    tree.add(twig);
  });

  // 4. Multi-Tone Layered Botanical Canopy (Deep inner core + rich outer lobes + sunlit upper tufts)
  const crownSpecs: { pos: [number, number, number]; r: number; sx: number; sy: number; sz: number; tone: number }[] = [
    { pos: [0, 2.52, 0], r: 0.96, sx: 1.12, sy: 0.88, sz: 1.08, tone: 0 },
    { pos: [-0.66, 2.24, 0.24], r: 0.72, sx: 1.08, sy: 0.84, sz: 1.04, tone: 1 },
    { pos: [0.68, 2.3, -0.22], r: 0.74, sx: 1.06, sy: 0.86, sz: 1.08, tone: 1 },
    { pos: [0.16, 2.42, 0.64], r: 0.68, sx: 1.05, sy: 0.84, sz: 1.0, tone: 1 },
    { pos: [-0.18, 2.4, -0.62], r: 0.66, sx: 1.04, sy: 0.84, sz: 1.05, tone: 0 },
    { pos: [-0.46, 2.68, -0.34], r: 0.58, sx: 1.05, sy: 0.88, sz: 1.0, tone: 2 },
    { pos: [0.46, 2.74, 0.34], r: 0.56, sx: 1.02, sy: 0.86, sz: 1.04, tone: 2 },
    { pos: [0.08, 3.06, 0.04], r: 0.62, sx: 1.12, sy: 0.82, sz: 1.08, tone: 2 },
    { pos: [-0.3, 2.92, 0.24], r: 0.46, sx: 1.08, sy: 0.82, sz: 1.0, tone: 2 },
    { pos: [0.32, 2.02, 0.52], r: 0.44, sx: 1.1, sy: 0.76, sz: 1.04, tone: 0 },
  ];
  crownSpecs.forEach((c) => {
    const mat = c.tone === 0 ? deepLeafMat : c.tone === 2 ? brightLeafMat : leafMat;
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(c.r, 1), mat);
    puff.position.set(c.pos[0], c.pos[1], c.pos[2]);
    puff.scale.set(c.sx, c.sy, c.sz);
    puff.castShadow = true;
    puff.receiveShadow = true;
    tree.add(puff);
  });

  // Hanging leafy vine / twig accents under shade & jungle trees
  if (style === 'shade') {
    [
      [-0.55, 1.72, 0.42],
      [0.52, 1.76, -0.38],
      [-0.12, 1.68, -0.58],
    ].forEach(([vx, vy, vz]) => {
      const vine = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.045, 0.42, 5), deepLeafMat);
      vine.position.set(vx, vy, vz);
      tree.add(vine);
    });
  }

  // 5. Rich Blossoms (with fallen ground petals) OR Ripe Hanging Fruits with Stems!
  if (style === 'blossom' || style === 'fruit') {
    const accentMat = new THREE.MeshStandardMaterial({
      color: style === 'blossom' ? 0xfda4af : 0xf97316,
      roughness: 0.42,
      emissive: style === 'blossom' ? 0xf43f5e : 0x9a3412,
      emissiveIntensity: style === 'blossom' ? 0.14 : 0.06,
    });
    const rSize = style === 'blossom' ? 0.095 : 0.088;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + (i % 2) * 0.2;
      const dist = 0.62 + (i % 3) * 0.24;
      const fy = 2.08 + (i % 5) * 0.22;
      const dot = new THREE.Mesh(new THREE.SphereGeometry(rSize, 7, 7), accentMat);
      dot.position.set(Math.cos(a) * dist, fy, Math.sin(a) * dist);
      tree.add(dot);
      if (style === 'fruit' && i % 2 === 0) {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.12, 4), branchMat);
        stem.position.set(Math.cos(a) * dist, fy + 0.1, Math.sin(a) * dist);
        tree.add(stem);
      }
    }
    if (style === 'blossom') {
      for (let p = 0; p < 6; p++) {
        const pa = (p / 6) * Math.PI * 2 + 0.5;
        const fallen = new THREE.Mesh(new THREE.CircleGeometry(0.08, 6), accentMat);
        fallen.rotation.x = -Math.PI / 2;
        fallen.position.set(Math.cos(pa) * 0.72, 0.024, Math.sin(pa) * 0.72);
        tree.add(fallen);
      }
    }
  }

  tree.scale.setScalar(scale);
  return tree;
}

function createFlowerCluster(
  petalHex: number,
  centerHex: number,
  stemHeight: number
): THREE.Group {
  const flower = new THREE.Group();
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });
  const petalMat = new THREE.MeshStandardMaterial({ color: petalHex, roughness: 0.52 });
  const centerMat = new THREE.MeshStandardMaterial({ color: centerHex, roughness: 0.48 });

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, stemHeight, 6), stemMat);
  stem.position.y = stemHeight / 2;
  flower.add(stem);

  // Twin side leaves
  [-1, 1].forEach((side) => {
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.015, 0.045), stemMat);
    leaf.position.set(side * 0.045, stemHeight * 0.48, 0);
    leaf.rotation.z = side * 0.45;
    flower.add(leaf);
  });

  // 6-petal flower head tilted slightly upward
  const head = new THREE.Group();
  head.position.set(0, stemHeight, 0);
  head.rotation.x = -0.25;
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), centerMat);
  center.scale.y = 0.65;
  head.add(center);

  const petalGeo = new THREE.SphereGeometry(0.038, 7, 6);
  for (let p = 0; p < 6; p++) {
    const ang = (p / 6) * Math.PI * 2;
    const petal = new THREE.Mesh(petalGeo, petalMat);
    petal.scale.set(1.2, 0.42, 0.85);
    petal.position.set(Math.cos(ang) * 0.055, 0, Math.sin(ang) * 0.055);
    petal.rotation.y = -ang;
    head.add(petal);
  }
  flower.add(head);
  return flower;
}

function createFlowerBed(
  width: number,
  depth: number,
  flowerPalette: number[]
): THREE.Group {
  const bed = new THREE.Group();
  const brickMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.86 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.95 });

  // Outer terracotta garden curb frame
  const curb = new THREE.Mesh(new THREE.BoxGeometry(width + 0.16, 0.14, depth + 0.16), brickMat);
  curb.position.y = 0.07;
  curb.receiveShadow = true;
  bed.add(curb);

  const soil = new THREE.Mesh(new THREE.BoxGeometry(width, 0.15, depth), soilMat);
  soil.position.y = 0.085;
  soil.receiveShadow = true;
  bed.add(soil);

  // Ornamental low shrubs at corners
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.82 });
  [-width * 0.36, width * 0.36].forEach((bx) => {
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 1), bushMat);
    bush.scale.set(1.1, 0.85, 1.1);
    bush.position.set(bx, 0.24, 0);
    bed.add(bush);
  });

  // Dense multi-colored flowers across the bed
  const cols = Math.max(3, Math.floor(width / 0.36));
  const rows = Math.max(2, Math.floor(depth / 0.38));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const fx = -width * 0.38 + (c / Math.max(1, cols - 1)) * (width * 0.76);
      const fz = -depth * 0.34 + (r / Math.max(1, rows - 1)) * (depth * 0.68);
      const colHex = flowerPalette[(r * 3 + c) % flowerPalette.length];
      const stemH = 0.22 + ((c + r) % 3) * 0.06;
      const fl = createFlowerCluster(colHex, colHex === 0xfacc15 ? 0x78350f : 0xfef08a, stemH);
      fl.position.set(fx, 0.15, fz);
      bed.add(fl);
    }
  }

  return bed;
}

function createMotorbikeRig(
  bodyHex: number,
  jacketHex: number,
  helmetHex: number,
  hairHex = 0x3b2214
): StreetVehicleRig {
  const bike = new THREE.Group();
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.62 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.16, metalness: 0.94 });
  const goldForkMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.8 });
  const paintMat = new THREE.MeshPhysicalMaterial({
    color: bodyHex,
    roughness: 0.2,
    metalness: 0.45,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.88 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.72 });
  const blinkerMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xf59e0b,
    emissiveIntensity: 0,
  });

  // Realistic 5-Spoke Alloy Wheels + Perforated Steel Brake Discs & Red Calipers (+Z is front)
  const wheels: THREE.Group[] = [];
  const tireGeo = new THREE.TorusGeometry(0.25, 0.072, 12, 22);
  tireGeo.rotateY(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.185, 0.185, 0.075, 16);
  rimGeo.rotateZ(Math.PI / 2);
  const discGeo = new THREE.CylinderGeometry(0.135, 0.135, 0.022, 16);
  discGeo.rotateZ(Math.PI / 2);
  const spokeGeo = new THREE.BoxGeometry(0.065, 0.34, 0.032);

  [-0.6, 0.65].forEach((wz, idx) => {
    const wGrp = new THREE.Group();
    wGrp.position.set(0, 0.32, wz);
    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.castShadow = true;
    wGrp.add(tire);
    wGrp.add(new THREE.Mesh(rimGeo, darkMetal));
    const disc = new THREE.Mesh(discGeo, chromeMat);
    disc.position.x = 0.055;
    wGrp.add(disc);
    for (let sp = 0; sp < 3; sp++) {
      const spoke = new THREE.Mesh(spokeGeo, chromeMat);
      spoke.rotation.x = (sp / 3) * Math.PI;
      wGrp.add(spoke);
    }
    bike.add(wGrp);
    wheels.push(wGrp);

    // Curved mudguard fender above each wheel
    const fender = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.17, 14, 1, true, idx === 1 ? -0.9 : 0.2, 1.3),
      paintMat
    );
    fender.rotation.z = Math.PI / 2;
    fender.rotation.y = Math.PI / 2;
    fender.position.set(0, 0.33, wz);
    bike.add(fender);
  });

  // Swingarm + Dual Coilover Shock Absorbers + Detailed Crankcase Engine + Cooling Fins
  const swingarm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.07, 0.56), darkMetal);
  swingarm.position.set(0, 0.33, -0.34);
  bike.add(swingarm);

  [-0.12, 0.12].forEach((sx) => {
    const shock = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.36, 8), goldForkMat);
    shock.position.set(sx, 0.52, -0.38);
    shock.rotation.x = 0.42;
    bike.add(shock);
  });

  const crankcase = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.28, 12), darkMetal);
  crankcase.rotation.z = Math.PI / 2;
  crankcase.position.set(0, 0.4, 0.02);
  crankcase.castShadow = true;
  bike.add(crankcase);

  const cylinderHead = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.22), chromeMat);
  cylinderHead.position.set(0, 0.54, 0.1);
  cylinderHead.rotation.x = -0.22;
  bike.add(cylinderHead);

  // Twin Chrome Swept Exhaust Pipes + Silencer Mufflers
  [-0.17, 0.17].forEach((ex) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.048, 0.72, 10), chromeMat);
    pipe.rotation.x = Math.PI / 2 - 0.12;
    pipe.position.set(ex, 0.31, -0.35);
    bike.add(pipe);
    const endCap = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.08, 10), darkMetal);
    endCap.rotation.x = Math.PI / 2 - 0.12;
    endCap.position.set(ex, 0.35, -0.71);
    bike.add(endCap);
  });

  // Beveled Sculpted Sport Tank & Side Shrouds (ExtrudeGeometry)
  const tankShape = new THREE.Shape();
  tankShape.moveTo(-0.24, 0);
  tankShape.quadraticCurveTo(-0.2, 0.22, 0.02, 0.24);
  tankShape.quadraticCurveTo(0.24, 0.21, 0.26, 0.02);
  tankShape.lineTo(-0.24, 0);
  const tankGeo = new THREE.ExtrudeGeometry(tankShape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.035,
    bevelSegments: 3,
  });
  tankGeo.center();
  tankGeo.rotateY(Math.PI / 2);
  const tank = new THREE.Mesh(tankGeo, paintMat);
  tank.position.set(0, 0.76, 0.18);
  tank.castShadow = true;
  bike.add(tank);

  // Stepped Dual Quilted Leather Seat + Sport Tail Cowl + Number Plate
  const riderSeat = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.1, 0.34), seatMat);
  riderSeat.position.set(0, 0.67, -0.14);
  bike.add(riderSeat);

  const pillionSeat = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.09, 0.26), seatMat);
  pillionSeat.position.set(0, 0.73, -0.44);
  pillionSeat.rotation.x = -0.12;
  bike.add(pillionSeat);

  const tailCowl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.11, 0.32), paintMat);
  tailCowl.position.set(0, 0.69, -0.54);
  tailCowl.rotation.x = -0.16;
  bike.add(tailCowl);

  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0,
  });
  const taillight = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.06, 0.05),
    taillightMat
  );
  taillight.position.set(0, 0.71, -0.7);
  bike.add(taillight);

  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.09, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 })
  );
  plate.position.set(0, 0.56, -0.71);
  plate.rotation.x = -0.25;
  bike.add(plate);

  // Inverted Gold Front Suspension Forks, Handlebars, Levers, Side Mirrors & Instrument Gauge
  [-0.095, 0.095].forEach((fx) => {
    const upperFork = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.026, 0.42, 8), goldForkMat);
    upperFork.position.set(fx, 0.75, 0.46);
    upperFork.rotation.x = -0.35;
    bike.add(upperFork);
    const lowerFork = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.36, 8), chromeMat);
    lowerFork.position.set(fx, 0.48, 0.57);
    lowerFork.rotation.x = -0.35;
    bike.add(lowerFork);
  });

  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.68, 8), darkMetal);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 0.94, 0.39);
  bike.add(handlebar);

  [-0.31, 0.31].forEach((gx) => {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.13, 8), seatMat);
    grip.rotation.z = Math.PI / 2;
    grip.position.set(gx, 0.94, 0.39);
    bike.add(grip);

    const mirrorStem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6), darkMetal);
    mirrorStem.position.set(gx * 0.88, 1.01, 0.4);
    mirrorStem.rotation.z = gx > 0 ? -0.35 : 0.35;
    bike.add(mirrorStem);

    const mirrorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.065, 0.025), darkMetal);
    mirrorGlass.position.set(gx * 0.98, 1.08, 0.41);
    bike.add(mirrorGlass);
  });

  const speedoDial = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.065, 0.035, 12),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x38bdf8, emissiveIntensity: 0.6 })
  );
  speedoDial.position.set(0, 0.97, 0.47);
  speedoDial.rotation.x = 0.7;
  bike.add(speedoDial);

  const cowl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.22), paintMat);
  cowl.position.set(0, 0.84, 0.56);
  cowl.rotation.x = -0.28;
  bike.add(cowl);

  const windscreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.18, 0.025),
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.1, transparent: true, opacity: 0.42 })
  );
  windscreen.position.set(0, 1.0, 0.54);
  windscreen.rotation.x = -0.55;
  bike.add(windscreen);

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfef08a,
    emissiveIntensity: 0,
    roughness: 0.18,
  });
  const headlightRim = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.012, 8, 16), chromeMat);
  headlightRim.position.set(0, 0.83, 0.68);
  bike.add(headlightRim);

  const headlight = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.04, 14), headlightMat);
  headlight.rotation.x = Math.PI / 2;
  headlight.position.set(0, 0.83, 0.67);
  bike.add(headlight);

  [-0.17, 0.17].forEach((bx) => {
    const blinker = new THREE.Mesh(new THREE.SphereGeometry(0.026, 7, 7), blinkerMat);
    blinker.position.set(bx, 0.84, 0.58);
    bike.add(blinker);
  });

  // Cute Pixar-Chibi Helmeted Rider
  const { rider, riderHead } = createCuteChibiVehicleRider({
    riding: 'motorbike',
    jacketHex,
    pantsHex: 0x1e3a8a,
    helmetHex,
    hairHex,
    style: 'boy',
  });
  rider.position.set(0, 0.72, -0.14);
  bike.add(rider);

  return {
    id: 0,
    group: bike,
    kind: 'motorbike',
    label: 'Sport Bike',
    wheels,
    headlightMat,
    taillightMat,
    blinkerMat,
    riderHead,
    npcOccupantRoots: [rider],
    laneZ: 12.25,
    z: 12.25,
    yaw: -Math.PI / 2,
    dir: -1,
    baseSpeed: 7.4,
    speed: 7.4,
    length: 1.95,
    width: 0.78,
    x: 0,
    vx: 0,
    vz: 0,
    hijacked: false,
    parkedByPlayer: false,
    crashTimer: 0,
    crashCooldown: 0,
    crashRoll: 0,
    crashPitch: 0,
    aggressivePhase: 0,
    fireHeat: 0,
    explodedTimer: 0,
    fireImpactCooldown: 0,
    fxSpawnAcc: 0,
  };
}

function createScooterRig(
  bodyHex: number,
  jacketHex: number,
  helmetHex: number,
  hairHex = 0x3b2214,
  style: 'girl' | 'boy' = 'girl'
): StreetVehicleRig {
  const scoot = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: bodyHex,
    roughness: 0.2,
    metalness: 0.28,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.68 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.16, metalness: 0.9 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.88 });
  const blinkerMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xf59e0b,
    emissiveIntensity: 0,
  });

  const wheels: THREE.Group[] = [];
  const tireGeo = new THREE.TorusGeometry(0.175, 0.056, 10, 18);
  tireGeo.rotateY(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.075, 12);
  rimGeo.rotateZ(Math.PI / 2);
  const spokeGeo = new THREE.BoxGeometry(0.08, 0.22, 0.026);

  [-0.48, 0.52].forEach((wz) => {
    const wGrp = new THREE.Group();
    wGrp.position.set(0, 0.23, wz);
    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.castShadow = true;
    wGrp.add(tire);
    wGrp.add(new THREE.Mesh(rimGeo, chromeMat));
    for (let s = 0; s < 3; s++) {
      const sp = new THREE.Mesh(spokeGeo, trimMat);
      sp.rotation.x = (s / 3) * Math.PI;
      wGrp.add(sp);
    }
    scoot.add(wGrp);
    wheels.push(wGrp);
  });

  // Curved Front Wheel Fender & Single-Sided Fork Strut
  const frontFender = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.17, 14, 1, true, -0.7, 1.4),
    bodyMat
  );
  frontFender.rotation.z = Math.PI / 2;
  frontFender.rotation.y = Math.PI / 2;
  frontFender.position.set(0, 0.26, 0.52);
  scoot.add(frontFender);

  const frontStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.032, 0.52, 8), chromeMat);
  frontStrut.position.set(0, 0.48, 0.47);
  frontStrut.rotation.x = -0.2;
  scoot.add(frontStrut);

  // Textured Rubber Step-Through Floorboard + Lower Chassis Trim
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.065, 0.58), trimMat);
  deck.position.set(0, 0.265, 0.06);
  scoot.add(deck);

  // Curvy Sculpted Vespa/Activa Rounded Rear Cowl (Sphere/Capsule silhouette + Chrome Trim + Grab Rail)
  const rearBody = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), bodyMat);
  rearBody.scale.set(0.84, 0.72, 1.35);
  rearBody.position.set(0, 0.48, -0.33);
  rearBody.castShadow = true;
  scoot.add(rearBody);

  const rearChromeTrim = new THREE.Mesh(
    new THREE.TorusGeometry(0.23, 0.015, 6, 18, Math.PI),
    chromeMat
  );
  rearChromeTrim.rotation.x = Math.PI / 2;
  rearChromeTrim.rotation.z = Math.PI;
  rearChromeTrim.position.set(0, 0.46, -0.45);
  scoot.add(rearChromeTrim);

  // Ribbed Brown Leather Saddle + Chrome Pillion Grab Rail + Tail Light + Number Plate
  const scSeat = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.34, 6, 12), seatMat);
  scSeat.rotation.x = Math.PI / 2;
  scSeat.scale.set(1.12, 1.0, 0.65);
  scSeat.position.set(0, 0.67, -0.27);
  scoot.add(scSeat);

  const grabRail = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.016, 6, 12, Math.PI), chromeMat);
  grabRail.rotation.x = Math.PI / 2;
  grabRail.rotation.z = Math.PI;
  grabRail.position.set(0, 0.69, -0.52);
  scoot.add(grabRail);

  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0,
  });
  const tailLamp = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.08, 0.05),
    taillightMat
  );
  tailLamp.position.set(0, 0.56, -0.69);
  scoot.add(tailLamp);

  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.08, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 })
  );
  plate.position.set(0, 0.43, -0.71);
  scoot.add(plate);

  // Side Muffler Cover
  const muffler = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.052, 0.42, 10), trimMat);
  muffler.rotation.x = Math.PI / 2;
  muffler.position.set(0.22, 0.28, -0.38);
  scoot.add(muffler);

  // Rounded Curvy Front Apron Shield + Chrome Trim Strip + Handlebar Cowl + Windscreen
  const frontApron = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.38, 8, 14), bodyMat);
  frontApron.scale.set(1.02, 1.0, 0.55);
  frontApron.position.set(0, 0.58, 0.41);
  frontApron.rotation.x = -0.18;
  frontApron.castShadow = true;
  scoot.add(frontApron);

  const apronVent = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.03), chromeMat);
  apronVent.position.set(0, 0.58, 0.51);
  apronVent.rotation.x = -0.18;
  scoot.add(apronVent);

  const consoleHood = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), bodyMat);
  consoleHood.scale.set(1.15, 0.65, 0.9);
  consoleHood.position.set(0, 0.94, 0.37);
  scoot.add(consoleHood);

  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.58, 8), trimMat);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 0.93, 0.34);
  scoot.add(handlebar);

  [-0.27, 0.27].forEach((mx) => {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.023, 0.11, 8), trimMat);
    grip.rotation.z = Math.PI / 2;
    grip.position.set(mx, 0.93, 0.34);
    scoot.add(grip);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.15, 6), chromeMat);
    stem.position.set(mx * 0.85, 1.01, 0.36);
    stem.rotation.z = mx > 0 ? -0.3 : 0.3;
    scoot.add(stem);
    const mHead = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), chromeMat);
    mHead.scale.set(1.2, 0.8, 0.4);
    mHead.position.set(mx * 0.95, 1.09, 0.37);
    scoot.add(mHead);
    const blinker = new THREE.Mesh(new THREE.SphereGeometry(0.024, 7, 7), blinkerMat);
    blinker.position.set(mx * 0.62, 0.72, 0.49);
    scoot.add(blinker);
  });

  const windVisor = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.18, 0.022),
    new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, roughness: 0.08, transparent: true, opacity: 0.42 })
  );
  windVisor.position.set(0, 1.07, 0.42);
  windVisor.rotation.x = -0.3;
  scoot.add(windVisor);

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfef08a,
    emissiveIntensity: 0,
  });
  const lampBezel = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.011, 8, 14), chromeMat);
  lampBezel.position.set(0, 0.94, 0.5);
  scoot.add(lampBezel);
  const headlamp = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.04, 12), headlightMat);
  headlamp.rotation.x = Math.PI / 2;
  headlamp.position.set(0, 0.94, 0.49);
  scoot.add(headlamp);

  // Cute Pixar-Chibi Scooter Rider with visible cute face & hair beneath open-face helmet!
  const { rider, riderHead } = createCuteChibiVehicleRider({
    riding: 'scooter',
    jacketHex,
    pantsHex: 0x334155,
    helmetHex,
    hairHex,
    style,
  });
  rider.position.set(0, 0.68, -0.18);
  scoot.add(rider);

  return {
    id: 0,
    group: scoot,
    kind: 'scooter',
    label: 'Scooter',
    wheels,
    headlightMat,
    taillightMat,
    blinkerMat,
    riderHead,
    npcOccupantRoots: [rider],
    laneZ: 15.35,
    z: 15.35,
    yaw: Math.PI / 2,
    dir: 1,
    baseSpeed: 5.6,
    speed: 5.6,
    length: 1.85,
    width: 0.76,
    x: 0,
    vx: 0,
    vz: 0,
    hijacked: false,
    parkedByPlayer: false,
    crashTimer: 0,
    crashCooldown: 0,
    crashRoll: 0,
    crashPitch: 0,
    aggressivePhase: 0,
    fireHeat: 0,
    explodedTimer: 0,
    fireImpactCooldown: 0,
    fxSpawnAcc: 0,
  };
}

type ButterflySpecies = 'monarch' | 'morpho' | 'swallowtail' | 'rose';

function createButterflyWingTexture(species: ButterflySpecies): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    const pal =
      species === 'monarch'
        ? { inner: '#fde047', mid: '#f97316', edge: '#18181b', spot: '#fefce8', eye: '#fb923c' }
        : species === 'morpho'
          ? { inner: '#7dd3fc', mid: '#0284c7', edge: '#0f172a', spot: '#e0f2fe', eye: '#38bdf8' }
          : species === 'swallowtail'
            ? { inner: '#fef9c3', mid: '#facc15', edge: '#1c1917', spot: '#fef08a', eye: '#ef4444' }
            : { inner: '#fbcfe8', mid: '#f43f5e', edge: '#3b0764', spot: '#fff1f2', eye: '#a855f7' };

    const grad = ctx.createRadialGradient(20, 128, 12, 110, 128, 225);
    grad.addColorStop(0, pal.inner);
    grad.addColorStop(0.58, pal.mid);
    grad.addColorStop(0.84, pal.edge);
    grad.addColorStop(1, pal.edge);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle iridescent shimmer band across wing mid-section
    const sheen = ctx.createLinearGradient(0, 30, 240, 220);
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.25)');
    sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0.05)');
    sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, 256, 256);

    // Organic black wing venation radiating from body hinge (u=0 -> x=0)
    ctx.strokeStyle = 'rgba(17, 24, 39, 0.85)';
    ctx.lineCap = 'round';
    [
      [0, 116, 120, 62, 232, 34, 4.5],
      [0, 122, 130, 88, 240, 82, 4.0],
      [0, 128, 132, 118, 238, 124, 3.6],
      [0, 134, 126, 148, 225, 168, 3.6],
      [0, 142, 112, 178, 198, 214, 3.4],
      [0, 148, 86, 202, 148, 238, 3.2],
    ].forEach(([x0, y0, cx1, cy1, x1, y1, lw]) => {
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cx1, cy1, x1, y1);
      ctx.stroke();
    });

    // Outer border pearly spots
    ctx.fillStyle = pal.spot;
    for (let s = 0; s < 8; s++) {
      const sy = 24 + s * 28;
      const sx = 222 - Math.abs(s - 3.2) * 7;
      ctx.beginPath();
      ctx.arc(sx, sy, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hindwing jewel eyespot
    ctx.fillStyle = pal.edge;
    ctx.beginPath();
    ctx.arc(154, 186, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.eye;
    ctx.beginPath();
    ctx.arc(154, 186, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.spot;
    ctx.beginPath();
    ctx.arc(157, 183, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWingHalfGeometry(side: 1 | -1): {
  fore: THREE.BufferGeometry;
  hind: THREE.BufferGeometry;
} {
  const buildFromShape = (shape: THREE.Shape) => {
    const geo = new THREE.ShapeGeometry(shape, 14);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
    const spanX = Math.max(0.001, maxX - minX);
    const spanZ = Math.max(0.001, maxZ - minZ);
    const uvs = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      // Root is at x=0 (u=0), outer tip at max radius (u=1)
      uvs[i * 2] = side === 1 ? (x - minX) / spanX : (maxX - x) / spanX;
      uvs[i * 2 + 1] = (z - minZ) / spanZ;
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    return geo;
  };

  // Forewing shape (in XY before -PI/2 X-rot: +X = outward wingtip, +Y = forward headward)
  const foreShape = new THREE.Shape();
  foreShape.moveTo(0, 0.006);
  foreShape.bezierCurveTo(side * 0.032, 0.038, side * 0.088, 0.048, side * 0.096, 0.026);
  foreShape.bezierCurveTo(side * 0.102, 0.004, side * 0.072, -0.024, side * 0.034, -0.022);
  foreShape.bezierCurveTo(side * 0.015, -0.02, side * 0.004, -0.01, 0, -0.006);

  // Hindwing shape (gracefully rounded + subtle lower lobe)
  const hindShape = new THREE.Shape();
  hindShape.moveTo(0, -0.004);
  hindShape.bezierCurveTo(side * 0.028, -0.004, side * 0.074, -0.018, side * 0.072, -0.044);
  hindShape.bezierCurveTo(side * 0.068, -0.068, side * 0.036, -0.082, side * 0.016, -0.066);
  hindShape.bezierCurveTo(side * 0.006, -0.056, side * 0.002, -0.032, 0, -0.018);

  return {
    fore: buildFromShape(foreShape),
    hind: buildFromShape(hindShape),
  };
}

function createStreetPedestrianRig(
  id: number,
  style: 'girl' | 'boy',
  topHex: number,
  bottomHex: number,
  hairHex: number,
  shoeHex: number,
  hasBackpack: boolean,
  laneZ: number,
  dir: 1 | -1,
  speed: number,
  startX: number,
  phaseOffset: number,
  crosswalk = false
): StreetPedestrianRig {
  const chibi = createCuteChibiPedestrian({
    style,
    topHex,
    bottomHex,
    hairHex,
    shoeHex,
    hasBackpack,
  });

  const yaw = crosswalk ? (dir === 1 ? 0 : Math.PI) : dir === 1 ? Math.PI / 2 : -Math.PI / 2;
  chibi.root.position.set(startX, 0, laneZ);
  chibi.root.rotation.y = yaw;

  return {
    id,
    root: chibi.root,
    head: chibi.head,
    leftLeg: chibi.leftLeg,
    rightLeg: chibi.rightLeg,
    leftArm: chibi.leftArm,
    rightArm: chibi.rightArm,
    laneZ,
    z: laneZ,
    yaw,
    dir,
    speed,
    x: startX,
    vx: 0,
    vz: 0,
    fallTimer: 0,
    fallDuration: 2.4,
    fallAngle: 1.4,
    fallDir: 1,
    hitCooldown: 0,
    phaseOffset,
    crosswalk,
    crosswalkCooldown: crosswalk ? 0 : 18 + (id % 5) * 9,
    targetLaneZ: laneZ,
  };
}

export function buildGardenAndStreetWorld(
  level: HouseLevel,
  hasDog: boolean,
  root: THREE.Group,
  obstacles: ObstacleBox[],
  _indoorLights: THREE.PointLight[]
): OutdoorWorldRig {
  const streetLampGlows: THREE.MeshStandardMaterial[] = [];
  const streetLampPools: StreetLampPoolItem[] = [];
  const streetLampRoots: StreetLampRootItem[] = [];
  const streetLampLights: THREE.PointLight[] = [];
  const lampPoolTex = createWarmLightPoolTexture();
  const butterflies: ButterflyRig[] = [];

  // A. LUSH 3D GARDEN: FLOWERING TREES, FRUIT TREES, RAISED FLOWER BEDS, BENCH & BUTTERFLIES
  const treeSpecs: { x: number; z: number; s: number; style: 'shade' | 'blossom' | 'fruit'; col: number }[] = [
    { x: -10.5, z: 3.6, s: 1.0, style: 'blossom', col: 0x22c55e },
    { x: -11.8, z: -2.2, s: 1.18, style: 'fruit', col: 0x16a34a },
    { x: -12.6, z: -8.5, s: 1.12, style: 'shade', col: 0x22c55e },
    { x: -20.8, z: 2.2, s: 1.2, style: 'blossom', col: 0x4ade80 },
    { x: 12.6, z: -7.5, s: 1.1, style: 'fruit', col: 0x16a34a },
    { x: 12.8, z: 2.8, s: 1.05, style: 'blossom', col: 0x22c55e },
    { x: 23.2, z: 1.8, s: 1.15, style: 'shade', col: 0x15803d },
    { x: -21.2, z: 8.8, s: 1.24, style: 'shade', col: 0x16a34a },
    { x: 23.4, z: 8.8, s: 1.22, style: 'fruit', col: 0x22c55e },
    { x: -8.0, z: 19.8, s: 1.12, style: 'blossom', col: 0x22c55e },
    { x: 8.0, z: 19.8, s: 1.15, style: 'shade', col: 0x16a34a },
    { x: -24.0, z: 20.4, s: 1.18, style: 'fruit', col: 0x15803d },
    { x: 24.0, z: 20.4, s: 1.18, style: 'blossom', col: 0x22c55e },
    { x: -37.2, z: 4.0, s: 1.25, style: 'shade', col: 0x16a34a },
    { x: 36.8, z: 4.0, s: 1.22, style: 'fruit', col: 0x22c55e },
    { x: -20, z: -14, s: 1.38, style: 'shade', col: 0x16a34a },
    { x: 20, z: -14, s: 1.34, style: 'shade', col: 0x22c55e },
  ];

  treeSpecs.forEach((t) => {
    // Keep clear of level 5 house footprint & pool
    if (level === 5 && t.x > -11.5 && t.x < -5.8 && t.z > 3.5 && t.z < 10.2) return;
    if (level >= 4 && t.x > -10.0 && t.x < 9.5 && t.z > -6.5 && t.z < 5.1) return;
    const tree = createRealisticTree(t.s, t.style, t.col);
    tree.position.set(t.x, 0, t.z);
    root.add(tree);
    obstacles.push({
      minX: t.x - 0.34 * t.s,
      maxX: t.x + 0.34 * t.s,
      minZ: t.z - 0.34 * t.s,
      maxZ: t.z + 0.34 * t.s,
    });
  });

  // Front Yard Flower Beds
  const warmFlowers = [0xf43f5e, 0xfacc15, 0xf97316, 0xec4899, 0xffffff];
  const coolFlowers = [0xa855f7, 0xf43f5e, 0xfbbf24, 0x38bdf8, 0xf472b6];

  // Front Yard Garden Beds (interactive 6-plot vegetable & flower beds built in house.ts at x: 3.2, z: 6.25)
  obstacles.push({ minX: 2.0, maxX: 4.4, minZ: 5.58, maxZ: 6.92 });

  // Left front garden flower bed (always positioned clear of dog house / Lv5 pool)
  if (level < 5) {
    const leftBedX = -2.65;
    const leftBedW = 1.85;
    const leftGardenBed = createFlowerBed(leftBedW, 1.1, coolFlowers);
    leftGardenBed.position.set(leftBedX, 0, 9.2);
    root.add(leftGardenBed);
    obstacles.push({
      minX: leftBedX - leftBedW / 2 - 0.1,
      maxX: leftBedX + leftBedW / 2 + 0.1,
      minZ: 8.6,
      maxZ: 9.8,
    });
  }

  // Side flower borders near Dream Mart Shop & Skyline Office
  const shopSideBed = createFlowerBed(1.9, 0.85, warmFlowers);
  shopSideBed.position.set(-19.5, 0, 9.2);
  root.add(shopSideBed);
  obstacles.push({ minX: -20.52, maxX: -18.48, minZ: 8.72, maxZ: 9.68 });

  const officeSideBed = createFlowerBed(1.9, 0.85, coolFlowers);
  officeSideBed.position.set(22.9, 0, 9.2);
  root.add(officeSideBed);
  obstacles.push({ minX: 21.88, maxX: 23.92, minZ: 8.72, maxZ: 9.68 });

  // Cute wooden garden bench in the garden yard (Lv1-3 on right lawn; Lv4-5 beside left lawn)
  if (level < 4) {
    const bench = new THREE.Group();
    bench.position.set(3.2, 0, 8.65);
    obstacles.push({ minX: 2.35, maxX: 4.05, minZ: 8.25, maxZ: 9.05 });
    const bWood = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.72 });
    const bIron = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.6 });
    const bSeat = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.52), bWood);
    bSeat.position.y = 0.44;
    bSeat.castShadow = true;
    bench.add(bSeat);
    const bBack = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.42, 0.07), bWood);
    bBack.position.set(0, 0.7, -0.22);
    bBack.rotation.x = -0.15;
    bench.add(bBack);
    [-0.62, 0.62].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.48), bIron);
      leg.position.set(lx, 0.22, 0);
      bench.add(leg);
    });
    root.add(bench);
  }

  // Lush 3D Grass Blade Tufts & Meadow Wildflowers across garden lawn & neighborhood edges
  const gardenBounds = getHouseBounds(level);
  const grassBladeGeo = createDetailedGrassTuftGeometry();
  const grassBladeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.78,
    side: THREE.DoubleSide,
  });
  grassBladeMat.userData.snowRole = 'foliage';
  const gardenGrassCoords: { x: number; z: number; sc: number; rot: number; colIdx: number }[] = [];
  const gardenFlowerCoords: { x: number; z: number; sc: number; colIdx: number }[] = [];

  const isYardGrassClear = (gx: number, gz: number): boolean => {
    if (gz >= 9.35 && gz <= 18.45) return false; // Highway & sidewalks
    if (
      gx >= gardenBounds.minX - 0.75 &&
      gx <= gardenBounds.maxX + 0.75 &&
      gz >= gardenBounds.minZ - 0.75 &&
      gz <= gardenBounds.maxZ + 0.85
    ) {
      return false; // House + stone plinth
    }
    if (Math.abs(gx) < 1.65 && gz >= gardenBounds.maxZ - 0.2 && gz <= 10.6) return false; // Front walkway & porch
    if (gx >= 4.6 && gx <= 10.3 && gz >= gardenBounds.maxZ - 0.2 && gz <= 11.4) return false; // Driveway
    if (level === 5 && gx >= -11.6 && gx <= -5.2 && gz >= 3.8 && gz <= 10.2) return false; // Lv5 backyard/front pool
    if (hasDog && gx >= -6.4 && gx <= -3.5 && gz >= 6.8 && gz <= 9.6) return false; // Dog house
    if (gx >= -24.6 && gx <= -13.2 && gz >= -1.8 && gz <= 10.6) return false; // Dream Mart
    if (gx >= 17.4 && gx <= 28.6 && gz >= -1.8 && gz <= 10.6) return false; // Skyline Office
    if (gx >= 23.6 && gx <= 33.6 && gz >= 17.2 && gz <= 28.0) return false; // Mandir plaza
    if (Math.abs(gx - getNepalRiverCenterX(gz)) < 6.4) return false; // Khola river
    // Neighbor houses
    const nBoxes: [number, number][] = [
      [0, 22.8],
      [-16, 22.8],
      [16, 22.8],
      [-28.6, 3.4],
      [30.2, 3.4],
    ];
    for (let k = 0; k < nBoxes.length; k++) {
      if (Math.abs(gx - nBoxes[k][0]) < 6.5 && Math.abs(gz - nBoxes[k][1]) < 5.0) return false;
    }
    // Front garden flower beds & side beds
    if (gx >= 1.8 && gx <= 4.6 && gz >= 5.3 && gz <= 7.2) return false;
    if (gx >= -4.9 && gx <= -1.2 && gz >= 8.2 && gz <= 10.0) return false;
    if (gx >= -20.8 && gx <= -18.2 && gz >= 8.3 && gz <= 9.9) return false;
    if (gx >= 21.6 && gx <= 24.2 && gz >= 8.3 && gz <= 9.9) return false;
    return true;
  };

  for (let i = 0; i < 360; i++) {
    const rx = ((i * 73.17) % 1) * 74 - 37;
    const rz = ((i * 41.89) % 1) * 44 - 16;
    if (!isYardGrassClear(rx, rz)) continue;
    gardenGrassCoords.push({
      x: rx,
      z: rz,
      sc: 0.78 + (i % 5) * 0.14,
      rot: (i * 1.37) % (Math.PI * 2),
      colIdx: i % 4,
    });
    if (i % 5 === 0) {
      gardenFlowerCoords.push({
        x: rx + 0.12,
        z: rz - 0.1,
        sc: 0.75 + (i % 3) * 0.2,
        colIdx: i % 5,
      });
    }
  }

  let gardenGrassMesh: THREE.InstancedMesh | null = null;
  let gardenFlowerMesh: THREE.InstancedMesh | null = null;
  const gardenFlowerGeo = createMeadowFlowerGeometry();
  const gardenFlowerMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 });
  if (gardenGrassCoords.length > 0) {
    gardenGrassMesh = new THREE.InstancedMesh(grassBladeGeo, grassBladeMat, gardenGrassCoords.length);
    const gDummy = new THREE.Object3D();
    const gCol = new THREE.Color();
    const grassTints = [0x6ea858, 0x4f8c44, 0x8db256, 0x3f7539];
    gardenGrassCoords.forEach((g, idx) => {
      gDummy.position.set(g.x, getNepalSurfaceFloorY(g.x, g.z) - 0.008, g.z);
      gDummy.rotation.set(0, g.rot, 0);
      gDummy.scale.set(g.sc, g.sc, g.sc);
      gDummy.updateMatrix();
      gardenGrassMesh!.setMatrixAt(idx, gDummy.matrix);
      gardenGrassMesh!.setColorAt(idx, gCol.setHex(grassTints[g.colIdx]));
    });
    gardenGrassMesh.instanceMatrix.needsUpdate = true;
    if (gardenGrassMesh.instanceColor) gardenGrassMesh.instanceColor.needsUpdate = true;
    gardenGrassMesh.computeBoundingSphere();
    root.add(gardenGrassMesh);
  }
  if (gardenFlowerCoords.length > 0) {
    gardenFlowerMesh = new THREE.InstancedMesh(gardenFlowerGeo, gardenFlowerMat, gardenFlowerCoords.length);
    const fDummy = new THREE.Object3D();
    const fCol = new THREE.Color();
    const flowerPalette = [0xfef08a, 0xffffff, 0xfb7185, 0xc084fc, 0x38bdf8];
    gardenFlowerCoords.forEach((fl, idx) => {
      fDummy.position.set(fl.x, getNepalSurfaceFloorY(fl.x, fl.z) - 0.01, fl.z);
      fDummy.rotation.set(0, idx * 0.9, 0);
      fDummy.scale.setScalar(fl.sc);
      fDummy.updateMatrix();
      gardenFlowerMesh!.setMatrixAt(idx, fDummy.matrix);
      gardenFlowerMesh!.setColorAt(idx, fCol.setHex(flowerPalette[fl.colIdx]));
    });
    gardenFlowerMesh.instanceMatrix.needsUpdate = true;
    if (gardenFlowerMesh.instanceColor) gardenFlowerMesh.instanceColor.needsUpdate = true;
    gardenFlowerMesh.computeBoundingSphere();
    root.add(gardenFlowerMesh);
  }

  // Realistic Multi-Part Articulated 3D Butterflies hovering over flower beds
  const butterflyTextures: Record<ButterflySpecies, THREE.CanvasTexture> = {
    monarch: createButterflyWingTexture('monarch'),
    morpho: createButterflyWingTexture('morpho'),
    swallowtail: createButterflyWingTexture('swallowtail'),
    rose: createButterflyWingTexture('rose'),
  };
  const leftWingGeos = createWingHalfGeometry(-1);
  const rightWingGeos = createWingHalfGeometry(1);
  const bodyVelvetMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.78 });
  const eyeGlossMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.15 });
  const abdomenMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.7 });

  const butterflySpecs: {
    x: number;
    z: number;
    species: ButterflySpecies;
    phase: number;
    scale: number;
  }[] = [
    { x: 3.05, z: 6.2, species: 'monarch', phase: 0.0, scale: 1.05 },
    { x: 3.55, z: 6.38, species: 'morpho', phase: 2.1, scale: 0.96 },
    { x: -2.85, z: 9.15, species: 'swallowtail', phase: 4.0, scale: 1.02 },
    { x: -3.55, z: 9.25, species: 'rose', phase: 1.1, scale: 0.92 },
    { x: -19.5, z: 9.2, species: 'monarch', phase: 2.9, scale: 1.0 },
    { x: 22.9, z: 9.2, species: 'morpho', phase: 5.1, scale: 0.98 },
  ];

  butterflySpecs.forEach((spec, i) => {
    if (level === 5 && spec.x < -1.0 && spec.x > -6.0 && spec.z > 8.0) return;
    const bRoot = new THREE.Group();
    bRoot.scale.setScalar(spec.scale);

    // Thorax, head, compound eyes, slender tapered abdomen & clubbed antennae (forward = +Z)
    const thorax = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), bodyVelvetMat);
    thorax.scale.set(0.85, 0.85, 1.45);
    bRoot.add(thorax);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 10, 8), bodyVelvetMat);
    head.position.set(0, 0.002, 0.02);
    bRoot.add(head);

    [-0.006, 0.006].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.0038, 6, 6), eyeGlossMat);
      eye.position.set(ex, 0.003, 0.025);
      bRoot.add(eye);
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.001, 0.0008, 0.036, 5), bodyVelvetMat);
      ant.position.set(ex * 1.9, 0.015, 0.036);
      ant.rotation.x = 0.72;
      ant.rotation.z = ex > 0 ? -0.34 : 0.34;
      bRoot.add(ant);
      const club = new THREE.Mesh(new THREE.SphereGeometry(0.0022, 6, 6), bodyVelvetMat);
      club.position.set(ex * 2.9, 0.028, 0.048);
      bRoot.add(club);
    });

    const abdomen = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.0032, 0.058, 8), abdomenMat);
    abdomen.rotation.x = Math.PI / 2 + 0.16;
    abdomen.position.set(0, -0.005, -0.036);
    bRoot.add(abdomen);

    const wingMat = new THREE.MeshStandardMaterial({
      map: butterflyTextures[spec.species],
      roughness: 0.42,
      metalness: spec.species === 'morpho' ? 0.25 : 0.08,
      emissive: spec.species === 'morpho' ? 0x0369a1 : 0x000000,
      emissiveIntensity: spec.species === 'morpho' ? 0.18 : 0.0,
      side: THREE.DoubleSide,
    });

    const leftWingPivot = new THREE.Group();
    leftWingPivot.position.set(-0.007, 0.003, 0.004);
    const lFore = new THREE.Mesh(leftWingGeos.fore, wingMat);
    lFore.position.y = 0.001;
    const lHind = new THREE.Mesh(leftWingGeos.hind, wingMat);
    leftWingPivot.add(lFore, lHind);
    bRoot.add(leftWingPivot);

    const rightWingPivot = new THREE.Group();
    rightWingPivot.position.set(0.007, 0.003, 0.004);
    const rFore = new THREE.Mesh(rightWingGeos.fore, wingMat);
    rFore.position.y = 0.001;
    const rHind = new THREE.Mesh(rightWingGeos.hind, wingMat);
    rightWingPivot.add(rFore, rHind);
    bRoot.add(rightWingPivot);

    bRoot.position.set(spec.x, 0.85, spec.z);
    root.add(bRoot);
    butterflies.push({
      root: bRoot,
      leftWingPivot,
      rightWingPivot,
      centerX: spec.x,
      centerZ: spec.z,
      baseY: 0.78 + (i % 2) * 0.12,
      radius: 0.56,
      speed: 1.05 + i * 0.12,
      phase: spec.phase,
    });
  });

  // B. REALISTIC STREET MARKINGS, SIDEWALK ACROSS ROAD, STREETLAMPS, MOVING TRAFFIC & PEDESTRIANS
  // Dashed white lane divider & zebra pedestrian crossing (with polygonOffset to prevent any z-fighting!)
  const stripeMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.78,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
  });
  const dashGeo = new THREE.PlaneGeometry(1.75, 0.14);
  dashGeo.rotateX(-Math.PI / 2);
  const dashXs: number[] = [];
  for (let dx = -187; dx <= 269; dx += 3.6) {
    if (Math.abs(dx) < 2.2) continue;
    if (dx > 35.2 && dx < 49.6) continue;
    if (
      Math.abs(dx - -190.5) < 4.5 ||
      Math.abs(dx - -169) < 4.0 ||
      Math.abs(dx - -142) < 4.0 ||
      Math.abs(dx - -64.5) < 5.2 ||
      Math.abs(dx - -56) < 4.0 ||
      Math.abs(dx - -42) < 4.0 ||
      Math.abs(dx - 106) < 4.2 ||
      Math.abs(dx - 274) < 4.0
    ) {
      continue;
    }
    dashXs.push(dx);
  }
  const dashInst = new THREE.InstancedMesh(dashGeo, stripeMat, dashXs.length);
  dashInst.renderOrder = 2;
  const dashDummy = new THREE.Object3D();
  for (let i = 0; i < dashXs.length; i++) {
    dashDummy.position.set(dashXs[i], 0.056, 13.8);
    dashDummy.updateMatrix();
    dashInst.setMatrixAt(i, dashDummy.matrix);
  }
  dashInst.instanceMatrix.needsUpdate = true;
  dashInst.computeBoundingSphere();
  root.add(dashInst);

  // Real-life Zebra Crossing: stripes parallel to road travel (wide in X), stacked across road width (Z = 11.45..16.05)
  const zebraGeo = new THREE.PlaneGeometry(2.6, 0.36);
  zebraGeo.rotateX(-Math.PI / 2);
  for (let zz = 11.48; zz <= 16.12; zz += 0.76) {
    const zebra = new THREE.Mesh(zebraGeo, stripeMat);
    zebra.position.set(0, 0.058, zz);
    zebra.renderOrder = 2;
    root.add(zebra);
  }

  // Far-side paved sidewalk segmented cleanly around south-side road T-junction mouths
  const farSidewalkMat = new THREE.MeshStandardMaterial({ color: 0x82513e, roughness: 0.88, metalness: 0.02 });
  [
    [-186.2, -145.6],
    [-138.2, -59.8],
    [-53.2, -45.4],
    [-39.0, 36.0],
    [48.5, 102.8],
    [110.0, 270.8],
  ].forEach(([sx1, sx2]) => {
    const len = sx2 - sx1;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(len, 0.044, 1.3), farSidewalkMat);
    seg.position.set((sx1 + sx2) * 0.5, 0.022, 17.3);
    seg.receiveShadow = true;
    root.add(seg);
  });

  // Real-Life Streetlamps along sidewalks (clean of intersections, driveways & airport curb, realistic bulbs + ground pools)
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.65 });
  const poleGeo = new THREE.CylinderGeometry(0.06, 0.09, 3.4, 8);
  const armGeo = new THREE.BoxGeometry(0.08, 0.08, 0.65);
  const bulbGeo = new THREE.SphereGeometry(0.17, 10, 10);
  const sharedLampBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfbbf24,
    emissiveIntensity: 0,
    roughness: 0.2,
  });
  streetLampGlows.push(sharedLampBulbMat);
  const poolGeo = new THREE.CircleGeometry(2.75, 18);
  const isNorthLampClear = (lx: number) =>
    lx >= -184 &&
    lx <= 268 &&
    !(lx > -173.5 && lx < -164.5) &&
    !(lx > -72.0 && lx < -60.0) &&
    !(lx > 73.5 && lx < 79.5) &&
    !(lx > 101.0 && lx < 111.5) &&
    !(lx > 116.5 && lx < 155.5);
  const isSouthLampClear = (lx: number) =>
    lx >= -184 &&
    lx <= 268 &&
    !(lx > -146.0 && lx < -137.0) &&
    !(lx > -61.0 && lx < -52.0) &&
    !(lx > -46.5 && lx < -38.0) &&
    !(lx > 101.5 && lx < 111.0) &&
    !(lx > 127.0 && lx < 136.5);
  const lampSpecs: { x: number; z: number; yaw: number }[] = [
    ...[
      -178.0, -160.0, -144.0, -129.0, -114.0, -98.0, -82.0, -56.0, -45.5,
      -33.0, -22.5, -13.5, -2.6, 11.5, 22.8, 33.4, 53.0, 65.5, 83.0, 95.0,
      160.0, 180.0, 200.0, 220.0, 240.0, 260.0,
    ]
      .filter(isNorthLampClear)
      .map((x) => ({ x, z: 10.72, yaw: 0 })),
    ...[
      -170.0, -152.0, -133.0, -120.0, -106.0, -90.0, -75.0, -64.0,
      -28.0, -16.5, -6.5, 4.5, 16.5, 28.5, 51.5, 62.5, 75.0, 89.0, 118.0, 134.0, 150.0,
      170.0, 190.0, 210.0, 230.0, 250.0, 266.0,
    ]
      .filter(isSouthLampClear)
      .map((x) => ({ x, z: 17.88, yaw: Math.PI })),
  ];
  lampSpecs.forEach(({ x: lx, z: lz, yaw }) => {
    obstacles.push({ minX: lx - 0.18, maxX: lx + 0.18, minZ: lz - 0.18, maxZ: lz + 0.18 });
    const lamp = new THREE.Group();
    lamp.position.set(lx, 0, lz);
    lamp.rotation.y = yaw;
    const pole = new THREE.Mesh(poleGeo, poleMat);
    pole.position.y = 1.7;
    if (Math.abs(lx) < 22) pole.castShadow = true;
    lamp.add(pole);
    const arm = new THREE.Mesh(armGeo, poleMat);
    arm.position.set(0, 3.35, 0.3);
    lamp.add(arm);
    const bulb = new THREE.Mesh(bulbGeo, sharedLampBulbMat);
    bulb.position.set(0, 3.24, 0.58);
    lamp.add(bulb);

    const poolMat = new THREE.MeshBasicMaterial({
      map: lampPoolTex,
      color: 0xffcda0,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
    });
    const poolMesh = new THREE.Mesh(poolGeo, poolMat);
    poolMesh.rotation.x = -Math.PI / 2;
    poolMesh.position.set(0, 0.066, 0.62);
    poolMesh.renderOrder = 3;
    poolMesh.visible = false;
    lamp.add(poolMesh);

    const dirSign = yaw === 0 ? 1 : -1;
    streetLampPools.push({
      poolMat,
      poolMesh,
      bulbX: lx,
      bulbZ: lz + dirSign * 0.62,
    });
    streetLampRoots.push({ group: lamp, x: lx, z: lz });
    root.add(lamp);
  });

  // 2 pooled dynamic PointLights moved at runtime to the 2 nearest streetlamps with smooth distance fade
  for (let i = 0; i < 2; i++) {
    const sl = new THREE.PointLight(0xffd2a1, 0, 22, 1.4);
    sl.userData.pooledExterior = true;
    sl.visible = false;
    sl.position.set(i === 0 ? -2.6 : 11.5, 3.05, 11.4);
    root.add(sl);
    streetLampLights.push(sl);
  }

  // Moving 3D Street Vehicles: Cars, Motorbikes & Scooters driving smoothly in separate lanes + GTA hijackable!
  const vehicles: StreetVehicleRig[] = [];
  let nextVehicleId = 1;

  const addStreetCar = (
    colorHex: number,
    label: string,
    isLux: boolean,
    laneZ: number,
    dir: 1 | -1,
    speed: number,
    x: number,
    aggressivePhase: number,
    driverOpts: { style: 'girl' | 'boy'; shirtHex: number; hairHex: number; hairStyle?: 'bob' | 'spiky' | 'ponytail' | 'short' },
    passengerOpts?: { style: 'girl' | 'boy'; shirtHex: number; hairHex: number; hairStyle?: 'bob' | 'spiky' | 'ponytail' | 'short' },
    isSports = false
  ) => {
    const carRig = createCarModel(colorHex, isLux, isSports);
    const occupantHeads: THREE.Group[] = [];
    const npcOccupantRoots: THREE.Object3D[] = [];

    const driver = createCuteCarOccupant({ role: 'driver', ...driverOpts });
    driver.root.position.set(-0.34, isSports ? 0.16 : 0.22, -0.16);
    carRig.group.add(driver.root);
    occupantHeads.push(driver.head);
    npcOccupantRoots.push(driver.root);

    if (passengerOpts) {
      const passenger = createCuteCarOccupant({ role: 'passenger', ...passengerOpts });
      passenger.root.position.set(0.34, isSports ? 0.16 : 0.22, -0.18);
      carRig.group.add(passenger.root);
      occupantHeads.push(passenger.head);
      npcOccupantRoots.push(passenger.root);
    }

    const yaw = dir === 1 ? Math.PI / 2 : -Math.PI / 2;
    carRig.group.position.set(x, 0, laneZ);
    carRig.group.rotation.y = yaw;
    root.add(carRig.group);
    vehicles.push({
      id: nextVehicleId++,
      group: carRig.group,
      kind: 'car',
      label,
      isSports,
      carRig,
      wheels: carRig.wheels,
      headlightMat: carRig.headlightMats[0],
      occupantHeads,
      npcOccupantRoots,
      laneZ,
      z: laneZ,
      yaw,
      dir,
      baseSpeed: speed,
      speed,
      length: isSports ? 4.35 : 4.2,
      width: 1.85,
      x,
      vx: 0,
      vz: 0,
      hijacked: false,
      parkedByPlayer: false,
      crashTimer: 0,
      crashCooldown: 0,
      crashRoll: 0,
      crashPitch: 0,
      aggressivePhase,
      fireHeat: 0,
      explodedTimer: 0,
      fireImpactCooldown: 0,
      fxSpawnAcc: 0,
    });
  };

  // Westbound cars (z = 12.45) & Eastbound cars (z = 15.15); two-wheelers cruise cleanly in outer strips (11.45 / 16.15)
  addStreetCar(
    0x2563eb,
    'Blue GT',
    true,
    12.45,
    -1,
    7.2,
    24,
    0.4,
    { style: 'boy', shirtHex: 0xf97316, hairHex: 0x3b2113, hairStyle: 'spiky' },
    { style: 'girl', shirtHex: 0xf472b6, hairHex: 0x452818, hairStyle: 'bob' }
  );
  addStreetCar(
    0x10b981,
    'Emerald Sedan',
    true,
    15.15,
    1,
    6.6,
    -26,
    1.9,
    { style: 'boy', shirtHex: 0xf8fafc, hairHex: 0x29180d, hairStyle: 'short' },
    { style: 'girl', shirtHex: 0xfde047, hairHex: 0x3f2414, hairStyle: 'ponytail' }
  );
  addStreetCar(
    0xe11d48,
    'Crimson GT Racing',
    true,
    15.15,
    1,
    8.6,
    16,
    3.4,
    { style: 'girl', shirtHex: 0x38bdf8, hairHex: 0x311d11, hairStyle: 'bob' },
    undefined,
    true
  );
  addStreetCar(
    0xf8fafc,
    'Apex GT Supercar',
    true,
    12.45,
    -1,
    8.8,
    88,
    2.2,
    { style: 'boy', shirtHex: 0xef4444, hairHex: 0x1e293b, hairStyle: 'short' },
    undefined,
    true
  );

  const moto1 = createMotorbikeRig(0xdc2626, 0x0f172a, 0xf8fafc, 0x3f2414);
  moto1.id = nextVehicleId++;
  moto1.label = 'Red Sport Bike';
  moto1.laneZ = 11.45;
  moto1.z = 11.45;
  moto1.yaw = -Math.PI / 2;
  moto1.dir = -1;
  moto1.baseSpeed = 8.4;
  moto1.speed = 8.4;
  moto1.x = -18;
  moto1.aggressivePhase = 2.6;
  moto1.group.position.set(moto1.x, 0, moto1.laneZ);
  moto1.group.rotation.y = moto1.yaw;
  root.add(moto1.group);
  vehicles.push(moto1);

  const moto2 = createMotorbikeRig(0x0284c7, 0x334155, 0xfacc15, 0x5c3721);
  moto2.id = nextVehicleId++;
  moto2.label = 'Blue Sport Bike';
  moto2.laneZ = 16.15;
  moto2.z = 16.15;
  moto2.yaw = Math.PI / 2;
  moto2.dir = 1;
  moto2.baseSpeed = 8.2;
  moto2.speed = 8.2;
  moto2.x = -8;
  moto2.aggressivePhase = 0.9;
  moto2.group.position.set(moto2.x, 0, moto2.laneZ);
  moto2.group.rotation.y = moto2.yaw;
  root.add(moto2.group);
  vehicles.push(moto2);

  const scoot1 = createScooterRig(0xfbbf24, 0xf43f5e, 0xffffff, 0x452818, 'girl');
  scoot1.id = nextVehicleId++;
  scoot1.label = 'Yellow Scooter';
  scoot1.laneZ = 11.45;
  scoot1.z = 11.45;
  scoot1.yaw = -Math.PI / 2;
  scoot1.dir = -1;
  scoot1.baseSpeed = 5.4;
  scoot1.speed = 5.4;
  scoot1.x = 34;
  scoot1.aggressivePhase = 4.1;
  scoot1.group.position.set(scoot1.x, 0, scoot1.laneZ);
  scoot1.group.rotation.y = scoot1.yaw;
  root.add(scoot1.group);
  vehicles.push(scoot1);

  const scoot2 = createScooterRig(0x14b8a6, 0x6366f1, 0xfef08a, 0x311d11, 'girl');
  scoot2.id = nextVehicleId++;
  scoot2.label = 'Teal Scooter';
  scoot2.laneZ = 16.15;
  scoot2.z = 16.15;
  scoot2.yaw = Math.PI / 2;
  scoot2.dir = 1;
  scoot2.baseSpeed = 5.3;
  scoot2.speed = 5.3;
  scoot2.x = 42;
  scoot2.aggressivePhase = 5.2;
  scoot2.group.position.set(scoot2.x, 0, scoot2.laneZ);
  scoot2.group.rotation.y = scoot2.yaw;
  root.add(scoot2.group);
  vehicles.push(scoot2);

  // Curved-Highway & City Circuit Traffic Loops (Lalitpur, Pokhara Lakeside, Surya Nagar & Birat Metro)
  const westCurve = new THREE.CatmullRomCurve3(
    WEST_CITY_TRAFFIC_POINTS.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    true,
    'catmullrom',
    0.45
  );
  const northCurve = new THREE.CatmullRomCurve3(
    NORTH_LOOP_TRAFFIC_POINTS.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    true,
    'catmullrom',
    0.45
  );
  const eastCurve = new THREE.CatmullRomCurve3(
    EAST_CITY_TRAFFIC_POINTS.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    true,
    'catmullrom',
    0.45
  );
  const southCurve = new THREE.CatmullRomCurve3(
    SOUTH_LOOP_TRAFFIC_POINTS.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    true,
    'catmullrom',
    0.45
  );

  const pokharaLalitpurCurve = new THREE.CatmullRomCurve3(
    POKHARA_LALITPUR_LOCAL_POINTS.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    true,
    'catmullrom',
    0.45
  );
  const biratCurve = new THREE.CatmullRomCurve3(
    BIRAT_METRO_TRAFFIC_POINTS.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    true,
    'catmullrom',
    0.45
  );

  const addCurvedRouteCar = (
    curve: THREE.CatmullRomCurve3,
    tStart: number,
    colorHex: number,
    label: string,
    speed: number,
    phase: number,
    driverOpts: { style: 'girl' | 'boy'; shirtHex: number; hairHex: number; hairStyle?: 'bob' | 'spiky' | 'ponytail' | 'short' },
    isSports = false
  ) => {
    const pt = curve.getPointAt(tStart);
    const tan = curve.getTangentAt(tStart);
    const yaw = Math.atan2(tan.x, tan.z);
    addStreetCar(colorHex, label, true, pt.z, 1, speed, pt.x, phase, driverOpts, undefined, isSports);
    const added = vehicles[vehicles.length - 1];
    added.yaw = yaw;
    added.group.rotation.y = yaw;
    added.curveRoute = {
      curve,
      t: tStart,
      len: curve.getLength(),
      dir: 1,
    };
  };

  const addCurvedRouteTwoWheeler = (
    curve: THREE.CatmullRomCurve3,
    tStart: number,
    kind: 'motorbike' | 'scooter',
    colorHex: number,
    accentHex: number,
    shirtHex: number,
    hairHex: number,
    label: string,
    speed: number,
    phase: number,
    riderStyle: 'boy' | 'girl' = 'boy'
  ) => {
    const rig =
      kind === 'motorbike'
        ? createMotorbikeRig(colorHex, accentHex, shirtHex, hairHex)
        : createScooterRig(colorHex, accentHex, shirtHex, hairHex, riderStyle);
    rig.id = nextVehicleId++;
    rig.label = label;
    const pt = curve.getPointAt(tStart);
    const tan = curve.getTangentAt(tStart);
    rig.x = pt.x;
    rig.z = pt.z;
    rig.laneZ = pt.z;
    rig.yaw = Math.atan2(tan.x, tan.z);
    rig.dir = 1;
    rig.baseSpeed = speed;
    rig.speed = speed;
    rig.aggressivePhase = phase;
    rig.curveRoute = { curve, t: tStart, len: curve.getLength(), dir: 1 };
    rig.group.position.set(rig.x, 0, rig.z);
    rig.group.rotation.y = rig.yaw;
    root.add(rig.group);
    vehicles.push(rig);
  };

  // West City Loop (Pokhara <-> Lalitpur)
  addCurvedRouteCar(westCurve, 0.14, 0x6366f1, 'Pokhara Cruiser', 7.2, 1.1, { style: 'girl', shirtHex: 0xfde047, hairHex: 0x3b2113, hairStyle: 'ponytail' });
  addCurvedRouteCar(westCurve, 0.48, 0xf97316, 'Lalitpur Taxi', 6.8, 2.7, { style: 'boy', shirtHex: 0xf8fafc, hairHex: 0x29180d, hairStyle: 'short' });
  addCurvedRouteCar(westCurve, 0.80, 0x10b981, 'Phewa Emerald Sedan', 7.1, 4.3, { style: 'boy', shirtHex: 0xf97316, hairHex: 0x1e293b, hairStyle: 'spiky' });
  addCurvedRouteTwoWheeler(westCurve, 0.31, 'motorbike', 0xdc2626, 0x0f172a, 0xf8fafc, 0x29180d, 'Lalitpur Touring Bike', 8.1, 1.6, 'boy');
  addCurvedRouteTwoWheeler(westCurve, 0.65, 'scooter', 0xec4899, 0x8b5cf6, 0xfef08a, 0x3b2113, 'Pokhara Rose Scooter', 5.8, 3.2, 'girl');

  // Inner Pokhara Hotel Street & Lalitpur Chowk Local Circuit
  addCurvedRouteCar(pokharaLalitpurCurve, 0.12, 0x0ea5e9, 'Lakeside Resort Car', 6.4, 0.8, { style: 'girl', shirtHex: 0x38bdf8, hairHex: 0x452818, hairStyle: 'bob' });
  addCurvedRouteCar(pokharaLalitpurCurve, 0.58, 0xeab308, 'Patan Heritage Cab', 6.5, 2.2, { style: 'boy', shirtHex: 0xef4444, hairHex: 0x311d11, hairStyle: 'short' });
  addCurvedRouteTwoWheeler(pokharaLalitpurCurve, 0.34, 'scooter', 0x14b8a6, 0x0284c7, 0xffffff, 0x3f2414, 'Lakeside Teal Scooter', 5.6, 1.9, 'girl');
  addCurvedRouteTwoWheeler(pokharaLalitpurCurve, 0.78, 'motorbike', 0xf97316, 0x1e293b, 0xfacc15, 0x29180d, 'Thamel Street Bike', 7.6, 4.1, 'boy');

  // East City Loop (Surya Nagar <-> Airport Bypass <-> Birat Metro)
  addCurvedRouteCar(eastCurve, 0.14, 0x0ea5e9, 'Birat Metro GT', 8.4, 0.6, { style: 'boy', shirtHex: 0x22c55e, hairHex: 0x1e293b, hairStyle: 'spiky' }, true);
  addCurvedRouteCar(eastCurve, 0.48, 0xf59e0b, 'Surya Nagar Sedan', 7.4, 3.5, { style: 'girl', shirtHex: 0xec4899, hairHex: 0x452818, hairStyle: 'bob' });
  addCurvedRouteCar(eastCurve, 0.80, 0x2563eb, 'Airport Express Coupe', 7.9, 2.1, { style: 'boy', shirtHex: 0xf8fafc, hairHex: 0x3b2113, hairStyle: 'short' });
  addCurvedRouteTwoWheeler(eastCurve, 0.31, 'motorbike', 0x0284c7, 0x334155, 0xfacc15, 0x452818, 'East Highway Bike', 8.3, 2.9, 'boy');
  addCurvedRouteTwoWheeler(eastCurve, 0.65, 'scooter', 0xfbbf24, 0xf43f5e, 0xffffff, 0x311d11, 'Surya Nagar Scooter', 5.9, 4.7, 'girl');

  // Birat Metro Inner City Circuit
  addCurvedRouteCar(biratCurve, 0.12, 0xe11d48, 'Birat Skyline GT', 7.5, 1.4, { style: 'girl', shirtHex: 0xfde047, hairHex: 0x29180d, hairStyle: 'ponytail' }, true);
  addCurvedRouteCar(biratCurve, 0.45, 0x10b981, 'Birat City Taxi', 6.6, 3.8, { style: 'boy', shirtHex: 0x38bdf8, hairHex: 0x1e293b, hairStyle: 'short' });
  addCurvedRouteCar(biratCurve, 0.78, 0x8b5cf6, 'Metro Executive Sedan', 6.9, 5.1, { style: 'girl', shirtHex: 0xf472b6, hairHex: 0x3f2414, hairStyle: 'bob' });
  addCurvedRouteTwoWheeler(biratCurve, 0.28, 'motorbike', 0xdc2626, 0x1e293b, 0xf8fafc, 0x311d11, 'Metro Racer Bike', 7.9, 0.9, 'boy');
  addCurvedRouteTwoWheeler(biratCurve, 0.62, 'scooter', 0x38bdf8, 0x6366f1, 0xfef08a, 0x452818, 'Birat Mall Scooter', 5.5, 2.5, 'girl');

  // South River Ring (Main Neighborhood <-> Surya Nagar)
  addCurvedRouteCar(southCurve, 0.22, 0x8b5cf6, 'Surya Valley Coupe', 7.1, 4.2, { style: 'boy', shirtHex: 0x38bdf8, hairHex: 0x311d11, hairStyle: 'short' });
  addCurvedRouteCar(southCurve, 0.56, 0x14b8a6, 'Surya Hospital Sedan', 6.9, 1.3, { style: 'girl', shirtHex: 0xf97316, hairHex: 0x29180d, hairStyle: 'bob' });
  addCurvedRouteTwoWheeler(southCurve, 0.78, 'motorbike', 0x16a34a, 0x1e293b, 0xf8fafc, 0x29180d, 'Mountain Touring Bike', 8.0, 1.8, 'boy');

  // North Pahadi Switchback Loop
  addCurvedRouteCar(northCurve, 0.28, 0xe11d48, 'Pahad Switchback SUV', 7.6, 1.9, { style: 'girl', shirtHex: 0x22c55e, hairHex: 0x3f2414, hairStyle: 'ponytail' });
  addCurvedRouteCar(northCurve, 0.74, 0xf97316, 'Himal Hill Cruiser', 7.2, 4.4, { style: 'boy', shirtHex: 0xfef08a, hairHex: 0x1e293b, hairStyle: 'spiky' });

  // Cute Pixar-Chibi Pedestrians strolling sidewalks + City Plazas!
  const addCityPedestrian = (
    id: number,
    style: 'girl' | 'boy',
    topHex: number,
    bottomHex: number,
    hairHex: number,
    shoeHex: number,
    hasBackpack: boolean,
    startX: number,
    startZ: number,
    minX: number,
    maxX: number,
    minZ: number,
    maxZ: number,
    dir: 1 | -1,
    speed: number,
    phaseOffset: number,
    axis: 'x' | 'z' = 'x'
  ) => {
    const ped = createStreetPedestrianRig(
      id,
      style,
      topHex,
      bottomHex,
      hairHex,
      shoeHex,
      hasBackpack,
      startZ,
      dir,
      speed,
      startX,
      phaseOffset,
      false
    );
    ped.patrolBounds = { minX, maxX, minZ, maxZ, axis, homeX: startX };
    if (axis === 'z') {
      ped.yaw = dir === 1 ? 0 : Math.PI;
      ped.root.rotation.y = ped.yaw;
    }
    return ped;
  };

  const pedestrians: StreetPedestrianRig[] = [
    createStreetPedestrianRig(1, 'girl', 0xfb7185, 0x38bdf8, 0x4a2a19, 0xef4444, true, 10.42, 1, 1.48, -24, 0),
    createStreetPedestrianRig(2, 'boy', 0x0ea5e9, 0x475569, 0x5c3721, 0xf97316, false, 10.82, -1, 1.42, 16, 1.7),
    createStreetPedestrianRig(3, 'girl', 0xc084fc, 0xfde047, 0x3b2113, 0xec4899, true, 17.0, 1, 1.55, -8, 3.1),
    createStreetPedestrianRig(4, 'boy', 0x22c55e, 0x1d4ed8, 0x452818, 0xef4444, false, 17.38, -1, 1.45, 25, 4.5),
    createStreetPedestrianRig(5, 'girl', 0xf59e0b, 0xec4899, 0x311d11, 0xf43f5e, true, 10.52, 1, 1.36, 4, 2.2),
    createStreetPedestrianRig(6, 'boy', 0xf97316, 0x2563eb, 0x29180d, 0xfbbf24, false, 10.55, 1, 1.38, -14, 0.8),
    createStreetPedestrianRig(7, 'girl', 0x14b8a6, 0xf472b6, 0x3f2414, 0xffffff, false, 10.65, -1, 1.38, -46, 2.7),
    createStreetPedestrianRig(8, 'boy', 0xf43f5e, 0x334155, 0x4a2a19, 0x38bdf8, true, 17.15, 1, 1.44, 56, 3.9),
    // Lalitpur Heritage Plaza & Market walkers (5)
    addCityPedestrian(9, 'girl', 0xf97316, 0x7c2d12, 0x311d11, 0xfde047, true, -134, 77.75, -142, -106, 77.6, 77.9, 1, 1.35, 0.5, 'x'),
    addCityPedestrian(10, 'boy', 0x0284c7, 0x1e293b, 0x452818, 0xf8fafc, false, -116, 41.6, -124, -108, 41.2, 42.0, -1, 1.4, 2.1, 'x'),
    addCityPedestrian(11, 'girl', 0xec4899, 0xfde047, 0x3b2113, 0xef4444, true, -120, 77.9, -140, -110, 77.7, 78.1, 1, 1.32, 1.4, 'x'),
    addCityPedestrian(12, 'boy', 0x16a34a, 0x334155, 0x29180d, 0xfbbf24, false, -112.4, 66.5, -112.9, -111.9, 63.0, 70.5, -1, 1.38, 3.7, 'z'),
    addCityPedestrian(13, 'girl', 0x8b5cf6, 0xf472b6, 0x4a2a19, 0xffffff, false, -155.0, 64.0, -155.5, -154.5, 58.0, 72.0, 1, 1.42, 4.9, 'z'),
    // Pokhara Lakeside Promenade & Hotel Strip walkers (5)
    addCityPedestrian(14, 'girl', 0xec4899, 0x0f766e, 0x3b2113, 0xffffff, true, -158, 18.1, -166, -146, 17.8, 18.4, 1, 1.42, 1.2, 'x'),
    addCityPedestrian(15, 'boy', 0x10b981, 0x334155, 0x29180d, 0xf97316, false, -152, 18.9, -165, -148, 18.6, 19.2, -1, 1.32, 3.4, 'x'),
    addCityPedestrian(16, 'girl', 0x38bdf8, 0x1e3a8a, 0x311d11, 0xfde047, true, -133.0, 28.0, -133.5, -132.5, 22.0, 36.0, 1, 1.36, 0.9, 'z'),
    addCityPedestrian(17, 'boy', 0xf59e0b, 0x1e293b, 0x452818, 0xef4444, false, -156, -12.1, -164, -142, -12.6, -11.6, 1, 1.4, 2.8, 'x'),
    addCityPedestrian(18, 'girl', 0xf43f5e, 0xfde047, 0x4a2a19, 0x38bdf8, true, -148, -17.0, -164, -142, -17.5, -16.5, -1, 1.38, 4.4, 'x'),
    // Surya Nagar City walkers (5)
    addCityPedestrian(19, 'girl', 0x6366f1, 0xf472b6, 0x4a2a19, 0xef4444, true, 88, 78.3, 80, 98, 78.0, 78.6, 1, 1.45, 2.6, 'x'),
    addCityPedestrian(20, 'boy', 0x0ea5e9, 0x0f172a, 0x311d11, 0xffffff, false, 96, 78.2, 82, 108, 77.9, 78.5, -1, 1.38, 1.1, 'x'),
    addCityPedestrian(21, 'girl', 0x14b8a6, 0xfbbf24, 0x3b2113, 0xf43f5e, true, 102, 78.1, 94, 114, 77.8, 78.4, 1, 1.34, 3.8, 'x'),
    addCityPedestrian(22, 'boy', 0xf97316, 0x1d4ed8, 0x29180d, 0xf8fafc, false, 114.0, 46.0, 113.5, 114.5, 42.0, 50.0, -1, 1.42, 0.7, 'z'),
    addCityPedestrian(23, 'girl', 0xc084fc, 0x334155, 0x452818, 0xfde047, false, 82, 48.6, 66, 98, 48.2, 49.0, 1, 1.36, 5.1, 'x'),
    // Birat Metro Downtown walkers (5)
    addCityPedestrian(24, 'boy', 0xeab308, 0x0f172a, 0x3f2414, 0x38bdf8, true, 286.4, 18.0, 286.0, 286.8, 12.0, 52.0, 1, 1.46, 1.9, 'z'),
    addCityPedestrian(25, 'girl', 0xfb7185, 0x38bdf8, 0x4a2a19, 0xffffff, true, 287.6, 44.0, 287.2, 288.0, 16.0, 48.0, -1, 1.39, 3.2, 'z'),
    addCityPedestrian(26, 'boy', 0x22c55e, 0x1e293b, 0x29180d, 0xf97316, false, 268.7, 0.0, 268.2, 269.2, -10.0, 9.0, 1, 1.41, 0.4, 'z'),
    addCityPedestrian(27, 'girl', 0x0ea5e9, 0xfde047, 0x3b2113, 0xef4444, true, 258, -18.8, 248, 266, -19.2, -18.4, 1, 1.37, 2.5, 'x'),
    addCityPedestrian(28, 'boy', 0xf43f5e, 0x475569, 0x311d11, 0xfacc15, false, 260, 51.4, 252, 270, 51.0, 51.8, -1, 1.44, 4.6, 'x'),
    // Jholunge Suspension Bridge scenic walkers crossing over Khola river
    addCityPedestrian(29, 'girl', 0xec4899, 0x0f766e, 0x3b2113, 0xfacc15, true, 37.5, 22.42, 34.0, 50.8, 22.24, 22.76, 1, 1.25, 0.6, 'x'),
    addCityPedestrian(30, 'boy', 0x0284c7, 0x334155, 0x29180d, 0xf8fafc, false, 47.0, 22.58, 34.0, 50.8, 22.24, 22.76, -1, 1.18, 2.9, 'x'),
  ];
  pedestrians.forEach((ped) => root.add(ped.root));

  // =========================================================================
  // 2C. DETAILED COMPOSITE 3D BIRDS (SKY SOARING FLOCKS & GROUND COURTYARD BIRDS)
  // =========================================================================
  const birds: BirdRig[] = [];
  const birdDisposables: { dispose: () => void }[] = [];
  const trackBird = <T extends { dispose: () => void }>(res: T): T => {
    birdDisposables.push(res);
    return res;
  };

  const birdBeakMat = trackBird(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45 }));
  const birdEyeWhiteMat = trackBird(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 }));
  const birdEyeBlackMat = trackBird(new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.12 }));
  const birdLegMat = trackBird(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7 }));

  const birdPalettes: Record<
    BirdSpecies,
    { body: number; belly: number; wing: number; tip: number; tail: number; scale: number; hasCrest: boolean }
  > = {
    dove: { body: 0xf8fafc, belly: 0xf1f5f9, wing: 0xe2e8f0, tip: 0x94a3b8, tail: 0xcbd5e1, scale: 1.05, hasCrest: false },
    swallow: { body: 0x1e3a8a, belly: 0xfef3c7, wing: 0x1d4ed8, tip: 0x0f172a, tail: 0x1e293b, scale: 0.85, hasCrest: false },
    bulbul: { body: 0x451a03, belly: 0xfef08a, wing: 0x78350f, tip: 0x292524, tail: 0xdc2626, scale: 0.94, hasCrest: true },
    eagle: { body: 0x713f12, belly: 0xd6d3d1, wing: 0x57300d, tip: 0x1c1917, tail: 0xfafaf9, scale: 1.85, hasCrest: false },
  };

  const birdSpeciesMats: Record<
    BirdSpecies,
    {
      bodyMat: THREE.MeshStandardMaterial;
      bellyMat: THREE.MeshStandardMaterial;
      wingMat: THREE.MeshStandardMaterial;
      tipMat: THREE.MeshStandardMaterial;
      tailMat: THREE.MeshStandardMaterial;
    }
  > = {
    dove: {
      bodyMat: trackBird(new THREE.MeshStandardMaterial({ color: birdPalettes.dove.body, roughness: 0.7 })),
      bellyMat: trackBird(new THREE.MeshStandardMaterial({ color: birdPalettes.dove.belly, roughness: 0.75 })),
      wingMat: trackBird(new THREE.MeshStandardMaterial({ color: birdPalettes.dove.wing, roughness: 0.65 })),
      tipMat: trackBird(new THREE.MeshStandardMaterial({ color: birdPalettes.dove.tip, roughness: 0.65 })),
      tailMat: trackBird(new THREE.MeshStandardMaterial({ color: birdPalettes.dove.tail, roughness: 0.68 })),
    },
    swallow: {
      bodyMat: trackBird(new THREE.MeshStandardMaterial({ color: birdPalettes.swallow.body, roughness: 0.55 })),
      bellyMat: trackBird(new THREE.MeshStandardMaterial({ color: birdPalettes.swallow.belly, roughness: 0.7 })),
      wingMat: trackBird(new THREE.MeshStandardMaterial({ color: birdPalettes.swallow.wing, roughness: 0.5 })),
      tipMat: trackBird(new THREE.MeshStandardMaterial({ color: birdPalettes.swallow.tip, roughness: 0.55 })),
      tailMat: trackBird(new THREE.MeshStandardMaterial({ color: birdPalettes.swallow.tail, roughness: 0.55 })),
    },
    bulbul: {
      bodyMat: trackBird(new THREE.MeshStandardMaterial({ color: birdPalettes.bulbul.body, roughness: 0.72 })),
      bellyMat: trackBird(new THREE.MeshStandardMaterial({ color: birdPalettes.bulbul.belly, roughness: 0.74 })),
      wingMat: trackBird(new THREE.MeshStandardMaterial({ color: birdPalettes.bulbul.wing, roughness: 0.68 })),
      tipMat: trackBird(new THREE.MeshStandardMaterial({ color: birdPalettes.bulbul.tip, roughness: 0.68 })),
      tailMat: trackBird(new THREE.MeshStandardMaterial({ color: birdPalettes.bulbul.tail, roughness: 0.66 })),
    },
    eagle: {
      bodyMat: trackBird(new THREE.MeshStandardMaterial({ color: birdPalettes.eagle.body, roughness: 0.76 })),
      bellyMat: trackBird(new THREE.MeshStandardMaterial({ color: birdPalettes.eagle.belly, roughness: 0.78 })),
      wingMat: trackBird(new THREE.MeshStandardMaterial({ color: birdPalettes.eagle.wing, roughness: 0.72 })),
      tipMat: trackBird(new THREE.MeshStandardMaterial({ color: birdPalettes.eagle.tip, roughness: 0.68 })),
      tailMat: trackBird(new THREE.MeshStandardMaterial({ color: birdPalettes.eagle.tail, roughness: 0.72 })),
    },
  };

  const bTorsoGeo = trackBird(new THREE.SphereGeometry(0.11, 12, 10));
  const bBellyGeo = trackBird(new THREE.SphereGeometry(0.095, 10, 8));
  const bHeadGeo = trackBird(new THREE.SphereGeometry(0.068, 12, 10));
  const bBeakGeo = trackBird(new THREE.ConeGeometry(0.022, 0.085, 7));
  const bEyeGeo = trackBird(new THREE.SphereGeometry(0.015, 7, 7));
  const bEyeGlintGeo = trackBird(new THREE.SphereGeometry(0.0055, 5, 5));
  const bCrestGeo = trackBird(new THREE.ConeGeometry(0.022, 0.075, 6));
  const bTailFeatherGeo = trackBird(new THREE.BoxGeometry(0.055, 0.014, 0.19));
  const bInnerWingGeo = trackBird(new THREE.BoxGeometry(0.22, 0.02, 0.14));
  const bOuterWingGeo = trackBird(new THREE.BoxGeometry(0.24, 0.015, 0.11));
  const bTipFeatherGeo = trackBird(new THREE.BoxGeometry(0.11, 0.012, 0.042));
  const bLegGeo = trackBird(new THREE.CylinderGeometry(0.009, 0.008, 0.09, 6));
  const bFootGeo = trackBird(new THREE.BoxGeometry(0.032, 0.008, 0.045));

  const createBirdRig = (
    species: BirdSpecies,
    mode: 'sky' | 'ground',
    centerX: number,
    centerZ: number,
    baseY: number,
    radiusX: number,
    radiusZ: number,
    speed: number,
    phase: number
  ): BirdRig => {
    const pal = birdPalettes[species];
    const m = birdSpeciesMats[species];
    const bRoot = new THREE.Group();
    bRoot.rotation.order = 'YXZ';
    const skyVisScale = mode === 'sky' ? (species === 'eagle' ? 1.32 : 1.52) : 1.0;
    bRoot.scale.setScalar(pal.scale * skyVisScale);

    const bodyGroup = new THREE.Group();
    bRoot.add(bodyGroup);

    // Sculpted Feathered Torso + Chest Breast
    const torso = new THREE.Mesh(bTorsoGeo, m.bodyMat);
    torso.scale.set(0.88, 0.85, 1.55);
    bodyGroup.add(torso);

    const belly = new THREE.Mesh(bBellyGeo, m.bellyMat);
    belly.scale.set(0.86, 0.72, 1.38);
    belly.position.set(0, -0.028, 0.02);
    bodyGroup.add(belly);

    // Head + Crown Crest + Eyes + Pointed Beak (forward = +Z)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.078, 0.145);
    const headMesh = new THREE.Mesh(bHeadGeo, m.bodyMat);
    headGroup.add(headMesh);

    if (pal.hasCrest) {
      const crest = new THREE.Mesh(bCrestGeo, m.tipMat);
      crest.position.set(0, 0.072, -0.01);
      crest.rotation.x = -0.35;
      headGroup.add(crest);
    }

    [-1, 1].forEach((side) => {
      const eye = new THREE.Mesh(bEyeGeo, birdEyeBlackMat);
      eye.position.set(side * 0.048, 0.012, 0.036);
      headGroup.add(eye);
      const glint = new THREE.Mesh(bEyeGlintGeo, birdEyeWhiteMat);
      glint.position.set(side * 0.056, 0.018, 0.042);
      headGroup.add(glint);
    });

    const beak = new THREE.Mesh(bBeakGeo, birdBeakMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, -0.008, 0.088);
    headGroup.add(beak);
    bodyGroup.add(headGroup);

    // Fanned 3-Feather Tail Pivot
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.015, -0.155);
    [-0.24, 0, 0.24].forEach((ang, ti) => {
      const tf = new THREE.Mesh(bTailFeatherGeo, ti === 1 ? m.tailMat : m.tipMat);
      tf.position.set(Math.sin(ang) * 0.05, 0, -0.085);
      tf.rotation.y = ang;
      tailPivot.add(tf);
    });
    bodyGroup.add(tailPivot);

    // Articulated 2-Segment Wings (inner covert + outer primary + fanned primary wingtips)
    const buildWing = (side: -1 | 1) => {
      const inner = new THREE.Group();
      inner.rotation.order = 'YXZ';
      inner.position.set(side * 0.082, 0.038, 0.035);
      const iMesh = new THREE.Mesh(bInnerWingGeo, m.wingMat);
      iMesh.position.set(side * 0.11, 0, -0.015);
      inner.add(iMesh);

      const outer = new THREE.Group();
      outer.rotation.order = 'YXZ';
      outer.position.set(side * 0.215, 0, -0.01);
      const oMesh = new THREE.Mesh(bOuterWingGeo, m.tipMat);
      oMesh.position.set(side * 0.115, 0, -0.02);
      outer.add(oMesh);

      // 2 fanned outer primary feathers at wingtip
      [-0.14, 0.06].forEach((fAng, fi) => {
        const pf = new THREE.Mesh(bTipFeatherGeo, m.tipMat);
        pf.position.set(side * 0.245, 0, -0.028 - fi * 0.03);
        pf.rotation.y = side * fAng;
        outer.add(pf);
      });

      inner.add(outer);
      bodyGroup.add(inner);
      return { inner, outer };
    };

    const leftW = buildWing(-1);
    const rightW = buildWing(1);

    // Slender Legs & Claws
    const legsGroup = new THREE.Group();
    legsGroup.position.set(0, -0.082, -0.01);
    [-0.036, 0.036].forEach((lx) => {
      const leg = new THREE.Mesh(bLegGeo, birdLegMat);
      leg.position.set(lx, -0.03, 0);
      legsGroup.add(leg);
      const foot = new THREE.Mesh(bFootGeo, birdLegMat);
      foot.position.set(lx, -0.072, 0.014);
      legsGroup.add(foot);
    });
    bodyGroup.add(legsGroup);

    bRoot.position.set(centerX, baseY, centerZ);
    root.add(bRoot);

    const rig: BirdRig = {
      root: bRoot,
      bodyGroup,
      headGroup,
      tailPivot,
      leftInnerWing: leftW.inner,
      leftOuterWing: leftW.outer,
      rightInnerWing: rightW.inner,
      rightOuterWing: rightW.outer,
      legsGroup,
      mode,
      species,
      centerX,
      centerZ,
      baseY,
      radiusX,
      radiusZ,
      speed,
      phase,
      flapRate: species === 'eagle' ? 6.2 : species === 'swallow' ? 12.5 : 9.4,
      flapSeed: phase * 3.1,
      groundHomeX: centerX,
      groundHomeZ: centerZ,
      fleeTimer: 0,
      fleeAngle: phase,
      flightDuration: 3.2,
      flightCooldown: 4.5 + (birds.length % 5) * 2.6,
      wingFold: mode === 'ground' ? 1 : 0,
      sitBlend: mode === 'ground' ? 1 : 0,
      walkPhase: phase,
    };
    if (mode === 'ground') {
      bodyGroup.position.y = -0.052;
      bodyGroup.rotation.x = 0.05;
      legsGroup.position.y = -0.038;
      legsGroup.rotation.x = 0.48;
      applyBirdWingPose(rig, 1, 0, 0, 0);
    }
    return rig;
  };

  const skyBirdSpecs: [BirdSpecies, number, number, number, number, number, number, number][] = [
    // Main Valley & Neighborhood Sky Flock
    ['dove', 0, 5, 9.2, 18, 10, 0.36, 0.2],
    ['dove', 2, 6, 9.8, 17, 9.5, 0.36, 0.52],
    ['dove', -2, 8, 10.4, 16, 9.0, 0.36, 0.85],
    ['swallow', -12, 11, 8.2, 15, 8.5, 0.54, 1.4],
    ['swallow', -10, 12, 8.7, 14, 8.0, 0.54, 1.75],
    ['swallow', 28, 19, 9.4, 15, 9.5, 0.52, 2.5],
    ['bulbul', 42, 10, 8.6, 13, 8.5, 0.44, 3.3],
    ['eagle', -18, -12, 18.5, 42, 20, 0.21, 0.9],
    ['eagle', 44, -8, 20.5, 46, 22, 0.19, 3.8],
    ['dove', 110, 20, 12.8, 24, 12, 0.34, 4.9],
    ['swallow', 72, 24, 9.8, 20, 11, 0.48, 5.6],
    // Lalitpur Heritage City Sky Flock
    ['dove', -124, 64, 11.4, 20, 14, 0.35, 0.7],
    ['dove', -120, 68, 12.0, 18, 13, 0.35, 1.15],
    ['swallow', -132, 72, 9.6, 16, 12, 0.5, 2.4],
    // Pokhara Lakeside & Phewa Sky Flock
    ['swallow', -161, 32, 8.8, 18, 13, 0.52, 0.4],
    ['swallow', -158, 30, 9.4, 17, 12, 0.52, 0.9],
    ['dove', -158, -6, 11.2, 22, 14, 0.36, 2.9],
    ['eagle', -164, 16, 20.0, 36, 24, 0.2, 4.1],
    // Surya Nagar City Sky Flock
    ['dove', 92, 66, 11.6, 20, 14, 0.35, 1.6],
    ['dove', 96, 68, 12.2, 18, 13, 0.35, 2.1],
    ['swallow', 84, 72, 9.8, 16, 12, 0.5, 3.5],
    ['eagle', 96, 62, 21.5, 34, 22, 0.21, 5.2],
    // Birat Metro Downtown Sky Flock
    ['swallow', 274, 28, 11.8, 22, 18, 0.5, 0.8],
    ['swallow', 270, 32, 12.4, 20, 16, 0.5, 1.3],
    ['dove', 266, 18, 13.0, 24, 20, 0.34, 3.7],
    ['eagle', 278, 30, 23.5, 38, 26, 0.19, 2.6],
  ];
  skyBirdSpecs.forEach(([sp, cx, cz, by, rx, rz, spd, ph]) => {
    birds.push(createBirdRig(sp, 'sky', cx, cz, by, rx, rz, spd, ph));
  });

  const groundBirdSpecs: [BirdSpecies, number, number, number][] = [
    // Main Neighborhood Courtyard & Road Edge Birds
    ['dove', 1.8, 7.6, 0.3],
    ['dove', -4.2, 7.9, 1.8],
    ['bulbul', -15.4, 9.6, 3.1],
    ['bulbul', 27.6, 20.6, 4.4],
    ['dove', 55.2, 6.4, 5.2],
    ['swallow', 4.6, 8.2, 2.3],
    ['bulbul', -10.2, 6.8, 0.9],
    ['dove', 9.6, 2.2, 4.1],
    // Lalitpur Heritage Plaza Birds
    ['dove', -136.0, 63.0, 0.6],
    ['bulbul', -114.0, 52.0, 2.4],
    ['dove', -112.0, 70.5, 4.3],
    // Pokhara Lakeside Promenade Birds
    ['dove', -154.0, 19.2, 1.1],
    ['bulbul', -143.5, 31.5, 3.0],
    ['swallow', -164.0, -14.0, 4.9],
    // Surya Nagar Plaza Birds
    ['dove', 76.0, 64.0, 0.8],
    ['bulbul', 108.0, 64.0, 2.7],
    ['dove', 86.0, 51.8, 4.6],
    // Birat Metro Plaza Birds
    ['dove', 256.0, 26.0, 1.5],
    ['bulbul', 283.5, 16.0, 3.6],
    ['dove', 264.0, -8.0, 5.4],
  ];
  groundBirdSpecs.forEach(([sp, gx, gz, ph]) => {
    birds.push(
      createBirdRig(sp, 'ground', gx, gz, getNepalSurfaceFloorY(gx, gz) + 0.14, 1.2, 0.9, 0.85, ph)
    );
  });

  // =========================================================================
  // 2D. NEPAL POLICE OFFICE (EAST BANK) & DETAILED POLICE PATROL CRUISER
  // =========================================================================
  const policeStation = buildNepalPoliceStation(root, obstacles);

  const policeHomeX = 76.5;
  const policeHomeZ = 7.9;
  const policeHomeYaw = 0;
  const detailedPolice = createDetailedPoliceCar();
  const policeCarRig = detailedPolice.carRig;
  const policeGroup = detailedPolice.group;

  policeGroup.position.set(policeHomeX, getNepalSurfaceFloorY(policeHomeX, policeHomeZ), policeHomeZ);
  policeGroup.rotation.y = policeHomeYaw;
  root.add(policeGroup);

  const police: PoliceChaseRig = {
    group: policeGroup,
    carRig: policeCarRig,
    redBeaconMat: detailedPolice.redBeaconMat,
    blueBeaconMat: detailedPolice.blueBeaconMat,
    grilleRedMat: detailedPolice.grilleRedMat,
    grilleBlueMat: detailedPolice.grilleBlueMat,
    redHalo: detailedPolice.redHalo,
    blueHalo: detailedPolice.blueHalo,
    driverHead: detailedPolice.driverHead,
    x: policeHomeX,
    z: policeHomeZ,
    yaw: policeHomeYaw,
    speed: 0,
    homeX: policeHomeX,
    homeZ: policeHomeZ,
    homeYaw: policeHomeYaw,
    wantedTimer: 0,
    caughtCooldown: 0,
    targetX: policeHomeX,
    targetZ: policeHomeZ,
  };

  // Pre-allocated Crash Sparks, Flames & Smoke FX Pool + Explosion Fireball/Shockwave Pool (zero runtime allocations!)
  const vehicleFireDisposables: Array<{ dispose: () => void }> = [];
  const trackVfx = <T extends { dispose: () => void }>(res: T): T => {
    vehicleFireDisposables.push(res);
    return res;
  };
  const flameOuterGeo = trackVfx(new THREE.ConeGeometry(0.32, 0.88, 9));
  flameOuterGeo.translate(0, 0.4, 0);
  const flameInnerGeo = trackVfx(new THREE.ConeGeometry(0.19, 0.62, 8));
  flameInnerGeo.translate(0, 0.28, 0);
  const fireGlowGeo = trackVfx(new THREE.SphereGeometry(0.85, 10, 10));
  const flameOuterMat = trackVfx(
    new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const flameInnerMat = trackVfx(
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const fireGlowMat = trackVfx(
    new THREE.MeshBasicMaterial({
      color: 0xfb923c,
      transparent: true,
      opacity: 0.38,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const sootCarGeo = trackVfx(new THREE.BoxGeometry(1.82, 0.72, 3.6));
  const sootBikeGeo = trackVfx(new THREE.BoxGeometry(0.65, 0.68, 1.75));

  for (let vi = 0; vi < vehicles.length; vi++) {
    const v = vehicles[vi];
    const fGrp = new THREE.Group();
    const isCar = v.kind === 'car';
    fGrp.position.set(0, isCar ? 0.74 : 0.62, isCar ? 1.12 : 0.14);
    fGrp.visible = false;

    const f1 = new THREE.Mesh(flameOuterGeo, flameOuterMat);
    const f2 = new THREE.Mesh(flameOuterGeo, flameOuterMat);
    f2.position.set(-0.22, 0.02, -0.14);
    f2.scale.setScalar(0.82);
    f2.rotation.z = 0.16;
    const f3 = new THREE.Mesh(flameOuterGeo, flameOuterMat);
    f3.position.set(0.22, 0.02, 0.1);
    f3.scale.setScalar(0.78);
    f3.rotation.z = -0.16;
    const core = new THREE.Mesh(flameInnerGeo, flameInnerMat);
    const glow = new THREE.Mesh(fireGlowGeo, fireGlowMat);
    glow.position.y = 0.34;

    fGrp.add(f1, f2, f3, core, glow);
    v.group.add(fGrp);
    v.fireGroup = fGrp;

    const sMat = trackVfx(
      new THREE.MeshStandardMaterial({
        color: 0x111827,
        roughness: 0.96,
        metalness: 0.05,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    const sMesh = new THREE.Mesh(isCar ? sootCarGeo : sootBikeGeo, sMat);
    sMesh.position.set(0, isCar ? 0.56 : 0.54, 0);
    sMesh.visible = false;
    v.group.add(sMesh);
    v.sootMesh = sMesh;
    v.sootMat = sMat;
  }

  const fxPool: CrashFxParticle[] = [];
  const fxSphereGeo = trackVfx(new THREE.SphereGeometry(0.16, 6, 6));
  const sparkMat = trackVfx(new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
  const fireParticleMat = trackVfx(
    new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const smokeMat = trackVfx(
    new THREE.MeshBasicMaterial({
      color: 0x334155,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
    })
  );
  for (let i = 0; i < 84; i++) {
    const kind: CrashFxParticle['kind'] = i % 3 === 0 ? 'spark' : i % 3 === 1 ? 'fire' : 'smoke';
    const mesh = new THREE.Mesh(
      fxSphereGeo,
      kind === 'spark' ? sparkMat : kind === 'fire' ? fireParticleMat : smokeMat
    );
    mesh.visible = false;
    root.add(mesh);
    fxPool.push({
      mesh,
      kind,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
      maxLife: 0.5,
    });
  }

  let fxCursor = 0;
  const allocFxParticle = (wantKind: CrashFxParticle['kind']) => {
    for (let s = 0; s < fxPool.length; s++) {
      const idx = (fxCursor + s) % fxPool.length;
      if (fxPool[idx].kind === wantKind && fxPool[idx].life <= 0) {
        fxCursor = idx + 1;
        return fxPool[idx];
      }
    }
    const offset = wantKind === 'spark' ? 0 : wantKind === 'fire' ? 1 : 2;
    const idx = ((Math.floor(fxCursor / 3) * 3 + offset) % fxPool.length);
    fxCursor = idx + 1;
    return fxPool[idx];
  };

  const spawnCrashFx = (x: number, y: number, z: number, kind: 'crash' | 'bump' | 'blast') => {
    const count = kind === 'blast' ? 32 : kind === 'crash' ? 14 : 6;
    for (let k = 0; k < count; k++) {
      const pKind: CrashFxParticle['kind'] =
        kind === 'blast'
          ? k % 3 === 0
            ? 'spark'
            : k % 3 === 1
              ? 'fire'
              : 'smoke'
          : k % 2 === 0
            ? 'spark'
            : 'smoke';
      const p = allocFxParticle(pKind);
      const ang = (k / count) * Math.PI * 2 + (fxCursor % 7) * 0.23;
      const spd =
        kind === 'blast'
          ? pKind === 'spark'
            ? 8.5 + (k % 4) * 1.4
            : pKind === 'fire'
              ? 4.8 + (k % 3) * 1.1
              : 2.6 + (k % 3) * 0.8
          : pKind === 'spark'
            ? kind === 'crash'
              ? 3.8
              : 2.1
            : 1.1;
      p.mesh.position.set(x + Math.cos(ang) * 0.18, y, z + Math.sin(ang) * 0.18);
      p.mesh.scale.setScalar(
        kind === 'blast'
          ? pKind === 'spark'
            ? 1.1
            : pKind === 'fire'
              ? 2.2
              : 2.6
          : pKind === 'spark'
            ? 0.65
            : 1.15
      );
      p.mesh.visible = true;
      p.vx = Math.cos(ang) * spd;
      p.vy =
        kind === 'blast'
          ? pKind === 'spark'
            ? 5.2 + (k % 4) * 1.3
            : 3.4 + (k % 3) * 1.1
          : pKind === 'spark'
            ? 2.4 + (k % 3) * 0.9
            : 1.6 + (k % 2) * 0.6;
      p.vz = Math.sin(ang) * spd;
      p.maxLife =
        kind === 'blast'
          ? pKind === 'spark'
            ? 0.85
            : pKind === 'fire'
              ? 0.72
              : 1.55
          : pKind === 'spark'
            ? 0.42
            : 0.88;
      p.life = p.maxLife;
    }
  };

  const spawnSmokePuff = (x: number, y: number, z: number, heavy = false) => {
    const p = allocFxParticle('smoke');
    p.mesh.position.set(x + (Math.random() - 0.5) * 0.25, y, z + (Math.random() - 0.5) * 0.25);
    p.mesh.scale.setScalar(heavy ? 1.55 : 0.95);
    p.mesh.visible = true;
    p.vx = (Math.random() - 0.5) * 0.6;
    p.vy = heavy ? 2.4 : 1.7;
    p.vz = (Math.random() - 0.5) * 0.6;
    p.maxLife = heavy ? 1.2 : 0.9;
    p.life = p.maxLife;
    if (heavy) {
      const f = allocFxParticle('fire');
      f.mesh.position.set(x + (Math.random() - 0.5) * 0.2, y - 0.06, z + (Math.random() - 0.5) * 0.2);
      f.mesh.scale.setScalar(0.95);
      f.mesh.visible = true;
      f.vx = (Math.random() - 0.5) * 0.9;
      f.vy = 2.0;
      f.vz = (Math.random() - 0.5) * 0.9;
      f.maxLife = 0.42;
      f.life = f.maxLife;
    }
  };

  const blastPool: BlastShockwaveFx[] = [];
  const blastSphereGeo = trackVfx(new THREE.SphereGeometry(1.0, 16, 14));
  const blastRingGeo = trackVfx(new THREE.TorusGeometry(1.0, 0.1, 8, 28));
  blastRingGeo.rotateX(Math.PI / 2);
  for (let bi = 0; bi < 3; bi++) {
    const bGrp = new THREE.Group();
    bGrp.visible = false;
    const fireballMat = trackVfx(
      new THREE.MeshBasicMaterial({
        color: 0xf97316,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const fireballMesh = new THREE.Mesh(blastSphereGeo, fireballMat);
    const ringMat = trackVfx(
      new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const ringMesh = new THREE.Mesh(blastRingGeo, ringMat);
    ringMesh.position.y = -0.35;
    const haloMat = trackVfx(
      new THREE.MeshBasicMaterial({
        color: 0xfef3c7,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const haloMesh = new THREE.Mesh(blastSphereGeo, haloMat);
    bGrp.add(fireballMesh, ringMesh, haloMesh);
    root.add(bGrp);
    blastPool.push({
      group: bGrp,
      fireballMesh,
      fireballMat,
      ringMesh,
      ringMat,
      haloMesh,
      haloMat,
      life: 0,
      maxLife: 0.85,
    });
  }
  let blastCursor = 0;
  const spawnBlastShockwave = (x: number, y: number, z: number) => {
    const b = blastPool[blastCursor % blastPool.length];
    blastCursor += 1;
    b.group.position.set(x, y, z);
    b.group.visible = true;
    b.fireballMesh.scale.setScalar(0.5);
    b.ringMesh.scale.setScalar(0.4);
    b.haloMesh.scale.setScalar(0.9);
    b.fireballMat.opacity = 0.95;
    b.ringMat.opacity = 0.88;
    b.haloMat.opacity = 0.72;
    b.maxLife = 0.82;
    b.life = b.maxLife;
  };

  return {
    vehicles,
    pedestrians,
    butterflies,
    birds,
    police,
    policeStation,
    streetLampGlows,
    streetLampPools,
    streetLampRoots,
    streetLampLights,
    fxPool,
    blastPool,
    spawnCrashFx,
    spawnSmokePuff,
    spawnBlastShockwave,
    dispose: () => {
      Object.values(butterflyTextures).forEach((t) => t.dispose());
      birdDisposables.forEach((d) => d.dispose());
      vehicleFireDisposables.forEach((d) => d.dispose());
      grassBladeGeo.dispose();
      grassBladeMat.dispose();
      gardenFlowerGeo.dispose();
      gardenFlowerMat.dispose();
      policeStation.dispose();
      detailedPolice.dispose();
      lampPoolTex.dispose();
      dashGeo.dispose();
      zebraGeo.dispose();
      stripeMat.dispose();
      poleGeo.dispose();
      armGeo.dispose();
      bulbGeo.dispose();
      poolGeo.dispose();
      poleMat.dispose();
      farSidewalkMat.dispose();
      streetLampGlows.forEach((m) => m.dispose());
      streetLampPools.forEach((p) => {
        p.poolMat.dispose();
      });
    },
  };
}

export function triggerPoliceChase(rig: OutdoorWorldRig, targetX: number, targetZ: number) {
  if (rig.police.caughtCooldown > 0.5) return;
  rig.police.wantedTimer = 30.0;
  rig.police.targetX = targetX;
  rig.police.targetZ = targetZ;
}

export function damageVehicleFromImpact(
  rig: OutdoorWorldRig,
  v: StreetVehicleRig,
  impactSpeed: number,
  hitX?: number,
  hitZ?: number,
  onStageChange?: (stage: 'smoke' | 'fire', v: StreetVehicleRig) => void
) {
  if (v.explodedTimer > 0 || v.fireImpactCooldown > 0) return;
  const spd = Math.abs(impactSpeed);
  if (spd < 1.8) return;

  const prevHeat = v.fireHeat;
  // Require repeated heavy hits before smoking, catching fire, or exploding
  let gain = 0.07;
  if (spd >= 13.0) gain = 0.21;
  else if (spd >= 8.5) gain = 0.16;
  else if (spd >= 4.5) gain = 0.11;
  else gain = 0.07;

  v.fireHeat = Math.min(0.96, v.fireHeat + gain);
  v.fireImpactCooldown = 0.75;

  const fxX = hitX ?? v.x;
  const fxZ = hitZ ?? v.z;
  rig.spawnSmokePuff(fxX, getNepalSurfaceFloorY(fxX, fxZ) + 0.72, fxZ, v.fireHeat >= 0.68);

  if (prevHeat < 0.68 && v.fireHeat >= 0.68) {
    onStageChange?.('fire', v);
  } else if (prevHeat < 0.3 && v.fireHeat >= 0.3) {
    onStageChange?.('smoke', v);
  }
}

export interface OutdoorUpdateContext {
  umeshCar?: { active: boolean; x: number; z: number };
  playerPos?: { x: number; y?: number; z: number };
  playerSpeed?: number;
  isDriving?: boolean;
  onAccident?: (severity: 'major' | 'minor', x: number, z: number) => void;
  onPedestrianFall?: (byVehicle: boolean, byPlayer: boolean, x: number, z: number) => void;
  onPoliceCatchPlayer?: (x: number, z: number) => void;
  onPlayerHitByVehicle?: (
    knockX: number,
    knockZ: number,
    vehicleKind: 'car' | 'motorbike' | 'scooter'
  ) => void;
  onVehicleFireCue?: (stage: 'smoke' | 'fire' | 'critical', v: StreetVehicleRig) => void;
  onVehicleBlast?: (
    v: StreetVehicleRig,
    bx: number,
    bz: number,
    wasDrivenByPlayer: boolean,
    playerDist: number,
    knockX: number,
    knockZ: number
  ) => void;
  onVehicleRecovered?: (v: StreetVehicleRig) => void;
  onFireCrackleNearby?: (intensity: number) => void;
  onBirdChirp?: (species: BirdSpecies, playerDist: number) => void;
  viewFilter?: {
    frustum: THREE.Frustum;
    camX: number;
    camZ: number;
    maxViewDist: number;
    enclosedIndoor: boolean;
    isMobile?: boolean;
    lowQuality?: boolean;
  };
}

const _curvePtTmp = new THREE.Vector3();
const _curveTanTmp = new THREE.Vector3();
const _cullSphereTmp = new THREE.Sphere();
const _cullCenterTmp = new THREE.Vector3();

export function updateOutdoorWorld(
  rig: OutdoorWorldRig,
  elapsed: number,
  delta: number,
  isNightOrDusk: boolean,
  context?: OutdoorUpdateContext
) {
  const streetBound = 186;
  const loopLen = streetBound * 2;
  const pedBound = 165;
  const umeshCar = context?.umeshCar;
  const vf = context?.viewFilter;
  const isMobile = Boolean(vf?.isMobile);
  const lowQuality = Boolean(vf?.lowQuality);
  const maxVehDist = vf
    ? lowQuality
      ? Math.min(vf.maxViewDist, 105)
      : isMobile
        ? Math.min(vf.maxViewDist, 145)
        : vf.maxViewDist
    : 420;
  const maxPedDist = vf
    ? lowQuality
      ? Math.min(54, vf.maxViewDist * 0.55)
      : isMobile
        ? Math.min(78, vf.maxViewDist * 0.65)
        : Math.min(145, vf.maxViewDist * 0.78)
    : 260;
  const maxLampDist = vf ? (lowQuality ? 75 : isMobile ? 105 : 148) : 420;
  const maxLampPoolDist = lowQuality ? 38 : isMobile ? 52 : 76;
  const maxButterflyDist = lowQuality ? 16 : isMobile ? 22 : 36;
  const farVehDetailDistSq = (lowQuality ? 32 : isMobile ? 46 : 68) ** 2;
  const isNearVehDetail = (x: number, z: number): boolean => {
    if (!vf) return true;
    const dx = x - vf.camX;
    const dz = z - vf.camZ;
    return dx * dx + dz * dz <= farVehDetailDistSq;
  };
  const isPosInView = (x: number, y: number, z: number, radius: number, maxDist: number): boolean => {
    if (!vf) return true;
    if (vf.enclosedIndoor) return false;
    const dx = x - vf.camX;
    const dz = z - vf.camZ;
    const dSq = dx * dx + dz * dz;
    if (dSq > maxDist * maxDist) return false;
    const nearR = radius + 22;
    if (dSq < nearR * nearR) return true;
    return vf.frustum.intersectsSphere(_cullSphereTmp.set(_cullCenterTmp.set(x, y, z), radius));
  };

  // 1. Animate Cars, Motorbikes & Scooters with realistic same-lane & curved-circuit traffic + player collisions
  for (let i = 0; i < rig.vehicles.length; i++) {
    const v = rig.vehicles[i];
    if (v.crashCooldown > 0) v.crashCooldown = Math.max(0, v.crashCooldown - delta);
    if (v.fireImpactCooldown > 0) v.fireImpactCooldown = Math.max(0, v.fireImpactCooldown - delta);

    // 1a. Post-Explosion Wreck & Real-Life Auto-Recovery ("pachi aafai thick hune")
    if (v.explodedTimer > 0) {
      v.explodedTimer = Math.max(0, v.explodedTimer - delta);
      v.speed = THREE.MathUtils.damp(v.speed, 0, 8, delta);
      v.x = THREE.MathUtils.clamp(v.x + v.vx * delta, -350, 390);
      v.z = THREE.MathUtils.clamp(v.z + v.vz * delta, -200, 190);
      v.vx *= Math.exp(-5.0 * delta);
      v.vz *= Math.exp(-5.0 * delta);
      v.crashRoll = THREE.MathUtils.damp(v.crashRoll, 0, 2.2, delta);
      v.crashPitch = THREE.MathUtils.damp(v.crashPitch, 0, 2.2, delta);
      v.headlightMat.emissiveIntensity = 0;
      const vehVis = v.hijacked || isPosInView(v.x, 1.0, v.z, 3.6, maxVehDist);
      v.group.visible = vehVis;
      if (vehVis) {
        v.group.position.set(v.x, getNepalSurfaceFloorY(v.x, v.z), v.z);
        v.group.rotation.set(v.crashPitch, v.yaw, v.crashRoll);

        if (v.sootMesh && v.sootMat) {
          v.sootMesh.visible = true;
          v.sootMat.opacity = v.explodedTimer < 3.0 ? (v.explodedTimer / 3.0) * 0.82 : 0.82;
        }

        if (v.fireGroup) {
          if (v.explodedTimer > 8.0) {
            v.fireGroup.visible = true;
            const tailFade = (v.explodedTimer - 8.0) / 3.5;
            const flick = 0.85 + Math.sin(elapsed * 26 + i) * 0.18;
            v.fireGroup.scale.set(0.75 * tailFade * flick, 0.9 * tailFade * flick, 0.75 * tailFade * flick);
          } else {
            v.fireGroup.visible = false;
          }
        }
      }

      if (v.explodedTimer > 3.5) {
        v.fxSpawnAcc += delta;
        if (v.fxSpawnAcc >= 0.22) {
          v.fxSpawnAcc = 0;
          const fy = getNepalSurfaceFloorY(v.x, v.z) + (v.kind === 'car' ? 0.85 : 0.65);
          rig.spawnSmokePuff(v.x, fy, v.z, v.explodedTimer > 7.5);
        }
      }

      if (v.explodedTimer <= 0) {
        v.fireHeat = 0;
        v.crashTimer = 0;
        v.crashCooldown = 2.8;
        v.crashRoll = 0;
        v.crashPitch = 0;
        if (v.sootMesh && v.sootMat) {
          v.sootMat.opacity = 0;
          v.sootMesh.visible = false;
        }
        if (v.fireGroup) v.fireGroup.visible = false;
        for (let oi = 0; oi < v.npcOccupantRoots.length; oi++) {
          if (!v.parkedByPlayer) v.npcOccupantRoots[oi].visible = true;
        }
        context?.onVehicleRecovered?.(v);
      }
      continue;
    }

    if (v.sootMesh) v.sootMesh.visible = false;

    // 1b. Gradual Engine Smoke -> Roaring Fire -> Blast! ("dherai thokepachi matra aago ra blast hune")
    if (v.fireHeat >= 0.68) {
      const prevHeat = v.fireHeat;
      v.fireHeat = Math.min(1.0, v.fireHeat + delta * (0.032 + v.fireHeat * 0.025));
      const fireNorm = THREE.MathUtils.clamp((v.fireHeat - 0.65) / 0.35, 0.1, 1.0);
      if (v.fireGroup) {
        v.fireGroup.visible = true;
        const fScale = 0.44 + fireNorm * 1.24;
        const flickX = 1 + Math.sin(elapsed * 29 + i * 2.1) * 0.16;
        const flickY = 1 + Math.cos(elapsed * 33 + i * 1.7) * 0.24;
        v.fireGroup.scale.set(fScale * flickX, fScale * flickY, fScale * flickX);
        v.fireGroup.rotation.y = Math.sin(elapsed * 14 + i) * 0.22;
      }
      v.fxSpawnAcc += delta;
      const puffRate = v.fireHeat > 0.85 ? 0.11 : 0.18;
      if (v.fxSpawnAcc >= puffRate) {
        v.fxSpawnAcc = 0;
        const fy = getNepalSurfaceFloorY(v.x, v.z) + (v.kind === 'car' ? 0.85 : 0.65);
        rig.spawnSmokePuff(v.x, fy, v.z, true);
      }
      if (prevHeat < 0.86 && v.fireHeat >= 0.86) {
        context?.onVehicleFireCue?.('critical', v);
      }
      if (context?.playerPos) {
        const dPlayer = Math.hypot(v.x - context.playerPos.x, v.z - context.playerPos.z);
        if (dPlayer < 16) {
          context.onFireCrackleNearby?.((1 - dPlayer / 16) * fireNorm);
        }
      }

      if (v.fireHeat >= 1.0) {
        const wasDrivenByPlayer = v.hijacked;
        v.fireHeat = 0;
        v.hijacked = false;
        v.explodedTimer = 11.5;
        v.speed = 0;
        v.vx = 0;
        v.vz = 0;
        v.crashPitch = -0.24;
        v.crashRoll = (i % 2 === 0 ? 1 : -1) * 0.22;
        if (v.sootMesh && v.sootMat) {
          v.sootMesh.visible = true;
          v.sootMat.opacity = 0.85;
        }
        const bx = v.x;
        const bz = v.z;
        const by = getNepalSurfaceFloorY(bx, bz);
        rig.spawnBlastShockwave(bx, by + 0.65, bz);
        rig.spawnCrashFx(bx, by + 0.55, bz, 'blast');

        // Shockwave affects ALL nearby pedestrians, vehicles, police & ground birds!
        for (let oi = 0; oi < rig.vehicles.length; oi++) {
          if (oi === i) continue;
          const other = rig.vehicles[oi];
          const dx = other.x - bx;
          const dz = other.z - bz;
          const d = Math.hypot(dx, dz);
          if (d < 7.8) {
            const nx = d > 0.05 ? dx / d : 1;
            const nz = d > 0.05 ? dz / d : 0;
            const force = (1 - d / 7.8) * 6.5;
            other.vx += nx * force;
            other.vz += nz * force;
            other.crashTimer = Math.max(other.crashTimer, 2.4);
            other.crashCooldown = 3.5;
            other.crashRoll = (nz >= 0 ? 1 : -1) * 0.22;
            other.crashPitch = -0.14;
            if (other.explodedTimer <= 0) {
              other.fireHeat = Math.min(0.62, other.fireHeat + (d < 4.5 ? 0.24 : 0.12));
            }
          }
        }

        let hurtCount = 0;
        for (let pi = 0; pi < rig.pedestrians.length; pi++) {
          const ped = rig.pedestrians[pi];
          const dx = ped.x - bx;
          const dz = ped.z - bz;
          const d = Math.hypot(dx, dz);
          if (d < 8.5) {
            const nx = d > 0.05 ? dx / d : 0;
            const nz = d > 0.05 ? dz / d : 1;
            const push = (1 - d / 8.5) * 5.2 + 1.5;
            ped.vx = nx * push;
            ped.vz = nz * push;
            ped.fallDuration = 2.9;
            ped.fallTimer = 2.9;
            ped.fallAngle = Math.PI / 2 - 0.1;
            ped.fallDir = nx >= 0 ? 1 : -1;
            ped.hitCooldown = 5.5;
            hurtCount += 1;
          }
        }
        if (hurtCount > 0) {
          context?.onPedestrianFall?.(true, wasDrivenByPlayer, bx, bz);
        }

        // Rock nearby Police Cruiser
        const pcdx = rig.police.x - bx;
        const pcdz = rig.police.z - bz;
        if (Math.hypot(pcdx, pcdz) < 7.8) {
          rig.police.speed *= 0.25;
        }

        // Startle nearby ground birds into panicked flight
        for (let bi = 0; bi < rig.birds.length; bi++) {
          const bd = rig.birds[bi];
          if (bd.mode === 'ground' && Math.hypot(bd.root.position.x - bx, bd.root.position.z - bz) < 12) {
            bd.flightDuration = 3.5;
            bd.fleeTimer = 3.5;
            bd.fleeAngle = Math.atan2(bd.root.position.z - bz, bd.root.position.x - bx);
          }
        }

        const px = context?.playerPos?.x ?? bx + 999;
        const pz = context?.playerPos?.z ?? bz + 999;
        const pDist = Math.hypot(px - bx, pz - bz);
        const pnx = pDist > 0.05 ? (px - bx) / pDist : Math.cos(v.yaw);
        const pnz = pDist > 0.05 ? (pz - bz) / pDist : -Math.sin(v.yaw);
        const knockMag = wasDrivenByPlayer ? 6.2 : pDist < 8.5 ? (1 - pDist / 8.5) * 6.5 + 1.8 : 0;
        context?.onVehicleBlast?.(v, bx, bz, wasDrivenByPlayer, pDist, pnx * knockMag, pnz * knockMag);
        continue;
      }
    } else if (v.fireHeat >= 0.3) {
      if (v.fireGroup) v.fireGroup.visible = false;
      v.fireHeat = Math.max(0, v.fireHeat - delta * 0.016);
      v.fxSpawnAcc += delta;
      if (v.fxSpawnAcc >= 0.24) {
        v.fxSpawnAcc = 0;
        const fy = getNepalSurfaceFloorY(v.x, v.z) + (v.kind === 'car' ? 0.8 : 0.6);
        rig.spawnSmokePuff(v.x, fy, v.z, false);
      }
    } else {
      if (v.fireHeat > 0) v.fireHeat = Math.max(0, v.fireHeat - delta * 0.012);
      if (v.fireGroup) v.fireGroup.visible = false;
    }

    // Player-driven vehicle collisions against all other NPC / parked vehicles
    if (v.hijacked) {
      v.group.visible = true;
      v.crashRoll = THREE.MathUtils.damp(v.crashRoll, 0, 7, delta);
      v.crashPitch = THREE.MathUtils.damp(v.crashPitch, 0, 7, delta);
      if (v.crashTimer > 0) v.crashTimer = Math.max(0, v.crashTimer - delta);

      for (let j = 0; j < rig.vehicles.length; j++) {
        if (i === j) continue;
        const other = rig.vehicles[j];
        const dx = other.x - v.x;
        const dz = other.z - v.z;
        const minReach = v.length * 0.36 + other.length * 0.36;
        const maxLat = v.width * 0.5 + other.width * 0.5 + 0.32;
        if (Math.abs(dx) < minReach && Math.abs(dz) < maxLat) {
          const dist = Math.max(0.01, Math.hypot(dx, dz));
          const nx = dx / dist;
          const nz = dz / dist;
          const push = Math.min(0.45, Math.max(0.06, minReach - Math.abs(dx)) * 0.35);
          other.x += nx * push;
          other.z = other.curveRoute
            ? THREE.MathUtils.clamp(other.z + nz * push * 0.7, -195, 185)
            : THREE.MathUtils.clamp(other.z + nz * push * 0.7, 10.6, 17.0);
          v.x -= nx * push * 0.4;
          v.z -= nz * push * 0.4;

          const relSpeed = Math.max(Math.abs(v.speed), Math.abs(other.speed));
          if (relSpeed > 0.75 && v.crashCooldown <= 0) {
            const isMajor = relSpeed > 2.2;
            other.crashTimer = isMajor ? 2.8 : 1.4;
            other.crashCooldown = 1.6;
            other.vx = nx * (isMajor ? 4.5 : 2.1);
            other.vz = nz * (isMajor ? 2.4 : 1.1);
            other.speed = 0;
            other.crashRoll = (nz >= 0 ? 1 : -1) * (isMajor ? 0.22 : 0.11);
            other.crashPitch = isMajor ? -0.12 : -0.06;
            v.speed *= -0.35;
            v.crashCooldown = 0.65;
            v.crashRoll = -other.crashRoll * 0.65;
            const ix = (v.x + other.x) * 0.5;
            const iz = (v.z + other.z) * 0.5;
            rig.spawnCrashFx(ix, getNepalSurfaceFloorY(ix, iz) + 0.68, iz, isMajor ? 'crash' : 'bump');
            damageVehicleFromImpact(rig, v, relSpeed, ix, iz, (st, veh) =>
              context?.onVehicleFireCue?.(st, veh)
            );
            damageVehicleFromImpact(rig, other, relSpeed, ix, iz);
            context?.onAccident?.(isMajor ? 'major' : 'minor', ix, iz);
          }
        }
      }

      // Check collision with Umesh's car when he is driving
      if (umeshCar?.active) {
        const dx = v.x - umeshCar.x;
        const dz = v.z - umeshCar.z;
        if (Math.abs(dx) < v.length * 0.45 + 1.8 && Math.abs(dz) < v.width * 0.5 + 1.05) {
          const dist = Math.max(0.01, Math.hypot(dx, dz));
          v.x += (dx / dist) * 0.35;
          v.z += (dz / dist) * 0.35;
          const spd = Math.abs(v.speed);
          if (spd > 0.75 && v.crashCooldown <= 0) {
            v.speed *= -0.4;
            v.crashCooldown = 0.75;
            v.crashRoll = 0.16;
            rig.spawnCrashFx(v.x, getNepalSurfaceFloorY(v.x, v.z) + 0.68, v.z, 'crash');
            damageVehicleFromImpact(rig, v, spd + 2.5, v.x, v.z, (st, veh) =>
              context?.onVehicleFireCue?.(st, veh)
            );
            context?.onAccident?.('major', v.x, v.z);
          }
        }
      }
      continue;
    }

    // Parked vehicle left behind by player: holds position unless bumped in an accident
    if (v.parkedByPlayer) {
      if (v.crashTimer > 0) {
        v.crashTimer = Math.max(0, v.crashTimer - delta);
      }
      v.x = THREE.MathUtils.clamp(v.x + v.vx * delta, -350, 390);
      v.z = THREE.MathUtils.clamp(v.z + v.vz * delta, -200, 190);
      v.vx *= Math.exp(-5.5 * delta);
      v.vz *= Math.exp(-5.5 * delta);
      v.crashRoll = THREE.MathUtils.damp(v.crashRoll, 0, 5, delta);
      v.crashPitch = THREE.MathUtils.damp(v.crashPitch, 0, 5, delta);
      const vehVis = isPosInView(v.x, 1.0, v.z, 3.4, maxVehDist);
      v.group.visible = vehVis;
      if (vehVis) {
        v.group.position.set(v.x, getNepalSurfaceFloorY(v.x, v.z), v.z);
        v.group.rotation.set(v.crashPitch, v.yaw, v.crashRoll);
      }
      continue;
    }

    // Active NPC vehicle currently halted/bouncing from a crash
    if (v.crashTimer > 0) {
      v.crashTimer = Math.max(0, v.crashTimer - delta);
      v.x += v.vx * delta;
      if (v.curveRoute) {
        v.x = THREE.MathUtils.clamp(v.x, -350, 390);
        v.z = THREE.MathUtils.clamp(v.z + v.vz * delta, -200, 190);
      } else {
        v.z = THREE.MathUtils.clamp(v.z + v.vz * delta, 11.1, 16.6);
        if (v.x > streetBound) v.x -= loopLen;
        if (v.x < -streetBound) v.x += loopLen;
      }
      v.vx *= Math.exp(-5.2 * delta);
      v.vz *= Math.exp(-5.2 * delta);
      v.speed = THREE.MathUtils.damp(v.speed, 0, 8, delta);
      v.crashRoll = THREE.MathUtils.damp(v.crashRoll, Math.sin(elapsed * 8 + i) * 0.04, 4, delta);
      v.crashPitch = THREE.MathUtils.damp(v.crashPitch, 0, 4, delta);
      const vehVis = isPosInView(v.x, 1.0, v.z, 3.4, maxVehDist);
      v.group.visible = vehVis;
      if (vehVis) {
        const hazardBlink = Math.sin(elapsed * 16 + i) > 0 ? 2.8 : 0.25;
        v.headlightMat.emissiveIntensity = hazardBlink;
        v.group.position.set(v.x, getNepalSurfaceFloorY(v.x, v.z), v.z);
        v.group.rotation.set(v.crashPitch, v.yaw, v.crashRoll);
      }
      continue;
    }

    // Curved-Circuit AI Vehicles (flowing through Lalitpur, Pokhara, Surya Nagar, North Switchback, South Loop & Birat Metro)
    if (v.curveRoute) {
      const cr = v.curveRoute;
      cr.curve.getPointAt(cr.t, _curvePtTmp);
      cr.curve.getTangentAt(cr.t, _curveTanTmp);
      const fwdX = _curveTanTmp.x * cr.dir;
      const fwdZ = _curveTanTmp.z * cr.dir;

      let minGap = Infinity;
      let aheadSpeed = v.baseSpeed;
      for (let j = 0; j < rig.vehicles.length; j++) {
        if (i === j) continue;
        const other = rig.vehicles[j];
        if (other.curveRoute && other.curveRoute.curve === cr.curve) {
          const dt = cr.dir === 1 ? (other.curveRoute.t - cr.t + 1) % 1 : (cr.t - other.curveRoute.t + 1) % 1;
          const arcDist = dt * cr.len - (v.length * 0.5 + other.length * 0.5);
          if (arcDist >= -0.8 && arcDist < minGap) {
            minGap = arcDist;
            aheadSpeed = other.hijacked || other.parkedByPlayer || other.explodedTimer > 0 ? 0 : other.speed;
          }
        } else {
          const odx = other.x - v.x;
          const odz = other.z - v.z;
          const along = odx * fwdX + odz * fwdZ;
          const side = Math.abs(odx * fwdZ - odz * fwdX);
          if (along > 0 && along < 12 && side < 2.2) {
            const gap = Math.max(0, along - (v.length * 0.5 + other.length * 0.5));
            if (gap < minGap) {
              minGap = gap;
              aheadSpeed = 0;
            }
          }
        }
      }

      if (umeshCar?.active) {
        const udx = umeshCar.x - v.x;
        const udz = umeshCar.z - v.z;
        const along = udx * fwdX + udz * fwdZ;
        const side = Math.abs(udx * fwdZ - udz * fwdX);
        if (along > 0 && along < 11.5 && side < 2.1) {
          const uGap = Math.max(0, along - (v.length * 0.5 + 2.2));
          if (uGap < minGap) {
            minGap = uGap;
            aheadSpeed = 0;
          }
        }
      }

      const surgeOsc = Math.sin(elapsed * 0.25 + v.aggressivePhase);
      const cruiseSpeed = v.baseSpeed * (0.94 + surgeOsc * 0.06);
      let targetSpeed = cruiseSpeed;
      if (minGap <= 3.2) targetSpeed = 0;
      else if (minGap < 11.2) {
        const ratio = (minGap - 3.2) / 8.0;
        targetSpeed = Math.min(cruiseSpeed, THREE.MathUtils.lerp(0, aheadSpeed * 0.94 + (minGap - 3.2) * 0.72, ratio));
      }

      v.speed = THREE.MathUtils.damp(v.speed, targetSpeed, targetSpeed < v.speed ? 8.5 : 4.2, delta);
      let moveStep = v.speed * delta;
      if (minGap <= 2.65) moveStep = 0;
      else if (moveStep > minGap - 2.45) moveStep = Math.max(0, minGap - 2.45);

      cr.t = (cr.t + (moveStep / Math.max(1, cr.len)) * cr.dir + 1) % 1;
      cr.curve.getPointAt(cr.t, _curvePtTmp);
      cr.curve.getTangentAt(cr.t, _curveTanTmp);

      v.x = _curvePtTmp.x;
      v.z = _curvePtTmp.z;
      const desiredYaw = Math.atan2(_curveTanTmp.x * cr.dir, _curveTanTmp.z * cr.dir);
      let yDiff = desiredYaw - v.yaw;
      while (yDiff > Math.PI) yDiff -= Math.PI * 2;
      while (yDiff < -Math.PI) yDiff += Math.PI * 2;
      v.yaw += yDiff * Math.min(1, delta * 9.5);
      v.crashRoll = THREE.MathUtils.damp(v.crashRoll, 0, 6, delta);
      v.crashPitch = THREE.MathUtils.damp(v.crashPitch, 0, 6, delta);

      const vehVis = isPosInView(v.x, 1.0, v.z, 3.4, maxVehDist);
      v.group.visible = vehVis;
      if (vehVis) {
        const floorY = getNepalSurfaceFloorY(v.x, v.z);
        v.group.position.set(v.x, floorY, v.z);
        v.group.rotation.set(v.crashPitch, v.yaw, v.crashRoll);

        const highVehDetail = isNearVehDetail(v.x, v.z);
        if (v.carRig) {
          if (highVehDetail) {
            animateCarWheels(v.carRig, v.speed, delta, isNightOrDusk);
            if (v.occupantHeads) {
              for (let h = 0; h < v.occupantHeads.length; h++) {
                v.occupantHeads[h].rotation.y = Math.sin(elapsed * 1.3 + i * 1.7 + h * 2.1) * 0.1;
              }
            }
          } else {
            const beam = isNightOrDusk ? 2.25 : 0;
            for (let hm = 0; hm < v.carRig.headlightMats.length; hm++) {
              v.carRig.headlightMats[hm].emissiveIntensity = beam;
            }
            if (v.carRig.taillightMat) {
              v.carRig.taillightMat.emissiveIntensity = isNightOrDusk ? 1.3 : 0;
            }
          }
        } else {
          if (highVehDetail) {
            for (let w = 0; w < v.wheels.length; w++) {
              v.wheels[w].rotation.x += v.speed * delta * 3.8;
            }
            if (v.riderHead) {
              v.riderHead.rotation.y = Math.sin(elapsed * 1.4 + i) * 0.08;
            }
          }
          v.headlightMat.emissiveIntensity = isNightOrDusk ? 2.3 : 0;
          if (v.taillightMat) v.taillightMat.emissiveIntensity = isNightOrDusk ? 1.35 : 0;
          if (v.blinkerMat) v.blinkerMat.emissiveIntensity = isNightOrDusk ? 0.9 : 0;
        }
      }

      if (!context?.isDriving && context?.playerPos && v.speed > 2.2 && v.crashCooldown <= 0) {
        const cosY = Math.cos(v.yaw);
        const sinY = Math.sin(v.yaw);
        const rx = context.playerPos.x - v.x;
        const rz = context.playerPos.z - v.z;
        const localLat = rx * cosY - rz * sinY;
        const localFwd = rx * sinY + rz * cosY;
        if (Math.abs(localFwd) < v.length * 0.48 + 0.32 && Math.abs(localLat) < v.width * 0.5 + 0.34) {
          const side = localLat >= 0 ? 1 : -1;
          const kx = cosY * side * 4.2 + sinY * 1.1;
          const kz = -sinY * side * 4.2 + cosY * 1.1;
          v.crashTimer = 1.6;
          v.crashCooldown = 3.2;
          v.speed = 0;
          rig.spawnCrashFx(context.playerPos.x, getNepalSurfaceFloorY(context.playerPos.x, context.playerPos.z) + 0.55, context.playerPos.z, 'bump');
          context.onPlayerHitByVehicle?.(kx, kz, v.kind);
        }
      }
      continue;
    }

    // Managed Straight-Highway AI Traffic Flow: safe lateral spacing, parked-car bypass, & zero unprovoked AI-vs-AI rear-end crashes
    let targetLaneZ = v.laneZ;
    let minGap = Infinity;
    let aheadSpeed = v.baseSpeed;
    let aheadVehicle: StreetVehicleRig | null = null;

    for (let j = 0; j < rig.vehicles.length; j++) {
      if (i === j) continue;
      const other = rig.vehicles[j];
      if (other.curveRoute && !other.hijacked && !other.parkedByPlayer) continue;
      const lateralDist = Math.abs(other.z - v.z);
      const safeCorridor = (v.width + other.width) * 0.5 + 0.35;
      if (lateralDist > safeCorridor) continue;

      const centerDist =
        v.dir === 1
          ? (other.x - v.x + loopLen) % loopLen
          : (v.x - other.x + loopLen) % loopLen;
      const bumperGap = centerDist - (v.length * 0.5 + other.length * 0.5);
      if (bumperGap >= -0.9 && bumperGap < minGap) {
        minGap = bumperGap;
        aheadSpeed =
          other.hijacked || other.parkedByPlayer || other.explodedTimer > 0 || other.fireHeat >= 0.68
            ? 0
            : other.speed;
        aheadVehicle = other;
      }
    }

    // Gently steer around a vehicle parked in the middle of the lane if adjacent space is clear
    if (aheadVehicle && aheadVehicle.parkedByPlayer && minGap < 9.5) {
      const bypassOffset = v.dir === -1 ? -0.95 : 0.95;
      targetLaneZ = THREE.MathUtils.clamp(v.laneZ + bypassOffset, 11.35, 16.25);
    }

    v.z = THREE.MathUtils.damp(v.z, targetLaneZ, 3.4, delta);
    const laneYaw = v.dir === 1 ? Math.PI / 2 : -Math.PI / 2;
    let yDiff = laneYaw - v.yaw;
    while (yDiff > Math.PI) yDiff -= Math.PI * 2;
    while (yDiff < -Math.PI) yDiff += Math.PI * 2;
    v.yaw += yDiff * Math.min(1, delta * 4.5);
    v.crashRoll = THREE.MathUtils.damp(v.crashRoll, 0, 6, delta);
    v.crashPitch = THREE.MathUtils.damp(v.crashPitch, 0, 6, delta);

    // Only register collision if player-driven or skidding out of control (never AI-on-AI self-ramming)
    if (aheadVehicle && minGap <= 0.25) {
      const playerOrSkiddingInvolved =
        aheadVehicle.hijacked || Math.abs(v.vx) > 0.8 || Math.abs(aheadVehicle.vx) > 0.8;
      const canCollide =
        playerOrSkiddingInvolved &&
        (v.crashCooldown <= 0 || aheadVehicle.crashCooldown <= 0) &&
        (v.speed > 2.4 || aheadVehicle.hijacked);
      if (canCollide) {
        const crashSpeed = Math.max(Math.abs(v.speed), 3.6);
        v.crashTimer = 2.6;
        v.crashCooldown = 26.0;
        v.vx = -v.dir * 1.6;
        v.vz = (Math.sin(i * 2.1 + elapsed) >= 0 ? 1 : -1) * 0.42;
        v.crashPitch = 0.08;
        v.crashRoll = (v.vz >= 0 ? 1 : -1) * 0.1;
        v.speed = 0;

        aheadVehicle.crashCooldown = 24.0;
        if (!aheadVehicle.hijacked) {
          aheadVehicle.crashTimer = 2.6;
          aheadVehicle.vx = v.dir * 1.9;
          aheadVehicle.vz = -v.vz * 0.6;
          aheadVehicle.crashPitch = -0.07;
          aheadVehicle.crashRoll = -v.crashRoll;
          aheadVehicle.speed = 0;
        } else {
          aheadVehicle.speed *= 0.4;
        }

        const ix = (v.x + aheadVehicle.x) * 0.5;
        const iz = (v.z + aheadVehicle.z) * 0.5;
        rig.spawnCrashFx(ix, getNepalSurfaceFloorY(ix, iz) + 0.68, iz, 'crash');
        damageVehicleFromImpact(rig, v, crashSpeed, ix, iz);
        damageVehicleFromImpact(rig, aheadVehicle, crashSpeed, ix, iz, (st, veh) =>
          aheadVehicle?.hijacked ? context?.onVehicleFireCue?.(st, veh) : undefined
        );
        context?.onAccident?.('major', ix, iz);
        continue;
      }
    }

    // Yield safely if Umesh's car is crossing or merging through this traffic lane
    if (umeshCar?.active && Math.abs(umeshCar.z - v.z) < 2.2) {
      const forwardDist = v.dir === 1 ? umeshCar.x - v.x : v.x - umeshCar.x;
      if (forwardDist > -1.0 && forwardDist < 13.5) {
        const uGap = Math.max(0, forwardDist - (v.length * 0.5 + 2.35));
        if (uGap < minGap) {
          minGap = uGap;
          aheadSpeed = 0;
          aheadVehicle = null;
        }
      }
    }

    // Yield politely for pedestrians actively using the zebra crossing
    for (let pi = 0; pi < rig.pedestrians.length; pi++) {
      const ped = rig.pedestrians[pi];
      if (ped.fallTimer > 0) continue;
      if (ped.z > 11.15 && ped.z < 16.45 && Math.abs(ped.z - v.z) < 1.85) {
        const forwardDist = v.dir === 1 ? ped.x - v.x : v.x - ped.x;
        if (forwardDist > 0.3 && forwardDist < 10.2) {
          const pGap = Math.max(0, forwardDist - (v.length * 0.5 + 1.5));
          if (pGap < minGap) {
            minGap = pGap;
            aheadSpeed = 0;
            aheadVehicle = null;
          }
        }
      }
    }

    // Smooth adaptive cruise control with clean safe following gap (>= 3.1m)
    const surgeOsc = Math.sin(elapsed * 0.28 + v.aggressivePhase);
    const cruiseSpeed = v.baseSpeed * (0.95 + surgeOsc * 0.06);
    const safeStopGap = 3.1;
    const brakeHorizon = 11.2;

    let targetSpeed = cruiseSpeed;
    if (minGap <= safeStopGap) {
      targetSpeed = 0;
    } else if (minGap < brakeHorizon) {
      const ratio = (minGap - safeStopGap) / (brakeHorizon - safeStopGap);
      const cruiseCap = Math.max(0, aheadSpeed * 0.94 + (minGap - safeStopGap) * 0.72);
      targetSpeed = Math.min(cruiseSpeed, THREE.MathUtils.lerp(0, cruiseCap, ratio));
    }

    v.speed = THREE.MathUtils.damp(v.speed, targetSpeed, targetSpeed < v.speed ? 8.5 : 4.2, delta);
    let moveStep = v.speed * delta;
    if (minGap <= 2.65) {
      moveStep = 0;
    } else if (moveStep > minGap - 2.45) {
      moveStep = Math.max(0, minGap - 2.45);
    }

    v.x += v.dir * moveStep;
    if (v.dir === 1 && v.x > streetBound) v.x -= loopLen;
    if (v.dir === -1 && v.x < -streetBound) v.x += loopLen;
    const vehVis = isPosInView(v.x, 1.0, v.z, 3.4, maxVehDist);
    v.group.visible = vehVis;
    if (vehVis) {
      v.group.position.set(v.x, getNepalSurfaceFloorY(v.x, v.z), v.z);
      v.group.rotation.set(v.crashPitch, v.yaw, v.crashRoll);

      const highVehDetail = isNearVehDetail(v.x, v.z);
      if (v.carRig) {
        if (highVehDetail) {
          animateCarWheels(v.carRig, v.speed, delta, isNightOrDusk);
          if (v.occupantHeads) {
            for (let h = 0; h < v.occupantHeads.length; h++) {
              v.occupantHeads[h].rotation.y = Math.sin(elapsed * 1.3 + i * 1.7 + h * 2.1) * 0.1;
            }
          }
        } else {
          const beam = isNightOrDusk ? 2.25 : 0;
          for (let hm = 0; hm < v.carRig.headlightMats.length; hm++) {
            v.carRig.headlightMats[hm].emissiveIntensity = beam;
          }
          if (v.carRig.taillightMat) {
            v.carRig.taillightMat.emissiveIntensity = isNightOrDusk ? 1.3 : 0;
          }
        }
      } else {
        if (highVehDetail) {
          for (let w = 0; w < v.wheels.length; w++) {
            v.wheels[w].rotation.x += v.speed * delta * 3.8;
          }
          if (v.riderHead) {
            v.riderHead.rotation.y = Math.sin(elapsed * 1.4 + i) * 0.08;
          }
        }
        v.headlightMat.emissiveIntensity = isNightOrDusk ? 2.3 : 0;
        if (v.taillightMat) v.taillightMat.emissiveIntensity = isNightOrDusk ? 1.35 : 0;
        if (v.blinkerMat) v.blinkerMat.emissiveIntensity = isNightOrDusk ? 0.9 : 0;
      }
    }

    // Check speeding NPC vehicle hitting walking Purnima on the street!
    if (!context?.isDriving && context?.playerPos && v.speed > 2.2 && v.crashCooldown <= 0) {
      const cosY = Math.cos(v.yaw);
      const sinY = Math.sin(v.yaw);
      const rx = context.playerPos.x - v.x;
      const rz = context.playerPos.z - v.z;
      const localLat = rx * cosY - rz * sinY;
      const localFwd = rx * sinY + rz * cosY;
      if (
        Math.abs(localFwd) < v.length * 0.48 + 0.32 &&
        Math.abs(localLat) < v.width * 0.5 + 0.34
      ) {
        const side = localLat >= 0 ? 1 : -1;
        const kx = cosY * side * 4.2 + sinY * 1.1;
        const kz = -sinY * side * 4.2 + cosY * 1.1;
        v.crashTimer = 1.6;
        v.crashCooldown = 3.2;
        v.speed = 0;
        rig.spawnCrashFx(
          context.playerPos.x,
          getNepalSurfaceFloorY(context.playerPos.x, context.playerPos.z) + 0.55,
          context.playerPos.z,
          'bump'
        );
        context.onPlayerHitByVehicle?.(kx, kz, v.kind);
      }
    }
  }

  // 2. Animate Walking 3D Pedestrians with Realistic Avoidance, Mild Stumbles & Real-Impact Falls!
  for (let i = 0; i < rig.pedestrians.length; i++) {
    const p = rig.pedestrians[i];
    if (p.hitCooldown > 0) p.hitCooldown = Math.max(0, p.hitCooldown - delta);
    const pedInView = isPosInView(p.x, 0.9, p.z, 1.8, maxPedDist);
    if (!pedInView && p.fallTimer <= 0) {
      p.root.visible = false;
      const pMinX = p.patrolBounds ? p.patrolBounds.minX : -pedBound;
      const pMaxX = p.patrolBounds ? p.patrolBounds.maxX : pedBound;
      const pMinZ = p.patrolBounds ? p.patrolBounds.minZ : 10.22;
      const pMaxZ = p.patrolBounds ? p.patrolBounds.maxZ : 17.46;
      if (p.patrolBounds?.axis === 'z') {
        p.z += p.dir * p.speed * delta;
        if (p.dir === 1 && p.z >= pMaxZ) { p.z = pMaxZ; p.dir = -1; }
        else if (p.dir === -1 && p.z <= pMinZ) { p.z = pMinZ; p.dir = 1; }
      } else if (p.patrolBounds) {
        p.x += p.dir * p.speed * delta;
        if (p.dir === 1 && p.x >= pMaxX) { p.x = pMaxX; p.dir = -1; }
        else if (p.dir === -1 && p.x <= pMinX) { p.x = pMinX; p.dir = 1; }
      } else if (!p.crosswalk) {
        p.x += p.dir * p.speed * delta;
        if (p.dir === 1 && p.x > pedBound) p.x = -pedBound;
        if (p.dir === -1 && p.x < -pedBound) p.x = pedBound;
      }
      continue;
    }

    // Check collisions when standing
    if (p.fallTimer <= 0 && p.hitCooldown <= 0) {
      // 2a. Vehicle hitting pedestrian (player vehicles trigger Police chase at >= 1.8 m/s)
      for (let vi = 0; vi < rig.vehicles.length; vi++) {
        const v = rig.vehicles[vi];
        const impactSpeed = Math.abs(v.speed);
        const minSpeed = v.hijacked ? 1.7 : 2.3;
        if (impactSpeed < minSpeed && Math.hypot(v.vx, v.vz) < 1.5) continue;
        const cosY = Math.cos(v.yaw);
        const sinY = Math.sin(v.yaw);
        const rx = p.x - v.x;
        const rz = p.z - v.z;
        const localLat = rx * cosY - rz * sinY;
        const localFwd = rx * sinY + rz * cosY;
        if (
          Math.abs(localFwd) < v.length * 0.48 + 0.3 &&
          Math.abs(localLat) < v.width * 0.5 + 0.32
        ) {
          const side: 1 | -1 = localLat >= 0 ? 1 : -1;
          p.vx = cosY * side * 3.1 + sinY * 1.2;
          p.vz = -sinY * side * 3.1 + cosY * 1.2;
          p.fallDuration = 2.5;
          p.fallTimer = 2.5;
          p.fallAngle = Math.PI / 2 - 0.12;
          p.fallDir = side;
          p.hitCooldown = 5.0;
          rig.spawnCrashFx(p.x, getNepalSurfaceFloorY(p.x, p.z) + 0.48, p.z, 'bump');
          context?.onPedestrianFall?.(true, Boolean(v.hijacked), p.x, p.z);
          break;
        }
      }

      // 2b. Walking/running Purnima bumping into pedestrian:
      // Gentle walk -> realistic shoulder nudge & step aside; fast sprint -> brief stumble/fall + Police alert!
      if (
        p.fallTimer <= 0 &&
        !context?.isDriving &&
        context?.playerPos &&
        (context.playerSpeed ?? 0) > 2.2
      ) {
        const dx = p.x - context.playerPos.x;
        const dz = p.z - context.playerPos.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.55 && dist > 0.001) {
          const hardDash = (context.playerSpeed ?? 0) > 3.9;
          p.vx = (dx / dist) * (hardDash ? 2.4 : 1.15);
          p.vz = (dz / dist) * (hardDash ? 2.4 : 1.15);
          p.fallDuration = hardDash ? 1.9 : 0.72;
          p.fallTimer = p.fallDuration;
          p.fallAngle = hardDash ? Math.PI / 2 - 0.15 : 0.42;
          p.fallDir = dx >= 0 ? 1 : -1;
          p.hitCooldown = 4.5;
          if (hardDash) {
            rig.spawnCrashFx(p.x, getNepalSurfaceFloorY(p.x, p.z) + 0.4, p.z, 'bump');
            context?.onPedestrianFall?.(false, true, p.x, p.z);
          }
        }
      }
    }

    const pMinX = p.patrolBounds ? p.patrolBounds.minX : -pedBound;
    const pMaxX = p.patrolBounds ? p.patrolBounds.maxX : pedBound;
    const pMinZ = p.patrolBounds ? p.patrolBounds.minZ : 10.22;
    const pMaxZ = p.patrolBounds ? p.patrolBounds.maxZ : 17.46;

    if (p.fallTimer > 0) {
      p.fallTimer = Math.max(0, p.fallTimer - delta);
      p.x = THREE.MathUtils.clamp(p.x + p.vx * delta, pMinX, pMaxX);
      p.z = THREE.MathUtils.clamp(p.z + p.vz * delta, pMinZ, pMaxZ);
      if (!p.patrolBounds && p.x >= 34.4 && p.x <= 50.6) {
        p.z = p.laneZ < 13.8
          ? THREE.MathUtils.clamp(p.z, 10.20, 10.94)
          : THREE.MathUtils.clamp(p.z, 16.66, 17.44);
      }
      p.vx *= Math.exp(-5.0 * delta);
      p.vz *= Math.exp(-5.0 * delta);

      const elapsedFall = p.fallDuration - p.fallTimer;
      const fallInBlend = Math.min(1, elapsedFall / 0.26);
      const getUpWindow = p.fallAngle > 0.8 ? 0.65 : 0.35;
      const getUpBlend = p.fallTimer < getUpWindow ? p.fallTimer / getUpWindow : 1.0;
      const tiltBlend = Math.min(fallInBlend, getUpBlend);

      const pedVis = isPosInView(p.x, 0.9, p.z, 1.8, maxPedDist);
      p.root.visible = pedVis;
      if (pedVis) {
        const groundY = getNepalSurfaceFloorY(p.x, p.z);
        const isFullFall = p.fallAngle > 0.8;
        p.root.position.set(p.x, groundY + (isFullFall ? 0.16 * tiltBlend : 0), p.z);
        p.root.rotation.set(
          p.fallDir * p.fallAngle * tiltBlend,
          p.yaw,
          (isFullFall ? 0.22 : 0.12) * p.fallDir * tiltBlend
        );
        p.leftLeg.rotation.x = (isFullFall ? 0.42 : 0.25) * tiltBlend;
        p.rightLeg.rotation.x = (isFullFall ? -0.35 : -0.22) * tiltBlend;
        p.leftArm.rotation.x = (isFullFall ? -1.05 : -0.65) * tiltBlend;
        p.rightArm.rotation.x = (isFullFall ? -0.72 : 0.45) * tiltBlend;
      }
      continue;
    }

    // Normal Walking + Natural Sidewalk Avoidance (people step aside politely instead of falling blindly!)
    p.x = THREE.MathUtils.clamp(p.x + p.vx * delta, pMinX, pMaxX);
    p.z = THREE.MathUtils.clamp(p.z + p.vz * delta, pMinZ, pMaxZ);
    p.vx *= Math.exp(-6.0 * delta);
    p.vz *= Math.exp(-6.0 * delta);
    p.root.rotation.x = THREE.MathUtils.damp(p.root.rotation.x, 0, 9, delta);
    p.root.rotation.z = THREE.MathUtils.damp(p.root.rotation.z, 0, 9, delta);

    let avoidOffsetZ = 0;
    let waitAtCurb = false;
    if ((p.crosswalkCooldown ?? 0) > 0) {
      p.crosswalkCooldown = Math.max(0, (p.crosswalkCooldown ?? 0) - delta);
    }

    if (p.patrolBounds) {
      if (p.patrolBounds.axis === 'z') {
        p.z += p.dir * p.speed * delta;
        if (p.dir === 1 && p.z >= pMaxZ) {
          p.z = pMaxZ;
          p.dir = -1;
        } else if (p.dir === -1 && p.z <= pMinZ) {
          p.z = pMinZ;
          p.dir = 1;
        }
        p.x = THREE.MathUtils.damp(p.x, p.patrolBounds.homeX ?? (pMinX + pMaxX) * 0.5, 4.5, delta);
        p.yaw = p.dir === 1 ? 0 : Math.PI;
      } else {
        p.x += p.dir * p.speed * delta;
        if (p.dir === 1 && p.x >= pMaxX) {
          p.x = pMaxX;
          p.dir = -1;
        } else if (p.dir === -1 && p.x <= pMinX) {
          p.x = pMinX;
          p.dir = 1;
        }
        p.z = THREE.MathUtils.damp(p.z, p.laneZ, 4.5, delta);
        p.yaw = p.dir === 1 ? Math.PI / 2 : -Math.PI / 2;
      }
    } else if (p.crosswalk) {
      // Look both ways at the curb before stepping onto the zebra crossing, then cross ONCE to opposite sidewalk
      const crossingDir: 1 | -1 = (p.targetLaneZ ?? 17.15) > 13.8 ? 1 : -1;
      const atNorthCurb = crossingDir === 1 && p.z >= 10.45 && p.z <= 11.25;
      const atSouthCurb = crossingDir === -1 && p.z <= 17.25 && p.z >= 16.45;
      if (atNorthCurb || atSouthCurb) {
        for (let vi = 0; vi < rig.vehicles.length; vi++) {
          const v = rig.vehicles[vi];
          if (Math.abs(v.speed) < 0.5) continue;
          const approaching = v.dir === 1 ? p.x - v.x : v.x - p.x;
          if (approaching > -1.5 && approaching < 11.5) {
            waitAtCurb = true;
            break;
          }
        }
      }

      if (!waitAtCurb) {
        p.z += crossingDir * p.speed * delta;
        const destZ = p.targetLaneZ ?? (crossingDir === 1 ? 17.15 : 10.55);
        if ((crossingDir === 1 && p.z >= destZ) || (crossingDir === -1 && p.z <= destZ)) {
          p.z = destZ;
          p.laneZ = destZ;
          p.crosswalk = false;
          p.crosswalkCooldown = 52 + p.id * 9;
          p.dir = p.id % 2 === 0 ? 1 : -1;
        }
      }
      p.x = THREE.MathUtils.damp(p.x, 0.0, 4.0, delta);
      p.yaw = p.crosswalk ? (crossingDir === 1 ? 0 : Math.PI) : p.dir === 1 ? Math.PI / 2 : -Math.PI / 2;
    } else {
      // Optionally initiate a one-way zebra crossing only when passing x=0 with cooldown elapsed and crossing clear
      if (Math.abs(p.x) < 0.42 && (p.crosswalkCooldown ?? 0) <= 0) {
        let someoneCrossing = false;
        for (let k = 0; k < rig.pedestrians.length; k++) {
          if (rig.pedestrians[k].crosswalk) {
            someoneCrossing = true;
            break;
          }
        }
        if (!someoneCrossing) {
          p.crosswalk = true;
          p.targetLaneZ = p.laneZ < 13.8 ? 17.12 : 10.58;
        }
      }

      if (!p.crosswalk) {
        // Step gently aside when approaching another pedestrian on the sidewalk
        for (let j = 0; j < rig.pedestrians.length; j++) {
          if (i === j) continue;
          const pj = rig.pedestrians[j];
          if (pj.crosswalk || pj.fallTimer > 0) continue;
          const ahead = p.dir === 1 ? pj.x - p.x : p.x - pj.x;
          if (ahead > 0 && ahead < 2.3 && Math.abs(pj.z - p.z) < 0.55) {
            avoidOffsetZ = p.laneZ < 13 ? (i % 2 === 0 ? -0.36 : 0.36) : i % 2 === 0 ? -0.34 : 0.34;
            break;
          }
        }
        p.x += p.dir * p.speed * delta;
        if (p.dir === 1 && p.x > pedBound) p.x = -pedBound;
        if (p.dir === -1 && p.x < -pedBound) p.x = pedBound;
        // Keep river-crossing highway pedestrians centered cleanly on the bridge footpaths (pul)
        const onBridgeZone = p.x >= 34.4 && p.x <= 50.6;
        const targetZ = p.laneZ + (onBridgeZone ? avoidOffsetZ * 0.35 : avoidOffsetZ);
        p.z = THREE.MathUtils.damp(p.z, targetZ, 5.5, delta);
        if (onBridgeZone) {
          p.z = p.laneZ < 13.8
            ? THREE.MathUtils.clamp(p.z, 10.24, 10.92)
            : THREE.MathUtils.clamp(p.z, 16.68, 17.42);
        }
        p.yaw = p.dir === 1 ? Math.PI / 2 : -Math.PI / 2;
      }
    }

    const pedVis = isPosInView(p.x, 0.9, p.z, 1.8, maxPedDist);
    p.root.visible = pedVis;
    if (!pedVis) continue;

    p.root.position.x = p.x;
    p.root.position.z = p.z;
    p.root.rotation.y = p.yaw;

    if (waitAtCurb) {
      p.leftLeg.rotation.x = THREE.MathUtils.damp(p.leftLeg.rotation.x, 0, 8, delta);
      p.rightLeg.rotation.x = THREE.MathUtils.damp(p.rightLeg.rotation.x, 0, 8, delta);
      p.leftArm.rotation.x = THREE.MathUtils.damp(p.leftArm.rotation.x, 0, 8, delta);
      p.rightArm.rotation.x = THREE.MathUtils.damp(p.rightArm.rotation.x, 0, 8, delta);
      p.root.position.y = getNepalSurfaceFloorY(p.x, p.z);
      if (p.head) {
        p.head.rotation.y = Math.sin(elapsed * 2.2) * 0.42;
      }
    } else {
      const stride = elapsed * p.speed * 4.2 + p.phaseOffset;
      const swing = Math.sin(stride) * 0.55;
      p.leftLeg.rotation.x = swing;
      p.rightLeg.rotation.x = -swing;
      p.leftArm.rotation.x = -swing * 0.72;
      p.rightArm.rotation.x = swing * 0.72;
      p.root.position.y = getNepalSurfaceFloorY(p.x, p.z) + Math.abs(Math.sin(stride)) * 0.032;
      if (p.head) {
        p.head.rotation.y = Math.sin(elapsed * 1.4 + p.phaseOffset) * 0.12;
        p.head.rotation.z = Math.cos(stride) * 0.04;
      }
    }
  }

  // 2d. Animate Pooled Crash Sparks, Flames & Smoke Puffs + Blast Fireball/Shockwaves (zero GC allocations)
  for (let i = 0; i < rig.fxPool.length; i++) {
    const fx = rig.fxPool[i];
    if (fx.life <= 0) continue;
    fx.life -= delta;
    if (fx.life <= 0) {
      fx.mesh.visible = false;
      continue;
    }
    fx.mesh.position.x += fx.vx * delta;
    fx.mesh.position.y += fx.vy * delta;
    fx.mesh.position.z += fx.vz * delta;
    if (fx.kind === 'spark') {
      fx.vy -= 9.5 * delta;
      const sc = 0.85 * (fx.life / fx.maxLife);
      fx.mesh.scale.setScalar(Math.max(0.1, sc));
    } else if (fx.kind === 'fire') {
      fx.vx *= Math.exp(-3.2 * delta);
      fx.vz *= Math.exp(-3.2 * delta);
      fx.vy += 1.6 * delta;
      const sc = 1.8 * (fx.life / fx.maxLife);
      fx.mesh.scale.setScalar(Math.max(0.15, sc));
    } else {
      fx.vx *= Math.exp(-2.4 * delta);
      fx.vz *= Math.exp(-2.4 * delta);
      const tNorm = 1 - fx.life / fx.maxLife;
      fx.mesh.scale.setScalar(1.0 + tNorm * 1.9);
    }
  }

  for (let i = 0; i < rig.blastPool.length; i++) {
    const b = rig.blastPool[i];
    if (b.life <= 0) continue;
    b.life -= delta;
    if (b.life <= 0) {
      b.group.visible = false;
      continue;
    }
    const progress = 1 - b.life / b.maxLife;
    const easeOut = 1 - (1 - progress) * (1 - progress);
    b.fireballMesh.scale.setScalar(0.5 + easeOut * 3.4);
    b.fireballMat.opacity = Math.max(0, 0.92 * (1 - progress));
    b.ringMesh.scale.setScalar(0.5 + easeOut * 7.5);
    b.ringMat.opacity = Math.max(0, 0.86 * (1 - progress));
    b.haloMesh.scale.setScalar(1.0 + easeOut * 5.2);
    b.haloMat.opacity = Math.max(0, 0.62 * (1 - progress));
  }

  // 3. Animate Realistic Garden Butterflies (figure-8 flower gliding + wing-beat kinematics)
  for (let i = 0; i < rig.butterflies.length; i++) {
    const b = rig.butterflies[i];
    const bVis = isPosInView(b.centerX, b.baseY, b.centerZ, b.radius + 1.2, maxButterflyDist);
    b.root.visible = bVis;
    if (!bVis) continue;

    const t = elapsed * b.speed + b.phase;
    const xNow = b.centerX + Math.sin(t) * b.radius;
    const zNow = b.centerZ + Math.sin(t * 2.0) * (b.radius * 0.42);
    const yNow = b.baseY + Math.sin(t * 2.6) * 0.09 + Math.cos(elapsed * 11 + b.phase) * 0.012;

    const vx = Math.cos(t) * b.radius;
    const vz = Math.cos(t * 2.0) * (b.radius * 0.84);
    b.root.position.set(xNow, yNow, zNow);
    b.root.rotation.y = Math.atan2(vx, vz);
    b.root.rotation.x = -0.14 + Math.cos(t * 2.6) * 0.12;
    b.root.rotation.z = Math.sin(t) * 0.16;

    const beatRate = 17 + (i % 3) * 2.2;
    const flap = Math.sin(elapsed * beatRate + b.phase) * 0.82 + 0.18;
    b.leftWingPivot.rotation.z = -flap;
    b.rightWingPivot.rotation.z = flap;
  }

  // 3b. Animate Detailed 3D Birds (Soaring Valley Flocks + Hopping Courtyard Birds)
  const birdPlayerX = context?.playerPos?.x ?? 999;
  const birdPlayerZ = context?.playerPos?.z ?? 999;
  const maxBirdSkyDist = vf
    ? lowQuality
      ? 125
      : isMobile
        ? 165
        : Math.min(240, vf.maxViewDist * 0.95)
    : 320;
  const maxBirdGroundDist = lowQuality ? 38 : isMobile ? 52 : 74;
  for (let i = 0; i < rig.birds.length; i++) {
    const bd = rig.birds[i];
    if (bd.mode === 'sky') {
      const bdVis = isPosInView(
        bd.centerX,
        bd.baseY,
        bd.centerZ,
        Math.max(bd.radiusX, bd.radiusZ) + 4,
        maxBirdSkyDist
      );
      bd.root.visible = bdVis;
      if (!bdVis) continue;

      const t = elapsed * bd.speed + bd.phase;
      // Organic asymmetrical soaring curve with cross-breeze thermal drift
      const nx = bd.centerX + Math.sin(t) * bd.radiusX + Math.cos(t * 0.43 + bd.flapSeed) * (bd.radiusX * 0.18);
      const nz = bd.centerZ + Math.cos(t * 0.85) * bd.radiusZ + Math.sin(t * 1.35 + bd.phase) * (bd.radiusZ * 0.24);
      const ny = bd.baseY + Math.sin(t * 1.1 + bd.flapSeed) * 1.35 + Math.cos(t * 0.55) * 0.55;

      const vx = (Math.cos(t) * bd.radiusX - Math.sin(t * 0.43 + bd.flapSeed) * 0.43 * (bd.radiusX * 0.18)) * bd.speed;
      const vz = (-Math.sin(t * 0.85) * 0.85 * bd.radiusZ + Math.cos(t * 1.35 + bd.phase) * 1.35 * (bd.radiusZ * 0.24)) * bd.speed;
      const vy = (Math.cos(t * 1.1 + bd.flapSeed) * 1.1 * 1.35 - Math.sin(t * 0.55) * 0.55 * 0.55) * bd.speed;

      const ax = (-Math.sin(t) * bd.radiusX - Math.cos(t * 0.43 + bd.flapSeed) * 0.185 * (bd.radiusX * 0.18)) * bd.speed * bd.speed;
      const az = (-Math.cos(t * 0.85) * 0.72 * bd.radiusZ - Math.sin(t * 1.35 + bd.phase) * 1.82 * (bd.radiusZ * 0.24)) * bd.speed * bd.speed;

      const horizSpeedSq = Math.max(0.5, vx * vx + vz * vz);
      const horizSpeed = Math.sqrt(horizSpeedSq);
      // True aerodynamic turn curvature -> natural inward wing bank
      const turnBank = THREE.MathUtils.clamp(((vx * az - vz * ax) / horizSpeedSq) * 0.72, -0.48, 0.48);
      const targetPitch = THREE.MathUtils.clamp(-Math.atan2(vy, horizSpeed) * 0.85, -0.32, 0.32);

      bd.root.position.set(nx, ny, nz);
      bd.root.rotation.y = Math.atan2(vx, vz);
      bd.root.rotation.x = THREE.MathUtils.damp(bd.root.rotation.x, targetPitch, 6.0, delta);
      bd.root.rotation.z = THREE.MathUtils.damp(bd.root.rotation.z, turnBank, 5.5, delta);
      bd.legsGroup.position.y = -0.082;
      bd.legsGroup.rotation.x = 1.25;
      bd.bodyGroup.position.y = 0;
      bd.headGroup.rotation.set(0, 0, 0);

      // Birds flap strongly when climbing and spread wings into smooth thermal glides when coasting/descending
      const wantsClimbFlap = vy > 0.08 || Math.sin(elapsed * 0.65 + bd.flapSeed) > 0.1;
      const targetFold = 0;
      bd.wingFold = THREE.MathUtils.damp(bd.wingFold, targetFold, 8, delta);
      const flapPhase = elapsed * bd.flapRate + bd.flapSeed;
      const flapAmp = bd.species === 'eagle'
        ? (vy > 0.15 ? 0.55 : 0.04)
        : (wantsClimbFlap ? 0.68 : 0.05);

      const innerBeat = Math.sin(flapPhase) * flapAmp + (wantsClimbFlap ? 0.05 : -0.14);
      const outerWhip = Math.sin(flapPhase - 0.68) * (flapAmp * 0.75) + (wantsClimbFlap ? -0.04 : 0.18);
      const rowSweep = wantsClimbFlap ? Math.cos(flapPhase) * 0.12 : 0.22;

      applyBirdWingPose(bd, bd.wingFold, innerBeat, outerWhip, rowSweep);
      bd.tailPivot.rotation.x = (wantsClimbFlap ? 0.06 : 0.15) + Math.sin(elapsed * 2.2 + i) * 0.04;
    } else {
      const bdVis = isPosInView(bd.groundHomeX, 1.0, bd.groundHomeZ, 4.0, maxBirdGroundDist);
      bd.root.visible = bdVis;
      if (!bdVis) {
        if (bd.fleeTimer > 0) bd.fleeTimer = Math.max(0, bd.fleeTimer - delta);
        continue;
      }

      const pDist = Math.hypot(birdPlayerX - bd.root.position.x, birdPlayerZ - bd.root.position.z);
      if (pDist < 2.9 && bd.fleeTimer <= 0) {
        bd.flightDuration = 3.2;
        bd.fleeTimer = 3.2;
        bd.flightCooldown = 10 + (i % 4) * 3.0;
        bd.fleeAngle = Math.atan2(
          bd.root.position.z - birdPlayerZ,
          bd.root.position.x - birdPlayerX
        );
        context?.onBirdChirp?.(bd.species, pDist);
      } else if (bd.fleeTimer <= 0) {
        bd.flightCooldown -= delta;
        if (bd.flightCooldown <= 0) {
          bd.flightDuration = 3.0;
          bd.fleeTimer = 3.0;
          bd.flightCooldown = 11 + (i % 5) * 2.8;
          bd.fleeAngle = bd.walkPhase * 1.4 + bd.phase;
          if (pDist < 22) {
            context?.onBirdChirp?.(bd.species, pDist);
          }
        }
      }

      if (bd.fleeTimer > 0) {
        bd.fleeTimer = Math.max(0, bd.fleeTimer - delta);
        const dur = Math.max(0.5, bd.flightDuration);
        const arcPhase = 1 - bd.fleeTimer / dur;
        const arcY = Math.sin(arcPhase * Math.PI) * 3.0;

        // Smooth closed flight loop departing from and landing cleanly back at the ground spot
        const anchorX = bd.groundHomeX + Math.sin(bd.walkPhase * 0.7) * 0.55;
        const anchorZ = bd.groundHomeZ + Math.cos(bd.walkPhase * 0.55) * 0.45;
        const loopAng = bd.fleeAngle + arcPhase * Math.PI * 2;
        const loopRadMax = 2.1;
        const loopR = Math.sin(arcPhase * Math.PI) * loopRadMax;
        const cx = anchorX + Math.cos(loopAng) * loopR;
        const cz = anchorZ + Math.sin(loopAng) * loopR;

        const dR = Math.PI * Math.cos(arcPhase * Math.PI) * loopRadMax;
        const vx = dR * Math.cos(loopAng) - loopR * Math.PI * 2 * Math.sin(loopAng);
        const vz = dR * Math.sin(loopAng) + loopR * Math.PI * 2 * Math.cos(loopAng);

        const surfY = getNepalSurfaceFloorY(cx, cz) + 0.14;
        bd.root.position.set(cx, surfY + arcY, cz);
        if (vx * vx + vz * vz > 0.001) {
          bd.root.rotation.y = Math.atan2(vx, vz);
        }
        bd.root.rotation.x = THREE.MathUtils.clamp(-Math.cos(arcPhase * Math.PI) * 0.3, -0.34, 0.34);
        bd.root.rotation.z = -0.2 * Math.sin(arcPhase * Math.PI);

        bd.sitBlend = THREE.MathUtils.damp(bd.sitBlend, 0, 14, delta);
        bd.bodyGroup.position.y = 0;
        bd.bodyGroup.rotation.x = 0;
        bd.legsGroup.position.y = -0.082;
        bd.legsGroup.rotation.x = arcY > 0.35 ? 0.95 : 0;
        bd.headGroup.rotation.set(0, 0, 0);

        // Spread wings wide while airborne, smoothly fold shut right as feet touch down
        const landingTouchdown = arcPhase > 0.89 ? 1 : 0;
        bd.wingFold = THREE.MathUtils.damp(bd.wingFold, landingTouchdown, landingTouchdown ? 14 : 18, delta);
        const flapAmp = arcPhase < 0.48 ? 0.78 : 0.48;
        const panicFlap = Math.sin(elapsed * 20 + i) * flapAmp;
        applyBirdWingPose(bd, bd.wingFold, panicFlap, panicFlap * 0.58, 0.08);
        bd.tailPivot.rotation.x = 0.08;
      } else {
        // Alternate naturally between sitting calmly on the ground and taking short hops (wings always folded shut!)
        const restCycle = Math.sin(elapsed * 0.42 + bd.flapSeed);
        const isSitting = restCycle > -0.2;
        bd.sitBlend = THREE.MathUtils.damp(bd.sitBlend, isSitting ? 1 : 0, 5.5, delta);
        bd.wingFold = THREE.MathUtils.damp(bd.wingFold, 1, 14.0, delta);

        const moveWeight = 1 - bd.sitBlend;
        bd.walkPhase += delta * bd.speed * 0.65 * moveWeight;
        const hopT = bd.walkPhase;
        const hx = bd.groundHomeX + Math.sin(hopT * 0.7) * 0.55;
        const hz = bd.groundHomeZ + Math.cos(hopT * 0.55) * 0.45;
        const hopBounce =
          moveWeight > 0.2 && Math.sin(elapsed * 5.2 + i) > 0.72
            ? Math.sin(elapsed * 16 + i) * 0.065 * moveWeight
            : 0;

        bd.root.position.set(hx, getNepalSurfaceFloorY(hx, hz) + 0.14 + Math.max(0, hopBounce), hz);
        bd.root.rotation.y = Math.atan2(Math.cos(hopT * 0.7) * 0.7, -Math.sin(hopT * 0.55) * 0.55);
        bd.root.rotation.x = 0;
        bd.root.rotation.z = 0;

        // Tuck belly down onto folded legs when sitting, rise naturally when hopping
        bd.bodyGroup.position.y = -0.052 * bd.sitBlend;
        bd.bodyGroup.rotation.x = 0.05 * bd.sitBlend;
        bd.legsGroup.position.y = -0.082 + 0.044 * bd.sitBlend;
        bd.legsGroup.rotation.x = 0.48 * bd.sitBlend;

        const lookYaw = Math.sin(elapsed * 1.4 + bd.flapSeed) * 0.35 * bd.sitBlend;
        const peck = Math.sin(elapsed * 3.2 + bd.flapSeed);
        bd.headGroup.rotation.y = lookYaw;
        bd.headGroup.rotation.x = peck > 0.48 ? (peck - 0.48) * 0.85 : 0;

        // Fold wings tightly shut flush along back & ribs like real-life perched birds
        applyBirdWingPose(bd, bd.wingFold, 0, 0, 0);
        bd.tailPivot.rotation.x = -0.04 * bd.sitBlend;
      }
    }
  }

  // 3c. Animate Nepal Police Station & Patrol Cruiser (Lights, Siren State, Bridge-Smart Chase AI & Capture)
  const pol = rig.police;
  updateNepalPoliceStation(rig.policeStation, elapsed, delta, isNightOrDusk, pol.wantedTimer > 0);
  if (pol.caughtCooldown > 0) pol.caughtCooldown = Math.max(0, pol.caughtCooldown - delta);
  const pX = context?.playerPos?.x ?? pol.homeX;
  const pY = context?.playerPos?.y ?? 0;
  const pZ = context?.playerPos?.z ?? pol.homeZ;
  const riverMidX = 42.0;

  if (pol.wantedTimer > 0) {
    const distToPlayer = Math.hypot(pX - pol.x, pZ - pol.z);
    const farOrFlying = pY > 5.5 || distToPlayer > 220;
    pol.wantedTimer = Math.max(0, pol.wantedTimer - delta * (farOrFlying ? 2.0 : 1.0));

    // Strobe Red/Blue Police Lightbar & Grille Wig-Wag LEDs alternating rapidly
    const strobeSign = Math.sin(elapsed * 20) >= 0;
    pol.redBeaconMat.emissiveIntensity = strobeSign ? 3.5 : 0.25;
    pol.blueBeaconMat.emissiveIntensity = strobeSign ? 0.25 : 3.5;
    pol.grilleRedMat.emissiveIntensity = strobeSign ? 0.3 : 3.2;
    pol.grilleBlueMat.emissiveIntensity = strobeSign ? 3.2 : 0.3;
    pol.redHalo.visible = strobeSign;
    pol.blueHalo.visible = !strobeSign;

    // Wait cleanly outside main front gate if player hides indoors
    const insideHouse = Math.abs(pX) < 8.5 && pZ > -6.5 && pZ < 5.0;
    let aimX = insideHouse ? 0 : pX;
    let aimZ = insideHouse ? 10.6 : pZ;

    // Route neatly across nearest Khola River highway bridge (z=-36, z=13.8, or z=56) when crossing banks
    const polEastOfRiver = pol.x > riverMidX + 2.5;
    const aimEastOfRiver = aimX > riverMidX + 2.5;
    const polWestOfRiver = pol.x < riverMidX - 2.5;
    const aimWestOfRiver = aimX < riverMidX - 2.5;
    if ((polEastOfRiver && aimWestOfRiver) || (polWestOfRiver && aimEastOfRiver)) {
      const bridgeZs = [-36.0, 13.8, 56.0];
      let bestZ = 13.8;
      let bestDist = Infinity;
      for (const bz of bridgeZs) {
        const d = Math.abs(pol.z - bz) + Math.abs(aimZ - bz) * 0.5;
        if (d < bestDist) {
          bestDist = d;
          bestZ = bz;
        }
      }
      aimX = riverMidX;
      aimZ = bestZ;
    }

    const dx = aimX - pol.x;
    const dz = aimZ - pol.z;
    const wpDist = Math.hypot(dx, dz);
    const desiredYaw = Math.atan2(dx, dz);
    let diffYaw = desiredYaw - pol.yaw;
    while (diffYaw > Math.PI) diffYaw -= Math.PI * 2;
    while (diffYaw < -Math.PI) diffYaw += Math.PI * 2;

    if (wpDist > 1.2) {
      pol.yaw += THREE.MathUtils.clamp(diffYaw, -delta * 3.4, delta * 3.4);
      const maxChaseSpd = wpDist > 12 ? 14.5 : wpDist > 4 ? 9.5 : 5.4;
      pol.speed = THREE.MathUtils.damp(pol.speed, maxChaseSpd, 4.0, delta);
    } else {
      pol.speed = THREE.MathUtils.damp(pol.speed, 0, 6.0, delta);
    }
    pol.driverHead.rotation.y = THREE.MathUtils.clamp(diffYaw * 0.45, -0.35, 0.35);

    const nextPX = THREE.MathUtils.clamp(pol.x + Math.sin(pol.yaw) * pol.speed * delta, -345, 385);
    const nextPZ = THREE.MathUtils.clamp(pol.z + Math.cos(pol.yaw) * pol.speed * delta, -195, 185);
    // Keep police cruiser from driving straight inside house/shop/office/police station walls
    const blockedInsideHouse = Math.abs(nextPX) < 9.5 && nextPZ > -7.2 && nextPZ < 5.8;
    const blockedStation = nextPX > 65.8 && nextPX < 75.2 && nextPZ > 0.6 && nextPZ < 6.4;
    if (!blockedInsideHouse && !blockedStation) {
      pol.x = nextPX;
      pol.z = nextPZ;
    } else {
      pol.speed = 0;
    }

    // Check Police Capture (on ground near cruiser & not hiding inside house)
    if (
      !insideHouse &&
      pol.caughtCooldown <= 0 &&
      distToPlayer < 2.45 &&
      pY < 2.0 &&
      (context?.playerSpeed ?? 0) < 5.2
    ) {
      pol.wantedTimer = 0;
      pol.caughtCooldown = 5.5;
      pol.speed = 0;
      context?.onPoliceCatchPlayer?.(pol.x, pol.z);
    }
  } else {
    pol.redBeaconMat.emissiveIntensity = isNightOrDusk ? 0.65 : 0;
    pol.blueBeaconMat.emissiveIntensity = isNightOrDusk ? 0.65 : 0;
    pol.grilleRedMat.emissiveIntensity = isNightOrDusk ? 0.45 : 0;
    pol.grilleBlueMat.emissiveIntensity = isNightOrDusk ? 0.45 : 0;
    pol.redHalo.visible = false;
    pol.blueHalo.visible = false;
    pol.driverHead.rotation.y = Math.sin(elapsed * 0.8) * 0.12;

    const homeDist = Math.hypot(pol.homeX - pol.x, pol.homeZ - pol.z);
    if (homeDist > 1.2 && pol.caughtCooldown <= 2.5) {
      let retX = pol.homeX;
      let retZ = pol.homeZ;
      if (pol.x < riverMidX - 2.5 && pol.homeX > riverMidX + 2.5) {
        retX = riverMidX;
        retZ = 13.8;
      } else if (pol.z > 10.6 || Math.abs(pol.x - pol.homeX) > 2.2) {
        retX = pol.homeX;
        retZ = 11.4;
      }
      const dx = retX - pol.x;
      const dz = retZ - pol.z;
      const desiredYaw = Math.atan2(dx, dz);
      let diffYaw = desiredYaw - pol.yaw;
      while (diffYaw > Math.PI) diffYaw -= Math.PI * 2;
      while (diffYaw < -Math.PI) diffYaw += Math.PI * 2;
      pol.yaw += THREE.MathUtils.clamp(diffYaw, -delta * 2.8, delta * 2.8);

      let trafficBlocking = false;
      const fwdX = Math.sin(pol.yaw);
      const fwdZ = Math.cos(pol.yaw);
      for (let vi = 0; vi < rig.vehicles.length; vi++) {
        const veh = rig.vehicles[vi];
        const vx = veh.x - pol.x;
        const vz = veh.z - pol.z;
        const aheadDist = vx * fwdX + vz * fwdZ;
        const sideDist = Math.abs(vx * fwdZ - vz * fwdX);
        if (aheadDist > 0.2 && aheadDist < 5.5 && sideDist < 2.1) {
          trafficBlocking = true;
          break;
        }
      }

      pol.speed = THREE.MathUtils.damp(pol.speed, trafficBlocking ? 0 : 6.2, trafficBlocking ? 7.5 : 3.0, delta);
      pol.x += fwdX * pol.speed * delta;
      pol.z += fwdZ * pol.speed * delta;
    } else {
      pol.speed = THREE.MathUtils.damp(pol.speed, 0, 6.0, delta);
      let diffYaw = pol.homeYaw - pol.yaw;
      while (diffYaw > Math.PI) diffYaw -= Math.PI * 2;
      while (diffYaw < -Math.PI) diffYaw += Math.PI * 2;
      pol.yaw += THREE.MathUtils.clamp(diffYaw, -delta * 2.4, delta * 2.4);
    }
  }
  const polVis = pol.wantedTimer > 0 || isPosInView(pol.x, 1.0, pol.z, 3.4, maxVehDist);
  pol.group.visible = polVis;
  if (polVis) {
    pol.group.position.set(pol.x, getNepalSurfaceFloorY(pol.x, pol.z), pol.z);
    pol.group.rotation.y = pol.yaw;
    animateCarWheels(pol.carRig, pol.speed, delta, isNightOrDusk || pol.wantedTimer > 0);
  }

  // 4. Streetlamp frustum/distance culling + dusk/night glow, warm asphalt light pools & 2 pooled dynamic PointLights
  const showLamps = isNightOrDusk && !(vf?.enclosedIndoor ?? false);
  const bulbEmissive = isNightOrDusk ? 2.5 : 0;
  for (let i = 0; i < rig.streetLampGlows.length; i++) {
    rig.streetLampGlows[i].emissiveIntensity = bulbEmissive;
  }
  const px = context?.playerPos?.x ?? 0;
  const pz = context?.playerPos?.z ?? 12;
  let nearestIdx1 = -1;
  let nearestIdx2 = -1;
  let nearestD1 = Infinity;
  let nearestD2 = Infinity;
  for (let i = 0; i < rig.streetLampPools.length; i++) {
    const lampRoot = rig.streetLampRoots[i];
    const lampVis = !lampRoot || isPosInView(lampRoot.x, 1.8, lampRoot.z, 2.2, maxLampDist);
    if (lampRoot) lampRoot.group.visible = lampVis;
    const item = rig.streetLampPools[i];
    if (!showLamps || !lampVis) {
      item.poolMesh.visible = false;
      continue;
    }
    const d = Math.hypot(item.bulbX - px, item.bulbZ - pz);
    const poolVis = d < maxLampPoolDist;
    item.poolMesh.visible = poolVis;
    if (poolVis) {
      item.poolMat.opacity = 0.24 * Math.max(0.25, 1 - d / maxLampPoolDist);
    }
    if (d < nearestD1) {
      nearestD2 = nearestD1;
      nearestIdx2 = nearestIdx1;
      nearestD1 = d;
      nearestIdx1 = i;
    } else if (d < nearestD2) {
      nearestD2 = d;
      nearestIdx2 = i;
    }
  }
  const nearestIndices = [nearestIdx1, nearestIdx2];
  const nearestDists = [nearestD1, nearestD2];
  for (let i = 0; i < rig.streetLampLights.length; i++) {
    const l = rig.streetLampLights[i];
    const idx = nearestIndices[i];
    const dist = nearestDists[i];
    const fade = THREE.MathUtils.clamp(1 - (dist - 8) / 18, 0, 1);
    if (showLamps && idx >= 0 && rig.streetLampPools[idx] && fade > 0.02) {
      l.position.set(rig.streetLampPools[idx].bulbX, 3.35, rig.streetLampPools[idx].bulbZ);
      l.intensity = 1.15 * fade;
      l.visible = true;
    } else {
      l.intensity = 0;
      l.visible = false;
    }
  }
}
