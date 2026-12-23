import * as THREE from 'three';

function createTabbyFurTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const base = ctx.createLinearGradient(0, 0, 0, 256);
    base.addColorStop(0, '#c2591b');
    base.addColorStop(0.45, '#ea7828');
    base.addColorStop(1, '#f59e56');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);

    // Classic ginger tabby tiger stripes
    ctx.strokeStyle = 'rgba(124, 45, 18, 0.58)';
    ctx.lineCap = 'round';
    for (let y = 14; y < 250; y += 22) {
      ctx.lineWidth = 6 + ((y * 7) % 5);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(70, y - 10, 180, y + 10, 256, y - 2);
      ctx.stroke();
    }

    // Fine directional fur hair strokes for soft furry sheen
    for (let i = 0; i < 900; i++) {
      const fx = (i * 53) % 256;
      const fy = (i * 97) % 256;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(255, 237, 213, 0.22)' : 'rgba(124, 45, 18, 0.16)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + 5, fy + 2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createGoldenFurTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#c28312');
    grad.addColorStop(0.5, '#eab308');
    grad.addColorStop(1, '#fde047');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Warm golden dappled fur tufts
    for (let i = 0; i < 1100; i++) {
      const x = (i * 67) % 256;
      const y = (i * 113) % 256;
      ctx.strokeStyle =
        i % 4 === 0
          ? 'rgba(254, 249, 195, 0.28)'
          : i % 3 === 0
            ? 'rgba(161, 98, 7, 0.22)'
            : 'rgba(217, 119, 6, 0.18)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 6, y + 3);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createFishScaleTexture(primaryHex: string, stripeHex: string, bellyHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 64);
    grad.addColorStop(0, primaryHex);
    grad.addColorStop(0.68, primaryHex);
    grad.addColorStop(1, bellyHex);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 64);

    // Tropical vertical reef bands
    ctx.fillStyle = stripeHex;
    [32, 68, 100].forEach((sx) => {
      ctx.fillRect(sx - 6, 0, 12, 64);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
      ctx.fillRect(sx - 8, 0, 2, 64);
      ctx.fillRect(sx + 6, 0, 2, 64);
      ctx.fillStyle = stripeHex;
    });

    // Subtle iridescent fish scale arcs
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 1;
    for (let y = 8; y < 58; y += 8) {
      for (let x = 6; x < 124; x += 10) {
        ctx.beginPath();
        ctx.arc(x + ((y / 8) % 2) * 5, y, 4, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSisalRopeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#d6b482';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 6) {
      ctx.fillStyle = y % 12 === 0 ? '#b8925d' : '#e5c99d';
      ctx.fillRect(0, y, 128, 3);
      ctx.strokeStyle = 'rgba(120, 80, 35, 0.25)';
      ctx.beginPath();
      ctx.moveTo(0, y + 3);
      ctx.lineTo(128, y + 3);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 3);
  return tex;
}

export interface AquariumRig {
  group: THREE.Group;
  tankHeight: number;
  tankWidth: number;
  fishList: {
    mesh: THREE.Group;
    tailPivot: THREE.Group;
    pecL: THREE.Mesh;
    pecR: THREE.Mesh;
    angle: number;
    speed: number;
    radius: number;
    y: number;
  }[];
  bubbles: { mesh: THREE.Mesh; speed: number; baseX: number; baseZ: number; phase: number }[];
  foodFlakes: { mesh: THREE.Mesh; speed: number; swayPhase: number; xOffset: number; zOffset: number }[];
  filterLed: THREE.Mesh;
  glassGleam: THREE.Mesh;
  dispose: () => void;
}

export function createAquariumModel(isLarge: boolean): AquariumRig {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(res: T): T => {
    disposables.push(res);
    return res;
  };

  const w = isLarge ? 1.82 : 1.18;
  const h = isLarge ? 0.92 : 0.68;
  const d = 0.56;

  // 1. Detailed Walnut Wooden Cabinet Stand with Recessed Doors, Plinth & Chrome Pulls
  const standMat = track(new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.58, metalness: 0.06 }));
  const standTrimMat = track(new THREE.MeshStandardMaterial({ color: 0x3f2614, roughness: 0.65 }));
  const chromeMat = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.88 }));

  const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(w + 0.1, 0.08, d + 0.08)), standTrimMat);
  plinth.position.y = 0.04;
  group.add(plinth);

  const stand = new THREE.Mesh(track(new THREE.BoxGeometry(w + 0.06, 0.6, d + 0.05)), standMat);
  stand.position.y = 0.38;
  stand.castShadow = true;
  stand.receiveShadow = true;
  group.add(stand);

  const standTopTrim = new THREE.Mesh(track(new THREE.BoxGeometry(w + 0.1, 0.05, d + 0.08)), standTrimMat);
  standTopTrim.position.y = 0.705;
  group.add(standTopTrim);

  // Front cabinet doors & handles
  const doorW = w * 0.44;
  [-w * 0.24, w * 0.24].forEach((dx, di) => {
    const door = new THREE.Mesh(track(new THREE.BoxGeometry(doorW, 0.5, 0.025)), standTrimMat);
    door.position.set(dx, 0.38, d / 2 + 0.032);
    group.add(door);
    const pull = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 8)), chromeMat);
    pull.position.set(dx + (di === 0 ? doorW * 0.32 : -doorW * 0.32), 0.41, d / 2 + 0.052);
    group.add(pull);
  });

  // 2. Layered River Gravel Bed, Smooth River Stones & Driftwood Arch
  const gravelMat = track(new THREE.MeshStandardMaterial({ color: 0xd6b88d, roughness: 0.92 }));
  const gravel = new THREE.Mesh(track(new THREE.BoxGeometry(w - 0.06, 0.075, d - 0.06)), gravelMat);
  gravel.position.y = 0.768;
  group.add(gravel);

  const stoneMat = track(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.72 }));
  const pebbleGeo = track(new THREE.DodecahedronGeometry(0.048, 1));
  for (let p = 0; p < (isLarge ? 10 : 6); p++) {
    const pebble = new THREE.Mesh(pebbleGeo, stoneMat);
    pebble.position.set(
      -w * 0.36 + p * (w * 0.08),
      0.81,
      Math.sin(p * 2.1) * (d * 0.22)
    );
    pebble.scale.set(1.2, 0.65, 0.9);
    pebble.rotation.y = p * 0.8;
    group.add(pebble);
  }

  // Sunken Driftwood Branch & Sea Anemone Accent
  const driftCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-w * 0.24, 0.8, 0.08),
    new THREE.Vector3(-w * 0.08, 0.96, -0.02),
    new THREE.Vector3(w * 0.12, 0.88, 0.05),
  ]);
  const driftWood = new THREE.Mesh(
    track(new THREE.TubeGeometry(driftCurve, 12, 0.032, 7, false)),
    track(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 }))
  );
  group.add(driftWood);

  const coralMat = track(new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.55 }));
  const coral = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.06, 0)), coralMat);
  coral.position.set(-w * 0.25, 0.84, -0.06);
  coral.scale.set(1.3, 0.85, 1.1);
  group.add(coral);

  // 3. Multi-Blade Aquatic Plants (Amazon Sword & Vallisneria Ribbons)
  const plantMat = track(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.68, side: THREE.DoubleSide }));
  const plantMatLight = track(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.68, side: THREE.DoubleSide }));
  const bladeGeo = track(new THREE.ConeGeometry(0.026, 0.34, 5));
  bladeGeo.translate(0, 0.17, 0);
  const clusterCount = isLarge ? 5 : 3;
  for (let i = 0; i < clusterCount; i++) {
    const cx = -w * 0.34 + i * (w * 0.18);
    const cz = (i % 2 === 0 ? 1 : -1) * 0.11;
    for (let b = 0; b < 4; b++) {
      const blade = new THREE.Mesh(bladeGeo, b % 2 === 0 ? plantMat : plantMatLight);
      blade.position.set(cx + (b - 1.5) * 0.015, 0.79, cz);
      blade.rotation.z = (b - 1.5) * 0.18;
      blade.rotation.x = Math.sin(b * 1.4) * 0.14;
      blade.scale.set(1, 0.75 + (b % 3) * 0.22, 0.35);
      group.add(blade);
    }
  }

  // 4. Corner Bubble Filter Tower + Ceramic Airstone + LED Status Light
  const filterMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.3 }));
  const filterPipe = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.042, h - 0.08, 10)), filterMat);
  filterPipe.position.set(w * 0.4, 0.76 + (h - 0.08) / 2, -d * 0.25);
  group.add(filterPipe);

  const filterStone = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.042, 0.048, 0.06, 10)),
    track(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.5 }))
  );
  filterStone.position.set(w * 0.4, 0.8, -d * 0.25);
  group.add(filterStone);

  const filterLed = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.018, 8, 8)),
    track(new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 1.2 }))
  );
  filterLed.position.set(w * 0.4, 0.72 + h - 0.04, -d * 0.25 + 0.04);
  group.add(filterLed);

  // 5. Clear Aquarium Water & Glass Tank + Overhead LED Light Hood
  const waterMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.24,
      roughness: 0.1,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    })
  );
  const tank = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), waterMat);
  tank.position.y = 0.72 + h / 2;
  tank.renderOrder = 2;
  group.add(tank);

  const glassGleam = new THREE.Mesh(
    track(new THREE.PlaneGeometry(w * 0.92, h * 0.84)),
    track(
      new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    )
  );
  glassGleam.position.set(0, 0.72 + h / 2, d / 2 + 0.004);
  glassGleam.renderOrder = 3;
  group.add(glassGleam);

  const rimMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.45 }));
  const topRim = new THREE.Mesh(track(new THREE.BoxGeometry(w + 0.04, 0.055, d + 0.04)), rimMat);
  topRim.position.y = 0.72 + h;
  group.add(topRim);

  const hoodLightBar = new THREE.Mesh(
    track(new THREE.BoxGeometry(w * 0.78, 0.018, 0.08)),
    track(new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x7dd3fc, emissiveIntensity: 1.5 }))
  );
  hoodLightBar.position.set(0, 0.72 + h - 0.025, 0);
  group.add(hoodLightBar);

  // 6. Sculpted Multi-Part Tropical Fish with Striped Scales, Articulated Tail & Fins + 3D Eyes
  const fishPalettes = [
    { body: '#f97316', stripe: '#ffffff', belly: '#fed7aa', fin: 0xfb923c },
    { body: '#0284c7', stripe: '#facc15', belly: '#bae6fd', fin: 0x38bdf8 },
    { body: '#facc15', stripe: '#1e293b', belly: '#fef9c3', fin: 0xfde047 },
    { body: '#ec4899', stripe: '#fdf2f8', belly: '#fbcfe8', fin: 0xf472b6 },
    { body: '#a855f7', stripe: '#38bdf8', belly: '#e9d5ff', fin: 0xc084fc },
  ];

  // Streamlined fish body profile (Lathe rotated along +X forward axis)
  const fishPts = [
    new THREE.Vector2(0.001, -0.072),
    new THREE.Vector2(0.02, -0.05),
    new THREE.Vector2(0.042, -0.012),
    new THREE.Vector2(0.044, 0.024),
    new THREE.Vector2(0.026, 0.056),
    new THREE.Vector2(0.001, 0.074),
  ];
  const fishBodyGeo = track(new THREE.LatheGeometry(fishPts, 14));
  fishBodyGeo.rotateZ(-Math.PI / 2);
  fishBodyGeo.scale(1.0, 1.05, 0.54);

  const eyeWhiteMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const eyePupilMat = track(new THREE.MeshBasicMaterial({ color: 0x0f172a }));
  const finGeo = track(new THREE.ConeGeometry(0.032, 0.068, 4));
  const pecGeo = track(new THREE.ConeGeometry(0.016, 0.038, 4));
  const fishEyeGeo = track(new THREE.SphereGeometry(0.01, 8, 8));
  const fishPupilGeo = track(new THREE.SphereGeometry(0.0055, 6, 6));

  const fishList: AquariumRig['fishList'] = [];
  const count = isLarge ? 6 : 4;
  for (let i = 0; i < count; i++) {
    const pal = fishPalettes[i % fishPalettes.length];
    const scaleTex = track(createFishScaleTexture(pal.body, pal.stripe, pal.belly));
    const fMat = track(new THREE.MeshStandardMaterial({ map: scaleTex, roughness: 0.3, metalness: 0.12 }));
    const finMat = track(
      new THREE.MeshStandardMaterial({
        color: pal.fin,
        roughness: 0.4,
        transparent: true,
        opacity: 0.86,
        side: THREE.DoubleSide,
      })
    );

    const fGroup = new THREE.Group();
    const body = new THREE.Mesh(fishBodyGeo, fMat);
    fGroup.add(body);

    // Swept dorsal crest fin & lower ventral fin
    const dorsalFin = new THREE.Mesh(finGeo, finMat);
    dorsalFin.position.set(-0.008, 0.048, 0);
    dorsalFin.rotation.z = 0.55;
    dorsalFin.scale.set(0.95, 0.85, 0.16);
    fGroup.add(dorsalFin);

    const ventralFin = new THREE.Mesh(pecGeo, finMat);
    ventralFin.position.set(-0.01, -0.04, 0);
    ventralFin.rotation.z = Math.PI - 0.45;
    ventralFin.scale.set(0.9, 0.85, 0.16);
    fGroup.add(ventralFin);

    // Pectoral side fins
    const pecL = new THREE.Mesh(pecGeo, finMat);
    pecL.position.set(0.014, -0.008, 0.024);
    pecL.rotation.set(0.65, 0, 0.8);
    pecL.scale.set(0.7, 0.85, 0.18);
    fGroup.add(pecL);

    const pecR = new THREE.Mesh(pecGeo, finMat);
    pecR.position.set(0.014, -0.008, -0.024);
    pecR.rotation.set(-0.65, 0, 0.8);
    pecR.scale.set(0.7, 0.85, 0.18);
    fGroup.add(pecR);

    // Articulated forked caudal tail fin
    const tailPivot = new THREE.Group();
    tailPivot.position.set(-0.068, 0, 0);
    const tailUpper = new THREE.Mesh(finGeo, finMat);
    tailUpper.position.set(-0.026, 0.014, 0);
    tailUpper.rotation.z = -Math.PI / 2 + 0.35;
    tailUpper.scale.set(0.7, 0.78, 0.16);
    tailPivot.add(tailUpper);
    const tailLower = new THREE.Mesh(finGeo, finMat);
    tailLower.position.set(-0.026, -0.014, 0);
    tailLower.rotation.z = -Math.PI / 2 - 0.35;
    tailLower.scale.set(0.7, 0.78, 0.16);
    tailPivot.add(tailLower);
    fGroup.add(tailPivot);

    // 3D Eyes on both sides
    [-1, 1].forEach((side) => {
      const eyeW = new THREE.Mesh(fishEyeGeo, eyeWhiteMat);
      eyeW.position.set(0.042, 0.012, side * 0.018);
      fGroup.add(eyeW);
      const pupil = new THREE.Mesh(fishPupilGeo, eyePupilMat);
      pupil.position.set(0.046, 0.012, side * 0.023);
      fGroup.add(pupil);
    });

    const y = 0.88 + (i % 3) * (isLarge ? 0.17 : 0.12);
    fGroup.position.set(0, y, 0);
    group.add(fGroup);
    fishList.push({
      mesh: fGroup,
      tailPivot,
      pecL,
      pecR,
      angle: i * 1.35,
      speed: 0.85 + (i % 3) * 0.26,
      radius: w * 0.27,
      y,
    });
  }

  // 7. Rising Oxygen Bubbles near filter airstone
  const bubbleMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.75,
    })
  );
  const bubbleGeo = track(new THREE.SphereGeometry(0.014, 7, 7));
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

  // 8. Colorful Falling Tropical Fish Food Flakes (visible when feeding fish!)
  const flakeColors = [0xf97316, 0xfacc15, 0x22c55e, 0xfb7185];
  const flakeGeo = track(new THREE.BoxGeometry(0.024, 0.008, 0.02));
  const foodFlakes: AquariumRig['foodFlakes'] = [];
  for (let i = 0; i < 14; i++) {
    const flakeMat = track(
      new THREE.MeshStandardMaterial({
        color: flakeColors[i % flakeColors.length],
        roughness: 0.45,
        emissive: flakeColors[i % flakeColors.length],
        emissiveIntensity: 0.25,
      })
    );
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
    dispose: () => {
      disposables.forEach((item) => item.dispose());
    },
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

    // Articulated tail & pectoral fin flutter
    const swimBeat = elapsed * (8.5 * speedBoost) + idx * 1.7;
    f.tailPivot.rotation.y = Math.sin(swimBeat) * 0.42;
    f.pecL.rotation.y = Math.sin(swimBeat + 0.8) * 0.32;
    f.pecR.rotation.y = -Math.sin(swimBeat + 0.8) * 0.32;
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
  tail: THREE.Object3D;
  legs: THREE.Object3D[];
  ears?: THREE.Object3D[];
  tongue?: THREE.Object3D;
  ball?: THREE.Mesh;
  dispose: () => void;
}

