import * as THREE from 'three';
import { createCuteChibiPedestrian } from './characters';
import { ObstacleBox } from './house';
import { ProceduralMaterialLibrary } from './materials';

export type NeighborHouseId = 'anu' | 'sita' | 'maya' | 'priya' | 'rina';
export type NeighborRoomId = 'living' | 'bedroom' | 'bathroom' | 'kitchen';

export interface NeighborHouseSpec {
  id: NeighborHouseId;
  houseTitle: string;
  npcName: string;
  npcRole: string;
  voiceName: 'Kore' | 'Zephyr' | 'Puck' | 'Fenrir';
  centerX: number;
  centerZ: number;
  rotY: number; // 0 faces +Z (South toward road), Math.PI faces -Z (North toward road)
  wallHex: number;
  roofHex: number;
  shutterHex: number;
  rugHex: number;
  npcStyle: 'girl' | 'boy';
  npcShirtHex: number;
  npcSkirtHex: number;
  npcHairHex: number;
}

export interface NeighborHouseRig {
  spec: NeighborHouseSpec;
  group: THREE.Group;
  exteriorGroup: THREE.Group;
  cutawayGroup: THREE.Group;
  northWall: THREE.Mesh;
  westWall: THREE.Mesh;
  eastWall: THREE.Mesh;
  doorPivot: THREE.Group;
  doorAngle: number;
  npcRoot: THREE.Group;
  npcHead: THREE.Group;
  npcRightArm: THREE.Group;
  npcWorldX: number;
  npcWorldZ: number;
  frontDoorWorldX: number;
  frontDoorWorldZ: number;
  localObstacles: ObstacleBox[];
  winGlowMat: THREE.MeshStandardMaterial;
  porchLanternMat: THREE.MeshStandardMaterial;
  ceilingLedMat: THREE.MeshStandardMaterial;
  nLampMat: THREE.MeshStandardMaterial;
  nightPoolMat: THREE.MeshBasicMaterial;
  nightPoolMeshes: THREE.Mesh[];
  sharedPointLight?: THREE.PointLight;
  dispose: () => void;
}

function createNeighborLightPoolTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 245, 200, 0.92)');
    grad.addColorStop(0.35, 'rgba(253, 224, 71, 0.45)');
    grad.addColorStop(0.75, 'rgba(251, 191, 36, 0.14)');
    grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const NEIGHBOR_SPECS: NeighborHouseSpec[] = [
  {
    id: 'anu',
    houseTitle: "Anu & Bikram's House",
    npcName: 'Anu',
    npcRole: 'Warm-hearted neighbor across the street who loves gardening, tea, and neighborhood gossip',
    voiceName: 'Kore',
    centerX: 0.0,
    centerZ: 22.8,
    rotY: Math.PI,
    wallHex: 0xec8668,
    roofHex: 0xb9381f,
    shutterHex: 0x0f766e,
    rugHex: 0xf43f5e,
    npcStyle: 'girl',
    npcShirtHex: 0xfb7185,
    npcSkirtHex: 0x9f1239,
    npcHairHex: 0x2f190d,
  },
  {
    id: 'sita',
    houseTitle: "Sita & Hari's House",
    npcName: 'Sita',
    npcRole: 'Friendly neighbor baker & homemaker who shares recipes and cooking tips',
    voiceName: 'Zephyr',
    centerX: -16.0,
    centerZ: 22.8,
    rotY: Math.PI,
    wallHex: 0x5abfa4,
    roofHex: 0x1d4ed8,
    shutterHex: 0x1e3a8a,
    rugHex: 0x0ea5e9,
    npcStyle: 'girl',
    npcShirtHex: 0xfacc15,
    npcSkirtHex: 0x1d4ed8,
    npcHairHex: 0x3f2414,
  },
  {
    id: 'maya',
    houseTitle: "Maya & Kiran's House",
    npcName: 'Maya',
    npcRole: 'Creative neighbor who decorates her home and makes reels with Purnima',
    voiceName: 'Kore',
    centerX: 16.0,
    centerZ: 22.8,
    rotY: Math.PI,
    wallHex: 0xebb149,
    roofHex: 0x047857,
    shutterHex: 0x7c2d12,
    rugHex: 0xa855f7,
    npcStyle: 'girl',
    npcShirtHex: 0x34d399,
    npcSkirtHex: 0x065f46,
    npcHairHex: 0x24130a,
  },
  {
    id: 'priya',
    houseTitle: "Priya & Rohan's House",
    npcName: 'Priya',
    npcRole: 'Cheerful neighbor beside Dream Mart who keeps tabs on street sales and neighborhood news',
    voiceName: 'Zephyr',
    centerX: -28.6,
    centerZ: 3.4,
    rotY: 0,
    wallHex: 0xad8ade,
    roofHex: 0x7e22ce,
    shutterHex: 0x9d174d,
    rugHex: 0xf59e0b,
    npcStyle: 'girl',
    npcShirtHex: 0xc084fc,
    npcSkirtHex: 0x6b21a8,
    npcHairHex: 0x3b2113,
  },
  {
    id: 'rina',
    houseTitle: "Rina & Dipak's House",
    npcName: 'Rina',
    npcRole: 'Calm and helpful neighbor beside Skyline Office who chats about work-life balance and family',
    voiceName: 'Kore',
    centerX: 30.2,
    centerZ: 3.4,
    rotY: 0,
    wallHex: 0x67a4df,
    roofHex: 0xc2410c,
    shutterHex: 0x1e3a8a,
    rugHex: 0x14b8a6,
    npcStyle: 'girl',
    npcShirtHex: 0x38bdf8,
    npcSkirtHex: 0x0f766e,
    npcHairHex: 0x2c180e,
  },
];

const HALF_W = 5.4;
const HALF_D = 3.9;
const WALL_H = 2.75;

