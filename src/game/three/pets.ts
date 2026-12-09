import * as THREE from 'three';

export interface AquariumRig {
  group: THREE.Group;
  tankHeight: number;
  tankWidth: number;
  fishList: { mesh: THREE.Group; angle: number; speed: number; radius: number; y: number }[];
  bubbles: { mesh: THREE.Mesh; speed: number; baseX: number; baseZ: number; phase: number }[];
  foodFlakes: { mesh: THREE.Mesh; speed: number; swayPhase: number; xOffset: number; zOffset: number }[];
  filterLed: THREE.Mesh;
  glassGleam: THREE.Mesh;
}

export function createAquariumModel(isLarge: boolean): AquariumRig {
  const group = new THREE.Group();
  const w = isLarge ? 1.8 : 1.15;
  const h = isLarge ? 0.9 : 0.65;
  const d = 0.55;

  // Wooden cabinet stand
  const standMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.6, metalness: 0.05 });
  const stand = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.72, d + 0.06), standMat);
  stand.position.y = 0.36;
  stand.castShadow = true;
  stand.receiveShadow = true;
  group.add(stand);

  // Gravel base
  const gravelMat = new THREE.MeshStandardMaterial({ color: 0xd6b88d, roughness: 0.92 });
  const gravel = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, 0.08, d - 0.06), gravelMat);
  gravel.position.y = 0.76;
  group.add(gravel);

  // Corner bubble filter tower + glowing LED indicator
  const filterMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.3 });
  const filterPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, h - 0.08, 10), filterMat);
  filterPipe.position.set(w * 0.4, 0.76 + (h - 0.08) / 2, -d * 0.25);
  group.add(filterPipe);

  const filterStone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.048, 0.06, 10),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.5 })
  );
  filterStone.position.set(w * 0.4, 0.8, -d * 0.25);
  group.add(filterStone);

  const filterLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.018, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 1.2 })
  );
  filterLed.position.set(w * 0.4, 0.72 + h - 0.04, -d * 0.25 + 0.04);
  group.add(filterLed);

  // Aquatic plants
  const plantMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.75 });
  for (let i = 0; i < (isLarge ? 5 : 3); i++) {
    const plant = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.32, 6), plantMat);
    plant.position.set(-w * 0.32 + i * (w * 0.2), 0.94, (i % 2 === 0 ? 1 : -1) * 0.08);
    group.add(plant);
  }

  // Water & Glass Tank
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.28,
    roughness: 0.12,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const tank = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), waterMat);
  tank.position.y = 0.72 + h / 2;
  tank.renderOrder = 2;
  group.add(tank);

  // Front glass sparkle highlight sheet (flashes bright clean blue during Step 2 glass wipe)
  const glassGleam = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 0.92, h * 0.84),
    new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  glassGleam.position.set(0, 0.72 + h / 2, d / 2 + 0.004);
  glassGleam.renderOrder = 3;
  group.add(glassGleam);

  // Black frame rim
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.4 });
  const topRim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.05, d + 0.04), rimMat);
  topRim.position.y = 0.72 + h;
  group.add(topRim);

  // Colorful Swimming Fish
  const fishColors = [0xf97316, 0xfacc15, 0xec4899, 0x38bdf8, 0xa855f7];
  const fishList: AquariumRig['fishList'] = [];
  const count = isLarge ? 5 : 3;
  for (let i = 0; i < count; i++) {
    const fGroup = new THREE.Group();
    const fMat = new THREE.MeshStandardMaterial({
      color: fishColors[i % fishColors.length],
      roughness: 0.35,
      metalness: 0.1,
    });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), fMat);
    body.scale.set(1.5, 0.9, 0.6);
    fGroup.add(body);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.06, 4), fMat);
    tail.position.x = -0.08;
    tail.rotation.z = -Math.PI / 2;
    fGroup.add(tail);

    const y = 0.9 + (i % 3) * 0.14;
    fGroup.position.set(0, y, 0);
    group.add(fGroup);
    fishList.push({
      mesh: fGroup,
      angle: i * 1.4,
      speed: 0.9 + (i % 3) * 0.25,
      radius: w * 0.26,
      y,
    });
  }

  // Rising Oxygen Bubbles near filter airstone
  const bubbleMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.75,
  });
  const bubbleGeo = new THREE.SphereGeometry(0.015, 7, 7);
  const bubbles: AquariumRig['bubbles'] = [];
  for (let i = 0; i < 12; i++) {
    const mesh = new THREE.Mesh(bubbleGeo, bubbleMat);
    const baseX = w * 0.38 + ((i % 3) - 1) * 0.04;
    const baseZ = -d * 0.16 + ((i % 2) - 0.5) * 0.06;
    const startY = 0.82 + (i / 12) * (h - 0.16);
    mesh.position.set(baseX, startY, baseZ);
    group.add(mesh);
    bubbles.push({
      mesh,
      speed: 0.26 + (i % 4) * 0.07,
      baseX,
      baseZ,
      phase: i * 0.9,
    });
  }

  // Colorful Falling Tropical Fish Food Flakes (visible when feeding fish!)
  const flakeColors = [0xf97316, 0xfacc15, 0x22c55e, 0xfb7185];
  const flakeGeo = new THREE.BoxGeometry(0.024, 0.008, 0.02);
  const foodFlakes: AquariumRig['foodFlakes'] = [];
  for (let i = 0; i < 14; i++) {
    const flakeMat = new THREE.MeshStandardMaterial({
      color: flakeColors[i % flakeColors.length],
      roughness: 0.45,
      emissive: flakeColors[i % flakeColors.length],
      emissiveIntensity: 0.25,
    });
    const mesh = new THREE.Mesh(flakeGeo, flakeMat);
    const xOffset = ((i - 6.5) / 7) * (w * 0.34);
    const zOffset = Math.sin(i * 1.9) * (d * 0.24);
    mesh.position.set(xOffset, 0.72 + h - 0.06 - (i % 5) * 0.09, zOffset);
    mesh.visible = false;
    group.add(mesh);
    foodFlakes.push({
      mesh,
      speed: 0.16 + (i % 4) * 0.045,
      swayPhase: i * 1.1,
      xOffset,
      zOffset,
    });
  }

  return {
    group,
    tankHeight: h,
    tankWidth: w,
    fishList,
    bubbles,
    foodFlakes,
    filterLed,
    glassGleam,
  };
}

