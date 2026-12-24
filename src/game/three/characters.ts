import * as THREE from 'three';
import { CharacterPresetDef } from '../characterPresets';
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

function hexToCss(hex: number): string {
  return `#${(hex & 0xffffff).toString(16).padStart(6, '0')}`;
}

function shiftCssHex(hex: number, factor: number): string {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 255) * factor)));
  return `rgb(${r}, ${g}, ${b})`;
}

function createHairStrandTexture(
  baseHex = 0x492d1e,
  highlightHex = 0x8a5e42
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, shiftCssHex(highlightHex, 0.92));
    grad.addColorStop(0.45, hexToCss(baseHex));
    grad.addColorStop(1, shiftCssHex(baseHex, 0.62));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    const hiR = (highlightHex >> 16) & 255;
    const hiG = (highlightHex >> 8) & 255;
    const hiB = highlightHex & 255;
    const loR = Math.round(((baseHex >> 16) & 255) * 0.55);
    const loG = Math.round(((baseHex >> 8) & 255) * 0.55);
    const loB = Math.round((baseHex & 255) * 0.55);

    for (let i = 0; i < 200; i++) {
      const x = (i / 200) * 256;
      const tone =
        i % 3 === 0
          ? `rgba(${hiR}, ${hiG}, ${hiB}, 0.28)`
          : i % 2 === 0
            ? `rgba(${loR}, ${loG}, ${loB}, 0.30)`
            : `rgba(${hiR}, ${hiG}, ${hiB}, 0.18)`;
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

function createPurnimaFaceTexture(
  skinHex = 0xf8d0b4,
  blushHex = '#f27662'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Smooth Pixar skin base matched to selected character preset
    ctx.fillStyle = hexToCss(skinHex);
    ctx.fillRect(0, 0, 512, 512);

    // Subtle luminous forehead & center face warmth (Sphere UV front center is u=0.25 -> x=128)
    const centerGlow = ctx.createRadialGradient(128, 258, 12, 128, 265, 118);
    centerGlow.addColorStop(0, 'rgba(255, 240, 228, 0.36)');
    centerGlow.addColorStop(0.65, 'rgba(255, 232, 214, 0.14)');
    centerGlow.addColorStop(1, 'rgba(255, 232, 214, 0)');
    ctx.fillStyle = centerGlow;
    ctx.fillRect(0, 120, 260, 280);

    // Soft airbrushed cheek blush on both cheeks
    const blushClean = blushHex.replace('#', '');
    const br = parseInt(blushClean.slice(0, 2), 16) || 242;
    const bg = parseInt(blushClean.slice(2, 4), 16) || 118;
    const bb = parseInt(blushClean.slice(4, 6), 16) || 98;
    [-44, 44].forEach((offsetX) => {
      ctx.save();
      ctx.translate(128 + offsetX, 296);
      ctx.scale(1.28, 0.84);
      const blushGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
      blushGrad.addColorStop(0, `rgba(${br}, ${bg}, ${bb}, 0.54)`);
      blushGrad.addColorStop(0.55, `rgba(${br}, ${bg}, ${bb}, 0.24)`);
      blushGrad.addColorStop(1, `rgba(${br}, ${bg}, ${bb}, 0)`);
      ctx.fillStyle = blushGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Gentle rosy nose-tip tint
    const noseGlow = ctx.createRadialGradient(128, 282, 1, 128, 282, 16);
    noseGlow.addColorStop(0, `rgba(${br}, ${bg}, ${bb}, 0.36)`);
    noseGlow.addColorStop(1, `rgba(${br}, ${bg}, ${bb}, 0)`);
    ctx.fillStyle = noseGlow;
    ctx.beginPath();
    ctx.arc(128, 282, 16, 0, Math.PI * 2);
    ctx.fill();

    // Soft warm shading under chin
    const chinShade = ctx.createLinearGradient(0, 355, 0, 445);
    chinShade.addColorStop(0, 'rgba(90, 42, 24, 0)');
    chinShade.addColorStop(1, 'rgba(90, 42, 24, 0.24)');
    ctx.fillStyle = chinShade;
    ctx.fillRect(0, 355, 512, 95);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createEyeIrisTexture(
  tone: 'amber' | 'golden' = 'amber',
  customHex?: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const baseIris =
      typeof customHex === 'number'
        ? customHex
        : tone === 'golden'
          ? 0x8d5110
          : 0x933b0c;

    ctx.fillStyle = shiftCssHex(baseIris, 0.38);
    ctx.fillRect(0, 0, 256, 256);

    const irisGrad = ctx.createRadialGradient(128, 128, 36, 128, 128, 122);
    irisGrad.addColorStop(0, '#0f0704');
    irisGrad.addColorStop(0.35, '#0f0704');
    irisGrad.addColorStop(0.42, shiftCssHex(baseIris, 1.38));
    irisGrad.addColorStop(0.68, hexToCss(baseIris));
    irisGrad.addColorStop(0.88, shiftCssHex(baseIris, 0.56));
    irisGrad.addColorStop(1, shiftCssHex(baseIris, 0.3));
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.arc(128, 128, 124, 0, Math.PI * 2);
    ctx.fill();

    // Delicate radial iris fibers
    ctx.save();
    ctx.translate(128, 128);
    const brightCss = shiftCssHex(baseIris, 1.55);
    const darkCss = shiftCssHex(baseIris, 0.42);
    for (let i = 0; i < 42; i++) {
      const a = (i / 42) * Math.PI * 2;
      ctx.strokeStyle = i % 2 === 0 ? brightCss : darkCss;
      ctx.globalAlpha = i % 2 === 0 ? 0.3 : 0.25;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 52, Math.sin(a) * 52);
      ctx.lineTo(Math.cos(a) * 108, Math.sin(a) * 108);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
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

type FabricWeaveKind = 'cotton' | 'fleece' | 'denim' | 'knit';
const FABRIC_TEX_CACHE: Partial<Record<FabricWeaveKind, { map: THREE.CanvasTexture; bump: THREE.CanvasTexture }>> = {};

function getFabricTextures(kind: FabricWeaveKind): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const cached = FABRIC_TEX_CACHE[kind];
  if (cached) return cached;

  const size = 256;
  const cMap = document.createElement('canvas');
  cMap.width = size;
  cMap.height = size;
  const cm = cMap.getContext('2d');

  const cBump = document.createElement('canvas');
  cBump.width = size;
  cBump.height = size;
  const cb = cBump.getContext('2d');

  if (cm && cb) {
    cm.fillStyle = '#f8f8f8';
    cm.fillRect(0, 0, size, size);
    cb.fillStyle = '#808080';
    cb.fillRect(0, 0, size, size);

    if (kind === 'denim') {
      // Diagonal twill weave with fine worn cotton flecks
      for (let i = -size; i < size * 2; i += 6) {
        cm.strokeStyle = i % 12 === 0 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.08)';
        cm.lineWidth = 2;
        cm.beginPath();
        cm.moveTo(i, 0);
        cm.lineTo(i + size, size);
        cm.stroke();

        cb.strokeStyle = i % 12 === 0 ? '#646464' : '#9c9c9c';
        cb.lineWidth = 2;
        cb.beginPath();
        cb.moveTo(i, 0);
        cb.lineTo(i + size, size);
        cb.stroke();
      }
      for (let y = 0; y < size; y += 4) {
        cm.fillStyle = 'rgba(0,0,0,0.03)';
        cm.fillRect(0, y, size, 1);
      }
    } else if (kind === 'fleece') {
      // Soft matte cross-brushed hoodie fleece grain
      for (let y = 0; y < size; y += 4) {
        cm.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.055)';
        cm.fillRect(0, y, size, 2);
        cb.fillStyle = y % 8 === 0 ? '#969696' : '#6c6c6c';
        cb.fillRect(0, y, size, 2);
      }
      for (let i = 0; i < 420; i++) {
        const px = (i * 73) % size;
        const py = (i * 139) % size;
        cm.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
        cm.fillRect(px, py, 2, 2);
        cb.fillStyle = i % 2 === 0 ? '#a8a8a8' : '#585858';
        cb.fillRect(px, py, 2, 2);
      }
    } else if (kind === 'knit') {
      // Fine ribbed vertical knit pattern for cuffs, waistbands & collars
      for (let x = 0; x < size; x += 6) {
        cm.fillStyle = 'rgba(0,0,0,0.09)';
        cm.fillRect(x, 0, 2, size);
        cm.fillStyle = 'rgba(255,255,255,0.09)';
        cm.fillRect(x + 2, 0, 2, size);
        cb.fillStyle = '#4e4e4e';
        cb.fillRect(x, 0, 2, size);
        cb.fillStyle = '#b4b4b4';
        cb.fillRect(x + 2, 0, 2, size);
      }
    } else {
      // Crisp plain cotton woven threads
      for (let i = 0; i < size; i += 4) {
        cm.fillStyle = i % 8 === 0 ? 'rgba(0,0,0,0.045)' : 'rgba(255,255,255,0.045)';
        cm.fillRect(i, 0, 1.5, size);
        cm.fillRect(0, i, size, 1.5);
        cb.fillStyle = i % 8 === 0 ? '#6e6e6e' : '#949494';
        cb.fillRect(i, 0, 1.5, size);
        cb.fillRect(0, i, size, 1.5);
      }
    }
  }

  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);

  const bump = new THREE.CanvasTexture(cBump);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(2, 2);

  const result = { map, bump };
  FABRIC_TEX_CACHE[kind] = result;
  return result;
}

let PINSTRIPE_SHIRT_TEX_CACHE: { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } | null = null;

function getPinstripeShirtTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  if (PINSTRIPE_SHIRT_TEX_CACHE) return PINSTRIPE_SHIRT_TEX_CACHE;

  const size = 256;
  const cMap = document.createElement('canvas');
  cMap.width = size;
  cMap.height = size;
  const cm = cMap.getContext('2d');

  const cBump = document.createElement('canvas');
  cBump.width = size;
  cBump.height = size;
  const cb = cBump.getContext('2d');

  if (cm && cb) {
    // Warm cream/ivory cotton dress shirt base
    cm.fillStyle = '#faf2e1';
    cm.fillRect(0, 0, size, size);
    cb.fillStyle = '#808080';
    cb.fillRect(0, 0, size, size);

    // Delicate plain cotton cross-weave
    for (let i = 0; i < size; i += 4) {
      cm.fillStyle = i % 8 === 0 ? 'rgba(130, 122, 98, 0.04)' : 'rgba(255, 255, 255, 0.16)';
      cm.fillRect(i, 0, 1, size);
      cm.fillRect(0, i, size, 1);
      cb.fillStyle = i % 8 === 0 ? '#747474' : '#8d8d8d';
      cb.fillRect(i, 0, 1, size);
      cb.fillRect(0, i, size, 1);
    }

    // Subtle crisp vertical sage-olive pinstripes matching the vintage gentleman shirt
    for (let x = 8; x < size; x += 16) {
      cm.fillStyle = 'rgba(116, 128, 92, 0.42)';
      cm.fillRect(x, 0, 2, size);
      cm.fillStyle = 'rgba(155, 166, 130, 0.24)';
      cm.fillRect(x - 1, 0, 1, size);
      cm.fillRect(x + 2, 0, 1, size);

      cb.fillStyle = '#9e9e9e';
      cb.fillRect(x, 0, 2, size);
    }
  }

  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2.2, 1.8);

  const bump = new THREE.CanvasTexture(cBump);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(2.2, 1.8);

  PINSTRIPE_SHIRT_TEX_CACHE = { map, bump };
  return PINSTRIPE_SHIRT_TEX_CACHE;
}

function createSculptedBodiceGeometry(): THREE.BufferGeometry {
  // Smooth contoured waist -> fitted ribcage -> gentle chest -> shoulder neckline
  const pts = [
    new THREE.Vector2(0.0, -0.14),
    new THREE.Vector2(0.118, -0.14),
    new THREE.Vector2(0.112, -0.09),
    new THREE.Vector2(0.116, -0.03),
    new THREE.Vector2(0.128, 0.035),
    new THREE.Vector2(0.135, 0.085),
    new THREE.Vector2(0.126, 0.125),
    new THREE.Vector2(0.094, 0.14),
    new THREE.Vector2(0.0, 0.14),
  ];
  const geo = new THREE.LatheGeometry(pts, 28);
  geo.scale(1.06, 1.0, 0.8);
  geo.computeVertexNormals();
  return geo;
}

function createSculptedGirlLegGeometry(): THREE.BufferGeometry {
  // Anatomical curve from hip (y=0) -> full thigh -> taper -> knee -> sculpted calf -> slender ankle (y=-0.59)
  const pts = [
    new THREE.Vector2(0.049, 0.0),
    new THREE.Vector2(0.052, -0.07),
    new THREE.Vector2(0.049, -0.16),
    new THREE.Vector2(0.042, -0.24),
    new THREE.Vector2(0.039, -0.295), // knee
    new THREE.Vector2(0.044, -0.37),  // sculpted calf fullness
    new THREE.Vector2(0.042, -0.43),
    new THREE.Vector2(0.034, -0.52),
    new THREE.Vector2(0.029, -0.59),  // slender ankle
  ];
  const geo = new THREE.LatheGeometry(pts, 20);
  // Subtle forward knee & backward calf curve
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    let z = pos.getZ(i);
    if (y > -0.34 && y < -0.23) {
      z += Math.sin(((y + 0.34) / 0.11) * Math.PI) * 0.008;
    } else if (y > -0.49 && y <= -0.34) {
      z -= Math.sin(((y + 0.49) / 0.15) * Math.PI) * 0.009;
    }
    pos.setZ(i, z);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function createSculptedArmSegmentGeometry(rTop: number, rBot: number, len: number): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0.0, len * 0.52),
    new THREE.Vector2(rTop * 0.94, len * 0.46),
    new THREE.Vector2(rTop * 1.04, len * 0.16),
    new THREE.Vector2((rTop + rBot) * 0.52, -len * 0.08),
    new THREE.Vector2(rBot * 0.98, -len * 0.44),
    new THREE.Vector2(0.0, -len * 0.52),
  ];
  const geo = new THREE.LatheGeometry(pts, 18);
  geo.computeVertexNormals();
  return geo;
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

