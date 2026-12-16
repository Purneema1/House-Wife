import * as THREE from 'three';
import { WeatherType } from '../types';

export interface SkyAtmosphereRig {
  group: THREE.Group;
  skyColorOut: THREE.Color;
  sunLightColorOut: THREE.Color;
  hemiSkyOut: THREE.Color;
  hemiGroundOut: THREE.Color;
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

  // 1. Atmospheric Gradient Sky Dome (Rayleigh + Horizon + Solar Glow Scattering)
  const skyUniforms = {
    uTopColor: { value: new THREE.Color(0x2563eb) },
    uMidColor: { value: new THREE.Color(0x60a5fa) },
    uHorizonColor: { value: new THREE.Color(0xe0f2fe) },
    uSunDir: { value: new THREE.Vector3(0.4, 0.7, -0.4).normalize() },
    uSunGlowColor: { value: new THREE.Color(0xfef08a) },
    uSunGlowStrength: { value: 0.45 },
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
      uniform vec3 uSunDir;
      uniform vec3 uSunGlowColor;
      uniform float uSunGlowStrength;
      varying vec3 vWorldDir;
      void main() {
        float h = clamp(vWorldDir.y, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
        col = mix(col, uTopColor, smoothstep(0.22, 0.85, h));
        float sunAmt = max(dot(normalize(vWorldDir), normalize(uSunDir)), 0.0);
        float halo = pow(sunAmt, 7.0) * 0.45 + pow(sunAmt, 42.0) * 0.65;
        col += uSunGlowColor * halo * uSunGlowStrength;
        gl_FragColor = vec4(col, 1.0);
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

  const skyColorOut = new THREE.Color(0x7dd3fc);
  const sunLightColorOut = new THREE.Color(0xfff4d6);
  const hemiSkyOut = new THREE.Color(0xbbe8ff);
  const hemiGroundOut = new THREE.Color(0x5c7c48);

  const _topTarget = new THREE.Color();
  const _midTarget = new THREE.Color();
  const _horTarget = new THREE.Color();
  const _sunGlowTarget = new THREE.Color();
  const _cloudTopTarget = new THREE.Color();
  const _cloudBaseTarget = new THREE.Color();

  const _lightningTint = new THREE.Color(0xc7d2fe);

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
    const sunAbove = sunY > -6 && !isRain;
    sunGroup.visible = sunAbove;

    // Lunar arc: opposite side of sky, rises around evening & peaks around midnight
    const moonProg = ((hour + 12) % 24 - 5.5) / 14.0;
    const moonTheta = moonProg * Math.PI;
    const moonX = Math.cos(moonTheta) * 144;
    const moonY = Math.sin(moonTheta) * 92;
    const moonZ = -116;
    moonGroup.position.set(moonX, moonY, moonZ);
    moonGroup.lookAt(0, 2, 8);
    moonGroup.visible = moonY > -4 && !isRain;

    skyUniforms.uSunDir.value.set(sunX, Math.max(sunY, -4), sunZ).normalize();

    let sunIntensity = 1.45;
    let hemiIntensity = 0.74;
    let starOpacity = 0;
    let sunGlowStrength = 0.42;

    if (isRain) {
      _topTarget.setHex(0x3b4859).lerp(_lightningTint, flashAmt * 0.52);
      _midTarget.setHex(0x526275).lerp(_lightningTint, flashAmt * 0.45);
      _horTarget.setHex(0x7c8ca1).lerp(_lightningTint, flashAmt * 0.35);
      skyColorOut.setHex(0x5b6b80).lerp(_lightningTint, flashAmt * 0.42);
      sunLightColorOut.setHex(0xcbd5e1).lerp(_lightningTint, flashAmt * 0.65);
      hemiSkyOut.setHex(0x8a9bb0).lerp(_lightningTint, flashAmt * 0.5);
      hemiGroundOut.setHex(0x3f4c5e);
      _sunGlowTarget.setHex(0x94a3b8);
      _cloudTopTarget.setHex(0x7c8ca3).lerp(_lightningTint, flashAmt * 0.75);
      _cloudBaseTarget.setHex(0x475569).lerp(_lightningTint, flashAmt * 0.45);
      sunIntensity = 0.82 + flashAmt * 2.25;
      hemiIntensity = 0.68 + flashAmt * 0.95;
      sunGlowStrength = 0.08 + flashAmt * 0.35;
    } else if (hour >= 20.5 || hour < 5.3) {
      // Clear starry night
      _topTarget.setHex(0x060d1f);
      _midTarget.setHex(0x0f172a);
      _horTarget.setHex(0x1e293b);
      skyColorOut.setHex(0x0f172a);
      sunLightColorOut.setHex(0xbfdbfe);
      hemiSkyOut.setHex(0x64748b);
      hemiGroundOut.setHex(0x334155);
      _sunGlowTarget.setHex(0x93c5fd);
      _cloudTopTarget.setHex(0x334155);
      _cloudBaseTarget.setHex(0x1e293b);
      sunIntensity = 0.78;
      hemiIntensity = 0.76;
      starOpacity = 0.78 + Math.sin(elapsed * 2.2) * 0.14;
      sunGlowStrength = 0.06;
    } else if (hour >= 5.3 && hour < 7.3) {
      // Golden sunrise
      const t = (hour - 5.3) / 2.0;
      _topTarget.setHex(0x2563eb).lerp(_cloudTopTarget.setHex(0x3b82f6), t);
      _midTarget.setHex(0xfb923c).lerp(_cloudTopTarget.setHex(0x7dd3fc), t);
      _horTarget.setHex(0xfdba74).lerp(_cloudTopTarget.setHex(0xfef08a), t * 0.5);
      skyColorOut.setHex(0xfdba74);
      sunLightColorOut.setHex(0xfb923c);
      hemiSkyOut.setHex(0xfde68a);
      hemiGroundOut.setHex(0x5c7c48);
      _sunGlowTarget.setHex(0xfdba74);
      _cloudTopTarget.setHex(0xffedd5);
      _cloudBaseTarget.setHex(0xfdba74);
      sunIntensity = 1.3;
      hemiIntensity = 0.76;
      starOpacity = Math.max(0, (1 - t) * 0.35);
      sunGlowStrength = 0.72;
    } else if (hour >= 17.5 && hour < 20.5) {
      // Warm coral-amber sunset into twilight
      const t = (hour - 17.5) / 3.0;
      _topTarget.setHex(0x1e3a8a).lerp(_cloudTopTarget.setHex(0x0f172a), t);
      _midTarget.setHex(0xf97316).lerp(_cloudTopTarget.setHex(0x312e81), t);
      _horTarget.setHex(0xfb7185).lerp(_cloudTopTarget.setHex(0x7c2d12), t * 0.7);
      skyColorOut.setHex(t > 0.68 ? 0x312e81 : 0xf97316);
      sunLightColorOut.setHex(t > 0.7 ? 0xa5b4fc : 0xfb7185);
      hemiSkyOut.setHex(0xfda4af);
      hemiGroundOut.setHex(0x4d5e3c);
      _sunGlowTarget.setHex(0xfb923c);
      _cloudTopTarget.setHex(t > 0.65 ? 0x64748b : 0xfed7aa);
      _cloudBaseTarget.setHex(t > 0.65 ? 0x334155 : 0xfb7185);
      sunIntensity = THREE.MathUtils.lerp(1.3, 0.78, t);
      hemiIntensity = THREE.MathUtils.lerp(0.76, 0.72, t);
      starOpacity = Math.max(0, (t - 0.55) / 0.45) * 0.72;
      sunGlowStrength = THREE.MathUtils.lerp(0.82, 0.12, t);
    } else {
      // Crisp vibrant HD sunny daytime sky
      _topTarget.setHex(0x1453c6);
      _midTarget.setHex(0x3b9eff);
      _horTarget.setHex(0xc7ecff);
      skyColorOut.setHex(0x5bc0f8);
      sunLightColorOut.setHex(0xfff1cc);
      hemiSkyOut.setHex(0x9bd7ff);
      hemiGroundOut.setHex(0x3f6b32);
      _sunGlowTarget.setHex(0xfef08a);
      _cloudTopTarget.setHex(0xffffff);
      _cloudBaseTarget.setHex(0xcbe1fa);
      sunIntensity = 1.66;
      hemiIntensity = 0.82;
      sunGlowStrength = 0.48;
    }

    skyUniforms.uTopColor.value.lerp(_topTarget, 0.08);
    skyUniforms.uMidColor.value.lerp(_midTarget, 0.08);
    skyUniforms.uHorizonColor.value.lerp(_horTarget, 0.08);
    skyUniforms.uSunGlowColor.value.lerp(_sunGlowTarget, 0.08);
    skyUniforms.uSunGlowStrength.value = THREE.MathUtils.lerp(
      skyUniforms.uSunGlowStrength.value,
      sunGlowStrength,
      0.08
    );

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

  return {
    group,
    skyColorOut,
    sunLightColorOut,
    hemiSkyOut,
    hemiGroundOut,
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
}