export function animateAquarium(
  rig: AquariumRig,
  delta: number,
  elapsed: number,
  isFeeding = false,
  choreStep = 0,
  tapBurst = 0
) {
  const minWaterY = 0.8;
  const maxWaterY = 0.72 + rig.tankHeight - 0.06;
  const fishExcited = isFeeding && (choreStep === 0 || tapBurst > 0.05);
  const speedBoost = isFeeding ? (fishExcited ? 2.4 : 1.55) + tapBurst * 0.8 : 1.0;

  rig.fishList.forEach((f, idx) => {
    f.angle += delta * f.speed * speedBoost;
    const x = Math.cos(f.angle) * f.radius;
    const z = Math.sin(f.angle * 1.5) * 0.14;
    const nextX = Math.cos(f.angle + 0.1) * f.radius;
    const nextZ = Math.sin((f.angle + 0.1) * 1.5) * 0.14;
    const targetY = fishExcited
      ? Math.min(maxWaterY - 0.08, f.y + 0.16 + Math.sin(elapsed * 6 + idx) * 0.04)
      : f.y + Math.sin(elapsed * 2.5 + idx) * 0.025;
    f.mesh.position.x = x;
    f.mesh.position.z = z;
    f.mesh.position.y = THREE.MathUtils.damp(f.mesh.position.y, targetY, 6, delta);
    f.mesh.rotation.y = Math.atan2(-(nextZ - z), nextX - x);
  });

  // Animate rising bubbles (faster during Step 2 bubble filter tune-up!)
  const bubbleBoost = isFeeding && choreStep >= 2 ? 2.6 + tapBurst * 1.1 : 1.0;
  rig.bubbles.forEach((b) => {
    let nextY = b.mesh.position.y + delta * b.speed * bubbleBoost;
    if (nextY > maxWaterY) {
      nextY = minWaterY + (nextY - maxWaterY) * 0.1;
    }
    b.mesh.position.set(
      b.baseX + Math.sin(elapsed * 4.5 + b.phase) * 0.018,
      nextY,
      b.baseZ + Math.cos(elapsed * 3.8 + b.phase) * 0.015
    );
    const sc = isFeeding && choreStep >= 2 ? 1.35 : 1.0;
    b.mesh.scale.setScalar(sc);
  });

  // Animate falling tropical food flakes on Step 0 (Sprinkle Tropical Flakes)
  const showFlakes = isFeeding && choreStep === 0;
  rig.foodFlakes.forEach((fl) => {
    fl.mesh.visible = showFlakes;
    if (showFlakes) {
      let fy = fl.mesh.position.y - delta * fl.speed * (1 + tapBurst * 1.2);
      if (fy < minWaterY + 0.04) {
        fy = maxWaterY - 0.02;
      }
      fl.mesh.position.set(
        fl.xOffset + Math.sin(elapsed * 3.0 + fl.swayPhase) * 0.045,
        fy,
        fl.zOffset + Math.cos(elapsed * 2.4 + fl.swayPhase) * 0.03
      );
      fl.mesh.rotation.x = elapsed * 2.2 + fl.swayPhase;
      fl.mesh.rotation.z = elapsed * 1.7;
    }
  });

  // Clean glass shine & filter LED pulse
  const ledMat = rig.filterLed.material as THREE.MeshStandardMaterial;
  ledMat.emissiveIntensity =
    isFeeding && choreStep >= 2 ? 1.8 + Math.sin(elapsed * 14) * 0.7 : 0.95;

  const gleamMat = rig.glassGleam.material as THREE.MeshBasicMaterial;
  gleamMat.opacity =
    isFeeding && choreStep === 1 ? 0.12 + Math.abs(Math.sin(elapsed * 8)) * 0.22 : 0;
}

