import * as THREE from 'three';
import type { HouseLevel } from '../types';
import { getHouseBounds } from './house';
import { ProceduralMaterialLibrary } from './materials';
import { NEIGHBOR_SPECS } from './neighbors';
import { getNepalSurfaceFloorY } from './nepalWorld';

export interface SnowSystemOptions {
  scene: THREE.Scene;
  mats: ProceduralMaterialLibrary;
  isSoftwareGl: boolean;
  isTouchDevice: boolean;
  skipObjects?: THREE.Object3D[];
  getSkipObjects?: () => THREE.Object3D[];
}

export interface SnowUpdateParams {
  isSnowy: boolean;
  enclosedIndoor: boolean;
  showFullHouseExterior: boolean;
  level: HouseLevel;
  focusX: number;
  focusY: number;
  focusZ: number;
  shelterMinX: number;
  shelterMaxX: number;
  shelterMinZ: number;
  shelterMaxZ: number;
  elapsed: number;
  delta: number;
}

export interface SnowWeatherSystem {
  update: (params: SnowUpdateParams) => number;
  resetSnapshots: () => void;
  dispose: () => void;
}

function createSnowPatchTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f8fbff';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 20; i++) {
      const cx = (i * 47 + 13) % size;
      const cy = (i * 71 + 19) % size;
      const r = 14 + (i % 4) * 8;
      const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, r);
      grad.addColorStop(0, i % 2 === 0 ? 'rgba(255,255,255,0.92)' : 'rgba(219,234,254,0.38)');
      grad.addColorStop(1, 'rgba(248,251,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 140; i++) {
      const sx = (i * 53 + 7) % size;
      const sy = (i * 89 + 23) % size;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.95)' : 'rgba(203,218,240,0.32)';
      ctx.fillRect(sx, sy, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.5, 1.5);
  tex.needsUpdate = true;
  return tex;
}

function createSnowflakeSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 1, half, half, half - 2);
    grad.addColorStop(0, 'rgba(255,255,255,1.0)');
    grad.addColorStop(0.32, 'rgba(244,249,255,0.92)');
    grad.addColorStop(0.68, 'rgba(220,236,255,0.36)');
    grad.addColorStop(1, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    for (let a = 0; a < 6; a++) {
      const ang = (a / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(half, half);
      ctx.lineTo(half + Math.cos(ang) * 16, half + Math.sin(ang) * 16);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildFrontYardSnowman(snowMat: THREE.MeshStandardMaterial): {
  group: THREE.Group;
  disposables: { geo: THREE.BufferGeometry[]; mat: THREE.Material[] };
} {
  const group = new THREE.Group();
  group.position.set(12.2, 0, 8.8);
  group.rotation.y = -0.45;

  const geo: THREE.BufferGeometry[] = [];
  const mat: THREE.Material[] = [];
  const tg = <T extends THREE.BufferGeometry>(g: T): T => {
    geo.push(g);
    return g;
  };
  const tm = <T extends THREE.Material>(m: T): T => {
    mat.push(m);
    return m;
  };

  const coalMat = tm(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72 }));
  const carrotMat = tm(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.58 }));
  const scarfMat = tm(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.85 }));
  const hatMat = tm(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6 }));
  const stickMat = tm(new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.88 }));

  // Soft snow cushion base under snowman only
  const mound = new THREE.Mesh(tg(new THREE.SphereGeometry(1.05, 16, 10)), snowMat);
  mound.scale.set(1.25, 0.14, 1.15);
  mound.position.y = 0.01;
  mound.receiveShadow = true;
  group.add(mound);

  const baseBall = new THREE.Mesh(tg(new THREE.SphereGeometry(0.54, 18, 14)), snowMat);
  baseBall.position.y = 0.52;
  baseBall.castShadow = true;
  baseBall.receiveShadow = true;
  group.add(baseBall);

  const midBall = new THREE.Mesh(tg(new THREE.SphereGeometry(0.4, 18, 14)), snowMat);
  midBall.position.y = 1.22;
  midBall.castShadow = true;
  midBall.receiveShadow = true;
  group.add(midBall);

  const headBall = new THREE.Mesh(tg(new THREE.SphereGeometry(0.3, 18, 14)), snowMat);
  headBall.position.y = 1.76;
  headBall.castShadow = true;
  group.add(headBall);

  const eyeG = tg(new THREE.SphereGeometry(0.034, 10, 8));
  for (const sx of [-0.1, 0.1]) {
    const eye = new THREE.Mesh(eyeG, coalMat);
    eye.position.set(sx, 1.82, 0.26);
    group.add(eye);
  }
  const btnG = tg(new THREE.SphereGeometry(0.042, 10, 8));
  for (let i = 0; i < 3; i++) {
    const btn = new THREE.Mesh(btnG, coalMat);
    btn.position.set(0, 1.37 - i * 0.15, 0.37 - Math.abs(i - 1) * 0.02);
    group.add(btn);
  }

  const nose = new THREE.Mesh(tg(new THREE.ConeGeometry(0.046, 0.25, 10)), carrotMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 1.75, 0.37);
  group.add(nose);

  const scarfRing = new THREE.Mesh(tg(new THREE.TorusGeometry(0.27, 0.064, 10, 20)), scarfMat);
  scarfRing.rotation.x = Math.PI / 2;
  scarfRing.position.y = 1.52;
  group.add(scarfRing);
  const scarfTail = new THREE.Mesh(tg(new THREE.BoxGeometry(0.13, 0.4, 0.05)), scarfMat);
  scarfTail.position.set(0.15, 1.32, 0.28);
  scarfTail.rotation.z = -0.22;
  group.add(scarfTail);

  const brim = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.31, 0.33, 0.05, 16)), hatMat);
  brim.position.y = 2.01;
  group.add(brim);
  const crown = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.19, 0.21, 0.32, 16)), hatMat);
  crown.position.y = 2.19;
  group.add(crown);
  const ribbon = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.213, 0.213, 0.065, 16)), scarfMat);
  ribbon.position.y = 2.07;
  group.add(ribbon);

  const armG = tg(new THREE.CylinderGeometry(0.021, 0.03, 0.64, 6));
  const leftArm = new THREE.Mesh(armG, stickMat);
  leftArm.position.set(-0.53, 1.3, 0.02);
  leftArm.rotation.z = 1.08;
  group.add(leftArm);
  const rightArm = new THREE.Mesh(armG, stickMat);
  rightArm.position.set(0.53, 1.3, 0.02);
  rightArm.rotation.z = -1.08;
  group.add(rightArm);

  group.visible = false;
  return { group, disposables: { geo, mat } };
}

/**
 * Builds subtle scattered organic snow patches across selected spots on the ground
 * (leaves green grass, brick sidewalks, road & hills natural and visible!).
 */
function buildGroundSnowPatches(
  patchGeo: THREE.BufferGeometry,
  snowMat: THREE.MeshStandardMaterial
): THREE.Group {
  const group = new THREE.Group();
  // [x, z, radiusX, radiusZ, height, rotY]
  const spots: Array<[number, number, number, number, number, number]> = [
    // Subtle yard edges & lawn corners around Shanti Nivas (never covering the whole yard or road)
    [-8.6, 8.8, 1.15, 0.72, 0.065, 0.4],
    [6.1, 8.6, 1.05, 0.68, 0.06, -0.35],
    [-11.2, 6.4, 1.25, 0.78, 0.07, 0.25],
    [10.8, 6.5, 1.1, 0.7, 0.06, -0.5],
    [13.4, 8.4, 1.15, 0.72, 0.06, 0.3],
    [-13.0, 9.0, 1.0, 0.64, 0.055, -0.25],
    // Around neighbor yards & grass lawn edges across the street
    [-19.2, 19.6, 1.35, 0.82, 0.07, 0.3],
    [-11.5, 20.4, 1.15, 0.72, 0.06, -0.4],
    [-5.8, 19.8, 1.2, 0.74, 0.06, 0.2],
    [4.4, 20.2, 1.25, 0.76, 0.065, 0.15],
    [12.6, 19.8, 1.35, 0.85, 0.07, -0.3],
    [20.8, 20.2, 1.2, 0.74, 0.06, 0.45],
    [-24.2, 8.4, 1.3, 0.82, 0.065, 0.22],
    [25.6, 8.2, 1.28, 0.8, 0.065, -0.32],
    // Near Himalayan Stupa meadow & gentle hillside accents
    [-20.5, -14.8, 1.65, 1.05, 0.08, 0.4],
    [-28.4, -15.2, 1.55, 0.95, 0.075, -0.28],
    [-14.5, -24.5, 2.0, 1.25, 0.09, 0.18],
    [8.5, -26.0, 2.15, 1.3, 0.095, -0.35],
    [-38.0, -28.0, 2.25, 1.35, 0.095, 0.5],
    [36.0, -32.0, 2.1, 1.3, 0.09, -0.4],
    [-32.0, 28.0, 1.6, 1.0, 0.075, 0.2],
    [34.0, 26.0, 1.65, 1.05, 0.08, -0.25],
    [0.0, -14.5, 1.45, 0.88, 0.07, 0.1],
  ];

  for (const [x, z, rx, rz, h, rotY] of spots) {
    const gy = getNepalSurfaceFloorY(x, z);
    const patch = new THREE.Mesh(patchGeo, snowMat);
    patch.position.set(x, gy - 0.012, z);
    patch.rotation.y = rotY;
    patch.scale.set(rx, h, rz);
    patch.receiveShadow = true;
    group.add(patch);
  }
  group.visible = false;
  return group;
}

