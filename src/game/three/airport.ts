import * as THREE from 'three';
import { ObstacleBox } from './house';

export interface PlaneRig {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  fanRotors: THREE.Group[];
  landingGear: THREE.Group[];
  afterburnerMats: THREE.MeshStandardMaterial[];
  strobeMat: THREE.MeshStandardMaterial;
  landingBeamMesh: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  roll: number;
  speed: number;
  vy: number;
  homeX: number;
  homeZ: number;
  homeYaw: number;
}

export interface HelicopterRig {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  mainRotorPivot: THREE.Group;
  tailRotorPivot: THREE.Group;
  beaconMat: THREE.MeshStandardMaterial;
  searchlightCone: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  roll: number;
  speed: number;
  vy: number;
  rotorRpm: number;
  homeX: number;
  homeZ: number;
  homeYaw: number;
}

export interface AirportRig {
  group: THREE.Group;
  staticGroup: THREE.Group;
  plane: PlaneRig;
  helicopter: HelicopterRig;
  update: (
    elapsed: number,
    delta: number,
    isNightOrDusk: boolean,
    planeDriven: boolean,
    planeBoost: boolean,
    heliDriven?: boolean,
    heliBoost?: boolean
  ) => void;
  dispose: () => void;
}

function createRunwayTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Rich dark asphalt base with subtle rubber tire wear streaks
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 650; i++) {
      const rx = (i * 97) % w;
      const ry = (i * 53) % h;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.1)';
      ctx.fillRect(rx, ry, 6, 2);
    }

    // Center rubber touchdown tire marks
    const touchGrad = ctx.createLinearGradient(0, h * 0.35, 0, h * 0.65);
    touchGrad.addColorStop(0, 'rgba(15,23,42,0)');
    touchGrad.addColorStop(0.5, 'rgba(15,23,42,0.45)');
    touchGrad.addColorStop(1, 'rgba(15,23,42,0)');
    ctx.fillStyle = touchGrad;
    ctx.fillRect(110, h * 0.35, w - 220, h * 0.3);

    // Side solid white edge stripes
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(12, 14, w - 24, 6);
    ctx.fillRect(12, h - 20, w - 24, 6);

    // Piano-key threshold markings at both ends
    for (let k = 0; k < 6; k++) {
      const ky = 28 + k * 34;
      ctx.fillRect(24, ky, 44, 18);
      ctx.fillRect(w - 68, ky, 44, 18);
    }

    // Runway numbers "02" (West) & "20" (East)
    ctx.save();
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 54px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.translate(106, h / 2);
    ctx.rotate(Math.PI / 2);
    ctx.fillText('02', 0, 0);
    ctx.restore();

    ctx.save();
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 54px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.translate(w - 106, h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('20', 0, 0);
    ctx.restore();

    // Dashed centerline + touchdown aiming blocks
    ctx.fillStyle = '#f8fafc';
    for (let cx = 152; cx <= w - 180; cx += 48) {
      ctx.fillRect(cx, h / 2 - 4, 28, 8);
    }
    ctx.fillRect(205, 52, 52, 16);
    ctx.fillRect(205, h - 68, 52, 16);
    ctx.fillRect(w - 257, 52, 52, 16);
    ctx.fillRect(w - 257, h - 68, 52, 16);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createTerminalSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 0);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.5, '#1e3a8a');
    grad.addColorStop(1, '#0f172a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 500, 116);

    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TRIBHUVAN INT’L AIRPORT', 256, 56);

    ctx.fillStyle = '#bae6fd';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('KATHMANDU VALLEY · TERMINAL 1', 256, 94);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createChainLinkTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 64, 64);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = -64; i <= 128; i += 16) {
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 64, 64);
      ctx.moveTo(i + 64, 0);
      ctx.lineTo(i, 64);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createHazardStripeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, 128, 32);
    ctx.fillStyle = '#0f172a';
    for (let x = -32; x < 160; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 32);
      ctx.lineTo(x + 16, 32);
      ctx.lineTo(x + 32, 0);
      ctx.lineTo(x + 16, 0);
      ctx.closePath();
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createBoomArmTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    for (let x = 0; x < 256; x += 32) {
      ctx.fillStyle = (x / 32) % 2 === 0 ? '#ef4444' : '#f8fafc';
      ctx.fillRect(x, 0, 32, 32);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createAirportComplex(
  obstacles: ObstacleBox[],
  isSoftwareGl: boolean
): AirportRig {
  const group = new THREE.Group();
  const staticGroup = new THREE.Group();
  group.add(staticGroup);
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Shared Architectural & Aviation Materials
  const tarmacMat = track(
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.86, metalness: 0.05 })
  );
  const yellowPaintMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 })
  );
  const concreteMat = track(
    new THREE.MeshStandardMaterial({ color: 0x9aa6b4, roughness: 0.84 })
  );
  const steelMat = track(
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.36, metalness: 0.78 })
  );
  const roofMetalMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x0284c7,
      roughness: 0.28,
      metalness: 0.65,
      clearcoat: 0.6,
    })
  );
  const redAccentMat = track(
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.42, metalness: 0.25 })
  );
  const terminalGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      roughness: 0.08,
      metalness: 0.12,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    })
  );
  const atcGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x6ee7b7,
      roughness: 0.08,
      metalness: 0.15,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
    })
  );
  const interiorWarmMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfbbf24,
      emissiveIntensity: 0,
      roughness: 0.55,
    })
  );

  // =========================================================================
  // 1. APRON, TAXIWAY & ILLUMINATED RUNWAY 02 / 20 (x: 118..236, z: 16.6..38.0)
  // =========================================================================
  const apron = new THREE.Mesh(new THREE.BoxGeometry(36, 0.04, 21.8), tarmacMat);
  apron.position.set(136, 0.02, 27.5);
  apron.receiveShadow = true;
  staticGroup.add(apron);

  // Road connector drop-off curb linking roadEast (z=13.8) directly to Terminal Entrance
  const terminalCurb = new THREE.Mesh(new THREE.BoxGeometry(24, 0.05, 4.4), concreteMat);
  terminalCurb.position.set(136, 0.025, 9.2);
  terminalCurb.receiveShadow = true;
  staticGroup.add(terminalCurb);

  // Runway 02 / 20 Surface (112m long, 12m wide)
  const runwayTex = track(createRunwayTexture());
  const runwayMat = track(
    new THREE.MeshStandardMaterial({
      map: runwayTex,
      roughness: 0.84,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const runway = new THREE.Mesh(new THREE.PlaneGeometry(112, 12), runwayMat);
  runway.rotation.x = -Math.PI / 2;
  runway.position.set(178, 0.036, 29.0);
  runway.receiveShadow = true;
  staticGroup.add(runway);

  // Yellow Lead-in Taxiway Line at Jet Parking Bay
  const taxiLine = new THREE.Mesh(new THREE.BoxGeometry(14, 0.015, 0.22), yellowPaintMat);
  taxiLine.position.set(136, 0.044, 29.0);
  staticGroup.add(taxiLine);

  // Runway Edge & Threshold LED Lights
  const edgeLedMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfacc15,
      emissiveIntensity: 0,
    })
  );
  const greenThreshMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x4ade80,
      emissive: 0x22c55e,
      emissiveIntensity: 0,
    })
  );
  const redThreshMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf87171,
      emissive: 0xef4444,
      emissiveIntensity: 0,
    })
  );
  const ledGeo = track(new THREE.CylinderGeometry(0.11, 0.14, 0.22, 8));
  const runwayStep = isSoftwareGl ? 14 : 10;
  for (let rx = 124; rx <= 232; rx += runwayStep) {
    [23.1, 34.9].forEach((rz) => {
      const lamp = new THREE.Mesh(ledGeo, edgeLedMat);
      lamp.position.set(rx, 0.14, rz);
      staticGroup.add(lamp);
    });
  }
  [24.5, 26.8, 29.0, 31.2, 33.5].forEach((tz) => {
    const westTh = new THREE.Mesh(ledGeo, greenThreshMat);
    westTh.position.set(122.2, 0.14, tz);
    staticGroup.add(westTh);
    const eastTh = new THREE.Mesh(ledGeo, redThreshMat);
    eastTh.position.set(233.8, 0.14, tz);
    staticGroup.add(eastTh);
  });

  // =========================================================================
  // 2. MODERN GLASS AIRPORT TERMINAL BUILDING (x: 136, z: 3.8)
  // =========================================================================
  const term = new THREE.Group();
  term.position.set(136, 0, 3.8);

  const termPlinth = new THREE.Mesh(new THREE.BoxGeometry(19.2, 0.24, 7.6), concreteMat);
  termPlinth.position.y = 0.12;
  termPlinth.receiveShadow = true;
  term.add(termPlinth);

  // Illuminated Interior Lobby Floor, Check-In Desks & Gate Lounge
  const lobbyBack = new THREE.Mesh(new THREE.BoxGeometry(18.0, 3.6, 0.35), concreteMat);
  lobbyBack.position.set(0, 1.95, -3.2);
  lobbyBack.castShadow = true;
  term.add(lobbyBack);

  const counterDesk = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.0, 0.9), steelMat);
  counterDesk.position.set(-1.5, 0.65, -1.6);
  term.add(counterDesk);

  const flightBoardMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x38bdf8,
      emissiveIntensity: 0,
    })
  );
  const flightBoard = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 1.15, 0.15),
    flightBoardMat
  );
  flightBoard.position.set(-1.5, 2.35, -2.95);
  term.add(flightBoard);

  // Lounge Seating Rows
  for (let row = 0; row < 2; row++) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.48, 0.7), roofMetalMat);
    bench.position.set(5.2, 0.44, -1.2 + row * 1.4);
    term.add(bench);
  }

  // Interior glowing ceiling panel
  const lobbyCeilingGlow = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.12, 6.2), interiorWarmMat);
  lobbyCeilingGlow.position.set(0, 3.65, -0.2);
  term.add(lobbyCeilingGlow);

  // Panoramic Front Curtain-Wall Glass & Exterior V-Columns
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(17.8, 3.4, 0.12), terminalGlassMat);
  frontGlass.position.set(0, 1.95, 3.2);
  frontGlass.renderOrder = 3;
  term.add(frontGlass);

  [-8.6, -4.4, 0, 4.4, 8.6].forEach((vx) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 4.15, 8), steelMat);
    post.position.set(vx, 2.15, 3.45);
    post.castShadow = true;
    term.add(post);
  });

  // Swept Wing Terminal Roof + Cantilever Entrance Awning
  const mainRoof = new THREE.Mesh(new THREE.BoxGeometry(20.4, 0.34, 9.2), roofMetalMat);
  mainRoof.position.set(0, 4.12, 0.25);
  mainRoof.rotation.x = -0.055;
  mainRoof.castShadow = true;
  term.add(mainRoof);

  // Illuminated "TRIBHUVAN INT'L AIRPORT" Rooftop Signboard
  const signTex = track(createTerminalSignTexture());
  const signMat = track(
    new THREE.MeshStandardMaterial({
      map: signTex,
      emissiveMap: signTex,
      emissive: 0xffffff,
      emissiveIntensity: 0,
      roughness: 0.28,
    })
  );
  const termSign = new THREE.Mesh(new THREE.BoxGeometry(9.6, 2.2, 0.24), signMat);
  termSign.position.set(0, 5.42, 3.25);
  term.add(termSign);

  // Entrance Glass Vestibule Frame facing Highway Road
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.16, 2.2), steelMat);
  canopy.position.set(0, 2.65, 4.2);
  term.add(canopy);

  staticGroup.add(term);
  obstacles.push({ minX: 126.2, maxX: 145.8, minZ: -0.4, maxZ: 7.7 });

  // =========================================================================
  // 3. AIR TRAFFIC CONTROL (ATC) TOWER WITH ROTATING RADAR (x: 151.5, z: 4.5)
  // =========================================================================
  const atc = new THREE.Group();
  atc.position.set(151.5, 0, 4.5);

  const towerBase = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.35, 1.4, 8), concreteMat);
  towerBase.position.y = 0.7;
  towerBase.castShadow = true;
  atc.add(towerBase);

  const towerShaft = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.55, 8.6, 8), concreteMat);
  towerShaft.position.y = 5.6;
  towerShaft.castShadow = true;
  atc.add(towerShaft);

  const towerBand = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.22, 0.5, 8), redAccentMat);
  towerBand.position.y = 8.4;
  atc.add(towerBand);

  const cabPlatform = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 1.35, 0.7, 10), steelMat);
  cabPlatform.position.y = 10.1;
  atc.add(cabPlatform);

  // 360-degree Angled ATC Control Room Glass + Radar Monitors inside
  const cabCoreMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x10b981,
      emissiveIntensity: 0,
    })
  );
  const cabCore = new THREE.Mesh(
    new THREE.CylinderGeometry(1.3, 1.3, 1.3, 8),
    cabCoreMat
  );
  cabCore.position.y = 11.15;
  atc.add(cabCore);

  const cabGlass = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.15, 1.75, 10), atcGlassMat);
  cabGlass.position.y = 11.3;
  cabGlass.renderOrder = 3;
  atc.add(cabGlass);

  const cabRoof = new THREE.Mesh(new THREE.ConeGeometry(2.85, 0.75, 10), steelMat);
  cabRoof.position.y = 12.55;
  atc.add(cabRoof);

  // Rotating Radar Dish + Blinking Red Aircraft Warning Beacon
  const radarPivot = new THREE.Group();
  radarPivot.position.set(0, 13.15, 0);
  const radarMast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.9, 8), steelMat);
  radarPivot.add(radarMast);
  const radarBar = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.34, 0.14), yellowPaintMat);
  radarBar.position.y = 0.45;
  radarPivot.add(radarBar);
  atc.add(radarPivot);

  const beaconMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 0,
    })
  );
  const atcBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), beaconMat);
  atcBeacon.position.set(0, 14.0, 0);
  atc.add(atcBeacon);

  staticGroup.add(atc);
  obstacles.push({ minX: 149.1, maxX: 153.9, minZ: 2.1, maxZ: 6.9 });

  // =========================================================================
  // 4. HANGAR, JET FUEL TRUCK & ANIMATED WINDSOCK
  // =========================================================================
  const hangar = new THREE.Group();
  hangar.position.set(123.5, 0, 41.2);
  const hangarVaultGeo = track(
    new THREE.CylinderGeometry(4.4, 4.4, 10.5, 14, 1, false, 0, Math.PI)
  );
  hangarVaultGeo.rotateZ(Math.PI / 2);
  const hangarVault = new THREE.Mesh(hangarVaultGeo, steelMat);
  hangarVault.position.y = 1.6;
  hangarVault.castShadow = true;
  hangar.add(hangarVault);
  [-4.2, 4.2].forEach((hz) => {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.8, 0.35), concreteMat);
    sideWall.position.set(0, 0.9, hz);
    hangar.add(sideWall);
  });
  staticGroup.add(hangar);
  obstacles.push({ minX: 118.0, maxX: 129.0, minZ: 36.8, maxZ: 45.6 });

  // Parked Aviation Jet-A1 Fuel Tanker Truck
  const fuelTruck = new THREE.Group();
  fuelTruck.position.set(147.2, 0, 35.5);
  fuelTruck.rotation.y = -Math.PI / 2;
  const fChassis = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.42, 3.6), steelMat);
  fChassis.position.y = 0.42;
  fuelTruck.add(fChassis);
  const fCab = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.05, 1.1), concreteMat);
  fCab.position.set(0, 1.05, 1.22);
  fuelTruck.add(fCab);
  const fTank = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 2.25, 14), yellowPaintMat);
  fTank.rotation.x = Math.PI / 2;
  fTank.position.set(0, 1.12, -0.58);
  fuelTruck.add(fTank);
  staticGroup.add(fuelTruck);
  obstacles.push({ minX: 145.3, maxX: 149.1, minZ: 34.4, maxZ: 36.6 });

  // Runway Windsock Mast (x: 125.5, z: 20.4)
  const windsockPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.2, 8), concreteMat);
  windsockPole.position.set(125.5, 2.1, 20.4);
  staticGroup.add(windsockPole);
  obstacles.push({ minX: 125.25, maxX: 125.75, minZ: 20.15, maxZ: 20.65 });
  const windsockPivot = new THREE.Group();
  windsockPivot.position.set(125.5, 4.05, 20.4);
  const sock1 = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 1.15, 10),
    track(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.7 }))
  );
  sock1.rotation.z = -Math.PI / 2;
  sock1.position.x = 0.62;
  windsockPivot.add(sock1);
  staticGroup.add(windsockPivot);

  // =========================================================================
  // 4B. AIRPORT PERIMETER SECURITY BARRIERS, CHECKPOINT GATE & FLOODLIGHT TOWERS
  // =========================================================================
  const galvSteelMat = track(
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.34, metalness: 0.82 })
  );
  const chainLinkBaseTex = track(createChainLinkTexture());
  const hazardMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createHazardStripeTexture()),
      roughness: 0.55,
    })
  );
  const boomArmMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createBoomArmTexture()),
      roughness: 0.42,
    })
  );
  const perimWarnMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf87171,
      emissive: 0xef4444,
      emissiveIntensity: 0,
    })
  );
  const floodHeadMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xfffbeb,
      emissiveIntensity: 0,
    })
  );
  const floodConeMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xfef3c7,
      transparent: true,
      opacity: 0.14,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const floodPoolMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xfde68a,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const fencePostGeo = track(new THREE.CylinderGeometry(0.05, 0.06, 2.05, 8));
  const topWireArmGeo = track(new THREE.CylinderGeometry(0.025, 0.028, 0.38, 6));
  const warnBulbGeo = track(new THREE.SphereGeometry(0.09, 8, 8));

  const addSecurityFenceSpan = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    addCollider = true,
    height = 1.9
  ) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const length = Math.hypot(dx, dz);
    if (length < 0.2) return;
    const angle = Math.atan2(dz, dx);
    const span = new THREE.Group();
    span.position.set((x1 + x2) * 0.5, 0, (z1 + z2) * 0.5);
    span.rotation.y = -angle;

    // Yellow-black hazard concrete kerb plinth along ground
    const kerb = new THREE.Mesh(
      track(new THREE.BoxGeometry(length, 0.2, 0.22)),
      concreteMat
    );
    kerb.position.y = 0.1;
    kerb.receiveShadow = true;
    span.add(kerb);

    // 3 horizontal galvanized steel guard bar rails + 2 barbed-style top guard bars
    [0.36, 1.05, height - 0.08].forEach((ry) => {
      const rail = new THREE.Mesh(
        track(new THREE.BoxGeometry(length, 0.055, 0.055)),
        galvSteelMat
      );
      rail.position.y = ry;
      rail.castShadow = true;
      span.add(rail);
    });
    [height + 0.14, height + 0.28].forEach((ry, wi) => {
      const topWire = new THREE.Mesh(
        track(new THREE.BoxGeometry(length, 0.022, 0.022)),
        galvSteelMat
      );
      topWire.position.set(0, ry, 0.06 * (wi + 1));
      span.add(topWire);
    });

    // Transparent diamond chain-link wire mesh panel
    const meshTex = track(chainLinkBaseTex.clone());
    meshTex.repeat.set(Math.max(1, Math.round(length * 1.4)), 3);
    meshTex.needsUpdate = true;
    const chainMat = track(
      new THREE.MeshStandardMaterial({
        map: meshTex,
        alphaTest: 0.38,
        transparent: false,
        roughness: 0.45,
        metalness: 0.72,
        side: THREE.DoubleSide,
      })
    );
    const wirePanel = new THREE.Mesh(
      track(new THREE.PlaneGeometry(length, height - 0.24)),
      chainMat
    );
    wirePanel.position.y = 0.2 + (height - 0.24) * 0.5;
    span.add(wirePanel);

    // Steel fence posts with angled top arms & periodic red obstruction bulbs
    const postCount = Math.max(2, Math.round(length / 4.2) + 1);
    for (let i = 0; i < postCount; i++) {
      const px = -length * 0.5 + (i / Math.max(1, postCount - 1)) * length;
      const post = new THREE.Mesh(fencePostGeo, steelMat);
      post.position.set(px, height * 0.5, 0);
      post.castShadow = true;
      span.add(post);

      const arm = new THREE.Mesh(topWireArmGeo, galvSteelMat);
      arm.position.set(px, height + 0.12, 0.08);
      arm.rotation.x = 0.45;
      span.add(arm);

      if (i === 0 || i === postCount - 1 || i % 4 === 0) {
        const warnLamp = new THREE.Mesh(warnBulbGeo, perimWarnMat);
        warnLamp.position.set(px, height + 0.34, 0.16);
        span.add(warnLamp);
      }
    }

    staticGroup.add(span);

    if (addCollider) {
      obstacles.push({
        minX: Math.min(x1, x2) - 0.22,
        maxX: Math.max(x1, x2) + 0.22,
        minZ: Math.min(z1, z2) - 0.22,
        maxZ: Math.max(z1, z2) + 0.22,
      });
    }
  };

  // Helper: Yellow-Black Heavy Steel Safety Bollard
  const bollardPoleGeo = track(new THREE.CylinderGeometry(0.11, 0.12, 0.92, 10));
  const bollardCapGeo = track(new THREE.SphereGeometry(0.115, 10, 8));
  const addSafetyBollard = (bx: number, bz: number, addCollider = true) => {
    const bGrp = new THREE.Group();
    bGrp.position.set(bx, 0, bz);
    const base = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.18, 0.18, 10)), hazardMat);
    base.position.y = 0.09;
    bGrp.add(base);
    const pole = new THREE.Mesh(bollardPoleGeo, yellowPaintMat);
    pole.position.y = 0.54;
    pole.castShadow = true;
    bGrp.add(pole);
    const band = new THREE.Mesh(track(new THREE.CylinderGeometry(0.114, 0.114, 0.16, 10)), hazardMat);
    band.position.y = 0.78;
    bGrp.add(band);
    const cap = new THREE.Mesh(bollardCapGeo, redAccentMat);
    cap.position.y = 1.0;
    bGrp.add(cap);
    staticGroup.add(bGrp);
    if (addCollider) {
      obstacles.push({ minX: bx - 0.2, maxX: bx + 0.2, minZ: bz - 0.2, maxZ: bz + 0.2 });
    }
  };

  // North Airside Security Fence (z = 18.45, cleanly south of sidewalk/streetlamps & north of runway)
  addSecurityFenceSpan(116.8, 18.45, 128.5, 18.45, true);
  addSecurityFenceSpan(135.5, 18.45, 143.2, 18.45, true);
  addSecurityFenceSpan(153.2, 18.45, 240.0, 18.45, true);

  // West, South & East Airside Security Fences
  addSecurityFenceSpan(116.8, 18.45, 116.8, 46.8, true);
  addSecurityFenceSpan(116.8, 46.8, 131.5, 46.8, true);
  addSecurityFenceSpan(131.5, 46.8, 131.5, 38.6, true);
  addSecurityFenceSpan(131.5, 38.6, 240.0, 38.6, true);
  addSecurityFenceSpan(240.0, 18.45, 240.0, 38.6, true);

  // Helipad Gap (x = 143.2..153.2) flanked by safety bollards so helicopter takeoff/landing is unobstructed
  addSafetyBollard(143.2, 18.45, true);
  addSafetyBollard(153.2, 18.45, true);

  // Main Airside Security Checkpoint Gate (x = 128.5..135.5, z = 18.45) + Guard Booth + Raised Boom Barrier
  const checkpoint = new THREE.Group();
  checkpoint.position.set(132.0, 0, 18.45);

  // Guard Kiosk Booth at x = 127.6, z = 17.95 (world) -> local x = -4.4, z = -0.5
  const booth = new THREE.Group();
  booth.position.set(-4.4, 0, -0.5);
  const boothBase = new THREE.Mesh(track(new THREE.BoxGeometry(1.38, 0.95, 1.15)), concreteMat);
  boothBase.position.y = 0.475;
  boothBase.castShadow = true;
  booth.add(boothBase);
  const boothStripe = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 0.18, 1.17)), hazardMat);
  boothStripe.position.y = 0.96;
  booth.add(boothStripe);
  const boothGlass = new THREE.Mesh(track(new THREE.BoxGeometry(1.26, 0.95, 1.04)), terminalGlassMat);
  boothGlass.position.y = 1.52;
  booth.add(boothGlass);
  const boothCore = new THREE.Mesh(track(new THREE.BoxGeometry(0.85, 0.85, 0.65)), interiorWarmMat);
  boothCore.position.y = 1.48;
  booth.add(boothCore);
  const boothRoof = new THREE.Mesh(track(new THREE.BoxGeometry(1.62, 0.16, 1.38)), roofMetalMat);
  boothRoof.position.y = 2.08;
  boothRoof.castShadow = true;
  booth.add(boothRoof);
  checkpoint.add(booth);
  obstacles.push({ minX: 126.9, maxX: 128.3, minZ: 17.3, maxZ: 18.55 });

  // Overhead Portal Arch across Main Airside Gate (player passes freely underneath x = 129.5..134.5)
  [-3.25, 3.25].forEach((px) => {
    const portalPillar = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 3.25, 0.24)), steelMat);
    portalPillar.position.set(px, 1.625, 0);
    portalPillar.castShadow = true;
    checkpoint.add(portalPillar);
    const pillarWarning = new THREE.Mesh(warnBulbGeo, perimWarnMat);
    pillarWarning.position.set(px, 3.36, 0);
    checkpoint.add(pillarWarning);
  });
  const portalBeam = new THREE.Mesh(track(new THREE.BoxGeometry(6.85, 0.38, 0.28)), roofMetalMat);
  portalBeam.position.set(0, 3.16, 0);
  checkpoint.add(portalBeam);
  const portalHazardTrim = new THREE.Mesh(track(new THREE.BoxGeometry(6.87, 0.12, 0.3)), hazardMat);
  portalHazardTrim.position.set(0, 2.94, 0);
  checkpoint.add(portalHazardTrim);

  // Red-and-White Striped Boom Barrier Gate Arm raised at 46° for clear entry
  const boomPedestal = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 1.05, 0.32)), yellowPaintMat);
  boomPedestal.position.set(-2.95, 0.525, 0.12);
  checkpoint.add(boomPedestal);
  const boomPivot = new THREE.Group();
  boomPivot.position.set(-2.95, 0.92, 0.22);
  boomPivot.rotation.z = 0.78;
  const boomArm = new THREE.Mesh(track(new THREE.BoxGeometry(4.6, 0.11, 0.08)), boomArmMat);
  boomArm.position.x = 2.25;
  boomPivot.add(boomArm);
  checkpoint.add(boomPivot);

  staticGroup.add(checkpoint);
  addSafetyBollard(129.05, 18.45, true);
  addSafetyBollard(134.95, 18.45, true);

  // Runway 20 East Jet Blast Deflector Wall (behind East runway end at x = 236.8)
  const blastWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 1.55, 7.2)), steelMat);
  blastWall.position.set(236.8, 0.78, 29.0);
  blastWall.rotation.z = 0.24;
  blastWall.castShadow = true;
  staticGroup.add(blastWall);
  const blastStripe = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.28, 7.22)), hazardMat);
  blastStripe.position.set(236.75, 1.25, 29.0);
  blastStripe.rotation.z = 0.24;
  staticGroup.add(blastStripe);
  obstacles.push({ minX: 236.4, maxX: 237.2, minZ: 25.4, maxZ: 32.6 });

  // Terminal Drop-off Curb Safety Guard Rails (z = 10.6, leaving center x = 133.2..138.8 open for terminal entrance)
  const addCurbGuardRail = (x1: number, x2: number, zPos: number) => {
    const len = x2 - x1;
    const cx = (x1 + x2) * 0.5;
    const railGrp = new THREE.Group();
    railGrp.position.set(cx, 0, zPos);
    [0.45, 0.92].forEach((ry) => {
      const bar = new THREE.Mesh(track(new THREE.BoxGeometry(len, 0.06, 0.06)), yellowPaintMat);
      bar.position.y = ry;
      railGrp.add(bar);
    });
    const postCnt = Math.max(2, Math.round(len / 2.2) + 1);
    for (let i = 0; i < postCnt; i++) {
      const px = -len * 0.5 + (i / (postCnt - 1)) * len;
      const p = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.055, 1.0, 8)), steelMat);
      p.position.set(px, 0.5, 0);
      railGrp.add(p);
    }
    staticGroup.add(railGrp);
    obstacles.push({ minX: x1 - 0.14, maxX: x2 + 0.14, minZ: zPos - 0.14, maxZ: zPos + 0.14 });
  };
  addCurbGuardRail(125.2, 133.2, 10.6);
  addCurbGuardRail(138.8, 146.8, 10.6);

  // 4 Apron & Runway Floodlight Towers (lights turn OFF in day, illuminate apron brightly at night)
  const floodNightGroup = new THREE.Group();
  floodNightGroup.visible = false;
  staticGroup.add(floodNightGroup);

  const floodSpecs: [number, number, number][] = [
    [119.4, 19.2, 0.65],
    [152.5, 37.6, Math.PI],
    [186.0, 37.6, Math.PI],
    [222.0, 37.6, Math.PI],
  ];
  const floodMastGeo = track(new THREE.CylinderGeometry(0.11, 0.18, 8.8, 8));
  const floodConeGeo = track(new THREE.ConeGeometry(4.4, 9.2, 14, 1, true));
  const floodPoolGeo = track(new THREE.CircleGeometry(5.2, 18));
  floodSpecs.forEach(([fx, fz, fyaw]) => {
    const tower = new THREE.Group();
    tower.position.set(fx, 0, fz);
    tower.rotation.y = fyaw;
    const base = new THREE.Mesh(track(new THREE.BoxGeometry(0.7, 0.45, 0.7)), hazardMat);
    base.position.y = 0.225;
    tower.add(base);
    const mast = new THREE.Mesh(floodMastGeo, steelMat);
    mast.position.y = 4.5;
    mast.castShadow = true;
    tower.add(mast);
    const crossbar = new THREE.Mesh(track(new THREE.BoxGeometry(1.8, 0.14, 0.16)), galvSteelMat);
    crossbar.position.set(0, 8.9, 0.12);
    tower.add(crossbar);
    [-0.55, 0, 0.55].forEach((hx) => {
      const lampHead = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.26, 0.14)), floodHeadMat);
      lampHead.position.set(hx, 8.9, 0.24);
      lampHead.rotation.x = 0.42;
      tower.add(lampHead);
    });
    const topWarn = new THREE.Mesh(warnBulbGeo, perimWarnMat);
    topWarn.position.set(0, 9.22, 0.12);
    tower.add(topWarn);
    staticGroup.add(tower);
    obstacles.push({ minX: fx - 0.35, maxX: fx + 0.35, minZ: fz - 0.35, maxZ: fz + 0.35 });

    // Night-only light cone & ground light pool facing onto apron/runway
    const fwdX = Math.sin(fyaw);
    const fwdZ = Math.cos(fyaw);
    const cone = new THREE.Mesh(floodConeGeo, floodConeMat);
    cone.position.set(fx + fwdX * 2.2, 4.4, fz + fwdZ * 2.2);
    cone.rotation.y = fyaw;
    cone.rotation.x = -0.35;
    floodNightGroup.add(cone);

    const pool = new THREE.Mesh(floodPoolGeo, floodPoolMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(fx + fwdX * 4.4, 0.055, fz + fwdZ * 4.4);
    floodNightGroup.add(pool);
  });

  // =========================================================================
  // 5. DETAILED COMPOSITE FLYABLE JET AIRCRAFT ("Himalayan Jet")
  // =========================================================================
  const planeRoot = new THREE.Group();
  const bodyGroup = new THREE.Group();
  planeRoot.add(bodyGroup);

  const fuseWhiteMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.14,
      metalness: 0.35,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      side: THREE.DoubleSide,
    })
  );
  const airlineCrimsonMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xdc2626,
      roughness: 0.18,
      metalness: 0.45,
      clearcoat: 0.9,
      side: THREE.DoubleSide,
    })
  );
  const airlineGoldMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.8 })
  );
  const wingSilverMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.32,
      metalness: 0.68,
      side: THREE.DoubleSide,
    })
  );
  const cockpitGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x050b16,
      emissive: 0x061b2e,
      emissiveIntensity: 0.16,
      roughness: 0.05,
      metalness: 0.86,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 1.0,
      transparent: false,
      opacity: 1.0,
      depthWrite: true,
      side: THREE.DoubleSide,
    })
  );
  const innerCoreBlackMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x050914,
      roughness: 0.92,
      metalness: 0.15,
      side: THREE.DoubleSide,
    })
  );
  const opticSapphireMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x0b2545,
      emissive: 0x0284c7,
      emissiveIntensity: 0.28,
      roughness: 0.04,
      metalness: 0.86,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
    })
  );
  const darkMetalMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.78 })
  );
  const tireBlackMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.88 }));

  // Helper: Lofted closed multi-station cross-section mesh for smooth anatomical airliner fuselage
  const buildLoftedFuselageGeo = (
    stations: { z: number; cy: number; rx: number; ryTop: number; ryBot: number }[],
    radialSegs = 28,
    scaleFactor = 1.0
  ): THREE.BufferGeometry => {
    const pos: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    const ringStride = radialSegs + 1;

    for (let s = 0; s < stations.length; s++) {
      const st = stations[s];
      const v = s / Math.max(1, stations.length - 1);
      for (let r = 0; r <= radialSegs; r++) {
        const u = r / radialSegs;
        const theta = u * Math.PI * 2;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);
        const rx = st.rx * scaleFactor;
        const ry = (sinT >= 0 ? st.ryTop : st.ryBot) * scaleFactor;
        pos.push(cosT * rx, st.cy + sinT * ry, st.z);
        uvs.push(u, v);
      }
    }

    for (let s = 0; s < stations.length - 1; s++) {
      for (let r = 0; r < radialSegs; r++) {
        const a = s * ringStride + r;
        const b = (s + 1) * ringStride + r;
        const c = (s + 1) * ringStride + (r + 1);
        const d = s * ringStride + (r + 1);
        indices.push(a, b, d);
        indices.push(b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  };

  // Helper: Lofted NACA-style cambered airfoil surface (swept wings, sharklets, vertical fin, horizontal tailplanes)
  const buildLoftedAirfoilGeo = (
    sections: { x: number; y: number; zLE: number; chord: number; thick: number; twistUp?: number }[],
    profilePts = 14,
    vertical = false
  ): THREE.BufferGeometry => {
    const pos: number[] = [];
    const indices: number[] = [];
    const ring = profilePts * 2;

    // Closed airfoil cross-section loop: LE -> upper camber -> TE -> lower camber -> LE
    for (let s = 0; s < sections.length; s++) {
      const sec = sections[s];
      const halfT = sec.thick * 0.5;
      for (let k = 0; k < ring; k++) {
        const upper = k < profilePts;
        const t = upper ? k / (profilePts - 1) : 1 - (k - profilePts) / (profilePts - 1);
        // Classic airfoil thickness distribution: rounded nose, max ~30% chord, sharp trailing edge
        const yt =
          t <= 0.0001
            ? 0
            : Math.max(
                0.004,
                5 * (0.2969 * Math.sqrt(t) - 0.126 * t - 0.3516 * t * t + 0.2843 * t * t * t - 0.1015 * t * t * t * t)
              ) * halfT * 3.4;
        const camber = upper ? Math.sin(t * Math.PI) * halfT * 0.26 : Math.sin(t * Math.PI) * halfT * 0.06;
        const offset = (upper ? yt : -yt) + camber;
        const z = sec.zLE - t * sec.chord;

        if (vertical) {
          pos.push(sec.x + offset, sec.y, z);
        } else {
          pos.push(sec.x, sec.y + offset + (sec.twistUp ?? 0) * t, z);
        }
      }
    }

    for (let s = 0; s < sections.length - 1; s++) {
      for (let k = 0; k < ring; k++) {
        const kn = (k + 1) % ring;
        const a = s * ring + k;
        const b = (s + 1) * ring + k;
        const c = (s + 1) * ring + kn;
        const d = s * ring + kn;
        indices.push(a, b, d);
        indices.push(b, c, d);
      }
    }

    // Cap tip section cleanly
    const lastBase = (sections.length - 1) * ring;
    const tipSec = sections[sections.length - 1];
    const centerIdx = pos.length / 3;
    pos.push(tipSec.x, tipSec.y, tipSec.zLE - tipSec.chord * 0.45);
    for (let k = 0; k < ring; k++) {
      const kn = (k + 1) % ring;
      indices.push(lastBase + k, centerIdx, lastBase + kn);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  };

  // 5A. Anatomical Commercial Airliner Fuselage (drooped nose radome + flight deck forehead + upward-swept tailcone)
  const fuseStations = [
    { z: 5.65, cy: 1.15, rx: 0.0, ryTop: 0.0, ryBot: 0.0 },
    { z: 5.48, cy: 1.18, rx: 0.23, ryTop: 0.23, ryBot: 0.20 },
    { z: 5.18, cy: 1.24, rx: 0.45, ryTop: 0.44, ryBot: 0.38 },
    { z: 4.72, cy: 1.33, rx: 0.66, ryTop: 0.67, ryBot: 0.56 },
    { z: 4.18, cy: 1.43, rx: 0.82, ryTop: 0.85, ryBot: 0.72 },
    { z: 3.52, cy: 1.53, rx: 0.92, ryTop: 0.98, ryBot: 0.86 },
    { z: 2.75, cy: 1.58, rx: 0.96, ryTop: 1.03, ryBot: 0.93 },
    { z: 1.85, cy: 1.58, rx: 0.96, ryTop: 1.04, ryBot: 0.94 },
    { z: -1.85, cy: 1.58, rx: 0.96, ryTop: 1.04, ryBot: 0.94 },
    { z: -2.85, cy: 1.63, rx: 0.90, ryTop: 0.98, ryBot: 0.86 },
    { z: -3.85, cy: 1.72, rx: 0.73, ryTop: 0.80, ryBot: 0.68 },
    { z: -4.75, cy: 1.83, rx: 0.49, ryTop: 0.54, ryBot: 0.45 },
    { z: -5.45, cy: 1.92, rx: 0.25, ryTop: 0.27, ryBot: 0.23 },
    { z: -5.75, cy: 1.95, rx: 0.09, ryTop: 0.09, ryBot: 0.09 },
    { z: -5.78, cy: 1.95, rx: 0.0, ryTop: 0.0, ryBot: 0.0 },
  ];
  const fuselageGeo = track(buildLoftedFuselageGeo(fuseStations, 28, 1.0));
  const fuselage = new THREE.Mesh(fuselageGeo, fuseWhiteMat);
  fuselage.castShadow = true;
  fuselage.receiveShadow = true;
  bodyGroup.add(fuselage);

  // Solid dark opaque inner structural liner inside fuselage so nothing ever bleeds through
  const fuseCoreGeo = track(buildLoftedFuselageGeo(fuseStations, 20, 0.92));
  const fuseCore = new THREE.Mesh(fuseCoreGeo, innerCoreBlackMat);
  bodyGroup.add(fuseCore);

  // Crimson Nose Radome Cap + Crimson Under-Belly Wing-Root Fairing
  const radomeStations = [
    { z: 5.66, cy: 1.15, rx: 0.0, ryTop: 0.0, ryBot: 0.0 },
    { z: 5.48, cy: 1.18, rx: 0.235, ryTop: 0.235, ryBot: 0.205 },
    { z: 5.18, cy: 1.24, rx: 0.456, ryTop: 0.446, ryBot: 0.386 },
    { z: 5.04, cy: 1.265, rx: 0.52, ryTop: 0.51, ryBot: 0.44 },
    { z: 5.02, cy: 1.265, rx: 0.0, ryTop: 0.0, ryBot: 0.0 },
  ];
  const noseRadome = new THREE.Mesh(
    track(buildLoftedFuselageGeo(radomeStations, 22, 1.0)),
    airlineCrimsonMat
  );
  bodyGroup.add(noseRadome);

  const bellyCanoeShape = new THREE.Shape();
  bellyCanoeShape.moveTo(0, 2.05);
  bellyCanoeShape.quadraticCurveTo(0.76, 1.25, 0.82, 0.0);
  bellyCanoeShape.quadraticCurveTo(0.76, -1.45, 0, -2.05);
  bellyCanoeShape.quadraticCurveTo(-0.76, -1.45, -0.82, 0.0);
  bellyCanoeShape.quadraticCurveTo(-0.76, 1.25, 0, 2.05);
  const bellyCanoeGeo = track(
    new THREE.ExtrudeGeometry(bellyCanoeShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.12,
      bevelSegments: 3,
    })
  );
  bellyCanoeGeo.rotateX(Math.PI / 2);
  const bellyCanoe = new THREE.Mesh(bellyCanoeGeo, wingSilverMat);
  bellyCanoe.position.set(0, 0.92, 0.0);
  bellyCanoe.castShadow = true;
  bodyGroup.add(bellyCanoe);

  // Sleek Flush-Contoured Wrap-Around 6-Pane Airliner Cockpit Windshield (zero protruding fighter bubble)
  const buildAirlinerWindshieldBand = () => {
    const pos: number[] = [];
    const indices: number[] = [];
    const azSteps = 18;
    const zBot = 4.46;
    const zTop = 3.84;
    const rowAtZ = (zVal: number) => {
      // Interpolate station cy/rx/ryTop smoothly around z = 3.52..4.72
      if (zVal >= 4.18) {
        const t = (zVal - 4.18) / (4.72 - 4.18);
        return {
          cy: THREE.MathUtils.lerp(1.43, 1.33, t),
          rx: THREE.MathUtils.lerp(0.82, 0.66, t) + 0.018,
          ryTop: THREE.MathUtils.lerp(0.85, 0.67, t) + 0.018,
        };
      }
      const t = (zVal - 3.52) / (4.18 - 3.52);
      return {
        cy: THREE.MathUtils.lerp(1.53, 1.43, t),
        rx: THREE.MathUtils.lerp(0.92, 0.82, t) + 0.018,
        ryTop: THREE.MathUtils.lerp(0.98, 0.85, t) + 0.018,
      };
    };

    const rowB = rowAtZ(zBot);
    const rowT = rowAtZ(zTop);
    for (let i = 0; i <= azSteps; i++) {
      const frac = i / azSteps;
      const az = THREE.MathUtils.lerp(-1.12, 1.12, frac);
      // Lower windshield sill sits just above nose cheek, upper brow curves up across forehead
      const phiBot = 0.96 + Math.abs(az) * 0.1;
      const phiTop = 0.44 + Math.abs(az) * 0.14;
      pos.push(
        Math.sin(az) * rowB.rx * Math.sin(phiBot),
        rowB.cy + Math.cos(phiBot) * rowB.ryTop,
        zBot - (1 - Math.cos(az)) * 0.36
      );
      pos.push(
        Math.sin(az) * rowT.rx * Math.sin(phiTop),
        rowT.cy + Math.cos(phiTop) * rowT.ryTop,
        zTop - (1 - Math.cos(az)) * 0.34
      );
    }
    for (let i = 0; i < azSteps; i++) {
      const b0 = i * 2;
      const t0 = i * 2 + 1;
      const b1 = (i + 1) * 2;
      const t1 = (i + 1) * 2 + 1;
      indices.push(b0, t0, b1);
      indices.push(t0, t1, b1);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  };
  const windshieldBand = new THREE.Mesh(
    track(buildAirlinerWindshieldBand()),
    cockpitGlassMat
  );
  bodyGroup.add(windshieldBand);

  // Exterior Windshield Frame Posts & Brows (creates crisp 6-pane airliner flight deck)
  const makeWindshieldPost = (az: number) => {
    const pBot = new THREE.Vector3(
      Math.sin(az) * 0.76 * Math.sin(0.96 + Math.abs(az) * 0.1),
      1.38 + Math.cos(0.96 + Math.abs(az) * 0.1) * 0.78,
      4.46 - (1 - Math.cos(az)) * 0.36
    );
    const pTop = new THREE.Vector3(
      Math.sin(az) * 0.89 * Math.sin(0.44 + Math.abs(az) * 0.14),
      1.48 + Math.cos(0.44 + Math.abs(az) * 0.14) * 0.93,
      3.84 - (1 - Math.cos(az)) * 0.34
    );
    const curve = new THREE.CatmullRomCurve3([pBot, pTop]);
    return new THREE.Mesh(track(new THREE.TubeGeometry(curve, 6, 0.022, 6, false)), darkMetalMat);
  };
  [-1.12, -0.68, -0.32, 0, 0.32, 0.68, 1.12].forEach((az) => {
    bodyGroup.add(makeWindshieldPost(az));
  });

  // Top/bottom cockpit window border trim
  [true, false].forEach((isTop) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 12; i++) {
      const az = THREE.MathUtils.lerp(-1.12, 1.12, i / 12);
      const phi = (isTop ? 0.44 : 0.96) + Math.abs(az) * (isTop ? 0.14 : 0.1);
      const rx = isTop ? 0.89 : 0.76;
      const ry = isTop ? 0.93 : 0.78;
      const cy = isTop ? 1.48 : 1.38;
      const z = (isTop ? 3.84 : 4.46) - (1 - Math.cos(az)) * (isTop ? 0.34 : 0.36);
      pts.push(new THREE.Vector3(Math.sin(az) * rx * Math.sin(phi), cy + Math.cos(phi) * ry, z));
    }
    bodyGroup.add(
      new THREE.Mesh(track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.022, 6, false)), darkMetalMat)
    );
  });

  // Nose Pitot Probes, Satcom Radome Fairing & Dorsal VHF Blade Antenna
  [-0.36, 0.36].forEach((px) => {
    const pitot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.016, 0.28, 6)), wingSilverMat);
    pitot.rotation.x = Math.PI / 2;
    pitot.position.set(px, 1.32, 4.92);
    bodyGroup.add(pitot);
  });
  const satcomDome = new THREE.Mesh(track(new THREE.SphereGeometry(0.2, 12, 10)), fuseWhiteMat);
  satcomDome.scale.set(0.85, 0.38, 2.3);
  satcomDome.position.set(0, 2.6, -0.7);
  bodyGroup.add(satcomDome);

  const dorsalAntenna = new THREE.Mesh(track(new THREE.BoxGeometry(0.036, 0.3, 0.24)), fuseWhiteMat);
  dorsalAntenna.position.set(0, 2.68, 1.25);
  dorsalAntenna.rotation.x = -0.35;
  bodyGroup.add(dorsalAntenna);

  // Airline Crimson + Gold Fuselage Cheatline Stripes
  [-0.955, 0.955].forEach((fx) => {
    const goldCheat = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 0.065, 5.2)), airlineGoldMat);
    goldCheat.position.set(fx, 1.54, 0.15);
    bodyGroup.add(goldCheat);
    const redCheat = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 0.095, 5.3)), airlineCrimsonMat);
    redCheat.position.set(fx, 1.44, 0.15);
    bodyGroup.add(redCheat);
  });

  // Passenger Cabin Dark-Tinted Illuminated Windows with Recessed Bezels + Forward & Aft Boarding Doors
  const winGlowMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x0b2239,
      emissive: 0x38bdf8,
      emissiveIntensity: 0,
      roughness: 0.08,
      metalness: 0.72,
      clearcoat: 1.0,
    })
  );
  const winBezelGeo = track(new THREE.BoxGeometry(0.045, 0.26, 0.24));
  const winGeo = track(new THREE.BoxGeometry(0.06, 0.18, 0.17));
  for (let wi = 0; wi < 10; wi++) {
    const wz = 2.02 - wi * 0.44;
    [-0.945, 0.945].forEach((wx) => {
      const bezel = new THREE.Mesh(winBezelGeo, darkMetalMat);
      bezel.position.set(wx * 0.995, 1.76, wz);
      bodyGroup.add(bezel);
      const win = new THREE.Mesh(winGeo, winGlowMat);
      win.position.set(wx, 1.76, wz);
      bodyGroup.add(win);
    });
  }
  [2.6, -2.55].forEach((dz, dIdx) => {
    const sideX = dIdx === 0 ? 0.95 : 0.915;
    [-sideX, sideX].forEach((dx) => {
      const doorOutline = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 1.04, 0.58)), wingSilverMat);
      doorOutline.position.set(dx, 1.58, dz);
      bodyGroup.add(doorOutline);
      const doorPort = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.22, 0.15)), winGlowMat);
      doorPort.position.set(dx * 1.005, 1.82, dz);
      bodyGroup.add(doorPort);
      const doorHandle = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.05, 0.13)), darkMetalMat);
      doorHandle.position.set(dx * 1.01, 1.56, dz + 0.15);
      bodyGroup.add(doorHandle);
    });
  });

  // Tail APU Exhaust Nozzle + Backward-Swept Lofted Airfoil Vertical Stabilizer + Dorsal Fillet + Gold Crest
  const apuExhaust = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.13, 0.34, 14)), darkMetalMat);
  apuExhaust.rotation.x = Math.PI / 2;
  apuExhaust.position.set(0, 1.95, -5.82);
  bodyGroup.add(apuExhaust);

  // Backward-swept Vertical Tail Fin (z goes rearward: -2.65 at dorsal root -> -5.88 at top trailing edge!)
  const vTailSections = [
    { x: 0, y: 2.38, zLE: -2.65, chord: 2.75, thick: 0.18 },
    { x: 0, y: 2.78, zLE: -3.55, chord: 1.98, thick: 0.15 },
    { x: 0, y: 3.65, zLE: -4.18, chord: 1.52, thick: 0.12 },
    { x: 0, y: 4.58, zLE: -4.75, chord: 1.15, thick: 0.085 },
  ];
  const tailFin = new THREE.Mesh(
    track(buildLoftedAirfoilGeo(vTailSections, 12, true)),
    airlineCrimsonMat
  );
  tailFin.castShadow = true;
  bodyGroup.add(tailFin);

  const tailSunDisc = new THREE.Mesh(track(new THREE.CylinderGeometry(0.35, 0.35, 0.16, 18)), airlineGoldMat);
  tailSunDisc.rotation.z = Math.PI / 2;
  tailSunDisc.position.set(0, 3.62, -4.92);
  bodyGroup.add(tailSunDisc);

  // Backward-Swept Lofted Airfoil Horizontal Tailplanes (Port & Starboard)
  [-1, 1].forEach((side) => {
    const hTailSections = [
      { x: side * 0.24, y: 1.94, zLE: -4.32, chord: 1.24, thick: 0.11 },
      { x: side * 1.25, y: 2.02, zLE: -4.85, chord: 0.92, thick: 0.08 },
      { x: side * 2.16, y: 2.10, zLE: -5.32, chord: 0.56, thick: 0.05 },
    ];
    const hWing = new THREE.Mesh(
      track(buildLoftedAirfoilGeo(hTailSections, 12, false)),
      wingSilverMat
    );
    hWing.castShadow = true;
    bodyGroup.add(hWing);
  });

  // 5B. Swept-Back Tapered 3D Airfoil Main Wings with 5.5° Dihedral + Blended Curved Sharklets + Exact Leading-Edge Strips
  const navGreenMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x22c55e,
      emissiveIntensity: 0,
    })
  );
  const navRedMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 0,
    })
  );
  const _leDirTmp = new THREE.Vector3();
  const _leUpTmp = new THREE.Vector3(0, 1, 0);

  [-1, 1].forEach((side) => {
    // Wing stations sweep cleanly backward (-Z), taper smoothly in chord & thickness, and rise in dihedral (+Y)
    const wingSections = [
      { x: side * 0.72, y: 1.06, zLE: 1.44, chord: 2.72, thick: 0.26 },
      { x: side * 2.15, y: 1.20, zLE: 0.68, chord: 2.04, thick: 0.19 },
      { x: side * 3.85, y: 1.36, zLE: -0.18, chord: 1.38, thick: 0.13 },
      { x: side * 5.26, y: 1.50, zLE: -0.92, chord: 0.86, thick: 0.085 },
      // Smooth curved blended sharklet / winglet transition rising upward & back!
      { x: side * 5.44, y: 1.66, zLE: -1.06, chord: 0.72, thick: 0.07 },
      { x: side * 5.58, y: 2.02, zLE: -1.32, chord: 0.56, thick: 0.055 },
      { x: side * 5.66, y: 2.34, zLE: -1.56, chord: 0.42, thick: 0.042 },
    ];
    const wing = new THREE.Mesh(
      track(buildLoftedAirfoilGeo(wingSections, 14, false)),
      wingSilverMat
    );
    wing.castShadow = true;
    wing.receiveShadow = true;
    bodyGroup.add(wing);

    // Painted Crimson Sharklet Tip Sleeve curving up the outer winglet
    const sharkletSleeveSections = [
      { x: side * 5.43, y: 1.65, zLE: -1.05, chord: 0.73, thick: 0.078 },
      { x: side * 5.58, y: 2.02, zLE: -1.32, chord: 0.57, thick: 0.062 },
      { x: side * 5.67, y: 2.35, zLE: -1.56, chord: 0.43, thick: 0.048 },
    ];
    const sharkletSleeve = new THREE.Mesh(
      track(buildLoftedAirfoilGeo(sharkletSleeveSections, 12, false)),
      airlineCrimsonMat
    );
    bodyGroup.add(sharkletSleeve);

    // Anti-ice polished leading-edge slat bar aligned strictly along exact 3D vector from root-LE to tip-LE
    const leStart = new THREE.Vector3(side * 0.84, 1.08, 1.38);
    const leEnd = new THREE.Vector3(side * 5.24, 1.50, -0.91);
    const leMid = leStart.clone().add(leEnd).multiplyScalar(0.5);
    const leLen = leStart.distanceTo(leEnd);
    _leDirTmp.copy(leEnd).sub(leStart).normalize();
    const leadEdge = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.036, 0.055, leLen, 8)),
      fuseWhiteMat
    );
    leadEdge.position.copy(leMid);
    leadEdge.quaternion.setFromUnitVectors(_leUpTmp, _leDirTmp);
    bodyGroup.add(leadEdge);

    // Underwing aerodynamic flap-track fairings aligned beneath the tapered trailing edge & dihedral
    [1.65, 3.05, 4.25].forEach((fx) => {
      const spanT = (fx - 0.72) / (5.26 - 0.72);
      const fy = THREE.MathUtils.lerp(1.06, 1.50, spanT) - 0.08;
      const fz = THREE.MathUtils.lerp(1.44 - 2.72 * 0.78, -0.92 - 0.86 * 0.78, spanT);
      const fairing = new THREE.Mesh(track(new THREE.ConeGeometry(0.095, 0.86, 10)), fuseWhiteMat);
      fairing.rotation.x = -Math.PI / 2;
      fairing.position.set(side * fx, fy, fz);
      bodyGroup.add(fairing);
    });

    // Sharklet-tip Navigation Strobe Light (Green Starboard, Red Port)
    const navLight = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.085, 8, 8)),
      side === 1 ? navGreenMat : navRedMat
    );
    navLight.position.set(side * 5.68, 2.34, -1.78);
    bodyGroup.add(navLight);
  });

  // 5C. Twin High-Bypass Turbofan Jet Engines (LatheGeometry Barrel Cowls) + Swept Pylons + Spinning Blades
  const fanRotors: THREE.Group[] = [];
  const afterburnerMats: THREE.MeshStandardMaterial[] = [];
  const nacelleProfile = [
    new THREE.Vector2(0.41, 0.88),
    new THREE.Vector2(0.46, 0.64),
    new THREE.Vector2(0.47, 0.0),
    new THREE.Vector2(0.43, -0.58),
    new THREE.Vector2(0.34, -0.88),
  ];
  const nacelleLatheGeo = track(new THREE.LatheGeometry(nacelleProfile, 22));
  nacelleLatheGeo.rotateX(Math.PI / 2);

  [-2.25, 2.25].forEach((ex) => {
    const pod = new THREE.Group();
    pod.position.set(ex, 0.88, 0.72);

    // Pylon lofted cleanly in local pod space connecting nacelle top (y=0.38) up into wing underside (y=0.66)
    const pylonSections = [
      { x: 0, y: 0.34, zLE: 0.62, chord: 1.25, thick: 0.14 },
      { x: 0, y: 0.56, zLE: 0.32, chord: 1.48, thick: 0.12 },
    ];
    const pylon = new THREE.Mesh(
      track(buildLoftedAirfoilGeo(pylonSections, 10, true)),
      wingSilverMat
    );
    pod.add(pylon);

    const nacelle = new THREE.Mesh(nacelleLatheGeo, fuseWhiteMat);
    nacelle.castShadow = true;
    pod.add(nacelle);

    const nacelleStripe = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.466, 0.456, 0.24, 20)),
      airlineCrimsonMat
    );
    nacelleStripe.rotation.x = Math.PI / 2;
    nacelleStripe.position.z = 0.46;
    pod.add(nacelleStripe);

    const intakeRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.41, 0.045, 10, 22)), wingSilverMat);
    intakeRing.position.z = 0.88;
    pod.add(intakeRing);

    const innerDuct = new THREE.Mesh(track(new THREE.CylinderGeometry(0.37, 0.37, 0.24, 18)), tireBlackMat);
    innerDuct.rotation.x = Math.PI / 2;
    innerDuct.position.z = 0.72;
    pod.add(innerDuct);

    // Solid opaque dark engine core plug sealing the entire turbofan barrel end-to-end
    const engineCorePlug = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.35, 0.31, 1.54, 16)),
      innerCoreBlackMat
    );
    engineCorePlug.rotation.x = Math.PI / 2;
    engineCorePlug.position.z = 0.0;
    pod.add(engineCorePlug);

    const fanRotor = new THREE.Group();
    fanRotor.position.z = 0.76;
    const spinner = new THREE.Mesh(track(new THREE.ConeGeometry(0.11, 0.22, 12)), darkMetalMat);
    spinner.rotation.x = Math.PI / 2;
    fanRotor.add(spinner);
    const spiralTip = new THREE.Mesh(track(new THREE.ConeGeometry(0.045, 0.08, 8)), fuseWhiteMat);
    spiralTip.rotation.x = Math.PI / 2;
    spiralTip.position.z = 0.1;
    fanRotor.add(spiralTip);
    for (let bi = 0; bi < 12; bi++) {
      const blade = new THREE.Mesh(track(new THREE.BoxGeometry(0.07, 0.35, 0.018)), wingSilverMat);
      const a = (bi / 12) * Math.PI * 2;
      blade.position.set(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0);
      blade.rotation.z = a;
      fanRotor.add(blade);
    }
    pod.add(fanRotor);
    fanRotors.push(fanRotor);

    const exhaustCone = new THREE.Mesh(track(new THREE.ConeGeometry(0.24, 0.5, 14)), darkMetalMat);
    exhaustCone.rotation.x = -Math.PI / 2;
    exhaustCone.position.z = -1.0;
    pod.add(exhaustCone);

    const abMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0,
      })
    );
    afterburnerMats.push(abMat);
    const abRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.24, 0.052, 8, 16)), abMat);
    abRing.position.z = -0.88;
    pod.add(abRing);

    bodyGroup.add(pod);
  });

  // 5D. Retractable Tricycle Landing Gear with Dual-Axle Bogies, Chrome Oleo Struts, Taxi Lights & Gear Doors
  const landingGear: THREE.Group[] = [];
  const gearPositions: [number, number, number][] = [
    [0, 0.44, 3.62], // Nose gear
    [-1.42, 0.44, -0.35], // Left main gear
    [1.42, 0.44, -0.35], // Right main gear
  ];
  gearPositions.forEach(([gx, gy, gz], idx) => {
    const gGrp = new THREE.Group();
    gGrp.position.set(gx, gy, gz);
    const strut = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.068, 0.62, 10)), darkMetalMat);
    strut.position.y = 0.3;
    gGrp.add(strut);
    const chromeOleo = new THREE.Mesh(track(new THREE.CylinderGeometry(0.044, 0.044, 0.34, 10)), wingSilverMat);
    chromeOleo.position.y = -0.02;
    gGrp.add(chromeOleo);
    const torqueLink = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.22, 0.14)), darkMetalMat);
    torqueLink.position.set(0, -0.02, -0.08);
    gGrp.add(torqueLink);
    if (idx === 0) {
      const taxiLamp = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 10)), winGlowMat);
      taxiLamp.rotation.x = Math.PI / 2;
      taxiLamp.position.set(0, 0.16, 0.08);
      gGrp.add(taxiLamp);
    }
    const gearDoor = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 0.46, 0.4)), fuseWhiteMat);
    gearDoor.position.set(idx === 0 ? 0.16 : gx > 0 ? 0.2 : -0.2, 0.28, 0);
    gGrp.add(gearDoor);
    const tireR = idx === 0 ? 0.19 : 0.23;
    const bogieZOffsets = idx === 0 ? [0] : [-0.14, 0.14];
    bogieZOffsets.forEach((bz) => {
      [-0.12, 0.12].forEach((ox) => {
        const wheel = new THREE.Mesh(track(new THREE.CylinderGeometry(tireR, tireR, 0.13, 14)), tireBlackMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(ox, -0.21, bz);
        wheel.castShadow = true;
        gGrp.add(wheel);
        const hub = new THREE.Mesh(track(new THREE.CylinderGeometry(tireR * 0.48, tireR * 0.48, 0.14, 12)), wingSilverMat);
        hub.rotation.z = Math.PI / 2;
        hub.position.set(ox, -0.21, bz);
        gGrp.add(hub);
      });
    });
    bodyGroup.add(gGrp);
    landingGear.push(gGrp);
  });

  // Anti-Collision Dorsal Strobe + Belly Beacon + Nose Landing Beam Cone
  const strobeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfef08a,
      emissiveIntensity: 0,
    })
  );
  const strobeBulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 8, 8)), strobeMat);
  strobeBulb.position.set(0, 2.63, -0.5);
  bodyGroup.add(strobeBulb);
  const bellyBeacon = new THREE.Mesh(track(new THREE.SphereGeometry(0.09, 8, 8)), navRedMat);
  bellyBeacon.position.set(0, 0.65, 0.4);
  bodyGroup.add(bellyBeacon);

  const landingBeamMesh = new THREE.Mesh(
    new THREE.ConeGeometry(1.15, 7.5, 14, 1, true),
    track(
      new THREE.MeshBasicMaterial({
        color: 0xfef9c3,
        transparent: true,
        opacity: 0.18,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    )
  );
  landingBeamMesh.rotation.x = Math.PI / 2;
  landingBeamMesh.position.set(0, 0.65, 7.8);
  landingBeamMesh.visible = false;
  bodyGroup.add(landingBeamMesh);

  // Position Jet neatly at Airport Apron / Runway Threshold facing East (+X) down Runway 02/20
  const homeX = 136;
  const homeZ = 29.0;
  const homeYaw = Math.PI / 2;
  planeRoot.position.set(homeX, 0, homeZ);
  planeRoot.rotation.y = homeYaw;
  group.add(planeRoot);

  const plane: PlaneRig = {
    group: planeRoot,
    bodyGroup,
    fanRotors,
    landingGear,
    afterburnerMats,
    strobeMat,
    landingBeamMesh,
    x: homeX,
    y: 0,
    z: homeZ,
    yaw: homeYaw,
    pitch: 0,
    roll: 0,
    speed: 0,
    vy: 0,
    homeX,
    homeZ,
    homeYaw,
  };

  // =========================================================================
  // 6. MARKED ILLUMINATED HELIPAD ('H') & DETAILED COMPOSITE 3D HELICOPTER
  // =========================================================================
  const heliHomeX = 148.0;
  const heliHomeZ = 19.4;
  const heliHomeYaw = -Math.PI / 2;

  const helipadCanvas = document.createElement('canvas');
  helipadCanvas.width = 256;
  helipadCanvas.height = 256;
  const hpCtx = helipadCanvas.getContext('2d');
  if (hpCtx) {
    hpCtx.fillStyle = '#334155';
    hpCtx.fillRect(0, 0, 256, 256);
    hpCtx.strokeStyle = '#facc15';
    hpCtx.lineWidth = 10;
    hpCtx.beginPath();
    hpCtx.arc(128, 128, 108, 0, Math.PI * 2);
    hpCtx.stroke();
    hpCtx.strokeStyle = '#f8fafc';
    hpCtx.lineWidth = 5;
    hpCtx.setLineDash([16, 12]);
    hpCtx.beginPath();
    hpCtx.arc(128, 128, 86, 0, Math.PI * 2);
    hpCtx.stroke();
    hpCtx.setLineDash([]);
    hpCtx.fillStyle = '#facc15';
    hpCtx.fillRect(82, 70, 20, 116);
    hpCtx.fillRect(154, 70, 20, 116);
    hpCtx.fillRect(92, 117, 72, 22);
  }
  const helipadTex = track(new THREE.CanvasTexture(helipadCanvas));
  helipadTex.colorSpace = THREE.SRGBColorSpace;
  const helipadMat = track(
    new THREE.MeshStandardMaterial({
      map: helipadTex,
      roughness: 0.78,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  const helipadBase = new THREE.Mesh(new THREE.CylinderGeometry(3.45, 3.65, 0.08, 24), concreteMat);
  helipadBase.position.set(heliHomeX, 0.04, heliHomeZ);
  helipadBase.receiveShadow = true;
  staticGroup.add(helipadBase);
  const helipadCircle = new THREE.Mesh(new THREE.CircleGeometry(3.25, 24), helipadMat);
  helipadCircle.rotation.x = -Math.PI / 2;
  helipadCircle.position.set(heliHomeX, 0.084, heliHomeZ);
  helipadCircle.receiveShadow = true;
  staticGroup.add(helipadCircle);

  for (let p = 0; p < 8; p++) {
    const a = (p / 8) * Math.PI * 2;
    const hpLed = new THREE.Mesh(ledGeo, greenThreshMat);
    hpLed.position.set(heliHomeX + Math.cos(a) * 3.35, 0.14, heliHomeZ + Math.sin(a) * 3.35);
    staticGroup.add(hpLed);
  }

  // Composite Helicopter Model ("Himalayan Rescue Heli")
  const heliRoot = new THREE.Group();
  const heliBody = new THREE.Group();
  heliRoot.add(heliBody);

  // 6A. Curved Tubular Landing Skids (TubeGeometry) + Cross-Tubes & Serrated Boarding Foot Steps
  [-0.78, 0.78].forEach((sx) => {
    const skidCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx, 0.05, -1.28),
      new THREE.Vector3(sx, 0.05, 0.1),
      new THREE.Vector3(sx, 0.05, 1.15),
      new THREE.Vector3(sx, 0.14, 1.48),
      new THREE.Vector3(sx, 0.32, 1.72),
    ]);
    const skidMesh = new THREE.Mesh(
      track(new THREE.TubeGeometry(skidCurve, 18, 0.048, 10, false)),
      darkMetalMat
    );
    skidMesh.castShadow = true;
    heliBody.add(skidMesh);

    const stepPlate = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.032, 0.62)), wingSilverMat);
    stepPlate.position.set(sx * 0.92, 0.26, 0.12);
    heliBody.add(stepPlate);

    [-0.55, 0.65].forEach((sz) => {
      const strutCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx, 0.06, sz),
        new THREE.Vector3(sx * 0.85, 0.34, sz),
        new THREE.Vector3(sx * 0.56, 0.58, sz),
      ]);
      const strut = new THREE.Mesh(
        track(new THREE.TubeGeometry(strutCurve, 8, 0.036, 8, false)),
        darkMetalMat
      );
      heliBody.add(strut);
    });
  });

  // 6B. Sculpted Organic Closed Teardrop Rescue Fuselage (LatheGeometry + Solid Inner Core)
  const heliHullProfile = [
    new THREE.Vector2(0.0, 2.08),
    new THREE.Vector2(0.32, 1.94),
    new THREE.Vector2(0.58, 1.66),
    new THREE.Vector2(0.75, 1.24),
    new THREE.Vector2(0.8, 0.68),
    new THREE.Vector2(0.78, -0.22),
    new THREE.Vector2(0.64, -0.78),
    new THREE.Vector2(0.42, -1.18),
    new THREE.Vector2(0.0, -1.48),
  ];
  const heliHullGeo = track(new THREE.LatheGeometry(heliHullProfile, 26));
  heliHullGeo.rotateX(Math.PI / 2);
  const heliHull = new THREE.Mesh(heliHullGeo, airlineCrimsonMat);
  heliHull.scale.set(0.94, 0.84, 1.0);
  heliHull.position.set(0, 1.06, 0.08);
  heliHull.castShadow = true;
  heliHull.receiveShadow = true;
  heliBody.add(heliHull);

  const heliHullCore = new THREE.Mesh(heliHullGeo, innerCoreBlackMat);
  heliHullCore.scale.set(0.88, 0.78, 0.98);
  heliHullCore.position.set(0, 1.06, 0.08);
  heliBody.add(heliHullCore);

  // Upper White Rescue Cabin Shell + Side Aerodynamic Fairings
  const heliCabinProfile = [
    new THREE.Vector2(0.0, 1.26),
    new THREE.Vector2(0.48, 1.12),
    new THREE.Vector2(0.74, 0.64),
    new THREE.Vector2(0.75, -0.45),
    new THREE.Vector2(0.56, -0.94),
    new THREE.Vector2(0.0, -1.28),
  ];
  const heliCabinGeo = track(new THREE.LatheGeometry(heliCabinProfile, 24));
  heliCabinGeo.rotateX(Math.PI / 2);
  const heliUpperCabin = new THREE.Mesh(heliCabinGeo, fuseWhiteMat);
  heliUpperCabin.scale.set(0.92, 0.88, 1.0);
  heliUpperCabin.position.set(0, 1.24, 0.02);
  heliUpperCabin.castShadow = true;
  heliBody.add(heliUpperCabin);

  const heliCabinCore = new THREE.Mesh(heliCabinGeo, innerCoreBlackMat);
  heliCabinCore.scale.set(0.86, 0.82, 0.98);
  heliCabinCore.position.set(0, 1.24, 0.02);
  heliBody.add(heliCabinCore);

  // Gold Livery Waist Band + Beveled Side Sponsons
  [-1, 1].forEach((side) => {
    const sponsonShape = new THREE.Shape();
    sponsonShape.moveTo(0, 0.92);
    sponsonShape.quadraticCurveTo(0.22, 0.52, 0.2, -0.58);
    sponsonShape.lineTo(0, -0.95);
    sponsonShape.closePath();
    const sponsonGeo = track(
      new THREE.ExtrudeGeometry(sponsonShape, {
        depth: 0.24,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.05,
        bevelSegments: 3,
      })
    );
    sponsonGeo.rotateX(Math.PI / 2);
    const sponson = new THREE.Mesh(sponsonGeo, airlineGoldMat);
    sponson.scale.x = side;
    sponson.position.set(side * 0.64, 0.94, 0.06);
    heliBody.add(sponson);
  });

  // Chin FLIR Thermal Camera Turret + Sapphire Optic Lens
  const flirBracket = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.14, 0.14, 10)), darkMetalMat);
  flirBracket.position.set(0, 0.56, 1.78);
  heliBody.add(flirBracket);
  const flirBall = new THREE.Mesh(track(new THREE.SphereGeometry(0.16, 12, 12)), darkMetalMat);
  flirBall.position.set(0, 0.44, 1.82);
  heliBody.add(flirBall);
  const flirLens = new THREE.Mesh(track(new THREE.CylinderGeometry(0.072, 0.072, 0.05, 12)), opticSapphireMat);
  flirLens.rotation.x = Math.PI / 2;
  flirLens.position.set(0, 0.44, 1.97);
  heliBody.add(flirLens);

  // Wire-strike cutter blades above canopy and below chin
  const upperCutter = new THREE.Mesh(track(new THREE.BoxGeometry(0.032, 0.24, 0.22)), darkMetalMat);
  upperCutter.position.set(0, 1.88, 1.24);
  upperCutter.rotation.x = -0.35;
  heliBody.add(upperCutter);
  const lowerCutter = new THREE.Mesh(track(new THREE.BoxGeometry(0.032, 0.2, 0.18)), darkMetalMat);
  lowerCutter.position.set(0, 0.42, 1.48);
  lowerCutter.rotation.x = 0.4;
  heliBody.add(lowerCutter);

  // Sliding Rescue Cabin Doors, Solid Framed Dark-Tinted Windows & Crisp Red Cross Medical Emblems
  [-0.71, 0.71].forEach((dx) => {
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.048, 0.98)), wingSilverMat);
    rail.position.set(dx, 1.56, -0.32);
    heliBody.add(rail);
    const doorWindowFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.052, 0.39, 0.54)), darkMetalMat);
    doorWindowFrame.position.set(dx * 0.97, 1.38, -0.32);
    heliBody.add(doorWindowFrame);
    const doorWindow = new THREE.Mesh(track(new THREE.BoxGeometry(0.045, 0.31, 0.45)), cockpitGlassMat);
    doorWindow.position.set(dx * 1.005, 1.38, -0.32);
    heliBody.add(doorWindow);
    const handle = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.04, 0.12)), darkMetalMat);
    handle.position.set(dx * 1.02, 1.08, -0.58);
    heliBody.add(handle);

    const crossV = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.28, 0.09)), airlineCrimsonMat);
    crossV.position.set(dx * 1.03, 1.02, -0.22);
    heliBody.add(crossV);
    const crossH = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.09, 0.28)), airlineCrimsonMat);
    crossH.position.set(dx * 1.03, 1.02, -0.22);
    heliBody.add(crossH);
  });

  // Side Rescue Hoist Winch Boom & Hook on starboard fuselage
  const hoistBoom = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.032, 0.56, 8)), wingSilverMat);
  hoistBoom.rotation.z = Math.PI / 2;
  hoistBoom.position.set(0.84, 1.72, -0.15);
  heliBody.add(hoistBoom);
  const hoistMotor = new THREE.Mesh(track(new THREE.CylinderGeometry(0.09, 0.09, 0.24, 10)), yellowPaintMat);
  hoistMotor.rotation.x = Math.PI / 2;
  hoistMotor.position.set(1.02, 1.72, -0.15);
  heliBody.add(hoistMotor);
  const hoistCable = new THREE.Mesh(track(new THREE.CylinderGeometry(0.01, 0.01, 0.36, 6)), darkMetalMat);
  hoistCable.position.set(1.06, 1.5, -0.15);
  heliBody.add(hoistCable);
  const hoistHook = new THREE.Mesh(track(new THREE.SphereGeometry(0.045, 8, 8)), yellowPaintMat);
  hoistHook.position.set(1.06, 1.31, -0.15);
  heliBody.add(hoistHook);

  // Sculpted LatheGeometry Twin-Turbine Cowling Deck + Air Intake Scoops + Twin Canted Exhausts
  const cowlProfile = [
    new THREE.Vector2(0.18, 0.92),
    new THREE.Vector2(0.42, 0.72),
    new THREE.Vector2(0.52, 0.1),
    new THREE.Vector2(0.46, -0.68),
    new THREE.Vector2(0.28, -1.04),
  ];
  const cowlGeo = track(new THREE.LatheGeometry(cowlProfile, 20));
  cowlGeo.rotateX(Math.PI / 2);
  const cowling = new THREE.Mesh(cowlGeo, airlineCrimsonMat);
  cowling.scale.set(0.95, 0.72, 1.0);
  cowling.position.set(0, 1.76, -0.18);
  cowling.castShadow = true;
  heliBody.add(cowling);

  [-0.24, 0.24].forEach((ex) => {
    const scoop = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.14, 0.44, 12)), wingSilverMat);
    scoop.rotation.x = Math.PI / 2;
    scoop.position.set(ex, 1.88, 0.46);
    heliBody.add(scoop);
    const intakeMesh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 12)), tireBlackMat);
    intakeMesh.rotation.x = Math.PI / 2;
    intakeMesh.position.set(ex, 1.88, 0.68);
    heliBody.add(intakeMesh);

    const exhaust = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.13, 0.48, 12)), darkMetalMat);
    exhaust.rotation.x = Math.PI / 2;
    exhaust.rotation.z = ex > 0 ? -0.18 : 0.18;
    exhaust.position.set(ex * 1.15, 1.72, -1.12);
    heliBody.add(exhaust);
  });

  // 6C. Closed Full-Sphere Opaque Tinted Panoramic Bubble Canopy + Obsidian Core Liner + Mullions
  const heliCanopy = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.75, 26, 18)),
    cockpitGlassMat
  );
  heliCanopy.scale.set(0.92, 0.94, 1.46);
  heliCanopy.position.set(0, 1.06, 0.86);
  heliCanopy.castShadow = true;
  heliCanopy.receiveShadow = true;
  heliBody.add(heliCanopy);

  const heliCanopyCore = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.71, 22, 16)),
    innerCoreBlackMat
  );
  heliCanopyCore.scale.set(0.92, 0.94, 1.46);
  heliCanopyCore.position.set(0, 1.06, 0.86);
  heliBody.add(heliCanopyCore);

  // Solid base collar under helicopter canopy so zero gaps appear underneath
  const heliCanopyCollar = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.73, 0.77, 0.26, 22)),
    darkMetalMat
  );
  heliCanopyCollar.scale.set(0.92, 1.0, 1.46);
  heliCanopyCollar.position.set(0, 0.99, 0.86);
  heliBody.add(heliCanopyCollar);

  // Exterior contoured canopy frames & side A-pillars hugging outer glass shell
  const makeHeliCanopyMullion = (azimuths: number[], polarStart: number, polarEnd: number) => {
    const pts: THREE.Vector3[] = [];
    const steps = 10;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const phi = THREE.MathUtils.lerp(polarStart, polarEnd, t);
      const az = THREE.MathUtils.lerp(azimuths[0], azimuths[1], t);
      const r = 0.764;
      pts.push(
        new THREE.Vector3(
          r * Math.sin(phi) * Math.sin(az) * 0.92,
          1.06 + r * Math.cos(phi) * 0.94,
          0.86 + r * Math.sin(phi) * Math.cos(az) * 1.46
        )
      );
    }
    return new THREE.Mesh(
      track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.022, 8, false)),
      darkMetalMat
    );
  };
  heliBody.add(makeHeliCanopyMullion([0, 0], 0.2, 1.48)); // Center spine
  heliBody.add(makeHeliCanopyMullion([-0.68, -0.82], 0.25, 1.48)); // Port A-pillar
  heliBody.add(makeHeliCanopyMullion([0.68, 0.82], 0.25, 1.48)); // Starboard A-pillar
  heliBody.add(makeHeliCanopyMullion([-1.42, -1.52], 0.35, 1.48)); // Port side frame
  heliBody.add(makeHeliCanopyMullion([1.42, 1.52], 0.35, 1.48)); // Starboard side frame

  // Exterior brow & horizontal chin-window crossbar
  [0.52, 1.18].forEach((hPhi) => {
    const pts: THREE.Vector3[] = [];
    for (let s = 0; s <= 14; s++) {
      const az = THREE.MathUtils.lerp(-1.45, 1.45, s / 14);
      const r = 0.764;
      pts.push(
        new THREE.Vector3(
          r * Math.sin(hPhi) * Math.sin(az) * 0.92,
          1.06 + r * Math.cos(hPhi) * 0.94,
          0.86 + r * Math.sin(hPhi) * Math.cos(az) * 1.46
        )
      );
    }
    heliBody.add(
      new THREE.Mesh(
        track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.02, 8, false)),
        darkMetalMat
      )
    );
  });

  [-0.22, 0.22].forEach((wx) => {
    const wiper = new THREE.Mesh(track(new THREE.BoxGeometry(0.022, 0.32, 0.022)), darkMetalMat);
    wiper.position.set(wx, 1.4, 1.82);
    wiper.rotation.set(0.68, 0, wx > 0 ? 0.22 : -0.22);
    heliBody.add(wiper);
  });

  // 6D. Tapered Tail Boom, Beveled Stabilizer & Vertical Fin, Stinger & Tail Beacon
  const tailBoom = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.11, 0.27, 2.75, 14)),
    fuseWhiteMat
  );
  tailBoom.rotation.x = Math.PI / 2;
  tailBoom.position.set(0, 1.38, -2.22);
  tailBoom.castShadow = true;
  heliBody.add(tailBoom);

  const hStabShape = new THREE.Shape();
  hStabShape.moveTo(-0.82, -0.14);
  hStabShape.lineTo(0.82, -0.14);
  hStabShape.lineTo(0.68, 0.18);
  hStabShape.lineTo(-0.68, 0.18);
  hStabShape.closePath();
  const hStabGeo = track(
    new THREE.ExtrudeGeometry(hStabShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    })
  );
  hStabGeo.rotateX(Math.PI / 2);
  const hStab = new THREE.Mesh(hStabGeo, airlineCrimsonMat);
  hStab.position.set(0, 1.4, -2.75);
  heliBody.add(hStab);
  [-0.78, 0.78].forEach((ex) => {
    const endplate = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.32, 0.34)), airlineCrimsonMat);
    endplate.position.set(ex, 1.38, -2.75);
    heliBody.add(endplate);
  });

  const vFinShape = new THREE.Shape();
  vFinShape.moveTo(0, 0);
  vFinShape.lineTo(-0.56, 0);
  vFinShape.lineTo(-0.82, 0.98);
  vFinShape.lineTo(-0.34, 0.98);
  vFinShape.closePath();
  const vFinGeo = track(
    new THREE.ExtrudeGeometry(vFinShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    })
  );
  vFinGeo.rotateY(Math.PI / 2);
  const vFin = new THREE.Mesh(vFinGeo, airlineCrimsonMat);
  vFin.position.set(-0.04, 1.24, -3.12);
  heliBody.add(vFin);

  const tailStinger = new THREE.Mesh(track(new THREE.CylinderGeometry(0.024, 0.035, 0.65, 8)), darkMetalMat);
  tailStinger.position.set(0, 1.05, -3.52);
  tailStinger.rotation.x = 0.38;
  heliBody.add(tailStinger);

  const heliBeaconMat = track(
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0 })
  );
  const heliBeacon = new THREE.Mesh(track(new THREE.SphereGeometry(0.08, 8, 8)), heliBeaconMat);
  heliBeacon.position.set(0, 2.24, -3.62);
  heliBody.add(heliBeacon);

  // 6E. Articulated 4-Blade Main Rotor + Blade Grips + Swashplate Links + 4-Blade Shrouded Tail Rotor
  const rotorMast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.085, 0.11, 0.44, 12)), darkMetalMat);
  rotorMast.position.set(0, 2.08, -0.05);
  heliBody.add(rotorMast);
  const swashplate = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 14)), wingSilverMat);
  swashplate.position.set(0, 2.18, -0.05);
  heliBody.add(swashplate);

  const mainRotorPivot = new THREE.Group();
  mainRotorPivot.position.set(0, 2.3, -0.05);
  const rotorHub = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 14)), darkMetalMat);
  mainRotorPivot.add(rotorHub);
  const hubCap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.2, 0.08, 14)), yellowPaintMat);
  hubCap.position.y = 0.1;
  mainRotorPivot.add(hubCap);
  for (let b = 0; b < 4; b++) {
    const bladeGrp = new THREE.Group();
    bladeGrp.rotation.y = (b / 4) * Math.PI * 2;
    const pitchLink = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 6)), wingSilverMat);
    pitchLink.position.set(0.08, -0.08, 0.16);
    bladeGrp.add(pitchLink);
    const bladeCuff = new THREE.Mesh(track(new THREE.CylinderGeometry(0.042, 0.048, 0.24, 8)), wingSilverMat);
    bladeCuff.rotation.x = Math.PI / 2;
    bladeCuff.position.z = 0.24;
    bladeGrp.add(bladeCuff);
    const blade = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.026, 2.86)), darkMetalMat);
    blade.position.z = 1.54;
    blade.castShadow = true;
    bladeGrp.add(blade);
    const tip = new THREE.Mesh(track(new THREE.BoxGeometry(0.162, 0.028, 0.28)), yellowPaintMat);
    tip.position.z = 2.86;
    bladeGrp.add(tip);
    mainRotorPivot.add(bladeGrp);
  }
  heliBody.add(mainRotorPivot);

  const tailRotorShroud = new THREE.Mesh(track(new THREE.TorusGeometry(0.43, 0.036, 10, 22)), yellowPaintMat);
  tailRotorShroud.rotation.y = Math.PI / 2;
  tailRotorShroud.position.set(0.14, 1.78, -3.55);
  heliBody.add(tailRotorShroud);

  const tailRotorPivot = new THREE.Group();
  tailRotorPivot.position.set(0.14, 1.78, -3.55);
  const tailHub = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 10)), darkMetalMat);
  tailHub.rotation.z = Math.PI / 2;
  tailRotorPivot.add(tailHub);
  for (let b = 0; b < 4; b++) {
    const tBlade = new THREE.Mesh(track(new THREE.BoxGeometry(0.022, 0.36, 0.072)), yellowPaintMat);
    const ta = (b / 4) * Math.PI * 2;
    tBlade.position.set(0, Math.sin(ta) * 0.19, Math.cos(ta) * 0.19);
    tBlade.rotation.x = ta;
    tailRotorPivot.add(tBlade);
  }
  heliBody.add(tailRotorPivot);

  const heliSearchCone = new THREE.Mesh(
    new THREE.ConeGeometry(1.35, 6.5, 14, 1, true),
    track(
      new THREE.MeshBasicMaterial({
        color: 0xfef9c3,
        transparent: true,
        opacity: 0.16,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    )
  );
  heliSearchCone.rotation.x = 0.55;
  heliSearchCone.position.set(0, -1.8, 3.1);
  heliSearchCone.visible = false;
  heliBody.add(heliSearchCone);

  heliRoot.position.set(heliHomeX, 0.08, heliHomeZ);
  heliRoot.rotation.y = heliHomeYaw;
  group.add(heliRoot);

  const helicopter: HelicopterRig = {
    group: heliRoot,
    bodyGroup: heliBody,
    mainRotorPivot,
    tailRotorPivot,
    beaconMat: heliBeaconMat,
    searchlightCone: heliSearchCone,
    x: heliHomeX,
    y: 0.08,
    z: heliHomeZ,
    yaw: heliHomeYaw,
    pitch: 0,
    roll: 0,
    speed: 0,
    vy: 0,
    rotorRpm: 0.18,
    homeX: heliHomeX,
    homeZ: heliHomeZ,
    homeYaw: heliHomeYaw,
  };

  const update = (
    elapsed: number,
    delta: number,
    isNightOrDusk: boolean,
    planeDriven: boolean,
    planeBoost: boolean,
    heliDriven = false,
    heliBoost = false
  ) => {
    if (staticGroup.visible) {
      // Rotate ATC Radar Dish & Blink Obstruction Beacon (at night/dusk only)
      radarPivot.rotation.y += delta * 1.45;
      beaconMat.emissiveIntensity = isNightOrDusk
        ? Math.sin(elapsed * 4.5) > 0
          ? 2.8
          : 0.25
        : 0;

      // Gentle breeze flutter on Windsock
      windsockPivot.rotation.y = 0.25 + Math.sin(elapsed * 2.1) * 0.22;
      windsockPivot.rotation.z = Math.sin(elapsed * 5.2) * 0.08;

      // Real-life Day/Night Airport Illumination: OFF in daytime, bright at night/dusk
      edgeLedMat.emissiveIntensity = isNightOrDusk ? 2.6 : 0;
      greenThreshMat.emissiveIntensity = isNightOrDusk ? 2.6 : 0;
      redThreshMat.emissiveIntensity = isNightOrDusk ? 2.6 : 0;
      interiorWarmMat.emissiveIntensity = isNightOrDusk ? 1.65 : 0;
      flightBoardMat.emissiveIntensity = isNightOrDusk ? 1.55 : 0;
      signMat.emissiveIntensity = isNightOrDusk ? 1.65 : 0;
      cabCoreMat.emissiveIntensity = isNightOrDusk ? 1.75 : 0;
      perimWarnMat.emissiveIntensity = isNightOrDusk ? 2.2 : 0;
      floodHeadMat.emissiveIntensity = isNightOrDusk ? 2.6 : 0;
      floodNightGroup.visible = isNightOrDusk;
    }

    if (planeRoot.visible || planeDriven) {
      // Cabin windows & wingtip nav lights illuminate at night/dusk or when actively flown
      winGlowMat.emissiveIntensity = isNightOrDusk ? 1.45 : 0;
      const navOn = isNightOrDusk || planeDriven;
      navGreenMat.emissiveIntensity = navOn ? 2.1 : 0;
      navRedMat.emissiveIntensity = navOn ? 2.1 : 0;

      // Turbofan Rotor spin, Afterburner glow & Retractable Landing Gear
      const spinRate = planeDriven ? 8 + Math.abs(plane.speed) * 1.85 + (planeBoost ? 14 : 0) : 2.2;
      for (let i = 0; i < fanRotors.length; i++) {
        fanRotors[i].rotation.z += delta * spinRate;
      }

      const abIntensity = planeDriven
        ? planeBoost
          ? 3.0
          : Math.abs(plane.speed) > 4
            ? 1.5
            : 0.65
        : 0;
      for (let i = 0; i < afterburnerMats.length; i++) {
        afterburnerMats[i].emissiveIntensity = abIntensity;
        afterburnerMats[i].emissive.setHex(planeBoost ? 0xf97316 : 0x0ea5e9);
      }

      strobeMat.emissiveIntensity =
        isNightOrDusk || planeDriven ? ((elapsed * 1.6) % 1 < 0.14 ? 3.2 : 0.35) : 0;
      landingBeamMesh.visible = isNightOrDusk && plane.y < 14;
    }

    if (heliRoot.visible || heliDriven) {
      // Helicopter Main & Tail Rotor Kinematics + Beacon
      const targetRpm = heliDriven
        ? heliBoost
          ? 1.35
          : helicopter.y > 0.35 || Math.abs(helicopter.speed) > 0.5
            ? 1.1
            : 0.85
        : 0.14;
      helicopter.rotorRpm = THREE.MathUtils.damp(helicopter.rotorRpm, targetRpm, 3.2, delta);
      mainRotorPivot.rotation.y += delta * (helicopter.rotorRpm * 24);
      tailRotorPivot.rotation.x += delta * (helicopter.rotorRpm * 34);
      heliBeaconMat.emissiveIntensity =
        isNightOrDusk || heliDriven ? ((elapsed * 2.2) % 1 < 0.2 ? 3.2 : 0.35) : 0;
      heliSearchCone.visible = isNightOrDusk && helicopter.y < 18;
    }
  };

  return {
    group,
    staticGroup,
    plane,
    helicopter,
    update,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
