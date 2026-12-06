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
  woodDark: THREE.MeshStandardMaterial;
  woodLight: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  ceramicWhite: THREE.MeshStandardMaterial;
  fabricCoral: THREE.MeshStandardMaterial;
  fabricTeal: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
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
  tex.needsUpdate = true;
  return tex;
}

export function createMaterialLibrary(
  maxAnisotropy: number,
  isSoftwareGl: boolean
): ProceduralMaterialLibrary {
  const aniso = Math.min(maxAnisotropy || 4, 8);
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

  // 1. Wood Plank Floor
  const woodTex = trackTex(
    makeCanvasTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#c98a55';
        ctx.fillRect(0, 0, w, h);
        const plankH = 32;
        for (let y = 0; y < h; y += plankH) {
          const shade = (y / plankH) % 2 === 0 ? '#be7e4a' : '#d2945e';
          ctx.fillStyle = shade;
          ctx.fillRect(0, y, w, plankH - 2);
          ctx.fillStyle = '#8b5730';
          ctx.fillRect(0, y + plankH - 2, w, 2);
          const jointX = ((y * 3) % w);
          ctx.fillRect(jointX, y, 2, plankH);
        }
      },
      4,
      4,
      aniso
    )
  );

  // 2. Tile Floor (Bathroom / Kitchen)
  const tileTex = trackTex(
    makeCanvasTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(0, 0, w, h);
        const step = 64;
        for (let y = 0; y < h; y += step) {
          for (let x = 0; x < w; x += step) {
            const alt = ((x + y) / step) % 2 === 0;
            ctx.fillStyle = alt ? '#f8fafc' : '#dbeafe';
            ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
          }
        }
      },
      3,
      3,
      aniso
    )
  );

  // 3. Luxury Marble Floor
  const marbleTex = trackTex(
    makeCanvasTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#faf8f5';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(180, 165, 145, 0.38)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 8; i++) {
          ctx.beginPath();
          ctx.moveTo(0, i * 34);
          ctx.bezierCurveTo(90, i * 34 + 18, 170, i * 34 - 16, w, i * 34 + 8);
          ctx.stroke();
        }
        ctx.strokeStyle = '#e5ded4';
        ctx.strokeRect(1, 1, w - 2, h - 2);
      },
      5,
      5,
      aniso
    )
  );

  // 4. Grass Lawn
  const grassTex = trackTex(
    makeCanvasTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#5bb349';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 180; i++) {
          ctx.fillStyle = i % 3 === 0 ? '#6ac456' : '#4fa13d';
          const gx = (i * 53) % w;
          const gy = (i * 97) % h;
          ctx.fillRect(gx, gy, 5, 5);
        }
      },
      14,
      14,
      aniso
    )
  );

  // 5. Asphalt Road
  const roadTex = trackTex(
    makeCanvasTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#334155';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#475569';
        for (let i = 0; i < 90; i++) {
          ctx.fillRect((i * 37) % w, (i * 71) % h, 3, 3);
        }
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(24, h / 2 - 4, 84, 8);
        ctx.fillRect(148, h / 2 - 4, 84, 8);
      },
      6,
      1,
      aniso
    )
  );

  const woodFloor = trackMat(
    new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.72, metalness: 0.05 })
  );
  const marbleFloor = trackMat(
    new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.25, metalness: 0.08 })
  );
  const tileFloor = trackMat(
    new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.35, metalness: 0.05 })
  );
  const grassGround = trackMat(
    new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.92, metalness: 0.0 })
  );
  const roadAsphalt = trackMat(
    new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.85, metalness: 0.05 })
  );
  const wallCream = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfff4e6, roughness: 0.82, metalness: 0.02 })
  );
  const wallWarm = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfde6c4, roughness: 0.8, metalness: 0.02 })
  );
  const wallMint = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xdff5ee, roughness: 0.78, metalness: 0.02 })
  );
  const roofTile = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd95d39, roughness: 0.68, metalness: 0.05 })
  );
  const woodDark = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.65, metalness: 0.05 })
  );
  const woodLight = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb67b48, roughness: 0.62, metalness: 0.04 })
  );
  const chrome = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.92 })
  );
  const ceramicWhite = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.06 })
  );
  const fabricCoral = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.88, metalness: 0.0 })
  );
  const fabricTeal = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x14b8a6, roughness: 0.86, metalness: 0.0 })
  );
  const glass = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xbbe8ff,
      roughness: 0.08,
      metalness: 0.0,
      transmission: isSoftwareGl ? 0 : 0.75,
      transparent: true,
      opacity: isSoftwareGl ? 0.35 : 0.85,
      depthWrite: false,
    })
  );
  const waterPool = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x0891b2,
      emissiveIntensity: 0.25,
      roughness: 0.12,
      metalness: 0.15,
      transparent: true,
      opacity: 0.86,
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