export interface PetRig {
  group: THREE.Group;
  head: THREE.Group;
  tail: THREE.Mesh;
  legs: THREE.Mesh[];
  ball?: THREE.Mesh;
}

export function createCatModel(): PetRig {
  const group = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({ color: 0xfb923c, roughness: 0.85 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xffedd5, roughness: 0.85 });
  const pinkMat = new THREE.MeshBasicMaterial({ color: 0xf472b6 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.24, 6, 10), furMat);
  body.rotation.x = Math.PI / 2;
  body.position.y = 0.22;
  body.castShadow = true;
  group.add(body);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), creamMat);
  chest.position.set(0, 0.21, 0.12);
  group.add(chest);

  const head = new THREE.Group();
  head.position.set(0, 0.34, 0.18);
  group.add(head);

  const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), furMat);
  headSphere.castShadow = true;
  head.add(headSphere);

  [-0.065, 0.065].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.08, 4), furMat);
    ear.position.set(ex, 0.11, 0);
    head.add(ear);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), eyeMat);
    eye.position.set(ex * 0.65, 0.015, 0.095);
    head.add(eye);
  });

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), pinkMat);
  nose.position.set(0, -0.015, 0.11);
  head.add(nose);

  const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.22, 4, 8), furMat);
  tail.position.set(0, 0.28, -0.2);
  tail.rotation.x = -0.65;
  group.add(tail);

  const legs: THREE.Mesh[] = [];
  const legOffsets: [number, number][] = [
    [-0.06, 0.11],
    [0.06, 0.11],
    [-0.06, -0.11],
    [0.06, -0.11],
  ];
  legOffsets.forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.11, 4, 8), creamMat);
    leg.position.set(lx, 0.09, lz);
    leg.castShadow = true;
    group.add(leg);
    legs.push(leg);
  });

  return { group, head, tail, legs };
}

export function createDogModel(): PetRig {
  const group = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.8 });
  const snoutMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.8 });
  const collarMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4, metalness: 0.2 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.34, 6, 12), furMat);
  body.rotation.x = Math.PI / 2;
  body.position.y = 0.28;
  body.castShadow = true;
  group.add(body);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.022, 8, 16), collarMat);
  collar.position.set(0, 0.34, 0.19);
  collar.rotation.x = 0.9;
  group.add(collar);

  const head = new THREE.Group();
  head.position.set(0, 0.44, 0.24);
  group.add(head);

  const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), furMat);
  headSphere.castShadow = true;
  head.add(headSphere);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.12), snoutMat);
  snout.position.set(0, -0.03, 0.12);
  head.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), eyeMat);
  nose.position.set(0, -0.01, 0.18);
  head.add(nose);

  [-0.08, 0.08].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.07), furMat);
    ear.position.set(ex * 1.45, -0.01, -0.01);
    ear.rotation.z = ex > 0 ? -0.25 : 0.25;
    head.add(ear);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 8), eyeMat);
    eye.position.set(ex * 0.75, 0.03, 0.125);
    head.add(eye);
  });

  const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.22, 4, 8), furMat);
  tail.position.set(0, 0.35, -0.24);
  tail.rotation.x = -0.8;
  group.add(tail);

  const legs: THREE.Mesh[] = [];
  const legOffsets: [number, number][] = [
    [-0.08, 0.14],
    [0.08, 0.14],
    [-0.08, -0.14],
    [0.08, -0.14],
  ];
  legOffsets.forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.16, 4, 8), furMat);
    leg.position.set(lx, 0.12, lz);
    leg.castShadow = true;
    group.add(leg);
    legs.push(leg);
  });

  // Fetch ball nearby
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 })
  );
  ball.position.set(0.55, 0.075, 0.45);
  ball.castShadow = true;
  group.add(ball);

  return { group, head, tail, legs, ball };
}

