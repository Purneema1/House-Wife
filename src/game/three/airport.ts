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
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.82 })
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

  // Runway Windsock Mast (x: 125.5, z: 20.4)
  const windsockPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.2, 8), concreteMat);
  windsockPole.position.set(125.5, 2.1, 20.4);
  group.add(windsockPole);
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
      color: 0x93c5fd,
      roughness: 0.06,
      metalness: 0.12,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    })
  );
  const darkMetalMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.78 })
  );
  const tireBlackMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.88 }));

  // 5A. Tapered Main Fuselage + Nose Radome + Cockpit Canopy + Tail Cone
  const fuselage = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 0.92, 6.2, 20),
    fuseWhiteMat
  );
  fuselage.rotation.x = Math.PI / 2;
  fuselage.position.set(0, 1.55, 0);
  fuselage.castShadow = true;
  bodyGroup.add(fuselage);

  // Belly Crimson Lower Trim + Livery Stripes
  const bellyStripe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.94, 0.94, 6.1, 18, 1, false, Math.PI * 0.65, Math.PI * 0.7),
    airlineCrimsonMat
  );
  bellyStripe.rotation.x = Math.PI / 2;
  bellyStripe.position.set(0, 1.53, 0);
  bodyGroup.add(bellyStripe);

  // Forward Cockpit Fuselage Section (hollow cockpit visibility under canopy!)
  const noseCone = new THREE.Mesh(new THREE.ConeGeometry(0.92, 2.35, 20), fuseWhiteMat);
  noseCone.rotation.x = Math.PI / 2;
  noseCone.position.set(0, 1.46, 4.22);
  noseCone.castShadow = true;
  bodyGroup.add(noseCone);

  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), airlineCrimsonMat);
  noseTip.position.set(0, 1.46, 5.26);
  bodyGroup.add(noseTip);

  // Cockpit Windshield Dome & Pilot Avionics Console
  const cockpitGlass = new THREE.Mesh(
    new THREE.SphereGeometry(0.76, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
    cockpitGlassMat
  );
  cockpitGlass.scale.set(0.95, 0.75, 1.48);
  cockpitGlass.position.set(0, 2.02, 2.75);
  cockpitGlass.renderOrder = 3;
  bodyGroup.add(cockpitGlass);

  const avionicsDash = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.22, 0.4),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.75,
      })
    )
  );
  avionicsDash.position.set(0, 1.88, 3.3);
  bodyGroup.add(avionicsDash);

  // Passenger Cabin Illuminated Windows along both flanks
  const winGlowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0xbae6fd,
      emissiveIntensity: 0.9,
    })
  );
  const winGeo = track(new THREE.BoxGeometry(0.06, 0.24, 0.28));
  for (let wi = 0; wi < 8; wi++) {
    const wz = 1.65 - wi * 0.52;
    [-0.91, 0.91].forEach((wx) => {
      const win = new THREE.Mesh(winGeo, winGlowMat);
      win.position.set(wx, 1.72, wz);
      bodyGroup.add(win);
    });
  }

  // Sculpted Tail Cone & Tall Crimson Vertical Tail Stabilizer
  const tailCone = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.26, 2.4, 18), fuseWhiteMat);
  tailCone.rotation.x = Math.PI / 2;
  tailCone.position.set(0, 1.62, -4.25);
  tailCone.castShadow = true;
  bodyGroup.add(tailCone);

  const tailFinShape = new THREE.Shape();
  tailFinShape.moveTo(0, 0);
  tailFinShape.lineTo(-1.35, 0);
  tailFinShape.lineTo(-2.15, 2.15);
  tailFinShape.lineTo(-1.15, 2.15);
  tailFinShape.closePath();
  const tailFinGeo = track(
    new THREE.ExtrudeGeometry(tailFinShape, { depth: 0.14, bevelEnabled: false })
  );
  tailFinGeo.rotateY(Math.PI / 2);
  const tailFin = new THREE.Mesh(tailFinGeo, airlineCrimsonMat);
  tailFin.position.set(-0.07, 1.9, -3.15);
  tailFin.castShadow = true;
  bodyGroup.add(tailFin);

  const tailSunDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.16, 16), airlineGoldMat);
  tailSunDisc.rotation.z = Math.PI / 2;
  tailSunDisc.position.set(0, 3.05, -4.65);
  bodyGroup.add(tailSunDisc);

  // Horizontal Tailplanes
  [-1, 1].forEach((side) => {
    const hShape = new THREE.Shape();
    hShape.moveTo(0, 0.25);
    hShape.lineTo(side * 1.95, -0.55);
    hShape.lineTo(side * 1.95, -1.05);
    hShape.lineTo(0, -0.85);
    hShape.closePath();
    const hGeo = track(new THREE.ExtrudeGeometry(hShape, { depth: 0.09, bevelEnabled: false }));
    hGeo.rotateX(Math.PI / 2);
    const hWing = new THREE.Mesh(hGeo, wingSilverMat);
    hWing.position.set(0, 1.82, -4.25);
    hWing.castShadow = true;
    bodyGroup.add(hWing);
  });

  // 5B. Swept Delta Main Wings + Blended Winglets + Nav Lights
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
    wShape.moveTo(side * 0.72, 1.35);
    wShape.lineTo(side * 5.2, -0.85);
    wShape.lineTo(side * 5.2, -1.55);
    wShape.lineTo(side * 0.72, -1.25);
    wShape.closePath();
    const wGeo = track(new THREE.ExtrudeGeometry(wShape, { depth: 0.16, bevelEnabled: false }));
    wGeo.rotateX(Math.PI / 2);
    const wing = new THREE.Mesh(wGeo, wingSilverMat);
    wing.position.set(0, 1.32, 0.15);
    wing.castShadow = true;
    wing.receiveShadow = true;
    bodyGroup.add(wing);

    // Wingtip Blended Winglet + Navigation Light
    const winglet = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.65, 0.58), airlineCrimsonMat);
    winglet.position.set(side * 5.18, 1.56, -1.05);
    winglet.rotation.z = -side * 0.25;
    winglet.rotation.x = 0.28;
    bodyGroup.add(winglet);

    const navLight = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      side === 1 ? navGreenMat : navRedMat
    );
    navLight.position.set(side * 5.24, 1.84, -1.02);
    bodyGroup.add(navLight);
  });

  // 5C. Twin Underwing Turbofan Jet Engines + Spinning Blades + Afterburner Rings
  const fanRotors: THREE.Group[] = [];
  const afterburnerMats: THREE.MeshStandardMaterial[] = [];
  [-2.35, 2.35].forEach((ex) => {
    const pod = new THREE.Group();
    pod.position.set(ex, 0.94, 0.35);

    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.45, 0.95), wingSilverMat);
    pylon.position.set(0, 0.32, -0.1);
    pod.add(pylon);

    const nacelle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.38, 1.65, 16),
      fuseWhiteMat
    );
    nacelle.rotation.x = Math.PI / 2;
    nacelle.castShadow = true;
    pod.add(nacelle);

    const intakeRing = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.045, 8, 18), wingSilverMat);
    intakeRing.position.z = 0.82;
    pod.add(intakeRing);

    const fanRotor = new THREE.Group();
    fanRotor.position.z = 0.72;
    const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 10), darkMetalMat);
    spinner.rotation.x = Math.PI / 2;
    fanRotor.add(spinner);
    for (let bi = 0; bi < 6; bi++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.36, 0.02), darkMetalMat);
      const a = (bi / 6) * Math.PI * 2;
      blade.position.set(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0);
      blade.rotation.z = a;
      fanRotor.add(blade);
    }
    pod.add(fanRotor);
    fanRotors.push(fanRotor);

    const exhaustCone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.48, 12), darkMetalMat);
    exhaustCone.rotation.x = -Math.PI / 2;
    exhaustCone.position.z = -0.95;
    pod.add(exhaustCone);

    const abMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.4,
      })
    );
    afterburnerMats.push(abMat);
    const abRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 8, 14), abMat);
    abRing.position.z = -0.84;
    pod.add(abRing);

    bodyGroup.add(pod);
  });

  // 5D. Retractable Tricycle Landing Gear
  const landingGear: THREE.Group[] = [];
  const gearPositions: [number, number, number][] = [
    [0, 0.46, 3.25], // Nose gear
    [-1.45, 0.46, -0.45], // Left main gear
    [1.45, 0.46, -0.45], // Right main gear
  ];
  gearPositions.forEach(([gx, gy, gz]) => {
    const gGrp = new THREE.Group();
    gGrp.position.set(gx, gy, gz);
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.85, 8), darkMetalMat);
    strut.position.y = 0.22;
    gGrp.add(strut);
    [-0.1, 0.1].forEach((ox) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 12), tireBlackMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(ox, -0.22, 0);
      wheel.castShadow = true;
      gGrp.add(wheel);
    });
    bodyGroup.add(gGrp);
    landingGear.push(gGrp);
  });

  // Anti-Collision Dorsal Strobe + Nose Landing Beam Cone
  const strobeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfef08a,
      emissiveIntensity: 1.4,
    })
  );
  const strobeBulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), strobeMat);
  strobeBulb.position.set(0, 2.52, -0.6);
  bodyGroup.add(strobeBulb);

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

  // 6A. Landing Skids + 4 Angled Support Struts
  [-0.78, 0.78].forEach((sx) => {
    const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 2.55, 8), darkMetalMat);
    skid.rotation.x = Math.PI / 2;
    skid.position.set(sx, 0.06, 0.08);
    skid.castShadow = true;
    heliBody.add(skid);

    const skidTip = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 0.42, 8), darkMetalMat);
    skidTip.position.set(sx, 0.17, 1.48);
    skidTip.rotation.x = 0.88;
    heliBody.add(skidTip);

    [-0.55, 0.65].forEach((sz) => {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.62, 8), darkMetalMat);
      strut.position.set(sx * 0.78, 0.34, sz);
      strut.rotation.z = sx > 0 ? 0.42 : -0.42;
      heliBody.add(strut);
    });
  });

  // 6B. Main Sculpted Cabin Tub, Lower Belly, Gold Stripe & Turbine Engine Cowling
  const heliTub = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.62, 2.25), airlineCrimsonMat);
  heliTub.position.set(0, 0.82, 0.2);
  heliTub.castShadow = true;
  heliBody.add(heliTub);

  const heliNoseCone = new THREE.Mesh(
    new THREE.SphereGeometry(0.72, 16, 12),
    airlineCrimsonMat
  );
  heliNoseCone.scale.set(0.96, 0.62, 1.25);
  heliNoseCone.position.set(0, 0.82, 1.28);
  heliNoseCone.castShadow = true;
  heliBody.add(heliNoseCone);

  const heliGoldStripe = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.14, 2.18), airlineGoldMat);
  heliGoldStripe.position.set(0, 0.78, 0.22);
  heliBody.add(heliGoldStripe);

  // Rear Cargo/Passenger Fuselage Bulkhead + Side Doors
  const heliRearCabin = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.12, 1.05), fuseWhiteMat);
  heliRearCabin.position.set(0, 1.22, -0.35);
  heliRearCabin.castShadow = true;
  heliBody.add(heliRearCabin);

  // Engine Turbine Cowling Pod + Twin Exhausts
  const cowling = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.56, 1.75, 14),
    airlineCrimsonMat
  );
  cowling.rotation.x = Math.PI / 2;
  cowling.position.set(0, 1.72, -0.15);
  cowling.castShadow = true;
  heliBody.add(cowling);

  [-0.22, 0.22].forEach((ex) => {
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.45, 10), darkMetalMat);
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.set(ex, 1.72, -1.08);
    heliBody.add(exhaust);
  });

  // 6C. Panoramic Bubble Canopy + Interior Pilot Seat + Avionics Glow
  const heliSeat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.55, 0.42), darkMetalMat);
  heliSeat.position.set(0, 0.92, 0.42);
  heliBody.add(heliSeat);
  const heliConsole = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.34, 0.26),
    track(new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x38bdf8, emissiveIntensity: 0.75 }))
  );
  heliConsole.position.set(0, 0.98, 1.12);
  heliBody.add(heliConsole);

  const heliCanopy = new THREE.Mesh(
    new THREE.SphereGeometry(0.76, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    cockpitGlassMat
  );
  heliCanopy.scale.set(0.92, 0.96, 1.48);
  heliCanopy.position.set(0, 1.06, 0.85);
  heliCanopy.renderOrder = 3;
  heliBody.add(heliCanopy);

  // 6D. Tapered Tail Boom, Stabilizers, Vertical Fin & Tail Stinger
  const tailBoom = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.28, 2.75, 12),
    fuseWhiteMat
  );
  tailBoom.rotation.x = Math.PI / 2;
  tailBoom.position.set(0, 1.38, -2.18);
  tailBoom.castShadow = true;
  heliBody.add(tailBoom);

  const hStab = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.06, 0.36), airlineCrimsonMat);
  hStab.position.set(0, 1.38, -2.75);
  heliBody.add(hStab);

  const vFin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.96, 0.52), airlineCrimsonMat);
  vFin.position.set(0, 1.72, -3.48);
  vFin.rotation.x = -0.32;
  heliBody.add(vFin);

  const heliBeaconMat = track(
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.5 })
  );
  const heliBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), heliBeaconMat);
  heliBeacon.position.set(0, 2.22, -3.55);
  heliBody.add(heliBeacon);

  // 6E. Articulated 4-Blade Main Rotor + 2-Blade Tail Rotor
  const rotorMast = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 0.44, 10), darkMetalMat);
  rotorMast.position.set(0, 2.08, -0.05);
  heliBody.add(rotorMast);

  const mainRotorPivot = new THREE.Group();
  mainRotorPivot.position.set(0, 2.3, -0.05);
  const rotorHub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 12), darkMetalMat);
  mainRotorPivot.add(rotorHub);
  for (let b = 0; b < 4; b++) {
    const bladeGrp = new THREE.Group();
    bladeGrp.rotation.y = (b / 4) * Math.PI * 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.028, 2.88), darkMetalMat);
    blade.position.z = 1.52;
    blade.castShadow = true;
    bladeGrp.add(blade);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.162, 0.03, 0.28), yellowPaintMat);
    tip.position.z = 2.86;
    bladeGrp.add(tip);
    mainRotorPivot.add(bladeGrp);
  }
  heliBody.add(mainRotorPivot);

  const tailRotorPivot = new THREE.Group();
  tailRotorPivot.position.set(0.14, 1.78, -3.55);
  for (let b = 0; b < 2; b++) {
    const tBlade = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.78, 0.09), yellowPaintMat);
    tBlade.rotation.x = (b / 2) * Math.PI;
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
