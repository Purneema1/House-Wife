import * as THREE from 'three';
import { OnlinePlayerPresence } from '../multiplayer';
import { OutfitId, ShoesId, SunglassesId } from '../types';
import {
  CharacterRig,
  animatePurnima,
  applyPurnimaAccessories,
  applyPurnimaOutfit,
  createPurnimaRig,
} from './characters';

interface RemotePlayerVisual {
  id: string;
  rig: CharacterRig;
  nameSprite: THREE.Sprite;
  nameMat: THREE.SpriteMaterial;
  nameTex: THREE.CanvasTexture;
  bubbleSprite: THREE.Sprite;
  bubbleMat: THREE.SpriteMaterial;
  bubbleTex: THREE.CanvasTexture | null;
  bubbleExpiresAt: number;
  rideBadge: THREE.Mesh;
  rideMat: THREE.MeshStandardMaterial;
  x: number;
  y: number;
  z: number;
  yaw: number;
  outfit: OutfitId;
  shoes: ShoesId;
  sunglasses: SunglassesId;
  houseLevel: number;
  displayName: string;
  drivingKind: string | null;
}

function createNameTagTexture(name: string, houseLevel: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 112;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 112);

    const pillX = 36;
    const pillY = 18;
    const pillW = 440;
    const pillH = 74;
    const r = 34;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
    ctx.beginPath();
    ctx.moveTo(pillX + r, pillY);
    ctx.lineTo(pillX + pillW - r, pillY);
    ctx.quadraticCurveTo(pillX + pillW, pillY, pillX + pillW, pillY + r);
    ctx.lineTo(pillX + pillW, pillY + pillH - r);
    ctx.quadraticCurveTo(pillX + pillW, pillY + pillH, pillX + pillW - r, pillY + pillH);
    ctx.lineTo(pillX + r, pillY + pillH);
    ctx.quadraticCurveTo(pillX, pillY + pillH, pillX, pillY + pillH - r);
    ctx.lineTo(pillX, pillY + r);
    ctx.quadraticCurveTo(pillX, pillY, pillX + r, pillY);
    ctx.closePath();
    ctx.fill();

    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
    ctx.stroke();

    // Online emerald indicator dot
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.arc(pillX + 34, pillY + pillH / 2, 10, 0, Math.PI * 2);
    ctx.fill();

    const safeName = name.slice(0, 18);
    ctx.font = 'bold 30px Outfit, system-ui, sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(safeName, pillX + 58, pillY + pillH / 2 + 1);

    ctx.font = 'bold 24px Outfit, system-ui, sans-serif';
    ctx.fillStyle = '#fde047';
    ctx.textAlign = 'right';
    ctx.fillText(`Lv.${houseLevel}`, pillX + pillW - 24, pillY + pillH / 2 + 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createBubbleTexture(text: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 128);
    const pillX = 28;
    const pillY = 14;
    const pillW = 456;
    const pillH = 84;
    const r = 28;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.beginPath();
    ctx.moveTo(pillX + r, pillY);
    ctx.lineTo(pillX + pillW - r, pillY);
    ctx.quadraticCurveTo(pillX + pillW, pillY, pillX + pillW, pillY + r);
    ctx.lineTo(pillX + pillW, pillY + pillH - r);
    ctx.quadraticCurveTo(pillX + pillW, pillY + pillH, pillX + pillW - r, pillY + pillH);
    ctx.lineTo(pillX + r, pillY + pillH);
    ctx.quadraticCurveTo(pillX, pillY + pillH, pillX, pillY + pillH - r);
    ctx.lineTo(pillX, pillY + r);
    ctx.quadraticCurveTo(pillX, pillY, pillX + r, pillY);
    ctx.closePath();
    ctx.fill();

    ctx.lineWidth = 4;
    ctx.strokeStyle = '#f59e0b';
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 28px Outfit, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const trimmed = text.length > 28 ? `${text.slice(0, 27)}…` : text;
    ctx.fillText(trimmed, 256, pillY + pillH / 2 + 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function disposeCharacterEntry(entry: RemotePlayerVisual) {
  entry.rig.root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const mat = mesh.material;
    if (Array.isArray(mat)) {
      mat.forEach((m) => m.dispose());
    } else if (mat) {
      const std = mat as THREE.MeshStandardMaterial;
      std.map?.dispose();
      mat.dispose();
    }
  });
  entry.nameMat.dispose();
  entry.nameTex.dispose();
  entry.bubbleMat.dispose();
  entry.bubbleTex?.dispose();
  entry.rideBadge.geometry.dispose();
  entry.rideMat.dispose();
}

export interface RemotePlayerManager {
  group: THREE.Group;
  update: (players: OnlinePlayerPresence[], delta: number, elapsed: number) => void;
  showBubble: (playerId: string, text: string) => void;
  dispose: () => void;
}

