import * as THREE from 'three';
import { OutfitId, PurnimaAction, ShoesId, SunglassesId } from '../types';
import { createRealisticVacuumModel } from './pets';

export interface CharacterRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftKnee?: THREE.Group;
  rightKnee?: THREE.Group;
  outfitParts: THREE.Mesh[];
  sleepwearParts?: THREE.Mesh[];
  officeParts?: THREE.Object3D[];
  casualParts?: THREE.Object3D[];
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
  fishFoodProp?: THREE.Group;
  vacuumProp?: THREE.Group;
  vacuumDustSwirl?: THREE.Group;
  vacuumBrushRoller?: THREE.Group;
  vacuumSuctionCone?: THREE.Mesh;
  laundryClothProp?: THREE.Group;
  detergentBottleProp?: THREE.Group;
  spoonProp?: THREE.Group;
  remoteProp?: THREE.Group;
  drinkCupProp?: THREE.Group;
  tiffinProp?: THREE.Group;
  briefcaseProp?: THREE.Group;
  cashProp?: THREE.Group;
  wateringCanProp?: THREE.Group;
  waterStreamGroup?: THREE.Group;
  petKibbleProp?: THREE.Group;
  petMilkPitcherProp?: THREE.Group;
  eyelids?: THREE.Mesh[];
  bareFeetParts?: THREE.Object3D[];
  shoeGroups?: THREE.Group[];
  shoeMainMats?: THREE.MeshStandardMaterial[];
  shoeTrimMats?: THREE.MeshStandardMaterial[];
  shoeHeelMeshes?: THREE.Mesh[];
  sunglassesGroup?: THREE.Group;
  shadesFrameMat?: THREE.MeshStandardMaterial;
  shadesLensMat?: THREE.MeshStandardMaterial;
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

function createHairStrandTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#5f3d2b');
    grad.addColorStop(0.45, '#492d1e');
    grad.addColorStop(1, '#301b10');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 200; i++) {
      const x = (i / 200) * 256;
      const tone =
        i % 3 === 0
          ? 'rgba(138, 94, 66, 0.24)'
          : i % 2 === 0
            ? 'rgba(34, 18, 10, 0.28)'
            : 'rgba(112, 74, 50, 0.18)';
      ctx.strokeStyle = tone;
      ctx.lineWidth = 1.0 + (i % 3) * 0.5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + 3, 85, x - 3, 170, x + 1.5, 256);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createPurnimaFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Warm smooth Pixar peach skin base
    ctx.fillStyle = '#f8d0b4';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle luminous forehead & center face warmth (Sphere UV front center is u=0.25 -> x=128)
    const centerGlow = ctx.createRadialGradient(128, 258, 12, 128, 265, 118);
    centerGlow.addColorStop(0, 'rgba(255, 232, 214, 0.55)');
    centerGlow.addColorStop(0.65, 'rgba(252, 214, 188, 0.22)');
    centerGlow.addColorStop(1, 'rgba(248, 208, 180, 0)');
    ctx.fillStyle = centerGlow;
    ctx.fillRect(0, 120, 260, 280);

    // Soft airbrushed warm coral-peach cheek blush on both cheeks
    [-44, 44].forEach((offsetX) => {
      ctx.save();
      ctx.translate(128 + offsetX, 296);
      ctx.scale(1.28, 0.84);
      const blushGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
      blushGrad.addColorStop(0, 'rgba(242, 118, 98, 0.52)');
      blushGrad.addColorStop(0.55, 'rgba(244, 134, 112, 0.25)');
      blushGrad.addColorStop(1, 'rgba(244, 134, 112, 0)');
      ctx.fillStyle = blushGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Gentle rosy nose-tip tint
    const noseGlow = ctx.createRadialGradient(128, 282, 1, 128, 282, 16);
    noseGlow.addColorStop(0, 'rgba(240, 122, 102, 0.36)');
    noseGlow.addColorStop(1, 'rgba(240, 122, 102, 0)');
    ctx.fillStyle = noseGlow;
    ctx.beginPath();
    ctx.arc(128, 282, 16, 0, Math.PI * 2);
    ctx.fill();

    // Soft warm shading under chin
    const chinShade = ctx.createLinearGradient(0, 355, 0, 445);
    chinShade.addColorStop(0, 'rgba(218, 152, 118, 0)');
    chinShade.addColorStop(1, 'rgba(218, 152, 118, 0.3)');
    ctx.fillStyle = chinShade;
    ctx.fillRect(0, 355, 512, 95);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createEyeIrisTexture(tone: 'amber' | 'golden' = 'amber'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = tone === 'golden' ? '#3b2006' : '#381506';
    ctx.fillRect(0, 0, 256, 256);

    const irisGrad = ctx.createRadialGradient(128, 128, 36, 128, 128, 122);
    irisGrad.addColorStop(0, '#120804');
    irisGrad.addColorStop(0.36, '#120804');
    if (tone === 'golden') {
      irisGrad.addColorStop(0.42, '#d49428');
      irisGrad.addColorStop(0.68, '#8d5110');
      irisGrad.addColorStop(0.88, '#4e2708');
      irisGrad.addColorStop(1, '#291203');
    } else {
      irisGrad.addColorStop(0.42, '#c86818');
      irisGrad.addColorStop(0.68, '#933b0c');
      irisGrad.addColorStop(0.88, '#4a1b06');
      irisGrad.addColorStop(1, '#260d03');
    }
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.arc(128, 128, 124, 0, Math.PI * 2);
    ctx.fill();

    // Delicate radial iris fibers
    ctx.save();
    ctx.translate(128, 128);
    for (let i = 0; i < 42; i++) {
      const a = (i / 42) * Math.PI * 2;
      ctx.strokeStyle =
        tone === 'golden'
          ? i % 2 === 0
            ? 'rgba(250, 200, 92, 0.28)'
            : 'rgba(65, 30, 8, 0.25)'
          : i % 2 === 0
            ? 'rgba(245, 168, 72, 0.25)'
            : 'rgba(65, 22, 6, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 52, Math.sin(a) * 52);
      ctx.lineTo(Math.cos(a) * 108, Math.sin(a) * 108);
      ctx.stroke();
    }
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createUmeshTeeBadgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = '#18b6f2';
    ctx.font = 'bold 112px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LB', 128, 134);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSundressSkirtTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f8fffc';
    ctx.fillRect(0, 0, 256, 256);

    // Soft vertical pleat fold shading matching 11 pleats
    for (let x = 0; x < 256; x++) {
      const t = (x / 256) * Math.PI * 2 * 11;
      const shade = Math.sin(t);
      if (shade < 0) {
        ctx.fillStyle = `rgba(34, 120, 82, ${Math.abs(shade) * 0.14})`;
        ctx.fillRect(x, 0, 1, 256);
      } else {
        ctx.fillStyle = `rgba(255, 255, 255, ${shade * 0.16})`;
        ctx.fillRect(x, 0, 1, 256);
      }
    }

    // Subtle ivory-mint botanical leaf & petal embroidery border along lower hem
    const motifCount = 12;
    for (let m = 0; m < motifCount; m++) {
      const cx = ((m + 0.5) / motifCount) * 256;
      const cy = 224;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      for (let p = 0; p < 3; p++) {
        ctx.save();
        ctx.rotate((p - 1) * 0.55);
        ctx.beginPath();
        ctx.ellipse(0, -6, 3.2, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.beginPath();
      ctx.arc(7, 3, 2.2, 0, Math.PI * 2);
      ctx.arc(-7, 2, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createChibiHeadGeometry(): THREE.BufferGeometry {
  const R = 0.275;
  const geo = new THREE.SphereGeometry(R, 38, 30);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let px = pos.getX(i);
    let py = pos.getY(i);
    let pz = pos.getZ(i);

    const nx = px / R;
    const ny = py / R;
    const nz = pz / R;

    // Gentle Pixar proportions: slightly wide cheeks, smooth forehead & soft chin
    px *= 1.04;
    py *= 0.94;
    pz *= 0.96;

    // Full cute lower cheeks ONLY on outer cheek sides (keeps front eye/smile zone clean & unclipped!)
    if (ny < 0.02 && ny > -0.78 && nz > -0.2) {
      const cheekY = Math.exp(-Math.pow((ny + 0.3) / 0.34, 2));
      const cheekSide = Math.max(0, (Math.abs(nx) - 0.18) / 0.82);
      const cheekZ = Math.max(0, (nz + 0.2) / 1.2);
      px += Math.sign(px) * 0.026 * cheekY * cheekSide * cheekZ;
    }

    // Subtle soft chin rounding
    if (ny < -0.55) {
      py = py * 0.94 - 0.006;
    }

    pos.setXYZ(i, px, py, pz);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function createSmoothBobGeometry(): THREE.BufferGeometry {
  // Seamless 360-degree parametric wavy bob shell:
  // phi = 0 is front center (+Z), |phi| >= 1.02 wraps behind ears & down to jaw with curled tips
  const segPhi = 56;
  const segT = 22;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let it = 0; it <= segT; it++) {
    const t = it / segT; // 0 = top crown apex, 1 = bottom hair edge
    for (let ip = 0; ip <= segPhi; ip++) {
      const u = ip / segPhi;
      const phi = (u - 0.5) * Math.PI * 2; // [-PI .. +PI], 0 = +Z front center
      const absPhi = Math.abs(phi);

      // Front forehead hairline stops cleanly high above eyebrows; temples dip smoothly; sides/back drape into wavy bob
      const frontOpen = Math.exp(-Math.pow(phi / 0.82, 4));
      const templeBlend = THREE.MathUtils.smoothstep(absPhi, 0.62, 1.18);
      const endTheta =
        frontOpen * 0.96 +
        (1 - frontOpen) * THREE.MathUtils.lerp(1.22, 2.58, templeBlend);
      const theta = t * endTheta;

      // Smooth crown dome radius + side-part asymmetry (part at phi ~ +0.28 -> viewer's right)
      const partDip = Math.exp(-Math.pow((phi - 0.28) / 0.16, 2)) * Math.exp(-Math.pow((t - 0.26) / 0.22, 2));
      const crownVolume =
        phi < 0.26
          ? 0.022 * Math.sin(THREE.MathUtils.clamp(t / 0.55, 0, 1) * Math.PI)
          : 0.012 * Math.sin(THREE.MathUtils.clamp(t / 0.55, 0, 1) * Math.PI);

      let rad = 0.298 + crownVolume - partDip * 0.014;
      // Gently hug cheek at temple, then flare/curl outward cleanly at jaw tips!
      const bobWeight = templeBlend * THREE.MathUtils.smoothstep(t, 0.58, 1.0);
      const waveRipple = Math.sin(phi * 5.0 + t * 1.4) * 0.014;
      rad += bobWeight * (0.072 + waveRipple);

      // Horizontal radii matching head ellipsoid (slightly wider X, clean back volume)
      const rx = rad * 1.05;
      const rz = rad * 0.985;
      const ry = rad * 0.955;

      let px = rx * Math.sin(theta) * Math.sin(phi);
      let py = ry * Math.cos(theta) + 0.022;
      let pz = rz * Math.sin(theta) * Math.cos(phi) - 0.014;

      // Subtle upward flip on outermost curled bob ends
      if (bobWeight > 0.6) {
        const tipLift = Math.pow((bobWeight - 0.6) / 0.4, 1.5);
        py += tipLift * 0.018;
      }

      // Lift front center hairline cleanly so forehead & brows stay 100% clear
      if (absPhi < 0.78 && t > 0.72) {
        const frontLift = (1 - absPhi / 0.78) * ((t - 0.72) / 0.28);
        py += frontLift * 0.024;
      }

      positions.push(px, py, pz);
      uvs.push(u * 4, t);
    }
  }

  const stride = segPhi + 1;
  for (let it = 0; it < segT; it++) {
    for (let ip = 0; ip < segPhi; ip++) {
      const a = it * stride + ip;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createBoyHairShellGeometry(): THREE.BufferGeometry {
  // Seamless 360-degree parametric short tousled boy haircut shell matching portrait:
  // phi = 0 is front center (+Z), temples taper into neat sideburns ahead of ears, nape tapers smoothly at back
  const segPhi = 52;
  const segT = 20;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let it = 0; it <= segT; it++) {
    const t = it / segT;
    for (let ip = 0; ip <= segPhi; ip++) {
      const u = ip / segPhi;
      const phi = (u - 0.5) * Math.PI * 2;
      const absPhi = Math.abs(phi);

      // Clean open forehead curve (stops well above brows), gentle sideburns ahead of ears, neat short nape
      const frontOpen = Math.exp(-Math.pow(phi / 0.78, 4));
      const sideBlend = THREE.MathUtils.smoothstep(absPhi, 0.65, 1.35);
      const backBlend = THREE.MathUtils.smoothstep(absPhi, 1.4, 2.25);
      const sideEdge = THREE.MathUtils.lerp(1.42, 2.28, backBlend);
      const endTheta = frontOpen * 0.9 + (1 - frontOpen) * THREE.MathUtils.lerp(1.06, sideEdge, sideBlend);
      const theta = t * endTheta;

      // Fuller tousled crown mass on upper scalp + subtle natural sweep wave
      const crownPuff = 0.024 * Math.sin(THREE.MathUtils.clamp(t / 0.58, 0, 1) * Math.PI);
      const lockWave = Math.sin(phi * 4.0 + 0.6) * 0.008 * THREE.MathUtils.smoothstep(t, 0.25, 0.9);
      const rad = 0.296 + crownPuff + lockWave - backBlend * THREE.MathUtils.smoothstep(t, 0.72, 1.0) * 0.012;

      const rx = rad * 1.045;
      const rz = rad * 0.985;
      const ry = rad * 0.965;

      const px = rx * Math.sin(theta) * Math.sin(phi);
      let py = ry * Math.cos(theta) + 0.024;
      const pz = rz * Math.sin(theta) * Math.cos(phi) - 0.015;

      // Soft lift along front hairline so eyebrows always stay clean & expressive
      if (absPhi < 0.76 && t > 0.72) {
        const frontLift = (1 - absPhi / 0.76) * ((t - 0.72) / 0.28);
        py += frontLift * 0.02;
      }

      positions.push(px, py, pz);
      uvs.push(u * 4, t);
    }
  }

  const stride = segPhi + 1;
  for (let it = 0; it < segT; it++) {
    for (let ip = 0; ip < segPhi; ip++) {
      const a = it * stride + ip;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createTaperedHairLock(
  points: THREE.Vector3[],
  widthMax: number,
  thicknessMax: number,
  mat: THREE.Material
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points);
  const segs = 18;
  const ringSegs = 8;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const upOut = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const side = new THREE.Vector3();

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const pt = curve.getPoint(t);
    curve.getTangent(t, tangent).normalize();

    // Radial outward direction from head center so flat ribbon hugs scalp cleanly
    upOut.set(pt.x, pt.y - 0.02, pt.z).normalize();
    side.crossVectors(tangent, upOut).normalize();
    if (side.lengthSq() < 0.001) side.set(1, 0, 0);
    upOut.crossVectors(side, tangent).normalize();

    // Smooth taper: medium root -> full mid -> fine pointed tip
    const taper =
      t < 0.28
        ? THREE.MathUtils.lerp(0.62, 1.0, t / 0.28)
        : Math.pow(Math.max(0.02, 1 - (t - 0.28) / 0.72), 0.75);
    const w = widthMax * taper;
    const h = thicknessMax * taper;

    for (let j = 0; j <= ringSegs; j++) {
      const a = (j / ringSegs) * Math.PI * 2;
      const ox = Math.cos(a) * w;
      const oy = Math.sin(a) * h;
      positions.push(
        pt.x + side.x * ox + upOut.x * oy,
        pt.y + side.y * ox + upOut.y * oy,
        pt.z + side.z * ox + upOut.z * oy
      );
      uvs.push(j / ringSegs, t);
    }
  }

  const stride = ringSegs + 1;
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < ringSegs; j++) {
      const a = i * stride + j;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

function createPleatedSkirtGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(0.145, 0.385, 0.48, 56, 10, false);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    const r = Math.hypot(px, pz);
    if (r < 0.001) continue;

    // 0 at waist (+0.24), 1 at bottom hem (-0.24)
    const t = THREE.MathUtils.clamp((0.24 - py) / 0.48, 0, 1);
    const ang = Math.atan2(pz, px);
    const pleat =
      Math.sin(ang * 11) * 0.028 * Math.pow(t, 0.85) +
      Math.cos(ang * 22) * 0.008 * t;
    const flare = 1 + pleat / r;
    const hemWave = Math.sin(ang * 11) * 0.012 * Math.pow(t, 1.5);

    pos.setXYZ(i, px * flare, py + hemWave, pz * flare);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function createSculptedHand(skinMat: THREE.Material, isRight: boolean): THREE.Group {
  const hand = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), skinMat);
  palm.scale.set(0.75, 1.05, 0.56);
  palm.castShadow = true;
  hand.add(palm);

  const fOffsets = [-0.017, -0.006, 0.006, 0.017];
  const fLens = [0.026, 0.032, 0.03, 0.023];
  for (let i = 0; i < 4; i++) {
    const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.0075, fLens[i], 4, 6), skinMat);
    finger.position.set(isRight ? -0.003 : 0.003, -0.034 - fLens[i] * 0.28, fOffsets[i]);
    hand.add(finger);
  }

  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.0085, 0.024, 4, 6), skinMat);
  thumb.position.set(isRight ? -0.014 : 0.014, -0.014, 0.025);
  thumb.rotation.x = 0.42;
  thumb.rotation.z = isRight ? -0.45 : 0.45;
  hand.add(thumb);
  return hand;
}

function createBareFoot(skinMat: THREE.Material, isRight: boolean): THREE.Group {
  const foot = new THREE.Group();
  const sole = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.095, 8, 12), skinMat);
  sole.rotation.x = Math.PI / 2;
  sole.scale.set(1.08, 1.0, 0.68);
  sole.position.set(0, 0.026, 0.028);
  sole.castShadow = true;
  foot.add(sole);

  const instep = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), skinMat);
  instep.scale.set(1.0, 0.72, 1.2);
  instep.position.set(0, 0.036, 0.012);
  foot.add(instep);

  // 5 tiny sculpted toes matching bare feet in portrait (big toe on inner side)
  const sign = isRight ? -1 : 1;
  for (let t = 0; t < 5; t++) {
    const frac = t / 4;
    const toeX = sign * (-0.026 + frac * 0.052);
    const toeR = t === 0 ? 0.0125 : Math.max(0.0075, 0.011 - t * 0.001);
    const toeZ = 0.092 - t * 0.0035;
    const toe = new THREE.Mesh(new THREE.SphereGeometry(toeR, 8, 8), skinMat);
    toe.scale.set(0.95, 0.85, 1.3);
    toe.position.set(toeX, toeR * 0.9, toeZ);
    foot.add(toe);
  }
  return foot;
}

