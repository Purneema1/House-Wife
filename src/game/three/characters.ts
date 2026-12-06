import * as THREE from 'three';
import { PurnimaAction } from '../types';

export interface CharacterRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  outfitParts: THREE.Mesh[];
  sleepwearParts?: THREE.Mesh[];
  officeParts?: THREE.Mesh[];
  propGroup: THREE.Group;
  toothbrushProp?: THREE.Group;
  toothbrushPaste?: THREE.Mesh;
  toothpasteTubeProp?: THREE.Group;
  pasteStream?: THREE.Mesh;
  foamBubbles?: THREE.Group;
  spatulaProp?: THREE.Group;
  spongeProp?: THREE.Group;
  spongeFoam?: THREE.Group;
  plateProp?: THREE.Group;
  plateDirtSpot?: THREE.Mesh;
  vacuumProp?: THREE.Group;
  vacuumDustSwirl?: THREE.Group;
  vacuumSuctionCone?: THREE.Mesh;
  laundryClothProp?: THREE.Group;
  detergentBottleProp?: THREE.Group;
  spoonProp?: THREE.Group;
  remoteProp?: THREE.Group;
  drinkCupProp?: THREE.Group;
  tiffinProp?: THREE.Group;
  briefcaseProp?: THREE.Group;
  cashProp?: THREE.Group;
  eyelids?: THREE.Mesh[];
}

export type UmeshAnimMode =
  | 'idle'
  | 'walk'
  | 'getReady'
  | 'eat'
  | 'work'
  | 'sleep'
  | 'watchTV'
  | 'drive'
  | 'giveMoney';

