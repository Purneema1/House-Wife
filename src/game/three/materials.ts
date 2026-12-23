import * as THREE from 'three';

export interface ProceduralMaterialLibrary {
  woodFloor: THREE.MeshStandardMaterial;
  marbleFloor: THREE.MeshStandardMaterial;
  tileFloor: THREE.MeshStandardMaterial;
  grassGround: THREE.MeshStandardMaterial;
  roadAsphalt: THREE.MeshStandardMaterial;
  wallCream: THREE.MeshStandardMaterial;
  wallWarm: THREE.MeshStandardMaterial;
  wallMint: THREE.MeshStandardMaterial;
  roofTile: THREE.MeshStandardMaterial;
  sidewalkPaver: THREE.MeshStandardMaterial;
  walkwayStone: THREE.MeshStandardMaterial;
  woodDark: THREE.MeshStandardMaterial;
  woodLight: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  ceramicWhite: THREE.MeshStandardMaterial;
  fabricCoral: THREE.MeshStandardMaterial;
  fabricTeal: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
  waterPool: THREE.MeshStandardMaterial;
  dispose: () => void;
}

function makeCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeatX = 1,
  repeatY = 1,
  anisotropy = 8
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    draw(ctx, width, height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function createMaterialLibrary(
  maxAnisotropy: number,
  isSoftwareGl: boolean,
  isTouchDevice = false
): ProceduralMaterialLibrary {
  const aniso = isSoftwareGl
    ? 1
    : isTouchDevice
      ? Math.min(maxAnisotropy || 8, 8)
      : Math.min(maxAnisotropy || 8, 8);
  const texRes = isSoftwareGl ? 256 : 512;
  const textures: THREE.Texture[] = [];
  const materials: THREE.Material[] = [];

  const trackTex = (t: THREE.CanvasTexture) => {
    textures.push(t);
    return t;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // 1. Rich HD Warm Oak & Teak Wood Plank Floor
  const woodTex = trackTex(
    makeCanvasTexture(
      texRes,
      texRes,
      (ctx, w, h) => {
        ctx.fillStyle = '#a86434';
        ctx.fillRect(0, 0, w, h);
        const plankH = h / 8;
        for (let i = 0; i < 8; i++) {
          const y = i * plankH;
          const grad = ctx.createLinearGradient(0, y, w, y + plankH);
          grad.addColorStop(0, i % 2 === 0 ? '#9c592b' : '#b56e39');
          grad.addColorStop(0.5, i % 2 === 0 ? '#b16935' : '#c47b44');
          grad.addColorStop(1, i % 2 === 0 ? '#945226' : '#a86230');
          ctx.fillStyle = grad;
          ctx.fillRect(0, y, w, plankH - 3);

          // Fine wood grain streaks
          ctx.strokeStyle = 'rgba(72, 34, 12, 0.22)';
          ctx.lineWidth = 1.4;
          for (let g = 0; g < 4; g++) {
            const gy = y + 6 + g * (plankH / 4.5);
            ctx.beginPath();
            ctx.moveTo(0, gy);
            ctx.bezierCurveTo(w * 0.35, gy + 3, w * 0.65, gy - 3, w, gy + 1);
            ctx.stroke();
          }

          ctx.fillStyle = '#5c3114';
          ctx.fillRect(0, y + plankH - 3, w, 3);
          const jointX = ((i * 173 + 64) % w);
          ctx.fillRect(jointX, y, 3, plankH);
        }
      },
      4,
      4,
      aniso
    )
  );

  // 2. Crisp HD Ceramic Tile Floor (Bathroom / Kitchen)
  const tileTex = trackTex(
    makeCanvasTexture(
      texRes,
      texRes,
      (ctx, w, h) => {
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(0, 0, w, h);
        const step = w / 4;
        for (let y = 0; y < h; y += step) {
          for (let x = 0; x < w; x += step) {
            const alt = ((x + y) / step) % 2 === 0;
            const grad = ctx.createLinearGradient(x, y, x + step, y + step);
            if (alt) {
              grad.addColorStop(0, '#ffffff');
              grad.addColorStop(1, '#f1f5f9');
            } else {
              grad.addColorStop(0, '#dbeafe');
              grad.addColorStop(1, '#bfdbfe');
            }
            ctx.fillStyle = grad;
            ctx.fillRect(x + 3, y + 3, step - 6, step - 6);
            ctx.strokeStyle = 'rgba(255,255,255,0.6)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(x + 5, y + 5, step - 10, step - 10);
          }
        }
      },
      3,
      3,
      aniso
    )
  );

  // 3. HD Polished Cream & Gold-Veined Marble Floor
  const marbleTex = trackTex(
    makeCanvasTexture(
      texRes,
      texRes,
      (ctx, w, h) => {
        ctx.fillStyle = '#f8f4ed';
        ctx.fillRect(0, 0, w, h);
        const slab = w / 2;
        for (let sy = 0; sy < 2; sy++) {
          for (let sx = 0; sx < 2; sx++) {
            const x0 = sx * slab;
            const y0 = sy * slab;
            const grad = ctx.createLinearGradient(x0, y0, x0 + slab, y0 + slab);
            grad.addColorStop(0, '#fcfaf5');
            grad.addColorStop(1, '#efe7da');
            ctx.fillStyle = grad;
            ctx.fillRect(x0 + 2, y0 + 2, slab - 4, slab - 4);
          }
        }
        ctx.strokeStyle = 'rgba(161, 138, 106, 0.48)';
        ctx.lineWidth = 2.4;
        for (let i = 0; i < 8; i++) {
          ctx.beginPath();
          ctx.moveTo(0, (i * h) / 7.5);
          ctx.bezierCurveTo(w * 0.35, (i * h) / 7.5 + 24, w * 0.65, (i * h) / 7.5 - 22, w, (i * h) / 7.5 + 10);
          ctx.stroke();
        }
        ctx.strokeStyle = '#d6cbb9';
        ctx.lineWidth = 3;
        ctx.strokeRect(1, 1, w - 2, h - 2);
      },
      5,
      5,
      aniso
    )
  );

  // 4. Crisp Natural Fine Meadow Grass Texture (real-world ~6m tile scale, zero blurry smudges)
  const grassTex = trackTex(
    makeCanvasTexture(
      texRes,
      texRes,
      (ctx, w, h) => {
        ctx.fillStyle = '#4e8a43';
        ctx.fillRect(0, 0, w, h);
        // Subtle fine tonal variation (soft natural lawn mottling, low contrast so tiling is seamless)
        for (let i = 0; i < 160; i++) {
          const cx = (i * 97 + 31) % w;
          const cy = (i * 151 + 19) % h;
          const rad = 14 + (i % 4) * 10;
          const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, rad);
          grad.addColorStop(
            0,
            i % 3 === 0
              ? 'rgba(104, 166, 78, 0.16)'
              : i % 2 === 0
                ? 'rgba(54, 110, 48, 0.14)'
                : 'rgba(130, 174, 86, 0.1)'
          );
          grad.addColorStop(1, 'rgba(78, 138, 67, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
        // Dense fine grass speckles & crisp tiny blade tufts
        for (let i = 0; i < 1400; i++) {
          const bx = (i * 73 + 11) % w;
          const by = (i * 139 + 17) % h;
          ctx.strokeStyle =
            i % 4 === 0
              ? 'rgba(148, 198, 92, 0.24)'
              : i % 2 === 0
                ? 'rgba(92, 152, 72, 0.22)'
                : 'rgba(42, 92, 38, 0.2)';
          ctx.lineWidth = 1.0;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(bx, by + 2.5);
          ctx.lineTo(bx + ((i % 3) - 1) * 1.4, by - 2.5 - (i % 2));
          ctx.stroke();
        }
        // Subtle tiny clover flecks
        for (let i = 0; i < 40; i++) {
          const fx = (i * 131 + 29) % w;
          const fy = (i * 179 + 41) % h;
          ctx.fillStyle = i % 3 === 0 ? 'rgba(246, 240, 200, 0.22)' : 'rgba(196, 228, 184, 0.18)';
          ctx.beginPath();
          ctx.arc(fx, fy, 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
      },
      140,
      100,
      aniso
    )
  );

  // 5. Smooth Realistic Fine-Grain Dark Asphalt Road Texture
  const roadTex = trackTex(
    makeCanvasTexture(
      texRes,
      texRes,
      (ctx, w, h) => {
        ctx.fillStyle = '#2d343e';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 900; i++) {
          ctx.fillStyle =
            i % 3 === 0
              ? 'rgba(72, 82, 96, 0.22)'
              : i % 2 === 0
                ? 'rgba(56, 65, 78, 0.18)'
                : 'rgba(28, 34, 42, 0.24)';
          ctx.fillRect((i * 59) % w, (i * 101) % h, 1.5, 1.5);
        }
        // Crisp warm off-white edge lane shoulder lines
        ctx.fillStyle = 'rgba(242, 236, 224, 0.78)';
        ctx.fillRect(0, 10, w, 7);
        ctx.fillRect(0, h - 17, w, 7);
      },
      10,
      1,
      aniso
    )
  );

  // 6. Rich Matte Terracotta Brick Paver Texture (high contrast for pedestrians)
  const sidewalkTex = trackTex(
    makeCanvasTexture(
      texRes,
      texRes,
      (ctx, w, h) => {
        ctx.fillStyle = '#4f372e';
        ctx.fillRect(0, 0, w, h);
        const rows = 4;
        const cols = 4;
        const bh = h / rows;
        const bw = w / cols;
        const brickShades = ['#82513e', '#915d48', '#744736', '#8a5743'];
        for (let r = 0; r < rows; r++) {
          const offset = (r % 2) * (bw * 0.5);
          for (let c = -1; c <= cols; c++) {
            const bx = c * bw + offset;
            const by = r * bh;
            ctx.fillStyle = brickShades[(r * 3 + c + 4) % brickShades.length];
            ctx.fillRect(bx + 3, by + 3, bw - 6, bh - 6);
            ctx.fillStyle = 'rgba(255, 224, 198, 0.08)';
            ctx.fillRect(bx + 5, by + 5, bw - 10, 4);
          }
        }
      },
      130,
      1,
      aniso
    )
  );

  const woodFloor = trackMat(
    new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.62, metalness: 0.06 })
  );
  const marbleFloor = trackMat(
    new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.22, metalness: 0.1 })
  );
  const tileFloor = trackMat(
    new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.3, metalness: 0.06 })
  );
  const grassGround = trackMat(
    new THREE.MeshStandardMaterial({
      map: grassTex,
      roughness: 0.9,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: 2,
      polygonOffsetUnits: 2,
    })
  );
  const roadAsphalt = trackMat(
    new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: 0.84,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
  );
  const wallCream = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xeed0a2, roughness: 0.78, metalness: 0.02 })
  );
  const wallWarm = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe2986e, roughness: 0.76, metalness: 0.02 })
  );
  const wallMint = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x7cbda6, roughness: 0.75, metalness: 0.02 })
  );
  const roofTile = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb64c30, roughness: 0.62, metalness: 0.06 })
  );
  const sidewalkPaver = trackMat(
    new THREE.MeshStandardMaterial({ map: sidewalkTex, roughness: 0.88, metalness: 0.02 })
  );
  const walkwayStone = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x7b6d60, roughness: 0.86, metalness: 0.02 })
  );
  const woodDark = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x5c3419, roughness: 0.58, metalness: 0.06 })
  );
  const woodLight = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xa66934, roughness: 0.56, metalness: 0.05 })
  );
  const chrome = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.15, metalness: 0.92 })
  );
  const ceramicWhite = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.24, metalness: 0.08 })
  );
  const fabricCoral = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.85, metalness: 0.0 })
  );
  const fabricTeal = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.84, metalness: 0.0 })
  );
  const glass = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      roughness: 0.12,
      metalness: 0.18,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    })
  );
  const waterPool = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1ca3b8,
      emissive: 0x0f6a7d,
      emissiveIntensity: 0.24,
      roughness: 0.1,
      metalness: 0.16,
      transparent: true,
      opacity: 0.88,
    })
  );

  return {
    woodFloor,
    marbleFloor,
    tileFloor,
    grassGround,
    roadAsphalt,
    wallCream,
    wallWarm,
    wallMint,
    roofTile,
    sidewalkPaver,
    walkwayStone,
    woodDark,
    woodLight,
    chrome,
    ceramicWhite,
    fabricCoral,
    fabricTeal,
    glass,
    waterPool,
    dispose: () => {
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

/**
 * Multi-blade fanned 3D grass tuft BufferGeometry (bottom-center rooted at y=0)
 * with root-to-tip vertex color gradient for realistic lush grass instancing.
 */
export function createDetailedGrassTuftGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const bladeCount = 5;

  const pushTri = (
    ax: number,
    ay: number,
    az: number,
    ca: [number, number, number],
    bx: number,
    by: number,
    bz: number,
    cb: [number, number, number],
    cx: number,
    cy: number,
    cz: number,
    cc: [number, number, number]
  ) => {
    positions.push(ax, ay, az, bx, by, bz, cx, cy, cz);
    colors.push(ca[0], ca[1], ca[2], cb[0], cb[1], cb[2], cc[0], cc[1], cc[2]);
  };

  const cRoot: [number, number, number] = [0.16, 0.42, 0.14];
  const cMid: [number, number, number] = [0.34, 0.68, 0.22];
  const cTip: [number, number, number] = [0.64, 0.92, 0.34];

  for (let i = 0; i < bladeCount; i++) {
    const yaw = (i / bladeCount) * Math.PI * 2 + (i % 2) * 0.24;
    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);
    const halfW = 0.036;
    const midHalfW = 0.021;
    const h = 0.22 + (i % 3) * 0.045;
    const outMid = 0.055 + (i % 2) * 0.025;
    const outTip = 0.125 + (i % 3) * 0.035;
    const ox = (i % 2 === 0 ? 0.035 : -0.028) * cos;
    const oz = (i % 2 === 0 ? 0.035 : -0.028) * sin;

    // Blade tangent (perp to radial lean)
    const tx = -sin;
    const tz = cos;

    const bLx = ox - tx * halfW;
    const bLz = oz - tz * halfW;
    const bRx = ox + tx * halfW;
    const bRz = oz + tz * halfW;

    const mCx = ox + cos * outMid;
    const mCz = oz + sin * outMid;
    const mLx = mCx - tx * midHalfW;
    const mLz = mCz - tz * midHalfW;
    const mRx = mCx + tx * midHalfW;
    const mRz = mCz + tz * midHalfW;

    const tipX = ox + cos * outTip;
    const tipZ = oz + sin * outTip;

    // Lower segment (2 triangles) + Upper tapered tip (1 triangle)
    pushTri(bLx, 0, bLz, cRoot, bRx, 0, bRz, cRoot, mRx, h * 0.54, mRz, cMid);
    pushTri(bLx, 0, bLz, cRoot, mRx, h * 0.54, mRz, cMid, mLx, h * 0.54, mLz, cMid);
    pushTri(mLx, h * 0.54, mLz, cMid, mRx, h * 0.54, mRz, cMid, tipX, h, tipZ, cTip);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Tiny 3D meadow wildflower stem + blossom geometry for scattered grass flowers.
 */
export function createMeadowFlowerGeometry(): THREE.BufferGeometry {
  const geo = new THREE.ConeGeometry(0.085, 0.14, 5, 1, false);
  geo.rotateX(Math.PI);
  geo.translate(0, 0.24, 0);
  return geo;
}