export function createPurnimaRig(): CharacterRig {
  const root = new THREE.Group();
  // Cute compact Pixar-chibi scale (~1.41m tall inside rooms)
  root.scale.setScalar(0.75);

  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0.84;
  root.add(bodyGroup);

  const hairTex = createHairStrandTexture();
  const faceTex = createPurnimaFaceTexture();
  const irisTex = createEyeIrisTexture();
  const skirtTex = createSundressSkirtTexture();

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xf8d0b4,
    roughness: 0.54,
    metalness: 0.02,
  });
  const headSkinMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: faceTex,
    roughness: 0.52,
    metalness: 0.02,
  });
  const noseBlushMat = new THREE.MeshStandardMaterial({
    color: 0xf4a188,
    roughness: 0.48,
    metalness: 0.02,
  });
  const innerEarMat = new THREE.MeshStandardMaterial({
    color: 0xe69c7e,
    roughness: 0.65,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: hairTex,
    roughness: 0.42,
    metalness: 0.06,
    side: THREE.DoubleSide,
  });
  const dressBodiceMat = new THREE.MeshStandardMaterial({
    color: 0x7ae2b2,
    roughness: 0.76,
    metalness: 0.02,
  });
  const dressSkirtMat = new THREE.MeshStandardMaterial({
    color: 0x7ae2b2,
    map: skirtTex,
    roughness: 0.76,
    metalness: 0.02,
  });
  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.2,
    metalness: 0.85,
  });

  // Fitted Sleeveless Scoop-Neck Mint Sundress Bodice
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.122, 0.27, 22), dressBodiceMat);
  torso.position.y = 0.375;
  torso.scale.set(1.06, 1.0, 0.78);
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Soft shoulder/chest skin scoop-neck reveal + collar trim
  const upperChest = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.102, 0.065, 16), skinMat);
  upperChest.position.set(0, 0.505, 0.008);
  upperChest.scale.set(1.12, 1.0, 0.78);
  bodyGroup.add(upperChest);

  const scoopTrim = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.011, 8, 18), dressBodiceMat);
  scoopTrim.rotation.x = Math.PI / 2 + 0.16;
  scoopTrim.position.set(0, 0.495, 0.022);
  scoopTrim.scale.set(1.08, 0.84, 1.0);
  bodyGroup.add(scoopTrim);

  // Neat Gathered Waistband Ribbon + Waist Connector
  const waistBand = new THREE.Mesh(new THREE.TorusGeometry(0.129, 0.019, 10, 24), dressBodiceMat);
  waistBand.rotation.x = Math.PI / 2;
  waistBand.scale.set(1.06, 0.82, 1.0);
  waistBand.position.y = 0.24;
  waistBand.castShadow = true;
  bodyGroup.add(waistBand);

  // Flared Pleated Knee-Length Sundress Skirt with Delicate Botanical Hem Embroidery + Fitted Underskirt Shorts
  const skirt = new THREE.Mesh(createPleatedSkirtGeometry(), dressSkirtMat);
  skirt.position.y = 0.0;
  skirt.castShadow = true;
  skirt.receiveShadow = true;
  bodyGroup.add(skirt);

  const undershorts = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 10), dressBodiceMat);
  undershorts.scale.set(1.08, 0.72, 0.85);
  undershorts.position.set(0, -0.17, 0);
  bodyGroup.add(undershorts);

  // Slender Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.062, 0.11, 14), skinMat);
  neck.position.y = 0.55;
  neck.castShadow = true;
  bodyGroup.add(neck);

  // Cute Expressive Chibi Head Group (Clear Sculpted Face + Seamless Wavy Chestnut Bob)
  const head = new THREE.Group();
  head.position.y = 0.745;
  bodyGroup.add(head);

  const headMesh = new THREE.Mesh(createChibiHeadGeometry(), headSkinMat);
  headMesh.castShadow = true;
  head.add(headMesh);

  // Sculpted Ears peeking neatly beside cheeks under wavy bob
  [-0.28, 0.28].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 12), skinMat);
    ear.position.set(ex, -0.026, -0.004);
    ear.scale.set(0.45, 0.92, 0.65);
    head.add(ear);

    const earInner = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), innerEarMat);
    earInner.position.set(ex * 0.995, -0.026, 0.01);
    earInner.scale.set(0.32, 0.68, 0.44);
    head.add(earInner);
  });

  // 1) Seamless 360-degree Side-Parted Wavy Bob Shell
  const bobShell = new THREE.Mesh(createSmoothBobGeometry(), hairMat);
  bobShell.castShadow = true;
  head.add(bobShell);

  // 2) Clean Tapered Forehead Sweeping Bangs (staying strictly above brows so face & eyes stay 100% clear!)
  head.add(
    createTaperedHairLock(
      [
        new THREE.Vector3(0.088, 0.258, 0.125),
        new THREE.Vector3(-0.025, 0.218, 0.228),
        new THREE.Vector3(-0.165, 0.162, 0.225),
        new THREE.Vector3(-0.268, 0.088, 0.125),
      ],
      0.068,
      0.022,
      hairMat
    )
  );
  head.add(
    createTaperedHairLock(
      [
        new THREE.Vector3(0.072, 0.236, 0.168),
        new THREE.Vector3(0.005, 0.172, 0.246),
        new THREE.Vector3(-0.068, 0.134, 0.242),
      ],
      0.046,
      0.017,
      hairMat
    )
  );
  head.add(
    createTaperedHairLock(
      [
        new THREE.Vector3(0.078, 0.242, 0.158),
        new THREE.Vector3(0.06, 0.176, 0.244),
        new THREE.Vector3(0.008, 0.132, 0.248),
      ],
      0.04,
      0.015,
      hairMat
    )
  );
  head.add(
    createTaperedHairLock(
      [
        new THREE.Vector3(0.095, 0.255, 0.13),
        new THREE.Vector3(0.195, 0.196, 0.198),
        new THREE.Vector3(0.275, 0.088, 0.098),
      ],
      0.06,
      0.02,
      hairMat
    )
  );

  // 3) Curled-Outward Wavy Side Framing Tips near Chin/Neck (silhouette signature from portrait!)
  [-1, 1].forEach((side) => {
    head.add(
      createTaperedHairLock(
        [
          new THREE.Vector3(side * 0.275, 0.065, 0.045),
          new THREE.Vector3(side * 0.305, -0.07, 0.02),
          new THREE.Vector3(side * 0.335, -0.165, -0.01),
          new THREE.Vector3(side * 0.382, -0.192, -0.035),
        ],
        0.044,
        0.02,
        hairMat
      )
    );
  });

  // Big Crystal-Clear Luminous Amber-Hazel Eyes (proud of skin surface so zero Z-clipping!)
  const eyeWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.22,
    emissive: 0xffffff,
    emissiveIntensity: 0.14,
  });
  const irisMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: irisTex,
    roughness: 0.16,
    metalness: 0.04,
    emissive: 0x3b1804,
    emissiveIntensity: 0.24,
  });
  const catchMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lashMat = new THREE.MeshStandardMaterial({ color: 0x221109, roughness: 0.55 });
  const browMat = new THREE.MeshStandardMaterial({ color: 0x4b2c1a, roughness: 0.65 });
  const lipMat = new THREE.MeshStandardMaterial({ color: 0xe76d62, roughness: 0.45 });
  const lipLineMat = new THREE.MeshBasicMaterial({ color: 0xb5443c });

  const eyelids: THREE.Mesh[] = [];

  [-0.094, 0.094].forEach((ex) => {
    const sign = ex > 0 ? 1 : -1;
    const eyeGrp = new THREE.Group();
    // Skin surface at (±0.094, 0.008) is z ≈ 0.249; place eye cleanly proud so sclera/iris never clip!
    eyeGrp.position.set(ex, 0.008, 0.246);
    eyeGrp.rotation.y = sign * 0.14;
    head.add(eyeGrp);

    const eyeWhite = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 16), eyeWhiteMat);
    eyeWhite.scale.set(1.06, 1.16, 0.38);
    eyeGrp.add(eyeWhite);

    const irisDisc = new THREE.Mesh(new THREE.CircleGeometry(0.044, 24), irisMat);
    irisDisc.position.set(-sign * 0.003, -0.002, 0.0238);
    irisDisc.scale.set(1.0, 1.07, 1.0);
    eyeGrp.add(irisDisc);

    // Dual crisp studio catchlights matching the portrait eyes
    const catchMain = new THREE.Mesh(new THREE.SphereGeometry(0.0115, 8, 8), catchMat);
    catchMain.position.set(0.013, 0.015, 0.027);
    eyeGrp.add(catchMain);

    const catchSub = new THREE.Mesh(new THREE.SphereGeometry(0.0052, 6, 6), catchMat);
    catchSub.position.set(-0.013, -0.013, 0.027);
    eyeGrp.add(catchSub);

    // Crisp upper dark lash curve + 5 delicate outer eyelashes
    const upperLashCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-sign * 0.056, 0.01, 0.014),
      new THREE.Vector3(-sign * 0.026, 0.055, 0.021),
      new THREE.Vector3(sign * 0.02, 0.06, 0.022),
      new THREE.Vector3(sign * 0.06, 0.022, 0.013),
    ]);
    const upperLashRim = new THREE.Mesh(
      new THREE.TubeGeometry(upperLashCurve, 14, 0.0062, 6, false),
      lashMat
    );
    eyeGrp.add(upperLashRim);

    for (let li = 0; li < 5; li++) {
      const lash = new THREE.Mesh(new THREE.CapsuleGeometry(0.0022, 0.018, 4, 6), lashMat);
      const frac = li / 4;
      lash.position.set(
        sign * THREE.MathUtils.lerp(0.044, 0.063, frac),
        THREE.MathUtils.lerp(0.052, 0.02, frac),
        0.019 - frac * 0.004
      );
      lash.rotation.z = -sign * (0.48 + frac * 0.56);
      eyeGrp.add(lash);
    }

    // Blinking skin eyelid cleanly tucked away unless blinking/sleeping
    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.063, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
      skinMat
    );
    lid.position.set(0, 0.01, 0.003);
    lid.scale.set(1.08, 1.15, 0.44);
    lid.rotation.x = -0.35;
    lid.visible = false;
    eyeGrp.add(lid);
    eyelids.push(lid);

    // Clean soft arched brown eyebrow positioned clearly on forehead above eye
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-sign * 0.044, 0.074, 0.0),
      new THREE.Vector3(0, 0.088, 0.004),
      new THREE.Vector3(sign * 0.042, 0.075, -0.004),
    ]);
    const brow = new THREE.Mesh(new THREE.TubeGeometry(browCurve, 10, 0.0065, 6, false), browMat);
    eyeGrp.add(brow);
  });

  // Cute Rosy-Tinted Button Nose (proud of skin surface at z ~ 0.260)
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 12), noseBlushMat);
  nose.position.set(0, -0.046, 0.268);
  nose.scale.set(1.05, 0.82, 0.88);
  head.add(nose);

  // Clear Sweet Coral-Pink Closed Smile + Crisp Lip Crease (proud of chin/mouth surface z ~ 0.244!)
  const teethMesh = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.014, 0.01), eyeWhiteMat);
  teethMesh.position.set(0, -0.098, 0.258);
  teethMesh.visible = false;
  head.add(teethMesh);

  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.052, -0.088, 0.248),
    new THREE.Vector3(-0.026, -0.101, 0.256),
    new THREE.Vector3(0.0, -0.105, 0.258),
    new THREE.Vector3(0.026, -0.101, 0.256),
    new THREE.Vector3(0.052, -0.088, 0.248),
  ]);
  const smile = new THREE.Mesh(new THREE.TubeGeometry(smileCurve, 16, 0.0072, 7, false), lipMat);
  head.add(smile);

  const smileCreaseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.054, -0.086, 0.249),
    new THREE.Vector3(-0.026, -0.098, 0.258),
    new THREE.Vector3(0.0, -0.102, 0.26),
    new THREE.Vector3(0.026, -0.098, 0.258),
    new THREE.Vector3(0.054, -0.086, 0.249),
  ]);
  const smileCrease = new THREE.Mesh(
    new THREE.TubeGeometry(smileCreaseCurve, 16, 0.003, 6, false),
    lipLineMat
  );
  head.add(smileCrease);

  // Toothpaste Foam Bubbles around mouth (shown when brushing / washing face!)
  const foamBubbles = new THREE.Group();
  const foamMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.22 });
  [
    [-0.032, -0.092, 0.272, 0.02],
    [0.028, -0.096, 0.272, 0.022],
    [0.0, -0.084, 0.275, 0.018],
    [-0.016, -0.108, 0.268, 0.015],
    [0.018, -0.08, 0.27, 0.013],
  ].forEach(([fx, fy, fz, fr]) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(fr, 8, 8), foamMat);
    b.position.set(fx, fy, fz);
    foamBubbles.add(b);
  });
  foamBubbles.visible = false;
  head.add(foamBubbles);

  // Stylish 3D Sunglasses mounted cleanly in front of Purnima's eyes & nose bridge
  const sunglassesGroup = new THREE.Group();
  sunglassesGroup.position.set(0, 0.006, 0.278);
  const shadesFrameMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.24,
    metalness: 0.65,
  });
  const shadesLensMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: 0x0369a1,
    emissiveIntensity: 0.2,
    roughness: 0.12,
    metalness: 0.45,
    transparent: true,
    opacity: 0.9,
  });
  const sBridge = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.011, 0.014), shadesFrameMat);
  sBridge.position.set(0, 0.016, 0.008);
  sunglassesGroup.add(sBridge);
  [-0.094, 0.094].forEach((gx) => {
    const sign = gx > 0 ? 1 : -1;
    const lensWrap = new THREE.Group();
    lensWrap.position.set(gx, 0.006, 0);
    lensWrap.rotation.y = sign * 0.12;
    const frameRim = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.088, 0.015), shadesFrameMat);
    lensWrap.add(frameRim);
    const lensPane = new THREE.Mesh(new THREE.BoxGeometry(0.102, 0.072, 0.019), shadesLensMat);
    lensWrap.add(lensPane);
    const templeArm = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.012, 0.18), shadesFrameMat);
    templeArm.position.set(sign * 0.058, 0.014, -0.092);
    lensWrap.add(templeArm);
    sunglassesGroup.add(lensWrap);
  });
  sunglassesGroup.visible = false;
  head.add(sunglassesGroup);

  // Slender Bare Cartoon Arms + Sculpted Hands with Fingers (Sleeveless Sundress Look!)
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.165, 0.47, 0);
  const leftShoulder = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), skinMat);
  leftArm.add(leftShoulder);
  const leftUpperArm = makeRoundedLimb(0.034, 0.16, skinMat);
  leftUpperArm.position.y = -0.105;
  leftArm.add(leftUpperArm);
  const leftForearm = makeRoundedLimb(0.029, 0.16, skinMat);
  leftForearm.position.y = -0.285;
  leftArm.add(leftForearm);
  const leftHand = createSculptedHand(skinMat, false);
  leftHand.position.y = -0.395;
  leftArm.add(leftHand);
  bodyGroup.add(leftArm);

  // Left-Hand Prop Group: Toothpaste Tube / Dish Plate / Garment / Juice Cup
  const leftPropGroup = new THREE.Group();
  leftPropGroup.position.set(0, -0.41, 0.03);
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

  // Slender Right Arm + Sculpted Hand + Prop Group
  const rightArm = new THREE.Group();
  rightArm.position.set(0.165, 0.47, 0);
  const rightShoulder = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), skinMat);
  rightArm.add(rightShoulder);
  const rightUpperArm = makeRoundedLimb(0.034, 0.16, skinMat);
  rightUpperArm.position.y = -0.105;
  rightArm.add(rightUpperArm);
  const rightForearm = makeRoundedLimb(0.029, 0.16, skinMat);
  rightForearm.position.y = -0.285;
  rightArm.add(rightForearm);
  const rightHand = createSculptedHand(skinMat, true);
  rightHand.position.y = -0.395;
  rightArm.add(rightHand);
  bodyGroup.add(rightArm);

  const propGroup = new THREE.Group();
  propGroup.position.set(0, -0.41, 0.03);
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

  // Tropical Fish Food Canister & Falling Flakes Prop (right hand during feedFish Step 0!)
  const fishFoodProp = new THREE.Group();
  const foodJar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.115, 12),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 })
  );
  foodJar.position.set(0, 0.025, 0.045);
  fishFoodProp.add(foodJar);
  const foodLabel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.038, 0.052, 12),
    new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.4 })
  );
  foodLabel.position.set(0, 0.025, 0.045);
  fishFoodProp.add(foodLabel);
  const foodCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.039, 0.039, 0.024, 12),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 })
  );
  foodCap.position.set(0, 0.09, 0.045);
  fishFoodProp.add(foodCap);
  fishFoodProp.rotation.x = 1.95;
  fishFoodProp.visible = false;
  propGroup.add(fishFoodProp);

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

  // Realistic Cyclone Vacuum Cleaner (Motorized Nozzle, Spinning Brush Bar, Corrugated Hose, Clear Cyclone Bin & LED Headlight)
  const vacRig = createRealisticVacuumModel(0x06b6d4, false);
  const vacuumProp = vacRig.group;
  vacuumProp.scale.setScalar(1.24);
  const vacuumDustSwirl = vacRig.dustSwirl;
  const vacuumBrushRoller = vacRig.brushRoller;
  const vacuumSuctionCone = vacRig.suctionCone;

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

  // Garden Watering Can Prop + Animated Water Droplets Stream (right hand during waterGarden!)
  const wateringCanProp = new THREE.Group();
  const canMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.38, metalness: 0.14 });
  const canTrimMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.32, metalness: 0.35 });
  const canBody = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.095, 0.17, 14), canMat);
  canBody.position.set(0, -0.04, 0.08);
  canBody.castShadow = true;
  wateringCanProp.add(canBody);

  const canHandle = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.012, 8, 16, Math.PI * 1.15), canTrimMat);
  canHandle.rotation.y = Math.PI / 2;
  canHandle.position.set(0, 0.03, 0.03);
  wateringCanProp.add(canHandle);

  const canSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.022, 0.19, 10), canMat);
  canSpout.rotation.x = 0.78;
  canSpout.position.set(0, 0.015, 0.2);
  wateringCanProp.add(canSpout);

  const canRose = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.013, 0.032, 10), canTrimMat);
  canRose.rotation.x = 0.78;
  canRose.position.set(0, 0.075, 0.265);
  wateringCanProp.add(canRose);

  const waterStreamGroup = new THREE.Group();
  waterStreamGroup.position.set(0, 0.068, 0.278);
  const dropletMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x0284c7,
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.88,
    roughness: 0.15,
  });
  for (let di = 0; di < 9; di++) {
    const row = Math.floor(di / 3);
    const col = (di % 3) - 1;
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.012, 7, 7), dropletMat);
    drop.scale.set(0.8, 1.5, 0.8);
    drop.position.set(col * 0.024, -0.05 - row * 0.11, 0.03 + row * 0.055);
    waterStreamGroup.add(drop);
  }
  wateringCanProp.add(waterStreamGroup);
  wateringCanProp.visible = false;
  propGroup.add(wateringCanProp);

  // Pet Food Tin & Scoop Prop (right hand during feedCat / feedDog Step 0!)
  const petKibbleProp = new THREE.Group();
  const petTinMat = new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.32, metalness: 0.25 });
  const petTinLabelMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.42 });
  const petTin = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.135, 14), petTinMat);
  petTin.position.set(0, 0.015, 0.055);
  petTin.castShadow = true;
  petKibbleProp.add(petTin);
  const petTinLabel = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.054, 0.068, 14), petTinLabelMat);
  petTinLabel.position.set(0, 0.015, 0.055);
  petKibbleProp.add(petTinLabel);
  const petScoopCup = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.022, 0.045, 10), silverMat);
  petScoopCup.rotation.x = Math.PI / 2;
  petScoopCup.position.set(0, 0.088, 0.08);
  petKibbleProp.add(petScoopCup);
  petKibbleProp.rotation.x = 1.65;
  petKibbleProp.visible = false;
  propGroup.add(petKibbleProp);

  // Milk / Cold Water Pitcher Prop (right hand during feedCat / feedDog Step 1!)
  const petMilkPitcherProp = new THREE.Group();
  const jugGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.12,
    transparent: true,
    opacity: 0.65,
    clearcoat: 1.0,
  });
  const jugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.062, 0.155, 14), jugGlassMat);
  jugBody.position.set(0, 0.01, 0.06);
  jugBody.castShadow = true;
  petMilkPitcherProp.add(jugBody);
  const jugLiquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.046, 0.055, 0.105, 12),
    new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.22 })
  );
  jugLiquid.position.set(0, -0.01, 0.06);
  petMilkPitcherProp.add(jugLiquid);
  const jugHandle = new THREE.Mesh(
    new THREE.TorusGeometry(0.044, 0.009, 6, 12, Math.PI),
    jugGlassMat
  );
  jugHandle.rotation.y = Math.PI / 2;
  jugHandle.position.set(0, 0.015, 0.01);
  petMilkPitcherProp.add(jugHandle);
  const jugSpout = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.048, 8), jugGlassMat);
  jugSpout.rotation.x = Math.PI / 2.2;
  jugSpout.position.set(0, 0.085, 0.105);
  petMilkPitcherProp.add(jugSpout);
  petMilkPitcherProp.rotation.x = 0.72;
  petMilkPitcherProp.visible = false;
  propGroup.add(petMilkPitcherProp);

  // Slender Bare Legs + Switchable Bare Feet & 3D Stylish Shoes (flush with y = 0!)
  const shoeMainMats: THREE.MeshStandardMaterial[] = [];
  const shoeTrimMats: THREE.MeshStandardMaterial[] = [];
  const shoeHeelMeshes: THREE.Mesh[] = [];
  const shoeGroups: THREE.Group[] = [];

  const createStylishShoe = () => {
    const shoeGrp = new THREE.Group();
    const sMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
    const tMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.5 });
    const soleM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65 });
    shoeMainMats.push(sMat);
    shoeTrimMats.push(tMat);

    // Build shoe upward from ground contact (y = 0) so ankle collar joins leg seamlessly with zero gap
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.026, 0.175), soleM);
    sole.position.set(0, 0.013, 0.034);
    shoeGrp.add(sole);

    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.068, 0.165), sMat);
    upper.position.set(0, 0.052, 0.032);
    upper.castShadow = true;
    shoeGrp.add(upper);

    const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 8), sMat);
    toeCap.scale.set(1.0, 0.72, 1.15);
    toeCap.position.set(0, 0.046, 0.11);
    shoeGrp.add(toeCap);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.068, 12), tMat);
    collar.position.set(0, 0.092, -0.004);
    shoeGrp.add(collar);

    const heelBlock = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.046, 0.048), tMat);
    heelBlock.position.set(0, 0.023, -0.032);
    heelBlock.visible = false;
    shoeGrp.add(heelBlock);
    shoeHeelMeshes.push(heelBlock);

    shoeGrp.visible = false;
    return shoeGrp;
  };

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.072, -0.22, 0);
  const leftHipJoint = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), skinMat);
  leftLeg.add(leftHipJoint);
  const leftLegMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.031, 0.59, 14), skinMat);
  leftLegMesh.position.y = -0.295;
  leftLegMesh.castShadow = true;
  leftLeg.add(leftLegMesh);
  const leftAnkleJoint = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), skinMat);
  leftAnkleJoint.position.y = -0.59;
  leftLeg.add(leftAnkleJoint);
  const leftFoot = createBareFoot(skinMat, false);
  leftFoot.position.set(0, -0.62, 0);
  leftLeg.add(leftFoot);
  const leftShoe = createStylishShoe();
  leftShoe.position.set(0, -0.62, 0);
  leftLeg.add(leftShoe);
  shoeGroups.push(leftShoe);
  bodyGroup.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.072, -0.22, 0);
  const rightHipJoint = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), skinMat);
  rightLeg.add(rightHipJoint);
  const rightLegMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.031, 0.59, 14), skinMat);
  rightLegMesh.position.y = -0.295;
  rightLegMesh.castShadow = true;
  rightLeg.add(rightLegMesh);
  const rightAnkleJoint = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), skinMat);
  rightAnkleJoint.position.y = -0.59;
  rightLeg.add(rightAnkleJoint);
  const rightFoot = createBareFoot(skinMat, true);
  rightFoot.position.set(0, -0.62, 0);
  rightLeg.add(rightFoot);
  const rightShoe = createStylishShoe();
  rightShoe.position.set(0, -0.62, 0);
  rightLeg.add(rightShoe);
  shoeGroups.push(rightShoe);
  bodyGroup.add(rightLeg);

  return {
    root,
    bodyGroup,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    outfitParts: [torso, waistBand, scoopTrim, skirt],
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
    fishFoodProp,
    vacuumProp,
    vacuumDustSwirl,
    vacuumBrushRoller,
    vacuumSuctionCone,
    laundryClothProp,
    detergentBottleProp,
    spoonProp,
    remoteProp,
    drinkCupProp,
    wateringCanProp,
    waterStreamGroup,
    petKibbleProp,
    petMilkPitcherProp,
    eyelids,
    bareFeetParts: [leftFoot, rightFoot],
    shoeGroups,
    shoeMainMats,
    shoeTrimMats,
    shoeHeelMeshes,
    sunglassesGroup,
    shadesFrameMat,
    shadesLensMat,
  };
}