/**
 * Adds light patchy snow drifts resting flush on a pitched gable roof slope,
 * leaving most of the colorful roof tiles visible underneath.
 */
function addPitchedRoofSnowPatches(
  parent: THREE.Group,
  patchGeo: THREE.BufferGeometry,
  snowMat: THREE.MeshStandardMaterial,
  roofW: number,
  halfSpanZ: number,
  roofRise: number,
  eavesY: number,
  topSurfaceOffset: number,
  centerX = 0,
  centerZ = 0
): void {
  const slopeLen = Math.hypot(halfSpanZ, roofRise);
  const slopeAng = Math.atan2(roofRise, halfSpanZ);

  // Delicate partial snow dusting along sections of the ridge (not solid edge-to-edge)
  const ridgePatches: Array<[number, number]> = [
    [-roofW * 0.28, roofW * 0.16],
    [roofW * 0.18, roofW * 0.14],
  ];
  for (const [rx, rLen] of ridgePatches) {
    const cap = new THREE.Mesh(patchGeo, snowMat);
    cap.position.set(centerX + rx, eavesY + roofRise + 0.13, centerZ);
    cap.scale.set(rLen, 0.075, 0.28);
    cap.receiveShadow = true;
    parent.add(cap);
  }

  // Scattered organic snow patches on front (+1) and back (-1) slopes
  [-1, 1].forEach((side) => {
    const slopeGrp = new THREE.Group();
    slopeGrp.position.set(centerX, eavesY + roofRise / 2, centerZ + side * (halfSpanZ / 2));
    slopeGrp.rotation.x = side * slopeAng;

    const slopePatches: Array<[number, number, number, number, number]> =
      side === 1
        ? [
            [-roofW * 0.3, -slopeLen * 0.18, roofW * 0.13, slopeLen * 0.14, 0.055],
            [roofW * 0.26, slopeLen * 0.1, roofW * 0.15, slopeLen * 0.16, 0.06],
            [-roofW * 0.08, slopeLen * 0.26, roofW * 0.11, slopeLen * 0.1, 0.05],
          ]
        : [
            [-roofW * 0.24, slopeLen * 0.12, roofW * 0.14, slopeLen * 0.15, 0.06],
            [roofW * 0.22, -slopeLen * 0.16, roofW * 0.12, slopeLen * 0.13, 0.055],
            [roofW * 0.02, slopeLen * 0.28, roofW * 0.1, slopeLen * 0.09, 0.05],
          ];

    for (const [px, pz, sx, sz, sy] of slopePatches) {
      const p = new THREE.Mesh(patchGeo, snowMat);
      p.position.set(px, topSurfaceOffset + sy * 0.16, pz);
      p.scale.set(sx, sy, sz);
      p.rotation.y = (px * 0.17 + side * 0.35);
      p.receiveShadow = true;
      slopeGrp.add(p);
    }

    parent.add(slopeGrp);
  });
}

