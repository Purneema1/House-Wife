import * as THREE from 'three';
import { HouseLevel } from '../types';
import {
  createCuteCarOccupant,
  createCuteChibiPedestrian,
  createCuteChibiVehicleRider,
} from './characters';
import { ObstacleBox } from './house';
import { getNepalSurfaceFloorY } from './nepalWorld';
import { CarRig, animateCarWheels, createCarModel } from './pets';

export interface StreetVehicleRig {
  group: THREE.Group;
  kind: 'car' | 'motorbike' | 'scooter';
  carRig?: CarRig;
  wheels: THREE.Group[];
  headlightMat: THREE.MeshStandardMaterial;
  riderHead?: THREE.Group;
  occupantHeads?: THREE.Group[];
  laneZ: number;
  dir: 1 | -1;
  baseSpeed: number;
  speed: number;
  length: number;
  x: number;
}

export interface StreetPedestrianRig {
  root: THREE.Group;
  head?: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  laneZ: number;
  dir: 1 | -1;
  speed: number;
  x: number;
  phaseOffset: number;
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

export interface OutdoorWorldRig {
  vehicles: StreetVehicleRig[];
  pedestrians: StreetPedestrianRig[];
  butterflies: ButterflyRig[];
  streetLampGlows: THREE.MeshStandardMaterial[];
  streetLampLights: THREE.PointLight[];
  dispose: () => void;
}

function createRealisticTree(
  scale: number,
  style: 'shade' | 'blossom' | 'fruit',
  foliageHex: number
): THREE.Group {
  const tree = new THREE.Group();
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x6b3e26, roughness: 0.92 });
  const branchMat = new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.88 });
  const leafMat = new THREE.MeshStandardMaterial({ color: foliageHex, roughness: 0.78 });

  // Tapered flared root base & main trunk
  const rootBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 0.45, 9), barkMat);
  rootBase.position.y = 0.225;
  rootBase.castShadow = true;
  tree.add(rootBase);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, 1.55, 9), barkMat);
  trunk.position.y = 1.05;
  trunk.castShadow = true;
  tree.add(trunk);

  // Angled side branches
  [
    [-0.32, 1.65, 0.14, 0.55],
    [0.34, 1.72, -0.15, -0.52],
    [0.08, 1.82, 0.28, 0.35],
  ].forEach(([bx, by, bz, rz]) => {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.75, 7), branchMat);
    br.position.set(bx, by, bz);
    br.rotation.z = rz;
    br.castShadow = true;
    tree.add(br);
  });

  // Layered Multi-Lobe Foliage Crown
  const crownSpecs: [number, number, number, number][] = [
    [0, 2.45, 0, 0.92],
    [-0.58, 2.15, 0.22, 0.68],
    [0.58, 2.22, -0.2, 0.7],
    [0.14, 2.38, 0.55, 0.64],
    [-0.16, 2.35, -0.52, 0.62],
    [0.12, 2.95, 0.05, 0.6],
  ];
  crownSpecs.forEach(([cx, cy, cz, r]) => {
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leafMat);
    puff.position.set(cx, cy, cz);
    puff.castShadow = true;
    puff.receiveShadow = true;
    tree.add(puff);
  });

  // Blossom petals or ripe mangoes/oranges nested into crown!
  if (style === 'blossom' || style === 'fruit') {
    const accentMat = new THREE.MeshStandardMaterial({
      color: style === 'blossom' ? 0xfda4af : 0xf97316,
      roughness: 0.48,
      emissive: style === 'blossom' ? 0xf43f5e : 0x000000,
      emissiveIntensity: style === 'blossom' ? 0.12 : 0,
    });
    const rSize = style === 'blossom' ? 0.095 : 0.085;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const dist = 0.65 + (i % 3) * 0.2;
      const dot = new THREE.Mesh(new THREE.SphereGeometry(rSize, 7, 7), accentMat);
      dot.position.set(Math.cos(a) * dist, 2.05 + (i % 4) * 0.24, Math.sin(a) * dist);
      tree.add(dot);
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
  curb.castShadow = true;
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
    bush.castShadow = true;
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
    emissiveIntensity: 0.85,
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

  const taillight = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.06, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.3 })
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
    emissiveIntensity: 1.45,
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
    group: bike,
    kind: 'motorbike',
    wheels,
    headlightMat,
    riderHead,
    laneZ: 12.25,
    dir: -1,
    baseSpeed: 7.4,
    speed: 7.4,
    length: 1.95,
    x: 0,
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
    emissiveIntensity: 0.8,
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

  const tailLamp = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.08, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.2 })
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
    emissiveIntensity: 1.4,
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
    group: scoot,
    kind: 'scooter',
    wheels,
    headlightMat,
    riderHead,
    laneZ: 15.35,
    dir: 1,
    baseSpeed: 5.6,
    speed: 5.6,
    length: 1.85,
    x: 0,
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
  phaseOffset: number
): StreetPedestrianRig {
  const chibi = createCuteChibiPedestrian({
    style,
    topHex,
    bottomHex,
    hairHex,
    shoeHex,
    hasBackpack,
  });

  chibi.root.position.set(startX, 0, laneZ);
  chibi.root.rotation.y = dir === 1 ? Math.PI / 2 : -Math.PI / 2;

  return {
    root: chibi.root,
    head: chibi.head,
    leftLeg: chibi.leftLeg,
    rightLeg: chibi.rightLeg,
    leftArm: chibi.leftArm,
    rightArm: chibi.rightArm,
    laneZ,
    dir,
    speed,
    x: startX,
    phaseOffset,
  };
}

