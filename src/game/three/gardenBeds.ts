import * as THREE from 'three';
import { createInitialGardenState, GARDEN_PLOT_COUNT, getGardenCrop } from '../garden';
import { GardenPlotState } from '../types';

export interface InteractiveGardenBedRig {
  group: THREE.Group;
  syncPlots: (plots: GardenPlotState[], day: number, isRainy: boolean) => void;
  updateAnimations: (elapsed: number) => void;
  dispose: () => void;
}

function disposeGroupChildren(group: THREE.Group) {
  const geos = new Set<THREE.BufferGeometry>();
  const mats = new Set<THREE.Material>();
  for (let i = group.children.length - 1; i >= 0; i--) {
    const child = group.children[i];
    child.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) geos.add(mesh.geometry);
      if (mesh.material) {
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => mats.add(m));
        } else {
          mats.add(mesh.material);
        }
      }
    });
    group.remove(child);
  }
  geos.forEach((g) => g.dispose());
  mats.forEach((m) => m.dispose());
}

export function createInteractiveGardenBed(): InteractiveGardenBedRig {
  const group = new THREE.Group();

  const frameWoodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
  const trimWoodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.78 });
  const brickBaseMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.88 });
  const drySoilMat = new THREE.MeshStandardMaterial({ color: 0x7c5338, roughness: 0.96 });
  const wetSoilMat = new THREE.MeshStandardMaterial({ color: 0x3b2112, roughness: 0.82 });

  // Outer raised masonry & timber bed box (2.36m wide x 1.26m deep)
  const brickBase = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.14, 1.26), brickBaseMat);
  brickBase.position.y = 0.07;
  brickBase.castShadow = true;
  brickBase.receiveShadow = true;
  group.add(brickBase);

  const upperTimberBox = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.12, 1.16), frameWoodMat);
  upperTimberBox.position.y = 0.16;
  upperTimberBox.castShadow = true;
  upperTimberBox.receiveShadow = true;
  group.add(upperTimberBox);

  // Top border rails & divider slats creating 6 neat garden plots (3 cols x 2 rows)
  [-0.58, 0, 0.58].forEach((rz) => {
    const hRail = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.045, Math.abs(rz) < 0.1 ? 0.06 : 0.08),
      trimWoodMat
    );
    hRail.position.set(0, 0.23, rz);
    hRail.castShadow = true;
    group.add(hRail);
  });

  [-1.12, -0.37, 0.37, 1.12].forEach((cx) => {
    const vRail = new THREE.Mesh(
      new THREE.BoxGeometry(Math.abs(cx) > 0.8 ? 0.08 : 0.055, 0.045, 1.22),
      trimWoodMat
    );
    vRail.position.set(cx, 0.23, 0);
    vRail.castShadow = true;
    group.add(vRail);
  });

  // Cute wooden "GARDEN" corner signpost on the west end facing the house walkway
  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.52, 8), frameWoodMat);
  signPost.position.set(-1.12, 0.26, 0.56);
  signPost.castShadow = true;
  group.add(signPost);

  const signCanvas = document.createElement('canvas');
  signCanvas.width = 192;
  signCanvas.height = 64;
  const sCtx = signCanvas.getContext('2d');
  if (sCtx) {
    sCtx.fillStyle = '#fef3c7';
    sCtx.fillRect(0, 0, 192, 64);
    sCtx.strokeStyle = '#15803d';
    sCtx.lineWidth = 5;
    sCtx.strokeRect(4, 4, 184, 56);
    sCtx.fillStyle = '#14532d';
    sCtx.font = 'bold 26px sans-serif';
    sCtx.textAlign = 'center';
    sCtx.textBaseline = 'middle';
    sCtx.fillText('GARDEN', 96, 33);
  }
  const signTex = new THREE.CanvasTexture(signCanvas);
  signTex.colorSpace = THREE.SRGBColorSpace;
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.16, 0.42),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.48 })
  );
  signBoard.position.set(-1.14, 0.48, 0.56);
  signBoard.rotation.z = 0.08;
  group.add(signBoard);

  // Decorative brass/emerald watering can resting on the ground beside the garden curb
  const propCan = new THREE.Group();
  propCan.position.set(-1.26, 0, -0.35);
  propCan.rotation.y = 0.45;
  const canMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.35, metalness: 0.25 });
  const canBody = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.17, 12), canMat);
  canBody.position.y = 0.085;
  canBody.castShadow = true;
  propCan.add(canBody);
  const canSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.024, 0.18, 8), canMat);
  canSpout.position.set(0.11, 0.13, 0);
  canSpout.rotation.z = -0.95;
  propCan.add(canSpout);
  const canRose = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.016, 0.025, 10), trimWoodMat);
  canRose.position.set(0.18, 0.17, 0);
  canRose.rotation.z = -0.95;
  propCan.add(canRose);
  group.add(propCan);

  // Build 6 modular plot slots (3 cols x 2 rows)
  const plotCoords: [number, number][] = [
    [-0.74, -0.28],
    [0.0, -0.28],
    [0.74, -0.28],
    [-0.74, 0.28],
    [0.0, 0.28],
    [0.74, 0.28],
  ];

  const soilMeshes: THREE.Mesh[] = [];
  const plantAnchors: THREE.Group[] = [];
  const readyRings: THREE.Mesh[] = [];
  const stakeMat = new THREE.MeshStandardMaterial({ color: 0xd6b88c, roughness: 0.85 });
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xfde047,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
  });

  plotCoords.forEach(([px, pz]) => {
    const slotGroup = new THREE.Group();
    slotGroup.position.set(px, 0.21, pz);

    const soilMesh = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.04, 0.48), drySoilMat);
    soilMesh.receiveShadow = true;
    slotGroup.add(soilMesh);
    soilMeshes.push(soilMesh);

    // Small plot wooden marker stake
    const stake = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.12, 0.045), stakeMat);
    stake.position.set(-0.27, 0.06, 0.19);
    stake.rotation.z = 0.1;
    slotGroup.add(stake);

    const plantAnchor = new THREE.Group();
    plantAnchor.position.set(0, 0.02, 0);
    slotGroup.add(plantAnchor);
    plantAnchors.push(plantAnchor);

    const ringGeo = new THREE.RingGeometry(0.16, 0.21, 18);
    ringGeo.rotateX(-Math.PI / 2);
    const readyRing = new THREE.Mesh(ringGeo, ringMat);
    readyRing.position.set(0, 0.42, 0);
    readyRing.visible = false;
    slotGroup.add(readyRing);
    readyRings.push(readyRing);

    group.add(slotGroup);
  });

  const buildPlantForPlot = (anchor: THREE.Group, plot: GardenPlotState) => {
    disposeGroupChildren(anchor);
    const crop = getGardenCrop(plot.cropId);
    if (!crop) {
      // Neat raked seedbed ridges for empty plot
      const ridgeMat = new THREE.MeshStandardMaterial({ color: 0x6b472f, roughness: 0.96 });
      [-0.12, 0, 0.12].forEach((rz) => {
        const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.036, 0.52, 6), ridgeMat);
        ridge.rotation.z = Math.PI / 2;
        ridge.position.set(0, 0.008, rz);
        anchor.add(ridge);
      });
      return;
    }

    const mature = plot.growthDays >= crop.growDays;
    const progress = crop.growDays > 0 ? Math.min(1, plot.growthDays / crop.growDays) : 1;

    const leafMat = new THREE.MeshStandardMaterial({ color: crop.leafHex, roughness: 0.72 });
    const brightLeafMat = new THREE.MeshStandardMaterial({
      color: crop.kind === 'vegetable' ? 0x4ade80 : 0x22c55e,
      roughness: 0.7,
    });
    const fruitOrPetalMat = new THREE.MeshStandardMaterial({
      color: crop.accentHex,
      roughness: crop.kind === 'flower' ? 0.5 : 0.36,
      emissive: crop.kind === 'flower' ? crop.accentHex : 0x000000,
      emissiveIntensity: crop.kind === 'flower' ? 0.08 : 0,
    });

    // Stage 0: Freshly planted tiny twin sprouts
    if (plot.growthDays <= 0) {
      const sproutSpots: [number, number][] = [
        [-0.16, -0.09],
        [0.02, -0.08],
        [0.18, -0.07],
        [-0.12, 0.09],
        [0.08, 0.08],
      ];
      sproutSpots.forEach(([sx, sz], idx) => {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.011, 0.06, 5), leafMat);
        stem.position.set(sx, 0.03, sz);
        anchor.add(stem);
        [-1, 1].forEach((side) => {
          const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.008, 0.02), brightLeafMat);
          leaf.position.set(sx + side * 0.018, 0.058, sz);
          leaf.rotation.z = side * 0.35;
          leaf.rotation.y = idx * 0.4;
          anchor.add(leaf);
        });
      });
      return;
    }

    // Mid-growth stage (not yet mature)
    if (!mature) {
      const scaleH = 0.68 + progress * 0.45;
      const bushPositions: [number, number][] = [
        [-0.17, -0.08],
        [0.02, 0.05],
        [0.18, -0.06],
      ];
      bushPositions.forEach(([bx, bz], i) => {
        const stem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.012, 0.018, 0.16 * scaleH, 6),
          leafMat
        );
        stem.position.set(bx, 0.08 * scaleH, bz);
        anchor.add(stem);

        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.072 * scaleH, 1), brightLeafMat);
        crown.scale.set(1.15, 0.85, 1.05);
        crown.position.set(bx, 0.14 * scaleH, bz);
        crown.castShadow = true;
        anchor.add(crown);

        // Small green/tinted bud
        const bud = new THREE.Mesh(
          new THREE.SphereGeometry(0.022, 6, 6),
          crop.kind === 'flower' ? fruitOrPetalMat : brightLeafMat
        );
        bud.position.set(bx + (i % 2 === 0 ? 0.03 : -0.03), 0.2 * scaleH, bz);
        anchor.add(bud);
      });
      return;
    }

    // MATURE HARVESTABLE CROPS & BLOOMS!
    if (crop.id === 'tomato' || crop.id === 'chili') {
      const bushOffsets: [number, number][] = [
        [-0.17, -0.04],
        [0.01, 0.06],
        [0.18, -0.05],
      ];
      const trellisMat = new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.88 });
      bushOffsets.forEach(([bx, bz], i) => {
        // Bamboo stake
        const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.38, 6), trellisMat);
        stake.position.set(bx, 0.19, bz - 0.02);
        anchor.add(stake);

        const mainFoliage = new THREE.Mesh(new THREE.DodecahedronGeometry(0.115, 1), leafMat);
        mainFoliage.scale.set(1.05, 1.18, 1.0);
        mainFoliage.position.set(bx, 0.16, bz);
        mainFoliage.castShadow = true;
        anchor.add(mainFoliage);

        const topFoliage = new THREE.Mesh(new THREE.DodecahedronGeometry(0.075, 1), brightLeafMat);
        topFoliage.position.set(bx, 0.27, bz);
        anchor.add(topFoliage);

        // Glossy tomatoes or pointed chilies hanging visibly around canopy
        const fruitAngles = [0.2, 2.2, 4.1];
        fruitAngles.forEach((ang, fi) => {
          const fx = bx + Math.cos(ang + i) * 0.095;
          const fz = bz + Math.sin(ang + i) * 0.095;
          const fy = 0.13 + (fi % 2) * 0.09;
          const fruit =
            crop.id === 'tomato'
              ? new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), fruitOrPetalMat)
              : new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.068, 6), fruitOrPetalMat);
          fruit.position.set(fx, fy, fz);
          if (crop.id === 'chili') fruit.rotation.x = Math.PI;
          anchor.add(fruit);
        });
      });
    } else if (crop.id === 'spinach') {
      const spots: [number, number][] = [
        [-0.18, -0.09],
        [0.0, -0.09],
        [0.18, -0.09],
        [-0.18, 0.09],
        [0.0, 0.09],
        [0.18, 0.09],
      ];
      spots.forEach(([sx, sz], idx) => {
        for (let l = 0; l < 5; l++) {
          const ang = (l / 5) * Math.PI * 2 + idx * 0.4;
          const blade = new THREE.Mesh(
            new THREE.BoxGeometry(0.058, 0.012, 0.095),
            l % 2 === 0 ? leafMat : brightLeafMat
          );
          blade.position.set(sx + Math.cos(ang) * 0.042, 0.065 + (l % 2) * 0.025, sz + Math.sin(ang) * 0.042);
          blade.rotation.y = -ang;
          blade.rotation.x = -0.42;
          blade.castShadow = true;
          anchor.add(blade);
        }
      });
    } else if (crop.id === 'strawberry') {
      const spots: [number, number][] = [
        [-0.18, -0.06],
        [0.0, 0.04],
        [0.18, -0.05],
      ];
      const whiteBlossomMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
      spots.forEach(([sx, sz], idx) => {
        const mound = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 1), leafMat);
        mound.scale.set(1.25, 0.65, 1.15);
        mound.position.set(sx, 0.075, sz);
        mound.castShadow = true;
        anchor.add(mound);

        [0, 2.1, 4.2].forEach((a, bIdx) => {
          const bx = sx + Math.cos(a + idx) * 0.095;
          const bz = sz + Math.sin(a + idx) * 0.088;
          const berry = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.048, 7), fruitOrPetalMat);
          berry.rotation.x = Math.PI;
          berry.position.set(bx, 0.072, bz);
          anchor.add(berry);
          if (bIdx === 0) {
            const blm = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), whiteBlossomMat);
            blm.position.set(sx - 0.03, 0.145, sz + 0.02);
            anchor.add(blm);
          }
        });
      });
    } else {
      // Lush Marigold (Sayapatri) & Crimson Rose Flower Beds
      const centerMat = new THREE.MeshStandardMaterial({
        color: crop.id === 'marigold' ? 0xfef08a : 0xfda4af,
        roughness: 0.45,
      });
      const flowerSpots: [number, number][] = [
        [-0.2, -0.1],
        [0.0, -0.1],
        [0.2, -0.1],
        [-0.2, 0.1],
        [0.0, 0.1],
        [0.2, 0.1],
      ];
      flowerSpots.forEach(([fx, fz], idx) => {
        const stemH = (crop.id === 'rose' ? 0.24 : 0.19) + (idx % 2) * 0.03;
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.015, stemH, 6), leafMat);
        stem.position.set(fx, stemH * 0.5, fz);
        anchor.add(stem);

        const leaves = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.012, 0.042), brightLeafMat);
        leaves.position.set(fx, stemH * 0.45, fz);
        leaves.rotation.y = idx * 0.7;
        anchor.add(leaves);

        if (crop.id === 'marigold') {
          const pom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.058, 1), fruitOrPetalMat);
          pom.scale.set(1.15, 0.85, 1.15);
          pom.position.set(fx, stemH + 0.025, fz);
          pom.castShadow = true;
          anchor.add(pom);
          const crown = new THREE.Mesh(new THREE.SphereGeometry(0.028, 7, 7), centerMat);
          crown.position.set(fx, stemH + 0.055, fz);
          anchor.add(crown);
        } else {
          // Layered Crimson Rose Cup
          const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.03, 0.06, 9), fruitOrPetalMat);
          outer.position.set(fx, stemH + 0.02, fz);
          outer.castShadow = true;
          anchor.add(outer);
          const inner = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), centerMat);
          inner.position.set(fx, stemH + 0.045, fz);
          anchor.add(inner);
        }
      });
    }
  };

  let lastSig = '';
  const syncPlots = (plots: GardenPlotState[], day: number, isRainy: boolean) => {
    const safePlots = plots.length === GARDEN_PLOT_COUNT ? plots : createInitialGardenState().plots;
    const sig =
      `${day}|${isRainy ? 1 : 0}|` +
      safePlots
        .map((p) => `${p.cropId ?? 'empty'}:${p.growthDays}:${p.lastWateredDay >= day ? 1 : 0}`)
        .join(',');
    if (sig === lastSig) return;
    lastSig = sig;

    for (let i = 0; i < GARDEN_PLOT_COUNT; i++) {
      const plot = safePlots[i];
      const watered = Boolean(plot.cropId) && (plot.lastWateredDay >= day || isRainy);
      soilMeshes[i].material = watered ? wetSoilMat : drySoilMat;

      const crop = getGardenCrop(plot.cropId);
      const mature = Boolean(crop && plot.growthDays >= crop.growDays);
      readyRings[i].visible = mature;
      readyRings[i].position.y = crop?.id === 'tomato' || crop?.id === 'chili' ? 0.42 : 0.32;

      buildPlantForPlot(plantAnchors[i], plot);
    }
  };

  // Initialize immediately with Day 1 default plots
  syncPlots(createInitialGardenState().plots, 1, false);

  const updateAnimations = (elapsed: number) => {
    for (let i = 0; i < GARDEN_PLOT_COUNT; i++) {
      const anchor = plantAnchors[i];
      anchor.rotation.z = Math.sin(elapsed * 1.9 + i * 1.1) * 0.035;
      const ring = readyRings[i];
      if (ring.visible) {
        ring.rotation.z = elapsed * 0.9 + i;
        const pulse = 1 + Math.sin(elapsed * 3.4 + i) * 0.1;
        ring.scale.set(pulse, pulse, 1);
      }
    }
  };

  const dispose = () => {
    for (let i = 0; i < plantAnchors.length; i++) {
      disposeGroupChildren(plantAnchors[i]);
    }
    signTex.dispose();
  };

  return {
    group,
    syncPlots,
    updateAnimations,
    dispose,
  };
}