export function applyPurnimaOutfit(
  rig: CharacterRig,
  outfit: OutfitId
) {
  const palette: Record<OutfitId, { main: number; rough: number; metal: number }> = {
    simple: { main: 0x7ae2b2, rough: 0.76, metal: 0.02 },
    dress_rose: { main: 0xfb7185, rough: 0.68, metal: 0.06 },
    dress_sunflower: { main: 0xfbbf24, rough: 0.66, metal: 0.08 },
    dress_crimson: { main: 0xe11d48, rough: 0.56, metal: 0.14 },
    dress_emerald: { main: 0x10b981, rough: 0.48, metal: 0.18 },
    stylish: { main: 0xc084fc, rough: 0.62, metal: 0.1 },
    luxury: { main: 0x38bdf8, rough: 0.44, metal: 0.22 },
  };
  const cfg = palette[outfit] ?? palette.simple;

  rig.outfitParts.forEach((m) => {
    const mat = m.material as THREE.MeshStandardMaterial;
    mat.color.setHex(cfg.main);
    mat.roughness = cfg.rough;
    mat.metalness = cfg.metal;
  });
}

export function applyPurnimaAccessories(
  rig: CharacterRig,
  shoesId: ShoesId = 'barefoot',
  sunglassesId: SunglassesId = 'none'
) {
  const showShoes = shoesId !== 'barefoot';
  rig.bareFeetParts?.forEach((f) => {
    f.visible = !showShoes;
  });
  rig.shoeGroups?.forEach((sg) => {
    sg.visible = showShoes;
    sg.scale.y = shoesId === 'shoes_boots' ? 1.24 : shoesId === 'shoes_heels' ? 1.08 : 1.0;
  });

  if (showShoes) {
    const shoeStyle: Record<
      Exclude<ShoesId, 'barefoot'>,
      { main: number; trim: number; heel: boolean }
    > = {
      shoes_sneakers: { main: 0xf8fafc, trim: 0xf43f5e, heel: false },
      shoes_sandals: { main: 0xfbbf24, trim: 0xfef3c7, heel: false },
      shoes_heels: { main: 0xe11d48, trim: 0xfda4af, heel: true },
      shoes_boots: { main: 0x9a3412, trim: 0x451a03, heel: true },
    };
    const st = shoeStyle[shoesId] ?? shoeStyle.shoes_sneakers;
    rig.shoeMainMats?.forEach((m) => m.color.setHex(st.main));
    rig.shoeTrimMats?.forEach((m) => m.color.setHex(st.trim));
    rig.shoeHeelMeshes?.forEach((h) => {
      h.visible = st.heel;
    });
  }

  if (rig.sunglassesGroup) {
    const showShades = sunglassesId !== 'none';
    rig.sunglassesGroup.visible = showShades;
    if (showShades && rig.shadesFrameMat && rig.shadesLensMat) {
      const shadeStyle: Record<
        Exclude<SunglassesId, 'none'>,
        { frame: number; lens: number; emissive: number }
      > = {
        shades_aviator: { frame: 0xf59e0b, lens: 0x1e293b, emissive: 0x0f172a },
        shades_rose: { frame: 0xfb7185, lens: 0x881337, emissive: 0xe11d48 },
        shades_wayfarer: { frame: 0x0f172a, lens: 0x020617, emissive: 0x1e293b },
        shades_sport: { frame: 0x38bdf8, lens: 0x0284c7, emissive: 0x0ea5e9 },
      };
      const ss = shadeStyle[sunglassesId] ?? shadeStyle.shades_aviator;
      rig.shadesFrameMat.color.setHex(ss.frame);
      rig.shadesLensMat.color.setHex(ss.lens);
      rig.shadesLensMat.emissive.setHex(ss.emissive);
    }
  }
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
  rig.leftLeg.rotation.z = 0;
  rig.rightLeg.rotation.z = 0;

  if (rig.toothbrushProp) {
    rig.toothbrushProp.visible = action === 'applyToothpaste' || action === 'brush';
    rig.toothbrushProp.rotation.set(0, 0, 0);
  }
  if (rig.spatulaProp) {
    rig.spatulaProp.visible = action === 'cook';
  }
  if (rig.spongeProp) {
    rig.spongeProp.visible =
      action === 'washDishes' || (action === 'feedFish' && choreStep === 1);
  }
  if (rig.spongeFoam) {
    rig.spongeFoam.visible =
      action === 'washDishes' || (action === 'feedFish' && choreStep === 1);
    if (rig.spongeFoam.visible) {
      rig.spongeFoam.scale.setScalar(1 + Math.sin(elapsed * 12) * 0.14);
    }
  }
  if (rig.fishFoodProp) {
    rig.fishFoodProp.visible = action === 'feedFish' && choreStep === 0;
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
  if (rig.vacuumBrushRoller && action === 'clean') {
    rig.vacuumBrushRoller.rotation.x = elapsed * (tapBurst > 0 ? 32 : 16);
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
  if (rig.wateringCanProp) {
    rig.wateringCanProp.visible = action === 'waterGarden';
  }
  if (rig.waterStreamGroup) {
    rig.waterStreamGroup.visible = action === 'waterGarden';
    if (rig.waterStreamGroup.visible) {
      const children = rig.waterStreamGroup.children;
      for (let i = 0; i < children.length; i++) {
        const dropPhase = ((elapsed * 2.8 + i * 0.14) % 1.0);
        children[i].position.y = -0.03 - dropPhase * 0.42;
        children[i].position.z = 0.02 + dropPhase * 0.16;
      }
    }
  }
  if (rig.petKibbleProp) {
    rig.petKibbleProp.visible =
      (action === 'feedCat' || action === 'feedDog') && choreStep === 0;
  }
  if (rig.petMilkPitcherProp) {
    rig.petMilkPitcherProp.visible =
      (action === 'feedCat' || action === 'feedDog') && choreStep === 1;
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
    const isBlinking = blinkCycle > 4.06 || action === 'sleep';
    rig.eyelids.forEach((lid) => {
      lid.visible = isBlinking;
      lid.scale.y = isBlinking ? 1.85 : 1.05;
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
    // Pushes & sweeps realistic cyclone vacuum cleaner smoothly across each messy dust pile!
    const sweep = Math.sin(elapsed * (tapBurst > 0 ? 10 : 6.2));
    rig.leftLeg.rotation.x = sweep * 0.16;
    rig.rightLeg.rotation.x = -sweep * 0.16;
    rig.rightArm.rotation.x = -0.44 + sweep * 0.24;
    rig.rightArm.rotation.z = -0.08 + Math.cos(elapsed * 3.4) * 0.12;
    rig.leftArm.rotation.x = -0.35 + sweep * 0.16;
    rig.leftArm.rotation.z = 0.14;
    rig.bodyGroup.rotation.x = 0.22;
    rig.bodyGroup.position.y = 0.77 + Math.abs(sweep) * 0.025;
    rig.head.rotation.x = 0.24;
    if (rig.vacuumProp) {
      rig.vacuumProp.rotation.x = 0.22 - sweep * 0.24;
    }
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
    rig.leftArm.rotation.z = -0.11;
    rig.rightArm.rotation.z = 0.11;
    rig.bodyGroup.position.y = 0.84 + Math.abs(Math.sin(phase)) * 0.045;
    rig.bodyGroup.rotation.x = action === 'run' ? 0.1 : 0.04;
  } else if (action === 'feedCat') {
    if (choreStep === 0) {
      // Kneeling/leaning warmly over Whiskers' food bowl pouring crunchy salmon kibble
      rig.bodyGroup.position.y = 0.72;
      rig.bodyGroup.rotation.x = 0.24;
      rig.leftLeg.rotation.x = -0.45;
      rig.rightLeg.rotation.x = -0.45;
      rig.leftArm.rotation.x = -0.58;
      rig.leftArm.rotation.z = 0.22;
      const shakeFreq = tapBurst > 0 ? 18 : 8.5;
      rig.rightArm.rotation.x = -1.18 + Math.sin(elapsed * shakeFreq) * 0.2;
      rig.rightArm.rotation.z = -0.22;
      rig.rightArm.rotation.y = -0.18 + Math.cos(elapsed * shakeFreq) * 0.12;
      rig.head.rotation.x = 0.26;
      rig.head.rotation.y = Math.sin(elapsed * 2.2) * 0.08;
    } else if (choreStep === 1) {
      // Pouring fresh creamy milk into Whiskers' ceramic bowl
      rig.bodyGroup.position.y = 0.72;
      rig.bodyGroup.rotation.x = 0.22;
      rig.leftLeg.rotation.x = -0.45;
      rig.rightLeg.rotation.x = -0.45;
      rig.leftArm.rotation.x = -0.52;
      rig.leftArm.rotation.z = 0.22;
      rig.rightArm.rotation.x = -1.16 - tapBurst * 0.14;
      rig.rightArm.rotation.z = -0.26;
      rig.rightArm.rotation.y = 0.18;
      if (rig.petMilkPitcherProp) {
        rig.petMilkPitcherProp.rotation.x = 0.85 + Math.sin(elapsed * 4.5) * 0.12 + tapBurst * 0.18;
      }
      rig.head.rotation.x = 0.24;
    } else {
      // Kneeling gently to pet & scratch Whiskers behind the ears!
      rig.bodyGroup.position.y = 0.68;
      rig.bodyGroup.rotation.x = 0.28;
      rig.leftLeg.rotation.x = -0.52;
      rig.rightLeg.rotation.x = -0.52;
      rig.leftArm.rotation.x = -0.62;
      rig.leftArm.rotation.z = 0.24;
      const petSpeed = tapBurst > 0 ? 11 : 5.2;
      rig.rightArm.rotation.x = -1.04 + Math.sin(elapsed * petSpeed) * 0.16;
      rig.rightArm.rotation.z = -0.18 + Math.cos(elapsed * petSpeed) * 0.1;
      rig.rightArm.rotation.y = -0.08;
      rig.head.rotation.x = 0.22;
      rig.head.rotation.z = Math.sin(elapsed * 2.8) * 0.08;
    }
  } else if (action === 'feedDog') {
    if (choreStep === 0) {
      // Kneeling/leaning over Bruno's steel bowl shaking crunchy kibble
      rig.bodyGroup.position.y = 0.74;
      rig.bodyGroup.rotation.x = 0.22;
      rig.leftLeg.rotation.x = -0.42;
      rig.rightLeg.rotation.x = -0.42;
      rig.leftArm.rotation.x = -0.54;
      rig.leftArm.rotation.z = 0.2;
      const shakeFreq = tapBurst > 0 ? 18 : 8.5;
      rig.rightArm.rotation.x = -1.16 + Math.sin(elapsed * shakeFreq) * 0.2;
      rig.rightArm.rotation.z = -0.2;
      rig.rightArm.rotation.y = -0.16;
      rig.head.rotation.x = 0.25;
      rig.head.rotation.y = Math.sin(elapsed * 2.5) * 0.08;
    } else if (choreStep === 1) {
      // Pouring cool fresh water for Bruno
      rig.bodyGroup.position.y = 0.74;
      rig.bodyGroup.rotation.x = 0.2;
      rig.leftLeg.rotation.x = -0.42;
      rig.rightLeg.rotation.x = -0.42;
      rig.leftArm.rotation.x = -0.5;
      rig.leftArm.rotation.z = 0.22;
      rig.rightArm.rotation.x = -1.15 - tapBurst * 0.14;
      rig.rightArm.rotation.z = -0.26;
      rig.rightArm.rotation.y = 0.16;
      if (rig.petMilkPitcherProp) {
        rig.petMilkPitcherProp.rotation.x = 0.84 + Math.sin(elapsed * 4.5) * 0.12 + tapBurst * 0.18;
      }
      rig.head.rotation.x = 0.24;
    } else {
      // Standing tall, winding up & throwing Bruno's red ball across the yard, then cheering!
      const cycle = (elapsed * 0.72) % 1.0;
      rig.leftLeg.rotation.x = -0.14;
      rig.rightLeg.rotation.x = 0.14;
      if (cycle < 0.22) {
        const throwT = cycle / 0.22;
        rig.bodyGroup.rotation.y = THREE.MathUtils.lerp(-0.45, 0.35, throwT);
        rig.rightArm.rotation.x = THREE.MathUtils.lerp(-2.55, -0.55, throwT);
        rig.rightArm.rotation.z = -0.25;
        rig.leftArm.rotation.x = -0.55;
      } else {
        rig.bodyGroup.rotation.y = 0.18 + Math.sin(elapsed * 3.5) * 0.08;
        rig.rightArm.rotation.x = -1.35 + Math.sin(elapsed * 9) * 0.22;
        rig.rightArm.rotation.z = -0.35;
        rig.leftArm.rotation.x = -1.25 + Math.cos(elapsed * 9) * 0.18;
        rig.leftArm.rotation.z = 0.3;
      }
      rig.head.rotation.x = 0.08;
      rig.head.rotation.y = 0.28 + Math.sin(elapsed * 2.2) * 0.12;
    }
  } else if (action === 'feed') {
    rig.leftArm.rotation.x = -0.4;
    rig.rightArm.rotation.x = -0.8 + Math.sin(elapsed * 7) * 0.3;
    rig.bodyGroup.rotation.x = 0.2;
  } else if (action === 'waterGarden') {
    // Tilts watering can smoothly side-to-side over bright garden flower beds!
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    const sweep = Math.sin(elapsed * (tapBurst > 0 ? 7.5 : 3.2));
    rig.bodyGroup.rotation.x = 0.14;
    rig.bodyGroup.rotation.y = sweep * 0.18;
    rig.leftArm.rotation.x = -0.32;
    rig.leftArm.rotation.z = 0.16;
    rig.rightArm.rotation.x = -1.08 - tapBurst * 0.14;
    rig.rightArm.rotation.z = -0.22 + sweep * 0.18;
    rig.rightArm.rotation.y = -0.14;
    if (rig.wateringCanProp) {
      rig.wateringCanProp.rotation.x = 0.38 + tapBurst * 0.16;
    }
    rig.head.rotation.x = 0.22;
    rig.head.rotation.y = sweep * 0.14;
  } else if (action === 'feedFish') {
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    if (choreStep === 0) {
      // Sprinkling tropical fish food flakes over top rim of aquarium
      rig.bodyGroup.rotation.x = 0.08;
      rig.leftArm.rotation.x = -0.35;
      rig.leftArm.rotation.z = 0.16;
      const shakeFreq = tapBurst > 0 ? 20 : 9.5;
      rig.rightArm.rotation.x = -1.55 + Math.sin(elapsed * shakeFreq) * 0.2;
      rig.rightArm.rotation.z = -0.22 + Math.cos(elapsed * shakeFreq) * 0.14;
      rig.rightArm.rotation.y = -0.18;
      rig.head.rotation.x = 0.12;
      rig.head.rotation.y = Math.sin(elapsed * 2.4) * 0.08;
    } else if (choreStep === 1) {
      // Wiping front glass walls of aquarium with sponge
      rig.bodyGroup.rotation.x = 0.06;
      rig.leftArm.rotation.x = -0.32;
      rig.leftArm.rotation.z = 0.16;
      const wipeFreq = tapBurst > 0 ? 16 : 8.5;
      rig.rightArm.rotation.x = -1.25 + Math.sin(elapsed * wipeFreq) * 0.15;
      rig.rightArm.rotation.z = -0.25 + Math.cos(elapsed * wipeFreq) * 0.25;
      rig.head.rotation.x = 0.1;
    } else {
      // Checking bubble filter & admiring bright swimming fish
      rig.bodyGroup.rotation.x = 0.04;
      rig.leftArm.rotation.x = -0.35;
      rig.leftArm.rotation.z = 0.16;
      rig.rightArm.rotation.x = -1.18 + Math.sin(elapsed * 6) * 0.09;
      rig.rightArm.rotation.z = -0.35;
      rig.head.rotation.x = 0.08;
      rig.head.rotation.y = -0.14 + Math.sin(elapsed * 2) * 0.06;
    }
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
  } else if (action === 'drive') {
    // Seated comfortably in driver's seat gripping the car steering wheel well below roof!
    rig.leftLeg.rotation.x = -1.48;
    rig.rightLeg.rotation.x = -1.48;
    rig.bodyGroup.position.y = 0.44;
    rig.bodyGroup.rotation.x = -0.04;
    const steerTurn = Math.sin(elapsed * 2.2) * 0.06;
    rig.leftArm.rotation.x = -1.08 + steerTurn;
    rig.rightArm.rotation.x = -1.08 - steerTurn;
    rig.leftArm.rotation.z = -0.12;
    rig.rightArm.rotation.z = 0.12;
    rig.head.rotation.x = 0.02;
    rig.head.rotation.y = Math.sin(elapsed * 1.6) * 0.08;
  } else if (action === 'rideBike') {
    // Straddling motorbike or scooter seat gripping handlebars!
    rig.leftLeg.rotation.x = -0.95;
    rig.rightLeg.rotation.x = -0.95;
    rig.leftLeg.rotation.z = -0.22;
    rig.rightLeg.rotation.z = 0.22;
    rig.bodyGroup.position.y = 0.62;
    rig.bodyGroup.rotation.x = 0.16;
    rig.leftArm.rotation.x = -1.18;
    rig.rightArm.rotation.x = -1.18;
    rig.leftArm.rotation.z = -0.26;
    rig.rightArm.rotation.z = 0.26;
    rig.head.rotation.x = -0.08;
    rig.head.rotation.y = Math.sin(elapsed * 1.8) * 0.06;
  } else if (action === 'stumble') {
    // Knockback wobble reaction when bumped by traffic
    const wob = Math.sin(elapsed * 18) * 0.26;
    rig.bodyGroup.position.y = 0.7;
    rig.bodyGroup.rotation.x = -0.35 + wob * 0.4;
    rig.bodyGroup.rotation.z = wob;
    rig.leftArm.rotation.x = -1.3;
    rig.rightArm.rotation.x = -1.3;
    rig.leftArm.rotation.z = -0.55;
    rig.rightArm.rotation.z = 0.55;
    rig.leftLeg.rotation.x = 0.35;
    rig.rightLeg.rotation.x = -0.35;
  } else if (action === 'sleep') {
    rig.bodyGroup.rotation.x = -Math.PI / 2;
    rig.bodyGroup.position.y = 0.55;
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
  } else if (action === 'receiveMoney') {
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    rig.leftArm.rotation.x = -0.15;
    rig.leftArm.rotation.z = -0.12;
    rig.rightArm.rotation.x = -1.08 + Math.sin(elapsed * 7) * 0.08;
    rig.rightArm.rotation.z = 0.2;
    rig.rightArm.rotation.y = 0.12;
    rig.head.rotation.x = 0.08 + Math.sin(elapsed * 5) * 0.04;
    rig.head.rotation.y = Math.sin(elapsed * 2.5) * 0.06;
  } else if (action === 'swim') {
    if (moveSpeed > 0.12) {
      const stroke = elapsed * (moveSpeed > 2.4 ? 6.4 : 4.8);
      rig.bodyGroup.position.y = 0.24 + Math.sin(stroke * 2) * 0.025;
      rig.bodyGroup.rotation.x = 1.28;
      rig.bodyGroup.rotation.z = Math.sin(stroke) * 0.16;
      rig.head.rotation.x = -1.02 + Math.sin(stroke * 2) * 0.06;
      rig.head.rotation.y = Math.sin(stroke) * 0.14;
      rig.leftArm.rotation.x = -stroke;
      rig.rightArm.rotation.x = -(stroke + Math.PI);
      rig.leftArm.rotation.z = -0.26 - Math.max(0, Math.sin(stroke)) * 0.22;
      rig.rightArm.rotation.z = 0.26 + Math.max(0, -Math.sin(stroke)) * 0.22;
      const kick = Math.sin(elapsed * 11.5) * 0.36;
      rig.leftLeg.rotation.x = kick;
      rig.rightLeg.rotation.x = -kick;
    } else {
      const bob = Math.sin(elapsed * 3.0) * 0.04;
      rig.bodyGroup.position.y = 0.36 + bob;
      rig.bodyGroup.rotation.x = 0.22;
      rig.head.rotation.x = -0.14;
      rig.head.rotation.y = Math.sin(elapsed * 1.1) * 0.08;
      rig.leftArm.rotation.x = -0.68 + Math.sin(elapsed * 4.2) * 0.18;
      rig.rightArm.rotation.x = -0.68 + Math.sin(elapsed * 4.2 + 0.8) * 0.18;
      rig.leftArm.rotation.z = -0.52 + Math.cos(elapsed * 4.2) * 0.24;
      rig.rightArm.rotation.z = 0.52 - Math.cos(elapsed * 4.2) * 0.24;
      rig.leftLeg.rotation.x = -0.2 + Math.sin(elapsed * 5.2) * 0.28;
      rig.rightLeg.rotation.x = -0.2 - Math.sin(elapsed * 5.2) * 0.28;
    }
  } else {
    // Natural graceful A-pose matching portrait silhouette
    const sway = Math.sin(elapsed * 2.0) * 0.022;
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    rig.leftArm.rotation.x = 0.03 + sway;
    rig.rightArm.rotation.x = 0.03 - sway;
    rig.leftArm.rotation.z = -0.15;
    rig.rightArm.rotation.z = 0.15;
    rig.head.rotation.y = Math.sin(elapsed * 0.9) * 0.07;
    if (moveSpeed > 0.1) {
      rig.bodyGroup.position.y = 0.84 + Math.abs(Math.sin(elapsed * 8)) * 0.03;
    }
  }
}

export function createUmeshRig(): CharacterRig {
  const root = new THREE.Group();
  // Cute Pixar-chibi proportions slightly taller than Purnima (~1.47m)
  root.scale.setScalar(0.78);

  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0.86;
  root.add(bodyGroup);

  const hairTex = createHairStrandTexture();
  const faceTex = createPurnimaFaceTexture();
  const irisTex = createEyeIrisTexture('golden');
  const badgeTex = createUmeshTeeBadgeTexture();

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xf8d0b4,
    roughness: 0.54,
    metalness: 0.02,
  });
  const headSkinMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: faceTex,
    roughness: 0.52,
    metalness: 0.02,
  });
  const noseBlushMat = new THREE.MeshStandardMaterial({
    color: 0xf4a188,
    roughness: 0.48,
    metalness: 0.02,
  });
  const innerEarMat = new THREE.MeshStandardMaterial({
    color: 0xe69c7e,
    roughness: 0.65,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: hairTex,
    roughness: 0.42,
    metalness: 0.06,
    side: THREE.DoubleSide,
  });

  // Materials switched between Casual Portrait Look (Cyan Tee + Brown Zip Hoodie + Slate Cargo Pants + Red Sneakers)
  // and Office Work Look (Blue Dress Shirt + Tie + Navy Slacks + Leather Shoes)
  const torsoMat = new THREE.MeshStandardMaterial({ color: 0x18b6f2, roughness: 0.66, metalness: 0.03 });
  const hoodieMat = new THREE.MeshStandardMaterial({ color: 0x453a35, roughness: 0.72, metalness: 0.04 });
  const hoodieTrimMat = new THREE.MeshStandardMaterial({ color: 0x2b2421, roughness: 0.65 });
  const zipperMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.75 });
  const drawstringMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.6 });
  const badgeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: badgeTex, roughness: 0.6 });

  const sleeveUpperMat = new THREE.MeshStandardMaterial({ color: 0x453a35, roughness: 0.7 });
  const collarMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.52 });
  const tieMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.38, metalness: 0.15 });
  const beltMat = new THREE.MeshStandardMaterial({ color: 0x271c15, roughness: 0.38, metalness: 0.25 });
  const buckleMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.85 });

  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x465266, roughness: 0.72, metalness: 0.04 });
  const cuffMat = new THREE.MeshStandardMaterial({ color: 0x384355, roughness: 0.75 });
  const sockMat = new THREE.MeshStandardMaterial({ color: 0xdc382c, roughness: 0.75 });
  const shoeMainMat = new THREE.MeshStandardMaterial({ color: 0xe03d2f, roughness: 0.42, metalness: 0.06 });
  const shoeSoleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
  const shoeTongueMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
  const watchMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.9 });

  const officeParts: THREE.Object3D[] = [];
  const casualParts: THREE.Object3D[] = [];

  // 1) Torso Base (Cyan Tee in Casual / Crisp Blue Shirt in Office)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.152, 0.146, 0.48, 22), torsoMat);
  torso.position.y = 0.29;
  torso.scale.set(1.12, 1.0, 0.78);
  torso.castShadow = true;
  bodyGroup.add(torso);

  const neckSkinReveal = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.105, 0.06, 16), skinMat);
  neckSkinReveal.position.set(0, 0.53, 0.008);
  neckSkinReveal.scale.set(1.1, 1.0, 0.8);
  bodyGroup.add(neckSkinReveal);

  // Casual Portrait Graphic Badge on Cyan Tee
  const teeBadge = new THREE.Mesh(new THREE.CircleGeometry(0.088, 24), badgeMat);
  teeBadge.position.set(0, 0.34, 0.122);
  bodyGroup.add(teeBadge);
  casualParts.push(teeBadge);

  // Casual Open Brown Zip Hoodie (Left & Right front flaps, back coat, rolled hood collar, drawstrings & zippers)
  const jacketBack = new THREE.Mesh(
    new THREE.CylinderGeometry(0.168, 0.164, 0.46, 20, 1, false, Math.PI * 0.38, Math.PI * 1.24),
    hoodieMat
  );
  jacketBack.position.set(0, 0.29, -0.006);
  jacketBack.scale.set(1.14, 1.0, 0.82);
  jacketBack.castShadow = true;
  bodyGroup.add(jacketBack);
  casualParts.push(jacketBack);

  [-1, 1].forEach((side) => {
    const frontPanel = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.44, 0.095), hoodieMat);
    frontPanel.position.set(side * 0.132, 0.285, 0.078);
    frontPanel.rotation.y = side * -0.18;
    frontPanel.castShadow = true;
    bodyGroup.add(frontPanel);
    casualParts.push(frontPanel);

    const lapelRib = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.43, 0.025), zipperMat);
    lapelRib.position.set(side * 0.092, 0.285, 0.12);
    bodyGroup.add(lapelRib);
    casualParts.push(lapelRib);

    const pocketSlit = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.09, 0.018), hoodieTrimMat);
    pocketSlit.position.set(side * 0.138, 0.16, 0.118);
    pocketSlit.rotation.z = side * 0.12;
    bodyGroup.add(pocketSlit);
    casualParts.push(pocketSlit);

    // Gray drawstrings hanging on front chest
    const string = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.15, 6), drawstringMat);
    string.position.set(side * 0.062, 0.41, 0.132);
    string.rotation.z = side * -0.08;
    bodyGroup.add(string);
    casualParts.push(string);
  });

  // Plump Hoodie Hood Resting Around Neck & Shoulders
  const hoodCollar = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.044, 12, 22, Math.PI * 1.45), hoodieMat);
  hoodCollar.rotation.x = Math.PI / 2 + 0.18;
  hoodCollar.rotation.z = -Math.PI * 0.22;
  hoodCollar.position.set(0, 0.515, -0.012);
  hoodCollar.castShadow = true;
  bodyGroup.add(hoodCollar);
  casualParts.push(hoodCollar);

  // Office Suit Accents (toggled on during Umesh office hours)
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.126, 0.06, 12), collarMat);
  collar.position.y = 0.54;
  bodyGroup.add(collar);
  officeParts.push(collar);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.046, 0.24), beltMat);
  belt.position.y = 0.055;
  bodyGroup.add(belt);
  officeParts.push(belt);

  const beltBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.04, 0.018), buckleMat);
  beltBuckle.position.set(0, 0.055, 0.122);
  bodyGroup.add(beltBuckle);
  officeParts.push(beltBuckle);

  const tie = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.28, 4), tieMat);
  tie.position.set(0, 0.32, 0.128);
  tie.rotation.z = Math.PI;
  bodyGroup.add(tie);
  officeParts.push(tie);

  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.068, 0.016), collarMat);
  pocket.position.set(0.095, 0.39, 0.12);
  bodyGroup.add(pocket);
  officeParts.push(pocket);

  const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.055, 6), buckleMat);
  pen.position.set(0.11, 0.43, 0.125);
  bodyGroup.add(pen);
  officeParts.push(pen);

  // Pelvis / Hip Bridge connecting torso to cargo pants cleanly
  const hips = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.148, 0.12, 18), pantsMat);
  hips.position.y = 0.02;
  hips.scale.set(1.1, 1.0, 0.8);
  hips.castShadow = true;
  bodyGroup.add(hips);

  // Slender Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.064, 0.11, 14), skinMat);
  neck.position.y = 0.565;
  neck.castShadow = true;
  bodyGroup.add(neck);

  // 2) Cute Expressive Pixar-Style Head + Luminous Golden-Brown Eyes + Messy Spiky Hair!
  const head = new THREE.Group();
  head.position.y = 0.765;
  bodyGroup.add(head);

  const headMesh = new THREE.Mesh(createChibiHeadGeometry(), headSkinMat);
  headMesh.castShadow = true;
  head.add(headMesh);

  // Prominent Cute Chibi Ears
  [-0.282, 0.282].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), skinMat);
    ear.position.set(ex, -0.022, -0.004);
    ear.scale.set(0.48, 0.95, 0.65);
    head.add(ear);

    const earInner = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), innerEarMat);
    earInner.position.set(ex * 0.994, -0.022, 0.012);
    earInner.scale.set(0.32, 0.7, 0.44);
    head.add(earInner);
  });

  // 1) Seamless 360-degree Sculpted Chestnut Boy Hair Shell (eliminates scalp gaps & floating edges!)
  const boyHairShell = new THREE.Mesh(createBoyHairShellGeometry(), hairMat);
  boyHairShell.castShadow = true;
  head.add(boyHairShell);

  // 2) Cohesive Layered Tousled Crown Spikes & Soft Swept Forehead Fringe (matching cute boy portrait!)
  const boyLocks: [THREE.Vector3[], number, number][] = [
    // Signature curved upward-swept center-left peak lock
    [
      [
        new THREE.Vector3(-0.01, 0.245, 0.01),
        new THREE.Vector3(-0.055, 0.345, 0.035),
        new THREE.Vector3(-0.115, 0.425, 0.025),
      ],
      0.072,
      0.042,
    ],
    // Soft secondary crown spike tilting upward-left
    [
      [
        new THREE.Vector3(0.06, 0.245, 0.03),
        new THREE.Vector3(0.005, 0.34, 0.075),
        new THREE.Vector3(-0.045, 0.395, 0.095),
      ],
      0.064,
      0.036,
    ],
    // Right-crown tousled wave crest
    [
      [
        new THREE.Vector3(0.085, 0.245, 0.0),
        new THREE.Vector3(0.165, 0.315, 0.035),
        new THREE.Vector3(0.225, 0.345, 0.065),
      ],
      0.062,
      0.034,
    ],
    // Left-crown side-swept tousled tuft
    [
      [
        new THREE.Vector3(-0.1, 0.24, 0.04),
        new THREE.Vector3(-0.215, 0.28, 0.055),
        new THREE.Vector3(-0.325, 0.295, 0.035),
      ],
      0.062,
      0.032,
    ],
    // Sweeping front-top layered curl flowing cleanly across upper forehead (stays safely above brows!)
    [
      [
        new THREE.Vector3(0.115, 0.24, 0.095),
        new THREE.Vector3(-0.01, 0.248, 0.212),
        new THREE.Vector3(-0.165, 0.212, 0.215),
        new THREE.Vector3(-0.275, 0.178, 0.125),
      ],
      0.07,
      0.03,
    ],
    // Soft center-right fringe lock tucking nicely above right brow
    [
      [
        new THREE.Vector3(0.085, 0.225, 0.145),
        new THREE.Vector3(0.025, 0.188, 0.238),
        new THREE.Vector3(-0.072, 0.155, 0.246),
      ],
      0.048,
      0.02,
    ],
    // Right temple layered fringe curling gently toward ear
    [
      [
        new THREE.Vector3(0.125, 0.218, 0.135),
        new THREE.Vector3(0.195, 0.182, 0.2),
        new THREE.Vector3(0.258, 0.128, 0.14),
      ],
      0.046,
      0.02,
    ],
    // Left temple layered curl framing left brow/ear
    [
      [
        new THREE.Vector3(-0.15, 0.195, 0.105),
        new THREE.Vector3(-0.248, 0.175, 0.115),
        new THREE.Vector3(-0.325, 0.15, 0.07),
      ],
      0.05,
      0.024,
    ],
    // Neat sideburns framing front of left & right ears
    [
      [
        new THREE.Vector3(0.21, 0.165, 0.055),
        new THREE.Vector3(0.268, 0.105, 0.075),
        new THREE.Vector3(0.272, 0.025, 0.068),
      ],
      0.044,
      0.018,
    ],
    [
      [
        new THREE.Vector3(-0.21, 0.165, 0.055),
        new THREE.Vector3(-0.268, 0.105, 0.075),
        new THREE.Vector3(-0.272, 0.025, 0.068),
      ],
      0.044,
      0.018,
    ],
    // Back-crown layered locks for crisp 360-degree orbit silhouette
    [
      [
        new THREE.Vector3(0.01, 0.24, -0.09),
        new THREE.Vector3(-0.04, 0.285, -0.2),
        new THREE.Vector3(-0.085, 0.295, -0.275),
      ],
      0.06,
      0.03,
    ],
    [
      [
        new THREE.Vector3(0.11, 0.205, -0.12),
        new THREE.Vector3(0.185, 0.21, -0.22),
        new THREE.Vector3(0.235, 0.17, -0.265),
      ],
      0.052,
      0.026,
    ],
  ];

  boyLocks.forEach(([pts, w, th]) => {
    head.add(createTaperedHairLock(pts, w, th, hairMat));
  });

  // Big Warm Expressive Boy Eyes + Soft Arched Brows + Cute Rosy Smile
  const eyeWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.2,
    emissive: 0xffffff,
    emissiveIntensity: 0.16,
  });
  const irisMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: irisTex,
    roughness: 0.15,
    metalness: 0.04,
    emissive: 0x452205,
    emissiveIntensity: 0.25,
  });
  const catchMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lashMat = new THREE.MeshStandardMaterial({ color: 0x241208, roughness: 0.55 });
  const browMat = new THREE.MeshStandardMaterial({ color: 0x4a2c19, roughness: 0.65 });
  const lipMat = new THREE.MeshStandardMaterial({ color: 0xdf826e, roughness: 0.48 });
  const lipLineMat = new THREE.MeshBasicMaterial({ color: 0x9c5142 });

  const eyelids: THREE.Mesh[] = [];

  [-0.095, 0.095].forEach((ex) => {
    const sign = ex > 0 ? 1 : -1;
    const eyeGrp = new THREE.Group();
    eyeGrp.position.set(ex, 0.008, 0.246);
    eyeGrp.rotation.y = sign * 0.13;
    head.add(eyeGrp);

    const eyeWhite = new THREE.Mesh(new THREE.SphereGeometry(0.063, 22, 18), eyeWhiteMat);
    eyeWhite.scale.set(1.07, 1.15, 0.38);
    eyeGrp.add(eyeWhite);

    const irisDisc = new THREE.Mesh(new THREE.CircleGeometry(0.046, 24), irisMat);
    irisDisc.position.set(-sign * 0.003, -0.002, 0.0246);
    irisDisc.scale.set(1.0, 1.06, 1.0);
    eyeGrp.add(irisDisc);

    const catchMain = new THREE.Mesh(new THREE.SphereGeometry(0.0125, 8, 8), catchMat);
    catchMain.position.set(0.0135, 0.0155, 0.028);
    eyeGrp.add(catchMain);

    const catchSub = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 6, 6), catchMat);
    catchSub.position.set(-0.013, -0.013, 0.028);
    eyeGrp.add(catchSub);

    // Clean friendly upper eyelid crease
    const upperLidRimCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-sign * 0.058, 0.008, 0.014),
      new THREE.Vector3(-sign * 0.022, 0.056, 0.022),
      new THREE.Vector3(sign * 0.022, 0.06, 0.023),
      new THREE.Vector3(sign * 0.06, 0.014, 0.013),
    ]);
    const upperLidRim = new THREE.Mesh(
      new THREE.TubeGeometry(upperLidRimCurve, 14, 0.0062, 6, false),
      lashMat
    );
    eyeGrp.add(upperLidRim);

    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
      skinMat
    );
    lid.position.set(0, 0.01, 0.003);
    lid.scale.set(1.08, 1.15, 0.44);
    lid.rotation.x = -0.35;
    lid.visible = false;
    eyeGrp.add(lid);
    eyelids.push(lid);

    // Warm friendly boyish arched eyebrows clearly framing upper eye
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-sign * 0.048, 0.078, 0.001),
      new THREE.Vector3(-sign * 0.004, 0.094, 0.005),
      new THREE.Vector3(sign * 0.048, 0.078, -0.003),
    ]);
    const brow = new THREE.Mesh(new THREE.TubeGeometry(browCurve, 12, 0.0098, 7, false), browMat);
    eyeGrp.add(brow);
  });

  // Cute Rounded Rosy Button Nose + Sweet Happy Boy Smile
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.0225, 12, 12), noseBlushMat);
  nose.position.set(0, -0.043, 0.268);
  nose.scale.set(1.12, 0.85, 0.88);
  head.add(nose);

  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.056, -0.082, 0.246),
    new THREE.Vector3(-0.026, -0.097, 0.256),
    new THREE.Vector3(0.0, -0.101, 0.258),
    new THREE.Vector3(0.026, -0.097, 0.256),
    new THREE.Vector3(0.056, -0.082, 0.246),
  ]);
  const smile = new THREE.Mesh(new THREE.TubeGeometry(smileCurve, 16, 0.0072, 7, false), lipMat);
  head.add(smile);

  const smileCreaseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.059, -0.079, 0.247),
    new THREE.Vector3(-0.026, -0.094, 0.258),
    new THREE.Vector3(0.0, -0.098, 0.26),
    new THREE.Vector3(0.026, -0.094, 0.258),
    new THREE.Vector3(0.059, -0.079, 0.247),
  ]);
  const smileCrease = new THREE.Mesh(
    new THREE.TubeGeometry(smileCreaseCurve, 16, 0.0032, 6, false),
    lipLineMat
  );
  head.add(smileCrease);

  // 3) Arms (Rolled Hoodie Sleeves in Casual / Dress Shirt Sleeves in Office + Sculpted Hands!)
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.225, 0.49, 0);
  const leftShoulder = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 10), sleeveUpperMat);
  leftArm.add(leftShoulder);
  const leftSleeve = makeRoundedLimb(0.056, 0.16, sleeveUpperMat);
  leftSleeve.position.y = -0.105;
  leftArm.add(leftSleeve);
  const leftSleeveCuff = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.015, 8, 14), hoodieTrimMat);
  leftSleeveCuff.rotation.x = Math.PI / 2;
  leftSleeveCuff.position.y = -0.185;
  leftArm.add(leftSleeveCuff);
  casualParts.push(leftSleeveCuff);
  const leftForearm = makeRoundedLimb(0.044, 0.15, skinMat);
  leftForearm.position.y = -0.27;
  leftArm.add(leftForearm);
  const watch = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.01, 6, 14), watchMat);
  watch.rotation.x = Math.PI / 2;
  watch.position.y = -0.32;
  leftArm.add(watch);
  officeParts.push(watch);
  const leftHand = createSculptedHand(skinMat, false);
  leftHand.position.y = -0.37;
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
  rightArm.position.set(0.225, 0.49, 0);
  const rightShoulder = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 10), sleeveUpperMat);
  rightArm.add(rightShoulder);
  const rightSleeve = makeRoundedLimb(0.056, 0.16, sleeveUpperMat);
  rightSleeve.position.y = -0.105;
  rightArm.add(rightSleeve);
  const rightSleeveCuff = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.015, 8, 14), hoodieTrimMat);
  rightSleeveCuff.rotation.x = Math.PI / 2;
  rightSleeveCuff.position.y = -0.185;
  rightArm.add(rightSleeveCuff);
  casualParts.push(rightSleeveCuff);
  const rightForearm = makeRoundedLimb(0.044, 0.15, skinMat);
  rightForearm.position.y = -0.27;
  rightArm.add(rightForearm);
  const rightHand = createSculptedHand(skinMat, true);
  rightHand.position.y = -0.37;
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

  // 4) Slate Cargo Pants with Articulated Knee Joint, Rolled Cuffs, Red Socks & Sneakers!
  function buildLeg(isRight: boolean) {
    const sign = isRight ? 1 : -1;
    const leg = new THREE.Group();
    leg.position.set(sign * 0.096, -0.04, 0);

    const thighMesh = makeRoundedLimb(0.074, 0.22, pantsMat);
    thighMesh.position.y = -0.17;
    leg.add(thighMesh);

    // Side cargo pocket + brass button on thigh
    const cargoPocket = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.12, 0.098), pantsMat);
    cargoPocket.position.set(sign * 0.068, -0.2, 0.005);
    cargoPocket.castShadow = true;
    leg.add(cargoPocket);
    casualParts.push(cargoPocket);

    const pocketBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.01, 8), buckleMat);
    pocketBtn.rotation.z = Math.PI / 2;
    pocketBtn.position.set(sign * 0.088, -0.17, 0.025);
    leg.add(pocketBtn);
    casualParts.push(pocketBtn);

    // Knee articulation pivot for realistic seated posture (straight at 0 when standing/walking)
    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.35, 0);
    leg.add(kneePivot);

    const shinMesh = makeRoundedLimb(0.064, 0.24, pantsMat);
    shinMesh.position.y = -0.17;
    kneePivot.add(shinMesh);

    // Thick rolled cargo pant cuff above ankle
    const rolledCuff = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.02, 8, 16), cuffMat);
    rolledCuff.rotation.x = Math.PI / 2;
    rolledCuff.position.y = -0.22;
    kneePivot.add(rolledCuff);
    casualParts.push(rolledCuff);

    // Red sock peeking cleanly between rolled cuff and sneaker
    const redSock = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.044, 0.13, 12), sockMat);
    redSock.position.y = -0.31;
    kneePivot.add(redSock);
    casualParts.push(redSock);

    // Sneaker / Loafer Shoe Unit (sole flush cleanly at root y = 0 when straight)
    const shoeGrp = new THREE.Group();
    shoeGrp.position.set(0, -0.41, 0.032);

    const shoeSole = new THREE.Mesh(new THREE.BoxGeometry(0.128, 0.036, 0.225), shoeSoleMat);
    shoeSole.position.set(0, -0.042, 0.006);
    shoeSole.castShadow = true;
    shoeGrp.add(shoeSole);
    casualParts.push(shoeSole);

    const shoeUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.105, 8, 12), shoeMainMat);
    shoeUpper.rotation.x = Math.PI / 2;
    shoeUpper.scale.set(1.02, 1.0, 0.78);
    shoeUpper.position.set(0, -0.005, 0.002);
    shoeUpper.castShadow = true;
    shoeGrp.add(shoeUpper);

    const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), shoeSoleMat);
    toeCap.scale.set(1.04, 0.72, 1.0);
    toeCap.position.set(0, -0.015, 0.082);
    shoeGrp.add(toeCap);
    casualParts.push(toeCap);

    const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.068, 0.026), shoeTongueMat);
    tongue.position.set(0, 0.048, -0.008);
    tongue.rotation.x = -0.35;
    shoeGrp.add(tongue);
    casualParts.push(tongue);

    // Cream shoelaces
    for (let li = 0; li < 3; li++) {
      const lace = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.01, 0.012), shoeSoleMat);
      lace.position.set(0, 0.028 - li * 0.012, 0.018 + li * 0.02);
      shoeGrp.add(lace);
      casualParts.push(lace);
    }

    kneePivot.add(shoeGrp);
    bodyGroup.add(leg);
    return { leg, kneePivot, thighMesh, shinMesh, shoeUpper };
  }

  const leftBuilt = buildLeg(false);
  const rightBuilt = buildLeg(true);

  return {
    root,
    bodyGroup,
    head,
    leftArm,
    rightArm,
    leftLeg: leftBuilt.leg,
    rightLeg: rightBuilt.leg,
    leftKnee: leftBuilt.kneePivot,
    rightKnee: rightBuilt.kneePivot,
    outfitParts: [torso, leftSleeve, rightSleeve, leftShoulder, rightShoulder],
    officeParts,
    casualParts,
    sleepwearParts: [
      leftBuilt.thighMesh,
      rightBuilt.thighMesh,
      leftBuilt.shinMesh,
      rightBuilt.shinMesh,
      hips,
      leftBuilt.shoeUpper,
      rightBuilt.shoeUpper,
    ],
    propGroup,
    tiffinProp,
    briefcaseProp,
    cashProp,
    eyelids,
  };
}