const _localOut = { lx: 0, lz: 0 };
const _worldOut = { x: 0, z: 0 };

export function worldToNeighborLocal(wx: number, wz: number, spec: NeighborHouseSpec) {
  const dx = wx - spec.centerX;
  const dz = wz - spec.centerZ;
  const c = Math.cos(spec.rotY);
  const s = Math.sin(spec.rotY);
  _localOut.lx = dx * c - dz * s;
  _localOut.lz = dx * s + dz * c;
  return _localOut;
}

export function neighborLocalToWorld(lx: number, lz: number, spec: NeighborHouseSpec) {
  const c = Math.cos(spec.rotY);
  const s = Math.sin(spec.rotY);
  _worldOut.x = spec.centerX + lx * c + lz * s;
  _worldOut.z = spec.centerZ - lx * s + lz * c;
  return _worldOut;
}

export function detectNeighborRoom(lx: number, lz: number): NeighborRoomId {
  if (lx < -1.8 && lz < 0.0) return 'bedroom';
  if (lx < -1.8 && lz >= 0.0) return 'bathroom';
  if (lx > 1.8 && lz < 0.0) return 'kitchen';
  return 'living';
}

export function detectActiveNeighborHouse(
  wx: number,
  wz: number,
  rigs: NeighborHouseRig[]
): { rig: NeighborHouseRig; room: NeighborRoomId } | null {
  for (let i = 0; i < rigs.length; i++) {
    const rig = rigs[i];
    const { lx, lz } = worldToNeighborLocal(wx, wz, rig.spec);
    if (lx >= -HALF_W && lx <= HALF_W && lz >= -HALF_D && lz <= HALF_D) {
      return { rig, room: detectNeighborRoom(lx, lz) };
    }
  }
  return null;
}

export function applyNeighborHouseCollisions(
  prevX: number,
  prevZ: number,
  nextX: number,
  nextZ: number,
  rigs: NeighborHouseRig[]
): { x: number; z: number } {
  let wx = nextX;
  let wz = nextZ;
  const r = 0.34;

  for (let i = 0; i < rigs.length; i++) {
    const rig = rigs[i];
    const spec = rig.spec;
    const prevL = worldToNeighborLocal(prevX, prevZ, spec);
    const prevLx = prevL.lx;
    const prevLz = prevL.lz;

    const nextL = worldToNeighborLocal(wx, wz, spec);
    let lx = nextL.lx;
    let lz = nextL.lz;

    const wasInside =
      prevLx >= -HALF_W && prevLx <= HALF_W && prevLz >= -HALF_D && prevLz <= HALF_D;

    if (wasInside) {
      // Containment inside neighbor house + interior room partitions
      lx = THREE.MathUtils.clamp(lx, -HALF_W + r, HALF_W - r);
      lz = Math.max(-HALF_D + r, lz);
      const atFrontDoor = lx >= -0.58 && lx <= 0.58;
      if (!atFrontDoor) {
        lz = Math.min(HALF_D - r, lz);
      }

      // Bedroom (lx: -5.4..-1.8, lz: -3.9..0) <-> Living Hall (doorway at lx=-1.8, lz: -2.45..-1.35)
      if (prevLx < -1.8 && prevLz < 0) {
        lz = Math.min(-r, lz);
        const atBedDoor = lz >= -2.45 && lz <= -1.35;
        if (!atBedDoor) lx = Math.min(-1.8 - r, lx);
      }
      // Bathroom (lx: -5.4..-1.8, lz: 0..3.9) <-> Living Hall (doorway at lx=-1.8, lz: 1.45..2.55)
      else if (prevLx < -1.8 && prevLz >= 0) {
        lz = Math.max(r, lz);
        const atBathDoor = lz >= 1.45 && lz <= 2.55;
        if (!atBathDoor) lx = Math.min(-1.8 - r, lx);
      }
      // Kitchen (lx: 1.8..5.4, lz: -3.9..0) <-> Living Hall (doorway at lz=0, lx: 2.55..3.65)
      else if (prevLx > 1.8 && prevLz < 0) {
        lx = Math.max(1.8 + r, lx);
        const atKitDoor = lx >= 2.55 && lx <= 3.65;
        if (!atKitDoor) lz = Math.min(-r, lz);
      }
      // Living Hall preventing clipping through partition walls except doorways
      else {
        if (lx < -1.8 + r && prevLx >= -1.8) {
          const inBedDoor = lz >= -2.45 && lz <= -1.35;
          const inBathDoor = lz >= 1.45 && lz <= 2.55;
          if (!inBedDoor && !inBathDoor) lx = Math.max(-1.8 + r, lx);
        }
        if (lx > 1.8 - r && lz < r) {
          if (prevLx <= 1.8) lx = Math.min(1.8 - r, lx);
          else if (prevLz >= 0) {
            const inKitDoor = lx >= 2.55 && lx <= 3.65;
            if (!inKitDoor) lz = Math.max(r, lz);
          }
        }
      }

      // Furniture obstacle collisions inside neighbor house (local space)
      const pr = 0.22;
      for (let pass = 0; pass < 2; pass++) {
        for (let k = 0; k < rig.localObstacles.length; k++) {
          const ob = rig.localObstacles[k];
          const cx = THREE.MathUtils.clamp(lx, ob.minX, ob.maxX);
          const cz = THREE.MathUtils.clamp(lz, ob.minZ, ob.maxZ);
          const dx = lx - cx;
          const dz = lz - cz;
          const d2 = dx * dx + dz * dz;
          if (d2 < pr * pr) {
            if (d2 > 1e-6) {
              const d = Math.sqrt(d2);
              const push = pr - d;
              lx += (dx / d) * push;
              lz += (dz / d) * push;
            } else {
              lz = ob.maxZ + pr;
            }
          }
        }
      }

      const wPos = neighborLocalToWorld(lx, lz, spec);
      wx = wPos.x;
      wz = wPos.z;
    } else {
      // Outside neighbor house: block walking through exterior walls EXCEPT front door (|lx| <= 0.58 at lz = HALF_D)
      if (lx > -HALF_W - r && lx < HALF_W + r && lz > -HALF_D - r && lz < HALF_D + r) {
        const atFrontDoor = lx >= -0.58 && lx <= 0.58 && prevLz >= HALF_D - 0.1;
        if (!atFrontDoor) {
          if (prevLz >= HALF_D) lz = Math.max(HALF_D + r, lz);
          else if (prevLz <= -HALF_D) lz = Math.min(-HALF_D - r, lz);
          else if (prevLx <= -HALF_W) lx = Math.min(-HALF_W - r, lx);
          else if (prevLx >= HALF_W) lx = Math.max(HALF_W + r, lx);
          const wPos = neighborLocalToWorld(lx, lz, spec);
          wx = wPos.x;
          wz = wPos.z;
        }
      }
    }
  }

  return { x: wx, z: wz };
}

