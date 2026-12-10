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
  anisotropy = 4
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
  isSoftwareGl: boolean
): ProceduralMaterialLibrary {
  const aniso = isSoftwareGl ? 1 : Math.min(maxAnisotropy || 4, 8);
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

  // 4. Smooth Painterly Emerald Meadow Grass Texture (zero moire aliasing)
  const grassTex = trackTex(
    makeCanvasTexture(
      texRes,
      texRes,
      (ctx, w, h) => {
        ctx.fillStyle = '#409e39';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 72; i++) {
          const cx = ((i * 97 + 31) % w);
          const cy = ((i * 151 + 19) % h);
          const rad = 26 + (i % 4) * 14;
          const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
          grad.addColorStop(0, i % 2 === 0 ? 'rgba(92, 194, 78, 0.24)' : 'rgba(46, 132, 41, 0.22)');
          grad.addColorStop(1, 'rgba(64, 158, 57, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
        for (let i = 0; i < 180; i++) {
          const bx = (i * 89 + 13) % w;
          const by = (i * 143 + 7) % h;
          ctx.strokeStyle = i % 3 === 0 ? 'rgba(116, 212, 96, 0.24)' : 'rgba(37, 112, 34, 0.22)';
          ctx.lineWidth = 2.2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(bx, by + 6);
          ctx.quadraticCurveTo(bx + (i % 2 === 0 ? 3 : -3), by, bx + (i % 2 === 0 ? 5 : -5), by - 5);
          ctx.stroke();
        }
      },
      16,
      16,
      aniso
    )
  );

  // 5. Crisp Dark Asphalt Road Texture
  const roadTex = trackTex(
    makeCanvasTexture(
      texRes,
      texRes,
      (ctx, w, h) => {
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 240; i++) {
          ctx.fillStyle = i % 2 === 0 ? '#334155' : '#111827';
          ctx.fillRect((i * 59) % w, (i * 101) % h, 3, 3);
        }
        // Edge lane shoulder lines
        ctx.fillStyle = 'rgba(248, 250, 252, 0.72)';
        ctx.fillRect(0, 8, w, 6);
        ctx.fillRect(0, h - 14, w, 6);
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
    new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.9, metalness: 0.0 })
  );
  const roadAsphalt = trackMat(
    new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.84, metalness: 0.04 })
  );
  const wallCream = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf2be74, roughness: 0.78, metalness: 0.02 })
  );
  const wallWarm = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe68f60, roughness: 0.76, metalness: 0.02 })
  );
  const wallMint = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x76c7a5, roughness: 0.75, metalness: 0.02 })
  );
  const roofTile = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb83814, roughness: 0.62, metalness: 0.06 })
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
      color: 0x06b6d4,
      emissive: 0x0e7490,
      emissiveIntensity: 0.28,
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