export function setUmeshOutfit(rig: CharacterRig, mode: 'office' | 'sleepwear') {
  const isOffice = mode === 'office';
  const shirtColor = isOffice ? 0x2563eb : 0x18b6f2;
  const sleeveColor = isOffice ? 0x2563eb : 0x453a35;
  const pantsColor = isOffice ? 0x1e293b : 0x465266;
  const shoeColor = isOffice ? 0x451a03 : 0xe03d2f;

  if (rig.outfitParts[0]) {
    (rig.outfitParts[0].material as THREE.MeshStandardMaterial).color.setHex(shirtColor);
  }
  for (let i = 1; i < rig.outfitParts.length; i++) {
    (rig.outfitParts[i].material as THREE.MeshStandardMaterial).color.setHex(sleeveColor);
  }

  if (rig.sleepwearParts) {
    // indices 0..4 = thighs + shins + hips; indices 5..6 = shoe uppers
    for (let i = 0; i < Math.min(5, rig.sleepwearParts.length); i++) {
      (rig.sleepwearParts[i].material as THREE.MeshStandardMaterial).color.setHex(pantsColor);
    }
    for (let i = 5; i < rig.sleepwearParts.length; i++) {
      (rig.sleepwearParts[i].material as THREE.MeshStandardMaterial).color.setHex(shoeColor);
    }
  }

  rig.officeParts?.forEach((obj) => {
    obj.visible = isOffice;
  });
  rig.casualParts?.forEach((obj) => {
    obj.visible = !isOffice;
  });
}

