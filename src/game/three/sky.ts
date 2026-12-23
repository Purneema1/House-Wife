import * as THREE from 'three';
import { WeatherType } from '../types';

export interface SkyAtmosphereRig {
  group: THREE.Group;
  skyColorOut: THREE.Color;
  fogColorOut: THREE.Color;
  sunLightColorOut: THREE.Color;
  hemiSkyOut: THREE.Color;
  hemiGroundOut: THREE.Color;
  rimLightColorOut: THREE.Color;
  ambientColorOut: THREE.Color;
  exposureTarget: number;
  rimIntensityTarget: number;
  update: (
    minutes: number,
    weather: WeatherType,
    elapsed: number,
    delta: number,
    sunLight: THREE.DirectionalLight,
    hemiLight: THREE.HemisphereLight,
    lightningFlash?: number
  ) => void;
  dispose: () => void;
}

interface CloudInstance {
  group: THREE.Group;
  x: number;
  baseY: number;
  z: number;
  speed: number;
  phase: number;
}

function createRadialGlowTexture(
  innerHex: string,
  midHex: string,
  outerHex: string,
  withSoftRays = false
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, size * 0.49);
    grad.addColorStop(0, innerHex);
    grad.addColorStop(0.28, midHex);
    grad.addColorStop(0.65, outerHex);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    if (withSoftRays) {
      ctx.save();
      ctx.translate(cx, cy);
      for (let i = 0; i < 12; i++) {
        ctx.rotate((Math.PI * 2) / 12);
        const rayGrad = ctx.createLinearGradient(0, 0, size * 0.48, 0);
        rayGrad.addColorStop(0, 'rgba(255,248,210,0.34)');
        rayGrad.addColorStop(1, 'rgba(255,248,210,0)');
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(6, -6);
        ctx.lineTo(size * 0.48, -16);
        ctx.lineTo(size * 0.48, 16);
        ctx.lineTo(6, 6);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createMoonSurfaceTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const baseGrad = ctx.createRadialGradient(104, 96, 16, 128, 128, 134);
    baseGrad.addColorStop(0, '#f8fafc');
    baseGrad.addColorStop(0.6, '#e2e8f0');
    baseGrad.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, size, size);

    // Subtle lunar maria (seas)
    const maria: [number, number, number, number, string][] = [
      [88, 92, 34, 26, 'rgba(148, 163, 184, 0.42)'],
      [154, 86, 28, 36, 'rgba(148, 163, 184, 0.36)'],
      [126, 146, 40, 24, 'rgba(100, 116, 139, 0.28)'],
      [74, 152, 24, 18, 'rgba(148, 163, 184, 0.34)'],
      [176, 152, 26, 22, 'rgba(148, 163, 184, 0.3)'],
    ];
    for (const [mx, my, rx, ry, col] of maria) {
      ctx.save();
      ctx.translate(mx, my);
      ctx.scale(1, ry / rx);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Soft impact craters with bright sunlit rim and shaded basin
    const craters: [number, number, number][] = [
      [62, 68, 11],
      [142, 62, 14],
      [188, 108, 10],
      [96, 126, 15],
      [158, 140, 12],
      [118, 186, 16],
      [68, 180, 9],
      [198, 172, 11],
      [128, 96, 8],
      [168, 184, 8],
    ];
    for (const [cx, cy, r] of craters) {
      ctx.fillStyle = 'rgba(100, 116, 139, 0.34)';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx - 1, cy - 1, r * 0.92, Math.PI * 0.85, Math.PI * 1.85);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createSkyAtmosphere(isSoftwareGl: boolean): SkyAtmosphereRig {
  const group = new THREE.Group();

  // 1. Atmospheric Gradient Sky Dome (Rayleigh + Horizon Haze + Soft Mie Solar Scattering + Anti-Banding)
  const skyUniforms = {
    uTopColor: { value: new THREE.Color(0x1f5bb8) },
    uMidColor: { value: new THREE.Color(0x5faef2) },
    uHorizonColor: { value: new THREE.Color(0xd6ecfb) },
    uHazeBandColor: { value: new THREE.Color(0xf6efe6) },
    uSunDir: { value: new THREE.Vector3(0.4, 0.7, -0.4).normalize() },
    uSunGlowColor: { value: new THREE.Color(0xffe9b5) },
    uSunGlowStrength: { value: 0.42 },
    uHazeStrength: { value: 0.22 },
  };

  const skyDomeMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uHazeBandColor;
      uniform vec3 uSunDir;
      uniform vec3 uSunGlowColor;
      uniform float uSunGlowStrength;
      uniform float uHazeStrength;
      varying vec3 vWorldDir;
      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, 0.0, 1.0);
        // Smooth Rayleigh-style vertical gradient
        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.26, h));
        col = mix(col, uTopColor, smoothstep(0.18, 0.88, h));
        // Soft atmospheric horizon haze band for depth & cinematic separation
        float horizonBand = exp(-h * 7.5) * uHazeStrength;
        col = mix(col, uHazeBandColor, clamp(horizonBand, 0.0, 0.65));
        // Soft Mie solar halo & horizon wrap glow
        float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
        float wideGlow = pow(sunAmt, 4.0) * 0.28 * (0.35 + 0.65 * (1.0 - h));
        float halo = pow(sunAmt, 10.0) * 0.32 + pow(sunAmt, 48.0) * 0.55;
        col += uSunGlowColor * (wideGlow + halo) * uSunGlowStrength;
        // Subtle 1-LSB gradient dither prevents color banding in sunset skies
        float dither = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.004;
        col += vec3(dither);
        gl_FragColor = vec4(max(col, 0.0), 1.0);
      }
    `,
  });

  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(520, 32, 20), skyDomeMat);
  skyDome.position.set(45, 0, 0);
  skyDome.renderOrder = -10;
  group.add(skyDome);

  // 2. Twinkling Starfield on Upper Sky Hemisphere
  const starCount = isSoftwareGl ? 140 : 280;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(0.14 + Math.random() * 0.86);
    const r = 470;
    starPos[i * 3] = 45 + r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xf8fafc,
    size: 0.85,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  group.add(stars);

  // 3. Natural Multi-Layered Glowing Sun
  const sunGroup = new THREE.Group();
  const sunCoreMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb, fog: false });
  const sunCore = new THREE.Mesh(new THREE.SphereGeometry(3.8, 22, 18), sunCoreMat);
  sunGroup.add(sunCore);

  const sunGlowTex = createRadialGlowTexture(
    'rgba(255,252,230,0.95)',
    'rgba(253,224,71,0.52)',
    'rgba(251,146,60,0.16)',
    true
  );
  const sunGlowMat = new THREE.SpriteMaterial({
    map: sunGlowTex,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const sunGlowSprite = new THREE.Sprite(sunGlowMat);
  sunGlowSprite.scale.set(28, 28, 1);
  sunGroup.add(sunGlowSprite);
  group.add(sunGroup);

  // 4. Natural Crater-Textured Moon with Silvery Halo
  const moonGroup = new THREE.Group();
  const moonTex = createMoonSurfaceTexture();
  const moonMat = new THREE.MeshStandardMaterial({
    map: moonTex,
    emissiveMap: moonTex,
    emissive: 0xe2e8f0,
    emissiveIntensity: 0.78,
    roughness: 0.88,
    fog: false,
  });
  const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(3.0, 24, 18), moonMat);
  moonGroup.add(moonMesh);

  const moonGlowTex = createRadialGlowTexture(
    'rgba(226,232,240,0.58)',
    'rgba(186,230,253,0.22)',
    'rgba(148,163,184,0.06)',
    false
  );
  const moonGlowMat = new THREE.SpriteMaterial({
    map: moonGlowTex,
    transparent: true,
    opacity: 0.75,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const moonGlowSprite = new THREE.Sprite(moonGlowMat);
  moonGlowSprite.scale.set(17, 17, 1);
  moonGroup.add(moonGlowSprite);
  group.add(moonGroup);

  // 5. Natural Drifting 3D Fluffy Cumulus Clouds
  const cloudGroup = new THREE.Group();
  const cloudTopMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 0.32,
    roughness: 0.95,
    transparent: true,
    opacity: 0.9,
    fog: false,
  });
  const cloudBaseMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    emissive: 0xcbd5e1,
    emissiveIntensity: 0.24,
    roughness: 0.96,
    transparent: true,
    opacity: 0.88,
    fog: false,
  });

  const clouds: CloudInstance[] = [];
  const puffGeo = new THREE.SphereGeometry(1, 12, 10);
  const cloudSpecs: [number, number, number, number, number][] = [
    [-54, 26, -42, 1.35, 0.55],
    [-34, 29, -52, 1.65, 0.42],
    [-12, 25, -45, 1.45, 0.62],
    [12, 31, -56, 1.8, 0.48],
    [34, 26, -44, 1.5, 0.58],
    [76, 28, -48, 1.5, 0.45],
    [124, 30, -34, 1.7, 0.52],
    [168, 32, 18, 1.6, 0.46],
    [-46, 24, -22, 1.15, 0.68],
    [-20, 28, -28, 1.25, 0.52],
    [18, 25, -24, 1.2, 0.64],
    [48, 27, -26, 1.3, 0.5],
    [-28, 30, 12, 1.15, 0.44],
    [28, 29, 14, 1.2, 0.54],
  ];

  cloudSpecs.forEach(([cx, cy, cz, scale, speed], idx) => {
    const cg = new THREE.Group();
    const puffs: [number, number, number, number, number, number, boolean][] = [
      [0, 0.2, 0, 3.2, 1.5, 2.2, true],
      [-2.2, -0.05, 0.25, 2.3, 1.25, 1.8, true],
      [2.3, -0.02, -0.2, 2.4, 1.3, 1.9, true],
      [-0.9, 0.85, 0.1, 2.0, 1.45, 1.6, true],
      [1.1, 0.72, -0.1, 1.8, 1.3, 1.5, true],
      [0, -0.52, 0, 3.6, 0.82, 2.1, false],
    ];
    puffs.forEach(([px, py, pz, sx, sy, sz, isTop]) => {
      const m = new THREE.Mesh(puffGeo, isTop ? cloudTopMat : cloudBaseMat);
      m.position.set(px, py, pz);
      m.scale.set(sx, sy, sz);
      cg.add(m);
    });
    cg.scale.setScalar(scale);
    cg.position.set(cx, cy, cz);
    cloudGroup.add(cg);
    clouds.push({
      group: cg,
      x: cx,
      baseY: cy,
      z: cz,
      speed,
      phase: idx * 0.9,
    });
  });
  group.add(cloudGroup);

  const skyColorOut = new THREE.Color(0x7abef0);
  const fogColorOut = new THREE.Color(0xcde5f6);
  const sunLightColorOut = new THREE.Color(0xfff0d2);
  const hemiSkyOut = new THREE.Color(0xa6d8ff);
  const hemiGroundOut = new THREE.Color(0x525654);
  const rimLightColorOut = new THREE.Color(0xa5d2ff);
  const ambientColorOut = new THREE.Color(0xebf2fa);

  const _topTarget = new THREE.Color();
  const _midTarget = new THREE.Color();
  const _horTarget = new THREE.Color();
  const _hazeTarget = new THREE.Color();
  const _sunGlowTarget = new THREE.Color();
  const _cloudTopTarget = new THREE.Color();
  const _cloudBaseTarget = new THREE.Color();
  const _lerpTmpA = new THREE.Color();
  const _lerpTmpB = new THREE.Color();
  const _lerpTmpC = new THREE.Color();

  const _lightningTint = new THREE.Color(0xd2defc);
  let exposureTarget = 1.06;
  let rimIntensityTarget = 0.44;

  const update = (
    minutes: number,
    weather: WeatherType,
    elapsed: number,
    delta: number,
    sunLight: THREE.DirectionalLight,
    hemiLight: THREE.HemisphereLight,
    lightningFlash = 0
  ) => {
    const isRain = weather === 'rainy';
    const isSnow = weather === 'snowy';
    const flashAmt = isRain ? Math.max(0, Math.min(1, lightningFlash)) : 0;
    const hour = ((minutes / 60) % 24 + 24) % 24;

    // Solar arc: rises at 5:30 (+X), zenith at 12:30 (+Y), sets at 19:30 (-X)
    const sunProg = (hour - 5.5) / 14.0; // 0 at sunrise, 0.5 at noon, 1 at sunset
    const sunTheta = sunProg * Math.PI;
    const sunDist = 148;
    const sunX = Math.cos(sunTheta) * sunDist;
    const sunY = Math.sin(sunTheta) * 96;
    const sunZ = -112;
    sunGroup.position.set(sunX, sunY, sunZ);
    const sunAbove = sunY > -6 && !isRain && !isSnow;
    sunGroup.visible = sunAbove;

    // Lunar arc: opposite side of sky, rises around evening & peaks around midnight
    const moonProg = ((hour + 12) % 24 - 5.5) / 14.0;
    const moonTheta = moonProg * Math.PI;
    const moonX = Math.cos(moonTheta) * 144;
    const moonY = Math.sin(moonTheta) * 92;
    const moonZ = -116;
    moonGroup.position.set(moonX, moonY, moonZ);
    moonGroup.lookAt(0, 2, 8);
    moonGroup.visible = moonY > -4 && !isRain && !isSnow;

    skyUniforms.uSunDir.value.set(sunX, Math.max(sunY, -4), sunZ).normalize();

    let sunIntensity = 1.48;
    let hemiIntensity = 0.78;
    let starOpacity = 0;
    let sunGlowStrength = 0.4;
    let hazeStrength = 0.24;

    if (isSnow) {
      // Crisp bright alpine snowfall: pure snowy horizon haze, icy powder-blue bounce & soft winter light
      _topTarget.setHex(0xc8daf0);
      _midTarget.setHex(0xdfe9f5);
      _horTarget.setHex(0xf4f8ff);
      _hazeTarget.setHex(0xf7faff);
      skyColorOut.setHex(0xeaf2fc);
      fogColorOut.setHex(0xedf4fc);
      sunLightColorOut.setHex(0xf4f8ff);
      hemiSkyOut.setHex(0xf0f6ff);
      hemiGroundOut.setHex(0xd6e4f5);
      rimLightColorOut.setHex(0xe3f1ff);
      ambientColorOut.setHex(0xf2f7ff);
      _sunGlowTarget.setHex(0xffffff);
      _cloudTopTarget.setHex(0xfcffff);
      _cloudBaseTarget.setHex(0xd4e1f0);
      sunIntensity = 1.12;
      hemiIntensity = 1.08;
      rimIntensityTarget = 0.58;
      sunGlowStrength = 0.16;
      hazeStrength = 0.62;
      exposureTarget = 1.12;
    } else if (isRain) {
      // Moody blue-slate overcast grade with crisp silver-blue rim & lightning pops
      _topTarget.setHex(0x2f3e52).lerp(_lightningTint, flashAmt * 0.5);
      _midTarget.setHex(0x46586e).lerp(_lightningTint, flashAmt * 0.42);
      _horTarget.setHex(0x76889e).lerp(_lightningTint, flashAmt * 0.34);
      _hazeTarget.setHex(0x8899ad).lerp(_lightningTint, flashAmt * 0.32);
      skyColorOut.setHex(0x56687f).lerp(_lightningTint, flashAmt * 0.38);
      fogColorOut.setHex(0x7a8ca3).lerp(_lightningTint, flashAmt * 0.34);
      sunLightColorOut.setHex(0xc8d8eb).lerp(_lightningTint, flashAmt * 0.65);
      hemiSkyOut.setHex(0x8ba3bd).lerp(_lightningTint, flashAmt * 0.46);
      hemiGroundOut.setHex(0x3a495c);
      rimLightColorOut.setHex(0xa8c5e3).lerp(_lightningTint, flashAmt * 0.6);
      ambientColorOut.setHex(0xd4e0ed);
      _sunGlowTarget.setHex(0xa1b5cc);
      _cloudTopTarget.setHex(0x7e8fa6).lerp(_lightningTint, flashAmt * 0.7);
      _cloudBaseTarget.setHex(0x415064).lerp(_lightningTint, flashAmt * 0.42);
      sunIntensity = 0.88 + flashAmt * 2.15;
      hemiIntensity = 0.74 + flashAmt * 0.88;
      rimIntensityTarget = 0.46 + flashAmt * 0.75;
      sunGlowStrength = 0.08 + flashAmt * 0.32;
      hazeStrength = 0.48;
      exposureTarget = 1.06 + flashAmt * 0.22;
    } else if (hour >= 20.5 || hour < 5.3) {
      // Dreamy midnight sapphire night with luminous silver-blue moonlight
      _topTarget.setHex(0x071026);
      _midTarget.setHex(0x112142);
      _horTarget.setHex(0x233860);
      _hazeTarget.setHex(0x2e4570);
      skyColorOut.setHex(0x162647);
      fogColorOut.setHex(0x1f3156);
      sunLightColorOut.setHex(0xc2dcff);
      hemiSkyOut.setHex(0x6d89b8);
      hemiGroundOut.setHex(0x2c3754);
      rimLightColorOut.setHex(0x9bc4ff);
      ambientColorOut.setHex(0xc4d4f2);
      _sunGlowTarget.setHex(0x9ac3f8);
      _cloudTopTarget.setHex(0x3a4d70);
      _cloudBaseTarget.setHex(0x1d2b47);
      sunIntensity = 0.92;
      hemiIntensity = 0.8;
      rimIntensityTarget = 0.56;
      starOpacity = 0.82 + Math.sin(elapsed * 2.2) * 0.14;
      sunGlowStrength = 0.07;
      hazeStrength = 0.34;
      exposureTarget = 1.12;
    } else if (hour >= 5.3 && hour < 7.3) {
      // Soft pastel dawn: sky blue zenith, rose-gold mid, creamy apricot horizon
      const t = (hour - 5.3) / 2.0;
      const smooth = t * t * (3 - 2 * t);
      _topTarget.setHex(0x274c8f).lerp(_lerpTmpA.setHex(0x2362c4), smooth);
      _midTarget.setHex(0xc98ea6).lerp(_lerpTmpB.setHex(0x6db4f2), smooth);
      _horTarget.setHex(0xf3c29c).lerp(_lerpTmpC.setHex(0xf7dfb8), smooth);
      _hazeTarget.setHex(0xf8dac1).lerp(_lerpTmpA.setHex(0xeef1e8), smooth);
      skyColorOut.setHex(0x9ab8df).lerp(_lerpTmpA.setHex(0x76b9ed), smooth);
      fogColorOut.setHex(0xeccdb8).lerp(_lerpTmpB.setHex(0xd4e8f6), smooth);
      sunLightColorOut.setHex(0xffc994).lerp(_lerpTmpC.setHex(0xffe9c2), smooth);
      hemiSkyOut.setHex(0xf0d6cf).lerp(_lerpTmpA.setHex(0xaedbff), smooth);
      hemiGroundOut.setHex(0x585b55).lerp(_lerpTmpB.setHex(0x525754), smooth);
      rimLightColorOut.setHex(0xffd0a8).lerp(_lerpTmpC.setHex(0xa6d2ff), smooth);
      ambientColorOut.setHex(0xf5e6dc).lerp(_lerpTmpA.setHex(0xebf2fa), smooth);
      _sunGlowTarget.setHex(0xffd2a6);
      _cloudTopTarget.setHex(0xfff1e3);
      _cloudBaseTarget.setHex(0xdcb4b0).lerp(_lerpTmpB.setHex(0xc8dcf0), smooth);
      sunIntensity = THREE.MathUtils.lerp(1.24, 1.56, smooth);
      hemiIntensity = THREE.MathUtils.lerp(0.76, 0.82, smooth);
      rimIntensityTarget = THREE.MathUtils.lerp(0.5, 0.44, smooth);
      starOpacity = Math.max(0, (1 - smooth) * 0.3);
      sunGlowStrength = THREE.MathUtils.lerp(0.58, 0.42, smooth);
      hazeStrength = THREE.MathUtils.lerp(0.46, 0.28, smooth);
      exposureTarget = THREE.MathUtils.lerp(1.06, 1.07, smooth);
    } else if (hour >= 17.5 && hour < 20.5) {
      // Cinematic golden-hour sunset -> lavender dusk -> indigo twilight (no harsh red!)
      const t = (hour - 17.5) / 3.0;
      const e = Math.min(1, t * 1.65); // golden -> mauve-rose
      const d = Math.max(0, (t - 0.38) / 0.62); // mauve-rose -> twilight indigo
      const ds = d * d * (3 - 2 * d);

      _topTarget
        .setHex(0x284e94)
        .lerp(_lerpTmpA.setHex(0x2a356e), e)
        .lerp(_lerpTmpB.setHex(0x0c1630), ds);
      _midTarget
        .setHex(0x886c9c)
        .lerp(_lerpTmpA.setHex(0x634f82), e)
        .lerp(_lerpTmpB.setHex(0x1f2f58), ds);
      _horTarget
        .setHex(0xf2b98e)
        .lerp(_lerpTmpA.setHex(0xd48b84), e)
        .lerp(_lerpTmpB.setHex(0x3a426e), ds);
      _hazeTarget
        .setHex(0xf7cca3)
        .lerp(_lerpTmpA.setHex(0xe3a896), e)
        .lerp(_lerpTmpB.setHex(0x464e7a), ds);

      skyColorOut
        .setHex(0x8e7ea8)
        .lerp(_lerpTmpA.setHex(0x524c7d), e)
        .lerp(_lerpTmpB.setHex(0x1d2b50), ds);
      fogColorOut
        .setHex(0xe8bca0)
        .lerp(_lerpTmpA.setHex(0xb88b94), e)
        .lerp(_lerpTmpB.setHex(0x323b62), ds);
      sunLightColorOut
        .setHex(0xffcb96)
        .lerp(_lerpTmpA.setHex(0xf5a68e), e)
        .lerp(_lerpTmpB.setHex(0x9fb8f5), ds);
      hemiSkyOut
        .setHex(0xdcb8c9)
        .lerp(_lerpTmpA.setHex(0x958ab8), e)
        .lerp(_lerpTmpB.setHex(0x697ea8), ds);
      hemiGroundOut
        .setHex(0x545452)
        .lerp(_lerpTmpA.setHex(0x3e4454), ds);
      rimLightColorOut
        .setHex(0xffcfa6)
        .lerp(_lerpTmpA.setHex(0xa89ce0), e)
        .lerp(_lerpTmpB.setHex(0x9ec0fa), ds);
      ambientColorOut
        .setHex(0xebd8e0)
        .lerp(_lerpTmpA.setHex(0xc8cde8), ds);

      _sunGlowTarget
        .setHex(0xffd09a)
        .lerp(_lerpTmpA.setHex(0xf5a88e), e)
        .lerp(_lerpTmpB.setHex(0x93b5f0), ds);
      _cloudTopTarget
        .setHex(0xfde6d0)
        .lerp(_lerpTmpA.setHex(0xcfa8b8), e)
        .lerp(_lerpTmpB.setHex(0x4b587d), ds);
      _cloudBaseTarget
        .setHex(0xc98f94)
        .lerp(_lerpTmpA.setHex(0x6f5a80), e)
        .lerp(_lerpTmpB.setHex(0x283354), ds);

      sunIntensity = THREE.MathUtils.lerp(1.36, 0.88, t);
      hemiIntensity = THREE.MathUtils.lerp(0.78, 0.76, t);
      rimIntensityTarget = THREE.MathUtils.lerp(0.54, 0.56, t);
      starOpacity = Math.max(0, (t - 0.52) / 0.48) * 0.78;
      sunGlowStrength = THREE.MathUtils.lerp(0.62, 0.1, t);
      hazeStrength = THREE.MathUtils.lerp(0.46, 0.34, t);
      exposureTarget = THREE.MathUtils.lerp(1.06, 1.11, t);
    } else {
      // Crisp cinematic sunlit daytime: Himalayan azure zenith, warm ivory key, cool sky shadow fill
      _topTarget.setHex(0x1f5bb8);
      _midTarget.setHex(0x52a2f0);
      _horTarget.setHex(0xd0e9fa);
      _hazeTarget.setHex(0xf0f4f7);
      skyColorOut.setHex(0x6bb8f0);
      fogColorOut.setHex(0xcce4f5);
      sunLightColorOut.setHex(0xfff0d2);
      hemiSkyOut.setHex(0x9cd2ff);
      hemiGroundOut.setHex(0x525754);
      rimLightColorOut.setHex(0x9ccaff);
      ambientColorOut.setHex(0xe8f1fa);
      _sunGlowTarget.setHex(0xffeeb5);
      _cloudTopTarget.setHex(0xfbfcfd);
      _cloudBaseTarget.setHex(0xc4d9ee);
      sunIntensity = 1.62;
      hemiIntensity = 0.84;
      rimIntensityTarget = 0.42;
      sunGlowStrength = 0.4;
      hazeStrength = 0.24;
      exposureTarget = 1.07;
    }

    skyUniforms.uTopColor.value.lerp(_topTarget, 0.08);
    skyUniforms.uMidColor.value.lerp(_midTarget, 0.08);
    skyUniforms.uHorizonColor.value.lerp(_horTarget, 0.08);
    skyUniforms.uHazeBandColor.value.lerp(_hazeTarget, 0.08);
    skyUniforms.uSunGlowColor.value.lerp(_sunGlowTarget, 0.08);
    skyUniforms.uSunGlowStrength.value = THREE.MathUtils.lerp(
      skyUniforms.uSunGlowStrength.value,
      sunGlowStrength,
      0.08
    );
    skyUniforms.uHazeStrength.value = THREE.MathUtils.lerp(
      skyUniforms.uHazeStrength.value,
      hazeStrength,
      0.08
    );
    rig.exposureTarget = exposureTarget;
    rig.rimIntensityTarget = rimIntensityTarget;

    starMat.opacity = starOpacity;
    stars.visible = starOpacity > 0.02;

    cloudTopMat.color.lerp(_cloudTopTarget, 0.08);
    cloudTopMat.emissive.lerp(_cloudTopTarget, 0.08);
    cloudBaseMat.color.lerp(_cloudBaseTarget, 0.08);
    cloudBaseMat.emissive.lerp(_cloudBaseTarget, 0.08);

    // Subtle corona pulse on sun
    const sunScale = 27 + Math.sin(elapsed * 1.4) * 1.6;
    sunGlowSprite.scale.set(sunScale, sunScale, 1);

    // Move clouds smoothly across the sky (faster during storms)
    for (let i = 0; i < clouds.length; i++) {
      const c = clouds[i];
      c.x += c.speed * (isRain ? 2.4 : 1.0) * delta;
      if (c.x > 220) c.x = -95;
      c.group.position.set(c.x, c.baseY + Math.sin(elapsed * 0.35 + c.phase) * 0.38, c.z);
    }

    // Directional sun/moon light tracking
    if (sunAbove && hour >= 5.3 && hour < 20.0) {
      sunLight.position.set(
        THREE.MathUtils.clamp(sunX * 0.34, -22, 22),
        Math.max(10, sunY * 0.42),
        14
      );
    } else {
      sunLight.position.set(
        THREE.MathUtils.clamp(moonX * 0.25, -16, 16),
        Math.max(14, moonY * 0.4),
        -8
      );
    }
    sunLight.intensity = THREE.MathUtils.lerp(sunLight.intensity, sunIntensity, 0.08);
    hemiLight.intensity = THREE.MathUtils.lerp(hemiLight.intensity, hemiIntensity, 0.08);
  };

  const rig: SkyAtmosphereRig = {
    group,
    skyColorOut,
    fogColorOut,
    sunLightColorOut,
    hemiSkyOut,
    hemiGroundOut,
    rimLightColorOut,
    ambientColorOut,
    exposureTarget,
    rimIntensityTarget,
    update,
    dispose: () => {
      skyDomeMat.dispose();
      skyDome.geometry.dispose();
      starGeo.dispose();
      starMat.dispose();
      sunCore.geometry.dispose();
      sunCoreMat.dispose();
      sunGlowTex.dispose();
      sunGlowMat.dispose();
      moonMesh.geometry.dispose();
      moonMat.dispose();
      moonTex.dispose();
      moonGlowTex.dispose();
      moonGlowMat.dispose();
      puffGeo.dispose();
      cloudTopMat.dispose();
      cloudBaseMat.dispose();
    },
  };
  return rig;
}