export function buildGardenAndStreetWorld(
  level: HouseLevel,
  hasDog: boolean,
  root: THREE.Group,
  obstacles: ObstacleBox[],
  indoorLights: THREE.PointLight[]
): OutdoorWorldRig {
  const streetLampGlows: THREE.MeshStandardMaterial[] = [];
  const streetLampLights: THREE.PointLight[] = [];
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
  });

  // Front Yard Flower Beds
  const warmFlowers = [0xf43f5e, 0xfacc15, 0xf97316, 0xec4899, 0xffffff];
  const coolFlowers = [0xa855f7, 0xf43f5e, 0xfbbf24, 0x38bdf8, 0xf472b6];

  // Right front garden flower beds (clear on all levels: x: 2.1..4.3, z: 5.7..6.8)
  const rightGardenBed = createFlowerBed(2.1, 1.05, warmFlowers);
  rightGardenBed.position.set(3.2, 0, 6.25);
  root.add(rightGardenBed);
  obstacles.push({ minX: 2.1, maxX: 4.3, minZ: 5.68, maxZ: 6.82 });

  // Left front garden flower bed (shifted cleanly away from dog house / Lv5 pool)
  if (level < 5) {
    const leftBedX = hasDog ? -2.65 : -3.4;
    const leftBedW = hasDog ? 1.85 : 2.55;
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

  const officeSideBed = createFlowerBed(1.9, 0.85, coolFlowers);
  officeSideBed.position.set(22.9, 0, 9.2);
  root.add(officeSideBed);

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
    thorax.castShadow = true;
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
    lFore.castShadow = true;
    const lHind = new THREE.Mesh(leftWingGeos.hind, wingMat);
    leftWingPivot.add(lFore, lHind);
    bRoot.add(leftWingPivot);

    const rightWingPivot = new THREE.Group();
    rightWingPivot.position.set(0.007, 0.003, 0.004);
    const rFore = new THREE.Mesh(rightWingGeos.fore, wingMat);
    rFore.position.y = 0.001;
    rFore.castShadow = true;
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
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  for (let dx = -54; dx <= 54; dx += 3.6) {
    if (Math.abs(dx) < 2.2) continue;
    if (dx > 35.2 && dx < 49.6) continue;
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.14), stripeMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(dx, 0.025, 13.8);
    root.add(dash);
  }
  for (let zx = -1.2; zx <= 1.2; zx += 0.48) {
    const zebra = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 3.6), stripeMat);
    zebra.rotation.x = -Math.PI / 2;
    zebra.position.set(zx, 0.025, 13.8);
    root.add(zebra);
  }

  // Far-side paved sidewalk along opposite edge of road (z = 17.2, cleanly stopping at river bridge)
  const farSidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(84, 0.032, 1.3),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.75 })
  );
  farSidewalk.position.set(-5.5, 0.016, 17.2);
  farSidewalk.receiveShadow = true;
  root.add(farSidewalk);

  // Decorative Streetlamps along the boulevard
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.65 });
  [-13.5, -2.6, 11.5, 22.8].forEach((lx) => {
    const lamp = new THREE.Group();
    lamp.position.set(lx, 0, 11.15);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.4, 8), poleMat);
    pole.position.y = 1.7;
    pole.castShadow = true;
    lamp.add(pole);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.65), poleMat);
    arm.position.set(0, 3.35, 0.3);
    lamp.add(arm);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfbbf24,
      emissiveIntensity: 0.35,
      roughness: 0.25,
    });
    streetLampGlows.push(bulbMat);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), bulbMat);
    bulb.position.set(0, 3.24, 0.58);
    lamp.add(bulb);
    const pLight = new THREE.PointLight(0xfde68a, 0.0, 9.5, 1.8);
    pLight.position.set(lx, 3.1, 11.8);
    root.add(pLight);
    streetLampLights.push(pLight);
    indoorLights.push(pLight);
    root.add(lamp);
  });

  // Moving 3D Street Vehicles: Cars, Motorbikes & Scooters driving smoothly in separate lanes!
  const vehicles: StreetVehicleRig[] = [];

  const addStreetCar = (
    colorHex: number,
    isLux: boolean,
    laneZ: number,
    dir: 1 | -1,
    speed: number,
    x: number,
    driverOpts: { style: 'girl' | 'boy'; shirtHex: number; hairHex: number; hairStyle?: 'bob' | 'spiky' | 'ponytail' | 'short' },
    passengerOpts?: { style: 'girl' | 'boy'; shirtHex: number; hairHex: number; hairStyle?: 'bob' | 'spiky' | 'ponytail' | 'short' }
  ) => {
    const carRig = createCarModel(colorHex, isLux);
    const occupantHeads: THREE.Group[] = [];

    const driver = createCuteCarOccupant({ role: 'driver', ...driverOpts });
    driver.root.position.set(-0.34, 0.28, -0.14);
    carRig.group.add(driver.root);
    occupantHeads.push(driver.head);

    if (passengerOpts) {
      const passenger = createCuteCarOccupant({ role: 'passenger', ...passengerOpts });
      passenger.root.position.set(0.34, 0.28, -0.16);
      carRig.group.add(passenger.root);
      occupantHeads.push(passenger.head);
    }

    carRig.group.position.set(x, 0, laneZ);
    carRig.group.rotation.y = dir === 1 ? Math.PI / 2 : -Math.PI / 2;
    root.add(carRig.group);
    vehicles.push({
      group: carRig.group,
      kind: 'car',
      carRig,
      wheels: carRig.wheels,
      headlightMat: carRig.headlightMats[0],
      occupantHeads,
      laneZ,
      dir,
      baseSpeed: speed,
      speed,
      length: 4.2,
      x,
    });
  };

  // Westbound lane (z = 12.25) & Eastbound lane (z = 15.35) spaced generously so traffic never starts overlapped
  addStreetCar(
    0x3b82f6,
    false,
    12.25,
    -1,
    7.0,
    24,
    { style: 'boy', shirtHex: 0xf97316, hairHex: 0x3b2113, hairStyle: 'spiky' },
    { style: 'girl', shirtHex: 0xf472b6, hairHex: 0x452818, hairStyle: 'bob' }
  );
  addStreetCar(
    0x10b981,
    true,
    15.35,
    1,
    6.6,
    -26,
    { style: 'boy', shirtHex: 0xf8fafc, hairHex: 0x29180d, hairStyle: 'short' },
    { style: 'girl', shirtHex: 0xfde047, hairHex: 0x3f2414, hairStyle: 'ponytail' }
  );
  addStreetCar(
    0xf43f5e,
    false,
    15.35,
    1,
    6.6,
    10,
    { style: 'girl', shirtHex: 0x38bdf8, hairHex: 0x311d11, hairStyle: 'bob' }
  );

  const moto1 = createMotorbikeRig(0xdc2626, 0x0f172a, 0xf8fafc, 0x3f2414);
  moto1.laneZ = 12.25;
  moto1.dir = -1;
  moto1.baseSpeed = 7.8;
  moto1.speed = 7.8;
  moto1.x = -18;
  moto1.group.position.set(moto1.x, 0, moto1.laneZ);
  moto1.group.rotation.y = -Math.PI / 2;
  root.add(moto1.group);
  vehicles.push(moto1);

  const moto2 = createMotorbikeRig(0x0284c7, 0x334155, 0xfacc15, 0x5c3721);
  moto2.laneZ = 15.35;
  moto2.dir = 1;
  moto2.baseSpeed = 7.6;
  moto2.speed = 7.6;
  moto2.x = -8;
  moto2.group.position.set(moto2.x, 0, moto2.laneZ);
  moto2.group.rotation.y = Math.PI / 2;
  root.add(moto2.group);
  vehicles.push(moto2);

  const scoot1 = createScooterRig(0xfbbf24, 0xf43f5e, 0xffffff, 0x452818, 'girl');
  scoot1.laneZ = 12.25;
  scoot1.dir = -1;
  scoot1.baseSpeed = 5.8;
  scoot1.speed = 5.8;
  scoot1.x = 2;
  scoot1.group.position.set(scoot1.x, 0, scoot1.laneZ);
  scoot1.group.rotation.y = -Math.PI / 2;
  root.add(scoot1.group);
  vehicles.push(scoot1);

  const scoot2 = createScooterRig(0x14b8a6, 0x6366f1, 0xfef08a, 0x311d11, 'girl');
  scoot2.laneZ = 15.35;
  scoot2.dir = 1;
  scoot2.baseSpeed = 5.6;
  scoot2.speed = 5.6;
  scoot2.x = 28;
  scoot2.group.position.set(scoot2.x, 0, scoot2.laneZ);
  scoot2.group.rotation.y = Math.PI / 2;
  root.add(scoot2.group);
  vehicles.push(scoot2);

  // Cute Pixar-Chibi Pedestrians strolling past House Gate, Dream Mart Shop & Skyline Office!
  const pedestrians: StreetPedestrianRig[] = [
    createStreetPedestrianRig('girl', 0xfb7185, 0x38bdf8, 0x4a2a19, 0xef4444, true, 10.6, 1, 1.55, -24, 0),
    createStreetPedestrianRig('boy', 0x0ea5e9, 0x334155, 0x5c3721, 0xf97316, false, 10.75, -1, 1.45, 16, 1.7),
    createStreetPedestrianRig('girl', 0xc084fc, 0xfde047, 0x3b2113, 0xec4899, true, 17.05, 1, 1.65, -8, 3.1),
    createStreetPedestrianRig('boy', 0x22c55e, 0x1e3a8a, 0x452818, 0xef4444, false, 17.25, -1, 1.5, 25, 4.5),
    createStreetPedestrianRig('girl', 0xf59e0b, 0xec4899, 0x311d11, 0xf43f5e, true, 10.55, 1, 1.38, 4, 2.2),
  ];
  pedestrians.forEach((ped) => root.add(ped.root));

  return {
    vehicles,
    pedestrians,
    butterflies,
    streetLampGlows,
    streetLampLights,
    dispose: () => {
      Object.values(butterflyTextures).forEach((t) => t.dispose());
    },
  };
}