export function animateUmesh(
  rig: CharacterRig,
  mode: UmeshAnimMode,
  elapsed: number,
  props?: { tiffin?: boolean; briefcase?: boolean; cash?: boolean }
) {
  rig.bodyGroup.rotation.set(0, 0, 0);
  rig.bodyGroup.position.y = 0.86;
  rig.head.rotation.set(0, 0, 0);
  rig.leftArm.rotation.set(0, 0, 0);
  rig.rightArm.rotation.set(0, 0, 0);
  if (rig.leftKnee) rig.leftKnee.rotation.set(0, 0, 0);
  if (rig.rightKnee) rig.rightKnee.rotation.set(0, 0, 0);

  if (rig.eyelids) {
    const blinkCycle = (elapsed + 1.7) % 4.4;
    const isBlinking = blinkCycle > 4.26 || mode === 'sleep';
    rig.eyelids.forEach((lid) => {
      lid.visible = isBlinking;
      lid.scale.y = isBlinking ? 1.85 : 1.05;
    });
  }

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
    rig.leftArm.rotation.z = -0.1;
    rig.rightArm.rotation.z = 0.1;
    rig.bodyGroup.position.y = 0.86 + Math.abs(Math.sin(phase)) * 0.04;
  } else if (mode === 'getReady') {
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    rig.rightArm.rotation.x = -1.55 + Math.sin(elapsed * 5.5) * 0.14;
    rig.rightArm.rotation.z = -0.34;
    rig.leftArm.rotation.x = -0.82;
    rig.leftArm.rotation.z = 0.24;
    rig.head.rotation.x = 0.1;
    rig.head.rotation.y = Math.sin(elapsed * 2.2) * 0.1;
  } else if (mode === 'giveMoney') {
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    rig.rightArm.rotation.x = -1.16 + Math.sin(elapsed * 4.5) * 0.07;
    rig.rightArm.rotation.z = -0.12;
    rig.leftArm.rotation.x = -0.25;
    rig.leftArm.rotation.z = 0.12;
    rig.head.rotation.x = 0.06;
  } else if (mode === 'eat') {
    rig.leftLeg.rotation.x = -1.35;
    rig.rightLeg.rotation.x = -1.35;
    if (rig.leftKnee) rig.leftKnee.rotation.x = 1.28;
    if (rig.rightKnee) rig.rightKnee.rotation.x = 1.28;
    rig.bodyGroup.position.y = 0.62;
    rig.rightArm.rotation.x = -0.95 + Math.sin(elapsed * 4.8) * 0.34;
    rig.rightArm.rotation.z = -0.18;
    rig.leftArm.rotation.x = -0.68;
    rig.head.rotation.x = 0.12 + Math.sin(elapsed * 5.2) * 0.04;
    rig.head.rotation.y = Math.sin(elapsed * 2.0) * 0.07;
  } else if (mode === 'watchTV') {
    rig.leftLeg.rotation.x = -1.38;
    rig.rightLeg.rotation.x = -1.38;
    if (rig.leftKnee) rig.leftKnee.rotation.x = 1.32;
    if (rig.rightKnee) rig.rightKnee.rotation.x = 1.32;
    rig.bodyGroup.position.y = 0.59;
    rig.bodyGroup.rotation.x = -0.06;
    rig.leftArm.rotation.x = -0.44;
    rig.rightArm.rotation.x = -0.48 + Math.sin(elapsed * 2.2) * 0.06;
    rig.head.rotation.y = Math.sin(elapsed * 1.2) * 0.09;
  } else if (mode === 'work') {
    // Realistic bent-knee posture seated squarely on the ergonomic chair typing & operating mouse
    rig.leftLeg.rotation.x = -1.48;
    rig.rightLeg.rotation.x = -1.48;
    if (rig.leftKnee) rig.leftKnee.rotation.x = 1.44;
    if (rig.rightKnee) rig.rightKnee.rotation.x = 1.44;
    rig.bodyGroup.position.y = 0.595;
    rig.bodyGroup.rotation.x = 0.09 + Math.sin(elapsed * 1.1) * 0.015;
    rig.bodyGroup.rotation.y = Math.sin(elapsed * 0.55) * 0.035;

    const cycle = elapsed % 6.2;
    const usingMouse = cycle > 4.2;
    // Left arm types actively on keyboard (shifts slightly right toward laptop center)
    rig.leftArm.rotation.x = usingMouse
      ? -1.12 + Math.sin(elapsed * 4.0) * 0.02
      : -1.16 + Math.sin(elapsed * 17.5) * 0.055;
    rig.leftArm.rotation.z = -0.14;
    rig.leftArm.rotation.y = 0.16;

    // Right arm alternates between keyboard typing and gliding right to wireless mouse on pad
    if (usingMouse) {
      rig.rightArm.rotation.x = -1.14 + Math.sin(elapsed * 6.5) * 0.025;
      rig.rightArm.rotation.z = 0.24 + Math.sin(elapsed * 3.2) * 0.04;
      rig.rightArm.rotation.y = -0.22;
    } else {
      rig.rightArm.rotation.x = -1.16 + Math.cos(elapsed * 19.0) * 0.055;
      rig.rightArm.rotation.z = 0.12;
      rig.rightArm.rotation.y = -0.08;
    }

    // Head glances smoothly between primary laptop screen and left curved analytics monitor
    const lookMonitor = (elapsed % 7.5) > 4.5 ? 0.28 : 0.04;
    rig.head.rotation.x = 0.13 + Math.sin(elapsed * 2.6) * 0.03;
    rig.head.rotation.y = THREE.MathUtils.lerp(0.02, lookMonitor, 0.5 + 0.5 * Math.sin(elapsed * 0.9)) + Math.sin(elapsed * 1.4) * 0.04;
  } else if (mode === 'drive') {
    // Seated comfortably in driver's seat gripping the car steering wheel well below roof!
    rig.leftLeg.rotation.x = -1.46;
    rig.rightLeg.rotation.x = -1.46;
    if (rig.leftKnee) rig.leftKnee.rotation.x = 1.24;
    if (rig.rightKnee) rig.rightKnee.rotation.x = 1.24;
    rig.bodyGroup.position.y = 0.46;
    rig.bodyGroup.rotation.x = -0.04;
    const steerTurn = Math.sin(elapsed * 2.2) * 0.06;
    rig.leftArm.rotation.x = -1.08 + steerTurn;
    rig.rightArm.rotation.x = -1.08 - steerTurn;
    rig.leftArm.rotation.z = -0.12;
    rig.rightArm.rotation.z = 0.12;
    rig.head.rotation.x = 0.02;
    rig.head.rotation.y = Math.sin(elapsed * 1.6) * 0.08;
  } else if (mode === 'sleep') {
    rig.bodyGroup.rotation.x = -Math.PI / 2;
    rig.bodyGroup.position.y = 0.55;
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
  } else {
    const s = Math.sin(elapsed * 2) * 0.025;
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    rig.leftArm.rotation.x = 0.03 + s;
    rig.rightArm.rotation.x = 0.03 - s;
    rig.leftArm.rotation.z = -0.12;
    rig.rightArm.rotation.z = 0.12;
    rig.head.rotation.y = Math.sin(elapsed * 0.85) * 0.06;
  }
}