export interface CarRig {
  group: THREE.Group;
  wheels: THREE.Group[];
  headlightMats: THREE.MeshStandardMaterial[];
  taillightMat: THREE.MeshStandardMaterial;
}

export function createCarModel(
  colorHex: number,
  isLuxury: boolean,
  isSports = false
): CarRig {
  const car = new THREE.Group();

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    roughness: isSports ? 0.12 : isLuxury ? 0.16 : 0.24,
    metalness: isSports ? 0.78 : isLuxury ? 0.7 : 0.38,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.28 });
  const carbonMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.45 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.92 });
  const stripeGoldMat = new THREE.MeshPhysicalMaterial({
    color: isSports ? 0xfacc15 : 0xf8fafc,
    roughness: 0.2,
    metalness: 0.65,
    clearcoat: 0.9,
  });
  const interiorMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    roughness: 0.06,
    metalness: 0.08,
    transparent: true,
    opacity: 0.25,
    depthWrite: false,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.88 });
  const rimMat = new THREE.MeshStandardMaterial({
    color: isSports ? 0xfbbf24 : 0xf1f5f9,
    roughness: 0.18,
    metalness: 0.9,
  });
  const caliperMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35, metalness: 0.4 });

  const length = isSports ? 3.72 : isLuxury ? 3.55 : 3.28;
  const halfL = length / 2;

  // 1. Undercarriage chassis floor + aerodynamic carbon side skirts
  const underbody = new THREE.Mesh(
    new THREE.BoxGeometry(isSports ? 1.82 : 1.68, 0.13, length - 0.14),
    isSports ? carbonMat : trimMat
  );
  underbody.position.set(0, isSports ? 0.25 : 0.28, 0);
  underbody.castShadow = true;
  car.add(underbody);

  // Sculpted lower main body shell
  const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(1.76, isSports ? 0.38 : 0.44, length), paintMat);
  lowerBody.position.set(0, isSports ? 0.48 : 0.52, 0);
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;
  car.add(lowerBody);

  // Side aerodynamic intake vents on modern/racing models
  if (isSports || isLuxury) {
    [-0.89, 0.89].forEach((sx) => {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.55), carbonMat);
      vent.position.set(sx, isSports ? 0.46 : 0.5, -0.22);
      car.add(vent);
    });
  }

  // Sloped front hood & sculpted trunk deck
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.13, length * 0.31), paintMat);
  hood.position.set(0, isSports ? 0.69 : 0.74, halfL - length * 0.17);
  hood.rotation.x = isSports ? 0.12 : 0.09;
  hood.castShadow = true;
  car.add(hood);

  // Hood aero scoop & twin racing stripes for racing model
  if (isSports) {
    const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 0.38), carbonMat);
    scoop.position.set(0, 0.77, halfL - 0.58);
    scoop.rotation.x = 0.12;
    car.add(scoop);
    [-0.14, 0.14].forEach((rx) => {
      const hoodStripe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.02, length * 0.31), stripeGoldMat);
      hoodStripe.position.set(rx, 0.75, halfL - length * 0.17);
      hoodStripe.rotation.x = 0.12;
      car.add(hoodStripe);
      const roofStripe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.02, length * 0.44), stripeGoldMat);
      roofStripe.position.set(rx, 1.48, -0.14);
      car.add(roofStripe);
    });
  }

  const trunkDeck = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.12, length * 0.2), paintMat);
  trunkDeck.position.set(0, isSports ? 0.72 : 0.76, -halfL + length * 0.12);
  trunkDeck.rotation.x = -0.05;
  trunkDeck.castShadow = true;
  car.add(trunkDeck);

  // Rear Spoiler / Tall GT Carbon Racing Wing
  if (isSports) {
    [-0.5, 0.5].forEach((px) => {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.28, 0.12), carbonMat);
      pylon.position.set(px, 0.9, -halfL + 0.16);
      pylon.rotation.x = -0.22;
      car.add(pylon);
    });
    const gtWing = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.05, 0.26), carbonMat);
    gtWing.position.set(0, 1.04, -halfL + 0.12);
    gtWing.rotation.x = -0.08;
    gtWing.castShadow = true;
    car.add(gtWing);
    [-0.88, 0.88].forEach((ex) => {
      const endPlate = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 0.3), paintMat);
      endPlate.position.set(ex, 1.03, -halfL + 0.12);
      car.add(endPlate);
    });
  } else {
    const spoiler = new THREE.Mesh(
      new THREE.BoxGeometry(1.52, 0.04, 0.14),
      isLuxury ? paintMat : trimMat
    );
    spoiler.position.set(0, 0.85, -halfL + 0.12);
    car.add(spoiler);
  }

  // Front Aero Splitter & Rear Diffuser + License Plates + Exhaust Pipes
  const frontBumper = new THREE.Mesh(
    new THREE.BoxGeometry(isSports ? 1.84 : 1.76, isSports ? 0.14 : 0.16, isSports ? 0.24 : 0.18),
    isSports ? carbonMat : trimMat
  );
  frontBumper.position.set(0, isSports ? 0.28 : 0.33, halfL + (isSports ? 0.06 : 0.03));
  car.add(frontBumper);

  const rearBumper = new THREE.Mesh(
    new THREE.BoxGeometry(isSports ? 1.82 : 1.76, 0.16, 0.18),
    isSports ? carbonMat : trimMat
  );
  rearBumper.position.set(0, 0.31, -halfL - 0.03);
  car.add(rearBumper);

  const plateMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  [halfL + 0.145, -halfL - 0.125].forEach((pz) => {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.015), plateMat);
    plate.position.set(0, 0.33, pz);
    car.add(plate);
  });

  const exhaustOffsets = isSports ? [-0.62, -0.49, 0.49, 0.62] : [-0.52, 0.52];
  exhaustOffsets.forEach((ex) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 0.14, 10), chromeMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(ex, 0.26, -halfL - 0.09);
    car.add(pipe);
  });

  // Modern Honeycomb/Chrome Front Grille + Badge
  const grille = new THREE.Mesh(
    new THREE.BoxGeometry(isSports ? 1.06 : 0.88, 0.2, 0.05),
    isSports ? carbonMat : chromeMat
  );
  grille.position.set(0, isSports ? 0.46 : 0.52, halfL + 0.015);
  car.add(grille);
  const grilleInner = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.15, 0.06), trimMat);
  grilleInner.position.set(0, isSports ? 0.46 : 0.52, halfL + 0.02);
  car.add(grilleInner);
  [-0.04, 0.04].forEach((gy) => {
    const slat = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.014, 0.07),
      isSports ? caliperMat : chromeMat
    );
    slat.position.set(0, (isSports ? 0.46 : 0.52) + gy, halfL + 0.022);
    car.add(slat);
  });
  const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 12), chromeMat);
  badge.rotation.x = Math.PI / 2;
  badge.position.set(0, isSports ? 0.55 : 0.53, halfL + 0.04);
  car.add(badge);

  // Wheel arch fenders
  const archGeo = new THREE.TorusGeometry(0.35, 0.06, 8, 16, Math.PI);
  archGeo.rotateY(Math.PI / 2);
  [
    [-0.86, 0.31, length * 0.31],
    [0.86, 0.31, length * 0.31],
    [-0.86, 0.31, -length * 0.31],
    [0.86, 0.31, -length * 0.31],
  ].forEach(([ax, ay, az]) => {
    const arch = new THREE.Mesh(archGeo, isSports ? carbonMat : trimMat);
    arch.position.set(ax, ay, az);
    car.add(arch);
  });

  // 2. Cabin Interior (Dashboard, Steering Wheel, 2 Front Seats so Umesh sits clearly inside!)
  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.24, 0.36), interiorMat);
  dash.position.set(0, 0.76, 0.34);
  car.add(dash);

  const steerColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.24, 8), trimMat);
  steerColumn.rotation.x = -0.95;
  steerColumn.position.set(-0.34, 0.86, 0.18);
  car.add(steerColumn);

  const steeringWheel = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 8, 16), trimMat);
  steeringWheel.rotation.x = 0.52;
  steeringWheel.position.set(-0.34, 0.92, 0.11);
  car.add(steeringWheel);

  [-0.34, 0.34].forEach((sx) => {
    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.12), interiorMat);
    seatBack.position.set(sx, 0.84, -0.34);
    seatBack.rotation.x = -0.15;
    car.add(seatBack);
    const headrest = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.16, 0.1),
      isSports ? caliperMat : interiorMat
    );
    headrest.position.set(sx, 1.18, -0.4);
    car.add(headrest);
  });

  // 3. Sleek Framed Cabin Pillars + Roof + Shark-Fin Antenna + Clear Windshield & Windows
  const roofY = isSports ? 1.44 : isLuxury ? 1.56 : 1.5;
  const roofZ = -0.14;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.07, length * 0.44), paintMat);
  roof.position.set(0, roofY, roofZ);
  roof.castShadow = true;
  car.add(roof);

  const antenna = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.12, 4), trimMat);
  antenna.position.set(0, roofY + 0.07, roofZ - length * 0.16);
  antenna.rotation.x = -0.35;
  car.add(antenna);

  // Corner roof pillars (A, B, C pillars)
  const pillarH = isSports ? 0.72 : isLuxury ? 0.8 : 0.75;
  const pillarY = isSports ? 1.08 : isLuxury ? 1.16 : 1.13;
  [
    [-0.68, 0.52, -0.34],
    [0.68, 0.52, -0.34],
    [-0.68, -0.78, 0.28],
    [0.68, -0.78, 0.28],
  ].forEach(([px, pz, tiltX]) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.08, pillarH, 0.09), trimMat);
    pillar.position.set(px, pillarY, pz);
    pillar.rotation.x = tiltX;
    car.add(pillar);
  });

  // Sloped front windshield + rear window + transparent side windows
  const windshield = new THREE.Mesh(
    new THREE.BoxGeometry(1.36, isSports ? 0.64 : isLuxury ? 0.72 : 0.66, 0.03),
    glassMat
  );
  windshield.position.set(0, pillarY - 0.01, 0.46);
  windshield.rotation.x = isSports ? -0.54 : -0.47;
  windshield.renderOrder = 3;
  car.add(windshield);

  const rearGlass = new THREE.Mesh(
    new THREE.BoxGeometry(1.34, isSports ? 0.58 : isLuxury ? 0.66 : 0.6, 0.03),
    glassMat
  );
  rearGlass.position.set(0, pillarY, -0.76);
  rearGlass.rotation.x = isSports ? 0.5 : 0.44;
  rearGlass.renderOrder = 3;
  car.add(rearGlass);

  [-0.71, 0.71].forEach((wx) => {
    const sideWin = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, isSports ? 0.54 : isLuxury ? 0.62 : 0.56, length * 0.36),
      glassMat
    );
    sideWin.position.set(wx, pillarY - 0.01, -0.14);
    sideWin.renderOrder = 3;
    car.add(sideWin);

    // Side wing mirrors & chrome door handles
    const mirrorArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.1), paintMat);
    mirrorArm.position.set(wx + (wx > 0 ? 0.16 : -0.16), 0.8, 0.44);
    car.add(mirrorArm);

    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.035, 0.16), chromeMat);
    handle.position.set(wx + (wx > 0 ? 0.17 : -0.17), 0.62, -0.05);
    car.add(handle);
  });

  // 4. 4 Detailed Rotating Alloy Wheels (+ red Brembo brake calipers!)
  const wheelTireGeo = new THREE.CylinderGeometry(0.31, 0.31, 0.24, 18);
  wheelTireGeo.rotateZ(Math.PI / 2);
  const wheelRimGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.25, 14);
  wheelRimGeo.rotateZ(Math.PI / 2);
  const spokeGeo = new THREE.BoxGeometry(0.26, 0.32, 0.038);

  const wheels: THREE.Group[] = [];
  [
    [-0.84, 0.31, length * 0.31],
    [0.84, 0.31, length * 0.31],
    [-0.84, 0.31, -length * 0.31],
    [0.84, 0.31, -length * 0.31],
  ].forEach(([wx, wy, wz]) => {
    const wGrp = new THREE.Group();
    wGrp.position.set(wx, wy, wz);
    const tire = new THREE.Mesh(wheelTireGeo, tireMat);
    tire.castShadow = true;
    wGrp.add(tire);
    const rim = new THREE.Mesh(wheelRimGeo, rimMat);
    wGrp.add(rim);
    const spoke1 = new THREE.Mesh(spokeGeo, trimMat);
    wGrp.add(spoke1);
    const spoke2 = new THREE.Mesh(spokeGeo, trimMat);
    spoke2.rotation.x = Math.PI / 2;
    wGrp.add(spoke2);
    if (isSports || isLuxury) {
      const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, 0.09), caliperMat);
      caliper.position.set(wx > 0 ? 0.02 : -0.02, 0.06, -0.09);
      wGrp.add(caliper);
    }
    car.add(wGrp);
    wheels.push(wGrp);
  });

  // 5. Glowing LED Headlights, Sharp DRL Lightbars & Ruby Taillights
  const headlightMats: THREE.MeshStandardMaterial[] = [];
  const drlMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0xbae6fd,
    emissiveIntensity: isSports ? 1.55 : 1.15,
  });
  [-0.6, 0.6].forEach((hx) => {
    const hlMat = new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xfef08a,
      emissiveIntensity: 0.7,
      roughness: 0.18,
    });
    headlightMats.push(hlMat);
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.08), hlMat);
    hl.position.set(hx, isSports ? 0.51 : 0.56, halfL + 0.015);
    car.add(hl);
    const drl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.024, 0.09), drlMat);
    drl.position.set(hx, isSports ? 0.45 : 0.49, halfL + 0.018);
    car.add(drl);
  });

  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.7,
    roughness: 0.25,
  });
  if (isSports || isLuxury) {
    // Full-width modern LED rear lightbar
    const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.065, 0.07), taillightMat);
    tailBar.position.set(0, 0.56, -halfL - 0.01);
    car.add(tailBar);
  } else {
    [-0.6, 0.6].forEach((tx) => {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.11, 0.08), taillightMat);
      tl.position.set(tx, 0.58, -halfL - 0.01);
      car.add(tl);
    });
  }

  return { group: car, wheels, headlightMats, taillightMat };
}