function createGentlemanHairShellGeometry(): THREE.BufferGeometry {
  // Hair shell that wraps the sides, behind-ears, and nape ONLY below the bowler hat line
  // so zero scalp hair dome ever pokes through the crown or back of the hat.
  const segPhi = 52;
  const segT = 16;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let it = 0; it <= segT; it++) {
    const t = it / segT;
    for (let ip = 0; ip <= segPhi; ip++) {
      const u = ip / segPhi;
      const phi = (u - 0.5) * Math.PI * 2;
      const absPhi = Math.abs(phi);

      // Start safely under the hatband line (theta ~0.88 at front, ~0.84 at sides/back)
      const startTheta = THREE.MathUtils.lerp(0.92, 0.86, THREE.MathUtils.smoothstep(absPhi, 0.4, 1.5));
      const frontOpen = Math.exp(-Math.pow(phi / 0.72, 4));
      const sideBlend = THREE.MathUtils.smoothstep(absPhi, 0.65, 1.32);
      const backBlend = THREE.MathUtils.smoothstep(absPhi, 1.4, 2.2);
      const sideEdge = THREE.MathUtils.lerp(1.52, 2.26, backBlend);
      const endTheta =
        frontOpen * 1.02 + (1 - frontOpen) * THREE.MathUtils.lerp(1.16, sideEdge, sideBlend);
      const theta = THREE.MathUtils.lerp(startTheta, Math.max(startTheta + 0.08, endTheta), t);

      const waveRipple = Math.sin(phi * 5.0 + 0.4) * 0.006 * THREE.MathUtils.smoothstep(t, 0.2, 0.95);
      // Tuck the very top edge inward inside the hat cavity so it stays 100% hidden inside the crown
      const topTuck = t < 0.2 ? (0.2 - t) * 0.075 : 0;
      const rad = 0.289 + waveRipple - topTuck - backBlend * THREE.MathUtils.smoothstep(t, 0.72, 1.0) * 0.012;

      const rx = rad * 1.045;
      const rz = rad * 0.975;
      const ry = rad * 0.945;

      const px = rx * Math.sin(theta) * Math.sin(phi);
      const py = ry * Math.cos(theta) + 0.01;
      const pz = rz * Math.sin(theta) * Math.cos(phi) - 0.012;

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

function evalGentlemanTorsoRadius(y: number): { rx: number; rz: number } {
  // Smooth fitted torso profile from y = 0.0 (waist/hip) to y = 0.51 (shoulders)
  const v = THREE.MathUtils.clamp(y / 0.51, 0, 1);
  // Subtle rounded chest fullness around v = 0.65, tapered waist around v = 0.2, slight flare over hips at v = 0
  const chest = Math.exp(-Math.pow((v - 0.68) / 0.34, 2)) * 0.018;
  const waistDip = Math.exp(-Math.pow((v - 0.24) / 0.18, 2)) * 0.008;
  const rx = 0.165 + chest - waistDip + (1 - v) * 0.005;
  const rz = 0.126 + chest * 0.85 - waistDip * 0.8 + (1 - v) * 0.004;
  return { rx, rz };
}

function createTailoredWaistcoatGeometry(): {
  shellGeo: THREE.BufferGeometry;
  vNeckTrimCurve: THREE.CatmullRomCurve3[];
  hemTrimCurve: THREE.CatmullRomCurve3;
} {
  const segPhi = 64;
  const segT = 26;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const getBottomY = (phi: number): number => {
    const absPhi = Math.abs(phi);
    // Iconic pointed double-V bottom hem at front center:
    // center inverted-V notch (y=0.072) -> sharp waistcoat points at |phi|~0.36 (y=0.008) -> smooth sweep to hip/back (y=0.074)
    if (absPhi < 0.36) {
      return THREE.MathUtils.lerp(0.074, 0.008, absPhi / 0.36);
    }
    const hipT = THREE.MathUtils.smoothstep(absPhi, 0.36, 1.05);
    return THREE.MathUtils.lerp(0.008, 0.076, hipT);
  };

  const getTopY = (phi: number): number => {
    const absPhi = Math.abs(phi);
    // Deep V-neck front opening dipping smoothly down to y=0.295 at phi=0, rising cleanly to shoulders at |phi|>=0.58
    if (absPhi < 0.62) {
      const vT = Math.pow(absPhi / 0.62, 1.08);
      return THREE.MathUtils.lerp(0.285, 0.505, vT);
    }
    // Slight neckline scoop across the back collar
    const backDip = THREE.MathUtils.smoothstep(absPhi, 2.15, Math.PI) * 0.018;
    return 0.505 - backDip;
  };

  for (let it = 0; it <= segT; it++) {
    const t = it / segT;
    for (let ip = 0; ip <= segPhi; ip++) {
      const u = ip / segPhi;
      const phi = (u - 0.5) * Math.PI * 2; // 0 = +Z front center
      const botY = getBottomY(phi);
      const topY = getTopY(phi);
      const y = THREE.MathUtils.lerp(botY, topY, t);
      const { rx, rz } = evalGentlemanTorsoRadius(y);

      // Gentle shoulder taper right at top edges & subtle tuck under bottom hem
      const shoulderIn = t > 0.88 ? Math.pow((t - 0.88) / 0.12, 1.4) * 0.009 : 0;
      const x = (rx - shoulderIn) * Math.sin(phi);
      const z = (rz - shoulderIn * 0.7) * Math.cos(phi);

      positions.push(x, y, z);
      uvs.push(u * 3, t * 2);
    }
  }

  const stride = segPhi + 1;
  for (let it = 0; it < segT; it++) {
    for (let ip = 0; ip < segPhi; ip++) {
      const a = it * stride + ip;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  const shellGeo = new THREE.BufferGeometry();
  shellGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  shellGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  shellGeo.setIndex(indices);
  shellGeo.computeVertexNormals();

  // Smooth rounded piping curves for the front V-neck edges and bottom double-V hem
  const vNeckTrimCurve: THREE.CatmullRomCurve3[] = [-1, 1].map((side) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 10; i++) {
      const absPhi = (i / 10) * 0.62;
      const phi = side * absPhi;
      const y = getTopY(phi);
      const { rx, rz } = evalGentlemanTorsoRadius(y);
      pts.push(new THREE.Vector3((rx + 0.002) * Math.sin(phi), y, (rz + 0.002) * Math.cos(phi)));
    }
    return new THREE.CatmullRomCurve3(pts);
  });

  const hemPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 48; i++) {
    const phi = (i / 48 - 0.5) * Math.PI * 2;
    const y = getBottomY(phi);
    const { rx, rz } = evalGentlemanTorsoRadius(y);
    hemPts.push(new THREE.Vector3((rx + 0.002) * Math.sin(phi), y, (rz + 0.002) * Math.cos(phi)));
  }
  const hemTrimCurve = new THREE.CatmullRomCurve3(hemPts, true);

  return { shellGeo, vNeckTrimCurve, hemTrimCurve };
}

function createCurvedLapelGeometry(side: -1 | 1): THREE.BufferGeometry {
  // Smooth curved tailored open side-lapel flap wrapping cleanly around the front elliptical chest
  const segU = 10;
  const segV = 18;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 = lower point near waist, 1 = shoulder top
    const y = THREE.MathUtils.lerp(0.085, 0.502, v);
    const { rx, rz } = evalGentlemanTorsoRadius(y);

    // Inner edge hugs the V-neck cleanly; outer edge flares outward softly into a tailored lapel
    const innerAbsPhi =
      v > 0.45
        ? THREE.MathUtils.lerp(0.24, 0.52, (v - 0.45) / 0.55)
        : THREE.MathUtils.lerp(0.36, 0.24, v / 0.45);
    const lapelWidth =
      0.24 + Math.sin(Math.pow(v, 0.85) * Math.PI) * 0.22 + (v > 0.72 ? (v - 0.72) * 0.28 : 0);
    // Gentle notched cutout dip on upper outer edge
    const notchDip = Math.exp(-Math.pow((v - 0.82) / 0.06, 2)) * 0.09;
    const outerAbsPhi = Math.min(1.18, innerAbsPhi + lapelWidth - notchDip);

    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU; // 0 = inner edge, 1 = outer edge
      const phi = side * THREE.MathUtils.lerp(innerAbsPhi, outerAbsPhi, u);
      // Slight gentle outward lift as lapel folds over the waistcoat front
      const lift = 0.008 + Math.sin(u * Math.PI) * 0.007 + u * 0.011;
      const x = (rx + lift) * Math.sin(phi);
      const z = (rz + lift * 0.92) * Math.cos(phi);
      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  const stride = segU + 1;
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      if (side > 0) {
        indices.push(a, b, c);
        indices.push(b, d, c);
      } else {
        indices.push(a, c, b);
        indices.push(b, c, d);
      }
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

const SHARED_NAIL_MAT_CACHE: Record<string, THREE.MeshStandardMaterial> = {};

function getNailMaterial(tint: 'rosy' | 'natural' = 'natural'): THREE.MeshStandardMaterial {
  if (!SHARED_NAIL_MAT_CACHE[tint]) {
    SHARED_NAIL_MAT_CACHE[tint] = new THREE.MeshStandardMaterial({
      color: tint === 'rosy' ? 0xfce0e4 : 0xf7e4da,
      roughness: 0.22,
      metalness: 0.08,
    });
  }
  return SHARED_NAIL_MAT_CACHE[tint];
}

export interface SculptedHandOptions {
  /** Scale multiplier (e.g. 1.0 girls, 1.1 boys) */
  scale?: number;
  /** Slight glossy rosy nails for girls, natural clean sheen for boys */
  nailTint?: 'rosy' | 'natural';
  /** 'relaxed' for natural slight curl, 'grip' for holding handlebars/steering */
  pose?: 'relaxed' | 'grip';
  /** Hide fingernails when wearing dark gloves */
  gloved?: boolean;
}

export function createSculptedHand(
  skinMat: THREE.Material,
  isRight: boolean,
  options: SculptedHandOptions = {}
): THREE.Group {
  const { scale = 1.0, nailTint = 'natural', pose = 'relaxed', gloved = false } = options;
  const hand = new THREE.Group();
  // Inner palm faces inward (-X for right hand, +X for left hand); outer dorsal side faces outward
  const inward = isRight ? -1 : 1;
  const outward = -inward;
  const isGrip = pose === 'grip';
  const nailMat = getNailMaterial(nailTint);

  // 1) Smooth tapered wrist connector bridging forearm seamlessly into the palm
  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.027, 0.036, 12), skinMat);
  wrist.scale.set(0.68, 1.0, 1.04);
  wrist.position.set(0, 0.022, 0);
  hand.add(wrist);

  // 2) Anatomical sculpted palm (slightly broader at knuckles, flatter across X)
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.037, 14, 12), skinMat);
  palm.scale.set(0.56, 1.04, 0.86);
  palm.position.set(0, -0.012, 0);
  palm.castShadow = true;
  hand.add(palm);

  // Slightly flatter dorsal back-of-hand pad so knuckles line up cleanly
  const palmBridge = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.044, 0.052), skinMat);
  palmBridge.position.set(0, -0.016, 0);
  hand.add(palmBridge);

  // Soft muscular thenar pad at base of thumb (+Z front edge of inner palm)
  const thenarPad = new THREE.Mesh(new THREE.SphereGeometry(0.019, 10, 8), skinMat);
  thenarPad.scale.set(0.8, 1.08, 0.92);
  thenarPad.position.set(inward * 0.008, -0.014, 0.021);
  hand.add(thenarPad);

  // 3) Four articulated multi-segment fingers: Index (+Z), Middle, Ring, Pinky (-Z)
  const fingerSpecs = [
    { z: 0.022, r: 0.0074, len1: 0.026, len2: 0.02, curl1: isGrip ? 0.55 : 0.14, curl2: isGrip ? 0.82 : 0.22, splay: 0.07 },
    { z: 0.0078, r: 0.0078, len1: 0.031, len2: 0.023, curl1: isGrip ? 0.58 : 0.12, curl2: isGrip ? 0.86 : 0.2, splay: 0.015 },
    { z: -0.0072, r: 0.0074, len1: 0.028, len2: 0.021, curl1: isGrip ? 0.62 : 0.16, curl2: isGrip ? 0.9 : 0.24, splay: -0.02 },
    { z: -0.0215, r: 0.0064, len1: 0.022, len2: 0.017, curl1: isGrip ? 0.66 : 0.2, curl2: isGrip ? 0.95 : 0.28, splay: -0.075 },
  ];

  fingerSpecs.forEach((f, idx) => {
    const knuckleY = -0.041 + (idx === 1 ? -0.0025 : idx === 3 ? 0.003 : 0);

    // MCP Knuckle bump on dorsal edge
    const knuckle = new THREE.Mesh(new THREE.SphereGeometry(f.r * 1.12, 8, 8), skinMat);
    knuckle.position.set(outward * 0.002, knuckleY, f.z);
    hand.add(knuckle);

    // Finger root pivot at knuckle
    const fPivot = new THREE.Group();
    fPivot.position.set(0, knuckleY, f.z);
    fPivot.rotation.x = -f.splay;
    fPivot.rotation.z = inward * f.curl1;
    hand.add(fPivot);

    // Proximal phalanx (base segment)
    const seg1 = new THREE.Mesh(new THREE.CapsuleGeometry(f.r, f.len1 * 0.62, 5, 8), skinMat);
    seg1.position.y = -f.len1 * 0.5;
    seg1.castShadow = true;
    fPivot.add(seg1);

    // PIP Middle joint pivot
    const midJoint = new THREE.Group();
    midJoint.position.y = -f.len1;
    midJoint.rotation.z = inward * f.curl2;
    fPivot.add(midJoint);

    const pipBump = new THREE.Mesh(new THREE.SphereGeometry(f.r * 0.94, 7, 7), skinMat);
    midJoint.add(pipBump);

    // Distal phalanx (tapered fingertip)
    const seg2 = new THREE.Mesh(
      new THREE.CapsuleGeometry(f.r * 0.86, f.len2 * 0.55, 5, 8),
      skinMat
    );
    seg2.position.y = -f.len2 * 0.48;
    seg2.castShadow = true;
    midJoint.add(seg2);

    // Delicate glossy fingernail on the outer dorsal side of fingertip
    if (!gloved) {
      const nail = new THREE.Mesh(
        new THREE.SphereGeometry(f.r * 0.68, 7, 6),
        nailMat
      );
      nail.scale.set(0.32, 1.15, 0.86);
      nail.position.set(outward * f.r * 0.72, -f.len2 * 0.68, 0);
      midJoint.add(nail);
    }
  });

  // 4) Opposable 2-segment Thumb on the +Z front side
  const thumbBase = new THREE.Group();
  thumbBase.position.set(inward * 0.009, -0.018, 0.029);
  thumbBase.rotation.set(isGrip ? 0.36 : 0.48, inward * 0.22, inward * (isGrip ? 0.52 : 0.36));
  hand.add(thumbBase);

  const thumbMcp = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 8, 8), skinMat);
  thumbBase.add(thumbMcp);

  const thumbSeg1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.0086, 0.017, 5, 8), skinMat);
  thumbSeg1.position.y = -0.014;
  thumbSeg1.castShadow = true;
  thumbBase.add(thumbSeg1);

  const thumbTipPivot = new THREE.Group();
  thumbTipPivot.position.y = -0.026;
  thumbTipPivot.rotation.z = inward * (isGrip ? 0.45 : 0.16);
  thumbTipPivot.rotation.x = -0.14;
  thumbBase.add(thumbTipPivot);

  const thumbIp = new THREE.Mesh(new THREE.SphereGeometry(0.0079, 7, 7), skinMat);
  thumbTipPivot.add(thumbIp);

  const thumbSeg2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.0075, 0.013, 5, 8), skinMat);
  thumbSeg2.position.y = -0.011;
  thumbSeg2.castShadow = true;
  thumbTipPivot.add(thumbSeg2);

  if (!gloved) {
    const thumbNail = new THREE.Mesh(new THREE.SphereGeometry(0.0056, 7, 6), nailMat);
    thumbNail.scale.set(0.35, 1.12, 0.88);
    thumbNail.position.set(outward * 0.0056, -0.013, 0.001);
    thumbTipPivot.add(thumbNail);
  }

  if (scale !== 1.0) {
    hand.scale.setScalar(scale);
  }
  return hand;
}

