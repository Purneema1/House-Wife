import * as THREE from 'three';
import { createSculptedHand } from './characters';
import { ObstacleBox } from './house';
import { getNepalSurfaceFloorY } from './nepalWorld';
import { CarRig, createCarModel } from './pets';

export interface PoliceOfficerRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  role: 'guard' | 'patrol' | 'driver';
  homeX: number;
  homeZ: number;
  patrolMinX: number;
  patrolMaxX: number;
  patrolDir: 1 | -1;
  walkPhase: number;
}

export interface PoliceStationRig {
  group: THREE.Group;
  flagMesh: THREE.Mesh;
  beaconRedMat: THREE.MeshStandardMaterial;
  beaconBlueMat: THREE.MeshStandardMaterial;
  beaconRedHalo: THREE.Mesh;
  beaconBlueHalo: THREE.Mesh;
  mastLightMat: THREE.MeshStandardMaterial;
  windowGlowMat: THREE.MeshStandardMaterial;
  lobbyLampMat: THREE.MeshStandardMaterial;
  floodlightMat: THREE.MeshStandardMaterial;
  signMat: THREE.MeshStandardMaterial;
  officers: PoliceOfficerRig[];
  dispose: () => void;
}

export interface DetailedPoliceCarRig {
  group: THREE.Group;
  carRig: CarRig;
  redBeaconMat: THREE.MeshStandardMaterial;
  blueBeaconMat: THREE.MeshStandardMaterial;
  grilleRedMat: THREE.MeshStandardMaterial;
  grilleBlueMat: THREE.MeshStandardMaterial;
  redHalo: THREE.Mesh;
  blueHalo: THREE.Mesh;
  driverHead: THREE.Group;
  dispose: () => void;
}

function createPoliceSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const bgGrad = ctx.createLinearGradient(0, 0, 0, 128);
    bgGrad.addColorStop(0, '#0f172a');
    bgGrad.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 512, 128);

    // Top red & bottom blue-gold accent bars
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 0, 512, 12);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 12, 512, 4);
    ctx.fillRect(0, 114, 512, 4);
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(0, 118, 512, 10);

    // Left shield badge emblem
    ctx.save();
    ctx.translate(58, 64);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(28, -22);
    ctx.lineTo(22, 16);
    ctx.lineTo(0, 34);
    ctx.lineTo(-22, 16);
    ctx.lineTo(-28, -22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(21, -16);
    ctx.lineTo(16, 12);
    ctx.lineTo(0, 26);
    ctx.lineTo(-16, 12);
    ctx.lineTo(-21, -16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NP', 0, 1);
    ctx.restore();

    // Right DIAL 100 badge
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(422, 32, 74, 62);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    ctx.strokeRect(422, 32, 74, 62);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DIAL', 459, 49);
    ctx.font = 'bold 26px sans-serif';
    ctx.fillStyle = '#fef08a';
    ctx.fillText('100', 459, 76);

    // Main title
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NEPAL POLICE', 256, 50);

    ctx.fillStyle = '#bae6fd';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('POLICE OFFICE · प्रहरी चौकी', 256, 88);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCruiserDoorDecalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 512, 128);

    // Blue & Red reflective interceptor stripes
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 0, 512, 20);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 20, 512, 8);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 102, 512, 6);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 108, 512, 20);

    // Shield crest
    ctx.save();
    ctx.translate(64, 65);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(22, -16);
    ctx.lineTo(17, 13);
    ctx.lineTo(0, 26);
    ctx.lineTo(-17, 13);
    ctx.lineTo(-22, -16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(16, -12);
    ctx.lineTo(12, 10);
    ctx.lineTo(0, 20);
    ctx.lineTo(-12, 10);
    ctx.lineTo(-16, -12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('100', 0, 1);
    ctx.restore();

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NEPAL POLICE', 274, 58);

    ctx.fillStyle = '#1d4ed8';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('PATROL INTERCEPTOR · 100', 274, 89);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHoodPoliceDecalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 256, 128);

    // Twin subtle white interceptor stripes + gold shield + POLICE text
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(20, 10, 216, 14);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(20, 26, 216, 6);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('POLICE', 128, 70);

    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('NEPAL · 100', 128, 106);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoofNumberTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, 236, 236);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 92px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('100', 128, 114);
    ctx.fillStyle = '#1d4ed8';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('NEPAL POLICE', 128, 186);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createNepalFlagTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    // Double-pennant Nepal flag shape
    ctx.beginPath();
    ctx.moveTo(10, 8);
    ctx.lineTo(190, 108);
    ctx.lineTo(86, 108);
    ctx.lineTo(222, 244);
    ctx.lineTo(10, 244);
    ctx.closePath();
    ctx.fillStyle = '#dc143c';
    ctx.fill();
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#003893';
    ctx.stroke();

    // Moon emblem (top triangle)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(64, 72, 16, 0, Math.PI, false);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(64, 69, 9, 0, Math.PI * 2);
    ctx.fill();

    // Sun emblem (bottom triangle)
    ctx.beginPath();
    ctx.arc(68, 184, 18, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Full-body OR seated high-detail Nepal Police Officer character rig:
 * Peaked Police Cap with gold emblem + glossy visor, aviator shades, crisp collared
 * uniform with shoulder epaulettes, breast badge, lanyard, leather duty belt, holster,
 * baton, chest walkie-talkie, navy trousers & polished boots.
 */
export function createDetailedPoliceOfficerRig(opts: {
  role: 'guard' | 'patrol' | 'driver';
  homeX?: number;
  homeZ?: number;
  patrolMinX?: number;
  patrolMaxX?: number;
  aviators?: boolean;
}): { rig: PoliceOfficerRig; disposables: Array<{ dispose: () => void }> } {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(res: T): T => {
    disposables.push(res);
    return res;
  };

  const skinMat = track(new THREE.MeshStandardMaterial({ color: 0xf4c49c, roughness: 0.56 }));
  const shirtMat = track(new THREE.MeshStandardMaterial({ color: 0x3b6091, roughness: 0.65 }));
  const collarMat = track(new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.58 }));
  const pantMat = track(new THREE.MeshStandardMaterial({ color: 0x172554, roughness: 0.72 }));
  const beltMat = track(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35, metalness: 0.25 }));
  const goldMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.24, metalness: 0.82 }));
  const silverMat = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.85 }));
  const capBandMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 }));
  const capTopMat = track(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.52 }));
  const visorMat = track(new THREE.MeshPhysicalMaterial({ color: 0x09090b, roughness: 0.14, metalness: 0.2, clearcoat: 0.9 }));
  const hairMat = track(new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.82 }));
  const eyeWhiteMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 }));
  const irisMat = track(new THREE.MeshStandardMaterial({ color: 0x271308, roughness: 0.2 }));
  const shadesMat = track(new THREE.MeshPhysicalMaterial({ color: 0x09090b, roughness: 0.08, metalness: 0.75, clearcoat: 1.0 }));
  const gloveMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 }));
  const bootMat = track(new THREE.MeshPhysicalMaterial({ color: 0x09090b, roughness: 0.22, clearcoat: 0.65 }));
  const woodBatonMat = track(new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.5 }));

  const root = new THREE.Group();
  const isDriver = opts.role === 'driver';
  root.scale.setScalar(isDriver ? 0.61 : 0.95);

  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = isDriver ? 0.46 : 0.86;
  if (isDriver) bodyGroup.rotation.x = -0.04;
  root.add(bodyGroup);

  // Tapered uniformed torso + shirt placket + belt + collar
  const torso = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.17, 0.145, 0.46, 16)),
    shirtMat
  );
  torso.position.y = 0.24;
  torso.scale.set(1.12, 1, 0.82);
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Front button placket + dark tie
  const tie = new THREE.Mesh(track(new THREE.BoxGeometry(0.042, 0.34, 0.024)), capBandMat);
  tie.position.set(0, 0.25, 0.128);
  bodyGroup.add(tie);

  // Shirt Collar V-lapels
  [-0.052, 0.052].forEach((cx) => {
    const lapel = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.09, 0.03)), collarMat);
    lapel.position.set(cx, 0.44, 0.115);
    lapel.rotation.z = cx > 0 ? -0.35 : 0.35;
    bodyGroup.add(lapel);
  });

  // Shoulder Epaulettes + Gold Rank Stars
  [-0.145, 0.145].forEach((ex) => {
    const ep = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.024, 0.062)), collarMat);
    ep.position.set(ex, 0.475, 0.0);
    ep.rotation.z = ex > 0 ? -0.18 : 0.18;
    bodyGroup.add(ep);
    const star = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.015, 0.012, 5)), goldMat);
    star.position.set(ex * 1.02, 0.492, 0.0);
    bodyGroup.add(star);
  });

  // Chest pockets, Golden Police Shield Badge, Nameplate & Shoulder Radio
  [-0.078, 0.078].forEach((px) => {
    const pocket = new THREE.Mesh(track(new THREE.BoxGeometry(0.072, 0.08, 0.018)), collarMat);
    pocket.position.set(px, 0.31, 0.128);
    bodyGroup.add(pocket);
  });

  const shieldBadge = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.022, 0.016, 6)), goldMat);
  shieldBadge.rotation.x = Math.PI / 2;
  shieldBadge.position.set(-0.082, 0.37, 0.136);
  bodyGroup.add(shieldBadge);

  const nameTag = new THREE.Mesh(track(new THREE.BoxGeometry(0.068, 0.022, 0.014)), silverMat);
  nameTag.position.set(0.082, 0.368, 0.136);
  bodyGroup.add(nameTag);

  // Chest/Shoulder Walkie-Talkie Radio + Whip Antenna
  const radioBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.044, 0.088, 0.032)), capBandMat);
  radioBody.position.set(-0.145, 0.39, 0.09);
  radioBody.rotation.z = 0.16;
  bodyGroup.add(radioBody);
  const radioAnt = new THREE.Mesh(track(new THREE.CylinderGeometry(0.004, 0.005, 0.11, 6)), capBandMat);
  radioAnt.position.set(-0.155, 0.48, 0.09);
  bodyGroup.add(radioAnt);

  // Duty Utility Belt + Brass Buckle + Sidearm Holster + Baton
  const belt = new THREE.Mesh(track(new THREE.CylinderGeometry(0.154, 0.154, 0.056, 16)), beltMat);
  belt.position.y = 0.03;
  belt.scale.set(1.13, 1, 0.85);
  bodyGroup.add(belt);

  const buckle = new THREE.Mesh(track(new THREE.BoxGeometry(0.065, 0.052, 0.024)), goldMat);
  buckle.position.set(0, 0.03, 0.134);
  bodyGroup.add(buckle);

  if (!isDriver) {
    // Sidearm holster on right hip & patrol baton on left hip
    const holster = new THREE.Mesh(track(new THREE.BoxGeometry(0.048, 0.14, 0.068)), beltMat);
    holster.position.set(0.178, -0.03, 0.02);
    bodyGroup.add(holster);

    const batonRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.022, 0.006, 6, 10)), silverMat);
    batonRing.position.set(-0.175, 0.02, 0.02);
    bodyGroup.add(batonRing);

    const baton = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.018, 0.36, 8)), woodBatonMat);
    baton.position.set(-0.185, -0.14, -0.02);
    baton.rotation.x = 0.25;
    bodyGroup.add(baton);
  }

  // Neck & Detailed Sculpted Police Head + Peaked Cap
  const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.054, 0.062, 0.09, 10)), skinMat);
  neck.position.y = 0.51;
  bodyGroup.add(neck);

  const head = new THREE.Group();
  head.position.y = 0.675;
  bodyGroup.add(head);

  const skull = new THREE.Mesh(track(new THREE.SphereGeometry(0.155, 18, 16)), skinMat);
  skull.scale.set(1.0, 1.04, 0.96);
  skull.castShadow = true;
  head.add(skull);

  // Back hair under cap
  const backHair = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.156, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.56)),
    hairMat
  );
  backHair.rotation.x = -0.35;
  backHair.position.set(0, 0.02, -0.015);
  head.add(backHair);

  // Ears
  [-0.148, 0.148].forEach((ex) => {
    const ear = new THREE.Mesh(track(new THREE.SphereGeometry(0.032, 8, 8)), skinMat);
    ear.scale.set(0.55, 1.0, 0.7);
    ear.position.set(ex, -0.01, 0);
    head.add(ear);
  });

  // Nose & Crisp Mustache
  const nose = new THREE.Mesh(track(new THREE.SphereGeometry(0.022, 8, 8)), skinMat);
  nose.position.set(0, -0.016, 0.152);
  head.add(nose);

  const mustache = new THREE.Mesh(track(new THREE.BoxGeometry(0.072, 0.016, 0.022)), hairMat);
  mustache.position.set(0, -0.048, 0.144);
  head.add(mustache);

  if (opts.aviators) {
    // Sleek Aviator Sunglasses with Gold Bridge
    const bridge = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.01, 0.016)), goldMat);
    bridge.position.set(0, 0.028, 0.152);
    head.add(bridge);
    [-0.05, 0.05].forEach((lx) => {
      const lens = new THREE.Mesh(track(new THREE.BoxGeometry(0.068, 0.048, 0.018)), shadesMat);
      lens.position.set(lx, 0.022, 0.148);
      lens.rotation.z = lx > 0 ? 0.08 : -0.08;
      head.add(lens);
      const temple = new THREE.Mesh(track(new THREE.BoxGeometry(0.01, 0.01, 0.13)), goldMat);
      temple.position.set(lx > 0 ? 0.135 : -0.135, 0.028, 0.075);
      head.add(temple);
    });
  } else {
    // Expressive eyes & firm brows
    [-0.05, 0.05].forEach((ex) => {
      const eyeW = new THREE.Mesh(track(new THREE.SphereGeometry(0.022, 8, 8)), eyeWhiteMat);
      eyeW.scale.set(1.1, 0.9, 0.55);
      eyeW.position.set(ex, 0.018, 0.138);
      head.add(eyeW);
      const pupil = new THREE.Mesh(track(new THREE.SphereGeometry(0.013, 8, 8)), irisMat);
      pupil.position.set(ex, 0.018, 0.148);
      head.add(pupil);
      const brow = new THREE.Mesh(track(new THREE.BoxGeometry(0.044, 0.011, 0.018)), hairMat);
      brow.position.set(ex, 0.048, 0.142);
      brow.rotation.z = ex > 0 ? 0.08 : -0.08;
      head.add(brow);
    });
  }

  // Iconic Nepal Police Peaked Cap (Saucer crown, black band, gold braid, glossy visor, brass crest)
  const capGroup = new THREE.Group();
  capGroup.position.set(0, 0.095, 0.0);
  capGroup.rotation.x = -0.08;

  const capBand = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.156, 0.152, 0.054, 18)),
    capBandMat
  );
  capBand.position.y = 0.018;
  capGroup.add(capBand);

  const capCrown = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.192, 0.156, 0.068, 18)),
    capTopMat
  );
  capCrown.position.y = 0.074;
  capCrown.castShadow = true;
  capGroup.add(capCrown);

  const capTopDisc = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.19, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.35)),
    capTopMat
  );
  capTopDisc.scale.set(1.0, 0.25, 1.05);
  capTopDisc.position.y = 0.092;
  capGroup.add(capTopDisc);

  // Glossy Curved Visor Peak
  const visor = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.165, 0.165, 0.016, 14, 1, false, -Math.PI * 0.42, Math.PI * 0.84)),
    visorMat
  );
  visor.position.set(0, -0.004, 0.056);
  visor.rotation.x = 0.18;
  capGroup.add(visor);

  // Gold cord & front Nepal Police Emblem
  const goldBraid = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.155, 0.007, 6, 16, Math.PI)),
    goldMat
  );
  goldBraid.rotation.x = Math.PI / 2;
  goldBraid.position.set(0, 0.004, 0.01);
  capGroup.add(goldBraid);

  const capBadge = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.02, 0.015, 6)), goldMat);
  capBadge.rotation.x = Math.PI / 2;
  capBadge.position.set(0, 0.058, 0.168);
  capGroup.add(capBadge);

  head.add(capGroup);

  // Arms (driver hands reach wheel; standing officers articulate smoothly)
  const makeArm = (side: -1 | 1) => {
    const piv = new THREE.Group();
    piv.position.set(side * 0.205, 0.425, 0);
    const sh = new THREE.Mesh(track(new THREE.SphereGeometry(0.048, 10, 10)), shirtMat);
    piv.add(sh);
    const upper = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.04, 0.17, 6, 10)), shirtMat);
    upper.position.y = -0.105;
    upper.castShadow = true;
    piv.add(upper);
    const forearm = new THREE.Mesh(
      track(new THREE.CapsuleGeometry(0.034, 0.16, 6, 10)),
      isDriver ? shirtMat : skinMat
    );
    forearm.position.y = -0.265;
    piv.add(forearm);
    const hand = createSculptedHand(
      isDriver ? gloveMat : skinMat,
      side > 0,
      {
        scale: 1.06,
        nailTint: 'natural',
        pose: isDriver ? 'grip' : 'relaxed',
        gloved: isDriver,
      }
    );
    hand.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.geometry) {
        track(obj.geometry);
      }
    });
    hand.position.y = -0.372;
    piv.add(hand);
    if (isDriver) {
      piv.rotation.x = 1.02;
      piv.rotation.z = -side * 0.14;
    }
    bodyGroup.add(piv);
    return piv;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Legs + Polished Patrol Boots
  const makeLeg = (side: -1 | 1) => {
    const piv = new THREE.Group();
    piv.position.set(side * 0.088, -0.02, 0);
    if (isDriver) {
      const thigh = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.055, 0.26, 6, 10)), pantMat);
      thigh.position.set(0, 0.04, 0.16);
      thigh.rotation.x = 1.48;
      piv.add(thigh);
    } else {
      const trouser = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.06, 0.54, 8, 12)), pantMat);
      trouser.position.y = -0.34;
      trouser.castShadow = true;
      piv.add(trouser);

      // Navy-blue side trouser stripe
      const stripe = new THREE.Mesh(track(new THREE.BoxGeometry(0.014, 0.52, 0.022)), collarMat);
      stripe.position.set(side * 0.058, -0.34, 0);
      piv.add(stripe);

      // Polished Patrol Boot (sole reaches y = -0.84 -> world y = 0.00 ground!)
      const bootShaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.056, 0.054, 0.14, 10)), bootMat);
      bootShaft.position.set(0, -0.68, 0.01);
      piv.add(bootShaft);

      const bootFoot = new THREE.Mesh(track(new THREE.BoxGeometry(0.115, 0.085, 0.22)), bootMat);
      bootFoot.position.set(0, -0.775, 0.036);
      bootFoot.castShadow = true;
      piv.add(bootFoot);

      const bootToe = new THREE.Mesh(track(new THREE.SphereGeometry(0.056, 8, 8)), bootMat);
      bootToe.scale.set(1.0, 0.65, 1.15);
      bootToe.position.set(0, -0.785, 0.14);
      piv.add(bootToe);
    }
    bodyGroup.add(piv);
    return piv;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  return {
    rig: {
      root,
      bodyGroup,
      head,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      role: opts.role,
      homeX: opts.homeX ?? 0,
      homeZ: opts.homeZ ?? 0,
      patrolMinX: opts.patrolMinX ?? 0,
      patrolMaxX: opts.patrolMaxX ?? 0,
      patrolDir: 1,
      walkPhase: 0,
    },
    disposables,
  };
}

