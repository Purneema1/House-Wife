import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  UmeshAnimMode,
  animatePurnima,
  animateUmesh,
  applyPurnimaOutfit,
  createPurnimaRig,
  createUmeshRig,
  setUmeshOutfit,
} from '../game/three/characters';
import {
  HouseWorldRefs,
  buildHouseWorld,
  getInteractiveStations,
} from '../game/three/house';
import { createMaterialLibrary } from '../game/three/materials';
import { updateOutdoorWorld } from '../game/three/outdoor';
import { animateAquarium, animateCarWheels } from '../game/three/pets';
import {
  GameState,
  InteractiveStation,
  MiniGameId,
  PurnimaAction,
  RoomId,
  StationId,
  WeatherType,
} from '../game/types';

export interface JoystickInput {
  dx: number;
  dy: number;
  active: boolean;
}

export interface MinimapSnapshot {
  purnimaX: number;
  purnimaZ: number;
  purnimaYaw: number;
  umeshX: number;
  umeshZ: number;
  umeshVisible: boolean;
  currentRoom: RoomId;
  targetX?: number;
  targetZ?: number;
}

export interface RoomDoorsState {
  bathroom: boolean;
  kitchen: boolean;
  bedroom: boolean;
  garden: boolean;
}

export type RoomCommand =
  | {
      type: 'open_and_enter' | 'exit_room';
      room: 'bathroom' | 'kitchen' | 'bedroom';
      targetAfter?: { x: number; z: number };
    }
  | {
      type: 'toggle_garden_gate';
    };

interface GameSceneProps {
  gameState: GameState;
  joystickRef: React.MutableRefObject<JoystickInput>;
  jumpTriggerRef: React.MutableRefObject<boolean>;
  autoWalkTargetRef: React.MutableRefObject<{
    x: number;
    z: number;
    targetRoom?: RoomId;
  } | null>;
  roomCommandRef: React.MutableRefObject<RoomCommand | null>;
  brushBurstRef: React.MutableRefObject<number>;
  pasteProgressRef: React.MutableRefObject<number>;
  liveStepCountRef: React.MutableRefObject<number>;
  liveChoreKindRef: React.MutableRefObject<MiniGameId | null>;
  cameraZoomCmdRef?: React.MutableRefObject<{ delta?: number; reset?: boolean } | null>;
  activeAction: PurnimaAction;
  highlightStationId: StationId | null;
  wardrobeOpen?: boolean;
  isPaused?: boolean;
  onNearStationChange: (station: InteractiveStation | null) => void;
  onRoomChange: (room: RoomId, doors: RoomDoorsState) => void;
  onInteractKey: () => void;
  onMinimapUpdate: (snap: MinimapSnapshot) => void;
}

const _camGoal = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _skyColor = new THREE.Color();
const _fogColor = new THREE.Color();
const _sunColor = new THREE.Color();
const _hemiSky = new THREE.Color();
const _hemiGround = new THREE.Color();
const _carPt = new THREE.Vector3();
const _carTan = new THREE.Vector3();

const HOME_TO_OFFICE_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(7.4, 0, 7.6),
    new THREE.Vector3(7.4, 0, 10.6),
    new THREE.Vector3(7.4, 0, 12.6),
    new THREE.Vector3(8.8, 0, 13.75),
    new THREE.Vector3(12.9, 0, 13.75),
    new THREE.Vector3(17.1, 0, 13.75),
    new THREE.Vector3(18.5, 0, 12.6),
    new THREE.Vector3(18.5, 0, 10.4),
    new THREE.Vector3(18.5, 0, 8.9),
  ],
  false,
  'centripetal'
);

const OFFICE_TO_HOME_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(18.5, 0, 8.9),
    new THREE.Vector3(18.5, 0, 11.2),
    new THREE.Vector3(18.5, 0, 12.8),
    new THREE.Vector3(17.1, 0, 13.75),
    new THREE.Vector3(12.9, 0, 13.75),
    new THREE.Vector3(8.8, 0, 13.75),
    new THREE.Vector3(7.4, 0, 12.8),
    new THREE.Vector3(7.4, 0, 10.6),
    new THREE.Vector3(7.4, 0, 7.6),
  ],
  false,
  'centripetal'
);

export function computeWeatherFromState(
  timeMinutes: number,
  mode: GameState['weatherMode']
): WeatherType {
  if (mode === 'rainy') return 'rainy';
  if (timeMinutes >= 1230 || timeMinutes < 340) return 'night';
  if ((timeMinutes >= 340 && timeMinutes < 430) || (timeMinutes >= 1050 && timeMinutes < 1230)) {
    return 'sunset';
  }
  return 'sunny';
}

function detectRoom(x: number, z: number, bounds: HouseWorldRefs['bounds']): RoomId {
  if (x < bounds.minX || x > bounds.maxX || z < bounds.minZ || z > bounds.maxZ) {
    return 'outdoor';
  }
  if (x >= -5.5 && x <= -2.3 && z >= -0.3 && z <= 3.6) return 'bathroom';
  if (x >= -5.5 && x <= -2.3 && z >= -4.2 && z < -0.3) return 'bedroom';
  if (x >= 2.0 && x <= 5.5 && z >= -4.2 && z <= -0.5) return 'kitchen';
  return 'living';
}

const _uWay = { x: 0, z: 0 };

function isInsideOffice(x: number, z: number): boolean {
  return x >= 15.35 && x <= 21.65 && z >= 1.65 && z <= 6.75;
}

function isInsideShop(x: number, z: number): boolean {
  return x >= -18.25 && x <= -12.95 && z >= 2.15 && z <= 7.05;
}

function isInsideCompound(x: number, z: number): boolean {
  return x > -12.15 && x < 11.25 && z > -7.0 && z < 9.92;
}

function getSurfaceFloorY(x: number, z: number, bounds: HouseWorldRefs['bounds']): number {
  if (detectRoom(x, z, bounds) !== 'outdoor') return 0.14;
  if (isInsideOffice(x, z) || isInsideShop(x, z)) return 0.14;
  return 0.0;
}

function computeUmeshWaypoint(
  curX: number,
  curZ: number,
  goalX: number,
  goalZ: number,
  bounds: HouseWorldRefs['bounds']
) {
  const curRoom = detectRoom(curX, curZ, bounds);
  const goalRoom = detectRoom(goalX, goalZ, bounds);

  // Route cleanly through Office glass entrance & around the executive desk without clipping!
  const curOffice = isInsideOffice(curX, curZ);
  const goalOffice = isInsideOffice(goalX, goalZ);
  if (curOffice && !goalOffice) {
    if (curZ < 4.9 && Math.abs(curX - 18.5) < 1.35) {
      _uWay.x = 16.75;
      _uWay.z = 4.25;
      return _uWay;
    }
    if (curZ < 6.75) {
      _uWay.x = 18.5;
      _uWay.z = 7.35;
      return _uWay;
    }
  }
  if (!curOffice && goalOffice) {
    if (curZ > 6.85) {
      _uWay.x = 18.5;
      _uWay.z = 6.25;
      return _uWay;
    }
    if (goalZ < 4.1 && curZ > 4.2 && Math.abs(curX - 18.5) < 1.35) {
      _uWay.x = 16.75;
      _uWay.z = 4.25;
      return _uWay;
    }
  }
  if (curOffice && goalOffice && goalZ < 4.1 && curZ > 4.2 && Math.abs(curX - 18.5) < 1.35) {
    _uWay.x = 16.75;
    _uWay.z = 3.85;
    return _uWay;
  }

  if (curRoom !== goalRoom) {
    // Exit current enclosed room through its doorway first
    if (curRoom === 'bedroom') {
      _uWay.x = -1.75;
      _uWay.z = -2.3;
      return _uWay;
    }
    if (curRoom === 'kitchen') {
      _uWay.x = 3.2;
      _uWay.z = 0.05;
      return _uWay;
    }
    if (curRoom === 'bathroom') {
      _uWay.x = -1.75;
      _uWay.z = 1.65;
      return _uWay;
    }

    // Crossing between yard and house always goes through Front Door (0, bounds.maxZ)
    if (curRoom === 'outdoor' && goalRoom !== 'outdoor') {
      if (!isInsideCompound(curX, curZ)) {
        _uWay.x = 0;
        _uWay.z = 9.15;
        return _uWay;
      }
      if (curZ > bounds.maxZ + 0.15 && Math.abs(curX) > 0.6) {
        _uWay.x = 0;
        _uWay.z = bounds.maxZ + 0.75;
        return _uWay;
      }
      _uWay.x = 0;
      _uWay.z = bounds.maxZ - 0.65;
      return _uWay;
    }
    if (curRoom !== 'outdoor' && goalRoom === 'outdoor') {
      _uWay.x = 0;
      _uWay.z = bounds.maxZ + 0.75;
      return _uWay;
    }

    // Entering an enclosed room from Living Hall via its doorway
    if (goalRoom === 'bedroom') {
      if (Math.hypot(curX - -1.85, curZ - -2.3) > 0.5) {
        _uWay.x = -1.85;
        _uWay.z = -2.3;
        return _uWay;
      }
      _uWay.x = -2.85;
      _uWay.z = -2.3;
      return _uWay;
    }
    if (goalRoom === 'kitchen') {
      if (Math.hypot(curX - 3.2, curZ - 0.0) > 0.5) {
        _uWay.x = 3.2;
        _uWay.z = 0.0;
        return _uWay;
      }
      _uWay.x = 3.2;
      _uWay.z = -1.1;
      return _uWay;
    }
    if (goalRoom === 'bathroom') {
      if (Math.hypot(curX - -1.85, curZ - 1.65) > 0.5) {
        _uWay.x = -1.85;
        _uWay.z = 1.65;
        return _uWay;
      }
      _uWay.x = -2.85;
      _uWay.z = 1.65;
      return _uWay;
    }
  }

  _uWay.x = goalX;
  _uWay.z = goalZ;
  return _uWay;
}