function createBareFoot(skinMat: THREE.Material, isRight: boolean): THREE.Group {
  const foot = new THREE.Group();
  const nailMat = getNailMaterial('rosy');

  // Rounded heel pad seated cleanly on ground
  const heel = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), skinMat);
  heel.scale.set(0.96, 0.78, 1.08);
  heel.position.set(0, 0.025, -0.024);
  heel.castShadow = true;
  foot.add(heel);

  // Sculpted main foot sole with gentle plantar arch
  const sole = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.088, 10, 14), skinMat);
  sole.rotation.x = Math.PI / 2;
  sole.scale.set(1.1, 1.0, 0.64);
  sole.position.set(0, 0.024, 0.028);
  sole.castShadow = true;
  foot.add(sole);

  // Contoured instep bridge rising smoothly toward ankle
  const instep = new THREE.Mesh(new THREE.SphereGeometry(0.041, 12, 10), skinMat);
  instep.scale.set(0.96, 0.78, 1.24);
  instep.position.set(0, 0.038, 0.014);
  instep.rotation.x = 0.22;
  foot.add(instep);

  // Subtle ankle malleolus bones (inner higher, outer lower)
  const sign = isRight ? -1 : 1;
  [-1, 1].forEach((side) => {
    const malleolus = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), skinMat);
    malleolus.position.set(side * 0.028, side === sign ? 0.068 : 0.062, -0.012);
    foot.add(malleolus);
  });

  // 5 sculpted toes with gentle downward curl & tiny pearly toenails
  for (let t = 0; t < 5; t++) {
    const frac = t / 4;
    const toeX = sign * (-0.026 + frac * 0.052);
    const toeR = t === 0 ? 0.0122 : Math.max(0.0072, 0.0108 - t * 0.00095);
    const toeZ = 0.094 - t * 0.0042;
    const toe = new THREE.Mesh(new THREE.CapsuleGeometry(toeR * 0.85, toeR * 1.15, 5, 8), skinMat);
    toe.rotation.x = Math.PI / 2 + 0.14;
    toe.scale.set(0.98, 1.0, 0.82);
    toe.position.set(toeX, toeR * 0.88, toeZ);
    toe.castShadow = true;
    foot.add(toe);

    const toenail = new THREE.Mesh(new THREE.SphereGeometry(toeR * 0.56, 7, 6), nailMat);
    toenail.scale.set(0.95, 0.34, 1.12);
    toenail.position.set(toeX, toeR * 1.48, toeZ + toeR * 0.45);
    foot.add(toenail);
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
  const cottonTex = getFabricTextures('cotton');
  const knitTex = getFabricTextures('knit');
  const dressBodiceMat = new THREE.MeshStandardMaterial({
    color: 0x7ae2b2,
    map: cottonTex.map,
    bumpMap: cottonTex.bump,
    bumpScale: 0.008,
    roughness: 0.74,
    metalness: 0.03,
  });
  const dressSkirtMat = new THREE.MeshStandardMaterial({
    color: 0x7ae2b2,
    map: skirtTex,
    bumpMap: cottonTex.bump,
    bumpScale: 0.006,
    roughness: 0.72,
    metalness: 0.03,
  });
  const dressTrimMat = new THREE.MeshStandardMaterial({
    color: 0x7ae2b2,
    map: knitTex.map,
    bumpMap: knitTex.bump,
    bumpScale: 0.01,
    roughness: 0.68,
    metalness: 0.04,
  });
  const goldJewelMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.2,
    metalness: 0.9,
  });
  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.2,
    metalness: 0.85,
  });

  // Fitted Sculpted Scoop-Neck Sundress Bodice (woven cotton LatheGeometry!)
  const torso = new THREE.Mesh(createSculptedBodiceGeometry(), dressBodiceMat);
  torso.position.y = 0.375;
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyGroup.add(torso);

  // Soft shoulder/chest skin scoop-neck reveal + delicate collarbone gold pendant necklace
  const upperChest = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.104, 0.072, 20), skinMat);
  upperChest.position.set(0, 0.505, 0.008);
  upperChest.scale.set(1.14, 1.0, 0.8);
  bodyGroup.add(upperChest);

  const neckChain = new THREE.Mesh(
    new THREE.TorusGeometry(0.075, 0.0038, 8, 24, Math.PI * 1.15),
    goldJewelMat
  );
  neckChain.rotation.x = Math.PI / 2 + 0.34;
  neckChain.rotation.z = -Math.PI * 0.08;
  neckChain.position.set(0, 0.505, 0.016);
  bodyGroup.add(neckChain);

  const pendant = new THREE.Mesh(new THREE.OctahedronGeometry(0.012, 0), goldJewelMat);
  pendant.position.set(0, 0.478, 0.09);
  bodyGroup.add(pendant);

  const scoopTrim = new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.012, 10, 24), dressTrimMat);
  scoopTrim.rotation.x = Math.PI / 2 + 0.18;
  scoopTrim.position.set(0, 0.495, 0.022);
  scoopTrim.scale.set(1.08, 0.84, 1.0);
  bodyGroup.add(scoopTrim);

  // Ribbed Gathered Waistband Sash + Delicate Back Ribbon Bow
  const waistBand = new THREE.Mesh(new THREE.TorusGeometry(0.126, 0.02, 12, 28), dressTrimMat);
  waistBand.rotation.x = Math.PI / 2;
  waistBand.scale.set(1.06, 0.82, 1.0);
  waistBand.position.y = 0.24;
  waistBand.castShadow = true;
  bodyGroup.add(waistBand);

  const waistBow = new THREE.Group();
  waistBow.position.set(0, 0.242, -0.118);
  [-1, 1].forEach((side) => {
    const loop = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), dressTrimMat);
    loop.scale.set(1.3, 0.72, 0.45);
    loop.position.set(side * 0.032, 0, 0);
    loop.rotation.z = side * -0.25;
    waistBow.add(loop);

    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.08, 0.008), dressTrimMat);
    tail.position.set(side * 0.018, -0.045, -0.004);
    tail.rotation.z = side * 0.22;
    waistBow.add(tail);
  });
  bodyGroup.add(waistBow);

  // Delicate cap-sleeve ruffle straps over shoulders
  [-1, 1].forEach((side) => {
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.011, 8, 18, Math.PI * 1.15), dressTrimMat);
    strap.position.set(side * 0.132, 0.478, 0.0);
    strap.rotation.y = side * Math.PI * 0.48;
    strap.rotation.z = -0.12;
    strap.scale.set(1.05, 0.9, 1.0);
    bodyGroup.add(strap);
  });

  // Flared Pleated Knee-Length Sundress Skirt with Delicate Botanical Hem Embroidery + Fitted Underskirt Shorts
  const skirt = new THREE.Mesh(createPleatedSkirtGeometry(), dressSkirtMat);
  skirt.position.y = 0.0;
  skirt.castShadow = true;
  skirt.receiveShadow = true;
  bodyGroup.add(skirt);

  // Delicate pearl-ivory scalloped lace hem border at bottom of skirt
  const hemLace = new THREE.Mesh(
    new THREE.TorusGeometry(0.275, 0.007, 8, 36),
    new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.65 })
  );
  hemLace.rotation.x = Math.PI / 2;
  hemLace.position.y = -0.245;
  hemLace.scale.set(1.02, 0.92, 1);
  bodyGroup.add(hemLace);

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

  // Sculpted Bare Arms + Elbow Curve + Gold Bangles + Articulated 5-Finger Hands
  const armUpperGeoG = createSculptedArmSegmentGeometry(0.036, 0.03, 0.19);
  const armForeGeoG = createSculptedArmSegmentGeometry(0.031, 0.022, 0.19);
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.165, 0.47, 0);
  const leftShoulder = new THREE.Mesh(new THREE.SphereGeometry(0.041, 14, 12), skinMat);
  leftArm.add(leftShoulder);
  const leftUpperArm = new THREE.Mesh(armUpperGeoG, skinMat);
  leftUpperArm.position.y = -0.105;
  leftUpperArm.castShadow = true;
  leftArm.add(leftUpperArm);
  const leftElbow = new THREE.Mesh(new THREE.SphereGeometry(0.029, 10, 10), skinMat);
  leftElbow.position.y = -0.195;
  leftArm.add(leftElbow);
  const leftForearm = new THREE.Mesh(armForeGeoG, skinMat);
  leftForearm.position.y = -0.285;
  leftForearm.castShadow = true;
  leftArm.add(leftForearm);
  const leftBangle = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0042, 8, 18), goldJewelMat);
  leftBangle.rotation.x = Math.PI / 2;
  leftBangle.position.y = -0.352;
  leftArm.add(leftBangle);
  const leftHand = createSculptedHand(skinMat, false, { scale: 1.02, nailTint: 'rosy' });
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

  // Sculpted Right Arm + Elbow Curve + Gold Bangle + Articulated 5-Finger Hand
  const rightArm = new THREE.Group();
  rightArm.position.set(0.165, 0.47, 0);
  const rightShoulder = new THREE.Mesh(new THREE.SphereGeometry(0.041, 14, 12), skinMat);
  rightArm.add(rightShoulder);
  const rightUpperArm = new THREE.Mesh(armUpperGeoG, skinMat);
  rightUpperArm.position.y = -0.105;
  rightUpperArm.castShadow = true;
  rightArm.add(rightUpperArm);
  const rightElbow = new THREE.Mesh(new THREE.SphereGeometry(0.029, 10, 10), skinMat);
  rightElbow.position.y = -0.195;
  rightArm.add(rightElbow);
  const rightForearm = new THREE.Mesh(armForeGeoG, skinMat);
  rightForearm.position.y = -0.285;
  rightForearm.castShadow = true;
  rightArm.add(rightForearm);
  const rightBangle = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0042, 8, 18), goldJewelMat);
  rightBangle.rotation.x = Math.PI / 2;
  rightBangle.position.y = -0.352;
  rightArm.add(rightBangle);
  const rightHand = createSculptedHand(skinMat, true, { scale: 1.02, nailTint: 'rosy' });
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
    const sMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      map: cottonTex.map,
      bumpMap: cottonTex.bump,
      bumpScale: 0.006,
      roughness: 0.36,
    });
    const tMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.46 });
    const soleM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
    shoeMainMats.push(sMat);
    shoeTrimMats.push(tMat);

    // Contoured rounded sole + sculpted shoe upper + padded collar + lace straps
    const sole = new THREE.Mesh(new THREE.CapsuleGeometry(0.047, 0.088, 8, 12), soleM);
    sole.rotation.x = Math.PI / 2;
    sole.scale.set(1.04, 1.0, 0.34);
    sole.position.set(0, 0.015, 0.035);
    sole.castShadow = true;
    shoeGrp.add(sole);

    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.084, 10, 14), sMat);
    upper.rotation.x = Math.PI / 2;
    upper.scale.set(1.0, 1.0, 0.72);
    upper.position.set(0, 0.048, 0.032);
    upper.castShadow = true;
    shoeGrp.add(upper);

    const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), sMat);
    toeCap.scale.set(1.0, 0.74, 1.15);
    toeCap.position.set(0, 0.046, 0.106);
    shoeGrp.add(toeCap);

    // Lace strap details across top of shoe
    for (let li = 0; li < 2; li++) {
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.0055, 6, 14, Math.PI), tMat);
      strap.position.set(0, 0.068 - li * 0.008, 0.025 + li * 0.03);
      strap.rotation.x = -0.35;
      shoeGrp.add(strap);
    }

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.013, 10, 18), tMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0.095, -0.006);
    shoeGrp.add(collar);

    const heelBlock = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.046, 12), tMat);
    heelBlock.position.set(0, 0.023, -0.032);
    heelBlock.visible = false;
    shoeGrp.add(heelBlock);
    shoeHeelMeshes.push(heelBlock);

    shoeGrp.visible = false;
    return shoeGrp;
  };

  const girlLegGeo = createSculptedGirlLegGeometry();

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.072, -0.22, 0);
  const leftHipJoint = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), skinMat);
  leftLeg.add(leftHipJoint);
  const leftLegMesh = new THREE.Mesh(girlLegGeo, skinMat);
  leftLegMesh.castShadow = true;
  leftLegMesh.receiveShadow = true;
  leftLeg.add(leftLegMesh);
  const leftAnkleJoint = new THREE.Mesh(new THREE.SphereGeometry(0.029, 10, 10), skinMat);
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
  const rightHipJoint = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), skinMat);
  rightLeg.add(rightHipJoint);
  const rightLegMesh = new THREE.Mesh(girlLegGeo, skinMat);
  rightLegMesh.castShadow = true;
  rightLegMesh.receiveShadow = true;
  rightLeg.add(rightLegMesh);
  const rightAnkleJoint = new THREE.Mesh(new THREE.SphereGeometry(0.029, 10, 10), skinMat);
  rightAnkleJoint.position.y = -0.59;
  rightLeg.add(rightAnkleJoint);
  // Delicate gold anklet (payal) on right ankle
  const rightAnklet = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.0038, 8, 18), goldJewelMat);
  rightAnklet.rotation.x = Math.PI / 2 + 0.12;
  rightAnklet.position.y = -0.562;
  rightLeg.add(rightAnklet);
  const rightFoot = createBareFoot(skinMat, true);
  rightFoot.position.set(0, -0.62, 0);
  rightLeg.add(rightFoot);
  const rightShoe = createStylishShoe();
  rightShoe.position.set(0, -0.62, 0);
  rightLeg.add(rightShoe);
  shoeGroups.push(rightShoe);
  bodyGroup.add(rightLeg);

  root.userData.faceRefs = {
    skinMat,
    headSkinMat,
    noseBlushMat,
    innerEarMat,
    hairMat,
    irisMat,
    browMat,
    lipMat,
    lipLineMat,
  };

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
  const palette: Record<
    OutfitId,
    {
      main: number;
      dark?: number;
      tie?: number;
      rough: number;
      metal: number;
      emissive?: number;
      emissiveIntensity?: number;
    }
  > = {
    simple: { main: 0x7ae2b2, rough: 0.76, metal: 0.02 },
    dress_rose: { main: 0xfb7185, rough: 0.68, metal: 0.06 },
    dress_sunflower: { main: 0xfbbf24, rough: 0.66, metal: 0.08 },
    dress_crimson: { main: 0xe11d48, rough: 0.56, metal: 0.14 },
    dress_emerald: { main: 0x10b981, rough: 0.48, metal: 0.18 },
    dress_pearl_anarkali: {
      main: 0xfef3c7,
      rough: 0.34,
      metal: 0.32,
      emissive: 0xfce7f3,
      emissiveIntensity: 0.16,
    },
    dress_golden_saree: {
      main: 0xf59e0b,
      rough: 0.24,
      metal: 0.72,
      emissive: 0xd97706,
      emissiveIntensity: 0.18,
    },
    dress_bridal_red: {
      main: 0xb91c1c,
      rough: 0.3,
      metal: 0.42,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.14,
    },
    dress_midnight_gown: {
      main: 0x312e81,
      rough: 0.28,
      metal: 0.55,
      emissive: 0x818cf8,
      emissiveIntensity: 0.22,
    },
    stylish: { main: 0xc084fc, rough: 0.62, metal: 0.1 },
    luxury: { main: 0x38bdf8, rough: 0.44, metal: 0.22 },
    // Boys Tailored Suits & Royal Ethnic Wear
    boy_suit_navy: { main: 0x1d4ed8, dark: 0x172554, tie: 0xf59e0b, rough: 0.68, metal: 0.08 },
    boy_suit_charcoal: { main: 0x334155, dark: 0x0f172a, tie: 0x94a3b8, rough: 0.62, metal: 0.16 },
    boy_suit_burgundy: { main: 0x9f1239, dark: 0x4c0519, tie: 0xfde68a, rough: 0.46, metal: 0.2 },
    boy_suit_emerald: { main: 0x15803d, dark: 0x14532d, tie: 0xb91c1c, rough: 0.58, metal: 0.14 },
    boy_kurta_gold: {
      main: 0xd97706,
      dark: 0x92400e,
      tie: 0xfef08a,
      rough: 0.28,
      metal: 0.64,
      emissive: 0xb45309,
      emissiveIntensity: 0.16,
    },
    boy_sherwani_ivory: {
      main: 0xf1f5f9,
      dark: 0xd97706,
      tie: 0xf59e0b,
      rough: 0.34,
      metal: 0.28,
      emissive: 0xfef3c7,
      emissiveIntensity: 0.14,
    },
  };
  const cfg = palette[outfit] ?? palette.simple;
  const presetGender = rig.root.userData.presetGender as 'girl' | 'boy' | undefined;

  // Boys keep contrasting tailored lapel/trim/hat-band/tie materials when changing suits
  if (presetGender === 'boy') {
    const faceRefs = rig.root.userData.faceRefs as
      | {
          suitMat?: THREE.MeshStandardMaterial;
          suitDarkMat?: THREE.MeshStandardMaterial;
          hatBandMat?: THREE.MeshStandardMaterial;
          hatLiningMat?: THREE.MeshStandardMaterial;
          tieMat?: THREE.MeshStandardMaterial;
        }
      | undefined;

    const isDefault = outfit === 'simple';
    const suitMain = isDefault
      ? ((rig.root.userData.presetOutfitHex as number | undefined) ?? 0x556c34)
      : cfg.main;
    const suitDark = isDefault
      ? ((rig.root.userData.presetAccentHex as number | undefined) ?? 0x3f5226)
      : (cfg.dark ?? new THREE.Color(cfg.main).multiplyScalar(0.68).getHex());
    const tieHex = isDefault
      ? ((rig.root.userData.presetTieHex as number | undefined) ?? 0xb0271b)
      : (cfg.tie ?? 0xb0271b);

    if (faceRefs?.suitMat) {
      faceRefs.suitMat.color.setHex(suitMain);
      faceRefs.suitMat.roughness = isDefault ? 0.74 : cfg.rough;
      faceRefs.suitMat.metalness = isDefault ? 0.04 : cfg.metal;
      if (faceRefs.suitMat.emissive) {
        faceRefs.suitMat.emissive.setHex(isDefault ? 0x000000 : (cfg.emissive ?? 0x000000));
        faceRefs.suitMat.emissiveIntensity = isDefault ? 0 : (cfg.emissiveIntensity ?? 0);
      }
    }
    if (faceRefs?.suitDarkMat) {
      faceRefs.suitDarkMat.color.setHex(suitDark);
      faceRefs.suitDarkMat.roughness = isDefault ? 0.76 : Math.min(0.85, cfg.rough + 0.04);
      faceRefs.suitDarkMat.metalness = isDefault ? 0.06 : Math.min(0.75, cfg.metal + 0.04);
      if (faceRefs.suitDarkMat.emissive) {
        faceRefs.suitDarkMat.emissive.setHex(0x000000);
        faceRefs.suitDarkMat.emissiveIntensity = 0;
      }
    }
    if (faceRefs?.hatBandMat) {
      faceRefs.hatBandMat.color.setHex(suitDark).multiplyScalar(0.78);
    }
    if (faceRefs?.hatLiningMat) {
      faceRefs.hatLiningMat.color.setHex(suitDark).multiplyScalar(0.46);
    }
    if (faceRefs?.tieMat) {
      faceRefs.tieMat.color.setHex(tieHex);
      faceRefs.tieMat.roughness = 0.32;
    }
    return;
  }

  const presetMain =
    outfit === 'simple' && typeof rig.root.userData.presetOutfitHex === 'number'
      ? (rig.root.userData.presetOutfitHex as number)
      : cfg.main;

  rig.outfitParts.forEach((m) => {
    const mat = m.material as THREE.MeshStandardMaterial;
    mat.color.setHex(presetMain);
    mat.roughness = cfg.rough;
    mat.metalness = cfg.metal;
    if (mat.emissive) {
      mat.emissive.setHex(cfg.emissive ?? 0x000000);
      mat.emissiveIntensity = cfg.emissiveIntensity ?? 0;
    }
  });
}

