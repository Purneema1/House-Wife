import * as THREE from 'three';

export interface AquariumRig {
  group: THREE.Group;
  fishList: { mesh: THREE.Group; angle: number; speed: number; radius: number; y: number }[];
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

  // Aquatic plants
  const plantMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.75 });
  for (let i = 0; i < (isLarge ? 5 : 3); i++) {
    const plant = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.32, 6), plantMat);
    plant.position.set(-w * 0.32 + i * (w * 0.22), 0.94, (i % 2 === 0 ? 1 : -1) * 0.08);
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

  return { group, fishList };
}

export function animateAquarium(rig: AquariumRig, delta: number, elapsed: number) {
  rig.fishList.forEach((f, idx) => {
    f.angle += delta * f.speed;
    const x = Math.cos(f.angle) * f.radius;
    const z = Math.sin(f.angle * 1.5) * 0.14;
    const nextX = Math.cos(f.angle + 0.1) * f.radius;
    const nextZ = Math.sin((f.angle + 0.1) * 1.5) * 0.14;
    f.mesh.position.set(x, f.y + Math.sin(elapsed * 2.5 + idx) * 0.025, z);
    f.mesh.rotation.y = Math.atan2(-(nextZ - z), nextX - x);
  });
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

export function createCarModel(colorHex: number, isLuxury: boolean): THREE.Group {
  const car = new THREE.Group();

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    roughness: isLuxury ? 0.18 : 0.32,
    metalness: isLuxury ? 0.65 : 0.3,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
  });
  const cabinGlassMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    roughness: 0.12,
    metalness: 0.4,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.9 });
  const lightMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfef08a,
    emissiveIntensity: 0.6,
  });

  const length = isLuxury ? 3.5 : 3.0;
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.56, length), paintMat);
  chassis.position.y = 0.48;
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  car.add(chassis);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.5, length * 0.52), cabinGlassMat);
  cabin.position.set(0, 0.96, -0.1);
  cabin.castShadow = true;
  car.add(cabin);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.08, length * 0.46), paintMat);
  roof.position.set(0, 1.22, -0.1);
  car.add(roof);

  // Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.2, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.22, 12);
  rimGeo.rotateZ(Math.PI / 2);

  [
    [-0.82, 0.28, length * 0.3],
    [0.82, 0.28, length * 0.3],
    [-0.82, 0.28, -length * 0.3],
    [0.82, 0.28, -length * 0.3],
  ].forEach(([wx, wy, wz]) => {
    const tire = new THREE.Mesh(wheelGeo, tireMat);
    tire.position.set(wx, wy, wz);
    tire.castShadow = true;
    car.add(tire);
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.position.set(wx, wy, wz);
    car.add(rim);
  });

  // Headlights
  [-0.56, 0.56].forEach((hx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.08), lightMat);
    hl.position.set(hx, 0.5, length / 2 + 0.01);
    car.add(hl);
  });

  return car;
}
