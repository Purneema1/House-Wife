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

export function createAirportComplex(
  obstacles: ObstacleBox[],
  isSoftwareGl: boolean
): AirportRig {
  const group = new THREE.Group();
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
      emissiveIntensity: 0.42,
      roughness: 0.55,
    })
  );

  // =========================================================================
  // 1. APRON, TAXIWAY & ILLUMINATED RUNWAY 02 / 20 (x: 118..236, z: 16.6..38.0)
  // =========================================================================
  const apron = new THREE.Mesh(new THREE.BoxGeometry(36, 0.04, 21.8), tarmacMat);
  apron.position.set(136, 0.02, 27.5);
  apron.receiveShadow = true;
  group.add(apron);

  // Road connector drop-off curb linking roadEast (z=13.8) directly to Terminal Entrance
  const terminalCurb = new THREE.Mesh(new THREE.BoxGeometry(24, 0.05, 4.4), concreteMat);
  terminalCurb.position.set(136, 0.025, 9.2);
  terminalCurb.receiveShadow = true;
  group.add(terminalCurb);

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
  group.add(runway);

  // Yellow Lead-in Taxiway Line at Jet Parking Bay
  const taxiLine = new THREE.Mesh(new THREE.BoxGeometry(14, 0.015, 0.22), yellowPaintMat);
  taxiLine.position.set(136, 0.044, 29.0);
  group.add(taxiLine);

  // Runway Edge & Threshold LED Lights
  const edgeLedMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfacc15,
      emissiveIntensity: 0.65,
    })
  );
  const greenThreshMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x4ade80,
      emissive: 0x22c55e,
      emissiveIntensity: 0.9,
    })
  );
  const ledGeo = track(new THREE.CylinderGeometry(0.11, 0.14, 0.22, 8));
  const runwayStep = isSoftwareGl ? 14 : 10;
  for (let rx = 124; rx <= 232; rx += runwayStep) {
    [23.1, 34.9].forEach((rz) => {
      const lamp = new THREE.Mesh(ledGeo, edgeLedMat);
      lamp.position.set(rx, 0.14, rz);
      group.add(lamp);
    });
  }
  [24.5, 26.8, 29.0, 31.2, 33.5].forEach((tz) => {
    const westTh = new THREE.Mesh(ledGeo, greenThreshMat);
    westTh.position.set(122.2, 0.14, tz);
    group.add(westTh);
    const eastTh = new THREE.Mesh(ledGeo, redAccentMat);
    eastTh.position.set(233.8, 0.14, tz);
    group.add(eastTh);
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

  const flightBoard = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 1.15, 0.15),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.75,
      })
    )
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
      emissiveIntensity: 0.45,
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

  group.add(term);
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
  const cabCore = new THREE.Mesh(
    new THREE.CylinderGeometry(1.3, 1.3, 1.3, 8),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        emissive: 0x10b981,
        emissiveIntensity: 0.75,
      })
    )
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
      emissiveIntensity: 2.0,
    })
  );
  const atcBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), beaconMat);
  atcBeacon.position.set(0, 14.0, 0);
  atc.add(atcBeacon);

  group.add(atc);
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
  group.add(hangar);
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
  group.add(fuelTruck);
  obstacles.push({ minX: 145.3, maxX: 149.1, minZ: 34.4, maxZ: 36.6 });

  // Runway Windsock Mast (x: 125.5, z: 20.4)
  const windsockPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.2, 8), concreteMat);
  windsockPole.position.set(125.5, 2.1, 20.4);
  group.add(windsockPole);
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
  group.add(windsockPivot);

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
    })
  );
  const airlineCrimsonMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xdc2626,
      roughness: 0.18,
      metalness: 0.45,
      clearcoat: 0.9,
    })
  );
  const airlineGoldMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.8 })
  );
  const wingSilverMat = track(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.32, metalness: 0.68 })
  );
  const cockpitGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x071526,
      emissive: 0x082f49,
      emissiveIntensity: 0.24,
      roughness: 0.05,
      metalness: 0.82,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 1.0,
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

  // 5A. Sculpted LatheGeometry Main Fuselage (seamless radome nose -> cabin -> aft taper -> APU tail)
  const fuseProfile = [
    new THREE.Vector2(0.01, 5.42),
    new THREE.Vector2(0.24, 5.28),
    new THREE.Vector2(0.48, 4.98),
    new THREE.Vector2(0.72, 4.52),
    new THREE.Vector2(0.89, 3.92),
    new THREE.Vector2(0.95, 3.25),
    new THREE.Vector2(0.96, 2.4),
    new THREE.Vector2(0.96, -2.5),
    new THREE.Vector2(0.86, -3.25),
    new THREE.Vector2(0.66, -4.05),
    new THREE.Vector2(0.42, -4.82),
    new THREE.Vector2(0.2, -5.36),
    new THREE.Vector2(0.14, -5.45),
  ];
  const fuselageGeo = track(new THREE.LatheGeometry(fuseProfile, 28));
  fuselageGeo.rotateX(Math.PI / 2);
  const fuselage = new THREE.Mesh(fuselageGeo, fuseWhiteMat);
  fuselage.scale.set(0.97, 1.03, 1.0);
  fuselage.position.set(0, 1.56, 0);
  fuselage.castShadow = true;
  fuselage.receiveShadow = true;
  bodyGroup.add(fuselage);

  // Crimson Nose Radome Tip + Aerodynamic Belly Wing-Root Fairing Canoe
  const noseRadomeGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.01, 5.43),
        new THREE.Vector2(0.24, 5.29),
        new THREE.Vector2(0.39, 5.08),
      ],
      22
    )
  );
  noseRadomeGeo.rotateX(Math.PI / 2);
  const noseRadome = new THREE.Mesh(noseRadomeGeo, airlineCrimsonMat);
  noseRadome.scale.set(0.98, 1.03, 1.0);
  noseRadome.position.set(0, 1.56, 0);
  bodyGroup.add(noseRadome);

  const bellyCanoeShape = new THREE.Shape();
  bellyCanoeShape.moveTo(0, 2.35);
  bellyCanoeShape.quadraticCurveTo(0.72, 1.4, 0.78, 0.0);
  bellyCanoeShape.quadraticCurveTo(0.72, -1.65, 0, -2.35);
  bellyCanoeShape.quadraticCurveTo(-0.72, -1.65, -0.78, 0.0);
  bellyCanoeShape.quadraticCurveTo(-0.72, 1.4, 0, 2.35);
  const bellyCanoeGeo = track(
    new THREE.ExtrudeGeometry(bellyCanoeShape, {
      depth: 0.28,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.14,
      bevelSegments: 3,
    })
  );
  bellyCanoeGeo.rotateX(Math.PI / 2);
  const bellyCanoe = new THREE.Mesh(bellyCanoeGeo, airlineCrimsonMat);
  bellyCanoe.position.set(0, 0.94, 0.05);
  bellyCanoe.castShadow = true;
  bodyGroup.add(bellyCanoe);

  // Wrap-Around Opaque Dark-Tinted Cockpit Canopy + Exterior Contoured Windscreen Frames & Wipers
  const cockpitGlass = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.76, 26, 18, 0, Math.PI * 2, 0, Math.PI * 0.56)),
    cockpitGlassMat
  );
  cockpitGlass.scale.set(0.94, 0.72, 1.44);
  cockpitGlass.position.set(0, 2.02, 2.86);
  cockpitGlass.castShadow = true;
  cockpitGlass.receiveShadow = true;
  bodyGroup.add(cockpitGlass);

  // Solid lower cockpit base collar sealing canopy rim flush into fuselage nose
  const cockpitSeal = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.74, 0.78, 0.16, 24)),
    darkMetalMat
  );
  cockpitSeal.scale.set(0.95, 1.0, 1.45);
  cockpitSeal.position.set(0, 1.98, 2.86);
  bodyGroup.add(cockpitSeal);

  // Exterior contoured windscreen mullions (hug outer glass surface cleanly)
  const makePlaneCanopyMullion = (azimuths: number[], polarStart: number, polarEnd: number) => {
    const pts: THREE.Vector3[] = [];
    const steps = 10;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const phi = THREE.MathUtils.lerp(polarStart, polarEnd, t);
      const az = THREE.MathUtils.lerp(azimuths[0], azimuths[1], t);
      const r = 0.772;
      const lx = r * Math.sin(phi) * Math.sin(az) * 0.94;
      const ly = 2.02 + r * Math.cos(phi) * 0.72;
      const lz = 2.86 + r * Math.sin(phi) * Math.cos(az) * 1.44;
      pts.push(new THREE.Vector3(lx, ly, lz));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.Mesh(track(new THREE.TubeGeometry(curve, 12, 0.022, 8, false)), darkMetalMat);
  };
  bodyGroup.add(makePlaneCanopyMullion([0, 0], 0.28, 1.46)); // Center divider post
  bodyGroup.add(makePlaneCanopyMullion([-0.54, -0.68], 0.34, 1.46)); // Port mullion
  bodyGroup.add(makePlaneCanopyMullion([0.54, 0.68], 0.34, 1.46)); // Starboard mullion
  bodyGroup.add(makePlaneCanopyMullion([-1.18, -1.24], 0.42, 1.46)); // Port side frame
  bodyGroup.add(makePlaneCanopyMullion([1.18, 1.24], 0.42, 1.46)); // Starboard side frame

  // Horizontal upper brow & lower windscreen sill arch hugging exterior glass
  [0.52, 1.38].forEach((browPhi) => {
    const pts: THREE.Vector3[] = [];
    for (let s = 0; s <= 14; s++) {
      const az = THREE.MathUtils.lerp(-1.26, 1.26, s / 14);
      const r = 0.772;
      pts.push(
        new THREE.Vector3(
          r * Math.sin(browPhi) * Math.sin(az) * 0.94,
          2.02 + r * Math.cos(browPhi) * 0.72,
          2.86 + r * Math.sin(browPhi) * Math.cos(az) * 1.44
        )
      );
    }
    const browMesh = new THREE.Mesh(
      track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.021, 8, false)),
      darkMetalMat
    );
    bodyGroup.add(browMesh);
  });

  // Exterior jet windscreen wipers resting on front panes
  [-0.2, 0.2].forEach((wx) => {
    const wiper = new THREE.Mesh(track(new THREE.BoxGeometry(0.022, 0.24, 0.022)), darkMetalMat);
    wiper.position.set(wx, 2.2, 3.84);
    wiper.rotation.set(0.86, 0, wx > 0 ? 0.28 : -0.28);
    bodyGroup.add(wiper);
  });

  // Nose Pitot Probes, Satcom Radome Humped Fairing & Dorsal VHF Blade Antenna
  [-0.38, 0.38].forEach((px) => {
    const pitot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.016, 0.28, 6)), wingSilverMat);
    pitot.rotation.x = Math.PI / 2;
    pitot.position.set(px, 1.48, 4.65);
    bodyGroup.add(pitot);
  });
  const satcomDome = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 12, 10)), fuseWhiteMat);
  satcomDome.scale.set(0.85, 0.42, 2.4);
  satcomDome.position.set(0, 2.52, -0.8);
  bodyGroup.add(satcomDome);

  const dorsalAntenna = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.34, 0.24)), fuseWhiteMat);
  dorsalAntenna.position.set(0, 2.64, 1.15);
  dorsalAntenna.rotation.x = -0.32;
  bodyGroup.add(dorsalAntenna);

  // Airline Crimson + Gold Curved Fuselage Cheatline Stripes
  [-0.94, 0.94].forEach((fx) => {
    const goldCheat = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 0.07, 5.6)), airlineGoldMat);
    goldCheat.position.set(fx, 1.5, -0.1);
    bodyGroup.add(goldCheat);
    const redCheat = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 0.095, 5.7)), airlineCrimsonMat);
    redCheat.position.set(fx, 1.4, -0.1);
    bodyGroup.add(redCheat);
  });

  // Passenger Cabin Dark-Tinted Illuminated Windows with Recessed Bezels + Forward & Aft Boarding Doors
  const winGlowMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x0b2239,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.42,
      roughness: 0.08,
      metalness: 0.72,
      clearcoat: 1.0,
    })
  );
  const winBezelGeo = track(new THREE.BoxGeometry(0.045, 0.28, 0.26));
  const winGeo = track(new THREE.BoxGeometry(0.06, 0.2, 0.19));
  for (let wi = 0; wi < 9; wi++) {
    const wz = 1.82 - wi * 0.48;
    [-0.92, 0.92].forEach((wx) => {
      const bezel = new THREE.Mesh(winBezelGeo, darkMetalMat);
      bezel.position.set(wx * 0.99, 1.72, wz);
      bodyGroup.add(bezel);
      const win = new THREE.Mesh(winGeo, winGlowMat);
      win.position.set(wx, 1.72, wz);
      bodyGroup.add(win);
    });
  }
  [2.38, -2.52].forEach((dz) => {
    [-0.925, 0.925].forEach((dx) => {
      const doorOutline = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 1.04, 0.62)), wingSilverMat);
      doorOutline.position.set(dx, 1.54, dz);
      bodyGroup.add(doorOutline);
      const doorPort = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.22, 0.16)), winGlowMat);
      doorPort.position.set(dx * 1.005, 1.78, dz);
      bodyGroup.add(doorPort);
      const doorHandle = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.05, 0.14)), darkMetalMat);
      doorHandle.position.set(dx * 1.01, 1.52, dz + 0.16);
      bodyGroup.add(doorHandle);
    });
  });

  // Tail APU Exhaust Nozzle + Sculpted Beveled Vertical Tail Stabilizer + Gold Sun Crest
  const apuExhaust = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.16, 0.34, 14)), darkMetalMat);
  apuExhaust.rotation.x = Math.PI / 2;
  apuExhaust.position.set(0, 1.56, -5.56);
  bodyGroup.add(apuExhaust);

  const tailFinShape = new THREE.Shape();
  tailFinShape.moveTo(0, 0);
  tailFinShape.lineTo(-1.42, 0);
  tailFinShape.lineTo(-2.22, 2.2);
  tailFinShape.lineTo(-1.18, 2.2);
  tailFinShape.lineTo(-0.32, 0.35);
  tailFinShape.closePath();
  const tailFinGeo = track(
    new THREE.ExtrudeGeometry(tailFinShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.035,
      bevelSegments: 3,
    })
  );
  tailFinGeo.rotateY(Math.PI / 2);
  const tailFin = new THREE.Mesh(tailFinGeo, airlineCrimsonMat);
  tailFin.position.set(-0.05, 1.92, -3.12);
  tailFin.castShadow = true;
  bodyGroup.add(tailFin);

  const tailSunDisc = new THREE.Mesh(track(new THREE.CylinderGeometry(0.36, 0.36, 0.18, 18)), airlineGoldMat);
  tailSunDisc.rotation.z = Math.PI / 2;
  tailSunDisc.position.set(0, 3.08, -4.68);
  bodyGroup.add(tailSunDisc);

  // Beveled Airfoil Horizontal Tailplanes
  [-1, 1].forEach((side) => {
    const hShape = new THREE.Shape();
    hShape.moveTo(0, 0.28);
    hShape.lineTo(side * 2.05, -0.58);
    hShape.lineTo(side * 2.05, -1.08);
    hShape.lineTo(0, -0.86);
    hShape.closePath();
    const hGeo = track(
      new THREE.ExtrudeGeometry(hShape, {
        depth: 0.06,
        bevelEnabled: true,
        bevelThickness: 0.025,
        bevelSize: 0.025,
        bevelSegments: 2,
      })
    );
    hGeo.rotateX(Math.PI / 2);
    const hWing = new THREE.Mesh(hGeo, wingSilverMat);
    hWing.position.set(0, 1.78, -4.28);
    hWing.castShadow = true;
    bodyGroup.add(hWing);
  });

  // 5B. Swept Beveled Airfoil Main Wings + Silver Leading-Edge Slats + Flap Fairings + Blended Winglets
  const navGreenMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x22c55e,
      emissiveIntensity: 1.6,
    })
  );
  const navRedMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 1.6,
    })
  );
  [-1, 1].forEach((side) => {
    const wShape = new THREE.Shape();
    wShape.moveTo(side * 0.72, 1.38);
    wShape.lineTo(side * 5.35, -0.92);
    wShape.lineTo(side * 5.35, -1.58);
    wShape.lineTo(side * 0.72, -1.28);
    wShape.closePath();
    const wGeo = track(
      new THREE.ExtrudeGeometry(wShape, {
        depth: 0.12,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.04,
        bevelSegments: 3,
      })
    );
    wGeo.rotateX(Math.PI / 2);
    const wing = new THREE.Mesh(wGeo, wingSilverMat);
    wing.position.set(0, 1.3, 0.15);
    wing.castShadow = true;
    wing.receiveShadow = true;
    bodyGroup.add(wing);

    // Chrome anti-ice wing leading edge strip
    const leadEdge = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.048, 4.95, 8)), fuseWhiteMat);
    leadEdge.rotation.z = side * Math.PI / 2;
    leadEdge.rotation.y = side * -0.46;
    leadEdge.position.set(side * 3.0, 1.24, 0.36);
    bodyGroup.add(leadEdge);

    // Underwing aerodynamic flap-track fairings ("canoes")
    [1.65, 3.05, 4.25].forEach((fx) => {
      const fairing = new THREE.Mesh(track(new THREE.ConeGeometry(0.11, 0.88, 10)), fuseWhiteMat);
      fairing.rotation.x = -Math.PI / 2;
      fairing.position.set(side * fx, 1.13, -0.68 - (fx - 1.65) * 0.18);
      bodyGroup.add(fairing);
    });

    // Sculpted Blended Swept Winglet + Navigation Strobe
    const wletShape = new THREE.Shape();
    wletShape.moveTo(0, 0);
    wletShape.lineTo(-0.52, 0);
    wletShape.lineTo(-0.78, 0.74);
    wletShape.lineTo(-0.4, 0.74);
    wletShape.closePath();
    const wletGeo = track(
      new THREE.ExtrudeGeometry(wletShape, {
        depth: 0.06,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 2,
      })
    );
    wletGeo.rotateY(Math.PI / 2);
    const winglet = new THREE.Mesh(wletGeo, airlineCrimsonMat);
    winglet.position.set(side * 5.26, 1.24, -0.78);
    winglet.rotation.z = -side * 0.24;
    bodyGroup.add(winglet);

    const navLight = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.1, 8, 8)),
      side === 1 ? navGreenMat : navRedMat
    );
    navLight.position.set(side * 5.44, 1.92, -1.46);
    bodyGroup.add(navLight);
  });

  // 5C. Twin Sculpted High-Bypass Turbofan Jet Engines (LatheGeometry Barrel Cowls) + Spinning Blades + Afterburners
  const fanRotors: THREE.Group[] = [];
  const afterburnerMats: THREE.MeshStandardMaterial[] = [];
  const nacelleProfile = [
    new THREE.Vector2(0.41, 0.84),
    new THREE.Vector2(0.45, 0.62),
    new THREE.Vector2(0.46, 0.0),
    new THREE.Vector2(0.42, -0.58),
    new THREE.Vector2(0.35, -0.84),
  ];
  const nacelleLatheGeo = track(new THREE.LatheGeometry(nacelleProfile, 22));
  nacelleLatheGeo.rotateX(Math.PI / 2);

  [-2.35, 2.35].forEach((ex) => {
    const pod = new THREE.Group();
    pod.position.set(ex, 0.92, 0.38);

    const pylonShape = new THREE.Shape();
    pylonShape.moveTo(0, 0.15);
    pylonShape.lineTo(0.85, 0.42);
    pylonShape.lineTo(-0.35, 0.42);
    pylonShape.lineTo(-0.65, 0.05);
    pylonShape.closePath();
    const pylonGeo = track(
      new THREE.ExtrudeGeometry(pylonShape, {
        depth: 0.12,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 2,
      })
    );
    pylonGeo.rotateY(Math.PI / 2);
    const pylon = new THREE.Mesh(pylonGeo, wingSilverMat);
    pylon.position.set(-0.06, 0.12, -0.1);
    pod.add(pylon);

    const nacelle = new THREE.Mesh(nacelleLatheGeo, fuseWhiteMat);
    nacelle.castShadow = true;
    pod.add(nacelle);

    const nacelleStripe = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.456, 0.448, 0.24, 20)),
      airlineCrimsonMat
    );
    nacelleStripe.rotation.x = Math.PI / 2;
    nacelleStripe.position.z = 0.44;
    pod.add(nacelleStripe);

    const intakeRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.41, 0.045, 10, 22)), wingSilverMat);
    intakeRing.position.z = 0.84;
    pod.add(intakeRing);

    const innerDuct = new THREE.Mesh(track(new THREE.CylinderGeometry(0.37, 0.37, 0.24, 18)), tireBlackMat);
    innerDuct.rotation.x = Math.PI / 2;
    innerDuct.position.z = 0.7;
    pod.add(innerDuct);

    const fanRotor = new THREE.Group();
    fanRotor.position.z = 0.74;
    const spinner = new THREE.Mesh(track(new THREE.ConeGeometry(0.11, 0.22, 12)), darkMetalMat);
    spinner.rotation.x = Math.PI / 2;
    fanRotor.add(spinner);
    const spiralTip = new THREE.Mesh(track(new THREE.ConeGeometry(0.045, 0.08, 8)), fuseWhiteMat);
    spiralTip.rotation.x = Math.PI / 2;
    spiralTip.position.z = 0.1;
    fanRotor.add(spiralTip);
    for (let bi = 0; bi < 10; bi++) {
      const blade = new THREE.Mesh(track(new THREE.BoxGeometry(0.075, 0.35, 0.018)), wingSilverMat);
      const a = (bi / 10) * Math.PI * 2;
      blade.position.set(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0);
      blade.rotation.z = a;
      fanRotor.add(blade);
    }
    pod.add(fanRotor);
    fanRotors.push(fanRotor);

    const exhaustCone = new THREE.Mesh(track(new THREE.ConeGeometry(0.24, 0.5, 14)), darkMetalMat);
    exhaustCone.rotation.x = -Math.PI / 2;
    exhaustCone.position.z = -0.96;
    pod.add(exhaustCone);

    const abMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.4,
      })
    );
    afterburnerMats.push(abMat);
    const abRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.24, 0.052, 8, 16)), abMat);
    abRing.position.z = -0.84;
    pod.add(abRing);

    bodyGroup.add(pod);
  });

  // 5D. Retractable Tricycle Landing Gear with Dual-Axle Bogies, Chrome Oleo Struts, Taxi Lights & Gear Doors
  const landingGear: THREE.Group[] = [];
  const gearPositions: [number, number, number][] = [
    [0, 0.46, 3.32], // Nose gear
    [-1.45, 0.46, -0.45], // Left main gear
    [1.45, 0.46, -0.45], // Right main gear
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
    const tireR = idx === 0 ? 0.19 : 0.24;
    const bogieZOffsets = idx === 0 ? [0] : [-0.14, 0.14];
    bogieZOffsets.forEach((bz) => {
      [-0.12, 0.12].forEach((ox) => {
        const wheel = new THREE.Mesh(track(new THREE.CylinderGeometry(tireR, tireR, 0.13, 14)), tireBlackMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(ox, -0.22, bz);
        wheel.castShadow = true;
        gGrp.add(wheel);
        const hub = new THREE.Mesh(track(new THREE.CylinderGeometry(tireR * 0.48, tireR * 0.48, 0.14, 12)), wingSilverMat);
        hub.rotation.z = Math.PI / 2;
        hub.position.set(ox, -0.22, bz);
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
      emissiveIntensity: 1.4,
    })
  );
  const strobeBulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 8, 8)), strobeMat);
  strobeBulb.position.set(0, 2.52, -0.6);
  bodyGroup.add(strobeBulb);
  const bellyBeacon = new THREE.Mesh(track(new THREE.SphereGeometry(0.09, 8, 8)), navRedMat);
  bellyBeacon.position.set(0, 0.62, 0.4);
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
  landingBeamMesh.position.set(0, 0.65, 7.6);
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
  group.add(helipadBase);
  const helipadCircle = new THREE.Mesh(new THREE.CircleGeometry(3.25, 24), helipadMat);
  helipadCircle.rotation.x = -Math.PI / 2;
  helipadCircle.position.set(heliHomeX, 0.084, heliHomeZ);
  helipadCircle.receiveShadow = true;
  group.add(helipadCircle);

  for (let p = 0; p < 8; p++) {
    const a = (p / 8) * Math.PI * 2;
    const hpLed = new THREE.Mesh(ledGeo, greenThreshMat);
    hpLed.position.set(heliHomeX + Math.cos(a) * 3.35, 0.14, heliHomeZ + Math.sin(a) * 3.35);
    group.add(hpLed);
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

  // 6B. Sculpted Organic Teardrop Rescue Fuselage (LatheGeometry + Beveled Side Sponsons)
  const heliHullProfile = [
    new THREE.Vector2(0.01, 2.08),
    new THREE.Vector2(0.32, 1.94),
    new THREE.Vector2(0.58, 1.66),
    new THREE.Vector2(0.75, 1.24),
    new THREE.Vector2(0.8, 0.68),
    new THREE.Vector2(0.78, -0.22),
    new THREE.Vector2(0.64, -0.78),
    new THREE.Vector2(0.42, -1.18),
    new THREE.Vector2(0.24, -1.45),
  ];
  const heliHullGeo = track(new THREE.LatheGeometry(heliHullProfile, 26));
  heliHullGeo.rotateX(Math.PI / 2);
  const heliHull = new THREE.Mesh(heliHullGeo, airlineCrimsonMat);
  heliHull.scale.set(0.94, 0.84, 1.0);
  heliHull.position.set(0, 1.06, 0.08);
  heliHull.castShadow = true;
  heliHull.receiveShadow = true;
  heliBody.add(heliHull);

  // Upper White Rescue Cabin Shell + Side Aerodynamic Fairings
  const heliCabinProfile = [
    new THREE.Vector2(0.01, 1.26),
    new THREE.Vector2(0.48, 1.12),
    new THREE.Vector2(0.74, 0.64),
    new THREE.Vector2(0.75, -0.45),
    new THREE.Vector2(0.56, -0.94),
    new THREE.Vector2(0.3, -1.26),
  ];
  const heliCabinGeo = track(new THREE.LatheGeometry(heliCabinProfile, 24));
  heliCabinGeo.rotateX(Math.PI / 2);
  const heliUpperCabin = new THREE.Mesh(heliCabinGeo, fuseWhiteMat);
  heliUpperCabin.scale.set(0.92, 0.88, 1.0);
  heliUpperCabin.position.set(0, 1.24, 0.02);
  heliUpperCabin.castShadow = true;
  heliBody.add(heliUpperCabin);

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

  // 6C. Opaque Tinted Panoramic Bubble Canopy + Exterior Contoured Mullions, Chin Arch & Wipers
  const heliCanopy = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.75, 26, 18, 0, Math.PI * 2, 0, Math.PI * 0.58)),
    cockpitGlassMat
  );
  heliCanopy.scale.set(0.92, 0.94, 1.46);
  heliCanopy.position.set(0, 1.06, 0.86);
  heliCanopy.castShadow = true;
  heliCanopy.receiveShadow = true;
  heliBody.add(heliCanopy);

  // Solid base collar under helicopter canopy so zero gaps appear underneath
  const heliCanopyCollar = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.73, 0.77, 0.16, 22)),
    darkMetalMat
  );
  heliCanopyCollar.scale.set(0.92, 1.0, 1.46);
  heliCanopyCollar.position.set(0, 1.02, 0.86);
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
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.5 })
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
    // Rotate ATC Radar Dish & Blink Obstruction Beacon
    radarPivot.rotation.y += delta * 1.45;
    beaconMat.emissiveIntensity = Math.sin(elapsed * 4.5) > 0 ? 2.6 : 0.25;

    // Gentle breeze flutter on Windsock
    windsockPivot.rotation.y = 0.25 + Math.sin(elapsed * 2.1) * 0.22;
    windsockPivot.rotation.z = Math.sin(elapsed * 5.2) * 0.08;

    // Runway LED brightness
    edgeLedMat.emissiveIntensity = isNightOrDusk ? 2.4 : 0.55;
    greenThreshMat.emissiveIntensity = isNightOrDusk ? 2.4 : 0.7;

    // Subtle night/day cabin window warmth while remaining dark-tinted opaque glass
    winGlowMat.emissiveIntensity = isNightOrDusk ? 1.15 : 0.28;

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
      : 0.2;
    for (let i = 0; i < afterburnerMats.length; i++) {
      afterburnerMats[i].emissiveIntensity = abIntensity;
      afterburnerMats[i].emissive.setHex(planeBoost ? 0xf97316 : 0x0ea5e9);
    }

    strobeMat.emissiveIntensity = (elapsed * 1.6) % 1 < 0.14 ? 3.2 : 0.35;
    landingBeamMesh.visible = (planeDriven || isNightOrDusk) && plane.y < 14;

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
    heliBeaconMat.emissiveIntensity = (elapsed * 2.2) % 1 < 0.2 ? 3.2 : 0.35;
    heliSearchCone.visible = (heliDriven || isNightOrDusk) && helicopter.y < 18;
  };

  return {
    group,
    plane,
    helicopter,
    update,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