export function applyPurnimaAccessories(
  rig: CharacterRig,
  shoesId: ShoesId = 'barefoot',
  sunglassesId: SunglassesId = 'none'
) {
  const isBoy = rig.root.userData.presetGender === 'boy';
  const showShoes = isBoy ? true : shoesId !== 'barefoot';
  rig.bareFeetParts?.forEach((f) => {
    f.visible = !showShoes;
  });
  rig.shoeGroups?.forEach((sg) => {
    sg.visible = showShoes;
    sg.scale.y =
      shoesId === 'shoes_boots' || shoesId === 'shoes_velvet_boots' || shoesId === 'boy_shoes_boots'
        ? 1.24
        : shoesId === 'shoes_heels' || shoesId === 'shoes_diamond_heels'
          ? 1.1
          : 1.0;
  });

  if (showShoes) {
    if (isBoy && shoesId === 'barefoot') {
      const presetShoe = (rig.root.userData.presetShoeHex as number | undefined) ?? 0x5b2713;
      rig.shoeMainMats?.forEach((m) => {
        m.color.setHex(presetShoe);
        m.metalness = 0.14;
        m.roughness = 0.28;
      });
      rig.shoeTrimMats?.forEach((m, idx) => m.color.setHex(idx === 0 ? 0x241008 : 0x3b1a0c));
      rig.shoeHeelMeshes?.forEach((h) => {
        h.visible = true;
      });
    } else {
      const shoeStyle: Record<
        Exclude<ShoesId, 'barefoot'>,
        { main: number; trim: number; heel: boolean; metal?: number; rough?: number }
      > = {
        shoes_sneakers: { main: 0xf8fafc, trim: 0xf43f5e, heel: false, metal: 0.05, rough: 0.7 },
        shoes_sandals: { main: 0xfbbf24, trim: 0xfef3c7, heel: false, metal: 0.2, rough: 0.55 },
        shoes_heels: { main: 0xe11d48, trim: 0xfda4af, heel: true, metal: 0.22, rough: 0.42 },
        shoes_boots: { main: 0x9a3412, trim: 0x451a03, heel: true, metal: 0.08, rough: 0.68 },
        shoes_gold_jutti: { main: 0xf59e0b, trim: 0xfef9c3, heel: false, metal: 0.78, rough: 0.22 },
        shoes_diamond_heels: { main: 0xe0f2fe, trim: 0xf8fafc, heel: true, metal: 0.85, rough: 0.14 },
        shoes_velvet_boots: { main: 0x1e1b4b, trim: 0xfbbf24, heel: true, metal: 0.35, rough: 0.34 },
        // Boys Shoes Collection
        boy_shoes_oxfords: { main: 0x7c2d12, trim: 0x291105, heel: true, metal: 0.18, rough: 0.26 },
        boy_shoes_loafers: { main: 0x451a03, trim: 0x78350f, heel: false, metal: 0.06, rough: 0.74 },
        boy_shoes_sneakers: { main: 0x0f172a, trim: 0xf8fafc, heel: false, metal: 0.08, rough: 0.64 },
        boy_shoes_boots: { main: 0x57534e, trim: 0x1c1917, heel: true, metal: 0.1, rough: 0.62 },
        boy_shoes_royal_mojari: { main: 0xd97706, trim: 0xfef08a, heel: false, metal: 0.78, rough: 0.24 },
      };
      const st = shoeStyle[shoesId as Exclude<ShoesId, 'barefoot'>] ?? shoeStyle.shoes_sneakers;
      rig.shoeMainMats?.forEach((m) => {
        m.color.setHex(st.main);
        m.metalness = st.metal ?? 0.1;
        m.roughness = st.rough ?? 0.6;
      });
      rig.shoeTrimMats?.forEach((m) => m.color.setHex(st.trim));
      rig.shoeHeelMeshes?.forEach((h) => {
        h.visible = st.heel;
      });
    }
  }

  if (rig.sunglassesGroup) {
    const showShades = sunglassesId !== 'none';
    rig.sunglassesGroup.visible = showShades;
    if (showShades && rig.shadesFrameMat && rig.shadesLensMat) {
      const shadeStyle: Record<
        Exclude<SunglassesId, 'none'>,
        { frame: number; lens: number; emissive: number; emissiveIntensity?: number }
      > = {
        shades_aviator: { frame: 0xf59e0b, lens: 0x1e293b, emissive: 0x0f172a, emissiveIntensity: 0.12 },
        shades_rose: { frame: 0xfb7185, lens: 0x881337, emissive: 0xe11d48, emissiveIntensity: 0.18 },
        shades_wayfarer: { frame: 0x0f172a, lens: 0x020617, emissive: 0x1e293b, emissiveIntensity: 0.08 },
        shades_sport: { frame: 0x38bdf8, lens: 0x0284c7, emissive: 0x0ea5e9, emissiveIntensity: 0.25 },
        shades_emerald_cat: { frame: 0xfbbf24, lens: 0x047857, emissive: 0x10b981, emissiveIntensity: 0.32 },
        shades_diamond_gold: { frame: 0xfde047, lens: 0x334155, emissive: 0xfef08a, emissiveIntensity: 0.28 },
        shades_prism_visor: { frame: 0xe2e8f0, lens: 0x7e22ce, emissive: 0xc084fc, emissiveIntensity: 0.42 },
        // Boys Sunglasses Collection
        boy_shades_aviator: { frame: 0x475569, lens: 0x0f172a, emissive: 0x1e293b, emissiveIntensity: 0.12 },
        boy_shades_round: { frame: 0x78350f, lens: 0x1e293b, emissive: 0x451a03, emissiveIntensity: 0.12 },
        boy_shades_clubmaster: { frame: 0xb45309, lens: 0x020617, emissive: 0x1e293b, emissiveIntensity: 0.14 },
        boy_shades_sport: { frame: 0x1e293b, lens: 0x059669, emissive: 0x10b981, emissiveIntensity: 0.28 },
        boy_shades_gold_vip: { frame: 0xfbbf24, lens: 0x1d4ed8, emissive: 0x3b82f6, emissiveIntensity: 0.3 },
      };
      const ss = shadeStyle[sunglassesId] ?? shadeStyle.shades_aviator;
      rig.shadesFrameMat.color.setHex(ss.frame);
      rig.shadesLensMat.color.setHex(ss.lens);
      rig.shadesLensMat.emissive.setHex(ss.emissive);
      rig.shadesLensMat.emissiveIntensity = ss.emissiveIntensity ?? 0.15;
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
  // Cute Pixar-chibi gentleman proportions matching reference (~1.47m)
  root.scale.setScalar(0.78);

  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0.86;
  root.add(bodyGroup);

  const hairTex = createHairStrandTexture(0x52301d, 0x865435);
  const faceTex = createPurnimaFaceTexture(0xf6cba8, '#e68c74');
  const irisTex = createEyeIrisTexture('golden', 0x1f9e38);
  const pinstripeTex = getPinstripeShirtTextures();
  const bFleece = getFabricTextures('fleece');
  const bKnit = getFabricTextures('knit');

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xf6cba8,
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
    color: 0xec9e84,
    roughness: 0.46,
    metalness: 0.02,
  });
  const innerEarMat = new THREE.MeshStandardMaterial({
    color: 0xdd9476,
    roughness: 0.65,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: hairTex,
    roughness: 0.36,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });

  // Vintage Gentleman Materials: Olive felt bowler hat & 3-piece waistcoat + cream pinstriped shirt + crimson bowtie + brown Oxfords
  const suitMat = new THREE.MeshStandardMaterial({
    color: 0x556c34,
    map: bFleece.map,
    bumpMap: bFleece.bump,
    bumpScale: 0.012,
    roughness: 0.78,
    metalness: 0.03,
    side: THREE.DoubleSide,
  });
  const suitDarkMat = new THREE.MeshStandardMaterial({
    color: 0x3f5226,
    map: bFleece.map,
    bumpMap: bFleece.bump,
    bumpScale: 0.012,
    roughness: 0.8,
    metalness: 0.03,
    side: THREE.DoubleSide,
  });
  const hatLiningMat = new THREE.MeshStandardMaterial({
    color: 0x222c16,
    roughness: 0.86,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const hatBandMat = new THREE.MeshStandardMaterial({
    color: 0x2f3d1d,
    map: bKnit.map,
    bumpMap: bKnit.bump,
    bumpScale: 0.008,
    roughness: 0.44,
    metalness: 0.14,
    side: THREE.DoubleSide,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: pinstripeTex.map,
    bumpMap: pinstripeTex.bump,
    bumpScale: 0.007,
    roughness: 0.62,
    metalness: 0.02,
  });
  const shirtCollarMat = new THREE.MeshStandardMaterial({
    color: 0xfaf2e1,
    map: pinstripeTex.map,
    bumpMap: pinstripeTex.bump,
    bumpScale: 0.006,
    roughness: 0.56,
    metalness: 0.02,
  });
  const tieMat = new THREE.MeshStandardMaterial({
    color: 0xb0271b,
    map: bKnit.map,
    bumpMap: bKnit.bump,
    bumpScale: 0.006,
    roughness: 0.34,
    metalness: 0.14,
  });
  const buttonMat = new THREE.MeshStandardMaterial({
    color: 0x161618,
    roughness: 0.2,
    metalness: 0.35,
  });
  const beltMat = new THREE.MeshStandardMaterial({ color: 0x271c15, roughness: 0.34, metalness: 0.26 });
  const buckleMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.88 });
  const sockMat = new THREE.MeshStandardMaterial({
    color: 0x2d3520,
    map: bKnit.map,
    bumpMap: bKnit.bump,
    bumpScale: 0.01,
    roughness: 0.78,
  });
  const shoeMainMat = new THREE.MeshStandardMaterial({
    color: 0x5b2713,
    roughness: 0.28,
    metalness: 0.12,
  });
  const shoeSoleMat = new THREE.MeshStandardMaterial({
    color: 0x23120b,
    roughness: 0.52,
    metalness: 0.06,
  });
  const shoeLaceMat = new THREE.MeshStandardMaterial({
    color: 0x3b190c,
    roughness: 0.65,
  });

  const officeParts: THREE.Object3D[] = [];
  const casualParts: THREE.Object3D[] = [];
  const outfitParts: THREE.Mesh[] = [];

  // 1) Cream/Ivory Pinstriped Dress Shirt Inner Chest (contoured tightly below chest so ZERO shirt pokes through the waistcoat!)
  const shirtProfilePts = [
    new THREE.Vector2(0.0, 0.14),
    new THREE.Vector2(0.095, 0.14),
    new THREE.Vector2(0.105, 0.25),
    new THREE.Vector2(0.132, 0.36),
    new THREE.Vector2(0.148, 0.46),
    new THREE.Vector2(0.124, 0.505),
    new THREE.Vector2(0.072, 0.512),
    new THREE.Vector2(0.0, 0.512),
  ];
  const torso = new THREE.Mesh(new THREE.LatheGeometry(shirtProfilePts, 28), shirtMat);
  torso.scale.set(1.06, 1.0, 0.78);
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Subtle neck skin reveal at top of shirt collar
  const neckSkinReveal = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.08, 0.055, 16), skinMat);
  neckSkinReveal.position.set(0, 0.525, 0.01);
  neckSkinReveal.scale.set(1.04, 1.0, 0.86);
  bodyGroup.add(neckSkinReveal);

  // Crisp curved folded pointed pinstriped shirt collar wrapping smoothly around the neck
  const collarBand = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.112, 0.066, 24), shirtCollarMat);
  collarBand.position.set(0, 0.524, 0.002);
  collarBand.scale.set(1.04, 1.0, 0.88);
  bodyGroup.add(collarBand);

  const collarRoll = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.013, 10, 24), shirtCollarMat);
  collarRoll.rotation.x = Math.PI / 2;
  collarRoll.position.set(0, 0.508, 0.002);
  collarRoll.scale.set(1.06, 0.9, 1.0);
  bodyGroup.add(collarRoll);

  [-1, 1].forEach((side) => {
    const cwCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.012, 0.51, 0.092),
      new THREE.Vector3(side * 0.056, 0.476, 0.112),
      new THREE.Vector3(side * 0.086, 0.498, 0.082),
      new THREE.Vector3(side * 0.068, 0.526, 0.058),
    ]);
    const cwTube = new THREE.Mesh(new THREE.TubeGeometry(cwCurve, 12, 0.011, 8, false), shirtCollarMat);
    cwTube.scale.set(1.0, 1.12, 0.72);
    bodyGroup.add(cwTube);
  });

  // 2) Deep Crimson-Red Plump Silk Bowtie + Smooth Curved Center Tie-Tail (ZERO boxy geometry!)
  const bowtieGrp = new THREE.Group();
  bowtieGrp.position.set(0, 0.476, 0.122);
  bodyGroup.add(bowtieGrp);

  const bowBand = new THREE.Mesh(new THREE.TorusGeometry(0.094, 0.012, 10, 24), tieMat);
  bowBand.rotation.x = Math.PI / 2;
  bowBand.position.set(0, 0.016, -0.106);
  bowBand.scale.set(1.02, 0.88, 1.0);
  bowtieGrp.add(bowBand);

  // Soft pleated rounded center knot (no BoxGeometry!)
  const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.025, 16, 14), tieMat);
  bowKnot.position.set(0, 0.002, 0.016);
  bowKnot.scale.set(0.84, 1.14, 0.78);
  bowKnot.castShadow = true;
  bowtieGrp.add(bowKnot);

  const tieDarkCreaseMat = new THREE.MeshStandardMaterial({ color: 0x6f140d, roughness: 0.52 });

  [-1, 1].forEach((side) => {
    // Plump organic butterfly bow wing built from rounded sculpted lobes
    const wingOuter = new THREE.Mesh(new THREE.SphereGeometry(0.042, 16, 14), tieMat);
    wingOuter.position.set(side * 0.048, 0.003, 0.006);
    wingOuter.scale.set(1.22, 0.92, 0.56);
    wingOuter.rotation.y = side * -0.26;
    wingOuter.rotation.z = side * -0.06;
    wingOuter.castShadow = true;
    bowtieGrp.add(wingOuter);

    const wingInner = new THREE.Mesh(new THREE.SphereGeometry(0.028, 14, 12), tieMat);
    wingInner.position.set(side * 0.026, 0.002, 0.01);
    wingInner.scale.set(1.08, 0.72, 0.58);
    bowtieGrp.add(wingInner);

    // Subtle pinched fold crease inside each bow wing
    const creaseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.016, 0.002, 0.026),
      new THREE.Vector3(side * 0.042, 0.004, 0.028),
      new THREE.Vector3(side * 0.068, 0.003, 0.014),
    ]);
    const crease = new THREE.Mesh(new THREE.TubeGeometry(creaseCurve, 8, 0.0038, 6, false), tieDarkCreaseMat);
    bowtieGrp.add(crease);
  });

  // Short pointed center crimson tie-tail following the curved chest smoothly inside the V-neck
  const tieTailPts: THREE.Vector3[] = [];
  const tieTailWidths = [0.016, 0.024, 0.032, 0.022, 0.003];
  const tieTailSegs = 12;
  const tailPos: number[] = [];
  const tailIdx: number[] = [];
  for (let i = 0; i <= tieTailSegs; i++) {
    const t = i / tieTailSegs;
    const wy = THREE.MathUtils.lerp(0.464, 0.308, t);
    const { rz } = evalGentlemanTorsoRadius(wy);
    const wz = rz + 0.004 + (1 - t) * 0.012;
    const wIdx = t * (tieTailWidths.length - 1);
    const i0 = Math.floor(wIdx);
    const i1 = Math.min(tieTailWidths.length - 1, i0 + 1);
    const hw = THREE.MathUtils.lerp(tieTailWidths[i0], tieTailWidths[i1], wIdx - i0);
    tieTailPts.push(new THREE.Vector3(0, wy, wz));
    tailPos.push(-hw, wy, wz - 0.001, hw, wy, wz - 0.001, 0, wy, wz + 0.008);
  }
  for (let i = 0; i < tieTailSegs; i++) {
    const a = i * 3;
    const b = a + 3;
    tailIdx.push(a, a + 2, b, b, a + 2, b + 2);
    tailIdx.push(a + 2, a + 1, b + 2, b + 2, a + 1, b + 1);
  }
  const tieTailGeo = new THREE.BufferGeometry();
  tieTailGeo.setAttribute('position', new THREE.Float32BufferAttribute(tailPos, 3));
  tieTailGeo.setIndex(tailIdx);
  tieTailGeo.computeVertexNormals();
  const tieTail = new THREE.Mesh(tieTailGeo, tieMat);
  tieTail.castShadow = true;
  bodyGroup.add(tieTail);

  // 3) Seamless 360-degree Contoured Tailored Olive-Green Waistcoat (NO boxy slabs, NO shirt clipping!)
  const { shellGeo, vNeckTrimCurve, hemTrimCurve } = createTailoredWaistcoatGeometry();
  const vestShell = new THREE.Mesh(shellGeo, suitMat);
  vestShell.castShadow = true;
  vestShell.receiveShadow = true;
  bodyGroup.add(vestShell);
  outfitParts.push(vestShell);

  // Rounded tailored edge piping along the V-neck and double-V bottom hem
  vNeckTrimCurve.forEach((curve) => {
    const trim = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.0068, 7, false), suitDarkMat);
    bodyGroup.add(trim);
    outfitParts.push(trim);
  });
  const hemTrim = new THREE.Mesh(new THREE.TubeGeometry(hemTrimCurve, 56, 0.0068, 7, true), suitDarkMat);
  bodyGroup.add(hemTrim);
  outfitParts.push(hemTrim);

  // Smooth Curved Wrapped Open Side Lapel Flaps (conforms to chest curve — ZERO flat box slabs!)
  [-1, 1].forEach((side) => {
    const lapel = new THREE.Mesh(createCurvedLapelGeometry(side as -1 | 1), suitDarkMat);
    lapel.castShadow = true;
    lapel.receiveShadow = true;
    bodyGroup.add(lapel);
    outfitParts.push(lapel);

    // Subtle rounded lower welt pocket lip curving cleanly along each waistcoat side
    const pocketPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 6; i++) {
      const f = i / 6;
      const phi = side * THREE.MathUtils.lerp(0.32, 0.68, f);
      const y = THREE.MathUtils.lerp(0.145, 0.162, f);
      const { rx, rz } = evalGentlemanTorsoRadius(y);
      pocketPts.push(new THREE.Vector3((rx + 0.005) * Math.sin(phi), y, (rz + 0.005) * Math.cos(phi)));
    }
    const pocketLip = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pocketPts), 10, 0.006, 6, false),
      suitDarkMat
    );
    bodyGroup.add(pocketLip);
  });

  // Smooth curved center waistcoat placket seam + 3 glossy rounded black buttons
  const placketPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 8; i++) {
    const y = THREE.MathUtils.lerp(0.078, 0.285, i / 8);
    const { rz } = evalGentlemanTorsoRadius(y);
    placketPts.push(new THREE.Vector3(0, y, rz + 0.003));
  }
  const placketLine = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(placketPts), 10, 0.004, 6, false),
    suitDarkMat
  );
  bodyGroup.add(placketLine);

  [0.254, 0.198, 0.142].forEach((by) => {
    const { rz } = evalGentlemanTorsoRadius(by);
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.0118, 12, 10), buttonMat);
    btn.scale.set(1.0, 1.0, 0.48);
    btn.position.set(-0.01, by, rz + 0.007);
    bodyGroup.add(btn);
  });

  // High-waisted olive tailored trouser pelvis / hip bridge (tucked smoothly under double-V waistcoat hem!)
  const hips = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.144, 0.16, 22), suitMat);
  hips.position.y = 0.01;
  hips.scale.set(1.08, 1.0, 0.78);
  hips.castShadow = true;
  bodyGroup.add(hips);

  // Subtle rounded trouser fly seam (no BoxGeometry!)
  const flySeam = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.11, 8), suitDarkMat);
  flySeam.position.set(0, -0.008, 0.113);
  bodyGroup.add(flySeam);

  // Slender Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.064, 0.11, 14), skinMat);
  neck.position.y = 0.565;
  neck.castShadow = true;
  bodyGroup.add(neck);

  // 4) Cute Expressive Pixar Gentleman Head + Emerald Green Eyes + Wavy Chocolate Hair + Olive Bowler Hat!
  const head = new THREE.Group();
  head.position.y = 0.765;
  bodyGroup.add(head);

  const headMesh = new THREE.Mesh(createChibiHeadGeometry(), headSkinMat);
  headMesh.castShadow = true;
  head.add(headMesh);

  // Cute Chibi Ears
  [-0.282, 0.282].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), skinMat);
    ear.position.set(ex, -0.022, -0.004);
    ear.scale.set(0.48, 0.96, 0.65);
    head.add(ear);

    const earInner = new THREE.Mesh(new THREE.SphereGeometry(0.027, 10, 10), innerEarMat);
    earInner.position.set(ex * 0.994, -0.022, 0.012);
    earInner.scale.set(0.32, 0.7, 0.44);
    head.add(earInner);
  });

  // 4a) Hair Shell strictly BELOW the bowler hat line (ZERO scalp hair clipping through hat crown!)
  const boyHairShell = new THREE.Mesh(createGentlemanHairShellGeometry(), hairMat);
  boyHairShell.castShadow = true;
  head.add(boyHairShell);

  // 4b) Sweeping S-Wave Front Curl Bangs & Soft Wavy Ear Tufts emerging cleanly BELOW the hat brim
  const boyLocks: [THREE.Vector3[], number, number][] = [
    // Primary thick sweeping S-wave crest curling across forehead right under the bowler hat brim
    [
      [
        new THREE.Vector3(-0.185, 0.172, 0.155),
        new THREE.Vector3(-0.072, 0.198, 0.236),
        new THREE.Vector3(0.068, 0.172, 0.246),
        new THREE.Vector3(0.205, 0.158, 0.188),
      ],
      0.078,
      0.036,
    ],
    // Secondary glossy nested wave tucking right below the main S-wave
    [
      [
        new THREE.Vector3(-0.132, 0.148, 0.208),
        new THREE.Vector3(-0.012, 0.172, 0.256),
        new THREE.Vector3(0.118, 0.145, 0.245),
        new THREE.Vector3(0.228, 0.122, 0.178),
      ],
      0.056,
      0.026,
    ],
    // Left-forehead soft swept volume wave framing brow corner
    [
      [
        new THREE.Vector3(-0.095, 0.188, 0.165),
        new THREE.Vector3(-0.198, 0.162, 0.198),
        new THREE.Vector3(-0.278, 0.118, 0.138),
      ],
      0.058,
      0.028,
    ],
    // Right-temple lush layered curl sweeping gracefully back toward right ear
    [
      [
        new THREE.Vector3(0.12, 0.176, 0.155),
        new THREE.Vector3(0.225, 0.148, 0.192),
        new THREE.Vector3(0.29, 0.096, 0.112),
      ],
      0.058,
      0.028,
    ],
    // Outer curled right-brow accent flick peeking below the hat brim
    [
      [
        new THREE.Vector3(0.188, 0.16, 0.165),
        new THREE.Vector3(0.258, 0.142, 0.174),
        new THREE.Vector3(0.296, 0.105, 0.112),
      ],
      0.04,
      0.02,
    ],
    // Left wavy side tuft framing front & top of left ear
    [
      [
        new THREE.Vector3(-0.242, 0.132, 0.068),
        new THREE.Vector3(-0.296, 0.086, 0.072),
        new THREE.Vector3(-0.285, 0.01, 0.062),
      ],
      0.054,
      0.026,
    ],
    // Right wavy side tuft framing front & top of right ear
    [
      [
        new THREE.Vector3(0.242, 0.132, 0.068),
        new THREE.Vector3(0.296, 0.086, 0.072),
        new THREE.Vector3(0.285, 0.01, 0.062),
      ],
      0.054,
      0.026,
    ],
    // Secondary back-of-ear wavy curls for full 360-degree silhouette
    [
      [
        new THREE.Vector3(-0.23, 0.118, -0.045),
        new THREE.Vector3(-0.292, 0.066, -0.075),
        new THREE.Vector3(-0.266, -0.02, -0.088),
      ],
      0.056,
      0.028,
    ],
    [
      [
        new THREE.Vector3(0.23, 0.118, -0.045),
        new THREE.Vector3(0.292, 0.066, -0.075),
        new THREE.Vector3(0.266, -0.02, -0.088),
      ],
      0.056,
      0.028,
    ],
    // Nape wavy locks beneath back brim of bowler hat
    [
      [
        new THREE.Vector3(-0.082, 0.115, -0.215),
        new THREE.Vector3(-0.062, 0.048, -0.272),
        new THREE.Vector3(-0.02, -0.028, -0.256),
      ],
      0.064,
      0.028,
    ],
    [
      [
        new THREE.Vector3(0.082, 0.115, -0.215),
        new THREE.Vector3(0.062, 0.048, -0.272),
        new THREE.Vector3(0.02, -0.028, -0.256),
      ],
      0.064,
      0.028,
    ],
  ];

  boyLocks.forEach(([pts, w, th]) => {
    const lockMesh = createTaperedHairLock(pts, w, th, hairMat);
    lockMesh.castShadow = true;
    head.add(lockMesh);
  });

  // 4c) Ultra-Detailed Full-Coverage Olive-Green Felt Bowler / Porkpie Hat
  // Sized generously wider than the upper head/hair shell so ZERO hair ever clips through!
  const hatGrp = new THREE.Group();
  hatGrp.name = 'boyHatGroup';
  hatGrp.position.set(0, 0.148, -0.015);
  hatGrp.rotation.x = -0.1;
  hatGrp.rotation.z = -0.015;
  head.add(hatGrp);

  // Smooth rounded flat-top porkpie/bowler crown with classic shallow circular top groove
  const crownPts = [
    new THREE.Vector2(0.0, 0.212),
    new THREE.Vector2(0.14, 0.216),
    new THREE.Vector2(0.218, 0.208),
    new THREE.Vector2(0.252, 0.194),
    new THREE.Vector2(0.268, 0.198),
    new THREE.Vector2(0.284, 0.172),
    new THREE.Vector2(0.298, 0.118),
    new THREE.Vector2(0.306, 0.052),
    new THREE.Vector2(0.312, 0.008),
    new THREE.Vector2(0.296, 0.0),
  ];
  const hatCrown = new THREE.Mesh(new THREE.LatheGeometry(crownPts, 48), suitMat);
  hatCrown.scale.set(1.045, 1.0, 1.005);
  hatCrown.castShadow = true;
  hatCrown.receiveShadow = true;
  hatGrp.add(hatCrown);
  outfitParts.push(hatCrown);

  // Dark felt closed inner lining cap so no gap or hair can ever peek from inside the hat
  const innerCapPts = [
    new THREE.Vector2(0.0, 0.17),
    new THREE.Vector2(0.22, 0.155),
    new THREE.Vector2(0.288, 0.04),
    new THREE.Vector2(0.296, -0.004),
  ];
  const hatInnerLining = new THREE.Mesh(new THREE.LatheGeometry(innerCapPts, 36), hatLiningMat);
  hatInnerLining.scale.set(1.042, 1.0, 1.002);
  hatGrp.add(hatInnerLining);

  // Thick sculpted upturned rolled circular brim with smooth rounded lip
  const brimPts = [
    new THREE.Vector2(0.292, 0.012),
    new THREE.Vector2(0.328, -0.006),
    new THREE.Vector2(0.372, -0.01),
    new THREE.Vector2(0.405, 0.01),
    new THREE.Vector2(0.418, 0.036),
    new THREE.Vector2(0.408, 0.05),
    new THREE.Vector2(0.388, 0.044),
    new THREE.Vector2(0.368, 0.022),
    new THREE.Vector2(0.326, 0.022),
    new THREE.Vector2(0.294, 0.038),
  ];
  const hatBrim = new THREE.Mesh(new THREE.LatheGeometry(brimPts, 48), suitMat);
  hatBrim.scale.set(1.048, 1.0, 1.01);
  hatBrim.castShadow = true;
  hatBrim.receiveShadow = true;
  hatGrp.add(hatBrim);
  outfitParts.push(hatBrim);

  // Fine grosgrain edge piping tracing the upturned rolled brim lip
  const brimPiping = new THREE.Mesh(new THREE.TorusGeometry(0.412, 0.0068, 10, 56), hatBandMat);
  brimPiping.rotation.x = Math.PI / 2;
  brimPiping.position.y = 0.046;
  brimPiping.scale.set(1.048, 1.01, 1.0);
  hatGrp.add(brimPiping);

  // Plush dark olive grosgrain satin ribbon hatband hugging the crown base
  const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.304, 0.314, 0.054, 48, 1, true), hatBandMat);
  hatBand.position.y = 0.044;
  hatBand.scale.set(1.048, 1.0, 1.008);
  hatGrp.add(hatBand);

  // Sculpted double-loop folded side bow + central ribbon wrap + tiny brass pin (ZERO BoxGeometry!)
  const hatBowGrp = new THREE.Group();
  hatBowGrp.position.set(-0.325, 0.044, 0.028);
  hatBowGrp.rotation.y = Math.PI / 2 - 0.1;
  hatGrp.add(hatBowGrp);

  const hBowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 10), hatBandMat);
  hBowKnot.scale.set(0.75, 1.48, 0.65);
  hatBowGrp.add(hBowKnot);

  [-1, 1].forEach((side) => {
    const hLoop = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), hatBandMat);
    hLoop.position.set(side * 0.028, 0, 0.004);
    hLoop.scale.set(1.25, 0.92, 0.45);
    hatBowGrp.add(hLoop);
  });

  const hatPin = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 10, 10), buckleMat);
  hatPin.position.set(0.028, 0.016, 0.018);
  hatBowGrp.add(hatPin);

  // 4d) Big Sparkling Emerald-Green Eyes + Thick Arched Brown Brows + Rosy Button Nose + Warm Asymmetrical Smile
  const eyeWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.18,
    emissive: 0xffffff,
    emissiveIntensity: 0.16,
  });
  const irisMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: irisTex,
    roughness: 0.12,
    metalness: 0.05,
    emissive: 0x0b4f1b,
    emissiveIntensity: 0.3,
  });
  const catchMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lashMat = new THREE.MeshStandardMaterial({ color: 0x241208, roughness: 0.52 });
  const browMat = new THREE.MeshStandardMaterial({ color: 0x4b2a19, roughness: 0.62 });
  const lipMat = new THREE.MeshStandardMaterial({ color: 0xd97d68, roughness: 0.46 });
  const lipLineMat = new THREE.MeshBasicMaterial({ color: 0x8e4738 });

  const eyelids: THREE.Mesh[] = [];

  [-0.095, 0.095].forEach((ex) => {
    const sign = ex > 0 ? 1 : -1;
    const eyeGrp = new THREE.Group();
    eyeGrp.position.set(ex, 0.008, 0.246);
    eyeGrp.rotation.y = sign * 0.13;
    head.add(eyeGrp);

    const eyeWhite = new THREE.Mesh(new THREE.SphereGeometry(0.065, 22, 18), eyeWhiteMat);
    eyeWhite.scale.set(1.08, 1.15, 0.38);
    eyeGrp.add(eyeWhite);

    const irisDisc = new THREE.Mesh(new THREE.CircleGeometry(0.048, 26), irisMat);
    irisDisc.position.set(-sign * 0.003, -0.002, 0.025);
    irisDisc.scale.set(1.0, 1.05, 1.0);
    eyeGrp.add(irisDisc);

    // Bright dual Pixar catchlights
    const catchMain = new THREE.Mesh(new THREE.SphereGeometry(0.0135, 8, 8), catchMat);
    catchMain.position.set(0.014, 0.016, 0.0285);
    eyeGrp.add(catchMain);

    const catchSub = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 6), catchMat);
    catchSub.position.set(-0.013, -0.013, 0.0285);
    eyeGrp.add(catchSub);

    // Clean warm upper eyelid lash rim
    const upperLidRimCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-sign * 0.06, 0.009, 0.014),
      new THREE.Vector3(-sign * 0.022, 0.058, 0.022),
      new THREE.Vector3(sign * 0.022, 0.062, 0.023),
      new THREE.Vector3(sign * 0.062, 0.014, 0.013),
    ]);
    const upperLidRim = new THREE.Mesh(
      new THREE.TubeGeometry(upperLidRimCurve, 14, 0.0068, 6, false),
      lashMat
    );
    eyeGrp.add(upperLidRim);

    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.067, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
      skinMat
    );
    lid.position.set(0, 0.01, 0.003);
    lid.scale.set(1.09, 1.15, 0.44);
    lid.rotation.x = -0.35;
    lid.visible = false;
    eyeGrp.add(lid);
    eyelids.push(lid);

    // Thick expressive warm-brown arched eyebrows matching the reference image
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-sign * 0.052, 0.084, 0.002),
      new THREE.Vector3(-sign * 0.004, 0.102, 0.006),
      new THREE.Vector3(sign * 0.052, 0.082, -0.004),
    ]);
    const brow = new THREE.Mesh(new THREE.TubeGeometry(browCurve, 14, 0.0122, 7, false), browMat);
    eyeGrp.add(brow);
  });

  // Cute Rounded Rosy Button Nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.024, 14, 12), noseBlushMat);
  nose.position.set(0, -0.041, 0.27);
  nose.scale.set(1.16, 0.82, 0.9);
  head.add(nose);

  // Warm Slight-Asymmetrical Closed Gentleman Smile (subtle higher lift on viewer's right / character's left)
  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.056, -0.085, 0.246),
    new THREE.Vector3(-0.024, -0.098, 0.256),
    new THREE.Vector3(0.002, -0.1, 0.259),
    new THREE.Vector3(0.032, -0.095, 0.256),
    new THREE.Vector3(0.062, -0.077, 0.244),
  ]);
  const smile = new THREE.Mesh(new THREE.TubeGeometry(smileCurve, 16, 0.007, 7, false), lipMat);
  head.add(smile);

  const smileCreaseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.059, -0.082, 0.247),
    new THREE.Vector3(-0.024, -0.095, 0.258),
    new THREE.Vector3(0.002, -0.097, 0.261),
    new THREE.Vector3(0.032, -0.092, 0.258),
    new THREE.Vector3(0.065, -0.073, 0.245),
  ]);
  const smileCrease = new THREE.Mesh(
    new THREE.TubeGeometry(smileCreaseCurve, 16, 0.0033, 6, false),
    lipLineMat
  );
  head.add(smileCrease);

  // Stylish 3D Sunglasses mounted cleanly over the boy's eyes & nose bridge
  const sunglassesGroup = new THREE.Group();
  sunglassesGroup.position.set(0, 0.008, 0.278);
  const shadesFrameMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.24,
    metalness: 0.68,
  });
  const shadesLensMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: 0x1e293b,
    emissiveIntensity: 0.14,
    roughness: 0.12,
    metalness: 0.48,
    transparent: true,
    opacity: 0.9,
  });
  const boyBridge = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.011, 0.014), shadesFrameMat);
  boyBridge.position.set(0, 0.016, 0.008);
  sunglassesGroup.add(boyBridge);
  [-0.095, 0.095].forEach((gx) => {
    const sign = gx > 0 ? 1 : -1;
    const lensWrap = new THREE.Group();
    lensWrap.position.set(gx, 0.006, 0);
    lensWrap.rotation.y = sign * 0.11;
    const frameRim = new THREE.Mesh(new THREE.BoxGeometry(0.122, 0.088, 0.015), shadesFrameMat);
    lensWrap.add(frameRim);
    const lensPane = new THREE.Mesh(new THREE.BoxGeometry(0.106, 0.072, 0.019), shadesLensMat);
    lensWrap.add(lensPane);
    const templeArm = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.012, 0.19), shadesFrameMat);
    templeArm.position.set(sign * 0.06, 0.014, -0.094);
    lensWrap.add(templeArm);
    sunglassesGroup.add(lensWrap);
  });
  sunglassesGroup.visible = false;
  head.add(sunglassesGroup);

  // 5) Cream Pinstriped Long-Sleeve Dress Shirt Arms + Thick Rolled Folded Cuffs + 5-Finger Articulated Hands
  const boySleeveGeo = createSculptedArmSegmentGeometry(0.058, 0.05, 0.21);
  const boyForearmSleeveGeo = createSculptedArmSegmentGeometry(0.049, 0.042, 0.165);

  const buildRolledShirtCuff = () => {
    const cuffGrp = new THREE.Group();
    const cuffOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.049, 0.047, 0.064, 18), shirtCollarMat);
    cuffOuter.castShadow = true;
    cuffGrp.add(cuffOuter);

    const cuffRimTop = new THREE.Mesh(new THREE.TorusGeometry(0.047, 0.008, 8, 18), shirtCollarMat);
    cuffRimTop.rotation.x = Math.PI / 2;
    cuffRimTop.position.y = 0.03;
    cuffGrp.add(cuffRimTop);

    const cuffRimBot = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.007, 8, 18), shirtCollarMat);
    cuffRimBot.rotation.x = Math.PI / 2;
    cuffRimBot.position.y = -0.03;
    cuffGrp.add(cuffRimBot);
    return cuffGrp;
  };

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.225, 0.49, 0);
  const leftShoulder = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 12), shirtMat);
  leftArm.add(leftShoulder);
  const leftSleeve = new THREE.Mesh(boySleeveGeo, shirtMat);
  leftSleeve.position.y = -0.105;
  leftSleeve.castShadow = true;
  leftArm.add(leftSleeve);
  const leftElbow = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 10), shirtMat);
  leftElbow.position.y = -0.2;
  leftArm.add(leftElbow);
  const leftForearm = new THREE.Mesh(boyForearmSleeveGeo, shirtMat);
  leftForearm.position.y = -0.268;
  leftForearm.castShadow = true;
  leftArm.add(leftForearm);
  const leftRolledCuff = buildRolledShirtCuff();
  leftRolledCuff.position.y = -0.326;
  leftArm.add(leftRolledCuff);
  const leftHand = createSculptedHand(skinMat, false, { scale: 1.12, nailTint: 'natural' });
  leftHand.position.y = -0.37;
  leftArm.add(leftHand);

  // Left-Hand Prop: Stacked 3-Tier Stainless Steel Tiffin Lunchbox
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
  const rightShoulder = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 12), shirtMat);
  rightArm.add(rightShoulder);
  const rightSleeve = new THREE.Mesh(boySleeveGeo, shirtMat);
  rightSleeve.position.y = -0.105;
  rightSleeve.castShadow = true;
  rightArm.add(rightSleeve);
  const rightElbow = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 10), shirtMat);
  rightElbow.position.y = -0.2;
  rightArm.add(rightElbow);
  const rightForearm = new THREE.Mesh(boyForearmSleeveGeo, shirtMat);
  rightForearm.position.y = -0.268;
  rightForearm.castShadow = true;
  rightArm.add(rightForearm);
  const rightRolledCuff = buildRolledShirtCuff();
  rightRolledCuff.position.y = -0.326;
  rightArm.add(rightRolledCuff);
  const rightHand = createSculptedHand(skinMat, true, { scale: 1.12, nailTint: 'natural' });
  rightHand.position.y = -0.37;
  rightArm.add(rightHand);
  bodyGroup.add(rightArm);

  const propGroup = new THREE.Group();
  propGroup.position.set(0, -0.38, 0.05);
  rightArm.add(propGroup);

  // Right-Hand Prop 1: Leather Office Briefcase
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

  // Right-Hand Prop 2: Salary Cash Bundle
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

  // 6) High-Waisted Straight Olive-Green Tailored Trousers + Thick Rolled Wide Cuffs + Glossy Chestnut-Brown Leather Oxfords
  function buildLeg(isRight: boolean) {
    const sign = isRight ? 1 : -1;
    const leg = new THREE.Group();
    leg.position.set(sign * 0.096, -0.04, 0);

    const thighMesh = new THREE.Mesh(createSculptedArmSegmentGeometry(0.082, 0.074, 0.31), suitMat);
    thighMesh.position.y = -0.175;
    thighMesh.castShadow = true;
    thighMesh.receiveShadow = true;
    leg.add(thighMesh);

    // Subtle rounded pressed front vertical crease & side seam on tailored trousers (NO boxy strips!)
    const sideSeam = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 0.275, 8), suitDarkMat);
    sideSeam.position.set(sign * 0.075, -0.175, 0);
    leg.add(sideSeam);

    const frontCrease = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.275, 8), suitDarkMat);
    frontCrease.position.set(0, -0.175, 0.073);
    leg.add(frontCrease);

    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.35, 0);
    leg.add(kneePivot);

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), suitMat);
    kneeCap.scale.set(0.98, 0.85, 1.04);
    kneePivot.add(kneeCap);

    const shinMesh = new THREE.Mesh(createSculptedArmSegmentGeometry(0.073, 0.067, 0.275), suitMat);
    shinMesh.position.y = -0.145;
    shinMesh.castShadow = true;
    shinMesh.receiveShadow = true;
    kneePivot.add(shinMesh);

    // Thick wide rolled trouser cuff right above ankle (iconic detail from the reference photo!)
    const rolledCuffCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.082, 0.078, 20), suitDarkMat);
    rolledCuffCyl.position.y = -0.258;
    rolledCuffCyl.castShadow = true;
    kneePivot.add(rolledCuffCyl);

    const rolledCuffRim = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.013, 10, 20), suitDarkMat);
    rolledCuffRim.rotation.x = Math.PI / 2;
    rolledCuffRim.position.y = -0.224;
    kneePivot.add(rolledCuffRim);

    const rolledCuffBottom = new THREE.Mesh(new THREE.TorusGeometry(0.076, 0.011, 8, 20), suitDarkMat);
    rolledCuffBottom.rotation.x = Math.PI / 2;
    rolledCuffBottom.position.y = -0.292;
    kneePivot.add(rolledCuffBottom);

    // Subtle dark sock / ankle emerging into the leather Oxford shoe collar
    const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.046, 0.085, 14), sockMat);
    sock.position.y = -0.325;
    kneePivot.add(sock);

    // Polished Glossy Chestnut-Brown Leather Oxford Shoe (dark outsole, stacked heel, rounded toe box, lacing vamp)
    const shoeGrp = new THREE.Group();
    shoeGrp.position.set(0, -0.41, 0.036);

    // Dark rubber/leather outsole
    const shoeSole = new THREE.Mesh(new THREE.CapsuleGeometry(0.064, 0.132, 8, 12), shoeSoleMat);
    shoeSole.rotation.x = Math.PI / 2;
    shoeSole.scale.set(1.06, 1.0, 0.24);
    shoeSole.position.set(0, -0.048, 0.012);
    shoeSole.castShadow = true;
    shoeGrp.add(shoeSole);

    // Stacked dark leather heel block
    const heelBlock = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.03, 0.078), shoeSoleMat);
    heelBlock.position.set(0, -0.038, -0.064);
    heelBlock.castShadow = true;
    shoeGrp.add(heelBlock);

    // Glossy sculpted Oxford leather upper
    const shoeUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.122, 12, 16), shoeMainMat);
    shoeUpper.rotation.x = Math.PI / 2;
    shoeUpper.scale.set(1.04, 1.0, 0.8);
    shoeUpper.position.set(0, -0.008, 0.008);
    shoeUpper.castShadow = true;
    shoeGrp.add(shoeUpper);

    // Rounded polished Oxford toe box
    const toeBox = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), shoeMainMat);
    toeBox.scale.set(1.05, 0.68, 1.15);
    toeBox.position.set(0, -0.016, 0.088);
    toeBox.castShadow = true;
    shoeGrp.add(toeBox);

    // Contoured leather ankle collar & heel counter
    const heelCounter = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.056, 0.064, 14), shoeMainMat);
    heelCounter.position.set(0, 0.034, -0.038);
    shoeGrp.add(heelCounter);

    // Dark instep vamp seam + 3 smooth rounded criss-cross dark brown shoelaces
    for (let li = 0; li < 3; li++) {
      const lace = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0042, 0.056, 8), shoeLaceMat);
      lace.rotation.z = Math.PI / 2;
      lace.position.set(0, 0.036 - li * 0.011, 0.008 + li * 0.022);
      shoeGrp.add(lace);
    }
    const laceBow = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.004, 6, 10), shoeLaceMat);
    laceBow.rotation.x = Math.PI / 3;
    laceBow.position.set(0, 0.044, -0.002);
    shoeGrp.add(laceBow);

    kneePivot.add(shoeGrp);
    bodyGroup.add(leg);
    return { leg, kneePivot, thighMesh, shinMesh, rolledCuffCyl, shoeGrp, heelBlock, shoeUpper };
  }

  const leftBuilt = buildLeg(false);
  const rightBuilt = buildLeg(true);

  root.userData.faceRefs = {
    skinMat,
    headSkinMat,
    noseBlushMat,
    innerEarMat,
    hairMat,
    irisMat,
    browMat,
    lipMat,
    lipLineMat,
    suitMat,
    suitDarkMat,
    hatBandMat,
    hatLiningMat,
    shirtMat,
    tieMat,
    shoeMainMat,
  };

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
    outfitParts,
    officeParts,
    casualParts,
    sleepwearParts: [
      leftBuilt.thighMesh,
      rightBuilt.thighMesh,
      leftBuilt.shinMesh,
      rightBuilt.shinMesh,
      hips,
      leftBuilt.rolledCuffCyl,
      rightBuilt.rolledCuffCyl,
    ],
    propGroup,
    tiffinProp,
    briefcaseProp,
    cashProp,
    eyelids,
    shoeGroups: [leftBuilt.shoeGrp, rightBuilt.shoeGrp],
    shoeMainMats: [shoeMainMat],
    shoeTrimMats: [shoeSoleMat, shoeLaceMat],
    shoeHeelMeshes: [leftBuilt.heelBlock, rightBuilt.heelBlock],
    sunglassesGroup,
    shadesFrameMat,
    shadesLensMat,
  };
}