function makeRoundedLimb(
  radius: number,
  length: number,
  mat: THREE.Material
): THREE.Mesh {
  const geo = new THREE.CapsuleGeometry(radius, length, 8, 14);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function createPurnimaRig(): CharacterRig {
  const root = new THREE.Group();
  // Cute compact scale (~1.36m tall inside rooms)
  root.scale.setScalar(0.75);

  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0.84;
  root.add(bodyGroup);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf6c4a6, roughness: 0.56, metalness: 0.02 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x18141c, roughness: 0.42, metalness: 0.14 });
  const kurtiMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.65, metalness: 0.06 });
  const kurtiTrimMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.3, metalness: 0.6 });
  const dupattaMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.58, metalness: 0.16 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0xfff1f2, roughness: 0.78, metalness: 0.0 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.38, metalness: 0.2 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.2, metalness: 0.9 });
  const banglePinkMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.25, metalness: 0.3 });
  const silverMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.85 });

  // Torso / Kurti top with embroidered neckline placket
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.155, 0.3, 18), kurtiMat);
  torso.position.y = 0.35;
  torso.castShadow = true;
  bodyGroup.add(torso);

  const placket = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.18, 0.02), kurtiTrimMat);
  placket.position.set(0, 0.39, 0.156);
  bodyGroup.add(placket);

  const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.215, 0.2, 18), kurtiMat);
  waist.position.y = 0.12;
  waist.castShadow = true;
  bodyGroup.add(waist);

  // Waist belt / Kamarbandh accent
  const waistBelt = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.014, 8, 22), kurtiTrimMat);
  waistBelt.rotation.x = Math.PI / 2;
  waistBelt.position.y = 0.18;
  bodyGroup.add(waistBelt);

  // Flared pleated skirt + double gold embroidered hem borders
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.345, 0.36, 22), kurtiMat);
  skirt.position.y = -0.11;
  skirt.castShadow = true;
  bodyGroup.add(skirt);

  const hemBorder = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.017, 8, 26), kurtiTrimMat);
  hemBorder.rotation.x = Math.PI / 2;
  hemBorder.position.y = -0.28;
  bodyGroup.add(hemBorder);

  const hemBorder2 = new THREE.Mesh(new THREE.TorusGeometry(0.322, 0.01, 8, 26), goldMat);
  hemBorder2.rotation.x = Math.PI / 2;
  hemBorder2.position.y = -0.245;
  bodyGroup.add(hemBorder2);

  // Neck + Detailed Mangalsutra Necklace with Pendant
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.072, 0.11, 12), skinMat);
  neck.position.y = 0.53;
  bodyGroup.add(neck);

  const necklace = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.011, 8, 18), goldMat);
  necklace.position.set(0, 0.495, 0.02);
  necklace.rotation.x = Math.PI / 2 + 0.38;
  bodyGroup.add(necklace);

  const pendant = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), goldMat);
  pendant.position.set(0, 0.445, 0.125);
  bodyGroup.add(pendant);

  // Decorative Dupatta scarf sash + brooch pin
  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.04, 8, 22), dupattaMat);
  sash.position.set(0, 0.33, 0.01);
  sash.rotation.set(0.55, 0.28, 0.42);
  sash.castShadow = true;
  bodyGroup.add(sash);

  const brooch = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), goldMat);
  brooch.position.set(-0.14, 0.45, 0.09);
  bodyGroup.add(brooch);

  // Cute slightly larger Chibi-Cartoon Head Group
  const head = new THREE.Group();
  head.position.y = 0.72;
  bodyGroup.add(head);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.245, 26, 22), skinMat);
  headMesh.scale.set(1.03, 0.98, 1.0);
  headMesh.castShadow = true;
  head.add(headMesh);

  // Cute sculpted ears + Detailed Gold Jhumka Earrings + Top Stud
  [-0.242, 0.242].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), skinMat);
    ear.position.set(ex, -0.015, 0);
    ear.scale.set(0.55, 1.0, 0.7);
    head.add(ear);

    const earringTop = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 8), goldMat);
    earringTop.position.set(ex * 1.04, -0.048, 0.015);
    head.add(earringTop);

    const jhumka = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.048, 12), goldMat);
    jhumka.position.set(ex * 1.04, -0.088, 0.015);
    head.add(jhumka);

    const pearlDrop = new THREE.Mesh(
      new THREE.SphereGeometry(0.011, 6, 6),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 })
    );
    pearlDrop.position.set(ex * 1.04, -0.115, 0.015);
    head.add(pearlDrop);
  });

  // Hair cap, cute rounded side bangs, hair clip, bun, flower gajra & braided ponytail
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCap.rotation.x = -0.22;
  head.add(hairCap);

  [-0.145, 0.145].forEach((bx) => {
    const bang = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), hairMat);
    bang.position.set(bx, 0.13, 0.125);
    bang.scale.set(1.05, 0.65, 0.8);
    head.add(bang);
  });

  // Cute red & gold hair clip on right side
  const hairClip = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.018, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.25 })
  );
  hairClip.position.set(0.16, 0.15, 0.17);
  hairClip.rotation.set(-0.2, 0.4, -0.35);
  head.add(hairClip);

  const hairBun = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), hairMat);
  hairBun.position.set(0, 0.095, -0.24);
  head.add(hairBun);

  const gajraMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.65 });
  const gajra = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.024, 8, 16), gajraMat);
  gajra.position.set(0, 0.095, -0.21);
  head.add(gajra);

  const hairBraid = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.28, 6, 10), hairMat);
  hairBraid.position.set(0, -0.13, -0.23);
  hairBraid.rotation.x = 0.18;
  head.add(hairBraid);

  // Cute Big Expressive Cartoon Eyes (Sclera, Warm Brown Iris, Pupil, Double Catchlights, Eyelashes)
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const irisMat = new THREE.MeshBasicMaterial({ color: 0x5c2408 });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f0f14 });
  const catchMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const blushMat = new THREE.MeshBasicMaterial({ color: 0xfb7185 });
  const lipMat = new THREE.MeshBasicMaterial({ color: 0xe11d48 });
  const bindiMat = new THREE.MeshBasicMaterial({ color: 0xbe123c });

  const eyelids: THREE.Mesh[] = [];

  [-0.088, 0.088].forEach((ex) => {
    const eyeWhite = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 14), eyeWhiteMat);
    eyeWhite.position.set(ex, 0.015, 0.212);
    eyeWhite.scale.set(1.06, 1.22, 0.48);
    head.add(eyeWhite);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 12), irisMat);
    iris.position.set(ex, 0.015, 0.228);
    iris.scale.set(1.0, 1.08, 0.5);
    head.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.021, 10, 10), pupilMat);
    pupil.position.set(ex, 0.015, 0.237);
    head.add(pupil);

    const catchlightMain = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 6, 6), catchMat);
    catchlightMain.position.set(ex + 0.01, 0.028, 0.245);
    head.add(catchlightMain);

    const catchlightSub = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 6, 6), catchMat);
    catchlightSub.position.set(ex - 0.01, 0.005, 0.245);
    head.add(catchlightSub);

    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.46),
      hairMat
    );
    lid.position.set(ex, 0.022, 0.213);
    lid.scale.set(1.1, 1.2, 0.52);
    lid.rotation.x = -0.32;
    head.add(lid);
    eyelids.push(lid);

    // Cute Eyelash Wing
    const lashWing = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.008, 0.01), hairMat);
    lashWing.position.set(ex + (ex > 0 ? 0.048 : -0.048), 0.036, 0.225);
    lashWing.rotation.z = ex > 0 ? 0.35 : -0.35;
    head.add(lashWing);

    // Soft arched eyebrow
    const brow = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.008, 6, 10, Math.PI * 0.75), hairMat);
    brow.position.set(ex, 0.078, 0.218);
    brow.rotation.z = Math.PI * 0.12;
    head.add(brow);

    // Rosy Cheek Glow
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), blushMat);
    cheek.position.set(ex * 1.48, -0.048, 0.202);
    cheek.scale.set(1.3, 0.72, 0.38);
    head.add(cheek);
  });

  // Cute Button Nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.021, 10, 10), skinMat);
  nose.position.set(0, -0.022, 0.248);
  nose.scale.set(0.85, 0.85, 1.0);
  head.add(nose);

  // Forehead Bindi + Tiny Gold Halo Ring
  const bindi = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), bindiMat);
  bindi.position.set(0, 0.098, 0.236);
  head.add(bindi);

  // Smile + Sparkling White Teeth (especially visible while brushing!)
  const teethMesh = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.022, 0.015), eyeWhiteMat);
  teethMesh.position.set(0, -0.064, 0.227);
  head.add(teethMesh);

  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.011, 6, 14, Math.PI), lipMat);
  smile.position.set(0, -0.062, 0.225);
  smile.rotation.z = Math.PI;
  head.add(smile);

  // Toothpaste Foam Bubbles around mouth (shown when brushing / washing face!)
  const foamBubbles = new THREE.Group();
  const foamMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.22 });
  [
    [-0.034, -0.064, 0.248, 0.02],
    [0.03, -0.07, 0.25, 0.022],
    [0.0, -0.052, 0.252, 0.018],
    [-0.016, -0.08, 0.246, 0.015],
    [0.018, -0.048, 0.248, 0.013],
  ].forEach(([fx, fy, fz, fr]) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(fr, 8, 8), foamMat);
    b.position.set(fx, fy, fz);
    foamBubbles.add(b);
  });
  foamBubbles.visible = false;
  head.add(foamBubbles);

  // Arms with Sleeve Cuffs, Stacked Colorful Bangles & Hands
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.215, 0.44, 0);
  const leftSleeve = makeRoundedLimb(0.055, 0.16, kurtiMat);
  leftSleeve.position.y = -0.1;
  leftArm.add(leftSleeve);
  const leftCuff = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.009, 6, 14), kurtiTrimMat);
  leftCuff.rotation.x = Math.PI / 2;
  leftCuff.position.y = -0.18;
  leftArm.add(leftCuff);
  const leftForearm = makeRoundedLimb(0.045, 0.15, skinMat);
  leftForearm.position.y = -0.25;
  leftArm.add(leftForearm);
  [
    { dy: -0.29, mat: goldMat },
    { dy: -0.305, mat: banglePinkMat },
    { dy: -0.32, mat: goldMat },
  ].forEach(({ dy, mat }) => {
    const bg = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 6, 14), mat);
    bg.rotation.x = Math.PI / 2;
    bg.position.y = dy;
    leftArm.add(bg);
  });
  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), skinMat);
  leftHand.position.y = -0.36;
  leftArm.add(leftHand);
  bodyGroup.add(leftArm);

  // Left-Hand Prop Group: Detailed 3D Toothpaste Tube + Paste Stream (shown during Step 1!)
  const leftPropGroup = new THREE.Group();
  leftPropGroup.position.set(0, -0.36, 0.04);
  leftArm.add(leftPropGroup);

  const toothpasteTubeProp = new THREE.Group();
  const tubeBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.032, 0.15, 12),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.28 })
  );
  tubeBody.position.y = 0.05;
  toothpasteTubeProp.add(tubeBody);

  const tubeStripe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.027, 0.03, 0.055, 12),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
  );
  tubeStripe.position.y = 0.04;
  toothpasteTubeProp.add(tubeStripe);

  const tubeCrimp = new THREE.Mesh(
    new THREE.BoxGeometry(0.058, 0.02, 0.01),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 })
  );
  tubeCrimp.position.y = 0.13;
  toothpasteTubeProp.add(tubeCrimp);

  const tubeNozzle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.018, 0.032, 10),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 })
  );
  tubeNozzle.position.y = -0.035;
  toothpasteTubeProp.add(tubeNozzle);

  const pasteStream = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.008, 0.06, 8),
    new THREE.MeshStandardMaterial({ color: 0x67e8f9, roughness: 0.2 })
  );
  pasteStream.position.y = -0.075;
  toothpasteTubeProp.add(pasteStream);

  toothpasteTubeProp.rotation.x = 0.72;
  toothpasteTubeProp.rotation.z = -0.25;
  toothpasteTubeProp.visible = false;
  leftPropGroup.add(toothpasteTubeProp);

  // Left-Hand Dish Plate Prop + Dirty Sauce Spot (clears while scrubbing!)
  const plateProp = new THREE.Group();
  const plateDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.11, 0.024, 18),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.05 })
  );
  plateDisc.rotation.x = Math.PI / 2 - 0.35;
  plateDisc.position.set(0, 0.02, 0.09);
  plateProp.add(plateDisc);
  const plateRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.142, 0.01, 6, 18),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 })
  );
  plateRim.rotation.x = Math.PI - 0.35;
  plateRim.position.set(0, 0.024, 0.095);
  plateProp.add(plateRim);
  const plateDirtSpot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.068, 0.008, 12),
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.75 })
  );
  plateDirtSpot.rotation.x = Math.PI / 2 - 0.35;
  plateDirtSpot.position.set(0.01, 0.025, 0.105);
  plateProp.add(plateDirtSpot);
  plateProp.visible = false;
  leftPropGroup.add(plateProp);

  // Left-Hand Colorful Garment Prop (shown during washClothes load/unload & foldClothes)
  const laundryClothProp = new THREE.Group();
  const clothMain = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.065, 0.19),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.88 })
  );
  clothMain.position.set(0.06, 0.01, 0.09);
  laundryClothProp.add(clothMain);
  const clothLayer = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.045, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.88 })
  );
  clothLayer.position.set(0.06, 0.055, 0.085);
  clothLayer.rotation.y = 0.12;
  laundryClothProp.add(clothLayer);
  const clothAccent = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.035, 0.13),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.88 })
  );
  clothAccent.position.set(0.06, 0.09, 0.08);
  laundryClothProp.add(clothAccent);
  laundryClothProp.visible = false;
  leftPropGroup.add(laundryClothProp);

  // Right Arm + Prop Group (Toothbrush + Toothpaste Ribbon!)
  const rightArm = new THREE.Group();
  rightArm.position.set(0.215, 0.44, 0);
  const rightSleeve = makeRoundedLimb(0.055, 0.16, kurtiMat);
  rightSleeve.position.y = -0.1;
  rightArm.add(rightSleeve);
  const rightCuff = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.009, 6, 14), kurtiTrimMat);
  rightCuff.rotation.x = Math.PI / 2;
  rightCuff.position.y = -0.18;
  rightArm.add(rightCuff);
  const rightForearm = makeRoundedLimb(0.045, 0.15, skinMat);
  rightForearm.position.y = -0.25;
  rightArm.add(rightForearm);
  [
    { dy: -0.29, mat: goldMat },
    { dy: -0.305, mat: banglePinkMat },
    { dy: -0.32, mat: goldMat },
  ].forEach(({ dy, mat }) => {
    const bg = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 6, 14), mat);
    bg.rotation.x = Math.PI / 2;
    bg.position.y = dy;
    rightArm.add(bg);
  });
  const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), skinMat);
  rightHand.position.y = -0.36;
  rightArm.add(rightHand);
  bodyGroup.add(rightArm);

  const propGroup = new THREE.Group();
  propGroup.position.set(0, -0.36, 0.04);
  rightArm.add(propGroup);

  const toothbrushProp = new THREE.Group();
  const tbHandle = new THREE.Mesh(
    new THREE.BoxGeometry(0.024, 0.195, 0.018),
    new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.28 })
  );
  tbHandle.position.set(0, 0.07, 0);
  toothbrushProp.add(tbHandle);

  const tbGrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.028, 0.065, 0.022),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.4 })
  );
  tbGrip.position.set(0, 0.03, 0);
  toothbrushProp.add(tbGrip);

  const tbBristles = new THREE.Mesh(
    new THREE.BoxGeometry(0.024, 0.048, 0.028),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 })
  );
  tbBristles.position.set(0, 0.155, -0.014);
  toothbrushProp.add(tbBristles);

  // Swirled Toothpaste Ribbon on Bristles (starts hidden until applied in Step 1!)
  const toothbrushPaste = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.012, 0.034, 6, 10),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x7dd3fc, emissiveIntensity: 0.15, roughness: 0.22 })
  );
  toothbrushPaste.position.set(0, 0.155, -0.033);
  toothbrushPaste.visible = false;
  toothbrushProp.add(toothbrushPaste);

  toothbrushProp.visible = false;
  propGroup.add(toothbrushProp);

  // Cooking Spatula Prop (right hand)
  const spatulaProp = new THREE.Group();
  const spHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.016, 0.16, 8),
    new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.6 })
  );
  spHandle.rotation.x = Math.PI / 2;
  spHandle.position.set(0, 0, 0.06);
  spatulaProp.add(spHandle);
  const spNeck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, 0.14, 8),
    silverMat
  );
  spNeck.rotation.x = Math.PI / 2;
  spNeck.position.set(0, 0, 0.2);
  spatulaProp.add(spNeck);
  const spBlade = new THREE.Mesh(
    new THREE.BoxGeometry(0.085, 0.01, 0.105),
    silverMat
  );
  spBlade.position.set(0, -0.01, 0.31);
  spBlade.rotation.x = 0.24;
  spatulaProp.add(spBlade);
  spatulaProp.visible = false;
  propGroup.add(spatulaProp);

  // Dishwashing Sponge Prop + White Soap Suds Foam (right hand)
  const spongeProp = new THREE.Group();
  const spFoam = new THREE.Mesh(
    new THREE.BoxGeometry(0.088, 0.042, 0.115),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.85 })
  );
  spFoam.position.set(0, 0.015, 0.045);
  spongeProp.add(spFoam);
  const spScrub = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.014, 0.117),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.92 })
  );
  spScrub.position.set(0, -0.012, 0.045);
  spongeProp.add(spScrub);
  const spongeFoam = new THREE.Group();
  const spongeSudsMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
  [
    [-0.03, 0.04, 0.03, 0.02],
    [0.028, 0.042, 0.055, 0.022],
    [0.0, 0.048, 0.04, 0.018],
    [0.015, 0.035, 0.08, 0.016],
  ].forEach(([fx, fy, fz, fr]) => {
    const bub = new THREE.Mesh(new THREE.SphereGeometry(fr, 7, 7), spongeSudsMat);
    bub.position.set(fx, fy, fz);
    spongeFoam.add(bub);
  });
  spongeProp.add(spongeFoam);
  spongeProp.visible = false;
  propGroup.add(spongeProp);

  // Liquid Detergent Bottle Prop (right hand during washing machine Step 2)
  const detergentBottleProp = new THREE.Group();
  const detBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.095, 0.16, 0.065),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.3 })
  );
  detBody.position.set(0, 0.02, 0.04);
  detergentBottleProp.add(detBody);
  const detCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.025, 0.035, 10),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 })
  );
  detCap.position.set(0, 0.115, 0.04);
  detergentBottleProp.add(detCap);
  const detStream = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.012, 0.11, 8),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.85 })
  );
  detStream.position.set(0, 0.175, 0.05);
  detergentBottleProp.add(detStream);
  detergentBottleProp.rotation.x = 0.85;
  detergentBottleProp.visible = false;
  propGroup.add(detergentBottleProp);

  // Detailed Upright Cyclone Vacuum Cleaner + Swirling Dust Cup + Suction Cone (right hand)
  const vacuumProp = new THREE.Group();
  const vacGrip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.036, 0.18, 10),
    new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.3, metalness: 0.2 })
  );
  vacGrip.rotation.x = Math.PI / 2 - 0.35;
  vacGrip.position.set(0, -0.02, 0.07);
  vacuumProp.add(vacGrip);
  const vacDustCup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.064, 0.058, 0.16, 14),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, roughness: 0.18 })
  );
  vacDustCup.rotation.x = Math.PI / 2 - 0.35;
  vacDustCup.position.set(0, -0.06, 0.14);
  vacuumProp.add(vacDustCup);

  const vacuumDustSwirl = new THREE.Group();
  vacuumDustSwirl.position.set(0, -0.06, 0.14);
  vacuumDustSwirl.rotation.x = Math.PI / 2 - 0.35;
  const swirlMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 });
  for (let i = 0; i < 6; i++) {
    const speck = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 6), swirlMat);
    const a = (i / 6) * Math.PI * 2;
    speck.position.set(Math.cos(a) * 0.032, -0.04 + (i % 3) * 0.04, Math.sin(a) * 0.032);
    vacuumDustSwirl.add(speck);
  }
  vacuumProp.add(vacuumDustSwirl);

  const vacWand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.84, 10),
    silverMat
  );
  vacWand.rotation.x = Math.PI / 2 - 0.45;
  vacWand.position.set(0, -0.34, 0.46);
  vacuumProp.add(vacWand);
  const vacHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.07, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x0891b2, roughness: 0.35, metalness: 0.25 })
  );
  vacHead.position.set(0, -0.58, 0.78);
  vacuumProp.add(vacHead);
  [-0.19, 0.19].forEach((wx) => {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.048, 0.026, 10),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 })
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(wx, -0.59, 0.74);
    vacuumProp.add(wheel);
  });
  const vacBumper = new THREE.Mesh(
    new THREE.BoxGeometry(0.37, 0.024, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.4 })
  );
  vacBumper.position.set(0, -0.59, 0.865);
  vacuumProp.add(vacBumper);
  const vacHeadlight = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.018, 0.015),
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 1.4 })
  );
  vacHeadlight.position.set(0, -0.56, 0.87);
  vacuumProp.add(vacHeadlight);
  const vacuumSuctionCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.28, 12, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  vacuumSuctionCone.position.set(0, -0.66, 0.82);
  vacuumProp.add(vacuumSuctionCone);

  vacuumProp.visible = false;
  propGroup.add(vacuumProp);

  // Dining Stainless Steel Spoon + Curry Morsel (right hand during eat!)
  const spoonProp = new THREE.Group();
  const spnStem = new THREE.Mesh(
    new THREE.BoxGeometry(0.014, 0.008, 0.14),
    silverMat
  );
  spnStem.position.set(0, 0.01, 0.05);
  spoonProp.add(spnStem);
  const spnBowl = new THREE.Mesh(
    new THREE.SphereGeometry(0.024, 10, 8),
    silverMat
  );
  spnBowl.scale.set(0.85, 0.35, 1.3);
  spnBowl.position.set(0, 0.01, 0.13);
  spoonProp.add(spnBowl);
  const spnRice = new THREE.Mesh(
    new THREE.SphereGeometry(0.018, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 })
  );
  spnRice.position.set(0, 0.018, 0.13);
  spoonProp.add(spnRice);
  spoonProp.visible = false;
  propGroup.add(spoonProp);

  // TV Remote Control with Glowing Red IR Blaster & Buttons (right hand during watchTV!)
  const remoteProp = new THREE.Group();
  const remBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.048, 0.022, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.15 })
  );
  remBody.position.set(0, 0.01, 0.06);
  remoteProp.add(remBody);
  const remPowerBtn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.007, 0.007, 0.008, 8),
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.9 })
  );
  remPowerBtn.position.set(-0.01, 0.022, 0.115);
  remoteProp.add(remPowerBtn);
  const remDpad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.008, 10),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 })
  );
  remDpad.position.set(0, 0.022, 0.078);
  remoteProp.add(remDpad);
  remoteProp.visible = false;
  propGroup.add(remoteProp);

  // Mango Juice / Chai Cup Prop (left hand during watchTV / eat)
  const drinkCupProp = new THREE.Group();
  const cupWall = new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.03, 0.095, 12),
    new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.2, transparent: true, opacity: 0.72 })
  );
  cupWall.position.set(0, 0.03, 0.05);
  drinkCupProp.add(cupWall);
  const mangoFill = new THREE.Mesh(
    new THREE.CylinderGeometry(0.034, 0.027, 0.072, 12),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25 })
  );
  mangoFill.position.set(0, 0.022, 0.05);
  drinkCupProp.add(mangoFill);
  const straw = new THREE.Mesh(
    new THREE.CylinderGeometry(0.004, 0.004, 0.085, 6),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.4 })
  );
  straw.rotation.z = -0.22;
  straw.position.set(0.012, 0.078, 0.05);
  drinkCupProp.add(straw);
  drinkCupProp.visible = false;
  leftPropGroup.add(drinkCupProp);

  // Legs, Silver Anklets (Payal) & Strapped Sandals
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.095, -0.17, 0);
  const leftLegMesh = makeRoundedLimb(0.064, 0.42, pantsMat);
  leftLegMesh.position.y = -0.26;
  leftLeg.add(leftLegMesh);
  const leftAnklet = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.008, 6, 14), silverMat);
  leftAnklet.rotation.x = Math.PI / 2;
  leftAnklet.position.y = -0.49;
  leftLeg.add(leftAnklet);
  const leftShoe = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.06, 0.2), shoeMat);
  leftShoe.position.set(0, -0.54, 0.035);
  leftLeg.add(leftShoe);
  const leftStrap = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.02, 0.06), goldMat);
  leftStrap.position.set(0, -0.508, 0.05);
  leftLeg.add(leftStrap);
  bodyGroup.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.095, -0.17, 0);
  const rightLegMesh = makeRoundedLimb(0.064, 0.42, pantsMat);
  rightLegMesh.position.y = -0.26;
  rightLeg.add(rightLegMesh);
  const rightAnklet = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.008, 6, 14), silverMat);
  rightAnklet.rotation.x = Math.PI / 2;
  rightAnklet.position.y = -0.49;
  rightLeg.add(rightAnklet);
  const rightShoe = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.06, 0.2), shoeMat);
  rightShoe.position.set(0, -0.54, 0.035);
  rightLeg.add(rightShoe);
  const rightStrap = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.02, 0.06), goldMat);
  rightStrap.position.set(0, -0.508, 0.05);
  rightLeg.add(rightStrap);
  bodyGroup.add(rightLeg);

  return {
    root,
    bodyGroup,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    outfitParts: [torso, waist, skirt, leftSleeve, rightSleeve],
    propGroup,
    toothbrushProp,
    toothbrushPaste,
    toothpasteTubeProp,
    pasteStream,
    foamBubbles,
    spatulaProp,
    spongeProp,
    spongeFoam,
    plateProp,
    plateDirtSpot,
    vacuumProp,
    vacuumDustSwirl,
    vacuumSuctionCone,
    laundryClothProp,
    detergentBottleProp,
    spoonProp,
    remoteProp,
    drinkCupProp,
    eyelids,
  };
}