function makeNameplateTexture(title: string, accentHex: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const col = '#' + accentHex.toString(16).padStart(6, '0');
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = col;
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 112);
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 256, 66);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildNeighborHouses(
  root: THREE.Group,
  mats: ProceduralMaterialLibrary,
  _indoorLights: THREE.PointLight[]
): NeighborHouseRig[] {
  const rigs: NeighborHouseRig[] = [];
  const texturesToDispose: THREE.Texture[] = [];
  const matsToDispose: THREE.Material[] = [];
  const geosToDispose: THREE.BufferGeometry[] = [];
  const sharedPoolTex = createNeighborLightPoolTexture();
  texturesToDispose.push(sharedPoolTex);
  const sharedPorchPoolGeo = new THREE.CircleGeometry(1.9, 16);
  const sharedRoomPoolGeo = new THREE.CircleGeometry(2.35, 16);
  geosToDispose.push(sharedPorchPoolGeo, sharedRoomPoolGeo);

  // 1 shared PointLight dynamically positioned at whichever neighbor house is nearest the player at night
  const sharedPointLight = new THREE.PointLight(0xffdd9e, 0, 14, 1.45);
  sharedPointLight.userData.pooledExterior = true;
  sharedPointLight.visible = false;
  sharedPointLight.position.set(0, 2.35, 22.8);
  root.add(sharedPointLight);

  const trackMat = <T extends THREE.Material>(m: T): T => {
    matsToDispose.push(m);
    return m;
  };
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geosToDispose.push(g);
    return g;
  };

  for (const spec of NEIGHBOR_SPECS) {
    const group = new THREE.Group();
    group.position.set(spec.centerX, 0, spec.centerZ);
    group.rotation.y = spec.rotY;
    root.add(group);

    const localObstacles: ObstacleBox[] = [];
    const exteriorGroup = new THREE.Group();
    const cutawayGroup = new THREE.Group();
    group.add(exteriorGroup);
    group.add(cutawayGroup);

    const wallMat = trackMat(
      new THREE.MeshStandardMaterial({ color: spec.wallHex, roughness: 0.78, metalness: 0.02 })
    );
    const roofMat = trackMat(
      new THREE.MeshStandardMaterial({ color: spec.roofHex, roughness: 0.62, metalness: 0.06 })
    );
    roofMat.userData.snowRole = 'roof';
    const shutterMat = trackMat(
      new THREE.MeshStandardMaterial({ color: spec.shutterHex, roughness: 0.58 })
    );
    const trimMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.6 }));
    const stoneMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.86 }));
    const winGlowMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0xf59e0b,
        emissiveIntensity: 0,
        roughness: 0.16,
      })
    );

    // 1. Foundation Floor + Tiled Bathroom & Kitchen Floors + Walkways
    const mainFloor = new THREE.Mesh(
      new THREE.BoxGeometry(HALF_W * 2, 0.14, HALF_D * 2),
      mats.woodFloor
    );
    mainFloor.position.set(0, 0.07, 0);
    mainFloor.receiveShadow = true;
    group.add(mainFloor);

    const raisedTileMat = mats.tileFloor.clone();
    raisedTileMat.polygonOffset = true;
    raisedTileMat.polygonOffsetFactor = -1;
    matsToDispose.push(raisedTileMat);

    const bathFloor = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.9), raisedTileMat);
    bathFloor.rotation.x = -Math.PI / 2;
    bathFloor.position.set(-3.6, 0.15, 1.95);
    bathFloor.receiveShadow = true;
    group.add(bathFloor);

    const kitchenFloor = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.9), raisedTileMat);
    kitchenFloor.rotation.x = -Math.PI / 2;
    kitchenFloor.position.set(3.6, 0.15, -1.95);
    kitchenFloor.receiveShadow = true;
    group.add(kitchenFloor);

    // Walkway connecting front door (lz = +3.9) out to public sidewalk (+Z in local = 3.9..5.9)
    const walkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x7b6d60, roughness: 0.86 }));
    const walkway = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.036, 2.3), walkMat);
    walkway.position.set(0, 0.018, HALF_D + 1.12);
    walkway.receiveShadow = true;
    group.add(walkway);

    // Living & Bedroom Rugs
    const livingRug = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.022, 2.0),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: spec.rugHex,
          roughness: 0.9,
          polygonOffset: true,
          polygonOffsetFactor: -1,
        })
      )
    );
    livingRug.position.set(0, 0.158, -2.0);
    group.add(livingRug);

    const bedRug = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.02, 1.3),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfde68a,
          roughness: 0.92,
          polygonOffset: true,
          polygonOffsetFactor: -1,
        })
      )
    );
    bedRug.position.set(-3.4, 0.158, -1.75);
    group.add(bedRug);

    // 2. Perimeter & Partition Walls (Clean Cutaways so interior looks identical to Purnima's House)
    const northWall = new THREE.Mesh(new THREE.BoxGeometry(HALF_W * 2, WALL_H, 0.22), wallMat);
    northWall.position.set(0, WALL_H / 2 + 0.12, -HALF_D);
    northWall.receiveShadow = true;
    group.add(northWall);

    const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, WALL_H, HALF_D * 2), wallMat);
    westWall.position.set(-HALF_W, WALL_H / 2 + 0.12, 0);
    westWall.receiveShadow = true;
    group.add(westWall);

    const eastWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, WALL_H, HALF_D * 2), wallMat);
    eastWall.position.set(HALF_W, WALL_H / 2 + 0.12, 0);
    eastWall.receiveShadow = true;
    group.add(eastWall);

    // Bedroom / Bathroom divider wall (lx: -5.4..-1.8, lz: 0)
    const bathBedDivider = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.35, 0.16), wallMat);
    bathBedDivider.position.set(-3.6, 1.3, 0);
    group.add(bathBedDivider);

    // Bedroom & Bathroom East partition wall (lx: -1.8) with open doorways at lz=-1.9 and lz=+2.0
    [
      [-3.18, 1.45],
      [-0.45, 1.8],
      [0.98, 0.95],
      [3.22, 1.35],
    ].forEach(([wzCenter, wLen]) => {
      const seg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.35, wLen), wallMat);
      seg.position.set(-1.8, 1.3, wzCenter);
      cutawayGroup.add(seg);
    });

    // Kitchen South partition wall (lz: 0, lx: 1.8..5.4) with doorway at lx=3.1 (2.55..3.65)
    const kitWallL = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.35, 0.16), wallMat);
    kitWallL.position.set(2.175, 1.3, 0);
    cutawayGroup.add(kitWallL);
    const kitWallR = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.35, 0.16), wallMat);
    kitWallR.position.set(4.525, 1.3, 0);
    cutawayGroup.add(kitWallR);

    // Front South Low Wall + Door Jambs (always visible) + Hinged Front Door
    const leftSouthLow = new THREE.Mesh(new THREE.BoxGeometry(HALF_W - 0.62, 0.95, 0.2), wallMat);
    leftSouthLow.position.set(-0.62 - (HALF_W - 0.62) / 2, 0.62, HALF_D);
    group.add(leftSouthLow);
    const rightSouthLow = new THREE.Mesh(new THREE.BoxGeometry(HALF_W - 0.62, 0.95, 0.2), wallMat);
    rightSouthLow.position.set(0.62 + (HALF_W - 0.62) / 2, 0.62, HALF_D);
    group.add(rightSouthLow);

    [-0.62, 0.62].forEach((jx) => {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.15, 0.24), mats.woodDark);
      jamb.position.set(jx, 1.22, HALF_D);
      group.add(jamb);
    });
    const doorHdr = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.3, 0.24), mats.woodDark);
    doorHdr.position.set(0, 2.36, HALF_D);
    group.add(doorHdr);

    // Hinged Front Door Leaf
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-0.56, 0.14, HALF_D);
    const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(1.12, 2.04, 0.08), mats.woodDark);
    doorPanel.position.set(0.56, 1.02, 0);
    doorPivot.add(doorPanel);
    const doorGlass = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.56, 0.095),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.2 }))
    );
    doorGlass.position.set(0.56, 1.42, 0);
    doorPivot.add(doorGlass);
    const doorKnob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), mats.chrome);
    doorKnob.position.set(0.98, 0.98, 0.07);
    doorPivot.add(doorKnob);
    group.add(doorPivot);

    // 3. COMPLETE FURNISHED INTERIOR (Bedroom, Bathroom, Kitchen, Living & Dining Hall)
    // A. Bedroom (lx: -5.4..-1.8, lz: -3.9..0)
    const bed = new THREE.Group();
    bed.position.set(-4.15, 0.14, -2.85);
    localObstacles.push({ minX: -5.15, maxX: -3.15, minZ: -3.65, maxZ: -2.05 });
    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.34, 1.48), mats.woodDark);
    bedFrame.position.y = 0.17;
    bed.add(bedFrame);
    const bedHead = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, 1.54), mats.woodDark);
    bedHead.position.set(-0.92, 0.5, 0);
    bed.add(bedHead);
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.18, 1.38), mats.ceramicWhite);
    mattress.position.set(0.04, 0.42, 0);
    bed.add(mattress);
    const quilt = new THREE.Mesh(
      new THREE.BoxGeometry(1.24, 0.2, 1.4),
      trackMat(new THREE.MeshStandardMaterial({ color: spec.roofHex, roughness: 0.85 }))
    );
    quilt.position.set(0.32, 0.44, 0);
    bed.add(quilt);
    [-0.36, 0.36].forEach((pz) => {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.11, 0.52), mats.ceramicWhite);
      pil.position.set(-0.62, 0.54, pz);
      bed.add(pil);
    });
    group.add(bed);

    // Bedroom Wardrobe (Daraz)
    const daraz = new THREE.Group();
    daraz.position.set(-4.55, 0.14, -0.68);
    localObstacles.push({ minX: -5.15, maxX: -3.95, minZ: -1.02, maxZ: -0.34 });
    const dBody = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.85, 0.56), mats.woodLight);
    dBody.position.y = 0.925;
    daraz.add(dBody);
    const dLine = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.78, 0.02), mats.woodDark);
    dLine.position.set(0, 0.92, 0.29);
    daraz.add(dLine);
    [-0.1, 0.1].forEach((kx) => {
      const k = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), mats.chrome);
      k.position.set(kx, 0.95, 0.3);
      daraz.add(k);
    });
    group.add(daraz);

    // Bedroom Nightstand & Lamp
    const nStand = new THREE.Group();
    nStand.position.set(-4.95, 0.14, -1.62);
    localObstacles.push({ minX: -5.25, maxX: -4.65, minZ: -1.9, maxZ: -1.34 });
    const nBox = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.52, 0.48), mats.woodLight);
    nBox.position.y = 0.26;
    nStand.add(nBox);
    const nLampMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfbbf24, emissiveIntensity: 0 })
    );
    const nLamp = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.2, 8), nLampMat);
    nLamp.position.y = 0.7;
    nStand.add(nLamp);
    group.add(nStand);

    // B. Bathroom (lx: -5.4..-1.8, lz: 0..3.9)
    // Bathtub + Chrome Faucet
    const tub = new THREE.Group();
    tub.position.set(-4.45, 0.15, 3.15);
    localObstacles.push({ minX: -5.2, maxX: -3.65, minZ: 2.7, maxZ: 3.65 });
    const tubBody = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.52, 0.78), mats.ceramicWhite);
    tubBody.position.y = 0.26;
    tub.add(tubBody);
    const tubWater = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.06, 0.6), mats.waterPool);
    tubWater.position.y = 0.48;
    tub.add(tubWater);
    const tubFaucet = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.26, 8), mats.chrome);
    tubFaucet.position.set(-0.62, 0.62, 0);
    tub.add(tubFaucet);
    group.add(tub);

    // Ceramic Toilet
    const toilet = new THREE.Group();
    toilet.position.set(-4.85, 0.15, 0.72);
    localObstacles.push({ minX: -5.25, maxX: -4.45, minZ: 0.35, maxZ: 1.05 });
    const tBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.42, 10), mats.ceramicWhite);
    tBowl.position.y = 0.21;
    toilet.add(tBowl);
    const tTank = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 0.42), mats.ceramicWhite);
    tTank.position.set(-0.22, 0.56, 0);
    toilet.add(tTank);
    group.add(toilet);

    // Bathroom Vanity Sink + Mirror
    const bVanity = new THREE.Group();
    bVanity.position.set(-4.9, 0.15, 1.85);
    localObstacles.push({ minX: -5.3, maxX: -4.45, minZ: 1.35, maxZ: 2.35 });
    const bCab = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.8, 0.88), mats.woodLight);
    bCab.position.y = 0.4;
    bVanity.add(bCab);
    const bBasin = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.1, 0.68), mats.ceramicWhite);
    bBasin.position.set(0.02, 0.84, 0);
    bVanity.add(bBasin);
    const bMirror = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.75, 0.66), mats.chrome);
    bMirror.position.set(-0.28, 1.5, 0);
    bVanity.add(bMirror);
    group.add(bVanity);

    // C. Kitchen (lx: 1.8..5.4, lz: -3.9..0)
    // Kitchen Counter + Sink + Gas Stove
    const kCounter = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.88, 0.74), mats.ceramicWhite);
    kCounter.position.set(4.02, 0.58, -3.4);
    group.add(kCounter);
    localObstacles.push({ minX: 2.75, maxX: 5.3, minZ: -3.85, maxZ: -2.95 });

    const kSinkTap = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.26, 8), mats.chrome);
    kSinkTap.position.set(3.25, 1.15, -3.55);
    group.add(kSinkTap);

    const kStoveBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.88, 0.08, 0.58),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 }))
    );
    kStoveBase.position.set(4.55, 1.06, -3.38);
    group.add(kStoveBase);
    const kPot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.16, 10), mats.chrome);
    kPot.position.set(4.42, 1.18, -3.38);
    group.add(kPot);

    // Refrigerator
    const fridge = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 1.88, 0.72),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.3 }))
    );
    fridge.position.set(2.26, 1.08, -3.38);
    group.add(fridge);
    localObstacles.push({ minX: 1.85, maxX: 2.68, minZ: -3.8, maxZ: -2.95 });

    // D. Living Hall & Dining (lx: -1.8..1.8 & East-South Dining)
    // Smart TV Stand + Screen on North Wall
    const tvStand = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.48, 0.46), mats.woodDark);
    tvStand.position.set(0, 0.38, -3.48);
    group.add(tvStand);
    localObstacles.push({ minX: -0.95, maxX: 0.95, minZ: -3.8, maxZ: -3.15 });

    const tvPanel = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 0.82, 0.06),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x0f172a,
          emissive: 0x38bdf8,
          emissiveIntensity: 0.35,
          roughness: 0.2,
        })
      )
    );
    tvPanel.position.set(0, 1.12, -3.52);
    group.add(tvPanel);

    // Sofa + Coffee Table
    const sofa = new THREE.Group();
    sofa.position.set(0, 0.14, -1.25);
    localObstacles.push({ minX: -1.1, maxX: 1.1, minZ: -1.72, maxZ: -0.78 });
    const sofaSeat = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.42, 0.82), mats.fabricTeal);
    sofaSeat.position.y = 0.22;
    sofa.add(sofaSeat);
    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.48, 0.2), mats.fabricTeal);
    sofaBack.position.set(0, 0.56, 0.31);
    sofa.add(sofaBack);
    group.add(sofa);

    const coffeeTbl = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.34, 0.58), mats.woodLight);
    coffeeTbl.position.set(0, 0.31, -2.28);
    group.add(coffeeTbl);
    localObstacles.push({ minX: -0.6, maxX: 0.6, minZ: -2.62, maxZ: -1.94 });

    // Dining Table & Chairs in South-East Living Corner
    const diningGroup = new THREE.Group();
    diningGroup.position.set(3.65, 0.14, 2.05);
    localObstacles.push({ minX: 2.75, maxX: 4.55, minZ: 1.35, maxZ: 2.75 });
    const dTop = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.08, 0.96), mats.woodDark);
    dTop.position.y = 0.72;
    diningGroup.add(dTop);
    const dLeg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.7, 0.14), mats.woodDark);
    dLeg.position.y = 0.35;
    diningGroup.add(dLeg);
    [
      [-0.45, -0.58],
      [0.45, -0.58],
      [-0.45, 0.58],
      [0.45, 0.58],
    ].forEach(([cx, cz]) => {
      const ch = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.45, 0.4), mats.fabricCoral);
      ch.position.set(cx, 0.225, cz);
      diningGroup.add(ch);
    });
    group.add(diningGroup);

    // Wall Clock + Wall Art inside Living Hall
    const clockFace = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.04, 16),
      mats.ceramicWhite
    );
    clockFace.rotation.x = Math.PI / 2;
    clockFace.position.set(1.15, 2.05, -HALF_D + 0.13);
    group.add(clockFace);

    // Potted Living Plant
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.36, 10), mats.ceramicWhite);
    pot.position.set(-1.28, 0.32, 3.22);
    group.add(pot);
    const leaves = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.32, 1),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.72 }))
    );
    leaves.position.set(-1.28, 0.72, 3.22);
    group.add(leaves);
    localObstacles.push({ minX: -1.55, maxX: -1.0, minZ: 2.95, maxZ: 3.5 });

    // 4. NEIGHBOR NPC STANDING INSIDE LIVING HALL (Greeting Visitor Purnima!)
    const npcChibi = createCuteChibiPedestrian({
      style: spec.npcStyle,
      topHex: spec.npcShirtHex,
      bottomHex: spec.npcSkirtHex,
      hairHex: spec.npcHairHex,
      shoeHex: 0x1e293b,
    });
    npcChibi.root.scale.setScalar(0.78);
    const npcLocalX = 1.05;
    const npcLocalZ = 1.15;
    npcChibi.root.position.set(npcLocalX, 0.14, npcLocalZ);
    npcChibi.root.rotation.y = -0.35;
    group.add(npcChibi.root);

    const npcWorld = neighborLocalToWorld(npcLocalX, npcLocalZ, spec);
    const doorWorld = neighborLocalToWorld(0, HALF_D + 0.55, spec);

    // 5. FULL REALISTIC HOUSE EXTERIOR (shown whenever Purnima is outside this neighbor house)
    // Upper front wall bands (around front door & sides)
    const extL = new THREE.Mesh(new THREE.BoxGeometry(HALF_W - 0.62, 1.8, 0.2), wallMat);
    extL.position.set(-0.62 - (HALF_W - 0.62) / 2, 1.97, HALF_D);
    exteriorGroup.add(extL);

    const extR = new THREE.Mesh(new THREE.BoxGeometry(HALF_W - 0.62, 1.8, 0.2), wallMat);
    extR.position.set(0.62 + (HALF_W - 0.62) / 2, 1.97, HALF_D);
    exteriorGroup.add(extR);

    const extDoorTop = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.36, 0.2), wallMat);
    extDoorTop.position.set(0, 2.69, HALF_D);
    exteriorGroup.add(extDoorTop);

    // Masonry Stone Foundation Plinth
    [
      [-0.64 - (HALF_W - 0.64) / 2, HALF_D, HALF_W - 0.64, 0.26],
      [0.64 + (HALF_W - 0.64) / 2, HALF_D, HALF_W - 0.64, 0.26],
      [0, -HALF_D, HALF_W * 2 + 0.06, 0.26],
      [-HALF_W, 0, 0.26, HALF_D * 2 + 0.06],
      [HALF_W, 0, 0.26, HALF_D * 2 + 0.06],
    ].forEach(([px, pz, pw, pd]) => {
      const pl = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.48, pd), stoneMat);
      pl.position.set(px, 0.25, pz);
      exteriorGroup.add(pl);
    });

    // Corner White Architectural Quoin Columns
    [
      [-HALF_W, -HALF_D],
      [HALF_W, -HALF_D],
      [-HALF_W, HALF_D],
      [HALF_W, HALF_D],
    ].forEach(([cx, cz]) => {
      const q = new THREE.Mesh(new THREE.BoxGeometry(0.28, WALL_H + 0.05, 0.28), trimMat);
      q.position.set(cx, WALL_H / 2 + 0.14, cz);
      exteriorGroup.add(q);
    });

    // Shuttered Exterior Windows + Flower Boxes
    const addWin = (wx: number, wy: number, wz: number, wyRot: number) => {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      wg.rotation.y = wyRot;
      wg.add(new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.96, 0.07), trimMat));
      wg.add(new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.8, 0.085), winGlowMat));
      wg.add(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.82, 0.095), trimMat));
      wg.add(new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.04, 0.095), trimMat));
      [-0.72, 0.72].forEach((sx) => {
        const sh = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.94, 0.05), shutterMat);
        sh.position.set(sx, 0, 0.01);
        wg.add(sh);
      });
      const sill = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.08, 0.18), trimMat);
      sill.position.set(0, -0.5, 0.05);
      wg.add(sill);
      exteriorGroup.add(wg);
    };

    addWin(-3.1, 1.62, HALF_D + 0.11, 0);
    addWin(3.1, 1.62, HALF_D + 0.11, 0);
    addWin(-HALF_W - 0.11, 1.62, -1.6, -Math.PI / 2);
    addWin(-HALF_W - 0.11, 1.62, 1.6, -Math.PI / 2);
    addWin(HALF_W + 0.11, 1.62, -1.6, Math.PI / 2);
    addWin(HALF_W + 0.11, 1.62, 1.6, Math.PI / 2);

    // Covered Front Porch + Columns + Nameplate Sign
    const porchDeck = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.08, 1.0), stoneMat);
    porchDeck.position.set(0, 0.04, HALF_D + 0.5);
    exteriorGroup.add(porchDeck);

    [-1.18, 1.18].forEach((cx) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.085, 2.1, 10), trimMat);
      col.position.set(cx, 1.25, HALF_D + 0.88);
      exteriorGroup.add(col);
    });
    const porchBeam = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.14, 0.14), trimMat);
    porchBeam.position.set(0, 2.35, HALF_D + 0.88);
    exteriorGroup.add(porchBeam);
    const porchCanopy = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.12, 1.24), roofMat);
    porchCanopy.position.set(0, 2.54, HALF_D + 0.52);
    porchCanopy.rotation.x = 0.25;
    exteriorGroup.add(porchCanopy);

    const signTex = makeNameplateTexture(spec.houseTitle, spec.roofHex);
    texturesToDispose.push(signTex);
    const nameplate = new THREE.Mesh(
      new THREE.PlaneGeometry(2.05, 0.4),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: signTex,
          emissive: 0xffffff,
          emissiveMap: signTex,
          emissiveIntensity: 0.25,
          roughness: 0.35,
        })
      )
    );
    nameplate.position.set(0, 2.38, HALF_D + 0.98);
    exteriorGroup.add(nameplate);

    // Full Pitched Gable Roof + Flush Pentagon Gable Walls + Eaves Fascia + Chimney
    const eavesY = WALL_H + 0.14;
    const roofRise = 1.95;
    const halfSpanZ = HALF_D + 0.48;
    const slopeLen = Math.hypot(halfSpanZ, roofRise);
    const slopeAng = Math.atan2(roofRise, halfSpanZ);
    const roofW = HALF_W * 2 + 0.95;

    [-1, 1].forEach((side) => {
      const slope = new THREE.Mesh(new THREE.BoxGeometry(roofW, 0.15, slopeLen), roofMat);
      slope.position.set(0, eavesY + roofRise / 2, side * (halfSpanZ / 2));
      slope.rotation.x = side * slopeAng;
      slope.receiveShadow = true;
      exteriorGroup.add(slope);

      const eaveTrim = new THREE.Mesh(new THREE.BoxGeometry(roofW + 0.04, 0.12, 0.07), trimMat);
      eaveTrim.position.set(0, eavesY - 0.02, side * halfSpanZ);
      eaveTrim.rotation.x = side * slopeAng;
      exteriorGroup.add(eaveTrim);
    });

    const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, roofW + 0.04, 10), roofMat);
    ridge.rotation.z = Math.PI / 2;
    ridge.position.set(0, eavesY + roofRise + 0.03, 0);
    exteriorGroup.add(ridge);

    const gableBaseY = WALL_H + 0.06;
    const eaveWallTop = eavesY - gableBaseY + roofRise * (0.48 / halfSpanZ) - 0.02;
    const peakWallTop = eavesY - gableBaseY + roofRise - 0.02;
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-HALF_D, 0);
    gableShape.lineTo(HALF_D, 0);
    gableShape.lineTo(HALF_D, eaveWallTop);
    gableShape.lineTo(0, peakWallTop);
    gableShape.lineTo(-HALF_D, eaveWallTop);
    gableShape.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.22, bevelEnabled: false });
    gableGeo.rotateY(Math.PI / 2);
    [-HALF_W - 0.1, HALF_W - 0.1].forEach((gx) => {
      const g = new THREE.Mesh(gableGeo, wallMat);
      g.position.set(gx, gableBaseY, 0);
      exteriorGroup.add(g);
    });

    // Neat Neighbor Brick Chimney
    const nChim = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.35, 0.56), stoneMat);
    nChim.position.set(HALF_W * 0.55, eavesY + roofRise * 0.65, -HALF_D * 0.35);
    exteriorGroup.add(nChim);
    const nChimCap = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.1, 0.68), trimMat);
    nChimCap.position.set(HALF_W * 0.55, eavesY + roofRise * 0.65 + 0.72, -HALF_D * 0.35);
    exteriorGroup.add(nChimCap);

    // Twin Wall-Mounted Front Porch Lantern Sconces + Interior Wall-Mounted Bulbs (all 5 neighbor houses!)
    const porchLanternMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xfbbf24,
        emissiveIntensity: 0,
        roughness: 0.2,
      })
    );
    const sconceMetalMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd97706,
        roughness: 0.28,
        metalness: 0.78,
      })
    );
    const sconceBackGeo = trackGeo(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 12));
    const sconceArmGeo = trackGeo(new THREE.CylinderGeometry(0.016, 0.02, 0.17, 8));
    const sconceCollarGeo = trackGeo(new THREE.CylinderGeometry(0.048, 0.056, 0.05, 10));
    const sconceGlobeGeo = trackGeo(new THREE.SphereGeometry(0.11, 12, 10));
    const porchPlateGeo = trackGeo(new THREE.BoxGeometry(0.13, 0.24, 0.04));
    const porchArmGeo = trackGeo(new THREE.CylinderGeometry(0.016, 0.02, 0.13, 8));
    const porchBodyGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.22, 0.14));
    const porchCapGeo = trackGeo(new THREE.ConeGeometry(0.12, 0.1, 4));

    [-0.9, 0.9].forEach((lx) => {
      const porchSconce = new THREE.Group();
      porchSconce.position.set(lx, 1.98, HALF_D + 0.1);
      const pPlate = new THREE.Mesh(porchPlateGeo, mats.woodDark);
      porchSconce.add(pPlate);
      const pArm = new THREE.Mesh(porchArmGeo, sconceMetalMat);
      pArm.rotation.x = Math.PI / 2;
      pArm.position.set(0, -0.04, 0.065);
      porchSconce.add(pArm);
      const lantern = new THREE.Mesh(porchBodyGeo, porchLanternMat);
      lantern.position.set(0, 0.02, 0.12);
      porchSconce.add(lantern);
      const cap = new THREE.Mesh(porchCapGeo, mats.woodDark);
      cap.rotation.y = Math.PI / 4;
      cap.position.set(0, 0.17, 0.12);
      porchSconce.add(cap);
      exteriorGroup.add(porchSconce);
    });

    const ceilingLedMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfffbeb,
        emissive: 0xfde68a,
        emissiveIntensity: 0,
        roughness: 0.2,
      })
    );
    const addNeighborWallSconce = (wx: number, wy: number, wz: number, yaw: number) => {
      const sconce = new THREE.Group();
      sconce.position.set(wx, wy, wz);
      sconce.rotation.y = yaw;
      const plate = new THREE.Mesh(sconceBackGeo, mats.woodDark);
      plate.rotation.x = Math.PI / 2;
      sconce.add(plate);
      const arm = new THREE.Mesh(sconceArmGeo, sconceMetalMat);
      arm.rotation.x = Math.PI / 2;
      arm.position.set(0, 0.02, 0.085);
      sconce.add(arm);
      const collar = new THREE.Mesh(sconceCollarGeo, sconceMetalMat);
      collar.position.set(0, 0.05, 0.15);
      sconce.add(collar);
      const globe = new THREE.Mesh(sconceGlobeGeo, ceilingLedMat);
      globe.scale.set(1.0, 1.15, 1.0);
      globe.position.set(0, 0.13, 0.15);
      sconce.add(globe);
      group.add(sconce);
    };

    // Mount Wall Sconces cleanly onto Living Hall, Bedroom, Kitchen & Bathroom interior walls
    addNeighborWallSconce(0.95, 2.08, -HALF_D + 0.12, 0);          // Living Hall North Wall
    addNeighborWallSconce(HALF_W - 0.12, 2.08, 1.65, -Math.PI / 2); // Living Hall East Wall
    addNeighborWallSconce(-HALF_W + 0.12, 2.08, -2.0, Math.PI / 2); // Bedroom West Wall
    addNeighborWallSconce(3.6, 2.08, -HALF_D + 0.12, 0);            // Kitchen North Wall
    addNeighborWallSconce(-HALF_W + 0.12, 2.08, 1.9, Math.PI / 2);  // Bathroom West Wall

    const nightPoolMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: sharedPoolTex,
        color: 0xfde68a,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      })
    );
    const nightPoolMeshes: THREE.Mesh[] = [];
    const porchPool = new THREE.Mesh(sharedPorchPoolGeo, nightPoolMat);
    porchPool.rotation.x = -Math.PI / 2;
    porchPool.position.set(0, 0.088, HALF_D + 0.72);
    porchPool.visible = false;
    group.add(porchPool);
    nightPoolMeshes.push(porchPool);

    [
      [0, 0.156, 0],
      [-3.6, 0.156, -2.0],
    ].forEach(([rx, ry, rz]) => {
      const rPool = new THREE.Mesh(sharedRoomPoolGeo, nightPoolMat);
      rPool.rotation.x = -Math.PI / 2;
      rPool.position.set(rx, ry, rz);
      rPool.visible = false;
      group.add(rPool);
      nightPoolMeshes.push(rPool);
    });

    // Chimney
    const chim = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.65, 0.62), stoneMat);
    chim.position.set(HALF_W * 0.56, eavesY + 1.18, -HALF_D * 0.32);
    exteriorGroup.add(chim);

    rigs.push({
      spec,
      group,
      exteriorGroup,
      cutawayGroup,
      northWall,
      westWall,
      eastWall,
      doorPivot,
      doorAngle: 0,
      npcRoot: npcChibi.root,
      npcHead: npcChibi.head,
      npcRightArm: npcChibi.rightArm,
      npcWorldX: npcWorld.x,
      npcWorldZ: npcWorld.z,
      frontDoorWorldX: doorWorld.x,
      frontDoorWorldZ: doorWorld.z,
      localObstacles,
      winGlowMat,
      porchLanternMat,
      ceilingLedMat,
      nLampMat,
      nightPoolMat,
      nightPoolMeshes,
      sharedPointLight,
      dispose: () => {
        texturesToDispose.forEach((t) => t.dispose());
        matsToDispose.forEach((m) => m.dispose());
        geosToDispose.forEach((g) => g.dispose());
      },
    });
  }

  return rigs;
}