export function setUmeshOutfit(rig: CharacterRig, mode: 'office' | 'sleepwear') {
  const isOffice = mode === 'office';
  const presetGender = rig.root.userData.presetGender as 'girl' | 'boy' | undefined;
  const presetOutfitHex = rig.root.userData.presetOutfitHex as number | undefined;
  const presetAccentHex = rig.root.userData.presetAccentHex as number | undefined;
  const presetTieHex = rig.root.userData.presetTieHex as number | undefined;
  const presetShoeHex = rig.root.userData.presetShoeHex as number | undefined;

  if (presetGender === 'girl') {
    const dressColor = isOffice
      ? (presetOutfitHex ?? 0xbe185d)
      : (presetAccentHex ?? 0xf9a8d4);
    rig.outfitParts.forEach((m) => {
      const mat = m.material as THREE.MeshStandardMaterial;
      mat.color.setHex(dressColor);
      mat.roughness = isOffice ? 0.56 : 0.78;
    });
    return;
  }

  // Keep boys in their full vintage gentleman outfit (bowler hat, waistcoat, pinstriped shirt, bowtie, rolled trousers & Oxford shoes)
  const suitColor = presetOutfitHex ?? 0x556c34;
  const suitDarkColor = presetAccentHex ?? 0x3f5226;
  const tieColor = presetTieHex ?? 0xb0271b;
  const shoeColor = presetShoeHex ?? 0x5b2713;

  const faceRefs = rig.root.userData.faceRefs as
    | {
        suitMat?: THREE.MeshStandardMaterial;
        suitDarkMat?: THREE.MeshStandardMaterial;
        hatBandMat?: THREE.MeshStandardMaterial;
        hatLiningMat?: THREE.MeshStandardMaterial;
        tieMat?: THREE.MeshStandardMaterial;
        shoeMainMat?: THREE.MeshStandardMaterial;
      }
    | undefined;

  if (faceRefs?.suitMat) {
    faceRefs.suitMat.color.setHex(suitColor);
    faceRefs.suitMat.roughness = isOffice ? 0.74 : 0.8;
  }
  if (faceRefs?.suitDarkMat) {
    faceRefs.suitDarkMat.color.setHex(suitDarkColor);
  }
  if (faceRefs?.hatBandMat) {
    faceRefs.hatBandMat.color.setHex(suitDarkColor).multiplyScalar(0.75);
  }
  if (faceRefs?.hatLiningMat) {
    faceRefs.hatLiningMat.color.setHex(suitDarkColor).multiplyScalar(0.45);
  }
  if (faceRefs?.tieMat) {
    faceRefs.tieMat.color.setHex(tieColor);
    faceRefs.tieMat.roughness = isOffice ? 0.3 : 0.38;
  }
  if (faceRefs?.shoeMainMat) {
    faceRefs.shoeMainMat.color.setHex(shoeColor);
  }

  rig.officeParts?.forEach((obj) => {
    obj.visible = isOffice;
  });
  rig.casualParts?.forEach((obj) => {
    obj.visible = !isOffice;
  });
}