export function applyPurnimaOutfit(
  rig: CharacterRig,
  outfit: 'simple' | 'stylish' | 'luxury'
) {
  const palette = {
    simple: { main: 0xf43f5e, rough: 0.65, metal: 0.06 },
    stylish: { main: 0x8b5cf6, rough: 0.48, metal: 0.16 },
    luxury: { main: 0x0ea5e9, rough: 0.32, metal: 0.38 },
  }[outfit];

  rig.outfitParts.forEach((m) => {
    const mat = m.material as THREE.MeshStandardMaterial;
    mat.color.setHex(palette.main);
    mat.roughness = palette.rough;
    mat.metalness = palette.metal;
  });
}

export function animatePurnima(
  rig: CharacterRig,
  action: PurnimaAction,
  elapsed: number,
  moveSpeed: number,
  pasteProgress = 1,
  choreStep = 0,
  tapBurst = 0
) {
  rig.bodyGroup.rotation.set(0, 0, 0);
  rig.bodyGroup.position.y = 0.84;
  rig.head.rotation.set(0, 0, 0);
  rig.leftArm.rotation.set(0, 0, 0);
  rig.rightArm.rotation.set(0, 0, 0);

  if (rig.toothbrushProp) {
    rig.toothbrushProp.visible = action === 'applyToothpaste' || action === 'brush';
    rig.toothbrushProp.rotation.set(0, 0, 0);
  }
  if (rig.spatulaProp) {
    rig.spatulaProp.visible = action === 'cook';
  }
  if (rig.spongeProp) {
    rig.spongeProp.visible = action === 'washDishes';
  }
  if (rig.spongeFoam) {
    rig.spongeFoam.visible = action === 'washDishes';
    if (rig.spongeFoam.visible) {
      rig.spongeFoam.scale.setScalar(1 + Math.sin(elapsed * 12) * 0.14);
    }
  }
  if (rig.plateProp) {
    rig.plateProp.visible = action === 'washDishes';
  }
  if (rig.plateDirtSpot) {
    rig.plateDirtSpot.visible = action === 'washDishes' && tapBurst < 0.35;
  }
  if (rig.vacuumProp) {
    rig.vacuumProp.visible = action === 'clean';
  }
  if (rig.vacuumDustSwirl) {
    rig.vacuumDustSwirl.rotation.y = elapsed * (tapBurst > 0 ? 22 : 10);
  }
  if (rig.vacuumSuctionCone) {
    rig.vacuumSuctionCone.visible = action === 'clean';
    const suctionPulse = 0.9 + Math.sin(elapsed * 14) * 0.12 + tapBurst * 0.35;
    rig.vacuumSuctionCone.scale.set(suctionPulse, 1, suctionPulse);
  }
  if (rig.laundryClothProp) {
    rig.laundryClothProp.visible =
      action === 'foldClothes' ||
      (action === 'washClothes' && (choreStep === 0 || choreStep >= 3));
  }
  if (rig.detergentBottleProp) {
    rig.detergentBottleProp.visible = action === 'washClothes' && choreStep === 1;
  }
  if (rig.spoonProp) {
    rig.spoonProp.visible = action === 'eat' && choreStep < 3;
  }
  if (rig.remoteProp) {
    rig.remoteProp.visible = action === 'watchTV' && choreStep < 2;
  }
  if (rig.drinkCupProp) {
    rig.drinkCupProp.visible =
      (action === 'watchTV' && choreStep >= 1) ||
      (action === 'eat' && choreStep >= 2);
  }
  if (rig.toothpasteTubeProp) {
    rig.toothpasteTubeProp.visible = action === 'applyToothpaste';
  }
  if (rig.pasteStream) {
    rig.pasteStream.visible = action === 'applyToothpaste';
  }
  if (rig.toothbrushPaste) {
    if (action === 'applyToothpaste') {
      rig.toothbrushPaste.visible = pasteProgress > 0.05;
      const sc = Math.max(0.2, Math.min(1.0, pasteProgress));
      rig.toothbrushPaste.scale.set(sc, sc, sc);
    } else if (action === 'brush') {
      rig.toothbrushPaste.visible = true;
      rig.toothbrushPaste.scale.set(1, 1, 1);
    } else {
      rig.toothbrushPaste.visible = false;
    }
  }
  if (rig.foamBubbles) {
    rig.foamBubbles.visible = action === 'brush' || action === 'washFace';
    if (rig.foamBubbles.visible) {
      const bubblePulse = 1 + Math.sin(elapsed * 12) * 0.14;
      rig.foamBubbles.scale.setScalar(bubblePulse);
    }
  }

  // Subtle natural blinking every ~4 seconds
  if (rig.eyelids) {
    const blinkCycle = elapsed % 4.2;
    const isBlinking = blinkCycle > 4.05 || action === 'sleep';
    rig.eyelids.forEach((lid) => {
      lid.scale.y = isBlinking ? 1.9 : 1.2;
    });
  }

  if (action === 'applyToothpaste') {
    // Step 1: Holds toothbrush horizontally in front with right hand, squeezes toothpaste tube from above with left hand!
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;

    rig.rightArm.rotation.x = -1.25;
    rig.rightArm.rotation.z = -0.36;
    rig.rightArm.rotation.y = -0.25;
    if (rig.toothbrushProp) {
      rig.toothbrushProp.rotation.x = -0.6;
      rig.toothbrushProp.rotation.z = 0.45;
    }

    const squeezePulse = Math.sin(elapsed * 8) * 0.08;
    rig.leftArm.rotation.x = -1.55 + squeezePulse;
    rig.leftArm.rotation.z = 0.44;
    rig.leftArm.rotation.y = 0.18;

    rig.head.rotation.x = 0.24;
    rig.head.rotation.y = Math.sin(elapsed * 2.5) * 0.05;
  } else if (action === 'brush') {
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    rig.leftArm.rotation.x = -0.35;
    rig.leftArm.rotation.z = 0.16;

    rig.rightArm.rotation.x = -2.14 + Math.sin(elapsed * 16) * 0.13;
    rig.rightArm.rotation.z = -0.42 + Math.cos(elapsed * 16) * 0.16;
    rig.rightArm.rotation.y = -0.28;
    rig.head.rotation.y = Math.sin(elapsed * 7) * 0.09;
    rig.head.rotation.x = 0.04;
  } else if (action === 'washFace') {
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    const rub = Math.sin(elapsed * 10) * 0.18;
    rig.leftArm.rotation.x = -1.95 + rub;
    rig.leftArm.rotation.z = 0.34;
    rig.rightArm.rotation.x = -1.95 - rub;
    rig.rightArm.rotation.z = -0.34;
    rig.head.rotation.x = 0.15 + Math.sin(elapsed * 5) * 0.05;
  } else if (action === 'washDishes') {
    // Left hand holds ceramic plate under running faucet; right hand scrubs briskly with bubbly yellow/green sponge!
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    rig.leftArm.rotation.x = -1.22;
    rig.leftArm.rotation.z = 0.32;
    rig.leftArm.rotation.y = 0.26;

    const scrubSpeed = tapBurst > 0 ? 18 : 11;
    rig.rightArm.rotation.x = -1.26 + Math.sin(elapsed * scrubSpeed) * 0.18;
    rig.rightArm.rotation.z = -0.35 + Math.cos(elapsed * scrubSpeed) * 0.2;
    rig.rightArm.rotation.y = -0.28;
    rig.head.rotation.x = 0.22;
    rig.head.rotation.y = Math.sin(elapsed * 3.2) * 0.06;
  } else if (action === 'cook') {
    // Left hand steadies pan & gently tosses on tap; right hand stirs sizzling pan food with spatula!
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    rig.leftArm.rotation.x = -0.96 - tapBurst * 0.18;
    rig.leftArm.rotation.z = 0.22;

    const stirFreq = tapBurst > 0 ? 12 : 7.5;
    rig.rightArm.rotation.x = -1.08 + Math.sin(elapsed * stirFreq) * 0.22;
    rig.rightArm.rotation.z = -0.2 + Math.cos(elapsed * stirFreq) * 0.24;
    rig.rightArm.rotation.y = -0.2;
    rig.bodyGroup.rotation.x = 0.07;
    rig.head.rotation.x = 0.18;
    rig.head.rotation.y = Math.sin(elapsed * 2.6) * 0.08;
  } else if (action === 'washClothes') {
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    if (choreStep === 0 || choreStep >= 3) {
      // Leaning gently into the open glass door to load/unload colorful garments
      rig.bodyGroup.position.y = 0.72;
      rig.bodyGroup.rotation.x = 0.24;
      const reach = Math.sin(elapsed * 5.2) * 0.14;
      rig.leftArm.rotation.x = -1.16 + reach;
      rig.leftArm.rotation.z = 0.24;
      rig.rightArm.rotation.x = -0.96 - reach * 0.7;
      rig.rightArm.rotation.z = -0.22;
      rig.head.rotation.x = 0.18;
    } else if (choreStep === 1) {
      // Pouring liquid detergent bottle into the washer dispenser drawer
      rig.bodyGroup.position.y = 0.81;
      rig.bodyGroup.rotation.x = 0.1;
      rig.leftArm.rotation.x = -0.78;
      rig.leftArm.rotation.z = 0.18;
      rig.rightArm.rotation.x = -1.32 + Math.sin(elapsed * 7) * 0.1;
      rig.rightArm.rotation.z = -0.32;
      rig.head.rotation.x = 0.16;
    } else {
      // Operating spin cycle dial & watching clothes tumble with suds
      rig.bodyGroup.position.y = 0.83;
      rig.leftArm.rotation.x = -0.45;
      rig.leftArm.rotation.z = 0.16;
      rig.rightArm.rotation.x = -0.96 + Math.sin(elapsed * 9) * (tapBurst > 0 ? 0.18 : 0.05);
      rig.rightArm.rotation.z = -0.18;
      rig.head.rotation.x = 0.2;
      rig.head.rotation.y = Math.sin(elapsed * 3) * 0.08;
    }
  } else if (action === 'foldClothes') {
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    const foldWave = Math.sin(elapsed * 6.5);
    rig.bodyGroup.rotation.x = 0.1;
    rig.leftArm.rotation.x = -1.12 + foldWave * 0.16;
    rig.leftArm.rotation.z = 0.26 + Math.cos(elapsed * 6.5) * 0.1;
    rig.rightArm.rotation.x = -1.12 - foldWave * 0.16;
    rig.rightArm.rotation.z = -0.26 - Math.cos(elapsed * 6.5) * 0.1;
    rig.head.rotation.x = 0.22;
  } else if (action === 'wash') {
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    rig.leftArm.rotation.x = -0.65;
    rig.rightArm.rotation.x = -0.75 + Math.sin(elapsed * 8) * 0.25;
    rig.rightArm.rotation.z = -0.15 + Math.cos(elapsed * 8) * 0.15;
    rig.head.rotation.x = 0.15;
  } else if (action === 'clean') {
    // Pushes & sweeps upright vacuum cleaner back-and-forth across each messy dust pile!
    const sweep = Math.sin(elapsed * (tapBurst > 0 ? 10 : 6.2));
    rig.leftLeg.rotation.x = sweep * 0.18;
    rig.rightLeg.rotation.x = -sweep * 0.18;
    rig.rightArm.rotation.x = -0.64 + sweep * 0.34;
    rig.rightArm.rotation.z = -0.1 + Math.cos(elapsed * 3.4) * 0.16;
    rig.leftArm.rotation.x = -0.45 + sweep * 0.18;
    rig.leftArm.rotation.z = 0.15;
    rig.bodyGroup.rotation.x = 0.16;
    rig.bodyGroup.position.y = 0.82 + Math.abs(sweep) * 0.03;
    rig.head.rotation.x = 0.26;
  } else if (action === 'tiktok') {
    // Expressive energetic creator dance & pose transitions for TikTok recording!
    const beat = elapsed * 5.8;
    rig.leftLeg.rotation.x = Math.sin(beat) * 0.24;
    rig.rightLeg.rotation.x = -Math.sin(beat) * 0.24;
    rig.bodyGroup.position.y = 0.84 + Math.abs(Math.sin(beat)) * 0.06;
    rig.bodyGroup.rotation.z = Math.sin(beat * 0.5) * 0.08;
    rig.leftArm.rotation.x = -1.15 + Math.sin(beat) * 0.45;
    rig.leftArm.rotation.z = 0.52 + Math.cos(beat) * 0.28;
    rig.rightArm.rotation.x = -1.35 + Math.cos(beat) * 0.45;
    rig.rightArm.rotation.z = -0.52 - Math.sin(beat) * 0.28;
    rig.head.rotation.z = Math.sin(beat * 0.5) * 0.14;
    rig.head.rotation.y = Math.sin(beat * 0.75) * 0.15;
  } else if (action === 'walk' || action === 'run') {
    const freq = action === 'run' ? 12 : 8;
    const amp = action === 'run' ? 0.82 : 0.52;
    const phase = elapsed * freq;
    rig.leftLeg.rotation.x = Math.sin(phase) * amp;
    rig.rightLeg.rotation.x = -Math.sin(phase) * amp;
    rig.leftArm.rotation.x = -Math.sin(phase) * amp * 0.8;
    rig.rightArm.rotation.x = Math.sin(phase) * amp * 0.8;
    rig.bodyGroup.position.y = 0.84 + Math.abs(Math.sin(phase)) * 0.045;
    rig.bodyGroup.rotation.x = action === 'run' ? 0.1 : 0.04;
  } else if (action === 'feed') {
    rig.leftArm.rotation.x = -0.4;
    rig.rightArm.rotation.x = -0.8 + Math.sin(elapsed * 7) * 0.3;
    rig.bodyGroup.rotation.x = 0.2;
  } else if (action === 'eat') {
    // Sitting upright in dining chair enjoying hot Indian thali & sipping mango drink
    rig.leftLeg.rotation.x = -1.16;
    rig.rightLeg.rotation.x = -1.16;
    rig.bodyGroup.position.y = 0.62;
    rig.bodyGroup.rotation.x = 0.05;
    const biteLift = tapBurst > 0 ? Math.sin(elapsed * 14) * 0.42 : Math.sin(elapsed * 4.8) * 0.28;
    rig.rightArm.rotation.x = -1.12 + biteLift;
    rig.rightArm.rotation.z = -0.18;
    rig.rightArm.rotation.y = -0.2;
    if (choreStep >= 2) {
      // Sip mango drink / water glass on toast step
      rig.leftArm.rotation.x = -1.32 - tapBurst * 0.25;
      rig.leftArm.rotation.z = 0.24;
      rig.leftArm.rotation.y = 0.16;
    } else {
      rig.leftArm.rotation.x = -0.72;
      rig.leftArm.rotation.z = 0.18;
    }
    rig.head.rotation.x = 0.14 + Math.sin(elapsed * 6.5) * 0.05;
    rig.head.rotation.y = Math.sin(elapsed * 2.1) * 0.08;
  } else if (action === 'watchTV') {
    // Relaxed seated pose on living room sofa pointing remote at TV / sipping mango shake
    rig.leftLeg.rotation.x = -1.24;
    rig.rightLeg.rotation.x = -1.24;
    rig.bodyGroup.position.y = 0.58;
    rig.bodyGroup.rotation.x = -0.06;
    if (choreStep < 2) {
      rig.rightArm.rotation.x = -1.08 + tapBurst * 0.22;
      rig.rightArm.rotation.z = -0.1;
    } else {
      rig.rightArm.rotation.x = -0.45;
      rig.rightArm.rotation.z = -0.18;
    }
    if (choreStep >= 1) {
      rig.leftArm.rotation.x = -1.26 - (choreStep >= 2 ? tapBurst * 0.24 : 0);
      rig.leftArm.rotation.z = 0.22;
    } else {
      rig.leftArm.rotation.x = -0.42;
      rig.leftArm.rotation.z = 0.16;
    }
    rig.head.rotation.x = -0.04 + Math.sin(elapsed * 1.6) * 0.03;
    rig.head.rotation.y = Math.sin(elapsed * 1.4) * 0.09;
  } else if (action === 'sleep') {
    rig.bodyGroup.rotation.x = -Math.PI / 2;
    rig.bodyGroup.position.y = 0.55;
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
  } else {
    const sway = Math.sin(elapsed * 2.2) * 0.03;
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    rig.leftArm.rotation.x = sway;
    rig.rightArm.rotation.x = -sway;
    rig.leftArm.rotation.z = -0.06;
    rig.rightArm.rotation.z = 0.06;
    rig.head.rotation.y = Math.sin(elapsed * 0.9) * 0.08;
    if (moveSpeed > 0.1) {
      rig.bodyGroup.position.y = 0.84 + Math.abs(Math.sin(elapsed * 8)) * 0.03;
    }
  }
}