let sharedNpcFaceTex: THREE.CanvasTexture | null = null;
let sharedNpcHairTex: THREE.CanvasTexture | null = null;
let sharedNpcIrisAmberTex: THREE.CanvasTexture | null = null;
let sharedNpcIrisGoldTex: THREE.CanvasTexture | null = null;
let sharedChibiHeadGeo: THREE.BufferGeometry | null = null;
let sharedBobHairGeo: THREE.BufferGeometry | null = null;

function getSharedChibiAssets() {
  if (!sharedNpcFaceTex) sharedNpcFaceTex = createPurnimaFaceTexture();
  if (!sharedNpcHairTex) sharedNpcHairTex = createHairStrandTexture();
  if (!sharedNpcIrisAmberTex) sharedNpcIrisAmberTex = createEyeIrisTexture('amber');
  if (!sharedNpcIrisGoldTex) sharedNpcIrisGoldTex = createEyeIrisTexture('golden');
  if (!sharedChibiHeadGeo) sharedChibiHeadGeo = createChibiHeadGeometry();
  if (!sharedBobHairGeo) sharedBobHairGeo = createSmoothBobGeometry();
  return {
    faceTex: sharedNpcFaceTex,
    hairTex: sharedNpcHairTex,
    irisAmber: sharedNpcIrisAmberTex,
    irisGold: sharedNpcIrisGoldTex,
    headGeo: sharedChibiHeadGeo,
    bobGeo: sharedBobHairGeo,
  };
}