export function updateOutdoorWorld(
  rig: OutdoorWorldRig,
  elapsed: number,
  delta: number,
  isNightOrDusk: boolean,
  umeshCar?: { active: boolean; x: number; z: number }
) {
  const streetBound = 58;
  const loopLen = streetBound * 2;
  const pedBound = 35;

  // 1. Animate Cars, Motorbikes & Scooters with collision-free following distance & cross-traffic yield!
  for (let i = 0; i < rig.vehicles.length; i++) {
    const v = rig.vehicles[i];
    let minGap = Infinity;
    let aheadSpeed = v.baseSpeed;

    for (let j = 0; j < rig.vehicles.length; j++) {
      if (i === j) continue;
      const other = rig.vehicles[j];
      if (Math.abs(other.laneZ - v.laneZ) > 0.8) continue;

      const centerDist =
        v.dir === 1
          ? (other.x - v.x + loopLen) % loopLen
          : (v.x - other.x + loopLen) % loopLen;
      const bumperGap = centerDist - (v.length * 0.5 + other.length * 0.5);
      if (bumperGap >= -0.6 && bumperGap < minGap) {
        minGap = Math.max(0, bumperGap);
        aheadSpeed = other.speed;
      }
    }

    // Yield safely if Umesh's car is crossing or merging through this traffic lane
    if (umeshCar?.active && Math.abs(umeshCar.z - v.laneZ) < 2.2) {
      const forwardDist = v.dir === 1 ? umeshCar.x - v.x : v.x - umeshCar.x;
      if (forwardDist > -1.0 && forwardDist < 13.5) {
        const uGap = Math.max(0, forwardDist - (v.length * 0.5 + 2.35));
        if (uGap < minGap) {
          minGap = uGap;
          aheadSpeed = 0;
        }
      }
    }

    let targetSpeed = v.baseSpeed;
    if (minGap <= 2.35) {
      targetSpeed = 0;
    } else if (minGap < 8.4) {
      const ratio = (minGap - 2.35) / (8.4 - 2.35);
      const cruiseCap = Math.max(0, aheadSpeed * 0.96 + (minGap - 2.35) * 0.95);
      targetSpeed = Math.min(v.baseSpeed, THREE.MathUtils.lerp(0, cruiseCap, ratio));
    }

    v.speed = THREE.MathUtils.damp(v.speed, targetSpeed, 6.2, delta);
    let moveStep = v.speed * delta;
    if (minGap <= 2.15) {
      moveStep = 0;
    } else if (moveStep > minGap - 1.95) {
      moveStep = Math.max(0, minGap - 1.95);
    }

    v.x += v.dir * moveStep;
    if (v.dir === 1 && v.x > streetBound) v.x -= loopLen;
    if (v.dir === -1 && v.x < -streetBound) v.x += loopLen;
    v.group.position.x = v.x;
    v.group.position.y = getNepalSurfaceFloorY(v.x, v.laneZ);

    if (v.carRig) {
      animateCarWheels(v.carRig, v.speed, delta, isNightOrDusk);
      if (v.occupantHeads) {
        for (let h = 0; h < v.occupantHeads.length; h++) {
          v.occupantHeads[h].rotation.y = Math.sin(elapsed * 1.3 + i * 1.7 + h * 2.1) * 0.1;
        }
      }
    } else {
      for (let w = 0; w < v.wheels.length; w++) {
        v.wheels[w].rotation.x += v.speed * delta * 3.8;
      }
      v.headlightMat.emissiveIntensity = isNightOrDusk ? 2.1 : 0.85;
      if (v.riderHead) {
        v.riderHead.rotation.y = Math.sin(elapsed * 1.4 + i) * 0.08;
      }
    }
  }

  // 2. Animate Walking 3D Pedestrians along sidewalks (bounded safely west of the Khola river)
  for (let i = 0; i < rig.pedestrians.length; i++) {
    const p = rig.pedestrians[i];
    p.x += p.dir * p.speed * delta;
    if (p.dir === 1 && p.x > pedBound) p.x = -pedBound;
    if (p.dir === -1 && p.x < -pedBound) p.x = pedBound;
    p.root.position.x = p.x;

    const stride = elapsed * p.speed * 4.2 + p.phaseOffset;
    const swing = Math.sin(stride) * 0.55;
    p.leftLeg.rotation.x = swing;
    p.rightLeg.rotation.x = -swing;
    p.leftArm.rotation.x = -swing * 0.72;
    p.rightArm.rotation.x = swing * 0.72;
    p.root.position.y = Math.abs(Math.sin(stride)) * 0.032;
    if (p.head) {
      p.head.rotation.y = Math.sin(elapsed * 1.4 + p.phaseOffset) * 0.12;
      p.head.rotation.z = Math.cos(stride) * 0.04;
    }
  }

  // 3. Animate Realistic Garden Butterflies (figure-8 flower gliding + wing-beat kinematics)
  for (let i = 0; i < rig.butterflies.length; i++) {
    const b = rig.butterflies[i];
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

  // 4. Streetlamp dusk/night glow
  const bulbEmissive = isNightOrDusk ? 1.85 : 0.2;
  for (let i = 0; i < rig.streetLampGlows.length; i++) {
    rig.streetLampGlows[i].emissiveIntensity = bulbEmissive;
  }
}