export function createUmeshRig(): CharacterRig {
  const root = new THREE.Group();
  // Compact cute height (~1.46m), slightly taller than Purnima
  root.scale.setScalar(0.81);

  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0.88;
  root.add(bodyGroup);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe8b290, roughness: 0.58, metalness: 0.02 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.45, metalness: 0.1 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.58, metalness: 0.06 });
  const collarMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.52 });
  const tieMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.38, metalness: 0.15 });
  const beltMat = new THREE.MeshStandardMaterial({ color: 0x271c15, roughness: 0.38, metalness: 0.25 });
  const buckleMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.85 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7, metalness: 0.05 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.3, metalness: 0.2 });
  const watchMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.9 });

  // Torso + Shirt Placket Buttons + Collar + Belt & Gold Buckle + Tie
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.54, 0.24), shirtMat);
  torso.position.y = 0.28;
  torso.castShadow = true;
  bodyGroup.add(torso);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.135, 0.065, 12), collarMat);
  collar.position.y = 0.55;
  bodyGroup.add(collar);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.052, 0.25), beltMat);
  belt.position.y = 0.02;
  bodyGroup.add(belt);

  const beltBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.045, 0.02), buckleMat);
  beltBuckle.position.set(0, 0.02, 0.128);
  bodyGroup.add(beltBuckle);

  const tie = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.32, 4), tieMat);
  tie.position.set(0, 0.28, 0.134);
  tie.rotation.z = Math.PI;
  bodyGroup.add(tie);

  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.078, 0.02), collarMat);
  pocket.position.set(0.105, 0.37, 0.124);
  bodyGroup.add(pocket);

  const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 6), buckleMat);
  pen.position.set(0.12, 0.42, 0.13);
  bodyGroup.add(pen);

  // Cute Expressive Head with Ears, Hair Quiff, Eyes + Catchlights, Brows & Warm Smile
  const head = new THREE.Group();
  head.position.y = 0.73;
  bodyGroup.add(head);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.235, 24, 20), skinMat);
  headMesh.castShadow = true;
  head.add(headMesh);

  [-0.228, 0.228].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), skinMat);
    ear.position.set(ex, -0.01, 0);
    ear.scale.set(0.58, 1.0, 0.7);
    head.add(ear);
  });

  const hairTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.248, 18, 16, 0, Math.PI * 2, 0, Math.PI * 0.54),
    hairMat
  );
  hairTop.rotation.x = -0.24;
  head.add(hairTop);

  const hairQuiff = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), hairMat);
  hairQuiff.position.set(0, 0.185, 0.12);
  hairQuiff.scale.set(1.3, 0.55, 0.8);
  head.add(hairQuiff);

  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const irisMat = new THREE.MeshBasicMaterial({ color: 0x3b1e0a });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111116 });
  const catchMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const blushMat = new THREE.MeshBasicMaterial({ color: 0xfda4af });
  const smileMat = new THREE.MeshBasicMaterial({ color: 0x9f1239 });

  [-0.082, 0.082].forEach((ex) => {
    const ew = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), eyeWhiteMat);
    ew.position.set(ex, 0.018, 0.205);
    ew.scale.set(1.06, 1.12, 0.48);
    head.add(ew);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), irisMat);
    iris.position.set(ex, 0.018, 0.219);
    head.add(iris);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 10), eyeMat);
    eye.position.set(ex, 0.018, 0.226);
    head.add(eye);

    const catchlight = new THREE.Mesh(new THREE.SphereGeometry(0.007, 6, 6), catchMat);
    catchlight.position.set(ex + 0.008, 0.028, 0.233);
    head.add(catchlight);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.015, 0.018), hairMat);
    brow.position.set(ex, 0.072, 0.214);
    head.add(brow);

    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), blushMat);
    cheek.position.set(ex * 1.45, -0.038, 0.195);
    cheek.scale.set(1.2, 0.65, 0.35);
    head.add(cheek);
  });

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), skinMat);
  nose.position.set(0, -0.015, 0.238);
  head.add(nose);

  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.01, 6, 14, Math.PI), smileMat);
  smile.position.set(0, -0.056, 0.215);
  smile.rotation.z = Math.PI;
  head.add(smile);

  // Arms + Sleeve Cuffs + Wristwatch
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.26, 0.49, 0);
  const leftSleeve = makeRoundedLimb(0.062, 0.17, shirtMat);
  leftSleeve.position.y = -0.11;
  leftArm.add(leftSleeve);
  const leftForearm = makeRoundedLimb(0.052, 0.16, skinMat);
  leftForearm.position.y = -0.27;
  leftArm.add(leftForearm);
  const watch = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.011, 6, 14), watchMat);
  watch.rotation.x = Math.PI / 2;
  watch.position.y = -0.31;
  leftArm.add(watch);
  const watchDial = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 10), collarMat);
  watchDial.rotation.z = Math.PI / 2;
  watchDial.position.set(-0.056, -0.31, 0);
  leftArm.add(watchDial);
  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), skinMat);
  leftHand.position.y = -0.38;
  leftArm.add(leftHand);

  // Umesh Left-Hand Prop: Stacked 3-Tier Stainless Steel Tiffin Lunchbox
  const uLeftPropGroup = new THREE.Group();
  uLeftPropGroup.position.set(0, -0.39, 0.03);
  leftArm.add(uLeftPropGroup);

  const tiffinProp = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.85 });
  const tiffinStrapMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.5 });
  for (let tier = 0; tier < 3; tier++) {
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.052, 14), steelMat);
    can.position.y = -0.17 + tier * 0.054;
    tiffinProp.add(can);
  }
  const tiffinLid = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.016, 14), steelMat);
  tiffinLid.position.y = -0.032;
  tiffinProp.add(tiffinLid);
  const tiffinStrapL = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.19, 0.014), tiffinStrapMat);
  tiffinStrapL.position.set(-0.07, -0.11, 0);
  tiffinProp.add(tiffinStrapL);
  const tiffinStrapR = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.19, 0.014), tiffinStrapMat);
  tiffinStrapR.position.set(0.07, -0.11, 0);
  tiffinProp.add(tiffinStrapR);
  const tiffinHandle = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.008, 6, 12, Math.PI), tiffinStrapMat);
  tiffinHandle.position.y = -0.01;
  tiffinProp.add(tiffinHandle);
  tiffinProp.visible = false;
  uLeftPropGroup.add(tiffinProp);

  bodyGroup.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.26, 0.49, 0);
  const rightSleeve = makeRoundedLimb(0.062, 0.17, shirtMat);
  rightSleeve.position.y = -0.11;
  rightArm.add(rightSleeve);
  const rightForearm = makeRoundedLimb(0.052, 0.16, skinMat);
  rightForearm.position.y = -0.27;
  rightArm.add(rightForearm);
  const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), skinMat);
  rightHand.position.y = -0.38;
  rightArm.add(rightHand);
  bodyGroup.add(rightArm);

  const propGroup = new THREE.Group();
  propGroup.position.set(0, -0.38, 0.05);
  rightArm.add(propGroup);

  // Umesh Right-Hand Prop 1: Leather Office Briefcase
  const briefcaseProp = new THREE.Group();
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x5c2d16, roughness: 0.48, metalness: 0.1 });
  const caseBody = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.24, 0.34), leatherMat);
  caseBody.position.set(0.03, -0.14, 0);
  briefcaseProp.add(caseBody);
  const caseHandle = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.01, 6, 12, Math.PI), beltMat);
  caseHandle.rotation.y = Math.PI / 2;
  caseHandle.position.set(0.03, -0.015, 0);
  briefcaseProp.add(caseHandle);
  const caseClasp = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.03, 0.045), buckleMat);
  caseClasp.position.set(0.03, -0.08, 0);
  briefcaseProp.add(caseClasp);
  briefcaseProp.visible = false;
  propGroup.add(briefcaseProp);

  // Umesh Right-Hand Prop 2: Salary Cash Bundle for Purnima
  const cashProp = new THREE.Group();
  const billMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 });
  const cashStack = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.038, 0.18), billMat);
  cashStack.position.set(0, 0.01, 0.08);
  cashProp.add(cashStack);
  const cashBand = new THREE.Mesh(new THREE.BoxGeometry(0.114, 0.042, 0.036), buckleMat);
  cashBand.position.set(0, 0.01, 0.08);
  cashProp.add(cashBand);
  cashProp.visible = false;
  propGroup.add(cashProp);

  // Legs & Loafers
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.105, -0.04, 0);
  const leftLegMesh = makeRoundedLimb(0.072, 0.46, pantsMat);
  leftLegMesh.position.y = -0.32;
  leftLeg.add(leftLegMesh);
  const leftShoe = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.075, 0.21), shoeMat);
  leftShoe.position.set(0, -0.61, 0.038);
  leftLeg.add(leftShoe);
  bodyGroup.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.105, -0.04, 0);
  const rightLegMesh = makeRoundedLimb(0.072, 0.46, pantsMat);
  rightLegMesh.position.y = -0.32;
  rightLeg.add(rightLegMesh);
  const rightShoe = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.075, 0.21), shoeMat);
  rightShoe.position.set(0, -0.61, 0.038);
  rightLeg.add(rightShoe);
  bodyGroup.add(rightLeg);

  return {
    root,
    bodyGroup,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    outfitParts: [torso, leftSleeve, rightSleeve],
    officeParts: [tie, pocket, pen, collar],
    sleepwearParts: [leftLegMesh, rightLegMesh],
    propGroup,
    tiffinProp,
    briefcaseProp,
    cashProp,
  };
}