export interface CuteChibiHeadOpts {
  skinTint?: number;
  hairTint: number;
  hairStyle: 'bob' | 'spiky' | 'ponytail' | 'short';
  lashStyle: 'girl' | 'boy';
  irisTone?: 'amber' | 'golden';
  helmetHex?: number;
  helmetStyle?: 'fullface' | 'openface';
}

export function createCuteChibiNpcHead(opts: CuteChibiHeadOpts): THREE.Group {
  const assets = getSharedChibiAssets();
  const head = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({
    color: opts.skinTint ?? 0xf8d0b4,
    roughness: 0.54,
    metalness: 0.02,
  });
  const headSkinMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: assets.faceTex,
    roughness: 0.52,
    metalness: 0.02,
  });
  if (opts.skinTint && opts.skinTint !== 0xf8d0b4) {
    headSkinMat.color.setHex(opts.skinTint);
  }
  const innerEarMat = new THREE.MeshStandardMaterial({ color: 0xe69c7e, roughness: 0.65 });
  const noseBlushMat = new THREE.MeshStandardMaterial({ color: 0xf4a188, roughness: 0.48 });
  const hairMat = new THREE.MeshStandardMaterial({
    color: opts.hairTint,
    map: assets.hairTex,
    roughness: 0.44,
    metalness: 0.06,
    side: THREE.DoubleSide,
  });

  const headMesh = new THREE.Mesh(assets.headGeo, headSkinMat);
  headMesh.castShadow = true;
  head.add(headMesh);

  // Cute Chibi Ears
  [-0.278, 0.278].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), skinMat);
    ear.position.set(ex, -0.02, -0.004);
    ear.scale.set(0.46, 0.92, 0.64);
    head.add(ear);
    const earIn = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), innerEarMat);
    earIn.position.set(ex * 0.994, -0.02, 0.01);
    earIn.scale.set(0.3, 0.68, 0.42);
    head.add(earIn);
  });

  // Expressive Big Pixar Eyes with Dual Catchlights, Lashes, Arched Brows, Button Nose & Smile
  const eyeWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.22,
    emissive: 0xffffff,
    emissiveIntensity: 0.14,
  });
  const irisMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: opts.irisTone === 'golden' ? assets.irisGold : assets.irisAmber,
    roughness: 0.16,
    metalness: 0.04,
    emissive: 0x3b1804,
    emissiveIntensity: 0.22,
  });
  const catchMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lashMat = new THREE.MeshStandardMaterial({ color: 0x221109, roughness: 0.55 });
  const browMat = new THREE.MeshStandardMaterial({ color: 0x4b2c1a, roughness: 0.65 });
  const lipMat = new THREE.MeshStandardMaterial({ color: 0xe76d62, roughness: 0.45 });

  [-0.092, 0.092].forEach((ex) => {
    const sign = ex > 0 ? 1 : -1;
    const eyeGrp = new THREE.Group();
    eyeGrp.position.set(ex, 0.008, 0.246);
    eyeGrp.rotation.y = sign * 0.14;
    head.add(eyeGrp);

    const eyeWhite = new THREE.Mesh(new THREE.SphereGeometry(0.058, 16, 14), eyeWhiteMat);
    eyeWhite.scale.set(1.06, 1.14, 0.38);
    eyeGrp.add(eyeWhite);

    const iris = new THREE.Mesh(new THREE.CircleGeometry(0.042, 20), irisMat);
    iris.position.set(-sign * 0.003, -0.002, 0.0235);
    eyeGrp.add(iris);

    const catch1 = new THREE.Mesh(new THREE.SphereGeometry(0.011, 7, 7), catchMat);
    catch1.position.set(0.012, 0.014, 0.0265);
    eyeGrp.add(catch1);

    const catch2 = new THREE.Mesh(new THREE.SphereGeometry(0.005, 6, 6), catchMat);
    catch2.position.set(-0.012, -0.012, 0.0265);
    eyeGrp.add(catch2);

    const upperCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-sign * 0.054, 0.01, 0.014),
      new THREE.Vector3(-sign * 0.022, 0.054, 0.021),
      new THREE.Vector3(sign * 0.02, 0.058, 0.021),
      new THREE.Vector3(sign * 0.058, 0.02, 0.013),
    ]);
    eyeGrp.add(new THREE.Mesh(new THREE.TubeGeometry(upperCurve, 10, 0.0058, 5, false), lashMat));

    if (opts.lashStyle === 'girl') {
      for (let li = 0; li < 3; li++) {
        const lash = new THREE.Mesh(new THREE.CapsuleGeometry(0.0022, 0.016, 3, 5), lashMat);
        const f = li / 2;
        lash.position.set(
          sign * THREE.MathUtils.lerp(0.044, 0.06, f),
          THREE.MathUtils.lerp(0.048, 0.02, f),
          0.018
        );
        lash.rotation.z = -sign * (0.5 + f * 0.45);
        eyeGrp.add(lash);
      }
    }

    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-sign * 0.042, 0.074, 0.0),
      new THREE.Vector3(0, 0.087, 0.004),
      new THREE.Vector3(sign * 0.04, 0.074, -0.004),
    ]);
    eyeGrp.add(new THREE.Mesh(new THREE.TubeGeometry(browCurve, 8, 0.0062, 5, false), browMat));
  });

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.019, 10, 10), noseBlushMat);
  nose.position.set(0, -0.046, 0.268);
  nose.scale.set(1.05, 0.82, 0.88);
  head.add(nose);

  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.05, -0.088, 0.248),
    new THREE.Vector3(-0.022, -0.102, 0.256),
    new THREE.Vector3(0.022, -0.102, 0.256),
    new THREE.Vector3(0.05, -0.088, 0.248),
  ]);
  head.add(new THREE.Mesh(new THREE.TubeGeometry(smileCurve, 12, 0.0068, 6, false), lipMat));

  // Stylized Chibi Hair OR Realistic Multi-Part 3D Motorcycle / Scooter Helmet
  if (opts.helmetHex !== undefined) {
    const isFullFace = opts.helmetStyle === 'fullface';
    const shellMat = new THREE.MeshPhysicalMaterial({
      color: opts.helmetHex,
      roughness: 0.14,
      metalness: 0.24,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      side: THREE.DoubleSide,
    });
    const rubberTrimMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.84,
      metalness: 0.08,
    });
    const linerMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.92,
      side: THREE.DoubleSide,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.16,
      metalness: 0.92,
    });
    const stripeMat = new THREE.MeshPhysicalMaterial({
      color: opts.helmetHex === 0xf8fafc ? 0xdc2626 : 0xf8fafc,
      roughness: 0.2,
      metalness: 0.18,
      clearcoat: 0.9,
    });

    if (isFullFace) {
      // 1. Aerodynamic Full-Face Motorbike Shell + Back Occipital Guard
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.324, 24, 20, 0, Math.PI * 2, 0, Math.PI * 0.66),
        shellMat
      );
      dome.position.set(0, 0.025, -0.024);
      dome.rotation.x = -0.24;
      dome.scale.set(1.04, 1.04, 1.15);
      dome.castShadow = true;
      head.add(dome);

      const backGuard = new THREE.Mesh(
        new THREE.CylinderGeometry(0.324, 0.304, 0.17, 22, 1, true, Math.PI * 0.58, Math.PI * 0.84),
        shellMat
      );
      backGuard.position.set(0, -0.105, -0.03);
      backGuard.scale.set(1.04, 1.0, 1.12);
      head.add(backGuard);

      // Matte black rubber neck-roll gasket around lower perimeter
      const neckRoll = new THREE.Mesh(new THREE.TorusGeometry(0.304, 0.022, 8, 22), rubberTrimMat);
      neckRoll.rotation.x = Math.PI / 2;
      neckRoll.position.set(0, -0.185, -0.015);
      neckRoll.scale.set(1.02, 1.14, 1.0);
      head.add(neckRoll);

      // Sport racing stripe along crown + aerodynamic rear spoiler wing
      const crownStripe = new THREE.Mesh(
        new THREE.TorusGeometry(0.328, 0.024, 6, 18, Math.PI * 0.92),
        stripeMat
      );
      crownStripe.rotation.y = Math.PI / 2;
      crownStripe.rotation.x = 0.22;
      crownStripe.position.set(0, 0.028, -0.024);
      crownStripe.scale.set(1.15, 1.04, 1.0);
      head.add(crownStripe);

      const spoiler = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.038, 0.13), rubberTrimMat);
      spoiler.position.set(0, 0.18, -0.34);
      spoiler.rotation.x = -0.34;
      head.add(spoiler);
      [-0.105, 0.105].forEach((sx) => {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.055, 0.12), rubberTrimMat);
        fin.position.set(sx, 0.19, -0.335);
        fin.rotation.x = -0.34;
        head.add(fin);
      });

      // Twin top intake air vents + brow intake duct
      [-0.086, 0.086].forEach((vx) => {
        const topVent = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.028, 0.11), rubberTrimMat);
        topVent.position.set(vx, 0.312, 0.058);
        topVent.rotation.x = 0.18;
        head.add(topVent);
      });
      const browVent = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.026, 0.04), rubberTrimMat);
      browVent.position.set(0, 0.205, 0.29);
      browVent.rotation.x = -0.25;
      head.add(browVent);

      // Sculpted Wrap-Around Jaw / Chin Bar + Inner EPS Liner + Front Chin Vent Grille
      const chinBar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.326, 0.304, 0.135, 22, 1, true, -Math.PI * 0.44, Math.PI * 0.88),
        shellMat
      );
      chinBar.position.set(0, -0.122, 0.034);
      chinBar.rotation.x = 0.08;
      chinBar.scale.set(1.01, 1.0, 1.08);
      chinBar.castShadow = true;
      head.add(chinBar);

      const chinLiner = new THREE.Mesh(
        new THREE.CylinderGeometry(0.296, 0.285, 0.12, 18, 1, true, -Math.PI * 0.42, Math.PI * 0.84),
        linerMat
      );
      chinLiner.position.set(0, -0.122, 0.032);
      chinLiner.rotation.x = 0.08;
      head.add(chinLiner);

      const chinVentBox = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.054, 0.045), rubberTrimMat);
      chinVentBox.position.set(0, -0.122, 0.362);
      chinVentBox.rotation.x = 0.12;
      head.add(chinVentBox);

      const chinVentSlat = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.012, 0.05), chromeMat);
      chinVentSlat.position.set(0, -0.122, 0.364);
      head.add(chinVentSlat);

      // Nose breath deflector
      const breathGuard = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.026, 0.048), rubberTrimMat);
      breathGuard.position.set(0, -0.046, 0.322);
      breathGuard.rotation.x = 0.32;
      head.add(breathGuard);

      // Wrap-around dark smoked/iridium polycarbonate visor shield + brow seal
      const sportVisor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.336, 0.328, 0.165, 24, 1, true, -Math.PI * 0.43, Math.PI * 0.86),
        new THREE.MeshPhysicalMaterial({
          color: 0x0f172a,
          roughness: 0.05,
          metalness: 0.48,
          clearcoat: 1.0,
          transparent: true,
          opacity: 0.72,
          side: THREE.DoubleSide,
        })
      );
      sportVisor.position.set(0, 0.022, 0.026);
      sportVisor.rotation.x = -0.04;
      sportVisor.scale.set(1.02, 1.0, 1.07);
      head.add(sportVisor);

      const visorBrowSeal = new THREE.Mesh(
        new THREE.TorusGeometry(0.332, 0.012, 6, 18, Math.PI * 0.82),
        rubberTrimMat
      );
      visorBrowSeal.rotation.x = Math.PI / 2;
      visorBrowSeal.rotation.z = -Math.PI * 0.41;
      visorBrowSeal.position.set(0, 0.102, 0.026);
      visorBrowSeal.scale.set(1.02, 1.07, 1.0);
      head.add(visorBrowSeal);

      // Side Visor Pivot Ratchet Caps
      [-0.34, 0.34].forEach((px) => {
        const pivotBase = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.018, 12), rubberTrimMat);
        pivotBase.rotation.z = Math.PI / 2;
        pivotBase.position.set(px, 0.024, 0.032);
        head.add(pivotBase);
        const pivotCap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.022, 12), chromeMat);
        pivotCap.rotation.z = Math.PI / 2;
        pivotCap.position.set(px + (px > 0 ? 0.004 : -0.004), 0.024, 0.032);
        head.add(pivotCap);
      });

      // Padded Chin Strap beneath jaw
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.026, 0.045), rubberTrimMat);
      strap.position.set(0, -0.21, 0.04);
      head.add(strap);
    } else {
      // 2. Classic Urban 3/4 Open-Face Vespa Scooter Helmet with Clear Flip-Down Bubble Visor
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.322, 24, 20, 0, Math.PI * 2, 0, Math.PI * 0.64),
        shellMat
      );
      dome.position.set(0, 0.03, -0.022);
      dome.rotation.x = -0.32;
      dome.scale.set(1.04, 1.02, 1.06);
      dome.castShadow = true;
      head.add(dome);

      // Classic top center contrast pin-stripe
      const centerStripe = new THREE.Mesh(
        new THREE.TorusGeometry(0.326, 0.018, 6, 18, Math.PI * 0.84),
        stripeMat
      );
      centerStripe.rotation.y = Math.PI / 2;
      centerStripe.rotation.x = 0.25;
      centerStripe.position.set(0, 0.03, -0.022);
      centerStripe.scale.set(1.06, 1.02, 1.0);
      head.add(centerStripe);

      // Sculpted Ear/Cheek Guards + Inner Padded Ear Cushions + Leather Rim Bead
      [-1, 1].forEach((s) => {
        const earGuard = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), shellMat);
        earGuard.scale.set(0.45, 0.95, 1.05);
        earGuard.position.set(s * 0.275, -0.055, -0.03);
        earGuard.castShadow = true;
        head.add(earGuard);

        const cheekPad = new THREE.Mesh(new THREE.SphereGeometry(0.118, 12, 10), linerMat);
        cheekPad.scale.set(0.36, 0.84, 0.94);
        cheekPad.position.set(s * 0.252, -0.058, -0.022);
        head.add(cheekPad);

        // Chrome Side Visor Hinge Disc + Visor Arm
        const hingeDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.02, 12), chromeMat);
        hingeDisc.rotation.z = Math.PI / 2;
        hingeDisc.position.set(s * 0.326, 0.032, 0.02);
        head.add(hingeDisc);

        const hingeArm = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.032, 0.095), rubberTrimMat);
        hingeArm.position.set(s * 0.328, 0.028, 0.065);
        head.add(hingeArm);

        // Cheek-to-chin webbing strap
        const strapSide = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.16, 0.032), rubberTrimMat);
        strapSide.position.set(s * 0.195, -0.155, 0.02);
        strapSide.rotation.z = s * 0.58;
        head.add(strapSide);
      });

      // Lower chin strap + quick-release metallic buckle
      const chinStrap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.026, 0.036), rubberTrimMat);
      chinStrap.position.set(0, -0.215, 0.035);
      head.add(chinStrap);
      const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.032, 0.042), chromeMat);
      buckle.position.set(-0.04, -0.215, 0.04);
      head.add(buckle);

      // Rear leather goggle-strap keeper loop
      const goggleLoop = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.085, 0.024), rubberTrimMat);
      goggleLoop.position.set(0, -0.03, -0.348);
      head.add(goggleLoop);

      // Classic snap-on dark sun peak rim + 3 chrome snap studs on forehead
      const peak = new THREE.Mesh(
        new THREE.CylinderGeometry(0.328, 0.348, 0.046, 18, 1, true, -Math.PI * 0.3, Math.PI * 0.6),
        rubberTrimMat
      );
      peak.position.set(0, 0.21, 0.032);
      peak.rotation.x = 0.24;
      head.add(peak);

      [-0.11, 0, 0.11].forEach((sx) => {
        const snap = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.016, 8), chromeMat);
        snap.rotation.x = Math.PI / 2;
        snap.position.set(sx, 0.205, 0.295);
        head.add(snap);
      });

      // Transparent Flip-Down Polycarbonate Bubble Shield Visor (leaves cute face clearly visible!)
      const scooterVisor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.336, 0.328, 0.16, 24, 1, true, -Math.PI * 0.4, Math.PI * 0.8),
        new THREE.MeshPhysicalMaterial({
          color: 0xe0f2fe,
          roughness: 0.05,
          metalness: 0.08,
          clearcoat: 1.0,
          transparent: true,
          opacity: 0.34,
          side: THREE.DoubleSide,
        })
      );
      scooterVisor.position.set(0, 0.018, 0.022);
      scooterVisor.rotation.x = -0.05;
      head.add(scooterVisor);

      // Cute peeking front hair bangs beneath open-face helmet brim!
      head.add(
        createTaperedHairLock(
          [
            new THREE.Vector3(0.09, 0.165, 0.19),
            new THREE.Vector3(0.01, 0.145, 0.258),
            new THREE.Vector3(-0.1, 0.115, 0.245),
          ],
          0.048,
          0.022,
          hairMat
        )
      );
      head.add(
        createTaperedHairLock(
          [
            new THREE.Vector3(0.14, 0.15, 0.15),
            new THREE.Vector3(0.2, 0.1, 0.21),
            new THREE.Vector3(0.15, 0.06, 0.23),
          ],
          0.04,
          0.02,
          hairMat
        )
      );
    }
  } else if (opts.hairStyle === 'bob' || opts.hairStyle === 'ponytail') {
    const bobHair = new THREE.Mesh(assets.bobGeo, hairMat);
    bobHair.castShadow = true;
    head.add(bobHair);
    head.add(
      createTaperedHairLock(
        [
          new THREE.Vector3(0.06, 0.24, 0.14),
          new THREE.Vector3(-0.06, 0.205, 0.245),
          new THREE.Vector3(-0.19, 0.13, 0.23),
          new THREE.Vector3(-0.25, 0.02, 0.14),
        ],
        0.06,
        0.024,
        hairMat
      )
    );
    if (opts.hairStyle === 'ponytail') {
      const scrunchie = new THREE.Mesh(
        new THREE.TorusGeometry(0.055, 0.018, 8, 12),
        new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.45 })
      );
      scrunchie.position.set(0, 0.14, -0.3);
      scrunchie.rotation.x = 0.4;
      head.add(scrunchie);
      head.add(
        createTaperedHairLock(
          [
            new THREE.Vector3(0, 0.14, -0.3),
            new THREE.Vector3(0.04, 0.04, -0.38),
            new THREE.Vector3(0.06, -0.14, -0.34),
          ],
          0.075,
          0.04,
          hairMat
        )
      );
    }
  } else {
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.288, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.56),
      hairMat
    );
    hairCap.position.set(0, 0.02, -0.018);
    hairCap.rotation.x = -0.32;
    hairCap.scale.set(1.06, 0.96, 1.01);
    hairCap.castShadow = true;
    head.add(hairCap);
    const hairBack = new THREE.Mesh(
      new THREE.SphereGeometry(0.285, 18, 14, Math.PI * 0.62, Math.PI * 1.76, Math.PI * 0.24, Math.PI * 0.56),
      hairMat
    );
    hairBack.position.set(0, 0.01, -0.02);
    hairBack.scale.set(1.04, 0.98, 0.98);
    head.add(hairBack);

    if (opts.hairStyle === 'spiky') {
      [
        [
          [new THREE.Vector3(-0.02, 0.22, -0.02), new THREE.Vector3(-0.07, 0.34, 0.03), new THREE.Vector3(-0.12, 0.42, 0.02)],
          0.068,
          0.04,
        ],
        [
          [new THREE.Vector3(0.11, 0.23, 0.06), new THREE.Vector3(-0.02, 0.25, 0.19), new THREE.Vector3(-0.18, 0.21, 0.2)],
          0.068,
          0.034,
        ],
        [
          [new THREE.Vector3(0.09, 0.21, 0.13), new THREE.Vector3(0.02, 0.185, 0.23), new THREE.Vector3(-0.08, 0.15, 0.24)],
          0.048,
          0.022,
        ],
        [
          [new THREE.Vector3(0.08, 0.24, -0.01), new THREE.Vector3(0.18, 0.29, 0.04), new THREE.Vector3(0.25, 0.3, 0.07)],
          0.06,
          0.032,
        ],
      ].forEach(([pts, w, th]) => {
        head.add(createTaperedHairLock(pts as THREE.Vector3[], w as number, th as number, hairMat));
      });
    } else {
      // Neat parted short hair
      head.add(
        createTaperedHairLock(
          [new THREE.Vector3(0.1, 0.22, 0.12), new THREE.Vector3(-0.02, 0.2, 0.23), new THREE.Vector3(-0.15, 0.16, 0.22)],
          0.056,
          0.026,
          hairMat
        )
      );
      head.add(
        createTaperedHairLock(
          [new THREE.Vector3(0.14, 0.2, 0.11), new THREE.Vector3(0.19, 0.16, 0.2), new THREE.Vector3(0.12, 0.13, 0.23)],
          0.046,
          0.022,
          hairMat
        )
      );
    }
  }

  return head;
}