export const GameScene: React.FC<GameSceneProps> = ({
  gameState,
  joystickRef,
  jumpTriggerRef,
  autoWalkTargetRef,
  roomCommandRef,
  brushBurstRef,
  pasteProgressRef,
  liveStepCountRef,
  liveChoreKindRef,
  cameraZoomCmdRef,
  activeAction,
  highlightStationId,
  wardrobeOpen = false,
  isPaused = false,
  onNearStationChange,
  onRoomChange,
  onInteractKey,
  onMinimapUpdate,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef(gameState);
  stateRef.current = gameState;

  const actionRef = useRef(activeAction);
  actionRef.current = activeAction;

  const highlightRef = useRef(highlightStationId);
  highlightRef.current = highlightStationId;

  const wardrobeOpenRef = useRef(wardrobeOpen);
  wardrobeOpenRef.current = wardrobeOpen;

  const pausedRef = useRef(isPaused);
  pausedRef.current = isPaused;

  const nearCallbackRef = useRef(onNearStationChange);
  nearCallbackRef.current = onNearStationChange;

  const roomCallbackRef = useRef(onRoomChange);
  roomCallbackRef.current = onRoomChange;

  const interactCallbackRef = useRef(onInteractKey);
  interactCallbackRef.current = onInteractKey;

  const minimapCallbackRef = useRef(onMinimapUpdate);
  minimapCallbackRef.current = onMinimapUpdate;

  const worldKey = `${gameState.level}|${gameState.ownedItems.slice().sort().join(',')}|${gameState.dirtSpotsRemaining}`;
  const worldKeyRef = useRef(worldKey);
  const rebuildFlagRef = useRef(false);

  if (worldKeyRef.current !== worldKey) {
    worldKeyRef.current = worldKey;
    rebuildFlagRef.current = true;
  }

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb);
    scene.fog = new THREE.Fog(0x87ceeb, 26, 72);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const initAspect = container.clientWidth / Math.max(1, container.clientHeight);
    const computeFovForAspect = (asp: number, wide = false) => {
      const base = asp < 1.0 ? THREE.MathUtils.clamp(54 + (1.0 - asp) * 28, 54, 69) : 54;
      return wide ? Math.min(78, base + 10) : base;
    };

    const camera = new THREE.PerspectiveCamera(
      computeFovForAspect(initAspect, Boolean(stateRef.current.settings.wideFov)),
      initAspect,
      0.1,
      140
    );

    const hemiLight = new THREE.HemisphereLight(0xbbe8ff, 0x5c7c48, 0.72);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff1d6, 1.45);
    sunLight.position.set(16, 24, 14);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(isSoftwareGl ? 512 : 1024, isSoftwareGl ? 512 : 1024);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 65;
    sunLight.shadow.camera.left = -18;
    sunLight.shadow.camera.right = 18;
    sunLight.shadow.camera.top = 18;
    sunLight.shadow.camera.bottom = -18;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.35);
    rimLight.position.set(-14, 10, -16);
    scene.add(rimLight);

    const mats = createMaterialLibrary(renderer.capabilities.getMaxAnisotropy(), isSoftwareGl);
    let worldRefs: HouseWorldRefs = buildHouseWorld(
      stateRef.current.level,
      stateRef.current.ownedItems,
      stateRef.current.dirtSpotsRemaining,
      mats,
      isSoftwareGl
    );
    scene.add(worldRefs.root);

    const purnima = createPurnimaRig();
    purnima.root.position.set(0, 0.14, 1.4);
    applyPurnimaOutfit(purnima, stateRef.current.equippedOutfit);
    scene.add(purnima.root);

    const umesh = createUmeshRig();
    umesh.root.position.set(2.2, 0.14, 1.35);
    scene.add(umesh.root);

    const shadowDiscMat = new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    const pShadow = new THREE.Mesh(new THREE.CircleGeometry(0.38, 16), shadowDiscMat);
    pShadow.rotation.x = -Math.PI / 2;
    pShadow.position.y = 0.16;
    scene.add(pShadow);

    const beaconGeo = new THREE.RingGeometry(0.45, 0.62, 24);
    beaconGeo.rotateX(-Math.PI / 2);
    const beaconMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    });
    const beaconRing = new THREE.Mesh(beaconGeo, beaconMat);
    beaconRing.position.y = 0.18;
    beaconRing.visible = false;
    scene.add(beaconRing);

    const rainCount = 450;
    const rainPositions = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      rainPositions[i * 3] = (Math.random() - 0.5) * 34;
      rainPositions[i * 3 + 1] = Math.random() * 14;
      rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 34;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
    const rainMat = new THREE.PointsMaterial({
      color: 0xcbd5e1,
      size: 0.14,
      transparent: true,
      opacity: 0.72,
    });
    const rainPoints = new THREE.Points(rainGeo, rainMat);
    rainPoints.visible = false;
    scene.add(rainPoints);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let camYaw = 0;
    let camPitch = 0.5;
    let camZoom = 1.0;
    let camZoomSmooth = 1.0;

    const keys: Record<string, boolean> = {};
    const onKeyDown = (e: KeyboardEvent) => {
      keys[e.code] = true;
      if (e.code === 'Space') jumpTriggerRef.current = true;
      if (e.code === 'KeyE') interactCallbackRef.current();
      if (e.code === 'Equal' || e.code === 'NumpadAdd') {
        camZoom = THREE.MathUtils.clamp(camZoom * 0.85, 0.22, 1.95);
      }
      if (e.code === 'Minus' || e.code === 'NumpadSubtract') {
        camZoom = THREE.MathUtils.clamp(camZoom * 1.18, 0.22, 1.95);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const activePointers = new Map<number, { x: number; y: number }>();
    let dragPointerId: number | null = null;
    let lastDragX = 0;
    let lastDragY = 0;
    let lastPinchDist: number | null = null;

    const getPinchDistance = () => {
      const pts = Array.from(activePointers.values());
      if (pts.length < 2) return null;
      return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    };

    const canvasEl = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size >= 2) {
        dragPointerId = null;
        lastPinchDist = getPinchDistance();
      } else {
        dragPointerId = e.pointerId;
        lastDragX = e.clientX;
        lastDragY = e.clientY;
        lastPinchDist = null;
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!activePointers.has(e.pointerId)) return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointers.size >= 2) {
        const dist = getPinchDistance();
        if (dist !== null && lastPinchDist !== null && dist > 8) {
          const ratio = lastPinchDist / dist;
          camZoom = THREE.MathUtils.clamp(camZoom * ratio, 0.22, 1.95);
        }
        lastPinchDist = dist;
        return;
      }

      if (e.pointerId !== dragPointerId) return;
      const sens = 0.006 * (stateRef.current.settings.cameraSensitivity || 1);
      const dx = e.clientX - lastDragX;
      const dy = e.clientY - lastDragY;
      lastDragX = e.clientX;
      lastDragY = e.clientY;
      // Full 360-degree continuous horizontal orbit + comfortable vertical pitch (eye-level to aerial)
      camYaw -= dx * sens;
      camPitch = THREE.MathUtils.clamp(camPitch + dy * sens * 0.72, 0.08, 1.24);
    };
    const onPointerUp = (e: PointerEvent) => {
      activePointers.delete(e.pointerId);
      lastPinchDist = null;
      if (activePointers.size === 1) {
        const [remainId, pt] = activePointers.entries().next().value as [
          number,
          { x: number; y: number },
        ];
        dragPointerId = remainId;
        lastDragX = pt.x;
        lastDragY = pt.y;
      } else if (activePointers.size === 0) {
        dragPointerId = null;
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      camZoom = THREE.MathUtils.clamp(camZoom * Math.exp(e.deltaY * 0.0014), 0.22, 1.95);
    };
    canvasEl.addEventListener('pointerdown', onPointerDown);
    canvasEl.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      const asp = w / h;
      camera.aspect = asp;
      camera.fov = computeFovForAspect(asp, Boolean(stateRef.current.settings.wideFov));
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    resizeObserver?.observe(container);

    const pPos = { x: 0, y: 0.14, z: 1.4, yaw: Math.PI };
    const startMins = stateRef.current.timeMinutes;
    const uPos = {
      x: startMins >= 360 && startMins < 440 ? -2.95 : startMins >= 1320 || startMins < 360 ? -4.35 : 2.45,
      y: startMins >= 1320 || startMins < 360 ? 0.45 : 0.14,
      z: startMins >= 360 && startMins < 440 ? -2.45 : startMins >= 1320 || startMins < 360 ? -3.02 : 1.35,
      yaw: 0,
    };
    let jumpVel = 0;
    const doorsOpen: RoomDoorsState = {
      bathroom: false,
      kitchen: false,
      bedroom: false,
      garden: false,
    };
    const doorAngles = {
      bathroom: 0,
      kitchen: 0,
      bedroom: 0,
      wardrobe: 0,
      front: 0,
      gardenGate: 0,
      drivewayGate: 0,
    };
    let gateWasCrossed = false;
    let currentRoom: RoomId = 'living';
    let lastReportedRoom: RoomId = 'living';
    let brushAnimPhase = 0;
    let lastNearId: string | null = null;
    let lastOutfit = stateRef.current.equippedOutfit;
    let lastQuality = stateRef.current.settings.displayQuality;
    let lastWideFov = Boolean(stateRef.current.settings.wideFov);
    let wasLiveChore = false;
    let minimapTimer = 0;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let disposed = false;
    let smoothMins = startMins;
    let lastDiscreteMins = startMins;
    const smoothCarPos = {
      x: startMins >= 560 && startMins < 1096 ? 18.5 : 7.4,
      z: startMins >= 560 && startMins < 1096 ? 8.9 : 7.6,
      yaw: startMins >= 560 && startMins < 1096 ? Math.PI : 0,
    };

    const clock = new THREE.Clock();

    function applyRoomWallCollisions(prevX: number, prevZ: number, nextX: number, nextZ: number) {
      let x = nextX;
      let z = nextZ;
      const r = 0.34;
      const b = worldRefs.bounds;
      const prevRoom = detectRoom(prevX, prevZ, b);

      // Strict containment inside enclosed rooms: ONLY allow exiting through an OPEN doorway!
      if (prevRoom === 'bathroom') {
        x = Math.max(-5.5 + r, x);
        z = THREE.MathUtils.clamp(z, -0.3 + r, 3.6 - r);
        const atOpenBathDoor =
          (doorsOpen.bathroom || pPos.x >= -2.95) && z >= 1.22 && z <= 2.08;
        if (!atOpenBathDoor) {
          x = Math.min(-2.3 - r, x);
        }
        return { x, z };
      }

      if (prevRoom === 'bedroom') {
        x = Math.max(-5.5 + r, x);
        z = THREE.MathUtils.clamp(z, -4.2 + r, -0.3 - r);
        const atOpenBedDoor = doorsOpen.bedroom && z >= -2.72 && z <= -1.86;
        if (!atOpenBedDoor) {
          x = Math.min(-2.3 - r, x);
        }
        return { x, z };
      }

      if (prevRoom === 'kitchen') {
        x = THREE.MathUtils.clamp(x, 2.0 + r, 5.5 - r);
        z = Math.max(-4.2 + r, z);
        const atOpenKitchenDoor = doorsOpen.kitchen && x >= 2.75 && x <= 3.65;
        if (!atOpenKitchenDoor) {
          z = Math.min(-0.5 - r, z);
        }
        return { x, z };
      }

      if (prevRoom === 'living') {
        // Exterior perimeter walls: West, East, North are always solid
        x = THREE.MathUtils.clamp(x, b.minX + r, b.maxX - r);
        z = Math.max(b.minZ + r, z);

        // Exterior South wall: exit to outdoor ONLY through Front Door [-0.52 .. 0.52]
        const atFrontDoor = x >= -0.52 && x <= 0.52;
        if (!atFrontDoor) {
          z = Math.min(b.maxZ - r, z);
        }

        // Prevent entering Bathroom from Living Hall unless its door is open and aligned
        if (z > -0.3 - r && z < 3.6 + r && x < -2.3 + r && prevX >= -2.3) {
          const atOpenBathDoor = doorsOpen.bathroom && z >= 1.22 && z <= 2.08;
          if (!atOpenBathDoor) {
            x = Math.max(-2.3 + r, x);
          }
        }
        // Prevent entering Bathroom from South/North exterior side if Lv3-5 hall wraps around it
        if (x < -2.3 && x > -5.5 - r) {
          if (prevZ >= 3.6 && z < 3.6 + r) z = 3.6 + r;
        }
        if (x < -2.3 && x > -5.5 - r) {
          if (prevX <= -5.5 && x > -5.5 - r) x = -5.5 - r;
        }

        // Prevent entering Bedroom from Living Hall unless its door is open and aligned
        if (z < -0.3 + r && z > -4.2 - r && x < -2.3 + r && prevX >= -2.3) {
          const atOpenBedDoor = doorsOpen.bedroom && z >= -2.72 && z <= -1.86;
          if (!atOpenBedDoor) {
            x = Math.max(-2.3 + r, x);
          }
        }

        // Prevent entering Kitchen from Living Hall unless its door is open and aligned
        if (x > 2.0 - r && x < 5.5 + r && z < -0.5 + r) {
          if (prevX <= 2.0 && x > 2.0 - r) {
            x = 2.0 - r;
          } else if (prevZ >= -0.5 && z < -0.5 + r) {
            const atOpenKitchenDoor = doorsOpen.kitchen && x >= 2.75 && x <= 3.65;
            if (!atOpenKitchenDoor) {
              z = -0.5 + r;
            }
          }
        }

        return { x, z };
      }

      // Outdoor: block walking into house walls EXCEPT through Front Door [-0.52 .. 0.52] at z = b.maxZ
      if (x > b.minX - r && x < b.maxX + r && z > b.minZ - r && z < b.maxZ + r) {
        const atFrontDoor = x >= -0.52 && x <= 0.52 && prevZ >= b.maxZ - 0.1;
        if (!atFrontDoor) {
          if (prevZ >= b.maxZ) z = Math.max(b.maxZ + r, z);
          else if (prevZ <= b.minZ) z = Math.min(b.minZ - r, z);
          else if (prevX <= b.minX) x = Math.min(b.minX - r, x);
          else if (prevX >= b.maxX) x = Math.max(b.maxX + r, x);
        }
      }

      // Enclosed Garden Gate Check: ONLY allow crossing z = 9.92 inside compound through OPEN Main Garden Gate!
      if (x > -12.15 - r && x < 11.25 + r) {
        const atOpenGardenGate = doorsOpen.garden && x >= -0.95 && x <= 0.95;
        if (prevZ <= 9.92 && z > 9.92 - r && !atOpenGardenGate) {
          z = Math.min(9.92 - r, z);
        } else if (prevZ >= 9.92 && z < 9.92 + r && !atOpenGardenGate) {
          z = Math.max(9.92 + r, z);
        }
      }

      return { x, z };
    }

    const _colOut = { x: 0, z: 0 };
    function resolveObstacleCollisions(x: number, z: number) {
      let cxPos = x;
      let czPos = z;
      const pr = 0.24;
      const obstacles = worldRefs.obstacles;
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < obstacles.length; i++) {
          const ob = obstacles[i];
          const closestX = THREE.MathUtils.clamp(cxPos, ob.minX, ob.maxX);
          const closestZ = THREE.MathUtils.clamp(czPos, ob.minZ, ob.maxZ);
          const dx = cxPos - closestX;
          const dz = czPos - closestZ;
          const distSq = dx * dx + dz * dz;
          if (distSq < pr * pr) {
            if (distSq > 1e-6) {
              const dist = Math.sqrt(distSq);
              const push = pr - dist;
              cxPos += (dx / dist) * push;
              czPos += (dz / dist) * push;
            } else {
              const dLeft = Math.abs(cxPos - ob.minX);
              const dRight = Math.abs(ob.maxX - cxPos);
              const dTop = Math.abs(czPos - ob.minZ);
              const dBot = Math.abs(ob.maxZ - czPos);
              const m = Math.min(dLeft, dRight, dTop, dBot);
              if (m === dLeft) cxPos = ob.minX - pr;
              else if (m === dRight) cxPos = ob.maxX + pr;
              else if (m === dTop) czPos = ob.minZ - pr;
              else czPos = ob.maxZ + pr;
            }
          }
        }
      }
      _colOut.x = cxPos;
      _colOut.z = czPos;
      return _colOut;
    }

    function updateLightingForTime(minutes: number, weather: WeatherType) {
      const isRain = weather === 'rainy';
      const hour = minutes / 60;

      if (hour >= 20.5 || hour < 5.5) {
        _skyColor.setHex(0x0f172a);
        _sunColor.setHex(0x93c5fd);
        sunLight.intensity = 0.45;
        sunLight.position.set(-10, 18, -8);
        hemiLight.intensity = 0.42;
        _hemiSky.setHex(0x334155);
        _hemiGround.setHex(0x1e293b);
        worldRefs.indoorLights.forEach((l) => (l.intensity = 2.6));
      } else if (hour >= 5.5 && hour < 7.2) {
        _skyColor.setHex(isRain ? 0x64748b : 0xfdba74);
        _sunColor.setHex(0xfb923c);
        sunLight.intensity = isRain ? 0.75 : 1.25;
        sunLight.position.set(22, 10, 8);
        hemiLight.intensity = 0.65;
        _hemiSky.setHex(0xfde68a);
        _hemiGround.setHex(0x5c7c48);
        worldRefs.indoorLights.forEach((l) => (l.intensity = 1.25));
      } else if (hour >= 17.5 && hour < 20.5) {
        _skyColor.setHex(isRain ? 0x475569 : 0xf97316);
        _sunColor.setHex(0xfb7185);
        sunLight.intensity = isRain ? 0.7 : 1.2;
        sunLight.position.set(-20, 9, 10);
        hemiLight.intensity = 0.58;
        _hemiSky.setHex(0xfda4af);
        _hemiGround.setHex(0x4d5e3c);
        worldRefs.indoorLights.forEach((l) => (l.intensity = 1.9));
      } else {
        _skyColor.setHex(isRain ? 0x64748b : 0x7dd3fc);
        _sunColor.setHex(isRain ? 0xcbd5e1 : 0xfff4d6);
        sunLight.intensity = isRain ? 0.85 : 1.5;
        sunLight.position.set(14, 24, 14);
        hemiLight.intensity = isRain ? 0.58 : 0.76;
        _hemiSky.setHex(isRain ? 0x94a3b8 : 0xbbe8ff);
        _hemiGround.setHex(0x5c7c48);
        worldRefs.indoorLights.forEach((l) => (l.intensity = 1.0));
      }

      _fogColor.copy(_skyColor);
      (scene.background as THREE.Color).lerp(_skyColor, 0.08);
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.color.lerp(_fogColor, 0.08);
      }
      sunLight.color.lerp(_sunColor, 0.08);
      hemiLight.color.lerp(_hemiSky, 0.08);
      hemiLight.groundColor.lerp(_hemiGround, 0.08);
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const delta = Math.min(0.08, Math.max(0.001, (now - lastTime) / 1000 || clock.getDelta()));
      lastTime = now;
      elapsed += delta;

      const gs = stateRef.current;

      if (rebuildFlagRef.current) {
        rebuildFlagRef.current = false;
        worldRefs.dispose();
        scene.remove(worldRefs.root);
        worldRefs = buildHouseWorld(
          gs.level,
          gs.ownedItems,
          gs.dirtSpotsRemaining,
          mats,
          isSoftwareGl
        );
        scene.add(worldRefs.root);
      }

      if (lastOutfit !== gs.equippedOutfit) {
        lastOutfit = gs.equippedOutfit;
        applyPurnimaOutfit(purnima, gs.equippedOutfit);
      }

      if (lastQuality !== gs.settings.displayQuality) {
        lastQuality = gs.settings.displayQuality;
        if (!isSoftwareGl) {
          renderer.setPixelRatio(
            lastQuality === 'high' ? Math.min(window.devicePixelRatio, 2) : 1
          );
          renderer.shadowMap.enabled = lastQuality === 'high';
          sunLight.castShadow = lastQuality === 'high';
        }
      }

      const wideFovNow = Boolean(gs.settings.wideFov);
      if (lastWideFov !== wideFovNow) {
        lastWideFov = wideFovNow;
        camera.fov = computeFovForAspect(camera.aspect, wideFovNow);
        camera.updateProjectionMatrix();
      }

      worldRefs.ceilingFan.rotation.y += delta * 2.4;

      // Update Real-Time Analog & Digital Wall Clocks cleanly from live system time
      const liveWallDate = new Date();
      const secFloat = liveWallDate.getSeconds() + liveWallDate.getMilliseconds() / 1000;
      const minFloat = liveWallDate.getMinutes() + secFloat / 60;
      const hrFloat = (liveWallDate.getHours() % 12) + minFloat / 60;
      worldRefs.clockHourPivot.rotation.z = -(hrFloat / 12) * Math.PI * 2;
      worldRefs.clockMinutePivot.rotation.z = -(minFloat / 60) * Math.PI * 2;
      worldRefs.clockSecondPivot.rotation.z = -(secFloat / 60) * Math.PI * 2;
      worldRefs.updateDigitalClock(liveWallDate);

      // Maintain 60fps continuous clock interpolation so car motion & lighting glide smoothly
      if (gs.timeMinutes !== lastDiscreteMins) {
        const diff = gs.timeMinutes - lastDiscreteMins;
        if (Math.abs(diff) > 6 || diff < 0) {
          smoothMins = gs.timeMinutes;
        } else {
          smoothMins = THREE.MathUtils.lerp(smoothMins, gs.timeMinutes, 0.45);
        }
        lastDiscreteMins = gs.timeMinutes;
      }
      if (gs.started && !pausedRef.current) {
        const maxAhead = lastDiscreteMins + gs.settings.daySpeed * 1.02;
        smoothMins = Math.min(maxAhead, smoothMins + gs.settings.daySpeed * delta);
      }

      // Process explicit Room / Garden Gate commands from UI Interact button
      if (roomCommandRef.current) {
        const cmd = roomCommandRef.current;
        roomCommandRef.current = null;
        if (cmd.type === 'toggle_garden_gate') {
          doorsOpen.garden = !doorsOpen.garden;
          gateWasCrossed = false;
          roomCallbackRef.current(currentRoom, { ...doorsOpen });
        } else if (cmd.type === 'open_and_enter') {
          if (cmd.room === 'bathroom') {
            // Auto-close bathroom door right behind Purnima after entering!
            doorsOpen.bathroom = false;
            doorAngles.bathroom = -1.42;
            pPos.x = -3.45;
            pPos.z = 1.68;
            pPos.yaw = -Math.PI / 2;
          } else {
            doorsOpen[cmd.room] = true;
            if (cmd.room === 'kitchen') {
              pPos.x = 3.2;
              pPos.z = -1.05;
              pPos.yaw = Math.PI;
            } else if (cmd.room === 'bedroom') {
              pPos.x = -2.72;
              pPos.z = -2.15;
              pPos.yaw = -Math.PI / 2;
            }
          }
          if (cmd.targetAfter) {
            autoWalkTargetRef.current = { x: cmd.targetAfter.x, z: cmd.targetAfter.z };
          }
        } else if (cmd.type === 'exit_room') {
          doorsOpen[cmd.room] = false;
          if (cmd.room === 'bathroom') {
            pPos.x = -1.7;
            pPos.z = 1.65;
            pPos.yaw = Math.PI / 2;
          } else if (cmd.room === 'kitchen') {
            pPos.x = 3.2;
            pPos.z = 0.15;
            pPos.yaw = 0;
          } else if (cmd.room === 'bedroom') {
            pPos.x = -1.7;
            pPos.z = -2.3;
            pPos.yaw = Math.PI / 2;
          }
        }
      }

      const isApplyingPaste = actionRef.current === 'applyToothpaste';
      const isBrushingOrWashing =
        isApplyingPaste ||
        actionRef.current === 'brush' ||
        actionRef.current === 'washFace';
      const isKitchenSinkChore = actionRef.current === 'washDishes';
      const isKitchenStoveChore = actionRef.current === 'cook';
      const isWashClothesChore = actionRef.current === 'washClothes';
      const isFoldClothesChore = actionRef.current === 'foldClothes';
      const isTikTokChore = actionRef.current === 'tiktok';
      const isVacuumChore = actionRef.current === 'clean';
      const isEatChore = actionRef.current === 'eat';
      const isWatchTVChore = actionRef.current === 'watchTV';
      const isFeedFishChore = actionRef.current === 'feedFish';
      const isOfficeWorkChore = liveChoreKindRef.current === 'umesh_office';
      const isLiveChore =
        isBrushingOrWashing ||
        isKitchenSinkChore ||
        isKitchenStoveChore ||
        isWashClothesChore ||
        isFoldClothesChore ||
        isTikTokChore ||
        isVacuumChore ||
        isEatChore ||
        isWatchTVChore ||
        isFeedFishChore ||
        isOfficeWorkChore;

      // 1. Movement Input
      let moveX = joystickRef.current.active ? joystickRef.current.dx : 0;
      let moveZ = joystickRef.current.active ? joystickRef.current.dy : 0;

      if (keys['KeyW'] || keys['ArrowUp']) moveZ -= 1;
      if (keys['KeyS'] || keys['ArrowDown']) moveZ += 1;
      if (keys['KeyA'] || keys['ArrowLeft']) moveX -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) moveX += 1;

      const hasManualInput = !isLiveChore && Math.hypot(moveX, moveZ) > 0.08;
      let nextX = pPos.x;
      let nextZ = pPos.z;
      let speedMag = 0;

      if (isBrushingOrWashing) {
        doorsOpen.bathroom = false;
        nextX = THREE.MathUtils.damp(pPos.x, -4.3, 8, delta);
        nextZ = THREE.MathUtils.damp(pPos.z, 1.75, 8, delta);
        pPos.yaw = -Math.PI / 2;
      } else if (isKitchenSinkChore) {
        doorsOpen.kitchen = true;
        nextX = THREE.MathUtils.damp(pPos.x, 2.65, 8, delta);
        nextZ = THREE.MathUtils.damp(pPos.z, -2.84, 8, delta);
        pPos.yaw = Math.PI;
      } else if (isKitchenStoveChore) {
        doorsOpen.kitchen = true;
        const targetX = liveChoreKindRef.current === 'pack_tiffin' ? 3.45 : 3.88;
        nextX = THREE.MathUtils.damp(pPos.x, targetX, 8, delta);
        nextZ = THREE.MathUtils.damp(pPos.z, -2.84, 8, delta);
        pPos.yaw = Math.PI;
      } else if (isWashClothesChore) {
        doorsOpen.bathroom = false;
        doorsOpen.kitchen = false;
        doorsOpen.bedroom = false;
        nextX = THREE.MathUtils.damp(
          pPos.x,
          liveStepCountRef.current === 1 ? -1.46 : -1.25,
          8,
          delta
        );
        nextZ = THREE.MathUtils.damp(pPos.z, 2.02, 8, delta);
        pPos.yaw = 0;
      } else if (isFoldClothesChore) {
        doorsOpen.bathroom = false;
        doorsOpen.kitchen = false;
        doorsOpen.bedroom = false;
        nextX = THREE.MathUtils.damp(pPos.x, -0.56, 8, delta);
        nextZ = THREE.MathUtils.damp(pPos.z, 2.02, 8, delta);
        pPos.yaw = 0.3;
      } else if (isTikTokChore) {
        doorsOpen.bathroom = false;
        doorsOpen.kitchen = false;
        doorsOpen.bedroom = false;
        nextX = THREE.MathUtils.damp(pPos.x, 1.35, 8, delta);
        nextZ = THREE.MathUtils.damp(pPos.z, 1.48, 8, delta);
        pPos.yaw = 0;
      } else if (isVacuumChore) {
        doorsOpen.bathroom = false;
        doorsOpen.kitchen = false;
        doorsOpen.bedroom = false;
        const spotIdx = Math.min(liveStepCountRef.current, worldRefs.dirtCoords.length - 1);
        const [sx, sz] = worldRefs.dirtCoords[spotIdx];
        nextX = THREE.MathUtils.damp(pPos.x, sx - 0.1, 7, delta);
        nextZ = THREE.MathUtils.damp(pPos.z, sz - 0.66, 7, delta);
        pPos.yaw = 0;
      } else if (isEatChore) {
        doorsOpen.bathroom = false;
        doorsOpen.kitchen = false;
        doorsOpen.bedroom = false;
        nextX = THREE.MathUtils.damp(pPos.x, 4.46, 8, delta);
        nextZ = THREE.MathUtils.damp(pPos.z, 1.35, 8, delta);
        pPos.yaw = -Math.PI / 2;
      } else if (isWatchTVChore) {
        doorsOpen.bathroom = false;
        doorsOpen.kitchen = false;
        doorsOpen.bedroom = false;
        nextX = THREE.MathUtils.damp(pPos.x, -0.62, 8, delta);
        nextZ = THREE.MathUtils.damp(pPos.z, -1.2, 8, delta);
        pPos.yaw = Math.PI;
      } else if (isFeedFishChore) {
        doorsOpen.bathroom = false;
        doorsOpen.kitchen = false;
        doorsOpen.bedroom = false;
        nextX = THREE.MathUtils.damp(pPos.x, -1.45, 8, delta);
        nextZ = THREE.MathUtils.damp(pPos.z, -2.84, 8, delta);
        pPos.yaw = Math.PI;
      } else if (hasManualInput) {
        autoWalkTargetRef.current = null;
        const len = Math.hypot(moveX, moveZ);
        const nx = moveX / Math.max(1, len);
        const nz = moveZ / Math.max(1, len);
        speedMag = Math.min(1, len);

        const sinY = Math.sin(camYaw);
        const cosY = Math.cos(camYaw);
        const worldDX = nx * cosY + nz * sinY;
        const worldDZ = -nx * sinY + nz * cosY;

        const walkSpeed = speedMag > 0.75 ? 4.5 : 3.2;
        nextX += worldDX * walkSpeed * delta;
        nextZ += worldDZ * walkSpeed * delta;

        const targetYaw = Math.atan2(worldDX, worldDZ);
        let diff = targetYaw - pPos.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        pPos.yaw += diff * Math.min(1, delta * 12);
      } else if (autoWalkTargetRef.current) {
        const goal = autoWalkTargetRef.current;
        const targetIsOutdoor = goal.targetRoom === 'outdoor';
        const currentlyOutdoor = currentRoom === 'outdoor';
        const currentlyInCompound = isInsideCompound(pPos.x, pPos.z);
        const targetInCompound = isInsideCompound(goal.x, goal.z);

        // 1. If inside an enclosed room and going elsewhere, step out through its doorway first
        if (
          (currentRoom === 'bathroom' ||
            currentRoom === 'kitchen' ||
            currentRoom === 'bedroom') &&
          goal.targetRoom &&
          goal.targetRoom !== currentRoom
        ) {
          roomCommandRef.current = { type: 'exit_room', room: currentRoom };
        } else if (!currentlyInCompound && targetInCompound) {
          // 2a. Outside the garden gate heading into yard/house -> always pass through Main Garden Gate!
          if (Math.hypot(pPos.x - 0, pPos.z - 9.92) < 1.75 && !doorsOpen.garden) {
            doorsOpen.garden = true;
            gateWasCrossed = false;
            roomCallbackRef.current(currentRoom, { ...doorsOpen });
          }
          const dxG = 0 - pPos.x;
          const dzG = 9.1 - pPos.z;
          const ang = Math.atan2(dxG, dzG);
          nextX += Math.sin(ang) * 3.8 * delta;
          nextZ += Math.cos(ang) * 3.8 * delta;
          pPos.yaw = ang;
          speedMag = 0.8;
        } else if (currentlyOutdoor !== targetIsOutdoor && goal.targetRoom) {
          // 2b. Crossing between house and yard always goes through the Front Door!
          const frontGoalZ = currentlyOutdoor
            ? worldRefs.bounds.maxZ - 0.7
            : worldRefs.bounds.maxZ + 0.75;
          const dxF = 0 - pPos.x;
          const dzF = frontGoalZ - pPos.z;
          const ang = Math.atan2(dxF, dzF);
          nextX += Math.sin(ang) * 3.8 * delta;
          nextZ += Math.cos(ang) * 3.8 * delta;
          pPos.yaw = ang;
          speedMag = 0.8;
        } else if (currentlyInCompound && !targetInCompound) {
          // 2c. Inside yard heading out to Street, Shop, or Office -> always exit via Main Garden Gate!
          if (Math.hypot(pPos.x - 0, pPos.z - 9.92) < 1.75 && !doorsOpen.garden) {
            doorsOpen.garden = true;
            gateWasCrossed = false;
            roomCallbackRef.current(currentRoom, { ...doorsOpen });
          }
          const dxG = 0 - pPos.x;
          const dzG = 10.68 - pPos.z;
          const ang = Math.atan2(dxG, dzG);
          nextX += Math.sin(ang) * 3.8 * delta;
          nextZ += Math.cos(ang) * 3.8 * delta;
          pPos.yaw = ang;
          speedMag = 0.8;
        } else if (
          currentRoom === 'living' &&
          (goal.targetRoom === 'bathroom' ||
            goal.targetRoom === 'kitchen' ||
            goal.targetRoom === 'bedroom')
        ) {
          // 3. Entering an enclosed room from Living Hall goes via its doorway
          const targetEnclosedRoom = goal.targetRoom;
          const doorPos =
            targetEnclosedRoom === 'bathroom'
              ? { x: -1.85, z: 1.65 }
              : targetEnclosedRoom === 'kitchen'
                ? { x: 3.2, z: -0.05 }
                : { x: -1.85, z: -2.3 };
          const dxD = doorPos.x - pPos.x;
          const dzD = doorPos.z - pPos.z;
          const distD = Math.hypot(dxD, dzD);
          if (distD < 0.7) {
            roomCommandRef.current = {
              type: 'open_and_enter',
              room: targetEnclosedRoom,
              targetAfter: { x: goal.x, z: goal.z },
            };
          } else {
            const ang = Math.atan2(dxD, dzD);
            nextX += Math.sin(ang) * 3.8 * delta;
            nextZ += Math.cos(ang) * 3.8 * delta;
            pPos.yaw = ang;
            speedMag = 0.8;
          }
        } else {
          const tx = goal.x - pPos.x;
          const tz = goal.z - pPos.z;
          const dist = Math.hypot(tx, tz);
          if (dist < 0.65) {
            autoWalkTargetRef.current = null;
          } else {
            const angleToTarget = Math.atan2(tx, tz);
            nextX += Math.sin(angleToTarget) * 3.8 * delta;
            nextZ += Math.cos(angleToTarget) * 3.8 * delta;
            pPos.yaw = angleToTarget;
            speedMag = 0.8;
          }
        }
      }

      // Apply world bounds, strict door-only room wall collisions, & solid furniture/shop/office AABBs
      const prevPlayerZ = pPos.z;
      nextX = THREE.MathUtils.clamp(nextX, -21.5, 23.2);
      nextZ = THREE.MathUtils.clamp(nextZ, -11.5, 15.6);
      if (!isLiveChore) {
        const wallPass1 = applyRoomWallCollisions(pPos.x, pPos.z, nextX, nextZ);
        const furnPass = resolveObstacleCollisions(wallPass1.x, wallPass1.z);
        const wallPass2 = applyRoomWallCollisions(pPos.x, pPos.z, furnPass.x, furnPass.z);

        // If auto-walk is blocked head-on by furniture (e.g. dining table or kitchen island), steer laterally
        if (
          !hasManualInput &&
          autoWalkTargetRef.current &&
          Math.hypot(wallPass2.x - pPos.x, wallPass2.z - pPos.z) < 0.8 * delta
        ) {
          const g = autoWalkTargetRef.current;
          const dirAng = Math.atan2(g.x - pPos.x, g.z - pPos.z);
          const sideX = pPos.x + Math.cos(dirAng) * 3.2 * delta;
          const sideZ = pPos.z - Math.sin(dirAng) * 3.2 * delta;
          const sw1 = applyRoomWallCollisions(pPos.x, pPos.z, sideX, sideZ);
          const sf = resolveObstacleCollisions(sw1.x, sw1.z);
          const sw2 = applyRoomWallCollisions(pPos.x, pPos.z, sf.x, sf.z);
          pPos.x = sw2.x;
          pPos.z = sw2.z;
        } else {
          pPos.x = wallPass2.x;
          pPos.z = wallPass2.z;
        }
      } else {
        pPos.x = nextX;
        pPos.z = nextZ;
      }

      const prevRoom = currentRoom;
      currentRoom = detectRoom(pPos.x, pPos.z, worldRefs.bounds);

      // Auto-close a room's door when Purnima walks back out into the Living Hall!
      if (prevRoom === 'bathroom' && currentRoom === 'living') doorsOpen.bathroom = false;
      if (prevRoom === 'kitchen' && currentRoom === 'living') doorsOpen.kitchen = false;
      if (prevRoom === 'bedroom' && currentRoom === 'living') doorsOpen.bedroom = false;

      // Auto-close Garden Gate smoothly behind Purnima once she walks through!
      let gateStateChanged = false;
      if (doorsOpen.garden) {
        if ((prevPlayerZ <= 9.92 && pPos.z > 9.92) || (prevPlayerZ >= 9.92 && pPos.z < 9.92)) {
          gateWasCrossed = true;
        }
        const distFromGate = Math.hypot(pPos.x - 0, pPos.z - 9.92);
        if ((gateWasCrossed && distFromGate > 1.25) || distFromGate > 2.35) {
          doorsOpen.garden = false;
          gateWasCrossed = false;
          gateStateChanged = true;
        }
      } else {
        gateWasCrossed = false;
      }

      if (currentRoom !== lastReportedRoom || gateStateChanged) {
        lastReportedRoom = currentRoom;
        roomCallbackRef.current(currentRoom, { ...doorsOpen });
      }

      const baseFloorY = getSurfaceFloorY(pPos.x, pPos.z, worldRefs.bounds);

      if (jumpTriggerRef.current && pPos.y <= baseFloorY + 0.02) {
        jumpVel = 5.4;
      }
      jumpTriggerRef.current = false;
      pPos.y += jumpVel * delta;
      jumpVel -= 15.0 * delta;
      if (pPos.y < baseFloorY) {
        pPos.y = baseFloorY;
        jumpVel = 0;
      }

      purnima.root.position.set(pPos.x, pPos.y, pPos.z);
      purnima.root.rotation.y = pPos.yaw;
      pShadow.position.set(pPos.x, baseFloorY + 0.02, pPos.z);

      // 2. Umesh Complete Autonomous Daily Routine (60fps smooth car driving along curved route!)
      const mins = smoothMins;
      let umeshMode: UmeshAnimMode = 'idle';
      let umeshVisible = true;
      let uGoalX = uPos.x;
      let uGoalZ = uPos.z;
      let uTargetY = 0.14;
      let uIdleYaw = 0;
      let showTiffin = false;
      let showBriefcase = false;
      let showCash = false;

      let carX = 7.4;
      let carZ = 7.6;
      let carYaw = 0;
      let carSpeed = 0;
      let isDrivingCar = false;

      if (mins >= 360 && mins < 390) {
        // 6:00 AM - 6:30 AM: Wake up next to bed in bedroom
        setUmeshOutfit(umesh, 'sleepwear');
        uGoalX = -2.95;
        uGoalZ = -2.45;
        uIdleYaw = Math.PI * 0.45;
        umeshMode = mins >= 375 ? 'getReady' : 'idle';
      } else if (mins >= 390 && mins < 440) {
        // 6:30 AM - 7:20 AM: Change into office outfit & get ready near daraz
        setUmeshOutfit(umesh, mins >= 408 ? 'office' : 'sleepwear');
        uGoalX = -3.1;
        uGoalZ = -1.95;
        uIdleYaw = Math.PI * 0.5;
        umeshMode = 'getReady';
      } else if (mins >= 440 && mins < 490) {
        // 7:20 AM - 8:10 AM: Sit & eat breakfast at dining table
        setUmeshOutfit(umesh, 'office');
        uGoalX = 2.45;
        uGoalZ = 1.35;
        uIdleYaw = Math.PI / 2;
        umeshMode = 'eat';
      } else if (mins >= 490 && mins < 535) {
        // 8:10 AM - 8:55 AM: Go to kitchen to take lunchbox (tiffin) & briefcase
        setUmeshOutfit(umesh, 'office');
        if (mins < 514) {
          uGoalX = 3.1;
          uGoalZ = -2.5;
          uIdleYaw = Math.PI;
          showBriefcase = true;
          showTiffin = mins >= 504;
          umeshMode = 'idle';
        } else {
          uGoalX = 0.35;
          uGoalZ = 2.6;
          uIdleYaw = 0;
          showBriefcase = true;
          showTiffin = true;
          umeshMode = 'idle';
        }
      } else if (mins >= 535 && mins < 560) {
        // 8:55 AM - 9:20 AM: Walk out with briefcase & tiffin, sit in car driver seat & drive smoothly to Skyline Office!
        setUmeshOutfit(umesh, 'office');
        if (mins < 546) {
          showBriefcase = true;
          showTiffin = true;
          uGoalX = 6.35;
          uGoalZ = 7.6;
          uIdleYaw = Math.PI / 2;
          umeshMode = 'idle';
        } else {
          isDrivingCar = true;
          umeshMode = 'drive';
          const driveT = THREE.MathUtils.clamp((mins - 546) / 14, 0, 1);
          const uCurve = THREE.MathUtils.smoothstep(driveT, 0, 1);
          HOME_TO_OFFICE_CURVE.getPointAt(uCurve, _carPt);
          HOME_TO_OFFICE_CURVE.getTangentAt(uCurve, _carTan);
          carX = _carPt.x;
          carZ = _carPt.z;
          carYaw = Math.atan2(_carTan.x, _carTan.z);
        }
      } else if (mins >= 560 && mins < 1080) {
        // 9:20 AM - 6:00 PM: Car parked at Skyline Office; Umesh sits inside working on his 3D Laptop!
        setUmeshOutfit(umesh, 'office');
        carX = 18.5;
        carZ = 8.9;
        carYaw = Math.PI;
        if (mins < 566) {
          if (uPos.x < 13) {
            uPos.x = 17.3;
            uPos.z = 8.9;
            uPos.y = 0;
          }
          showBriefcase = true;
          uGoalX = 18.5;
          uGoalZ = 3.85;
          uIdleYaw = 0;
          umeshMode = 'idle';
        } else if (mins < 1074) {
          uGoalX = 18.5;
          uGoalZ = 3.85;
          uIdleYaw = 0;
          umeshMode = 'work';
        } else {
          showBriefcase = true;
          uGoalX = 17.3;
          uGoalZ = 8.9;
          uIdleYaw = Math.PI / 2;
          umeshMode = 'idle';
        }
      } else if (mins >= 1080 && mins < 1140) {
        // 6:00 PM - 7:00 PM: Drive real 3D car smoothly home from Office & walk inside living hall
        setUmeshOutfit(umesh, 'office');
        if (mins < 1096) {
          isDrivingCar = true;
          umeshMode = 'drive';
          const retT = THREE.MathUtils.clamp((mins - 1080) / 16, 0, 1);
          const uCurve = THREE.MathUtils.smoothstep(retT, 0, 1);
          OFFICE_TO_HOME_CURVE.getPointAt(uCurve, _carPt);
          OFFICE_TO_HOME_CURVE.getTangentAt(uCurve, _carTan);
          carX = _carPt.x;
          carZ = _carPt.z;
          const forwardYaw = Math.atan2(_carTan.x, _carTan.z);
          if (uCurve > 0.72) {
            const parkBlend = THREE.MathUtils.smoothstep(uCurve, 0.72, 0.96);
            carYaw = THREE.MathUtils.lerp(-Math.PI / 2, 0, parkBlend);
          } else {
            carYaw = forwardYaw;
          }
        } else {
          if (uPos.x > 13) {
            uPos.x = 6.35;
            uPos.z = 7.6;
            uPos.y = 0;
          }
          showBriefcase = mins < 1125;
          showTiffin = mins < 1125;
          uGoalX = 1.25;
          uGoalZ = 1.8;
          uIdleYaw = -0.35;
          umeshMode = 'idle';
        }
      } else if (mins >= 1140 && mins < 1200) {
        // 7:00 PM - 8:00 PM: Eat evening dinner at dining table
        setUmeshOutfit(umesh, 'office');
        uGoalX = 2.45;
        uGoalZ = 1.35;
        uIdleYaw = Math.PI / 2;
        umeshMode = 'eat';
      } else if (mins >= 1200 && mins < 1280) {
        // 8:00 PM - 9:20 PM: Change into comfy clothes & watch TV on sofa
        setUmeshOutfit(umesh, 'sleepwear');
        uGoalX = 0.35;
        uGoalZ = -1.2;
        uIdleYaw = Math.PI;
        umeshMode = 'watchTV';
      } else if (mins >= 1280 && mins < 1320) {
        // 9:20 PM - 10:00 PM: Walk to wife Purnima and hand her the office salary money!
        setUmeshOutfit(umesh, 'sleepwear');
        showCash = !gs.umesh.gaveMoneyToday || mins < 1304;
        const pRoom = detectRoom(pPos.x, pPos.z, worldRefs.bounds);
        if (pRoom === 'bathroom') {
          uGoalX = -1.55;
          uGoalZ = 1.65;
        } else if (pRoom === 'living' || pRoom === 'outdoor') {
          uGoalX = THREE.MathUtils.clamp(pPos.x, -2.0, 4.8);
          uGoalZ = pPos.z > 2.4 ? pPos.z - 0.92 : pPos.z + 0.92;
        } else {
          uGoalX = pPos.x;
          uGoalZ = pPos.z + 0.85;
        }
        uIdleYaw = Math.atan2(pPos.x - uPos.x, pPos.z - uPos.z);
        umeshMode = showCash ? 'giveMoney' : 'idle';
      } else {
        // 10:00 PM - 6:00 AM: Walk into bedroom & sleep in bed
        setUmeshOutfit(umesh, 'sleepwear');
        uGoalX = -4.35;
        uGoalZ = -3.02;
        uIdleYaw = 0;
        const distBed = Math.hypot(uGoalX - uPos.x, uGoalZ - uPos.z);
        if (distBed < 0.45) {
          uTargetY = 0.45;
          umeshMode = 'sleep';
        } else {
          umeshMode = 'idle';
        }
      }

      // When viewing Office Work interactively, place Umesh at his 3D Laptop desk & park car outside!
      if (isOfficeWorkChore) {
        setUmeshOutfit(umesh, 'office');
        isDrivingCar = false;
        carX = 18.5;
        carZ = 8.9;
        carYaw = Math.PI;
        carSpeed = 0;
        umeshVisible = true;
        uPos.x = 18.5;
        uPos.z = 3.85;
        uPos.y = 0.14;
        uPos.yaw = 0;
        uGoalX = 18.5;
        uGoalZ = 3.85;
        uIdleYaw = 0;
        umeshMode = 'work';
        showBriefcase = false;
        showTiffin = false;
        showCash = false;
      }

      // Join Purnima at the dining table or sofa when Umesh is home during live Eat / Watch TV scenes
      if (gs.umesh.location === 'home' && !isOfficeWorkChore) {
        if (isEatChore) {
          umeshVisible = true;
          uGoalX = 2.45;
          uGoalZ = 1.35;
          uIdleYaw = Math.PI / 2;
          umeshMode = 'eat';
        } else if (isWatchTVChore) {
          umeshVisible = true;
          uGoalX = 0.34;
          uGoalZ = -1.2;
          uIdleYaw = Math.PI;
          umeshMode = 'watchTV';
        }
      }

      const prevCarX = smoothCarPos.x;
      const prevCarZ = smoothCarPos.z;
      if (isDrivingCar) {
        smoothCarPos.x = THREE.MathUtils.damp(smoothCarPos.x, carX, 8.5, delta);
        smoothCarPos.z = THREE.MathUtils.damp(smoothCarPos.z, carZ, 8.5, delta);
        let yDiffC = carYaw - smoothCarPos.yaw;
        while (yDiffC > Math.PI) yDiffC -= Math.PI * 2;
        while (yDiffC < -Math.PI) yDiffC += Math.PI * 2;
        smoothCarPos.yaw += yDiffC * Math.min(1, delta * 9);
        carSpeed = Math.min(12, Math.hypot(smoothCarPos.x - prevCarX, smoothCarPos.z - prevCarZ) / Math.max(0.004, delta));
      } else {
        smoothCarPos.x = carX;
        smoothCarPos.z = carZ;
        smoothCarPos.yaw = carYaw;
        carSpeed = 0;
      }

      if (worldRefs.drivewayCar) {
        worldRefs.drivewayCar.group.visible = true;
        worldRefs.drivewayCar.group.position.set(smoothCarPos.x, 0, smoothCarPos.z);
        worldRefs.drivewayCar.group.rotation.y = smoothCarPos.yaw;
        const headlightsOn = isDrivingCar || mins >= 1050 || mins < 400;
        animateCarWheels(worldRefs.drivewayCar, carSpeed, delta, headlightsOn);
      }

      if (isDrivingCar) {
        umeshVisible = true;
        umeshMode = 'drive';
        umesh.root.scale.setScalar(0.66);
        const localX = -0.34;
        const localZ = -0.14;
        const cosC = Math.cos(smoothCarPos.yaw);
        const sinC = Math.sin(smoothCarPos.yaw);
        uPos.x = smoothCarPos.x + localX * cosC + localZ * sinC;
        uPos.z = smoothCarPos.z - localX * sinC + localZ * cosC;
        uPos.y = 0.28;
        uPos.yaw = smoothCarPos.yaw;
      } else {
        umesh.root.scale.setScalar(0.78);
        if (umeshVisible && !isOfficeWorkChore) {
          const wp = computeUmeshWaypoint(uPos.x, uPos.z, uGoalX, uGoalZ, worldRefs.bounds);
          const udx = wp.x - uPos.x;
          const udz = wp.z - uPos.z;
          const udist = Math.hypot(udx, udz);

          if (udist > 0.14) {
            const walkStep = Math.min(udist, delta * 2.85);
            uPos.x += (udx / udist) * walkStep;
            uPos.z += (udz / udist) * walkStep;
            const moveYaw = Math.atan2(udx, udz);
            let yDiff = moveYaw - uPos.yaw;
            while (yDiff > Math.PI) yDiff -= Math.PI * 2;
            while (yDiff < -Math.PI) yDiff += Math.PI * 2;
            uPos.yaw += yDiff * Math.min(1, delta * 10);
            umeshMode = 'walk';
            uTargetY = getSurfaceFloorY(uPos.x, uPos.z, worldRefs.bounds);
          } else {
            let yDiff = uIdleYaw - uPos.yaw;
            while (yDiff > Math.PI) yDiff -= Math.PI * 2;
            while (yDiff < -Math.PI) yDiff += Math.PI * 2;
            uPos.yaw += yDiff * Math.min(1, delta * 8);
            if (umeshMode !== 'sleep') {
              uTargetY = getSurfaceFloorY(uPos.x, uPos.z, worldRefs.bounds);
            }
          }
          uPos.y = THREE.MathUtils.damp(uPos.y, uTargetY, 10, delta);
        }
      }

      const umeshWorkingLaptop = umeshMode === 'work';
      worldRefs.updateOfficeLaptop(elapsed, umeshWorkingLaptop);
      worldRefs.officeLaptopLight.intensity = umeshWorkingLaptop ? 1.15 : 0.25;

      umesh.root.visible = umeshVisible;
      umesh.root.position.set(uPos.x, uPos.y, uPos.z);
      umesh.root.rotation.y = uPos.yaw;
      if (umeshVisible) {
        animateUmesh(umesh, umeshMode, elapsed, {
          tiffin: showTiffin,
          briefcase: showBriefcase,
          cash: showCash,
        });
      }

      // Animate All 4 Hinged Doors (opening for both Purnima AND Umesh!) + Room Roof & Mirror Visibility
      const uNearBedDoor = umeshVisible && Math.hypot(uPos.x - -2.3, uPos.z - -2.3) < 1.35;
      const uNearKitchenDoor = umeshVisible && Math.hypot(uPos.x - 3.2, uPos.z - -0.5) < 1.35;
      const uNearFrontDoor = umeshVisible && Math.hypot(uPos.x - 0, uPos.z - worldRefs.bounds.maxZ) < 1.5;

      // Bathroom door automatically closes once Purnima is inside, opening briefly when walking through doorway
      const atBathExit =
        currentRoom === 'bathroom' &&
        !isBrushingOrWashing &&
        Math.hypot(pPos.x - -2.3, pPos.z - 1.65) < 0.72;
      const approachingBathOutside =
        currentRoom === 'living' &&
        doorsOpen.bathroom &&
        Math.hypot(pPos.x - -2.3, pPos.z - 1.65) < 1.35;

      doorAngles.bathroom = THREE.MathUtils.damp(
        doorAngles.bathroom,
        atBathExit || approachingBathOutside ? -1.55 : 0,
        7,
        delta
      );
      doorAngles.kitchen = THREE.MathUtils.damp(
        doorAngles.kitchen,
        doorsOpen.kitchen || currentRoom === 'kitchen' || uNearKitchenDoor ? -1.55 : 0,
        7,
        delta
      );
      doorAngles.bedroom = THREE.MathUtils.damp(
        doorAngles.bedroom,
        doorsOpen.bedroom || currentRoom === 'bedroom' || uNearBedDoor ? -1.55 : 0,
        7,
        delta
      );
      const nearFrontDoor = Math.hypot(pPos.x - 0, pPos.z - worldRefs.bounds.maxZ) < 1.7 || uNearFrontDoor;
      doorAngles.front = THREE.MathUtils.damp(doorAngles.front, nearFrontDoor ? -1.45 : 0, 7, delta);

      const uNearGardenGate =
        umeshVisible && !isDrivingCar && Math.hypot(uPos.x - 0, uPos.z - 9.92) < 1.5;
      doorAngles.gardenGate = THREE.MathUtils.damp(
        doorAngles.gardenGate,
        doorsOpen.garden || uNearGardenGate ? 1.48 : 0,
        8,
        delta
      );

      const carNearDrivewayGate =
        isDrivingCar &&
        smoothCarPos.z > 7.4 &&
        smoothCarPos.z < 12.8 &&
        Math.abs(smoothCarPos.x - 7.4) < 2.8;
      doorAngles.drivewayGate = THREE.MathUtils.damp(
        doorAngles.drivewayGate,
        carNearDrivewayGate ? 1.48 : 0,
        8,
        delta
      );

      worldRefs.bathroomDoorPivot.rotation.y = doorAngles.bathroom;
      worldRefs.kitchenDoorPivot.rotation.y = doorAngles.kitchen;
      worldRefs.bedroomDoorPivot.rotation.y = doorAngles.bedroom;
      worldRefs.frontDoorPivot.rotation.y = doorAngles.front;
      worldRefs.gardenGateLeftPivot.rotation.y = doorAngles.gardenGate;
      worldRefs.gardenGateRightPivot.rotation.y = -doorAngles.gardenGate;
      worldRefs.drivewayGateLeftPivot.rotation.y = doorAngles.drivewayGate;
      worldRefs.drivewayGateRightPivot.rotation.y = -doorAngles.drivewayGate;

      const nearDaraz =
        currentRoom === 'bedroom' && Math.hypot(pPos.x - -4.28, pPos.z - -1.42) < 1.05;
      const shouldOpenDaraz = wardrobeOpenRef.current || nearDaraz;
      doorAngles.wardrobe = THREE.MathUtils.damp(
        doorAngles.wardrobe,
        shouldOpenDaraz ? 1.72 : 0,
        9,
        delta
      );
      worldRefs.wardrobeLeftPivot.rotation.y = doorAngles.wardrobe;
      worldRefs.wardrobeRightPivot.rotation.y = -doorAngles.wardrobe;

      // Closed rooms show roof cover until she opens door / enters room!
      worldRefs.bathroomRoof.visible = !(doorsOpen.bathroom || currentRoom === 'bathroom' || isBrushingOrWashing);
      worldRefs.kitchenRoof.visible = !(
        doorsOpen.kitchen ||
        currentRoom === 'kitchen' ||
        isKitchenSinkChore ||
        isKitchenStoveChore
      );
      worldRefs.bedroomRoof.visible = !(doorsOpen.bedroom || currentRoom === 'bedroom' || wardrobeOpenRef.current);

      // Cutaway foreground walls ONLY when viewing inside that specific room so everything inside fits cleanly!
      worldRefs.bathroomCutaway.visible = currentRoom !== 'bathroom' && !isBrushingOrWashing;
      worldRefs.kitchenCutaway.visible =
        currentRoom !== 'kitchen' && !isKitchenSinkChore && !isKitchenStoveChore;
      worldRefs.bedroomCutaway.visible = currentRoom !== 'bedroom' && !wardrobeOpenRef.current;
      worldRefs.bathNorthWall.visible = currentRoom !== 'bedroom' && !wardrobeOpenRef.current;

      // Real planar mirror Reflector renders ONLY when inside bathroom (saves GPU & prevents stray reflections)
      worldRefs.bathroomMirror.visible = currentRoom === 'bathroom' || isBrushingOrWashing;
      worldRefs.bathroomFaucetWater.visible =
        actionRef.current === 'brush' || actionRef.current === 'washFace';

      // Live Kitchen Sink, Stove Food/Flames/Tiffin, Washing Machine Spin, Vacuum Suction & TikTok VFX
      const step = liveStepCountRef.current;
      const choreKind = liveChoreKindRef.current;
      const isTiffinChore = isKitchenStoveChore && choreKind === 'pack_tiffin';
      const isCookingMeal = isKitchenStoveChore && !isTiffinChore;

      // 1) Kitchen Dishwashing Sink & Drying Rack
      worldRefs.kitchenFaucetWater.visible = isKitchenSinkChore;
      worldRefs.kSinkWaterMesh.visible = isKitchenSinkChore;
      worldRefs.sinkFoamGroup.visible = isKitchenSinkChore;
      if (isKitchenSinkChore) {
        const tapRipple = 1 + Math.sin(elapsed * 18) * 0.14;
        worldRefs.kitchenFaucetWater.scale.set(tapRipple, 1, tapRipple);
        worldRefs.sinkFoamGroup.scale.setScalar(
          1 + Math.sin(elapsed * 10) * 0.12 + brushBurstRef.current * 0.18
        );
      }
      for (let i = 0; i < worldRefs.dirtySinkPlates.length; i++) {
        worldRefs.dirtySinkPlates[i].visible = isKitchenSinkChore
          ? i >= step
          : i < gs.dirtyDishesCount;
      }
      for (let i = 0; i < worldRefs.dishRackPlates.length; i++) {
        worldRefs.dishRackPlates[i].visible = isKitchenSinkChore
          ? i < step
          : i < Math.max(0, 3 - gs.dirtyDishesCount);
      }

      // 2) Kitchen Stove Cooking Stages, Burner Flames, Sizzle Sparks & Counter Tiffin
      worldRefs.stoveSteamGroup.visible = isCookingMeal;
      worldRefs.stoveSizzleSparks.visible = isCookingMeal;
      worldRefs.potSoupMesh.visible = isCookingMeal && step >= 2;
      for (let i = 0; i < worldRefs.panFoodStages.length; i++) {
        worldRefs.panFoodStages[i].visible = isCookingMeal && step >= i;
        if (worldRefs.panFoodStages[i].visible) {
          worldRefs.panFoodStages[i].position.y =
            (i === 0 ? 1.125 : i === 1 ? 1.14 : 1.148) + brushBurstRef.current * 0.035;
        }
      }
      for (let i = 0; i < worldRefs.tiffinLayers.length; i++) {
        worldRefs.tiffinLayers[i].visible = isTiffinChore && step >= i;
      }
      for (let i = 0; i < worldRefs.stoveFlames.length; i++) {
        const fl = worldRefs.stoveFlames[i];
        const flameMat = fl.material as THREE.MeshStandardMaterial;
        if (isCookingMeal) {
          const flare = 1.24 + Math.sin(elapsed * 16 + i) * 0.16;
          fl.scale.set(flare, flare, 1);
          flameMat.emissiveIntensity = 2.4;
        } else {
          fl.scale.set(1, 1, 1);
          flameMat.emissiveIntensity = 1.3;
        }
      }
      if (isCookingMeal) {
        worldRefs.stoveSteamGroup.position.y = 1.2 + ((elapsed * 0.45) % 0.16);
        worldRefs.stoveSteamGroup.scale.setScalar(0.95 + Math.sin(elapsed * 5) * 0.08);
        worldRefs.stoveSizzleSparks.position.y = 1.18 + Math.abs(Math.sin(elapsed * 14)) * 0.06;
        worldRefs.stoveSizzleSparks.rotation.y = elapsed * 4;
      }

      // 3) Washing Machine Door, Detergent Drawer, Drum Spin, Inside Clothes & Folding Pile
      const washerDoorGoal = isWashClothesChore && (step === 0 || step >= 3) ? 1.28 : 0;
      worldRefs.washerDoorPivot.rotation.y = THREE.MathUtils.damp(
        worldRefs.washerDoorPivot.rotation.y,
        washerDoorGoal,
        9,
        delta
      );
      const drawerGoalZ = isWashClothesChore && step === 1 ? -0.49 : -0.34;
      worldRefs.washerDrawer.position.z = THREE.MathUtils.damp(
        worldRefs.washerDrawer.position.z,
        drawerGoalZ,
        9,
        delta
      );

      const spinningNow = isWashClothesChore && step === 2;
      worldRefs.washerInsideClothes.visible = isWashClothesChore && step >= 1 && step < 4;
      worldRefs.washerFoamGroup.visible = spinningNow;
      if (spinningNow) {
        const spinSpeed = 9.5 + brushBurstRef.current * 10.0;
        worldRefs.washerDrum.rotation.z += delta * spinSpeed;
        worldRefs.washerFoamGroup.scale.setScalar(1 + Math.sin(elapsed * 14) * 0.14);
        worldRefs.washerMachineGroup.position.x = Math.sin(elapsed * 42) * 0.008;
        worldRefs.washerLedMat.color.setHex(0x38bdf8);
        worldRefs.washerLedMat.emissive.setHex(0x0284c7);
      } else {
        worldRefs.washerMachineGroup.position.x = THREE.MathUtils.damp(
          worldRefs.washerMachineGroup.position.x,
          0,
          12,
          delta
        );
        if (isWashClothesChore && step >= 3) {
          worldRefs.washerLedMat.color.setHex(0x4ade80);
          worldRefs.washerLedMat.emissive.setHex(0x16a34a);
        } else if (isWashClothesChore) {
          worldRefs.washerLedMat.color.setHex(0xfbbf24);
          worldRefs.washerLedMat.emissive.setHex(0xd97706);
        } else {
          worldRefs.washerLedMat.color.setHex(0x38bdf8);
          worldRefs.washerLedMat.emissive.setHex(0x0284c7);
        }
      }

      for (let i = 0; i < worldRefs.dirtyBasketClothes.length; i++) {
        if (isWashClothesChore) {
          worldRefs.dirtyBasketClothes[i].visible = step === 0;
        } else if (isFoldClothesChore) {
          worldRefs.dirtyBasketClothes[i].visible = i >= step;
        } else {
          worldRefs.dirtyBasketClothes[i].visible = true;
        }
      }
      for (let i = 0; i < worldRefs.foldedClothesPile.length; i++) {
        worldRefs.foldedClothesPile[i].visible = isFoldClothesChore ? i < step : false;
      }

      // 4) Vacuum Stand & Multi-Clump Floor Dirt Suction
      worldRefs.parkedVacuum.visible = !isVacuumChore;

      // 5) Dining Table Meal Stages, Steam & Mango Juice + Animated Living TV & Snacks
      worldRefs.diningSteamGroup.visible = isEatChore && step < 3;
      if (worldRefs.diningSteamGroup.visible) {
        worldRefs.diningSteamGroup.position.y = (elapsed * 0.12) % 0.08;
        worldRefs.diningSteamGroup.scale.setScalar(0.95 + Math.sin(elapsed * 5) * 0.08);
      }
      for (let i = 0; i < worldRefs.diningFoodStages.length; i++) {
        worldRefs.diningFoodStages[i].visible = isEatChore && i >= step;
      }
      const juiceLevel = isEatChore
        ? Math.max(0.15, 1.0 - Math.max(0, step - 1) * 0.4 - brushBurstRef.current * 0.15)
        : 1.0;
      for (let i = 0; i < worldRefs.diningJuiceFills.length; i++) {
        worldRefs.diningJuiceFills[i].scale.y = juiceLevel;
      }

      const tvIsOn = isWatchTVChore || umeshMode === 'watchTV';
      const tvChannel = isWatchTVChore ? Math.min(2, step) : 0;
      worldRefs.updateTvScreen(tvChannel, elapsed, tvIsOn);
      if (worldRefs.tvScreenMat) {
        worldRefs.tvScreenMat.emissiveIntensity = tvIsOn
          ? 0.92 + Math.sin(elapsed * 6) * 0.08
          : 0.14;
      }
      worldRefs.tvGlowLight.intensity = tvIsOn ? 1.55 + Math.sin(elapsed * 5) * 0.25 : 0;
      worldRefs.tvGlowLight.color.setHex(
        tvChannel === 1 ? 0xe879f9 : tvChannel === 2 ? 0xfb923c : 0x38bdf8
      );
      worldRefs.tvCoffeeRemote.visible = !(isWatchTVChore && step < 2);
      worldRefs.tvCoffeeDrinks.visible = !(isWatchTVChore && step >= 1);
      worldRefs.popcornBowl.scale.setScalar(isWatchTVChore && step >= 2 ? 0.88 : 1.0);

      worldRefs.tiktokSparkles.visible = isTikTokChore;
      if (isTikTokChore) {
        worldRefs.tiktokSparkles.rotation.y = elapsed * 1.6;
        worldRefs.tiktokSparkles.position.y = 1.15 + Math.sin(elapsed * 4) * 0.06;
      }
      if (worldRefs.tiktokRingMat) {
        worldRefs.tiktokRingMat.emissiveIntensity = isTikTokChore
          ? 2.2 + Math.sin(elapsed * 8) * 0.4
          : 1.2;
      }

      for (let i = 0; i < worldRefs.dirtSpots.length; i++) {
        const spot = worldRefs.dirtSpots[i];
        const [, baseZ] = worldRefs.dirtCoords[i];
        if (isVacuumChore) {
          spot.visible = i >= step;
          const isTargetSpot = i === step;
          if (isTargetSpot) {
            const suctionLift = brushBurstRef.current * 0.18;
            spot.position.y = 0.165 + suctionLift;
            spot.position.z = baseZ;
            spot.rotation.y = elapsed * (brushBurstRef.current > 0 ? 12 : 2.5);
            const sc = Math.max(0.4, 1.05 + Math.sin(elapsed * 9) * 0.08 - brushBurstRef.current * 0.35);
            spot.scale.setScalar(sc);
          } else {
            spot.position.y = 0.165;
            spot.rotation.y = 0;
            spot.scale.setScalar(1.0);
          }
        } else {
          spot.visible = i < gs.dirtSpotsRemaining;
          spot.position.y = 0.165;
          spot.rotation.y = 0;
          spot.scale.setScalar(1.0);
        }
      }

      if (brushBurstRef.current > 0) {
        brushAnimPhase += delta * 2.4;
        brushBurstRef.current = Math.max(0, brushBurstRef.current - delta * 2.5);
      }
      const resolvedAction: PurnimaAction =
        actionRef.current !== 'idle'
          ? actionRef.current
          : speedMag > 0.75
            ? 'run'
            : speedMag > 0.08
              ? 'walk'
              : 'idle';
      animatePurnima(
        purnima,
        resolvedAction,
        elapsed + brushAnimPhase,
        speedMag,
        pasteProgressRef.current,
        liveStepCountRef.current,
        brushBurstRef.current
      );

      // 3. Animate Pets
      if (worldRefs.aquarium) {
        animateAquarium(
          worldRefs.aquarium,
          delta,
          elapsed,
          isFeedFishChore,
          liveStepCountRef.current,
          brushBurstRef.current
        );
      }
      if (worldRefs.cat) {
        const cx = -0.9 + Math.sin(elapsed * 0.55) * 1.1;
        const cz = -0.2 + Math.cos(elapsed * 0.42) * 0.8;
        worldRefs.cat.group.position.set(cx, 0.14, cz);
        worldRefs.cat.group.rotation.y = Math.atan2(
          Math.cos(elapsed * 0.55) * 1.1,
          -Math.sin(elapsed * 0.42) * 0.8
        );
        worldRefs.cat.tail.rotation.z = Math.sin(elapsed * 4) * 0.3;
      }
      if (worldRefs.dog) {
        const dx = -4.4 + Math.cos(elapsed * 0.9) * 1.3;
        const dz = 7.4 + Math.sin(elapsed * 0.9) * 1.0;
        worldRefs.dog.group.position.set(dx, 0, dz);
        worldRefs.dog.group.rotation.y = -elapsed * 0.9;
        worldRefs.dog.tail.rotation.z = Math.sin(elapsed * 10) * 0.45;
      }

      // 3b. Animate Outdoor Road Traffic (Collision-free Cars, Motorbikes, Scooters, Pedestrians) & Realistic Butterflies
      updateOutdoorWorld(worldRefs.outdoor, elapsed, delta, mins >= 1050 || mins < 390, {
        active: isDrivingCar,
        x: smoothCarPos.x,
        z: smoothCarPos.z,
      });

      // 4. Weather & Day/Night Lighting
      const weather = computeWeatherFromState(mins, gs.weatherMode);
      updateLightingForTime(mins, weather);

      rainPoints.visible = weather === 'rainy';
      if (rainPoints.visible) {
        const posAttr = rainGeo.getAttribute('position') as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        for (let i = 0; i < rainCount; i++) {
          arr[i * 3 + 1] -= delta * 14;
          if (arr[i * 3 + 1] < 0) arr[i * 3 + 1] = 13.5;
        }
        posAttr.needsUpdate = true;
      }

      // 5. Proximity Station Check for Current Room
      const stations = getInteractiveStations(
        gs.level,
        gs.ownedItems,
        !umeshVisible,
        currentRoom,
        doorsOpen
      );
      let closest: InteractiveStation | null = null;
      let bestDist = Infinity;
      for (const st of stations) {
        const d = Math.hypot(st.x - pPos.x, st.z - pPos.z);
        if (d <= st.radius && d < bestDist) {
          bestDist = d;
          closest = st;
        }
      }

      const nearId = closest ? closest.id : null;
      if (nearId !== lastNearId) {
        lastNearId = nearId;
        nearCallbackRef.current(closest);
      }

      const guideTarget =
        closest ??
        (highlightRef.current ? stations.find((s) => s.id === highlightRef.current) : null);
      if (guideTarget && !isLiveChore) {
        beaconRing.visible = true;
        beaconRing.position.set(guideTarget.x, 0.19, guideTarget.z);
        const pulse = 1 + Math.sin(elapsed * 4.5) * 0.12;
        beaconRing.scale.set(pulse, 1, pulse);
      } else {
        beaconRing.visible = false;
      }

      // 6. Camera Choreography: Full 360-Degree Orbit + Pinch/Wheel Zoom + Smart Wall Cutaways!
      if (cameraZoomCmdRef?.current) {
        const zCmd = cameraZoomCmdRef.current;
        cameraZoomCmdRef.current = null;
        if (zCmd.reset) {
          camYaw = 0;
          camPitch = 0.5;
          camZoom = 1.0;
        } else if (typeof zCmd.delta === 'number') {
          camZoom = THREE.MathUtils.clamp(camZoom * zCmd.delta, 0.22, 1.95);
        }
      }

      if (isLiveChore && !wasLiveChore) {
        // Snap cleanly to the best activity framing when starting a chore, while still letting player 360-orbit/zoom anytime
        camYaw = 0;
        camPitch = 0.45;
        camZoom = 1.0;
      }
      wasLiveChore = isLiveChore;
      camZoomSmooth = THREE.MathUtils.damp(camZoomSmooth, camZoom, 10, delta);

      const isPortrait = camera.aspect < 0.92;
      const mobileFit = isPortrait
        ? THREE.MathUtils.clamp(0.86 / Math.max(0.45, camera.aspect), 1.0, 1.58)
        : 1.0;
      const pull = isPortrait
        ? THREE.MathUtils.clamp(0.76 / Math.max(0.45, camera.aspect), 1.0, 1.48)
        : 1.0;

      if (isLiveChore) {
        if (isApplyingPaste) {
          _lookTarget.set(-4.6, 1.06, 1.74);
          _camGoal.set(
            _lookTarget.x + 1.42 * pull,
            _lookTarget.y + 0.36 * pull,
            _lookTarget.z + 0.72 * pull
          );
        } else if (isBrushingOrWashing) {
          _lookTarget.set(-4.85, 1.14, 1.72);
          _camGoal.set(
            _lookTarget.x + 1.84 * pull,
            _lookTarget.y + 0.34 * pull,
            _lookTarget.z + 0.84 * pull
          );
        } else if (isKitchenSinkChore) {
          _lookTarget.set(2.55, 1.06, -3.35);
          _camGoal.set(
            2.55 + (isPortrait ? 0.95 * pull : 1.35),
            1.74 + 0.25 * pull,
            -1.68 + 0.28 * pull
          );
        } else if (isKitchenStoveChore) {
          _lookTarget.set(3.72, 1.1, -3.35);
          _camGoal.set(
            3.72 - (isPortrait ? 0.92 * pull : 1.32),
            1.74 + 0.25 * pull,
            -1.68 + 0.28 * pull
          );
        } else if (isWashClothesChore) {
          _lookTarget.set(-1.12, 0.74, 2.46);
          _camGoal.set(
            isPortrait ? -0.58 : -1.15 + 1.18,
            1.56 + 0.28 * pull,
            isPortrait ? 0.56 - 0.24 * pull : 0.95
          );
        } else if (isFoldClothesChore) {
          _lookTarget.set(-0.34, 0.7, 2.48);
          _camGoal.set(
            isPortrait ? 0.15 : -0.32 + 1.08,
            1.58 + 0.25 * pull,
            isPortrait ? 0.58 - 0.22 * pull : 0.98
          );
        } else if (isTikTokChore) {
          _lookTarget.set(1.35, 0.98, 1.56);
          _camGoal.set(
            1.35 + (isPortrait ? 0.42 * pull : 0.88),
            1.46 + 0.26 * pull,
            Math.min(3.45, 2.84 + 0.42 * pull)
          );
        } else if (isVacuumChore) {
          _lookTarget.set(pPos.x, 0.62, pPos.z + 0.48);
          _camGoal.set(
            pPos.x + (isPortrait ? 0.88 * pull : 1.55),
            2.1 + 0.42 * pull,
            pPos.z + 1.98 * pull
          );
        } else if (isEatChore) {
          _lookTarget.set(3.45, 0.88, 1.32);
          if (isPortrait) {
            _camGoal.set(3.45, 2.55 + 0.28 * pull, 4.45 + 0.35 * pull);
          } else {
            _camGoal.set(3.45 - 0.68, 1.88, 3.12);
          }
        } else if (isFeedFishChore) {
          _lookTarget.set(-1.45, 1.06, -3.28);
          if (isPortrait) {
            _camGoal.set(-0.35 + 0.25 * pull, 1.72 + 0.2 * pull, -1.52 + 0.38 * pull);
          } else {
            _camGoal.set(-0.22, 1.66, -1.78);
          }
        } else if (isOfficeWorkChore) {
          _lookTarget.set(18.45, 1.0, 4.3);
          if (isPortrait) {
            _camGoal.set(16.18, 1.88, 3.05);
          } else {
            _camGoal.set(16.25, 1.76, 3.25);
          }
        } else {
          _lookTarget.set(-0.2, 1.0, -2.35);
          if (isPortrait) {
            _camGoal.set(0.32, 2.25 + 0.28 * pull, 1.45 + 0.78 * pull);
          } else {
            _camGoal.set(1.18, 1.7, 0.05);
          }
        }

        // Apply user's 360-degree drag yaw & pinch/wheel zoom around the active chore!
        const ox = _camGoal.x - _lookTarget.x;
        const oy = _camGoal.y - _lookTarget.y;
        const oz = _camGoal.z - _lookTarget.z;
        const cosC = Math.cos(camYaw);
        const sinC = Math.sin(camYaw);
        const choreZoom = THREE.MathUtils.clamp(camZoomSmooth, 0.45, 1.7);
        _camGoal.set(
          _lookTarget.x + (ox * cosC + oz * sinC) * choreZoom,
          _lookTarget.y + oy * choreZoom,
          _lookTarget.z + (-ox * sinC + oz * cosC) * choreZoom
        );
      } else if (wardrobeOpenRef.current) {
        _lookTarget.set(-4.15, 1.02, -0.96);
        _camGoal.set(
          -2.45 + (isPortrait ? 0.45 * pull : 0),
          1.62 + 0.2 * pull,
          -2.25 - 0.25 * pull
        );
      } else if (currentRoom === 'bathroom' || currentRoom === 'kitchen' || currentRoom === 'bedroom') {
        const roomCenterX = currentRoom === 'kitchen' ? 3.75 : -3.9;
        const roomCenterZ =
          currentRoom === 'bathroom' ? 1.65 : currentRoom === 'kitchen' ? -2.35 : -2.25;
        const roomBaseYaw = currentRoom === 'kitchen' ? -0.72 : 0.78;
        const focusPlayer = THREE.MathUtils.clamp((0.88 - camZoomSmooth) / 0.48, 0, 1);

        _lookTarget.set(
          THREE.MathUtils.lerp(roomCenterX, pPos.x, focusPlayer),
          THREE.MathUtils.lerp(1.0, pPos.y + 1.02, focusPlayer),
          THREE.MathUtils.lerp(roomCenterZ, pPos.z, focusPlayer)
        );

        const roomDist =
          (currentRoom === 'kitchen' ? 4.55 : currentRoom === 'bedroom' ? 4.45 : 4.4) *
          mobileFit *
          camZoomSmooth;
        const effectiveYaw = roomBaseYaw + camYaw;
        const effectivePitch = THREE.MathUtils.clamp(camPitch + 0.22 * (1 - focusPlayer), 0.1, 1.24);
        const horiz = roomDist * Math.cos(effectivePitch);
        const vert = roomDist * Math.sin(effectivePitch) + THREE.MathUtils.lerp(0.28, 0.9, 1 - focusPlayer);
        _camGoal.set(
          _lookTarget.x + Math.sin(effectiveYaw) * horiz,
          _lookTarget.y + vert,
          _lookTarget.z + Math.cos(effectiveYaw) * horiz
        );
      } else {
        const baseDist =
          7.4 *
          (isPortrait ? THREE.MathUtils.clamp(0.78 / Math.max(0.45, camera.aspect), 1.0, 1.45) : 1.0);
        const camDist = baseDist * camZoomSmooth;
        const closeFactor = THREE.MathUtils.clamp((camDist - 1.6) / 3.2, 0, 1);
        const horizDist = camDist * Math.cos(camPitch);
        const camHeight = camDist * Math.sin(camPitch) + THREE.MathUtils.lerp(0.14, 1.32, closeFactor);
        _lookTarget.set(pPos.x, pPos.y + THREE.MathUtils.lerp(0.98, 1.12, closeFactor), pPos.z);
        _camGoal.set(
          pPos.x + Math.sin(camYaw) * horizDist,
          pPos.y + camHeight,
          pPos.z + Math.cos(camYaw) * horizDist
        );
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 7.5, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 7.5, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 7.5, delta);
      camera.lookAt(_lookTarget);

      // Dynamic 360-degree camera-aware perimeter wall cutaways (so rotating behind any wall never obscures the view!)
      const bnd = worldRefs.bounds;
      const camBehindNorth = camera.position.z < bnd.minZ + 0.35 && _lookTarget.z > bnd.minZ;
      const camOutsideWest = camera.position.x < bnd.minX + 0.35 && _lookTarget.x > bnd.minX;
      const camOutsideEast = camera.position.x > bnd.maxX - 0.35 && _lookTarget.x < bnd.maxX;
      worldRefs.northWall.visible = !camBehindNorth;
      worldRefs.westWall.visible = !camOutsideWest;
      worldRefs.eastWall.visible = !camOutsideEast;

      if (worldRefs.bathWestWall) {
        worldRefs.bathWestWall.visible = !(currentRoom === 'bathroom' && camera.position.x < -5.25);
      }
      if (worldRefs.bedWestWall) {
        worldRefs.bedWestWall.visible = !(currentRoom === 'bedroom' && camera.position.x < -5.25);
      }
      if (worldRefs.bedNorthWall) {
        worldRefs.bedNorthWall.visible = !(currentRoom === 'bedroom' && camera.position.z < -4.0);
      }
      if (worldRefs.kitchenEastWall) {
        worldRefs.kitchenEastWall.visible = !(currentRoom === 'kitchen' && camera.position.x > 5.25);
      }
      if (worldRefs.kitchenNorthWall) {
        worldRefs.kitchenNorthWall.visible = !(currentRoom === 'kitchen' && camera.position.z < -4.0);
      }
      if (currentRoom === 'bathroom' && camera.position.z < -0.15) {
        worldRefs.bathNorthWall.visible = false;
      }

      // 7. Throttled Minimap update
      minimapTimer += delta;
      if (minimapTimer >= 0.1) {
        minimapTimer = 0;
        minimapCallbackRef.current({
          purnimaX: pPos.x,
          purnimaZ: pPos.z,
          purnimaYaw: pPos.yaw,
          umeshX: uPos.x,
          umeshZ: uPos.z,
          umeshVisible,
          currentRoom,
          targetX: guideTarget?.x,
          targetZ: guideTarget?.z,
        });
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvasEl.removeEventListener('pointerdown', onPointerDown);
      canvasEl.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('resize', onResize);
      resizeObserver?.disconnect();
      worldRefs.dispose();
      mats.dispose();
      shadowDiscMat.dispose();
      beaconGeo.dispose();
      beaconMat.dispose();
      rainGeo.dispose();
      rainMat.dispose();
      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, [joystickRef, jumpTriggerRef, autoWalkTargetRef, roomCommandRef, brushBurstRef, pasteProgressRef, liveStepCountRef, liveChoreKindRef, cameraZoomCmdRef]);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 w-full h-full touch-none-canvas"
      aria-label="3D Dream Life Simulator World"
    />
  );
};