export function createRemotePlayerManager(scene: THREE.Scene): RemotePlayerManager {
  const group = new THREE.Group();
  group.name = 'OnlineRemotePlayers';
  scene.add(group);

  const entries = new Map<string, RemotePlayerVisual>();

  const createEntry = (p: OnlinePlayerPresence): RemotePlayerVisual => {
    const rig = createPurnimaRig();
    applyPurnimaOutfit(rig, p.outfit);
    applyPurnimaAccessories(rig, p.shoes, p.sunglasses);
    rig.root.position.set(p.x, p.y, p.z);
    rig.root.rotation.y = p.yaw;

    const nameTex = createNameTagTexture(p.name, p.houseLevel);
    const nameMat = new THREE.SpriteMaterial({
      map: nameTex,
      transparent: true,
      depthWrite: false,
    });
    const nameSprite = new THREE.Sprite(nameMat);
    nameSprite.position.set(0, 2.02, 0);
    nameSprite.scale.set(1.55, 0.34, 1);
    rig.root.add(nameSprite);

    const bubbleMat = new THREE.SpriteMaterial({
      transparent: true,
      depthWrite: false,
      visible: false,
    });
    const bubbleSprite = new THREE.Sprite(bubbleMat);
    bubbleSprite.position.set(0, 2.46, 0);
    bubbleSprite.scale.set(1.85, 0.46, 1);
    rig.root.add(bubbleSprite);

    // Compact glowing hover-disc beneath online player when driving/flying so other players immediately spot rides
    const rideMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.7,
      roughness: 0.35,
      metalness: 0.45,
    });
    const rideBadge = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.76, 0.22, 16), rideMat);
    rideBadge.position.set(0, 0.14, 0);
    rideBadge.visible = Boolean(p.drivingKind);
    rig.root.add(rideBadge);

    group.add(rig.root);

    return {
      id: p.id,
      rig,
      nameSprite,
      nameMat,
      nameTex,
      bubbleSprite,
      bubbleMat,
      bubbleTex: null,
      bubbleExpiresAt: 0,
      rideBadge,
      rideMat,
      x: p.x,
      y: p.y,
      z: p.z,
      yaw: p.yaw,
      outfit: p.outfit,
      shoes: p.shoes,
      sunglasses: p.sunglasses,
      houseLevel: p.houseLevel,
      displayName: p.name,
      drivingKind: p.drivingKind,
    };
  };

  const showBubble = (playerId: string, text: string) => {
    const entry = entries.get(playerId);
    if (!entry) return;
    entry.bubbleTex?.dispose();
    const tex = createBubbleTexture(text);
    entry.bubbleTex = tex;
    entry.bubbleMat.map = tex;
    entry.bubbleMat.visible = true;
    entry.bubbleMat.needsUpdate = true;
    entry.bubbleExpiresAt = performance.now() + 4500;
  };

  const update = (players: OnlinePlayerPresence[], delta: number, elapsed: number) => {
    const activeIds = new Set<string>();
    const now = performance.now();

    for (let i = 0; i < players.length; i++) {
      const p = players[i];
      activeIds.add(p.id);
      let entry = entries.get(p.id);
      if (!entry) {
        entry = createEntry(p);
        entries.set(p.id, entry);
      }

      if (entry.outfit !== p.outfit) {
        entry.outfit = p.outfit;
        applyPurnimaOutfit(entry.rig, p.outfit);
      }
      if (entry.shoes !== p.shoes || entry.sunglasses !== p.sunglasses) {
        entry.shoes = p.shoes;
        entry.sunglasses = p.sunglasses;
        applyPurnimaAccessories(entry.rig, p.shoes, p.sunglasses);
      }
      if (entry.displayName !== p.name || entry.houseLevel !== p.houseLevel) {
        entry.displayName = p.name;
        entry.houseLevel = p.houseLevel;
        entry.nameTex.dispose();
        entry.nameTex = createNameTagTexture(p.name, p.houseLevel);
        entry.nameMat.map = entry.nameTex;
        entry.nameMat.needsUpdate = true;
      }

      const prevX = entry.x;
      const prevZ = entry.z;
      entry.x = THREE.MathUtils.damp(entry.x, p.x, 12, delta);
      entry.y = THREE.MathUtils.damp(entry.y, p.y, 12, delta);
      entry.z = THREE.MathUtils.damp(entry.z, p.z, 12, delta);

      let yDiff = p.yaw - entry.yaw;
      while (yDiff > Math.PI) yDiff -= Math.PI * 2;
      while (yDiff < -Math.PI) yDiff += Math.PI * 2;
      entry.yaw += yDiff * Math.min(1, delta * 12);

      entry.rig.root.position.set(entry.x, entry.y, entry.z);
      entry.rig.root.rotation.y = entry.yaw;

      const moveDist = Math.hypot(entry.x - prevX, entry.z - prevZ);
      const estSpeed = delta > 0.0001 ? moveDist / delta : 0;

      if (entry.drivingKind !== p.drivingKind) {
        entry.drivingKind = p.drivingKind;
        entry.rideBadge.visible = Boolean(p.drivingKind);
        if (p.drivingKind === 'plane' || p.drivingKind === 'helicopter') {
          entry.rideMat.color.setHex(0xf59e0b);
          entry.rideMat.emissive.setHex(0xd97706);
        } else {
          entry.rideMat.color.setHex(0x38bdf8);
          entry.rideMat.emissive.setHex(0x0284c7);
        }
      }

      const animAction =
        p.drivingKind !== null
          ? 'drive'
          : p.action === 'idle' && estSpeed > 0.65
            ? 'run'
            : p.action === 'idle' && estSpeed > 0.08
              ? 'walk'
              : p.action;
      animatePurnima(entry.rig, animAction, elapsed + (i * 0.7), estSpeed);

      if (entry.bubbleMat.visible && now > entry.bubbleExpiresAt) {
        entry.bubbleMat.visible = false;
      }
    }

    // Remove disconnected remote players cleanly
    entries.forEach((entry, id) => {
      if (!activeIds.has(id)) {
        group.remove(entry.rig.root);
        disposeCharacterEntry(entry);
        entries.delete(id);
      }
    });
  };

  const dispose = () => {
    entries.forEach((entry) => {
      group.remove(entry.rig.root);
      disposeCharacterEntry(entry);
    });
    entries.clear();
    scene.remove(group);
  };

  return {
    group,
    update,
    showBubble,
    dispose,
  };
}