export interface CuteChibiWalkerResult {
  root: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
}

export function createCuteChibiPedestrian(opts: {
  style: 'girl' | 'boy';
  topHex: number;
  bottomHex: number;
  hairHex: number;
  shoeHex: number;
  hasBackpack?: boolean;
}): CuteChibiWalkerResult {
  const root = new THREE.Group();
  root.scale.setScalar(0.74);

  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0.84;
  root.add(bodyGroup);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf8d0b4, roughness: 0.54 });
  const topMat = new THREE.MeshStandardMaterial({ color: opts.topHex, roughness: 0.72 });
  const bottomMat = new THREE.MeshStandardMaterial({ color: opts.bottomHex, roughness: 0.8 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: opts.shoeHex, roughness: 0.45 });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 });

  // Rounded Cute Torso + Hips or Pleated Skirt
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.13, 0.34, 18), topMat);
  torso.position.y = 0.34;
  torso.scale.set(1.08, 1.0, 0.78);
  torso.castShadow = true;
  bodyGroup.add(torso);

  const chestReveal = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.1, 0.06, 14), skinMat);
  chestReveal.position.set(0, 0.51, 0.008);
  chestReveal.scale.set(1.1, 1.0, 0.8);
  bodyGroup.add(chestReveal);

  if (opts.style === 'girl') {
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.265, 0.3, 18), bottomMat);
    skirt.position.y = 0.04;
    skirt.scale.set(1.06, 1.0, 0.88);
    skirt.castShadow = true;
    bodyGroup.add(skirt);
  } else {
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.144, 0.146, 0.04, 16), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.5 }));
    belt.position.y = 0.175;
    belt.scale.set(1.08, 1.0, 0.8);
    bodyGroup.add(belt);
    const hips = new THREE.Mesh(new THREE.CylinderGeometry(0.152, 0.148, 0.26, 16), bottomMat);
    hips.position.y = 0.05;
    hips.scale.set(1.08, 1.0, 0.84);
    hips.castShadow = true;
    bodyGroup.add(hips);
  }

  if (opts.hasBackpack) {
    const pack = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.28, 0.14),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.65 })
    );
    pack.position.set(0, 0.31, -0.16);
    pack.castShadow = true;
    bodyGroup.add(pack);
  }

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.06, 0.1, 12), skinMat);
  neck.position.y = 0.56;
  bodyGroup.add(neck);

  const head = createCuteChibiNpcHead({
    hairTint: opts.hairHex,
    hairStyle: opts.style === 'girl' ? 'ponytail' : 'spiky',
    lashStyle: opts.style,
    irisTone: opts.style === 'boy' ? 'golden' : 'amber',
  });
  head.position.y = 0.765;
  bodyGroup.add(head);

  const makeArm = (x: number, isRight: boolean) => {
    const piv = new THREE.Group();
    piv.position.set(x, 0.47, 0);
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 10), topMat);
    piv.add(sh);
    const sleeveMat = opts.style === 'boy' ? topMat : skinMat;
    const upper = makeRoundedLimb(0.04, 0.17, topMat);
    upper.position.y = -0.105;
    piv.add(upper);
    const fore = makeRoundedLimb(0.034, 0.17, sleeveMat);
    fore.position.y = -0.275;
    piv.add(fore);
    const hand = createSculptedHand(skinMat, isRight);
    hand.position.y = -0.39;
    piv.add(hand);
    bodyGroup.add(piv);
    return piv;
  };

  const sockMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 });
  const makeLeg = (x: number) => {
    const piv = new THREE.Group();
    piv.position.set(x, -0.05, 0);
    const legMat = opts.style === 'girl' ? skinMat : bottomMat;
    const legMesh = makeRoundedLimb(0.062, 0.54, legMat);
    legMesh.position.y = -0.32;
    piv.add(legMesh);

    const sockCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.08, 12), sockMat);
    sockCollar.position.y = -0.63;
    piv.add(sockCollar);

    // Sneaker bottom sits at y = -0.79 relative to leg pivot (-0.05), so y = -0.84 in bodyGroup = EXACT 0.00 ground!
    const shoe = new THREE.Group();
    shoe.position.set(0, -0.665, 0.025);
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.085, 0.21), shoeMat);
    upper.position.set(0, -0.065, 0.02);
    upper.castShadow = true;
    shoe.add(upper);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.132, 0.034, 0.22), soleMat);
    sole.position.set(0, -0.108, 0.02);
    shoe.add(sole);
    const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 8), soleMat);
    toeCap.scale.set(1.0, 0.65, 1.15);
    toeCap.position.set(0, -0.085, 0.115);
    shoe.add(toeCap);
    piv.add(shoe);

    bodyGroup.add(piv);
    return piv;
  };

  const leftArm = makeArm(-0.188, false);
  const rightArm = makeArm(0.188, true);
  const leftLeg = makeLeg(-0.085);
  const rightLeg = makeLeg(0.085);

  return { root, head, leftArm, rightArm, leftLeg, rightLeg };
}

export function createCuteChibiVehicleRider(opts: {
  riding: 'motorbike' | 'scooter';
  jacketHex: number;
  pantsHex: number;
  helmetHex: number;
  hairHex: number;
  style?: 'girl' | 'boy';
}): { rider: THREE.Group; riderHead: THREE.Group } {
  const rider = new THREE.Group();
  rider.scale.setScalar(0.66);

  const jacketMat = new THREE.MeshStandardMaterial({ color: opts.jacketHex, roughness: 0.62 });
  const jeansMat = new THREE.MeshStandardMaterial({ color: opts.pantsHex, roughness: 0.82 });
  const gloveMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 });

  const body = new THREE.Group();
  body.position.set(0, 0.18, 0);
  rider.add(body);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.145, 0.42, 16), jacketMat);
  torso.position.set(0, 0.25, 0.04);
  torso.rotation.x = opts.riding === 'motorbike' ? 0.26 : 0.08;
  torso.scale.set(1.1, 1.0, 0.82);
  torso.castShadow = true;
  body.add(torso);

  const riderHead = createCuteChibiNpcHead({
    hairTint: opts.hairHex,
    hairStyle: opts.style === 'girl' ? 'bob' : 'short',
    lashStyle: opts.style ?? 'boy',
    irisTone: 'golden',
    helmetHex: opts.helmetHex,
    helmetStyle: opts.riding === 'motorbike' ? 'fullface' : 'openface',
  });
  riderHead.position.set(0, 0.74, opts.riding === 'motorbike' ? 0.14 : 0.06);
  body.add(riderHead);

  [-1, 1].forEach((s) => {
    // Rounded jacket arms reaching forward to grip the handlebars
    const arm = makeRoundedLimb(0.044, 0.34, jacketMat);
    arm.position.set(s * 0.2, 0.35, opts.riding === 'motorbike' ? 0.24 : 0.2);
    arm.rotation.x = opts.riding === 'motorbike' ? 1.06 : 1.24;
    arm.rotation.z = -s * 0.18;
    body.add(arm);

    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), gloveMat);
    glove.position.set(
      s * 0.24,
      opts.riding === 'motorbike' ? 0.28 : 0.31,
      opts.riding === 'motorbike' ? 0.44 : 0.42
    );
    body.add(glove);

    // Bent rounded jeans & cute sneaker shoes
    const thigh = makeRoundedLimb(0.056, 0.26, jeansMat);
    thigh.position.set(s * (opts.riding === 'motorbike' ? 0.17 : 0.11), 0.02, 0.1);
    thigh.rotation.x = opts.riding === 'motorbike' ? 1.08 : 1.44;
    body.add(thigh);

    const shin = makeRoundedLimb(0.048, 0.28, jeansMat);
    shin.position.set(
      s * (opts.riding === 'motorbike' ? 0.19 : 0.11),
      -0.18,
      opts.riding === 'motorbike' ? 0.14 : 0.22
    );
    shin.rotation.x = opts.riding === 'motorbike' ? -0.22 : 0.04;
    body.add(shin);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 0.18), shoeMat);
    shoe.position.set(
      s * (opts.riding === 'motorbike' ? 0.19 : 0.11),
      -0.36,
      opts.riding === 'motorbike' ? 0.16 : 0.25
    );
    body.add(shoe);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.116, 0.028, 0.19), soleMat);
    sole.position.set(
      s * (opts.riding === 'motorbike' ? 0.19 : 0.11),
      -0.4,
      opts.riding === 'motorbike' ? 0.16 : 0.25
    );
    body.add(sole);
  });

  return { rider, riderHead };
}

export function createCuteCarOccupant(opts: {
  role: 'driver' | 'passenger';
  style: 'girl' | 'boy';
  shirtHex: number;
  hairHex: number;
  hairStyle?: 'bob' | 'spiky' | 'ponytail' | 'short';
}): { root: THREE.Group; head: THREE.Group } {
  const root = new THREE.Group();
  root.scale.setScalar(0.66);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf8d0b4, roughness: 0.54 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: opts.shirtHex, roughness: 0.72 });
  const beltMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });

  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.48, 0);
  bodyGroup.rotation.x = -0.04;
  root.add(bodyGroup);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.138, 0.36, 16), shirtMat);
  torso.position.y = 0.35;
  torso.scale.set(1.1, 1.0, 0.8);
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Diagonal seatbelt strap across chest
  const seatbelt = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.38, 0.028), beltMat);
  seatbelt.position.set(0, 0.36, 0.112);
  seatbelt.rotation.z = opts.role === 'driver' ? 0.45 : -0.45;
  bodyGroup.add(seatbelt);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.06, 0.1, 10), skinMat);
  neck.position.y = 0.56;
  bodyGroup.add(neck);

  const head = createCuteChibiNpcHead({
    hairTint: opts.hairHex,
    hairStyle: opts.hairStyle ?? (opts.style === 'girl' ? 'bob' : 'short'),
    lashStyle: opts.style,
    irisTone: opts.style === 'boy' ? 'golden' : 'amber',
  });
  head.position.y = 0.765;
  bodyGroup.add(head);

  // Seated arms: driver grips steering wheel, passenger rests arms naturally
  [-1, 1].forEach((s) => {
    const isDriver = opts.role === 'driver';
    const arm = makeRoundedLimb(0.036, 0.31, opts.style === 'boy' ? shirtMat : skinMat);
    arm.position.set(s * 0.17, isDriver ? 0.39 : 0.32, isDriver ? 0.16 : 0.08);
    arm.rotation.x = isDriver ? 1.08 : 0.55;
    arm.rotation.z = -s * (isDriver ? 0.14 : 0.1);
    bodyGroup.add(arm);

    const hand = createSculptedHand(skinMat, s > 0);
    hand.position.set(s * (isDriver ? 0.15 : 0.18), isDriver ? 0.45 : 0.2, isDriver ? 0.33 : 0.22);
    bodyGroup.add(hand);

    const thigh = makeRoundedLimb(0.054, 0.28, pantsMat);
    thigh.position.set(s * 0.095, 0.12, 0.16);
    thigh.rotation.x = 1.48;
    bodyGroup.add(thigh);
  });

  return { root, head };
}