/**
 * High-detail Nepal Police Interceptor Cruiser matching/exceeding modern luxury & racing cars:
 * Glossy clearcoat midnight navy body + fitted glacier-white doors/roof, reflective blue/red
 * stripes, tubular A-frame push-bar with brush guards & bumper strobes, clear polycarbonate
 * red/blue lightbar dome, A-pillar spotlights, dual antennas, and detailed uniformed driver.
 */
export function createDetailedPoliceCar(): DetailedPoliceCarRig {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(res: T): T => {
    disposables.push(res);
    return res;
  };

  // Use luxury modern sedan base (length = 3.55, roofY = 1.56, red Brembo calipers, alloy rims, LED DRL + tailbar)
  const carRig = createCarModel(0x0f172a, true, false);
  const group = carRig.group;

  const whitePaintMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.16,
      metalness: 0.25,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    })
  );
  const chromeMat = track(new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.2, metalness: 0.88 }));
  const matteSteelMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.72 }));
  const doorTex = track(createCruiserDoorDecalTexture());
  const doorDecalMat = track(new THREE.MeshPhysicalMaterial({ map: doorTex, roughness: 0.22, clearcoat: 0.8 }));
  const hoodTex = track(createHoodPoliceDecalTexture());
  const hoodDecalMat = track(new THREE.MeshPhysicalMaterial({ map: hoodTex, roughness: 0.2, clearcoat: 0.85 }));
  const roofTex = track(createRoofNumberTexture());
  const roofDecalMat = track(new THREE.MeshPhysicalMaterial({ map: roofTex, roughness: 0.2, clearcoat: 0.8 }));

  // 1. Flush Two-Tone Glacier White Doors + "NEPAL POLICE 100" Decals (no bulky protruding slabs!)
  [-0.888, 0.888].forEach((px) => {
    const whiteDoor = new THREE.Mesh(track(new THREE.BoxGeometry(0.022, 0.36, 1.56)), whitePaintMat);
    whiteDoor.position.set(px, 0.54, -0.08);
    group.add(whiteDoor);

    const doorSticker = new THREE.Mesh(track(new THREE.PlaneGeometry(1.44, 0.31)), doorDecalMat);
    doorSticker.rotation.y = px > 0 ? Math.PI / 2 : -Math.PI / 2;
    doorSticker.position.set(px + (px > 0 ? 0.014 : -0.014), 0.545, -0.08);
    group.add(doorSticker);
  });

  // 2. Hood "POLICE · NEPAL 100" Graphic & Flush White Roof Panel with "100" Roof ID
  const hoodGraphic = new THREE.Mesh(track(new THREE.PlaneGeometry(1.16, 0.58)), hoodDecalMat);
  hoodGraphic.rotation.order = 'YXZ';
  hoodGraphic.rotation.set(-Math.PI / 2 + 0.09, 0, 0);
  hoodGraphic.position.set(0, 0.812, 1.18);
  group.add(hoodGraphic);

  // Rear trunk badge decal
  const trunkBadge = new THREE.Mesh(track(new THREE.PlaneGeometry(1.12, 0.22)), doorDecalMat);
  trunkBadge.rotation.y = Math.PI;
  trunkBadge.position.set(0, 0.66, -1.786);
  group.add(trunkBadge);

  // Roof white overlay sitting cleanly atop roofY=1.56 (half thickness 0.02 -> top at 1.615)
  const whiteRoofCap = new THREE.Mesh(track(new THREE.BoxGeometry(1.38, 0.036, 1.52)), whitePaintMat);
  whiteRoofCap.position.set(0, 1.595, -0.14);
  whiteRoofCap.castShadow = true;
  group.add(whiteRoofCap);

  const roofDecal = new THREE.Mesh(track(new THREE.PlaneGeometry(0.95, 0.72)), roofDecalMat);
  roofDecal.rotation.x = -Math.PI / 2;
  roofDecal.position.set(0, 1.615, -0.45);
  group.add(roofDecal);

  // 3. Tubular Steel A-Frame Push Bumper (Bullbar) with Brush Guards & LED Fog Strobes
  const pushBarGroup = new THREE.Group();
  pushBarGroup.position.set(0, 0.44, 1.88);
  [-0.4, 0.4].forEach((bx) => {
    const upright = new THREE.Mesh(track(new THREE.BoxGeometry(0.065, 0.42, 0.085)), matteSteelMat);
    upright.position.set(bx, 0.02, 0);
    upright.rotation.x = -0.1;
    upright.castShadow = true;
    pushBarGroup.add(upright);

    // Rubber bumper pad
    const pad = new THREE.Mesh(track(new THREE.BoxGeometry(0.072, 0.34, 0.03)), matteSteelMat);
    pad.position.set(bx, 0.02, 0.05);
    pushBarGroup.add(pad);

    // Side headlight wrap-around brush guard loop
    const wingUpper = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.018, 0.32, 8)), chromeMat);
    wingUpper.rotation.z = Math.PI / 2;
    wingUpper.position.set(bx > 0 ? 0.56 : -0.56, 0.14, -0.02);
    pushBarGroup.add(wingUpper);
    const wingPost = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.018, 0.24, 8)), chromeMat);
    wingPost.position.set(bx > 0 ? 0.71 : -0.71, 0.04, -0.02);
    pushBarGroup.add(wingPost);
  });
  [0.14, -0.05].forEach((by) => {
    const crossBar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.024, 0.024, 0.84, 10)), chromeMat);
    crossBar.rotation.z = Math.PI / 2;
    crossBar.position.set(0, by, 0.02);
    pushBarGroup.add(crossBar);
  });
  group.add(pushBarGroup);

  // Grille Red/Blue Wig-Wag Strobe LEDs
  const grilleRedMat = track(
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.4, roughness: 0.12 })
  );
  const grilleBlueMat = track(
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x2563eb, emissiveIntensity: 0.4, roughness: 0.12 })
  );
  const gLedGeo = track(new THREE.BoxGeometry(0.16, 0.045, 0.04));
  const gRed = new THREE.Mesh(gLedGeo, grilleRedMat);
  gRed.position.set(-0.22, 0.52, 1.815);
  group.add(gRed);
  const gBlue = new THREE.Mesh(gLedGeo, grilleBlueMat);
  gBlue.position.set(0.22, 0.52, 1.815);
  group.add(gBlue);

  // 4. Dual-Pod Clear-Lens Aerodynamic Lightbar + Takedown Center Speaker + Additive Halos
  const lightbarGroup = new THREE.Group();
  lightbarGroup.position.set(0, 1.655, 0.04);

  [-0.46, 0.46].forEach((fx) => {
    const foot = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.06, 0.22)), matteSteelMat);
    foot.position.set(fx, -0.035, 0);
    lightbarGroup.add(foot);
  });

  const barBase = new THREE.Mesh(track(new THREE.BoxGeometry(1.18, 0.032, 0.24)), matteSteelMat);
  barBase.position.y = -0.005;
  lightbarGroup.add(barBase);

  const centerSiren = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.085, 0.23)), chromeMat);
  centerSiren.position.y = 0.042;
  lightbarGroup.add(centerSiren);

  const whiteTakedownMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xe0f2fe, emissiveIntensity: 0, roughness: 0.15 })
  );
  const takedown = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.045, 0.245)), whiteTakedownMat);
  takedown.position.y = 0.045;
  lightbarGroup.add(takedown);

  const redBeaconMat = track(
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0, roughness: 0.12 })
  );
  const blueBeaconMat = track(
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x2563eb, emissiveIntensity: 0, roughness: 0.12 })
  );
  const redPod = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.075, 0.19)), redBeaconMat);
  redPod.position.set(-0.34, 0.04, 0);
  lightbarGroup.add(redPod);
  const bluePod = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.075, 0.19)), blueBeaconMat);
  bluePod.position.set(0.34, 0.04, 0);
  lightbarGroup.add(bluePod);

  // Outer clear polycarbonate dome lenses (depthWrite: false, renderOrder: 4!)
  const lensGeo = track(new THREE.BoxGeometry(0.46, 0.1, 0.23));
  const redLensMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xfca5a5,
      roughness: 0.08,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    })
  );
  const blueLensMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      roughness: 0.08,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    })
  );
  const redLens = new THREE.Mesh(lensGeo, redLensMat);
  redLens.position.set(-0.34, 0.045, 0);
  redLens.renderOrder = 4;
  lightbarGroup.add(redLens);
  const blueLens = new THREE.Mesh(lensGeo, blueLensMat);
  blueLens.position.set(0.34, 0.045, 0);
  blueLens.renderOrder = 4;
  lightbarGroup.add(blueLens);

  const haloGeo = track(new THREE.SphereGeometry(0.58, 10, 10));
  const redHaloMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const blueHaloMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const redHalo = new THREE.Mesh(haloGeo, redHaloMat);
  redHalo.position.set(-0.36, 0.08, 0);
  redHalo.visible = false;
  lightbarGroup.add(redHalo);
  const blueHalo = new THREE.Mesh(haloGeo, blueHaloMat);
  blueHalo.position.set(0.36, 0.08, 0);
  blueHalo.visible = false;
  lightbarGroup.add(blueHalo);

  group.add(lightbarGroup);

  // 5. Left/Right A-Pillar Tactical Spotlights & Rear Trunk Whip Antennas
  [-0.76, 0.76].forEach((sx) => {
    const spotCup = new THREE.Mesh(track(new THREE.CylinderGeometry(0.068, 0.045, 0.09, 10)), matteSteelMat);
    spotCup.rotation.x = Math.PI / 2;
    spotCup.position.set(sx, 0.96, 0.49);
    group.add(spotCup);
    const spotGlass = new THREE.Mesh(track(new THREE.CircleGeometry(0.056, 10)), whiteTakedownMat);
    spotGlass.position.set(sx, 0.96, 0.536);
    group.add(spotGlass);
  });

  [-0.68, 0.68].forEach((ax) => {
    const whip = new THREE.Mesh(track(new THREE.CylinderGeometry(0.006, 0.01, 0.64, 6)), matteSteelMat);
    whip.position.set(ax, 1.12, -1.52);
    whip.rotation.x = -0.14;
    group.add(whip);
  });

  // 6. Detailed Uniformed Nepal Police Officer inside Cruiser (aligned cleanly with wheel & below roofY=1.56!)
  const driverBuild = createDetailedPoliceOfficerRig({
    role: 'driver',
    aviators: true,
  });
  driverBuild.disposables.forEach((d) => disposables.push(d));
  driverBuild.rig.root.position.set(-0.34, 0.56, -0.09);
  group.add(driverBuild.rig.root);

  return {
    group,
    carRig,
    redBeaconMat,
    blueBeaconMat,
    grilleRedMat,
    grilleBlueMat,
    redHalo,
    blueHalo,
    driverHead: driverBuild.rig.head,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

/**
 * Builds the detailed multi-part 3D Nepal Police Office ("NEPAL POLICE STATION / प्रहरी चौकी")
 * on the flat east bank beside the highway (x: 66.8..78.5, z: 1.2..9.6).
 */
export function buildNepalPoliceStation(
  root: THREE.Group,
  obstacles: ObstacleBox[]
): PoliceStationRig {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(res: T): T => {
    disposables.push(res);
    return res;
  };

  const station = new THREE.Group();
  const baseMat = track(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.82 }));
  const apronMat = track(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 }));
  const wallMat = track(new THREE.MeshStandardMaterial({ color: 0xcadbf0, roughness: 0.74 }));
  const navyMat = track(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.48, metalness: 0.15 }));
  const darkTrimMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.35 }));
  const roofMat = track(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.42, metalness: 0.25 }));
  const steelMat = track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.75 }));
  const redStripeMat = track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 }));
  const goldMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.26, metalness: 0.8 }));
  const deskMat = track(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.68 }));

  const windowGlowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0xfef08a,
      emissiveIntensity: 0,
      roughness: 0.16,
      metalness: 0.2,
    })
  );
  const lobbyLampMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xfde047,
      emissiveIntensity: 0,
      roughness: 0.2,
    })
  );
  const floodlightMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xe0f2fe,
      emissiveIntensity: 0,
      roughness: 0.2,
    })
  );
  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    })
  );

  // 1. Paved Courtyard Apron & Police Cruiser Parking Markings (x: 66.2..78.8, z: 0.8..10.4)
  const courtyard = new THREE.Mesh(track(new THREE.BoxGeometry(12.6, 0.036, 9.6)), apronMat);
  courtyard.position.set(72.5, 0.018, 5.6);
  courtyard.receiveShadow = true;
  station.add(courtyard);

  // Yellow cruiser parking bay boundary lines (bay center x=76.5, z=6.0..10.2)
  const lineH = 0.042;
  [
    [74.75, 8.1, 0.12, 4.0],
    [78.25, 8.1, 0.12, 4.0],
    [76.5, 6.1, 3.6, 0.12],
  ].forEach(([lx, lz, lw, ld]) => {
    const line = new THREE.Mesh(track(new THREE.BoxGeometry(lw, 0.01, ld)), goldMat);
    line.position.set(lx, lineH, lz);
    station.add(line);
  });

  // Safety bollards flanking courtyard driveway
  [66.5, 74.6, 78.4].forEach((bx) => {
    const b = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.09, 0.56, 10)), redStripeMat);
    b.position.set(bx, 0.28, 10.15);
    b.castShadow = true;
    station.add(b);
    const bCap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.084, 0.084, 0.12, 10)), wallMat);
    bCap.position.set(bx, 0.46, 10.15);
    station.add(bCap);
  });

  // 2. Main Police Station Building centered at (cx = 70.6, cz = 3.5), 7.6m wide x 4.4m deep
  const cx = 70.6;
  const cz = 3.5;
  const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(7.8, 0.2, 4.6)), baseMat);
  plinth.position.set(cx, 0.1, cz);
  plinth.receiveShadow = true;
  station.add(plinth);

  // Entry stairs on front south porch (z = 5.8..6.5)
  const step1 = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.1, 0.4)), baseMat);
  step1.position.set(cx, 0.05, 6.22);
  step1.receiveShadow = true;
  station.add(step1);
  const step2 = new THREE.Mesh(track(new THREE.BoxGeometry(2.9, 0.18, 0.42)), baseMat);
  step2.position.set(cx, 0.09, 5.88);
  step2.receiveShadow = true;
  station.add(step2);

  // Main walls with recessed glazed lobby doorway opening so interior desk & glow are truly visible
  const backWall = new THREE.Mesh(track(new THREE.BoxGeometry(7.4, 2.95, 0.22)), wallMat);
  backWall.position.set(cx, 1.675, cz - 1.99);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  station.add(backWall);

  [-3.59, 3.59].forEach((sx) => {
    const sideWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 2.95, 4.2)), wallMat);
    sideWall.position.set(cx + sx, 1.675, cz);
    sideWall.castShadow = true;
    sideWall.receiveShadow = true;
    station.add(sideWall);
  });

  [-2.35, 2.35].forEach((fx) => {
    const frontWingWall = new THREE.Mesh(track(new THREE.BoxGeometry(2.7, 2.95, 0.22)), wallMat);
    frontWingWall.position.set(cx + fx, 1.675, cz + 1.99);
    frontWingWall.castShadow = true;
    frontWingWall.receiveShadow = true;
    station.add(frontWingWall);
  });

  const frontTransomWall = new THREE.Mesh(track(new THREE.BoxGeometry(2.04, 0.78, 0.22)), wallMat);
  frontTransomWall.position.set(cx, 2.76, cz + 1.99);
  station.add(frontTransomWall);

  const interiorFloor = new THREE.Mesh(track(new THREE.BoxGeometry(7.1, 0.06, 3.85)), apronMat);
  interiorFloor.position.set(cx, 0.21, cz);
  station.add(interiorFloor);

  // Exterior wainscot bands (split at center entry so doorway remains clear)
  const backWainscot = new THREE.Mesh(track(new THREE.BoxGeometry(7.46, 0.92, 0.26)), navyMat);
  backWainscot.position.set(cx, 0.66, cz - 1.99);
  station.add(backWainscot);
  [-3.6, 3.6].forEach((sx) => {
    const sideW = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 0.92, 4.26)), navyMat);
    sideW.position.set(cx + sx, 0.66, cz);
    station.add(sideW);
    const sideR = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.1, 4.28)), redStripeMat);
    sideR.position.set(cx + sx, 1.15, cz);
    station.add(sideR);
  });
  [-2.36, 2.36].forEach((fx) => {
    const fW = new THREE.Mesh(track(new THREE.BoxGeometry(2.74, 0.92, 0.26)), navyMat);
    fW.position.set(cx + fx, 0.66, cz + 1.99);
    station.add(fW);
    const fR = new THREE.Mesh(track(new THREE.BoxGeometry(2.76, 0.1, 0.28)), redStripeMat);
    fR.position.set(cx + fx, 1.15, cz + 1.99);
    station.add(fR);
  });

  const backRedBelt = new THREE.Mesh(track(new THREE.BoxGeometry(7.48, 0.1, 0.28)), redStripeMat);
  backRedBelt.position.set(cx, 1.15, cz - 1.99);
  station.add(backRedBelt);

  [
    [cx - 3.66, cz + 2.06],
    [cx + 3.66, cz + 2.06],
    [cx - 3.66, cz - 2.06],
    [cx + 3.66, cz - 2.06],
  ].forEach(([px, pz]) => {
    const pil = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 3.0, 0.24)), navyMat);
    pil.position.set(px, 1.7, pz);
    pil.castShadow = true;
    station.add(pil);
  });

  // 3. Flush Overhanging Sloped Roof (Sealed Gable Ends - ZERO corner gaps!)
  const roofHeight = 1.25;
  const roofHalfSpanZ = 2.52;
  const roofSlopeLen = Math.hypot(roofHalfSpanZ, roofHeight);
  const roofAngle = Math.atan2(roofHeight, roofHalfSpanZ);

  const slopeGeo = track(new THREE.BoxGeometry(8.05, 0.12, roofSlopeLen));
  [-1, 1].forEach((side) => {
    const panel = new THREE.Mesh(slopeGeo, roofMat);
    panel.position.set(cx, 3.15 + roofHeight * 0.5, cz + side * (roofHalfSpanZ * 0.5));
    panel.rotation.x = side * roofAngle;
    panel.castShadow = true;
    panel.receiveShadow = true;
    station.add(panel);
  });

  // Sealed triangular gable pediments on East & West ends
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-2.14, 0);
  gableShape.lineTo(2.14, 0);
  gableShape.lineTo(0, roofHeight - 0.04);
  gableShape.closePath();
  const gableGeo = track(new THREE.ExtrudeGeometry(gableShape, { depth: 0.14, bevelEnabled: false }));
  gableGeo.rotateY(Math.PI / 2);
  [-3.72, 3.58].forEach((gx) => {
    const gable = new THREE.Mesh(gableGeo, wallMat);
    gable.position.set(cx + gx, 3.12, cz);
    station.add(gable);
  });

  const ridgeBeam = new THREE.Mesh(track(new THREE.BoxGeometry(8.14, 0.16, 0.28)), darkTrimMat);
  ridgeBeam.position.set(cx, 3.16 + roofHeight, cz);
  station.add(ridgeBeam);

  // Front fascia parapet band + Illuminated NEPAL POLICE Signboard + Red/Blue Wall Beacons
  const signTex = track(createPoliceSignTexture());
  const signMat = track(
    new THREE.MeshStandardMaterial({
      map: signTex,
      emissiveMap: signTex,
      emissive: 0xffffff,
      emissiveIntensity: 0,
      roughness: 0.28,
    })
  );
  const signFrame = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 1.05, 0.18)), darkTrimMat);
  signFrame.position.set(cx, 3.45, cz + 2.28);
  signFrame.castShadow = true;
  station.add(signFrame);
  const signFace = new THREE.Mesh(track(new THREE.PlaneGeometry(4.62, 0.92)), signMat);
  signFace.position.set(cx, 3.45, cz + 2.38);
  station.add(signFace);

  const beaconRedMat = track(
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0, roughness: 0.15 })
  );
  const beaconBlueMat = track(
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x2563eb, emissiveIntensity: 0, roughness: 0.15 })
  );
  const domeGeo = track(new THREE.CylinderGeometry(0.14, 0.16, 0.22, 12));
  const redWallBeacon = new THREE.Mesh(domeGeo, beaconRedMat);
  redWallBeacon.position.set(cx - 2.85, 3.5, cz + 2.3);
  station.add(redWallBeacon);
  const blueWallBeacon = new THREE.Mesh(domeGeo, beaconBlueMat);
  blueWallBeacon.position.set(cx + 2.85, 3.5, cz + 2.3);
  station.add(blueWallBeacon);

  const haloGeo = track(new THREE.SphereGeometry(0.45, 10, 10));
  const rHaloMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.38,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const bHaloMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.38,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const beaconRedHalo = new THREE.Mesh(haloGeo, rHaloMat);
  beaconRedHalo.position.set(cx - 2.85, 3.55, cz + 2.34);
  station.add(beaconRedHalo);
  const beaconBlueHalo = new THREE.Mesh(haloGeo, bHaloMat);
  beaconBlueHalo.position.set(cx + 2.85, 3.55, cz + 2.34);
  station.add(beaconBlueHalo);

  // 4. Covered Front Reception Porch, Double Glass Doors & Reception Desk Inside
  const canopy = new THREE.Mesh(track(new THREE.BoxGeometry(3.5, 0.14, 1.35)), navyMat);
  canopy.position.set(cx, 2.72, cz + 2.58);
  canopy.castShadow = true;
  station.add(canopy);
  [-1.45, 1.45].forEach((px) => {
    const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.12, 2.52, 10)), steelMat);
    col.position.set(cx + px, 1.44, cz + 3.05);
    col.castShadow = true;
    station.add(col);
  });

  // Recessed reception door bay & visible counter + warm ceiling light
  const doorFrame = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 2.25, 0.16)), darkTrimMat);
  doorFrame.position.set(cx, 1.3, cz + 2.08);
  station.add(doorFrame);
  const doorGlass = new THREE.Mesh(track(new THREE.BoxGeometry(1.86, 2.05, 0.06)), glassMat);
  doorGlass.position.set(cx, 1.28, cz + 2.13);
  doorGlass.renderOrder = 3;
  station.add(doorGlass);
  const doorMullion = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 2.05, 0.09)), steelMat);
  doorMullion.position.set(cx, 1.28, cz + 2.14);
  station.add(doorMullion);
  const receptionDesk = new THREE.Mesh(track(new THREE.BoxGeometry(1.6, 0.78, 0.45)), deskMat);
  receptionDesk.position.set(cx, 0.58, cz + 1.55);
  station.add(receptionDesk);
  const lobbyLamp = new THREE.Mesh(track(new THREE.SphereGeometry(0.14, 8, 8)), lobbyLampMat);
  lobbyLamp.position.set(cx, 2.56, cz + 2.75);
  station.add(lobbyLamp);

  // Paned Barred Security Windows (front left/right + side walls)
  const addWindow = (wx: number, wy: number, wz: number, rotY = 0) => {
    const winGrp = new THREE.Group();
    winGrp.position.set(wx, wy, wz);
    winGrp.rotation.y = rotY;
    const frame = new THREE.Mesh(track(new THREE.BoxGeometry(1.36, 1.12, 0.12)), darkTrimMat);
    winGrp.add(frame);
    const pane = new THREE.Mesh(track(new THREE.BoxGeometry(1.2, 0.96, 0.14)), windowGlowMat);
    winGrp.add(pane);
    const sill = new THREE.Mesh(track(new THREE.BoxGeometry(1.48, 0.08, 0.22)), baseMat);
    sill.position.y = -0.58;
    winGrp.add(sill);
    [-0.3, 0, 0.3].forEach((bx) => {
      const bar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.015, 0.94, 6)), steelMat);
      bar.position.set(bx, 0, 0.08);
      winGrp.add(bar);
    });
    station.add(winGrp);
  };
  addWindow(cx - 2.35, 1.85, cz + 2.1);
  addWindow(cx + 2.35, 1.85, cz + 2.1);
  addWindow(cx - 3.7, 1.85, cz, -Math.PI / 2);
  addWindow(cx + 3.7, 1.85, cz, Math.PI / 2);

  // 5. Rooftop VHF Communication Mast + Dish + Blinking Red Aviation Beacon
  const mastBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.12, 1.65, 8)), steelMat);
  mastBase.position.set(cx - 2.2, 4.45, cz - 0.3);
  station.add(mastBase);
  const mastLightMat = track(
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0 })
  );
  const mastBulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.08, 8, 8)), mastLightMat);
  mastBulb.position.set(cx - 2.2, 5.32, cz - 0.3);
  station.add(mastBulb);
  const dish = new THREE.Mesh(track(new THREE.ConeGeometry(0.38, 0.22, 12)), wallMat);
  dish.rotation.x = Math.PI * 0.72;
  dish.position.set(cx + 2.35, 4.25, cz - 0.4);
  station.add(dish);

  // 6. Covered Police Cruiser Carport Canopy (open east bay x=74.6..78.4, z=5.8..9.6)
  const bayX = 76.5;
  const bayZ = 7.7;
  const carportRoof = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.85, 0.1, 4.2)),
    glassMat
  );
  carportRoof.position.set(bayX, 2.55, bayZ);
  carportRoof.rotation.z = -0.06;
  carportRoof.renderOrder = 3;
  station.add(carportRoof);
  const carportTrim = new THREE.Mesh(track(new THREE.BoxGeometry(3.92, 0.12, 4.26)), navyMat);
  carportTrim.position.set(bayX, 2.5, bayZ);
  carportTrim.scale.set(1, 0.65, 1);
  // Hollow frame beams instead of solid roof box occlusion
  carportTrim.visible = false;
  [-1.85, 1.85].forEach((ox) => {
    const beam = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.12, 4.25)), navyMat);
    beam.position.set(bayX + ox, 2.5, bayZ);
    station.add(beam);
  });
  [-1.95, 1.95].forEach((oz) => {
    const cross = new THREE.Mesh(track(new THREE.BoxGeometry(3.82, 0.1, 0.1)), navyMat);
    cross.position.set(bayX, 2.52, bayZ + oz);
    station.add(cross);
  });
  [
    [74.68, 5.75],
    [78.32, 5.75],
    [78.32, 9.45],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.075, 0.085, 2.5, 8)), steelMat);
    post.position.set(px, 1.25, pz);
    post.castShadow = true;
    station.add(post);
  });
  // Floodlight bar under carport canopy
  const floodLamp = new THREE.Mesh(track(new THREE.BoxGeometry(0.85, 0.06, 0.12)), floodlightMat);
  floodLamp.position.set(bayX, 2.46, bayZ);
  station.add(floodLamp);

  // 7. Nepal National Flagpole & Waving Double-Pennant Flag (front-left x=66.8, z=7.0)
  const polePedestal = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.38, 0.34, 12)), baseMat);
  polePedestal.position.set(66.8, 0.17, 7.0);
  station.add(polePedestal);
  const flagPole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.06, 4.3, 10)), steelMat);
  flagPole.position.set(66.8, 2.35, 7.0);
  flagPole.castShadow = true;
  station.add(flagPole);
  const poleFinial = new THREE.Mesh(track(new THREE.SphereGeometry(0.085, 8, 8)), goldMat);
  poleFinial.position.set(66.8, 4.52, 7.0);
  station.add(poleFinial);

  const flagTex = track(createNepalFlagTexture());
  const flagMat = track(
    new THREE.MeshStandardMaterial({
      map: flagTex,
      transparent: true,
      alphaTest: 0.12,
      side: THREE.DoubleSide,
      roughness: 0.68,
    })
  );
  const flagMesh = new THREE.Mesh(track(new THREE.PlaneGeometry(0.95, 1.15)), flagMat);
  flagMesh.position.set(67.28, 3.88, 7.0);
  station.add(flagMesh);

  // 8. Two Full-Body Detailed Nepal Police Officers (Entrance Guard + Courtyard Patrol)
  const officers: PoliceOfficerRig[] = [];

  const guardBuild = createDetailedPoliceOfficerRig({
    role: 'guard',
    homeX: 68.3,
    homeZ: 6.85,
    aviators: true,
  });
  guardBuild.disposables.forEach((d) => disposables.push(d));
  guardBuild.rig.root.position.set(68.3, getNepalSurfaceFloorY(68.3, 6.85), 6.85);
  station.add(guardBuild.rig.root);
  officers.push(guardBuild.rig);

  const patrolBuild = createDetailedPoliceOfficerRig({
    role: 'patrol',
    homeX: 71.8,
    homeZ: 8.2,
    patrolMinX: 67.8,
    patrolMaxX: 74.1,
    aviators: false,
  });
  patrolBuild.disposables.forEach((d) => disposables.push(d));
  patrolBuild.rig.root.position.set(71.8, getNepalSurfaceFloorY(71.8, 8.2), 8.2);
  station.add(patrolBuild.rig.root);
  officers.push(patrolBuild.rig);

  root.add(station);

  // 9. Register Solid Colliders (leaving front stairs & cruiser bay cleanly open!)
  obstacles.push(
    { minX: 66.75, maxX: 74.45, minZ: 1.25, maxZ: 5.75 }, // Main Police Office Building
    { minX: 66.4, maxX: 67.2, minZ: 6.6, maxZ: 7.4 }, // Flagpole pedestal
    { minX: 74.45, maxX: 74.9, minZ: 5.55, maxZ: 9.6 }, // Carport inner divider posts
    { minX: 78.1, maxX: 78.55, minZ: 5.55, maxZ: 6.05 }, // Carport rear right post
    { minX: 78.1, maxX: 78.55, minZ: 9.25, maxZ: 9.7 } // Carport front right post
  );

  return {
    group: station,
    flagMesh,
    beaconRedMat,
    beaconBlueMat,
    beaconRedHalo,
    beaconBlueHalo,
    mastLightMat,
    windowGlowMat,
    lobbyLampMat,
    floodlightMat,
    signMat,
    officers,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

export function updateNepalPoliceStation(
  station: PoliceStationRig,
  elapsed: number,
  delta: number,
  isNightOrDusk: boolean,
  isChasing: boolean
) {
  // 1. Flag ripple in Himalayan breeze
  station.flagMesh.rotation.y = Math.sin(elapsed * 3.4) * 0.14;
  station.flagMesh.rotation.z = Math.cos(elapsed * 2.1) * 0.03;

  // 2. Rooftop aviation beacon & dusk/night interior/floodlight glow (OFF in daytime!)
  const nightOrChase = isNightOrDusk || isChasing;
  station.mastLightMat.emissiveIntensity = nightOrChase
    ? Math.sin(elapsed * 3.2) > 0.2
      ? 2.6
      : 0.2
    : 0;
  station.windowGlowMat.emissiveIntensity = isNightOrDusk ? 1.9 : 0;
  station.lobbyLampMat.emissiveIntensity = isNightOrDusk ? 2.25 : 0;
  station.floodlightMat.emissiveIntensity = isNightOrDusk ? 2.3 : 0;
  station.signMat.emissiveIntensity = isNightOrDusk ? 1.55 : 0;

  // 3. Facade Red/Blue emergency beacons (ON at night or during chase, OFF during daytime idle)
  const speedMul = isChasing ? 18 : 5;
  const redActive = Math.sin(elapsed * speedMul) >= 0;
  if (nightOrChase) {
    station.beaconRedMat.emissiveIntensity = redActive ? (isChasing ? 3.2 : 1.95) : 0;
    station.beaconBlueMat.emissiveIntensity = redActive ? 0 : (isChasing ? 3.2 : 1.95);
    station.beaconRedHalo.visible = redActive;
    station.beaconBlueHalo.visible = !redActive;
  } else {
    station.beaconRedMat.emissiveIntensity = 0;
    station.beaconBlueMat.emissiveIntensity = 0;
    station.beaconRedHalo.visible = false;
    station.beaconBlueHalo.visible = false;
  }

  // 4. Animate Uniformed Police Officers (Entrance Guard Salute + Patrol Walk)
  for (let i = 0; i < station.officers.length; i++) {
    const off = station.officers[i];
    if (off.role === 'guard') {
      off.head.rotation.y = Math.sin(elapsed * 0.9) * 0.28;
      // Crisp periodic salute every ~7 seconds
      const saluteCycle = elapsed % 7.0;
      const saluting = saluteCycle > 4.6 && saluteCycle < 6.4;
      const targetArmX = saluting ? -2.35 : -0.06;
      const targetArmZ = saluting ? -0.35 : 0.08;
      off.rightArm.rotation.x = THREE.MathUtils.damp(off.rightArm.rotation.x, targetArmX, 8, delta);
      off.rightArm.rotation.z = THREE.MathUtils.damp(off.rightArm.rotation.z, targetArmZ, 8, delta);
      off.leftArm.rotation.x = THREE.MathUtils.damp(off.leftArm.rotation.x, 0.06, 6, delta);
      off.bodyGroup.position.y = 0.86 + Math.sin(elapsed * 2.2) * 0.008;
    } else if (off.role === 'patrol') {
      const patrolSpeed = isChasing ? 1.55 : 0.92;
      const nextX = off.homeX + off.patrolDir * patrolSpeed * delta;
      if (nextX >= off.patrolMaxX) {
        off.homeX = off.patrolMaxX;
        off.patrolDir = -1;
      } else if (nextX <= off.patrolMinX) {
        off.homeX = off.patrolMinX;
        off.patrolDir = 1;
      } else {
        off.homeX = nextX;
      }
      off.walkPhase += delta * patrolSpeed * 5.6;
      const swing = Math.sin(off.walkPhase) * 0.52;
      off.leftLeg.rotation.x = swing;
      off.rightLeg.rotation.x = -swing;
      off.leftArm.rotation.x = -swing * 0.72;
      off.rightArm.rotation.x = swing * 0.72;
      off.head.rotation.y = Math.sin(elapsed * 1.1) * 0.18;
      off.root.position.set(off.homeX, getNepalSurfaceFloorY(off.homeX, off.homeZ), off.homeZ);
      const targetYaw = off.patrolDir > 0 ? Math.PI / 2 : -Math.PI / 2;
      off.root.rotation.y = THREE.MathUtils.damp(off.root.rotation.y, targetYaw, 7, delta);
      off.bodyGroup.position.y = 0.86 + Math.abs(Math.sin(off.walkPhase)) * 0.024;
    }
  }
}