/**
 * Builds either a high-detail Girl or Boy rig styled for the given CharacterPresetDef.
 * Supports placing ANY Girl or Boy into EITHER the active player slot or the office partner slot,
 * with distinct 3D skin tone, hair texture & color, eye iris color, brow/lip colors, and face accessories.
 */
export function createCharacterRigForPreset(
  preset: CharacterPresetDef,
  isOfficePartner: boolean
): CharacterRig {
  const rig = preset.gender === 'boy' ? createUmeshRig() : createPurnimaRig();

  // Save metadata so outfit/role helpers preserve preset styling
  rig.root.userData.characterPresetId = preset.id;
  rig.root.userData.presetGender = preset.gender;
  rig.root.userData.presetOutfitHex = preset.outfitHex;
  rig.root.userData.presetHoodieHex = preset.hoodieHex;
  rig.root.userData.presetAccentHex = preset.accentHex;
  rig.root.userData.presetTieHex = preset.tieHex;
  rig.root.userData.presetShoeHex = preset.shoeHex;

  // Apply REAL hair texture, face skin texture, iris color, brows, lips, and gentleman suit/tie/shoe colors
  const faceRefs = rig.root.userData.faceRefs as
    | {
        skinMat: THREE.MeshStandardMaterial;
        headSkinMat: THREE.MeshStandardMaterial;
        noseBlushMat: THREE.MeshStandardMaterial;
        innerEarMat: THREE.MeshStandardMaterial;
        hairMat: THREE.MeshStandardMaterial;
        irisMat: THREE.MeshStandardMaterial;
        browMat: THREE.MeshStandardMaterial;
        lipMat: THREE.MeshStandardMaterial;
        lipLineMat: THREE.MeshBasicMaterial;
        suitMat?: THREE.MeshStandardMaterial;
        suitDarkMat?: THREE.MeshStandardMaterial;
        hatBandMat?: THREE.MeshStandardMaterial;
        hatLiningMat?: THREE.MeshStandardMaterial;
        tieMat?: THREE.MeshStandardMaterial;
        shoeMainMat?: THREE.MeshStandardMaterial;
        hoodieMat?: THREE.MeshStandardMaterial;
        sleeveUpperMat?: THREE.MeshStandardMaterial;
      }
    | undefined;

  if (faceRefs) {
    faceRefs.skinMat.color.setHex(preset.skinHex);
    faceRefs.headSkinMat.map = createPurnimaFaceTexture(preset.skinHex, preset.blushHex);
    faceRefs.headSkinMat.color.setHex(0xffffff);
    faceRefs.headSkinMat.needsUpdate = true;

    const blushNum = parseInt(preset.blushHex.replace('#', ''), 16) || 0xf27662;
    faceRefs.noseBlushMat.color.setHex(blushNum).lerp(new THREE.Color(preset.skinHex), 0.45);
    faceRefs.innerEarMat.color.setHex(preset.skinHex).multiplyScalar(0.84);

    faceRefs.hairMat.map = createHairStrandTexture(preset.hairHex, preset.hairHighlightHex);
    faceRefs.hairMat.color.setHex(0xffffff);
    faceRefs.hairMat.needsUpdate = true;

    faceRefs.irisMat.map = createEyeIrisTexture(
      preset.gender === 'boy' ? 'golden' : 'amber',
      preset.eyeColorHex
    );
    faceRefs.irisMat.emissive.setHex(preset.eyeColorHex).multiplyScalar(0.28);
    faceRefs.irisMat.needsUpdate = true;

    faceRefs.browMat.color.setHex(preset.browColorHex);
    faceRefs.lipMat.color.setHex(preset.lipColorHex);
    faceRefs.lipLineMat.color.setHex(preset.lipColorHex).multiplyScalar(0.66);

    if (faceRefs.suitMat) {
      faceRefs.suitMat.color.setHex(preset.outfitHex);
    }
    if (faceRefs.suitDarkMat) {
      faceRefs.suitDarkMat.color.setHex(preset.accentHex);
    }
    if (faceRefs.hatBandMat) {
      faceRefs.hatBandMat.color.setHex(preset.accentHex).multiplyScalar(0.75);
    }
    if (faceRefs.hatLiningMat) {
      faceRefs.hatLiningMat.color.setHex(preset.accentHex).multiplyScalar(0.45);
    }
    if (faceRefs.tieMat && typeof preset.tieHex === 'number') {
      faceRefs.tieMat.color.setHex(preset.tieHex);
    }
    if (faceRefs.shoeMainMat && typeof preset.shoeHex === 'number') {
      faceRefs.shoeMainMat.color.setHex(preset.shoeHex);
    }
    if (faceRefs.hoodieMat) {
      faceRefs.hoodieMat.color.setHex(preset.hoodieHex);
    }
    if (faceRefs.sleeveUpperMat) {
      faceRefs.sleeveUpperMat.color.setHex(preset.hoodieHex);
    }
  }

  // Distinct 3D Face & Hair Attachments so every single Boy/Girl looks completely unique in 3D!
  const hairAccentMat =
    faceRefs?.hairMat ??
    new THREE.MeshStandardMaterial({ color: preset.hairHex, roughness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.22,
    metalness: 0.88,
  });

  if (preset.hasBindi) {
    const bindiColor = preset.hasBindi === 'crimson' ? 0xdc2626 : 0xf43f5e;
    const bindiR = preset.hasBindi === 'crimson' ? 0.017 : 0.011;
    const bindi = new THREE.Mesh(
      new THREE.CircleGeometry(bindiR, 16),
      new THREE.MeshStandardMaterial({
        color: bindiColor,
        emissive: bindiColor,
        emissiveIntensity: 0.28,
        roughness: 0.35,
      })
    );
    bindi.position.set(0, 0.095, 0.258);
    rig.head.add(bindi);
    if (preset.hasBindi === 'crimson') {
      const bindiRing = new THREE.Mesh(new THREE.RingGeometry(0.017, 0.021, 16), goldMat);
      bindiRing.position.set(0, 0.095, 0.2575);
      rig.head.add(bindiRing);
    }
  }

  if (preset.hasHairBow) {
    // Glossy ribbon headband + cute side bow + side ponytail extensions (Aarya)
    const bandMat = new THREE.MeshStandardMaterial({
      color: preset.outfitHex,
      roughness: 0.35,
      metalness: 0.15,
    });
    const bowMat = new THREE.MeshStandardMaterial({
      color: preset.accentHex,
      roughness: 0.3,
      metalness: 0.15,
    });
    const headband = new THREE.Mesh(
      new THREE.TorusGeometry(0.286, 0.02, 10, 28, Math.PI * 1.12),
      bandMat
    );
    headband.position.set(0, 0.06, 0.01);
    headband.rotation.z = -Math.PI * 0.06;
    headband.rotation.x = -0.25;
    rig.head.add(headband);

    const bowGrp = new THREE.Group();
    bowGrp.position.set(0.19, 0.24, 0.11);
    bowGrp.rotation.set(-0.2, 0.35, -0.42);
    const loopL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), bowMat);
    loopL.scale.set(1.35, 0.85, 0.45);
    loopL.position.x = -0.062;
    const loopR = loopL.clone();
    loopR.position.x = 0.062;
    loopR.material = bandMat;
    const knot = new THREE.Mesh(
      new THREE.SphereGeometry(0.028, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
    );
    bowGrp.add(loopL, loopR, knot);
    rig.head.add(bowGrp);

    // Extra side wavy twin-locks
    [-1, 1].forEach((side) => {
      rig.head.add(
        createTaperedHairLock(
          [
            new THREE.Vector3(side * 0.26, 0.04, -0.05),
            new THREE.Vector3(side * 0.33, -0.14, -0.1),
            new THREE.Vector3(side * 0.36, -0.31, -0.12),
          ],
          0.052,
          0.032,
          hairAccentMat
        )
      );
    });
  }

  if (preset.hasRoyalCrown) {
    // Upgraded Royal Bun + White Jasmine Gajra Garland + Ornate 5-Point Golden Tiara + Nose Stud (Sita)
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.155, 20, 18), hairAccentMat);
    bun.position.set(0, 0.295, -0.18);
    bun.castShadow = true;
    rig.head.add(bun);

    // Floral jasmine gajra garland wrapping around the high bun
    const pearlMat = new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      roughness: 0.28,
      metalness: 0.06,
    });
    for (let gi = 0; gi < 14; gi++) {
      const a = (gi / 14) * Math.PI * 2;
      const flower = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), gi % 4 === 0 ? goldMat : pearlMat);
      flower.position.set(Math.cos(a) * 0.155, 0.258 + Math.sin(a) * 0.032, -0.168 + Math.sin(a) * 0.125);
      rig.head.add(flower);
    }

    const bunHalo = new THREE.Mesh(new THREE.TorusGeometry(0.152, 0.015, 10, 26), goldMat);
    bunHalo.position.set(0, 0.255, -0.165);
    bunHalo.rotation.x = Math.PI * 0.38;
    rig.head.add(bunHalo);

    // Ornate curved 5-point royal golden tiara arching above Sita's forehead
    const tiaraGrp = new THREE.Group();
    tiaraGrp.position.set(0, 0.175, 0.145);
    tiaraGrp.rotation.x = -0.32;
    rig.head.add(tiaraGrp);

    const tiaraBase = new THREE.Mesh(
      new THREE.TorusGeometry(0.17, 0.013, 10, 28, Math.PI * 0.9),
      goldMat
    );
    tiaraBase.rotation.x = Math.PI / 2;
    tiaraBase.rotation.z = -Math.PI * 0.95;
    tiaraBase.position.y = -0.02;
    tiaraGrp.add(tiaraBase);

    const spikeAngles = [-0.62, -0.32, 0, 0.32, 0.62];
    const spikeHeights = [0.044, 0.068, 0.095, 0.068, 0.044];
    const rubyMat = new THREE.MeshStandardMaterial({
      color: 0xe11d48,
      emissive: 0x9f1239,
      emissiveIntensity: 0.42,
      roughness: 0.14,
      metalness: 0.2,
    });
    spikeAngles.forEach((ang, idx) => {
      const h = spikeHeights[idx];
      const sx = Math.sin(ang) * 0.165;
      const sz = Math.cos(ang) * 0.088 - 0.02;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.016, h, 8), goldMat);
      spire.position.set(sx, h * 0.5 - 0.02, sz + 0.065);
      tiaraGrp.add(spire);

      const tipGem = new THREE.Mesh(
        new THREE.OctahedronGeometry(idx === 2 ? 0.018 : 0.011, 0),
        idx % 2 === 0 ? rubyMat : pearlMat
      );
      tipGem.position.set(sx, h - 0.012, sz + 0.067);
      tiaraGrp.add(tipGem);
    });

    // Subtle delicate golden nath (nose stud) on left nostril side
    const noseStud = new THREE.Mesh(new THREE.SphereGeometry(0.0068, 8, 8), goldMat);
    noseStud.position.set(-0.024, -0.036, 0.278);
    rig.head.add(noseStud);
  }

  if (preset.hasJhumka) {
    // Upgraded Double-Tier Traditional Gold Jhumka Earrings with Pearl Fringe (Sita)
    const pearlDropMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.24 });
    [-0.296, 0.296].forEach((ex) => {
      const earDrop = new THREE.Group();
      earDrop.position.set(ex, -0.068, -0.004);
      const stud = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 10), goldMat);
      const upperBell = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.032, 12), goldMat);
      upperBell.position.y = -0.024;
      const lowerBell = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.044, 14), goldMat);
      lowerBell.position.y = -0.06;
      const fringeRing = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.0055, 6, 14), pearlDropMat);
      fringeRing.rotation.x = Math.PI / 2;
      fringeRing.position.y = -0.08;
      earDrop.add(stud, upperBell, lowerBell, fringeRing);
      rig.head.add(earDrop);
    });
  }

  if (preset.hasHatFeather) {
    // Dashing Curved Gold & Sky-Teal Feather Plume tucked into hatband + Gold Silk Pocket Square (Aarav)
    const hatGroup = rig.head.getObjectByName('boyHatGroup');
    if (hatGroup) {
      const featherGoldMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xb45309,
        emissiveIntensity: 0.2,
        roughness: 0.36,
        metalness: 0.25,
        side: THREE.DoubleSide,
      });
      const featherTealMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0369a1,
        emissiveIntensity: 0.2,
        roughness: 0.38,
        side: THREE.DoubleSide,
      });
      const fCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.322, 0.048, 0.024),
        new THREE.Vector3(-0.355, 0.145, -0.015),
        new THREE.Vector3(-0.34, 0.24, -0.068),
        new THREE.Vector3(-0.305, 0.295, -0.105),
      ]);
      const featherQuill = new THREE.Mesh(new THREE.TubeGeometry(fCurve, 14, 0.0055, 6, false), goldMat);
      hatGroup.add(featherQuill);

      const plumeUpper = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), featherGoldMat);
      plumeUpper.position.set(-0.335, 0.205, -0.048);
      plumeUpper.scale.set(0.28, 1.85, 0.72);
      plumeUpper.rotation.set(-0.48, 0.18, -0.2);
      hatGroup.add(plumeUpper);

      const plumeTip = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), featherTealMat);
      plumeTip.position.set(-0.312, 0.27, -0.088);
      plumeTip.scale.set(0.24, 1.25, 0.58);
      plumeTip.rotation.set(-0.56, 0.22, -0.28);
      hatGroup.add(plumeTip);
    }

    // Gold silk pocket square peeking cleanly from left chest pocket of Aarav's navy waistcoat
    const pocketSquare = new THREE.Mesh(
      new THREE.ConeGeometry(0.024, 0.044, 4),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.35, metalness: 0.2 })
    );
    pocketSquare.position.set(-0.084, 0.175, 0.118);
    pocketSquare.rotation.set(0.22, 0.3, 0.28);
    rig.bodyGroup.add(pocketSquare);
  }

  if (preset.hasCap) {
    // Hide tall crown spikes so nothing pokes through the sporty cap
    rig.head.traverse((obj) => {
      if (obj.userData.isBoyTopSpike) obj.visible = false;
    });
    // Detailed 6-panel sporty baseball cap + stitched seams + curved visor brim + eyelets + back strap (Aarav)
    const capDomeMat = new THREE.MeshStandardMaterial({
      color: preset.outfitHex,
      roughness: 0.56,
      metalness: 0.04,
    });
    const visorMat = new THREE.MeshStandardMaterial({
      color: preset.accentHex,
      roughness: 0.44,
      metalness: 0.08,
    });
    const seamMat = new THREE.MeshStandardMaterial({
      color: 0x064e3b,
      roughness: 0.72,
    });
    const underBillMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.8,
    });

    const capGrp = new THREE.Group();
    rig.head.add(capGrp);

    const capDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.308, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.52),
      capDomeMat
    );
    capDome.position.set(0, 0.095, -0.01);
    capDome.scale.set(1.03, 0.92, 1.07);
    capDome.castShadow = true;
    capGrp.add(capDome);

    // 6 raised stitched crown panel seams meeting at top squatchee button
    for (let pi = 0; pi < 6; pi++) {
      const a = (pi / 6) * Math.PI * 2;
      const seamPts = [
        new THREE.Vector3(0, 0.376, -0.01),
        new THREE.Vector3(Math.sin(a) * 0.21, 0.30, Math.cos(a) * 0.22 - 0.01),
        new THREE.Vector3(Math.sin(a) * 0.315, 0.115, Math.cos(a) * 0.326 - 0.01),
      ];
      const seam = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seamPts), 10, 0.0045, 5, false),
        seamMat
      );
      capGrp.add(seam);
    }

    // Top squatchee button
    const topBtn = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), visorMat);
    topBtn.scale.set(1, 0.58, 1);
    topBtn.position.set(0, 0.378, -0.01);
    capGrp.add(topBtn);

    // Thick sweatband rim wrapping base of crown
    const bandRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.312, 0.012, 8, 32),
      visorMat
    );
    bandRim.position.set(0, 0.105, -0.008);
    bandRim.rotation.x = Math.PI / 2 + 0.03;
    bandRim.scale.set(1.02, 1.06, 1);
    capGrp.add(bandRim);

    // Contoured curved visor brim + darker under-bill + gold sporty piping edge
    const visor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.285, 0.024, 24, 1, false, -Math.PI * 0.44, Math.PI * 0.88),
      visorMat
    );
    visor.position.set(0, 0.125, 0.195);
    visor.rotation.x = 0.24;
    visor.castShadow = true;
    capGrp.add(visor);

    const underBill = new THREE.Mesh(
      new THREE.CylinderGeometry(0.236, 0.278, 0.01, 20, 1, false, -Math.PI * 0.42, Math.PI * 0.84),
      underBillMat
    );
    underBill.position.set(0, 0.114, 0.195);
    underBill.rotation.x = 0.24;
    capGrp.add(underBill);

    const brimTrim = new THREE.Mesh(
      new THREE.TorusGeometry(0.286, 0.006, 6, 22, Math.PI * 0.86),
      goldMat
    );
    brimTrim.position.set(0, 0.12, 0.195);
    brimTrim.rotation.x = Math.PI / 2 + 0.24;
    brimTrim.rotation.z = -Math.PI * 0.93;
    capGrp.add(brimTrim);

    // Breathable side ventilation eyelets
    [-1, 1].forEach((side) => {
      const eyelet = new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.0032, 6, 12), goldMat);
      eyelet.position.set(side * 0.238, 0.275, 0.09);
      eyelet.rotation.y = side * Math.PI * 0.42;
      capGrp.add(eyelet);
    });

    // Front gold crest emblem shield
    const shieldBack = new THREE.Mesh(new THREE.CircleGeometry(0.044, 16), visorMat);
    shieldBack.position.set(0, 0.228, 0.268);
    shieldBack.rotation.x = -0.44;
    capGrp.add(shieldBack);

    const emblem = new THREE.Mesh(new THREE.CircleGeometry(0.032, 14), goldMat);
    emblem.position.set(0, 0.229, 0.273);
    emblem.rotation.x = -0.44;
    capGrp.add(emblem);

    // Back adjustable snapback strap
    const backStrap = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.026, 0.018), visorMat);
    backStrap.position.set(0, 0.112, -0.332);
    capGrp.add(backStrap);
  }

  if (preset.hasGlasses) {
    // Crisp gold-rimmed executive glasses (Rohan)
    const glassGrp = new THREE.Group();
    glassGrp.position.set(0, 0.008, 0.274);
    const lensMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.22,
      roughness: 0.08,
      metalness: 0.35,
    });
    [-0.096, 0.096].forEach((gx) => {
      const frame = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.0085, 8, 24), goldMat);
      frame.position.set(gx, 0, 0);
      frame.scale.set(1.12, 0.92, 1);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.066, 20), lensMat);
      lens.position.set(gx, 0, -0.002);
      lens.scale.set(1.1, 0.9, 1);
      glassGrp.add(frame, lens);
    });
    const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.048, 8), goldMat);
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, 0.01, 0.004);
    glassGrp.add(bridge);
    [-1, 1].forEach((side) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.01, 0.24), goldMat);
      arm.position.set(side * 0.17, 0.008, -0.11);
      arm.rotation.y = side * -0.16;
      glassGrp.add(arm);
    });
    rig.head.add(glassGrp);
  }

  if (preset.hasMustache) {
    // Sculpted neat mustache (Aarav / Rohan)
    const stacheMat = new THREE.MeshStandardMaterial({
      color: preset.hairHex,
      roughness: 0.72,
    });
    const stacheCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.065, -0.072, 0.248),
      new THREE.Vector3(-0.025, -0.06, 0.265),
      new THREE.Vector3(0.0, -0.065, 0.268),
      new THREE.Vector3(0.025, -0.06, 0.265),
      new THREE.Vector3(0.065, -0.072, 0.248),
    ]);
    const stache = new THREE.Mesh(new THREE.TubeGeometry(stacheCurve, 14, 0.012, 8, false), stacheMat);
    rig.head.add(stache);
  }

  if (preset.hasGoatee) {
    // Sculpted neat chin goatee beard (Rohan)
    const beardMat = new THREE.MeshStandardMaterial({
      color: preset.hairHex,
      roughness: 0.78,
    });
    const goatee = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), beardMat);
    goatee.position.set(0, -0.155, 0.214);
    goatee.scale.set(1.22, 0.68, 0.62);
    rig.head.add(goatee);
  }

  // Apply outfit color (for Boy rigs, preserve darker shade on lapels & cuffs so tailoring contrast stays crisp!)
  if (preset.gender === 'girl') {
    rig.outfitParts.forEach((m) => {
      const mat = m.material as THREE.MeshStandardMaterial;
      mat.color.setHex(preset.outfitHex);
    });
  }

  // If a Girl rig is assigned as the Office Partner, attach lightweight office props (briefcase, tiffin, cash)
  if (isOfficePartner && preset.gender === 'girl') {
    const brief = new THREE.Group();
    const caseMat = new THREE.MeshStandardMaterial({ color: 0x5c3419, roughness: 0.48, metalness: 0.14 });
    const bagBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.08), caseMat);
    bagBody.position.set(0, -0.34, 0.04);
    bagBody.castShadow = true;
    brief.add(bagBody);
    const goldClasp = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.03, 0.09),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.85 })
    );
    goldClasp.position.set(0, -0.26, 0.04);
    brief.add(goldClasp);
    brief.visible = false;
    rig.rightArm.add(brief);
    rig.briefcaseProp = brief;

    const cash = new THREE.Group();
    const cashMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.03, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 })
    );
    cashMesh.position.set(0, -0.32, 0.1);
    cash.add(cashMesh);
    cash.visible = false;
    rig.rightArm.add(cash);
    rig.cashProp = cash;

    const tiffin = new THREE.Group();
    const tiffinBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.085, 0.18, 12),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.8 })
    );
    tiffinBody.position.set(0, -0.33, 0.06);
    tiffin.add(tiffinBody);
    tiffin.visible = false;
    rig.leftArm.add(tiffin);
    rig.tiffinProp = tiffin;
  }

  return rig;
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

    const glove = createSculptedHand(gloveMat, s > 0, {
      scale: 1.05,
      pose: 'grip',
      gloved: true,
    });
    glove.position.set(
      s * 0.24,
      opts.riding === 'motorbike' ? 0.28 : 0.31,
      opts.riding === 'motorbike' ? 0.44 : 0.42
    );
    glove.rotation.x = -Math.PI * 0.35;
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