function buildPlayerHouseRoofSnow(
  level: HouseLevel,
  patchGeo: THREE.BufferGeometry,
  snowMat: THREE.MeshStandardMaterial
): THREE.Group {
  const group = new THREE.Group();
  const bounds = getHouseBounds(level);
  const houseW = bounds.maxX - bounds.minX;
  const houseD = bounds.maxZ - bounds.minZ;
  const centerX = (bounds.minX + bounds.maxX) / 2;
  const centerZ = (bounds.minZ + bounds.maxZ) / 2;
  const wallH = 2.9;
  const eavesY = wallH + 0.14;
  const roofRise = 2.35;
  const halfSpanZ = (houseD + 1.05) / 2;
  const roofFullW = houseW + 1.15;

  addPitchedRoofSnowPatches(
    group,
    patchGeo,
    snowMat,
    roofFullW,
    halfSpanZ,
    roofRise,
    eavesY,
    0.08,
    centerX,
    centerZ
  );

  // Subtle snow patch on one corner of the front porch canopy
  const porchPatch = new THREE.Mesh(patchGeo, snowMat);
  porchPatch.position.set(centerX - 0.72, 2.74, bounds.maxZ + 0.72);
  porchPatch.rotation.x = 0.22;
  porchPatch.scale.set(0.68, 0.05, 0.36);
  group.add(porchPatch);

  group.visible = false;
  return group;
}

function buildWorldRoofSnow(
  patchGeo: THREE.BufferGeometry,
  snowMat: THREE.MeshStandardMaterial
): THREE.Group {
  const group = new THREE.Group();

  // All 5 neighbor houses (exact dimensions matching neighbors.ts)
  const nHalfW = 5.4;
  const nHalfD = 3.9;
  const nWallH = 2.75;
  const nEavesY = nWallH + 0.14;
  const nRoofRise = 1.95;
  const nHalfSpanZ = nHalfD + 0.48;
  const nRoofW = nHalfW * 2 + 0.95;

  for (const spec of NEIGHBOR_SPECS) {
    const nGrp = new THREE.Group();
    nGrp.position.set(spec.centerX, 0, spec.centerZ);
    nGrp.rotation.y = spec.rotY;

    addPitchedRoofSnowPatches(
      nGrp,
      patchGeo,
      snowMat,
      nRoofW,
      nHalfSpanZ,
      nRoofRise,
      nEavesY,
      0.075
    );

    // Small patch on porch canopy edge
    const pPatch = new THREE.Mesh(patchGeo, snowMat);
    pPatch.position.set(0.62, 2.61, nHalfD + 0.56);
    pPatch.rotation.x = 0.25;
    pPatch.scale.set(0.62, 0.048, 0.32);
    nGrp.add(pPatch);

    group.add(nGrp);
  }

  // Dream Mart flat roof subtle corner patches (-15.6, 0, 4.6), top y=3.36
  const shopSpots: Array<[number, number, number, number]> = [
    [-1.4, -1.2, 1.15, 0.85],
    [1.3, 0.9, 1.0, 0.72],
    [-0.5, 1.5, 0.85, 0.58],
  ];
  for (const [ox, oz, rx, rz] of shopSpots) {
    const p = new THREE.Mesh(patchGeo, snowMat);
    p.position.set(-15.6 + ox, 3.36, 4.6 + oz);
    p.scale.set(rx, 0.055, rz);
    group.add(p);
  }

  // Skyline Office flat roof subtle corner patches (18.5, 0, 4.2), top y=3.41
  const officeSpots: Array<[number, number, number, number]> = [
    [-1.8, -1.1, 1.25, 0.9],
    [1.5, 0.8, 1.1, 0.78],
    [0.2, -1.5, 0.95, 0.62],
  ];
  for (const [ox, oz, rx, rz] of officeSpots) {
    const p = new THREE.Mesh(patchGeo, snowMat);
    p.position.set(18.5 + ox, 3.41, 4.2 + oz);
    p.scale.set(rx, 0.055, rz);
    group.add(p);
  }

  group.visible = false;
  return group;
}