export function animateCarWheels(
  carRig: CarRig,
  speed: number,
  delta: number,
  isNightOrMoving: boolean,
  isBraking = false
) {
  for (let i = 0; i < carRig.wheels.length; i++) {
    carRig.wheels[i].rotation.x += speed * delta * 3.2;
  }
  const beam = isNightOrMoving ? 1.65 : 0.45;
  for (let i = 0; i < carRig.headlightMats.length; i++) {
    carRig.headlightMats[i].emissiveIntensity = beam;
  }
  if (carRig.taillightMat) {
    carRig.taillightMat.emissiveIntensity = isBraking ? 2.8 : isNightOrMoving ? 0.95 : 0.45;
  }
}

export interface VacuumRig {
  group: THREE.Group;
  dustSwirl: THREE.Group;
  brushRoller: THREE.Group;
  suctionCone: THREE.Mesh;
  headlightMat: THREE.MeshStandardMaterial;
}

export function createRealisticVacuumModel(accentHex: number, isStanding: boolean): VacuumRig {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: accentHex,
    roughness: 0.25,
    metalness: 0.42,
    clearcoat: 0.85,
  });
  const slateMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.48, metalness: 0.35 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.88 });
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.88 });
  const cycloneCoreMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.32, metalness: 0.6 });
  const hepaMat = new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.4 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.08,
    metalness: 0.05,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });

  // Build assembly inside an inner rig: nozzle sits at local origin (0, 0, 0) pointing +Z.
  // When isStanding=false (held by hand), shift assembly so ergonomic grip sits near (0,0,0) and nozzle rests cleanly on floor ahead.
  const rig = new THREE.Group();
  if (isStanding) {
    rig.position.set(0, 0, 0);
  } else {
    rig.position.set(0, -0.58, 0.74);
  }
  group.add(rig);

  // 1. Motorized Floor Nozzle Head + Clear Roller Cover + Spinning Brush Roller + LED Headlight
  const nozzle = new THREE.Group();
  nozzle.position.set(0, 0.042, 0);
  rig.add(nozzle);

  const headHousing = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.068, 0.21), slateMat);
  headHousing.castShadow = true;
  nozzle.add(headHousing);

  const headTopAccent = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.022, 0.13), bodyMat);
  headTopAccent.position.set(0, 0.036, -0.02);
  nozzle.add(headTopAccent);

  // Front transparent polycarbonate roller window
  const rollerWindow = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.026, 0.085), glassMat);
  rollerWindow.position.set(0, 0.035, 0.06);
  rollerWindow.renderOrder = 3;
  nozzle.add(rollerWindow);

  // Spinning Beater-Bar Brush Roller inside nozzle
  const brushRoller = new THREE.Group();
  brushRoller.position.set(0, -0.008, 0.06);
  const rollerCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.32, 10),
    chromeMat
  );
  rollerCore.rotation.z = Math.PI / 2;
  brushRoller.add(rollerCore);
  for (let b = 0; b < 6; b++) {
    const bristle = new THREE.Mesh(
      new THREE.BoxGeometry(0.038, 0.056, 0.012),
      new THREE.MeshStandardMaterial({
        color: b % 2 === 0 ? 0xf43f5e : 0x38bdf8,
        roughness: 0.75,
      })
    );
    bristle.position.set(-0.125 + b * 0.05, 0, 0);
    bristle.rotation.x = (b / 6) * Math.PI;
    brushRoller.add(bristle);
  }
  nozzle.add(brushRoller);

  // Front protective rubber bumper & bright cool LED headlight beam strip
  const frontBumper = new THREE.Mesh(
    new THREE.BoxGeometry(0.39, 0.024, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 })
  );
  frontBumper.position.set(0, -0.014, 0.112);
  nozzle.add(frontBumper);

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x7dd3fc,
    emissiveIntensity: isStanding ? 0.25 : 1.75,
  });
  const headlightStrip = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.016, 0.015), headlightMat);
  headlightStrip.position.set(0, 0.012, 0.11);
  nozzle.add(headlightStrip);

  // Side stabilizer rubber wheels with chrome hubcaps
  [-0.2, 0.2].forEach((wx) => {
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.032, 14), rubberMat);
    tire.rotation.z = Math.PI / 2;
    tire.position.set(wx, 0.015, -0.065);
    tire.castShadow = true;
    nozzle.add(tire);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.036, 10), chromeMat);
    hub.rotation.z = Math.PI / 2;
    hub.position.set(wx, 0.015, -0.065);
    nozzle.add(hub);
  });

  // Swivel ball neck connecting nozzle to wand
  const swivelBall = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), slateMat);
  swivelBall.position.set(0, 0.045, -0.07);
  nozzle.add(swivelBall);

  // Volumetric Suction Cone beneath front nozzle intake
  const suctionCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.21, 0.24, 14, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  suctionCone.position.set(0, 0.04, 0.08);
  suctionCone.visible = !isStanding;
  rig.add(suctionCone);

  // 2. Tilted Upright Stem / Telescopic Chrome Wand + Clear Cyclone Bin + Handle
  const stemPivot = new THREE.Group();
  stemPivot.position.set(0, 0.075, -0.07);
  stemPivot.rotation.x = isStanding ? -0.14 : -0.78;
  rig.add(stemPivot);

  const chromeWand = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.62, 12), chromeMat);
  chromeWand.position.set(0, 0.31, 0);
  chromeWand.castShadow = true;
  stemPivot.add(chromeWand);

  // Lower quick-release collar
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.06, 10), slateMat);
  collar.position.set(0, 0.05, 0);
  stemPivot.add(collar);

  // Curved Flexible Ribbed Suction Hose linking nozzle back into upper cyclone intake!
  const hoseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.035, 0.03, -0.03),
    new THREE.Vector3(0.07, 0.24, -0.08),
    new THREE.Vector3(0.06, 0.48, -0.06),
    new THREE.Vector3(0.02, 0.64, 0.01),
  ]);
  const hoseGeo = new THREE.TubeGeometry(hoseCurve, 16, 0.017, 8, false);
  const hoseMesh = new THREE.Mesh(hoseGeo, rubberMat);
  hoseMesh.castShadow = true;
  stemPivot.add(hoseMesh);

  // Clear Transparent Cyclone Dust Canister + Gold Multi-Cyclone Core + Dust Swirl + HEPA Filter
  const motorUnit = new THREE.Group();
  motorUnit.position.set(0, 0.72, 0);
  stemPivot.add(motorUnit);

  const clearBin = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.068, 0.22, 16), glassMat);
  clearBin.renderOrder = 3;
  motorUnit.add(clearBin);

  const cycloneCone = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.022, 0.16, 12), cycloneCoreMat);
  cycloneCone.position.y = 0.02;
  motorUnit.add(cycloneCone);

  const binBottomCap = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.068, 0.024, 14), slateMat);
  binBottomCap.position.y = -0.11;
  motorUnit.add(binBottomCap);

  const hepaCap = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.075, 0.09, 14), hepaMat);
  hepaCap.position.y = 0.145;
  motorUnit.add(hepaCap);

  // Swirling dust specks visible inside clear bin!
  const dustSwirl = new THREE.Group();
  const speckMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.9 });
  for (let i = 0; i < 8; i++) {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), speckMat);
    const a = (i / 8) * Math.PI * 2;
    sp.position.set(Math.cos(a) * 0.045, -0.06 + (i % 4) * 0.036, Math.sin(a) * 0.045);
    dustSwirl.add(sp);
  }
  motorUnit.add(dustSwirl);

  // Motor rear body pod + Looped Ergonomic Pistol Handle + Red Power Trigger + Battery LED bar
  const motorPod = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.16, 0.14), bodyMat);
  motorPod.position.set(0, 0.11, -0.09);
  motorPod.castShadow = true;
  motorUnit.add(motorPod);

  const handleLoop = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.018, 8, 14, Math.PI * 1.25), slateMat);
  handleLoop.rotation.y = Math.PI / 2;
  handleLoop.rotation.z = -0.3;
  handleLoop.position.set(0, 0.11, -0.15);
  motorUnit.add(handleLoop);

  const powerTrigger = new THREE.Mesh(
    new THREE.BoxGeometry(0.022, 0.045, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 })
  );
  powerTrigger.position.set(0, 0.12, -0.11);
  motorUnit.add(powerTrigger);

  const batteryLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.016, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.5 })
  );
  batteryLed.position.set(0, 0.195, -0.09);
  motorUnit.add(batteryLed);

  return { group, dustSwirl, brushRoller, suctionCone, headlightMat };
}