export function updateNeighborNightLights(
  rigs: NeighborHouseRig[],
  isNightOrDusk: boolean,
  playerX: number,
  playerZ: number
): void {
  let nearestRig: NeighborHouseRig | null = null;
  let nearestDist = Infinity;

  for (let i = 0; i < rigs.length; i++) {
    const r = rigs[i];
    r.winGlowMat.emissiveIntensity = isNightOrDusk ? 2.2 : 0;
    r.porchLanternMat.emissiveIntensity = isNightOrDusk ? 2.4 : 0;
    r.ceilingLedMat.emissiveIntensity = isNightOrDusk ? 2.0 : 0;
    r.nLampMat.emissiveIntensity = isNightOrDusk ? 2.05 : 0;
    r.nightPoolMat.opacity = isNightOrDusk ? 0.42 : 0;
    for (let j = 0; j < r.nightPoolMeshes.length; j++) {
      r.nightPoolMeshes[j].visible = isNightOrDusk;
    }
    if (isNightOrDusk) {
      const d = Math.hypot(r.spec.centerX - playerX, r.spec.centerZ - playerZ);
      if (d < nearestDist) {
        nearestDist = d;
        nearestRig = r;
      }
    }
  }

  const sharedLight = rigs[0]?.sharedPointLight;
  if (sharedLight) {
    if (isNightOrDusk && nearestRig && nearestDist < 26) {
      const porchOffsetZ = nearestRig.spec.rotY === 0 ? 1.5 : -1.5;
      sharedLight.position.set(
        nearestRig.spec.centerX,
        2.35,
        nearestRig.spec.centerZ + porchOffsetZ
      );
      sharedLight.intensity = 2.95;
      sharedLight.visible = true;
    } else {
      sharedLight.intensity = 0;
      sharedLight.visible = false;
    }
  }
}