export function createSnowWeatherSystem(options: SnowSystemOptions): SnowWeatherSystem {
  const { scene, isSoftwareGl, isTouchDevice } = options;

  const snowPatchTex = createSnowPatchTexture();
  const snowflakeTex = createSnowflakeSpriteTexture();

  // Layer 1: Dense Mid/Far Swirling Snowfall
  const farCount = isSoftwareGl ? 420 : isTouchDevice ? 850 : 1800;
  const farPos = new Float32Array(farCount * 3);
  const farX = new Float32Array(farCount);
  const farY = new Float32Array(farCount);
  const farZ = new Float32Array(farCount);
  const farSpeed = new Float32Array(farCount);
  const farPhase = new Float32Array(farCount);
  for (let i = 0; i < farCount; i++) {
    farX[i] = (Math.random() - 0.5) * 56;
    farY[i] = Math.random() * 24;
    farZ[i] = (Math.random() - 0.5) * 56;
    farSpeed[i] = 1.6 + Math.random() * 2.1;
    farPhase[i] = Math.random() * Math.PI * 2;
  }
  const farGeo = new THREE.BufferGeometry();
  farGeo.setAttribute('position', new THREE.BufferAttribute(farPos, 3));
  const farMat = new THREE.PointsMaterial({
    map: snowflakeTex,
    color: 0xffffff,
    size: 0.34,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const farPoints = new THREE.Points(farGeo, farMat);
  farPoints.visible = false;
  farPoints.frustumCulled = false;
  scene.add(farPoints);

  // Layer 2: Large Fluffy Foreground Snowflakes
  const nearCount = isSoftwareGl ? 85 : isTouchDevice ? 160 : 320;
  const nearPos = new Float32Array(nearCount * 3);
  const nearX = new Float32Array(nearCount);
  const nearY = new Float32Array(nearCount);
  const nearZ = new Float32Array(nearCount);
  const nearSpeed = new Float32Array(nearCount);
  const nearPhase = new Float32Array(nearCount);
  for (let i = 0; i < nearCount; i++) {
    nearX[i] = (Math.random() - 0.5) * 24;
    nearY[i] = Math.random() * 14;
    nearZ[i] = (Math.random() - 0.5) * 24;
    nearSpeed[i] = 2.0 + Math.random() * 1.6;
    nearPhase[i] = Math.random() * Math.PI * 2;
  }
  const nearGeo = new THREE.BufferGeometry();
  nearGeo.setAttribute('position', new THREE.BufferAttribute(nearPos, 3));
  const nearMat = new THREE.PointsMaterial({
    map: snowflakeTex,
    color: 0xf8fcff,
    size: 0.58,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const nearPoints = new THREE.Points(nearGeo, nearMat);
  nearPoints.visible = false;
  nearPoints.frustumCulled = false;
  scene.add(nearPoints);

  // Layer 3: Subtle Shimmering Snow Sparkles
  const sparkleCount = isSoftwareGl ? 45 : isTouchDevice ? 90 : 170;
  const sparklePos = new Float32Array(sparkleCount * 3);
  const sparkleOx = new Float32Array(sparkleCount);
  const sparkleOz = new Float32Array(sparkleCount);
  for (let i = 0; i < sparkleCount; i++) {
    sparkleOx[i] = (Math.random() - 0.5) * 30;
    sparkleOz[i] = (Math.random() - 0.5) * 30;
    sparklePos[i * 3] = sparkleOx[i];
    sparklePos[i * 3 + 1] = 0.08 + Math.random() * 0.14;
    sparklePos[i * 3 + 2] = sparkleOz[i];
  }
  const sparkleGeo = new THREE.BufferGeometry();
  sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sparklePos, 3));
  const sparkleMat = new THREE.PointsMaterial({
    map: snowflakeTex,
    color: 0xffffff,
    size: 0.22,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const sparklePoints = new THREE.Points(sparkleGeo, sparkleMat);
  sparklePoints.visible = false;
  sparklePoints.frustumCulled = false;
  scene.add(sparklePoints);

  // Shared soft white snow material for localized patches, roof snow caps & snowman
  const snowPatchMat = new THREE.MeshStandardMaterial({
    color: 0xf8fbff,
    map: snowPatchTex,
    emissive: 0xdbeafe,
    emissiveIntensity: 0.1,
    roughness: 0.9,
    metalness: 0.01,
    transparent: true,
    opacity: 0,
  });
  const snowmanSnowMat = new THREE.MeshStandardMaterial({
    color: 0xf7fbff,
    map: snowPatchTex,
    emissive: 0xdbeafe,
    emissiveIntensity: 0.08,
    roughness: 0.88,
    metalness: 0.02,
  });

  const patchGeo = new THREE.SphereGeometry(1, 14, 8);
  const groundPatches = buildGroundSnowPatches(patchGeo, snowPatchMat);
  const worldRoofSnow = buildWorldRoofSnow(patchGeo, snowPatchMat);
  let builtPlayerRoofLevel: HouseLevel = 1;
  let playerRoofSnow = buildPlayerHouseRoofSnow(builtPlayerRoofLevel, patchGeo, snowPatchMat);
  const snowman = buildFrontYardSnowman(snowmanSnowMat);

  scene.add(groundPatches, worldRoofSnow, playerRoofSnow, snowman.group);

  let snowFactor = 0;

  const update = (p: SnowUpdateParams): number => {
    snowFactor = THREE.MathUtils.damp(
      snowFactor,
      p.isSnowy ? 1 : 0,
      p.isSnowy ? 1.8 : 2.2,
      p.delta
    );
    if (snowFactor < 0.008 && !p.isSnowy) snowFactor = 0;

    // Rebuild player house roof snow if level changed
    if (p.level !== builtPlayerRoofLevel) {
      scene.remove(playerRoofSnow);
      builtPlayerRoofLevel = p.level;
      playerRoofSnow = buildPlayerHouseRoofSnow(builtPlayerRoofLevel, patchGeo, snowPatchMat);
      scene.add(playerRoofSnow);
    }

    // Localized snow patches, light roof snow & snowman appear ONLY during snowfall
    const showSnowDeposits = snowFactor > 0.015;
    snowPatchMat.opacity = Math.min(0.94, snowFactor * 1.05);
    groundPatches.visible = showSnowDeposits;
    worldRoofSnow.visible = showSnowDeposits;
    playerRoofSnow.visible = showSnowDeposits && p.showFullHouseExterior && !p.enclosedIndoor;
    snowman.group.visible = showSnowDeposits && !p.enclosedIndoor;

    const showSnowAir = (p.isSnowy || snowFactor > 0.12) && !p.enclosedIndoor;
    farPoints.visible = showSnowAir;
    nearPoints.visible = showSnowAir;
    sparklePoints.visible = showSnowDeposits && !p.enclosedIndoor && p.focusY < 8.5;

    if (showSnowAir) {
      const alphaScale = THREE.MathUtils.clamp(snowFactor * 1.15, 0.25, 1);
      farMat.opacity = 0.92 * alphaScale;
      nearMat.opacity = 0.96 * alphaScale;

      const windX = 1.45 + Math.sin(p.elapsed * 0.31) * 0.85;
      const windZ = 0.55 + Math.cos(p.elapsed * 0.27) * 0.45;
      const groundWrapY = Math.max(0.04, p.focusY - 2.0);

      const fAttr = farGeo.getAttribute('position') as THREE.BufferAttribute;
      const fArr = fAttr.array as Float32Array;
      const fMinX = p.focusX - 28;
      const fMinZ = p.focusZ - 28;
      const fTopY = p.focusY + 21;
      for (let i = 0; i < farCount; i++) {
        const sway = Math.sin(p.elapsed * 1.3 + farPhase[i]) * 0.95;
        let sx = farX[i] + (windX + sway) * p.delta;
        let sy = farY[i] - farSpeed[i] * p.delta;
        let sz = farZ[i] + (windZ + Math.cos(p.elapsed * 1.1 + farPhase[i]) * 0.65) * p.delta;

        sx = fMinX + ((((sx - fMinX) % 56) + 56) % 56);
        sz = fMinZ + ((((sz - fMinZ) % 56) + 56) % 56);

        const inShelter =
          sx >= p.shelterMinX && sx <= p.shelterMaxX && sz >= p.shelterMinZ && sz <= p.shelterMaxZ;
        const stopY = inShelter ? Math.max(3.7, groundWrapY) : groundWrapY;
        if (sy < stopY) sy = fTopY - Math.random() * 3.0;

        farX[i] = sx;
        farY[i] = sy;
        farZ[i] = sz;

        const vi = i * 3;
        if (inShelter && !p.showFullHouseExterior) {
          fArr[vi] = 0;
          fArr[vi + 1] = -80;
          fArr[vi + 2] = 0;
        } else {
          fArr[vi] = sx;
          fArr[vi + 1] = sy;
          fArr[vi + 2] = sz;
        }
      }
      fAttr.needsUpdate = true;

      const nAttr = nearGeo.getAttribute('position') as THREE.BufferAttribute;
      const nArr = nAttr.array as Float32Array;
      const nMinX = p.focusX - 12;
      const nMinZ = p.focusZ - 12;
      const nTopY = p.focusY + 11.5;
      for (let i = 0; i < nearCount; i++) {
        const sway = Math.sin(p.elapsed * 1.8 + nearPhase[i]) * 1.35;
        let sx = nearX[i] + (windX * 1.15 + sway) * p.delta;
        let sy = nearY[i] - nearSpeed[i] * p.delta;
        let sz = nearZ[i] + (windZ + Math.cos(p.elapsed * 1.45 + nearPhase[i]) * 0.85) * p.delta;

        sx = nMinX + ((((sx - nMinX) % 24) + 24) % 24);
        sz = nMinZ + ((((sz - nMinZ) % 24) + 24) % 24);

        const inShelter =
          sx >= p.shelterMinX && sx <= p.shelterMaxX && sz >= p.shelterMinZ && sz <= p.shelterMaxZ;
        const stopY = inShelter ? Math.max(3.7, groundWrapY) : groundWrapY;
        if (sy < stopY) sy = nTopY - Math.random() * 2.0;

        nearX[i] = sx;
        nearY[i] = sy;
        nearZ[i] = sz;

        const vi = i * 3;
        if (inShelter && !p.showFullHouseExterior) {
          nArr[vi] = 0;
          nArr[vi + 1] = -80;
          nArr[vi + 2] = 0;
        } else {
          nArr[vi] = sx;
          nArr[vi + 1] = sy;
          nArr[vi + 2] = sz;
        }
      }
      nAttr.needsUpdate = true;
    }

    if (sparklePoints.visible) {
      sparkleMat.opacity = (0.35 + Math.sin(p.elapsed * 3.8) * 0.2) * snowFactor;
      const spAttr = sparkleGeo.getAttribute('position') as THREE.BufferAttribute;
      const spArr = spAttr.array as Float32Array;
      for (let i = 0; i < sparkleCount; i++) {
        const sx = p.focusX + sparkleOx[i];
        const sz = p.focusZ + sparkleOz[i];
        const inShelter =
          sx >= p.shelterMinX && sx <= p.shelterMaxX && sz >= p.shelterMinZ && sz <= p.shelterMaxZ;
        const vi = i * 3;
        if (inShelter) {
          spArr[vi + 1] = -80;
        } else {
          spArr[vi] = sx;
          spArr[vi + 1] = getNepalSurfaceFloorY(sx, sz) + 0.08 + Math.sin(p.elapsed * 2.4 + i) * 0.03;
          spArr[vi + 2] = sz;
        }
      }
      spAttr.needsUpdate = true;
    }

    return snowFactor;
  };

  // Kept for API compatibility with GameScene; world materials are no longer altered
  const resetSnapshots = () => {
    // Nothing to restore since grass, hills, trees, sidewalks & roofs keep their natural colors
  };

  const dispose = () => {
    scene.remove(
      farPoints,
      nearPoints,
      sparklePoints,
      groundPatches,
      worldRoofSnow,
      playerRoofSnow,
      snowman.group
    );
    farGeo.dispose();
    farMat.dispose();
    nearGeo.dispose();
    nearMat.dispose();
    sparkleGeo.dispose();
    sparkleMat.dispose();
    patchGeo.dispose();
    snowPatchMat.dispose();
    snowmanSnowMat.dispose();
    snowman.disposables.geo.forEach((g) => g.dispose());
    snowman.disposables.mat.forEach((m) => m.dispose());
    snowPatchTex.dispose();
    snowflakeTex.dispose();
  };

  return { update, resetSnapshots, dispose };
}