export function createCatModel(variant: 'classic' | 'persian' = 'classic'): PetRig {
  const isPersian = variant === 'persian';
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(res: T): T => {
    disposables.push(res);
    return res;
  };

  const tabbyTex = isPersian ? null : track(createTabbyFurTexture());
  const furMat = track(
    new THREE.MeshStandardMaterial(
      isPersian
        ? { color: 0xfefefe, roughness: 0.92, metalness: 0.02 }
        : { map: tabbyTex, roughness: 0.86, metalness: 0.02 }
    )
  );
  const stripeMat = track(
    new THREE.MeshStandardMaterial({ color: isPersian ? 0xfce7f3 : 0xb45309, roughness: 0.88 })
  );
  const creamMat = track(
    new THREE.MeshStandardMaterial({ color: isPersian ? 0xffffff : 0xfff5e6, roughness: 0.92 })
  );
  const pinkMat = track(new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.38 }));
  const scleraMat = track(
    new THREE.MeshBasicMaterial({ color: isPersian ? 0xffffff : 0xfef9c3 })
  );
  const irisMat = track(
    new THREE.MeshStandardMaterial({
      color: isPersian ? 0x0284c7 : 0x16a34a,
      roughness: 0.14,
      emissive: isPersian ? 0x38bdf8 : 0x000000,
      emissiveIntensity: isPersian ? 0.28 : 0,
    })
  );
  const pupilMat = track(new THREE.MeshBasicMaterial({ color: 0x090d16 }));
  const gleamMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const collarMat = track(
    new THREE.MeshStandardMaterial({
      color: isPersian ? 0xec4899 : 0x0d9488,
      roughness: 0.35,
      metalness: isPersian ? 0.25 : 0.15,
    })
  );
  const bellMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.18, metalness: 0.9 }));
  const whiskerMat = track(new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.45 }));

  if (isPersian) {
    // Cute princess ribbon bow on chest & tiny gold crown on forehead
    const bowGeo = track(new THREE.ConeGeometry(0.036, 0.056, 6));
    const leftBow = new THREE.Mesh(bowGeo, pinkMat);
    leftBow.rotation.z = -Math.PI / 2;
    leftBow.position.set(-0.044, 0.228, 0.188);
    group.add(leftBow);
    const rightBow = new THREE.Mesh(bowGeo, pinkMat);
    rightBow.rotation.z = Math.PI / 2;
    rightBow.position.set(0.044, 0.228, 0.188);
    group.add(rightBow);
    const bowCenter = new THREE.Mesh(track(new THREE.SphereGeometry(0.018, 8, 8)), bellMat);
    bowCenter.position.set(0, 0.228, 0.194);
    group.add(bowCenter);
    group.scale.setScalar(1.06);
  }

  // 1. Sculpted Torso, Haunches, Fluffy Cream Chest Ruff & Collar + Gold Bell
  const torso = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.105, 0.25, 8, 14)), furMat);
  torso.rotation.x = Math.PI / 2;
  torso.position.set(0, 0.215, -0.01);
  torso.scale.set(0.95, 1.0, 1.06);
  torso.castShadow = true;
  group.add(torso);

  const hindquarters = new THREE.Mesh(track(new THREE.SphereGeometry(0.112, 14, 12)), furMat);
  hindquarters.position.set(0, 0.215, -0.13);
  hindquarters.scale.set(0.94, 0.98, 1.05);
  hindquarters.castShadow = true;
  group.add(hindquarters);

  const belly = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.072, 0.22, 6, 10)), creamMat);
  belly.rotation.x = Math.PI / 2;
  belly.position.set(0, 0.165, 0.0);
  group.add(belly);

  const chestBib = new THREE.Mesh(track(new THREE.SphereGeometry(0.092, 12, 12)), creamMat);
  chestBib.position.set(0, 0.225, 0.135);
  chestBib.scale.set(0.92, 1.05, 0.85);
  group.add(chestBib);

  const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.068, 0.084, 0.09, 12)), furMat);
  neck.position.set(0, 0.295, 0.145);
  neck.rotation.x = 0.28;
  group.add(neck);

  const collar = new THREE.Mesh(track(new THREE.TorusGeometry(0.082, 0.015, 8, 18)), collarMat);
  collar.position.set(0, 0.285, 0.145);
  collar.rotation.x = Math.PI / 2 + 0.32;
  group.add(collar);

  const bell = new THREE.Mesh(track(new THREE.SphereGeometry(0.022, 10, 10)), bellMat);
  bell.position.set(0, 0.248, 0.215);
  group.add(bell);

  // 2. Detailed Cat Head: Cranium, Whisker Pads, Sculpted Pink Nose, Layered Slit Eyes, Inner Ears & Whiskers
  const head = new THREE.Group();
  head.position.set(0, 0.365, 0.195);
  group.add(head);

  const cranium = new THREE.Mesh(track(new THREE.SphereGeometry(0.112, 16, 14)), furMat);
  cranium.scale.set(1.06, 0.96, 0.98);
  cranium.castShadow = true;
  head.add(cranium);

  // Soft puffy cream muzzle cheeks & chin
  [-0.026, 0.026].forEach((mx) => {
    const pad = new THREE.Mesh(track(new THREE.SphereGeometry(0.036, 10, 10)), creamMat);
    pad.position.set(mx, -0.025, 0.092);
    pad.scale.set(1.0, 0.85, 0.85);
    head.add(pad);
  });
  const chin = new THREE.Mesh(track(new THREE.SphereGeometry(0.028, 10, 8)), creamMat);
  chin.position.set(0, -0.052, 0.082);
  chin.scale.set(1.1, 0.72, 0.85);
  head.add(chin);

  // Triangular pink nose
  const nose = new THREE.Mesh(track(new THREE.ConeGeometry(0.016, 0.016, 3)), pinkMat);
  nose.position.set(0, -0.008, 0.118);
  nose.rotation.x = Math.PI / 2;
  nose.rotation.z = Math.PI;
  head.add(nose);

  // Expressive Layered Cat Eyes + Pointed Ears + Whiskers
  const ears: THREE.Object3D[] = [];
  const earOuterGeo = track(new THREE.ConeGeometry(0.044, 0.088, 5));
  const earInnerGeo = track(new THREE.ConeGeometry(0.026, 0.06, 4));
  const whiskerGeo = track(new THREE.CylinderGeometry(0.0018, 0.001, 0.095, 5));
  whiskerGeo.rotateZ(Math.PI / 2);

  [-1, 1].forEach((side) => {
    const earPivot = new THREE.Group();
    earPivot.position.set(side * 0.068, 0.084, -0.004);
    earPivot.rotation.z = -side * 0.24;
    earPivot.rotation.y = side * 0.2;

    const earOuter = new THREE.Mesh(earOuterGeo, stripeMat);
    earOuter.position.y = 0.036;
    earOuter.castShadow = true;
    earPivot.add(earOuter);

    const earInner = new THREE.Mesh(earInnerGeo, pinkMat);
    earInner.position.set(0, 0.03, 0.014);
    earPivot.add(earInner);
    head.add(earPivot);
    ears.push(earPivot);

    // Layered cat eye (sclera, emerald iris, vertical slit pupil, white gleam)
    const eyeGrp = new THREE.Group();
    eyeGrp.position.set(side * 0.045, 0.018, 0.095);
    eyeGrp.rotation.y = side * 0.26;
    const sclera = new THREE.Mesh(track(new THREE.SphereGeometry(0.021, 10, 10)), scleraMat);
    sclera.scale.set(1.0, 0.92, 0.65);
    eyeGrp.add(sclera);
    const iris = new THREE.Mesh(track(new THREE.SphereGeometry(0.016, 10, 10)), irisMat);
    iris.position.z = 0.007;
    iris.scale.set(0.95, 0.95, 0.6);
    eyeGrp.add(iris);
    const pupil = new THREE.Mesh(track(new THREE.BoxGeometry(0.006, 0.021, 0.01)), pupilMat);
    pupil.position.z = 0.013;
    eyeGrp.add(pupil);
    const gleam = new THREE.Mesh(track(new THREE.SphereGeometry(0.0045, 6, 6)), gleamMat);
    gleam.position.set(0.006, 0.007, 0.016);
    eyeGrp.add(gleam);
    head.add(eyeGrp);

    // 3 fine whiskers per cheek
    [-0.012, -0.024, -0.036].forEach((wy, wi) => {
      const wh = new THREE.Mesh(whiskerGeo, whiskerMat);
      wh.position.set(side * 0.068, wy, 0.092);
      wh.rotation.z = side * (0.14 - wi * 0.13);
      wh.rotation.y = -side * 0.22;
      head.add(wh);
    });
  });

  // 3. Graceful S-Curved Articulated Tail (TubeGeometry along CatmullRomCurve3)
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.24, -0.22);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.06, -0.09),
    new THREE.Vector3(0, 0.18, -0.13),
    new THREE.Vector3(0, 0.27, -0.07),
  ]);
  const tailMesh = new THREE.Mesh(track(new THREE.TubeGeometry(tailCurve, 14, 0.022, 8, false)), furMat);
  tailMesh.castShadow = true;
  tailPivot.add(tailMesh);
  const tailTip = new THREE.Mesh(track(new THREE.SphereGeometry(0.023, 8, 8)), creamMat);
  tailTip.position.set(0, 0.27, -0.07);
  tailPivot.add(tailTip);
  group.add(tailPivot);

  // 4. Four Articulated Legs Pivoted at Hip/Shoulder with Cream Paws Grounded at y = 0
  const legs: THREE.Object3D[] = [];
  const upperLegGeo = track(new THREE.CapsuleGeometry(0.029, 0.07, 5, 8));
  const lowerLegGeo = track(new THREE.CapsuleGeometry(0.023, 0.065, 5, 8));
  const pawGeo = track(new THREE.SphereGeometry(0.028, 10, 8));

  const legOffsets: [number, number][] = [
    [-0.062, 0.115],
    [0.062, 0.115],
    [-0.066, -0.125],
    [0.066, -0.125],
  ];
  legOffsets.forEach(([lx, lz]) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(lx, 0.175, lz);

    const upper = new THREE.Mesh(upperLegGeo, furMat);
    upper.position.y = -0.045;
    upper.castShadow = true;
    legPivot.add(upper);

    const lower = new THREE.Mesh(lowerLegGeo, creamMat);
    lower.position.set(0, -0.11, 0.008);
    lower.castShadow = true;
    legPivot.add(lower);

    const paw = new THREE.Mesh(pawGeo, creamMat);
    paw.position.set(0, -0.155, 0.02);
    paw.scale.set(0.95, 0.65, 1.25);
    legPivot.add(paw);

    group.add(legPivot);
    legs.push(legPivot);
  });

  return {
    group,
    head,
    tail: tailPivot,
    legs,
    ears,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

export function createDogModel(variant: 'classic' | 'pomeranian' = 'classic'): PetRig {
  const isPom = variant === 'pomeranian';
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(res: T): T => {
    disposables.push(res);
    return res;
  };

  const goldenTex = isPom ? null : track(createGoldenFurTexture());
  const furMat = track(
    new THREE.MeshStandardMaterial(
      isPom
        ? { color: 0xfef3c7, roughness: 0.94, metalness: 0.01 }
        : { map: goldenTex, roughness: 0.84, metalness: 0.02 }
    )
  );
  const earFurMat = track(
    new THREE.MeshStandardMaterial({ color: isPom ? 0xf59e0b : 0xb45309, roughness: 0.88 })
  );
  const creamMat = track(
    new THREE.MeshStandardMaterial({ color: isPom ? 0xffffff : 0xfef3c7, roughness: 0.92 })
  );
  const snoutMat = track(
    new THREE.MeshStandardMaterial({ color: isPom ? 0xfef9c3 : 0xfde68a, roughness: 0.85 })
  );
  const collarMat = track(
    new THREE.MeshStandardMaterial({
      color: isPom ? 0xf43f5e : 0xdc2626,
      roughness: 0.36,
      metalness: isPom ? 0.2 : 0.15,
    })
  );
  const brassMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.2, metalness: 0.9 }));
  const noseMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.18, metalness: 0.1 }));
  const scleraMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const irisMat = track(new THREE.MeshStandardMaterial({ color: isPom ? 0x1e293b : 0x451a03, roughness: 0.16 }));
  const pupilMat = track(new THREE.MeshBasicMaterial({ color: 0x090d16 }));
  const tongueMat = track(new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.35 }));

  if (isPom) {
    // Extra fluffy cloud mane & cute rosy bow for Pomeranian puppy
    const cloudMane = new THREE.Mesh(track(new THREE.SphereGeometry(0.185, 14, 12)), creamMat);
    cloudMane.position.set(0, 0.32, 0.14);
    cloudMane.scale.set(1.06, 0.96, 0.82);
    group.add(cloudMane);
    const bowGeo = track(new THREE.ConeGeometry(0.038, 0.06, 6));
    const bowMat = track(new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.4 }));
    const lBow = new THREE.Mesh(bowGeo, bowMat);
    lBow.rotation.z = -Math.PI / 2;
    lBow.position.set(-0.048, 0.28, 0.28);
    group.add(lBow);
    const rBow = new THREE.Mesh(bowGeo, bowMat);
    rBow.rotation.z = Math.PI / 2;
    rBow.position.set(0.048, 0.28, 0.28);
    group.add(rBow);
    group.scale.setScalar(0.84);
  }

  // 1. Broad Muscular Golden Retriever Body + Fluffy Cream Chest Ruff + Leather Collar & Brass Tag
  const torso = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.14, 0.33, 8, 14)), furMat);
  torso.rotation.x = Math.PI / 2;
  torso.position.set(0, 0.29, 0.01);
  torso.scale.set(0.96, 1.0, 1.04);
  torso.castShadow = true;
  group.add(torso);

  const chestRuff = new THREE.Mesh(track(new THREE.SphereGeometry(0.138, 14, 12)), creamMat);
  chestRuff.position.set(0, 0.295, 0.175);
  chestRuff.scale.set(0.92, 1.04, 0.86);
  chestRuff.castShadow = true;
  group.add(chestRuff);

  const belly = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.1, 0.24, 6, 10)), creamMat);
  belly.rotation.x = Math.PI / 2;
  belly.position.set(0, 0.225, 0.01);
  group.add(belly);

  const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.095, 0.118, 0.13, 12)), furMat);
  neck.position.set(0, 0.39, 0.19);
  neck.rotation.x = 0.32;
  group.add(neck);

  const collar = new THREE.Mesh(track(new THREE.TorusGeometry(0.112, 0.02, 8, 18)), collarMat);
  collar.position.set(0, 0.375, 0.195);
  collar.rotation.x = Math.PI / 2 + 0.34;
  group.add(collar);

  const tagRing = new THREE.Mesh(track(new THREE.CylinderGeometry(0.024, 0.024, 0.008, 12)), brassMat);
  tagRing.rotation.x = Math.PI / 2;
  tagRing.position.set(0, 0.325, 0.29);
  group.add(tagRing);

  // 2. Sculpted Puppy Head: Brow, Muzzle, Lower Jaw, Wet Black Nose, Happy Lolling Tongue & Floppy Ears
  const head = new THREE.Group();
  head.position.set(0, 0.485, 0.245);
  group.add(head);

  const skull = new THREE.Mesh(track(new THREE.SphereGeometry(0.135, 16, 14)), furMat);
  skull.scale.set(1.02, 0.96, 1.0);
  skull.castShadow = true;
  head.add(skull);

  // Rounded muzzle & lower jaw
  const muzzleUpper = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.058, 0.07, 6, 12)), snoutMat);
  muzzleUpper.rotation.x = Math.PI / 2;
  muzzleUpper.position.set(0, -0.024, 0.115);
  muzzleUpper.scale.set(1.05, 1.0, 0.85);
  head.add(muzzleUpper);

  const lowerJaw = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.042, 0.052, 6, 10)), creamMat);
  lowerJaw.rotation.x = Math.PI / 2;
  lowerJaw.position.set(0, -0.064, 0.105);
  lowerJaw.scale.set(0.95, 1.0, 0.72);
  head.add(lowerJaw);

  // Happy panting pink tongue
  const tongue = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.02, 0.042, 5, 8)), tongueMat);
  tongue.position.set(0.01, -0.068, 0.145);
  tongue.rotation.x = 0.65;
  tongue.rotation.z = -0.15;
  tongue.scale.set(1.0, 1.0, 0.45);
  head.add(tongue);

  // Glossy wet black dog nose
  const nose = new THREE.Mesh(track(new THREE.SphereGeometry(0.028, 10, 10)), noseMat);
  nose.position.set(0, -0.008, 0.174);
  nose.scale.set(1.18, 0.86, 0.88);
  head.add(nose);

  // Warm puppy eyes, eyebrows & two-part floppy Retriever ears
  const ears: THREE.Object3D[] = [];
  const earUpperGeo = track(new THREE.CapsuleGeometry(0.042, 0.06, 5, 8));
  const earFlapGeo = track(new THREE.CapsuleGeometry(0.045, 0.085, 5, 8));

  [-1, 1].forEach((side) => {
    // Layered warm brown eye with white catchlight
    const eyeGrp = new THREE.Group();
    eyeGrp.position.set(side * 0.056, 0.036, 0.11);
    eyeGrp.rotation.y = side * 0.22;
    const sclera = new THREE.Mesh(track(new THREE.SphereGeometry(0.022, 10, 10)), scleraMat);
    sclera.scale.set(1.0, 0.95, 0.65);
    eyeGrp.add(sclera);
    const iris = new THREE.Mesh(track(new THREE.SphereGeometry(0.018, 10, 10)), irisMat);
    iris.position.z = 0.006;
    eyeGrp.add(iris);
    const pupil = new THREE.Mesh(track(new THREE.SphereGeometry(0.011, 8, 8)), pupilMat);
    pupil.position.z = 0.014;
    eyeGrp.add(pupil);
    const gleam = new THREE.Mesh(track(new THREE.SphereGeometry(0.005, 6, 6)), scleraMat);
    gleam.position.set(0.006, 0.007, 0.019);
    eyeGrp.add(gleam);
    head.add(eyeGrp);

    // Expressive soft brow tuft
    const brow = new THREE.Mesh(track(new THREE.SphereGeometry(0.022, 8, 8)), creamMat);
    brow.position.set(side * 0.052, 0.066, 0.105);
    brow.scale.set(1.25, 0.6, 0.7);
    head.add(brow);

    // Floppy folded Retriever ear
    const earPivot = new THREE.Group();
    earPivot.position.set(side * 0.118, 0.055, -0.01);
    earPivot.rotation.z = -side * 0.24;
    earPivot.rotation.x = 0.14;
    const earTop = new THREE.Mesh(earUpperGeo, earFurMat);
    earTop.position.set(side * 0.01, -0.035, 0);
    earTop.scale.set(0.55, 1.0, 1.15);
    earPivot.add(earTop);
    const earBottom = new THREE.Mesh(earFlapGeo, earFurMat);
    earBottom.position.set(side * 0.018, -0.105, 0.012);
    earBottom.scale.set(0.5, 1.0, 1.25);
    earBottom.castShadow = true;
    earPivot.add(earBottom);
    head.add(earPivot);
    ears.push(earPivot);
  });

  // 3. Curved Feathered Retriever Tail (TubeGeometry)
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.33, -0.2);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.06, -0.09),
    new THREE.Vector3(0, 0.16, -0.16),
    new THREE.Vector3(0, 0.25, -0.18),
  ]);
  const tailMain = new THREE.Mesh(track(new THREE.TubeGeometry(tailCurve, 12, 0.03, 8, false)), furMat);
  tailMain.castShadow = true;
  tailPivot.add(tailMain);
  const tailFeather = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.024, 0.14, 4, 8)), creamMat);
  tailFeather.position.set(0, 0.13, -0.135);
  tailFeather.rotation.x = 0.65;
  tailPivot.add(tailFeather);
  group.add(tailPivot);

  // 4. Four Articulated Muscular Legs with Cream-Tipped Paws Grounded at y = 0
  const legs: THREE.Object3D[] = [];
  const upperGeo = track(new THREE.CapsuleGeometry(0.042, 0.095, 5, 8));
  const lowerGeo = track(new THREE.CapsuleGeometry(0.032, 0.09, 5, 8));
  const pawGeo = track(new THREE.SphereGeometry(0.038, 10, 8));

  const legOffsets: [number, number][] = [
    [-0.088, 0.145],
    [0.088, 0.145],
    [-0.092, -0.145],
    [0.092, -0.145],
  ];
  legOffsets.forEach(([lx, lz]) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(lx, 0.24, lz);

    const upper = new THREE.Mesh(upperGeo, furMat);
    upper.position.y = -0.06;
    upper.castShadow = true;
    legPivot.add(upper);

    const lower = new THREE.Mesh(lowerGeo, creamMat);
    lower.position.set(0, -0.15, 0.01);
    lower.castShadow = true;
    legPivot.add(lower);

    const paw = new THREE.Mesh(pawGeo, creamMat);
    paw.position.set(0, -0.212, 0.026);
    paw.scale.set(0.95, 0.68, 1.3);
    legPivot.add(paw);

    group.add(legPivot);
    legs.push(legPivot);
  });

  return {
    group,
    head,
    tail: tailPivot,
    legs,
    ears,
    tongue,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

export interface PetFeedingStationRig {
  kind: 'cat' | 'dog';
  group: THREE.Group;
  foodMound: THREE.Mesh;
  liquidSurface: THREE.Mesh;
  rippleRing: THREE.Mesh;
  kibbleDrops: THREE.Mesh[];
  liquidDrops: THREE.Mesh[];
  hearts: THREE.Group[];
  fetchBall?: THREE.Group;
  featherToy?: THREE.Group;
  foodFill: number;
  liquidFill: number;
  dispose: () => void;
}

function createHeartShapeMesh(mat: THREE.Material, track: <T extends { dispose: () => void }>(res: T) => T): THREE.Group {
  const heart = new THREE.Group();
  const lobeGeo = track(new THREE.SphereGeometry(0.026, 8, 8));
  const l1 = new THREE.Mesh(lobeGeo, mat);
  l1.position.set(-0.016, 0.015, 0);
  heart.add(l1);
  const l2 = new THREE.Mesh(lobeGeo, mat);
  l2.position.set(0.016, 0.015, 0);
  heart.add(l2);
  const tip = new THREE.Mesh(track(new THREE.ConeGeometry(0.036, 0.052, 8)), mat);
  tip.rotation.x = Math.PI;
  tip.position.set(0, -0.016, 0);
  heart.add(tip);
  return heart;
}

export function createPetFeedingStationModel(kind: 'cat' | 'dog'): PetFeedingStationRig {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(res: T): T => {
    disposables.push(res);
    return res;
  };

  // Textured Silicone Feeding Mat
  const matCanvas = document.createElement('canvas');
  matCanvas.width = 256;
  matCanvas.height = 128;
  const mCtx = matCanvas.getContext('2d');
  if (mCtx) {
    mCtx.fillStyle = kind === 'cat' ? '#0f766e' : '#9f1239';
    mCtx.fillRect(0, 0, 256, 128);
    mCtx.strokeStyle = kind === 'cat' ? '#5eead4' : '#fda4af';
    mCtx.lineWidth = 6;
    mCtx.strokeRect(8, 8, 240, 112);
    // Cute paw emblem in center
    mCtx.fillStyle = kind === 'cat' ? '#99f6e4' : '#fecdd3';
    mCtx.beginPath();
    mCtx.arc(128, 72, 12, 0, Math.PI * 2);
    mCtx.fill();
    [
      [111, 52],
      [122, 46],
      [134, 46],
      [145, 52],
    ].forEach(([px, py]) => {
      mCtx.beginPath();
      mCtx.arc(px, py, 4.5, 0, Math.PI * 2);
      mCtx.fill();
    });
  }
  const matTex = track(new THREE.CanvasTexture(matCanvas));
  matTex.colorSpace = THREE.SRGBColorSpace;
  const matMesh = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.62, 0.014, 0.34)),
    track(new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.72 }))
  );
  matMesh.position.set(0, 0.007, 0);
  matMesh.receiveShadow = true;
  group.add(matMesh);

  const bowlOuterMat = track(
    kind === 'cat'
      ? new THREE.MeshPhysicalMaterial({ color: 0xfda4af, roughness: 0.22, clearcoat: 0.75 })
      : new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.86 })
  );
  const bowlInnerMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55 }));

  const bowlR = kind === 'cat' ? 0.095 : 0.125;
  const bowlBaseR = kind === 'cat' ? 0.112 : 0.145;
  const bowlH = kind === 'cat' ? 0.056 : 0.074;
  const bowlOffsetX = kind === 'cat' ? 0.14 : 0.165;

  // Left Bowl: Crunchy Kibble / Salmon Feast
  const leftBowlGrp = new THREE.Group();
  leftBowlGrp.position.set(-bowlOffsetX, 0.014, 0);
  const foodOuter = new THREE.Mesh(track(new THREE.CylinderGeometry(bowlR, bowlBaseR, bowlH, 16)), bowlOuterMat);
  foodOuter.position.y = bowlH * 0.5;
  foodOuter.castShadow = true;
  leftBowlGrp.add(foodOuter);
  const foodRecess = new THREE.Mesh(track(new THREE.CylinderGeometry(bowlR * 0.86, bowlR * 0.82, 0.012, 14)), bowlInnerMat);
  foodRecess.position.y = bowlH - 0.012;
  leftBowlGrp.add(foodRecess);

  const foodMoundMat = track(
    new THREE.MeshStandardMaterial({
      color: kind === 'cat' ? 0xfb7185 : 0x92400e,
      roughness: 0.82,
    })
  );
  const foodMound = new THREE.Mesh(track(new THREE.SphereGeometry(bowlR * 0.78, 12, 10)), foodMoundMat);
  foodMound.position.set(0, bowlH * 0.62, 0);
  foodMound.scale.set(1.0, 0.36, 1.0);
  leftBowlGrp.add(foodMound);

  // Crunchy kibble pellets resting on mound & falling droplets above bowl
  const pelletMat = track(new THREE.MeshStandardMaterial({ color: kind === 'cat' ? 0xf97316 : 0x78350f, roughness: 0.88 }));
  const pelletGeo = track(new THREE.SphereGeometry(0.012, 6, 6));
  const kibbleDrops: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const drop = new THREE.Mesh(pelletGeo, pelletMat);
    const angle = (i / 8) * Math.PI * 2;
    drop.position.set(Math.cos(angle) * 0.032, bowlH + 0.08 + i * 0.04, Math.sin(angle) * 0.032);
    drop.visible = false;
    leftBowlGrp.add(drop);
    kibbleDrops.push(drop);
  }
  group.add(leftBowlGrp);

  // Right Bowl: Creamy Fresh Milk (Cat) or Cool Blue Water (Dog)
  const rightBowlGrp = new THREE.Group();
  rightBowlGrp.position.set(bowlOffsetX, 0.014, 0);
  const waterOuter = new THREE.Mesh(track(new THREE.CylinderGeometry(bowlR, bowlBaseR, bowlH, 16)), bowlOuterMat);
  waterOuter.position.y = bowlH * 0.5;
  waterOuter.castShadow = true;
  rightBowlGrp.add(waterOuter);
  const waterRecess = new THREE.Mesh(track(new THREE.CylinderGeometry(bowlR * 0.86, bowlR * 0.82, 0.012, 14)), bowlInnerMat);
  waterRecess.position.y = bowlH - 0.015;
  rightBowlGrp.add(waterRecess);

  const liquidMat = track(
    kind === 'cat'
      ? new THREE.MeshPhysicalMaterial({ color: 0xfffbeb, roughness: 0.14, clearcoat: 0.9 })
      : new THREE.MeshPhysicalMaterial({
          color: 0x38bdf8,
          roughness: 0.08,
          transparent: true,
          opacity: 0.86,
          clearcoat: 1.0,
        })
  );
  const liquidSurface = new THREE.Mesh(track(new THREE.CylinderGeometry(bowlR * 0.84, bowlR * 0.82, 0.018, 14)), liquidMat);
  liquidSurface.position.y = bowlH * 0.72;
  rightBowlGrp.add(liquidSurface);

  const rippleRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(bowlR * 0.45, 0.005, 6, 16)),
    track(
      new THREE.MeshBasicMaterial({
        color: kind === 'cat' ? 0xfef3c7 : 0xbae6fd,
        transparent: true,
        opacity: 0.75,
      })
    )
  );
  rippleRing.rotation.x = Math.PI / 2;
  rippleRing.position.y = bowlH * 0.88;
  rippleRing.visible = false;
  rightBowlGrp.add(rippleRing);

  const dropGeo = track(new THREE.SphereGeometry(0.011, 7, 7));
  const liquidDrops: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const ld = new THREE.Mesh(dropGeo, liquidMat);
    ld.scale.set(0.78, 1.45, 0.78);
    ld.position.set((i % 3 - 1) * 0.018, bowlH + 0.06 + i * 0.045, ((i + 1) % 3 - 1) * 0.016);
    ld.visible = false;
    rightBowlGrp.add(ld);
    liquidDrops.push(ld);
  }
  group.add(rightBowlGrp);

  // Cozy Lounge Cushion / Feather Toy (Cat) OR Bone Toy + Grounded Red Fetch Ball (Dog)
  let fetchBall: THREE.Group | undefined;
  let featherToy: THREE.Group | undefined;
  if (kind === 'cat') {
    const cushion = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.24, 0.26, 0.055, 16)),
      track(new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.86 }))
    );
    cushion.position.set(-0.48, 0.028, -0.05);
    cushion.receiveShadow = true;
    group.add(cushion);
    const cushionInner = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.18, 0.18, 0.03, 14)),
      track(new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.9 }))
    );
    cushionInner.position.set(-0.48, 0.052, -0.05);
    group.add(cushionInner);

    featherToy = new THREE.Group();
    featherToy.position.set(0.39, 0.025, 0.08);
    const wandStick = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.008, 0.008, 0.28, 6)),
      track(new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.4 }))
    );
    wandStick.rotation.z = Math.PI / 2 - 0.15;
    wandStick.rotation.y = 0.4;
    featherToy.add(wandStick);
    const featherPlume = new THREE.Mesh(
      track(new THREE.ConeGeometry(0.028, 0.08, 6)),
      track(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.65 }))
    );
    featherPlume.rotation.z = -Math.PI / 2;
    featherPlume.position.set(0.15, 0.018, -0.06);
    featherToy.add(featherPlume);
    group.add(featherToy);
  } else {
    // Dog Bone Chew Toy
    const boneMat = track(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 }));
    const bone = new THREE.Group();
    bone.position.set(-0.42, 0.024, 0.14);
    bone.rotation.y = 0.55;
    const boneShaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.018, 0.14, 8)), boneMat);
    boneShaft.rotation.z = Math.PI / 2;
    bone.add(boneShaft);
    const knobGeo = track(new THREE.SphereGeometry(0.024, 8, 8));
    [-0.07, 0.07].forEach((bx) => {
      [-0.015, 0.015].forEach((bz) => {
        const k = new THREE.Mesh(knobGeo, boneMat);
        k.position.set(bx, 0, bz);
        bone.add(k);
      });
    });
    group.add(bone);

    // Interactive Red & Cream Stitched Tennis Fetch Ball
    fetchBall = new THREE.Group();
    const ballCore = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.082, 14, 14)),
      track(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.42 }))
    );
    ballCore.castShadow = true;
    fetchBall.add(ballCore);
    const ballStripe = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.08, 0.009, 6, 18)),
      track(new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.55 }))
    );
    fetchBall.add(ballStripe);
    fetchBall.position.set(0.42, 0.082, 0.18);
    group.add(fetchBall);
  }

  // Floating Pink Love Hearts (shown when petted / enjoying meal!)
  const heartMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xe11d48,
      emissiveIntensity: 0.55,
      roughness: 0.3,
    })
  );
  const hearts: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const h = createHeartShapeMesh(heartMat, track);
    h.position.set((i - 1) * 0.18, 0.65 + i * 0.12, -0.18);
    h.visible = false;
    group.add(h);
    hearts.push(h);
  }

  return {
    kind,
    group,
    foodMound,
    liquidSurface,
    rippleRing,
    kibbleDrops,
    liquidDrops,
    hearts,
    fetchBall,
    featherToy,
    foodFill: 0.45,
    liquidFill: 0.45,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

export function animatePetFeedingStation(
  station: PetFeedingStationRig,
  delta: number,
  elapsed: number,
  isFeeding: boolean,
  choreStep: number,
  tapBurst: number
) {
  const targetFood = isFeeding
    ? choreStep === 0
      ? Math.min(1.0, 0.45 + tapBurst * 0.55)
      : 1.0
    : 0.65;
  const targetLiquid = isFeeding
    ? choreStep === 0
      ? 0.35
      : choreStep === 1
        ? Math.min(1.0, 0.5 + tapBurst * 0.5)
        : 1.0
    : 0.72;

  station.foodFill = THREE.MathUtils.damp(station.foodFill, targetFood, 6.5, delta);
  station.liquidFill = THREE.MathUtils.damp(station.liquidFill, targetLiquid, 6.5, delta);

  const moundScaleXZ = 0.75 + station.foodFill * 0.32;
  const moundScaleY = 0.22 + station.foodFill * 0.36;
  station.foodMound.scale.set(moundScaleXZ, moundScaleY, moundScaleXZ);
  const baseBowlH = station.kind === 'cat' ? 0.056 : 0.074;
  station.foodMound.position.y = baseBowlH * (0.46 + station.foodFill * 0.36);

  station.liquidSurface.position.y = baseBowlH * (0.38 + station.liquidFill * 0.52);
  station.liquidSurface.scale.setScalar(0.84 + station.liquidFill * 0.16);

  const pouringFood = isFeeding && choreStep === 0;
  for (let i = 0; i < station.kibbleDrops.length; i++) {
    const drop = station.kibbleDrops[i];
    drop.visible = pouringFood;
    if (pouringFood) {
      const fallPhase = (elapsed * (tapBurst > 0 ? 3.2 : 1.9) + i * 0.13) % 1.0;
      const angle = i * 0.85 + elapsed * 2.5;
      drop.position.set(
        Math.cos(angle) * 0.028 * (1 - fallPhase * 0.5),
        baseBowlH + 0.32 * (1 - fallPhase),
        Math.sin(angle) * 0.028 * (1 - fallPhase * 0.5)
      );
    }
  }

  const pouringLiquid = isFeeding && choreStep === 1;
  station.rippleRing.visible = pouringLiquid || (isFeeding && choreStep === 2);
  if (station.rippleRing.visible) {
    const rp = (elapsed * 2.2) % 1.0;
    station.rippleRing.scale.setScalar(0.45 + rp * 0.9);
    station.rippleRing.position.y = station.liquidSurface.position.y + 0.008;
  }
  for (let i = 0; i < station.liquidDrops.length; i++) {
    const ld = station.liquidDrops[i];
    ld.visible = pouringLiquid;
    if (pouringLiquid) {
      const lp = (elapsed * (tapBurst > 0 ? 3.4 : 2.1) + i * 0.15) % 1.0;
      ld.position.set(
        ((i % 3) - 1) * 0.015,
        baseBowlH + 0.34 * (1 - lp),
        (((i + 1) % 3) - 1) * 0.012
      );
    }
  }

  // Feather toy wiggle for Whiskers
  if (station.featherToy) {
    station.featherToy.rotation.y = isFeeding && choreStep >= 2 ? Math.sin(elapsed * 8) * 0.35 : Math.sin(elapsed * 1.4) * 0.08;
  }

  // Interactive Fetch Ball physics for Bruno (Station local origin is (-4.65, 0, 7.95))
  if (station.fetchBall) {
    if (isFeeding && choreStep === 2) {
      // Throw -> bounce across sunny front yard lawn -> Bruno retrieves
      const cycle = (elapsed * 0.72) % 1.0;
      if (cycle < 0.52) {
        const arcT = cycle / 0.52;
        const arcX = THREE.MathUtils.lerp(0.28, 2.15, arcT);
        const arcZ = THREE.MathUtils.lerp(0.45, 1.15, arcT);
        const arcY = 0.082 + Math.abs(Math.sin(arcT * Math.PI * 2.2)) * (0.95 * (1 - arcT * 0.55));
        station.fetchBall.position.set(arcX, arcY, arcZ);
      } else {
        const retT = (cycle - 0.52) / 0.48;
        const retX = THREE.MathUtils.lerp(2.15, 0.35, retT);
        const retZ = THREE.MathUtils.lerp(1.15, 0.25, retT);
        const bounce = 0.16 + Math.abs(Math.sin(elapsed * 10)) * 0.06;
        station.fetchBall.position.set(retX, bounce, retZ);
      }
      station.fetchBall.rotation.x += delta * 9;
      station.fetchBall.rotation.z += delta * 6;
    } else {
      station.fetchBall.position.set(0.42, 0.082, 0.18);
      station.fetchBall.rotation.set(0, 0, 0);
    }
  }

  // Floating Hearts
  const showHearts = isFeeding && (choreStep >= 2 || tapBurst > 0.15);
  for (let i = 0; i < station.hearts.length; i++) {
    const h = station.hearts[i];
    h.visible = showHearts;
    if (showHearts) {
      const hp = (elapsed * 0.85 + i * 0.33) % 1.0;
      h.position.set(
        (i - 1) * 0.22 + Math.sin(elapsed * 3.5 + i) * 0.06,
        0.58 + hp * 0.52,
        -0.25 + Math.cos(elapsed * 2.8 + i) * 0.05
      );
      const sc = Math.sin(hp * Math.PI) * 1.15;
      h.scale.setScalar(Math.max(0.05, sc));
      h.rotation.y = elapsed * 2.2 + i;
    }
  }
}

export interface PetPlayTowerRig {
  group: THREE.Group;
  toyBall: THREE.Object3D;
  dispose: () => void;
}

export function createPetPlayTowerModel(): PetPlayTowerRig {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(res: T): T => {
    disposables.push(res);
    return res;
  };

  const sisalTex = track(createSisalRopeTexture());
  const sisalMat = track(new THREE.MeshStandardMaterial({ map: sisalTex, roughness: 0.92 }));
  const plushCreamMat = track(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.88 }));
  const plushRoseMat = track(new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.82 }));
  const bowlMat = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.85 }));
  const matSilicone = track(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.6 }));
  const kibbleMat = track(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 }));
  const waterMat = track(new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.15, transparent: true, opacity: 0.82 }));

  // Plush Base Platform
  const basePad = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.05, 0.62)), plushCreamMat);
  basePad.position.set(0, 0.025, 0);
  basePad.castShadow = true;
  basePad.receiveShadow = true;
  group.add(basePad);

  // Lower Cozy Hideout Cube
  const cubby = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.34, 0.36)), plushRoseMat);
  cubby.position.set(-0.12, 0.22, -0.08);
  cubby.castShadow = true;
  group.add(cubby);
  const cubbyHole = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 14)),
    track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 }))
  );
  cubbyHole.rotation.x = Math.PI / 2;
  cubbyHole.position.set(-0.12, 0.21, 0.095);
  group.add(cubbyHole);

  // Sisal Rope Scratching Posts
  const post1 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.052, 0.052, 0.66, 12)), sisalMat);
  post1.position.set(0.18, 0.38, -0.06);
  post1.castShadow = true;
  group.add(post1);

  const post2 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.048, 0.048, 0.44, 12)), sisalMat);
  post2.position.set(-0.12, 0.61, -0.08);
  post2.castShadow = true;
  group.add(post2);

  // Mid Perch & Top Lounger Basket
  const midPerch = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2, 0.2, 0.045, 16)), plushCreamMat);
  midPerch.position.set(0.18, 0.72, -0.06);
  midPerch.castShadow = true;
  group.add(midPerch);

  const topPerch = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.2, 0.06, 16)), plushRoseMat);
  topPerch.position.set(-0.12, 0.85, -0.08);
  topPerch.castShadow = true;
  group.add(topPerch);
  const topRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.19, 0.036, 8, 18)), plushCreamMat);
  topRim.rotation.x = Math.PI / 2;
  topRim.position.set(-0.12, 0.895, -0.08);
  group.add(topRim);

  // Dangling Pom-Pom Toy Ball under Top Perch
  const toyPivot = new THREE.Group();
  toyPivot.position.set(0.05, 0.83, 0.02);
  const stringMesh = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.004, 0.004, 0.16, 6)),
    plushCreamMat
  );
  stringMesh.position.y = -0.08;
  toyPivot.add(stringMesh);
  const pomBall = new THREE.Mesh(track(new THREE.SphereGeometry(0.032, 10, 10)), plushRoseMat);
  pomBall.position.y = -0.17;
  toyPivot.add(pomBall);
  group.add(toyPivot);

  // Twin Stainless Steel Food & Water Bowls on Silicone Feeding Mat
  const tray = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.016, 0.22)), matSilicone);
  tray.position.set(0.08, 0.008, 0.24);
  group.add(tray);

  [-0.02, 0.18].forEach((bx, bi) => {
    const bowl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.082, 0.092, 0.048, 14)), bowlMat);
    bowl.position.set(bx, 0.036, 0.24);
    bowl.castShadow = true;
    group.add(bowl);

    if (bi === 0) {
      const kibble = new THREE.Mesh(track(new THREE.SphereGeometry(0.064, 10, 8)), kibbleMat);
      kibble.position.set(bx, 0.042, 0.24);
      kibble.scale.set(1.0, 0.36, 1.0);
      group.add(kibble);
    } else {
      const water = new THREE.Mesh(track(new THREE.CylinderGeometry(0.072, 0.072, 0.018, 12)), waterMat);
      water.position.set(bx, 0.05, 0.24);
      group.add(water);
    }
  });

  return {
    group,
    toyBall: toyPivot,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

export function animateCatPet(
  rig: PetRig,
  elapsed: number,
  mode: 'roam' | 'eatFood' | 'drinkLiquid' | 'petBliss' = 'roam',
  tapBurst = 0
) {
  if (mode === 'eatFood' || mode === 'drinkLiquid') {
    if (rig.legs.length >= 4) {
      rig.legs[0].rotation.x = 0.08;
      rig.legs[1].rotation.x = -0.06;
      rig.legs[2].rotation.x = -0.05;
      rig.legs[3].rotation.x = 0.05;
    }
    const bobSpeed = mode === 'drinkLiquid' ? 14 : 11;
    const dipBase = mode === 'drinkLiquid' ? 0.56 : 0.52;
    rig.head.rotation.x = dipBase + Math.sin(elapsed * bobSpeed) * (0.12 + tapBurst * 0.05);
    rig.head.rotation.y = Math.sin(elapsed * 2.6) * 0.06;
    rig.head.rotation.z = 0;
    rig.tail.rotation.z = Math.sin(elapsed * 6.2) * 0.42;
    rig.tail.rotation.x = 0.14;
    if (rig.ears && rig.ears.length >= 2) {
      rig.ears[0].rotation.x = 0.12;
      rig.ears[1].rotation.x = 0.12;
    }
    return;
  }

  if (mode === 'petBliss') {
    if (rig.legs.length >= 4) {
      rig.legs[0].rotation.x = 0;
      rig.legs[1].rotation.x = 0;
      rig.legs[2].rotation.x = -0.22;
      rig.legs[3].rotation.x = -0.22;
    }
    rig.head.rotation.x = -0.2 + Math.sin(elapsed * 4.5) * 0.06;
    rig.head.rotation.z = Math.sin(elapsed * (tapBurst > 0 ? 7.5 : 3.2)) * 0.18;
    rig.head.rotation.y = Math.sin(elapsed * 2.1) * 0.14;
    rig.tail.rotation.z = Math.sin(elapsed * 7.8) * 0.52;
    rig.tail.rotation.x = 0.25;
    if (rig.ears && rig.ears.length >= 2) {
      rig.ears[0].rotation.x = Math.sin(elapsed * 8) * 0.18;
      rig.ears[1].rotation.x = Math.cos(elapsed * 8) * 0.18;
    }
    return;
  }

  const walkPhase = elapsed * 4.4;
  // Diagonal quadruped gait (FL + BR together, FR + BL opposite)
  if (rig.legs.length >= 4) {
    const s = Math.sin(walkPhase) * 0.42;
    rig.legs[0].rotation.x = s;
    rig.legs[3].rotation.x = s;
    rig.legs[1].rotation.x = -s;
    rig.legs[2].rotation.x = -s;
  }
  rig.tail.rotation.z = Math.sin(elapsed * 3.4) * 0.32;
  rig.tail.rotation.x = Math.cos(elapsed * 2.1) * 0.12;
  rig.head.rotation.y = Math.sin(elapsed * 1.4) * 0.18;
  rig.head.rotation.x = Math.sin(elapsed * 2.6) * 0.06;
  rig.head.rotation.z = 0;
  if (rig.ears && rig.ears.length >= 2) {
    rig.ears[0].rotation.x = Math.max(0, Math.sin(elapsed * 5.2)) * 0.18;
    rig.ears[1].rotation.x = Math.max(0, Math.sin(elapsed * 5.2 + 1.1)) * 0.18;
  }
}

export function animateDogPet(
  rig: PetRig,
  elapsed: number,
  mode: 'roam' | 'eatFood' | 'drinkLiquid' | 'fetchSprint' = 'roam',
  tapBurst = 0
) {
  if (mode === 'eatFood' || mode === 'drinkLiquid') {
    if (rig.legs.length >= 4) {
      rig.legs[0].rotation.x = 0.06;
      rig.legs[1].rotation.x = -0.06;
      rig.legs[2].rotation.x = -0.04;
      rig.legs[3].rotation.x = 0.04;
    }
    const chompSpeed = mode === 'drinkLiquid' ? 15 : 12;
    rig.head.rotation.x = 0.56 + Math.sin(elapsed * chompSpeed) * (0.14 + tapBurst * 0.06);
    rig.head.rotation.y = Math.sin(elapsed * 3.0) * 0.08;
    rig.tail.rotation.z = Math.sin(elapsed * 15.0) * 0.58;
    if (rig.ears && rig.ears.length >= 2) {
      const earBob = Math.abs(Math.sin(elapsed * chompSpeed)) * 0.12;
      rig.ears[0].rotation.z = 0.24 + earBob;
      rig.ears[1].rotation.z = -0.24 - earBob;
    }
    if (rig.tongue) {
      rig.tongue.rotation.x =
        mode === 'drinkLiquid'
          ? 0.42 + Math.sin(elapsed * 18.0) * 0.38
          : 0.48 + Math.sin(elapsed * 9.0) * 0.12;
    }
    return;
  }

  const trotSpeed = mode === 'fetchSprint' ? 12.2 : 6.4;
  const trotAmp = mode === 'fetchSprint' ? 0.68 : 0.52;
  const trotPhase = elapsed * trotSpeed;
  if (rig.legs.length >= 4) {
    const s = Math.sin(trotPhase) * trotAmp;
    rig.legs[0].rotation.x = s;
    rig.legs[3].rotation.x = s;
    rig.legs[1].rotation.x = -s;
    rig.legs[2].rotation.x = -s;
  }
  rig.tail.rotation.z = Math.sin(elapsed * (mode === 'fetchSprint' ? 18.0 : 11.5)) * (mode === 'fetchSprint' ? 0.64 : 0.48);
  rig.head.rotation.y = Math.sin(elapsed * 2.1) * 0.14;
  rig.head.rotation.x = -0.05 + Math.sin(trotPhase * 2) * (mode === 'fetchSprint' ? 0.09 : 0.05);
  if (rig.ears && rig.ears.length >= 2) {
    const earBounce = Math.abs(Math.sin(trotPhase)) * (mode === 'fetchSprint' ? 0.24 : 0.14);
    rig.ears[0].rotation.z = 0.24 + earBounce;
    rig.ears[1].rotation.z = -0.24 - earBounce;
  }
  if (rig.tongue) {
    rig.tongue.rotation.x = 0.58 + Math.sin(elapsed * 10.0) * 0.18;
  }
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
    emissiveIntensity: 0,
  });
  headlightMats.push(drlMat);
  [-0.6, 0.6].forEach((hx) => {
    const hlMat = new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xfef08a,
      emissiveIntensity: 0,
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
    emissiveIntensity: 0,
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
  const beam = isNightOrMoving ? 2.25 : 0;
  for (let i = 0; i < carRig.headlightMats.length; i++) {
    carRig.headlightMats[i].emissiveIntensity = beam;
  }
  if (carRig.taillightMat) {
    carRig.taillightMat.emissiveIntensity = isBraking ? 2.9 : isNightOrMoving ? 1.3 : 0;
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