export function setUmeshOutfit(rig: CharacterRig, mode: 'office' | 'sleepwear') {
  const isSleep = mode === 'sleepwear';
  rig.outfitParts.forEach((m) => {
    (m.material as THREE.MeshStandardMaterial).color.setHex(isSleep ? 0x38bdf8 : 0x2563eb);
  });
  rig.sleepwearParts?.forEach((m) => {
    (m.material as THREE.MeshStandardMaterial).color.setHex(isSleep ? 0x0284c7 : 0x1e293b);
  });
  rig.officeParts?.forEach((m) => {
    m.visible = !isSleep;
  });
}

export function animateUmesh(
  rig: CharacterRig,
  mode: UmeshAnimMode,
  elapsed: number,
  props?: { tiffin?: boolean; briefcase?: boolean; cash?: boolean }
) {
  rig.bodyGroup.rotation.set(0, 0, 0);
  rig.bodyGroup.position.y = 0.88;
  rig.head.rotation.set(0, 0, 0);
  rig.leftArm.rotation.set(0, 0, 0);
  rig.rightArm.rotation.set(0, 0, 0);

  const showTiffin = Boolean(props?.tiffin);
  const showBriefcase = Boolean(props?.briefcase);
  const showCash = Boolean(props?.cash);

  if (rig.tiffinProp) rig.tiffinProp.visible = showTiffin;
  if (rig.briefcaseProp) rig.briefcaseProp.visible = showBriefcase;
  if (rig.cashProp) rig.cashProp.visible = showCash;

  if (mode === 'walk') {
    const phase = elapsed * 7.5;
    rig.leftLeg.rotation.x = Math.sin(phase) * 0.52;
    rig.rightLeg.rotation.x = -Math.sin(phase) * 0.52;
    rig.leftArm.rotation.x = showTiffin ? -0.18 + Math.sin(phase) * 0.1 : -Math.sin(phase) * 0.45;
    rig.rightArm.rotation.x = showBriefcase ? -0.15 + Math.cos(phase) * 0.1 : Math.sin(phase) * 0.45;
    rig.bodyGroup.position.y = 0.88 + Math.abs(Math.sin(phase)) * 0.04;
  } else if (mode === 'getReady') {
    // Adjusting tie/collar & checking watch before breakfast
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    rig.rightArm.rotation.x = -1.55 + Math.sin(elapsed * 5.5) * 0.14;
    rig.rightArm.rotation.z = -0.34;
    rig.leftArm.rotation.x = -0.82;
    rig.leftArm.rotation.z = 0.24;
    rig.head.rotation.x = 0.1;
    rig.head.rotation.y = Math.sin(elapsed * 2.2) * 0.1;
  } else if (mode === 'giveMoney') {
    // Extends arm warmly to hand salary cash bundle to Purnima
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    rig.rightArm.rotation.x = -1.16 + Math.sin(elapsed * 4.5) * 0.07;
    rig.rightArm.rotation.z = -0.12;
    rig.leftArm.rotation.x = -0.25;
    rig.leftArm.rotation.z = 0.12;
    rig.head.rotation.x = 0.06;
  } else if (mode === 'eat') {
    rig.leftLeg.rotation.x = -1.16;
    rig.rightLeg.rotation.x = -1.16;
    rig.bodyGroup.position.y = 0.63;
    rig.rightArm.rotation.x = -0.95 + Math.sin(elapsed * 4.8) * 0.34;
    rig.rightArm.rotation.z = -0.18;
    rig.leftArm.rotation.x = -0.68;
    rig.head.rotation.x = 0.12 + Math.sin(elapsed * 5.2) * 0.04;
    rig.head.rotation.y = Math.sin(elapsed * 2.0) * 0.07;
  } else if (mode === 'watchTV') {
    rig.leftLeg.rotation.x = -1.24;
    rig.rightLeg.rotation.x = -1.24;
    rig.bodyGroup.position.y = 0.59;
    rig.bodyGroup.rotation.x = -0.06;
    rig.leftArm.rotation.x = -0.44;
    rig.rightArm.rotation.x = -0.48 + Math.sin(elapsed * 2.2) * 0.06;
    rig.head.rotation.y = Math.sin(elapsed * 1.2) * 0.09;
  } else if (mode === 'sleep') {
    rig.bodyGroup.rotation.x = -Math.PI / 2;
    rig.bodyGroup.position.y = 0.55;
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
  } else {
    const s = Math.sin(elapsed * 2) * 0.03;
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    rig.leftArm.rotation.x = s;
    rig.rightArm.rotation.x = -s;
  }
}
