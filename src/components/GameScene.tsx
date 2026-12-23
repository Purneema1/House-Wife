import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  UmeshAnimMode,
  animatePurnima,
  animateUmesh,
  applyPurnimaAccessories,
  applyPurnimaOutfit,
  createCharacterRigForPreset,
  setUmeshOutfit,
} from '../game/three/characters';
import { resolveCharacterPair } from '../game/characterPresets';
import {
  HOUSE_ROOMS,
  HouseWorldRefs,
  ReusedExteriorContext,
  buildHouseWorld,
  getHouseBounds,
  getInteractiveStations,
} from '../game/three/house';
import { sound } from '../game/sound';
import { multiplayerClient } from '../game/multiplayer';
import { createMaterialLibrary } from '../game/three/materials';
import { createRemotePlayerManager } from '../game/three/remotePlayers';
import {
  applyNeighborHouseCollisions,
  detectActiveNeighborHouse,
  updateNeighborNightLights,
  worldToNeighborLocal,
} from '../game/three/neighbors';
import {
  PHEWA_LAKE,
  PhewaBoatRig,
  TAL_BARAHI_ISLAND,
  clampToPhewaLakeWater,
  isInPhewaLake,
} from '../game/three/cityWorld';
import {
  getNepalRiverCenterX,
  getNepalSurfaceFloorY,
  isInNepalRiverWater,
} from '../game/three/nepalWorld';
import { HelicopterRig, PlaneRig } from '../game/three/airport';
import {
  StreetVehicleRig,
  damageVehicleFromImpact,
  triggerPoliceChase,
  updateOutdoorWorld,
} from '../game/three/outdoor';
import {
  animateAquarium,
  animateCarWheels,
  animateCatPet,
  animateDogPet,
  animatePetFeedingStation,
} from '../game/three/pets';
import { createSkyAtmosphere } from '../game/three/sky';
import { createSnowWeatherSystem } from '../game/three/snowSystem';
import {
  GameState,
  InteractiveStation,
  MiniGameId,
  PurnimaAction,
  RoomId,
  ShopItemId,
  StationId,
  WeatherType,
} from '../game/types';
import { computeWeatherFromState, getDayForecast } from '../game/weather';
export { computeWeatherFromState };

export interface JoystickInput {
  dx: number;
  dy: number;
  active: boolean;
}

const _cullProjMat = new THREE.Matrix4();
const _cullFrustum = new THREE.Frustum();
const _cullSphere = new THREE.Sphere();
const _cullCenter = new THREE.Vector3();
const _rainSplashDummy = new THREE.Object3D();
const _rainSplashColor = new THREE.Color();

const STRUCTURAL_SHOP_IDS = new Set<ShopItemId>([
  'refrigerator',
  'washing_machine',
  'television',
  'digital_clock',
  'vacuum_cleaner',
  'microwave',
  'kitchen_appliances',
  'sofa',
  'chairs_upgrade',
  'curtains',
  'wardrobe',
  'bed_upgrade',
  'dining_table_upgrade',
  'decorations',
  'ring_light',
  'car',
]);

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
  remotePlayers?: Array<{
    id: string;
    name: string;
    x: number;
    z: number;
  }>;
}

export interface MinimapChannel {
  getSnapshot: () => MinimapSnapshot;
  subscribe: (listener: (snap: MinimapSnapshot) => void) => () => void;
  publish: (snap: MinimapSnapshot) => void;
}

export function createMinimapChannel(initial: MinimapSnapshot): MinimapChannel {
  let current = initial;
  const listeners = new Set<(snap: MinimapSnapshot) => void>();
  return {
    getSnapshot: () => current,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    publish: (snap) => {
      current = snap;
      listeners.forEach((fn) => fn(snap));
    },
  };
}

export interface RoomDoorsState {
  bathroom: boolean;
  kitchen: boolean;
  bedroom: boolean;
  garden: boolean;
}

export interface DrivingHudInfo {
  drivingKind: 'car' | 'motorbike' | 'scooter' | 'plane' | 'helicopter' | 'boat' | null;
  drivingLabel?: string;
  speedKmh: number;
  altitudeM?: number;
  policeChasing?: boolean;
  wantedSecondsLeft?: number;
  nearbyVehicle: {
    id: number;
    kind: 'car' | 'motorbike' | 'scooter' | 'plane' | 'helicopter' | 'boat';
    label: string;
  } | null;
}

export type VehicleCommand =
  | { type: 'enter_nearest' }
  | { type: 'exit' }
  | { type: 'horn' };

export type RoomCommand =
  | {
      type: 'open_and_enter' | 'exit_room';
      room: 'bathroom' | 'kitchen' | 'bedroom';
      targetAfter?: { x: number; z: number };
    }
  | {
      type: 'toggle_garden_gate';
    }
  | {
      type: 'ring_mandir_bell';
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
  vehicleCommandRef?: React.MutableRefObject<VehicleCommand | null>;
  vehicleControlInputRef?: React.MutableRefObject<{
    gas: boolean;
    brake: boolean;
    climb?: boolean;
    descend?: boolean;
  }>;
  brushBurstRef: React.MutableRefObject<number>;
  pasteProgressRef: React.MutableRefObject<number>;
  liveStepCountRef: React.MutableRefObject<number>;
  liveChoreKindRef: React.MutableRefObject<MiniGameId | null>;
  cameraZoomCmdRef?: React.MutableRefObject<{ delta?: number; reset?: boolean } | null>;
  capturePhotoTriggerRef?: React.MutableRefObject<boolean>;
  remoteBubbleRef?: React.MutableRefObject<Array<{ id: string; text: string }>>;
  activeAction: PurnimaAction;
  highlightStationId: StationId | null;
  wardrobeOpen?: boolean;
  isPaused?: boolean;
  onNearStationChange: (station: InteractiveStation | null) => void;
  onRoomChange: (room: RoomId, doors: RoomDoorsState) => void;
  onInteractKey: () => void;
  minimapChannel?: MinimapChannel;
  onMinimapUpdate?: (snap: MinimapSnapshot) => void;
  onDrivingChange?: (info: DrivingHudInfo) => void;
  onWorldToast?: (message: string) => void;
  onUmeshDeliverSalary?: () => void;
  onPoliceFine?: (fineAmount: number) => void;
  onPhotoCaptured?: (payload: {
    dataUrl: string;
    x: number;
    z: number;
    room: RoomId;
  }) => void;
  onLoadProgress?: (progress: number, stage: string) => void;
  onSceneReady?: () => void;
}

const _camGoal = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _lookCurrent = new THREE.Vector3();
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

function detectRoom(x: number, z: number, bounds: HouseWorldRefs['bounds']): RoomId {
  if (x < bounds.minX || x > bounds.maxX || z < bounds.minZ || z > bounds.maxZ) {
    return 'outdoor';
  }
  const { bathroom, bedroom, kitchen } = HOUSE_ROOMS;
  if (x >= bathroom.minX && x <= bathroom.maxX && z >= bathroom.minZ && z <= bathroom.maxZ) {
    return 'bathroom';
  }
  if (x >= bedroom.minX && x <= bedroom.maxX && z >= bedroom.minZ && z < bedroom.maxZ) {
    return 'bedroom';
  }
  if (x >= kitchen.minX && x <= kitchen.maxX && z >= kitchen.minZ && z <= kitchen.maxZ) {
    return 'kitchen';
  }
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

function getSurfaceFloorY(
  x: number,
  z: number,
  bounds: HouseWorldRefs['bounds'],
  neighborHouses?: HouseWorldRefs['neighborHouses']
): number {
  if (detectRoom(x, z, bounds) !== 'outdoor') return 0.14;
  if (isInsideOffice(x, z) || isInsideShop(x, z)) return 0.14;
  if (neighborHouses && detectActiveNeighborHouse(x, z, neighborHouses)) return 0.14;
  const nepalY = getNepalSurfaceFloorY(x, z);
  if (nepalY > 0) return nepalY;
  return 0.0;
}

function segmentCrossesBox(
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number
): boolean {
  let t0 = 0;
  let t1 = 1;
  const dx = x2 - x1;
  const dz = z2 - z1;
  const checks: [number, number][] = [
    [-dx, x1 - minX],
    [dx, maxX - x1],
    [-dz, z1 - minZ],
    [dz, maxZ - z1],
  ];
  for (let i = 0; i < checks.length; i++) {
    const [p, q] = checks[i];
    if (Math.abs(p) < 1e-6) {
      if (q < 0) return false;
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) return false;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return false;
        if (r < t1) t1 = r;
      }
    }
  }
  return t0 <= t1;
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
  const frontPorchZ = bounds.maxZ + 0.85;

  // 1. Skyline Office routing (glass doorway x: 17.45..19.55 at z=6.75, desk x: 17.35..19.65 z: 4.18..5.18)
  const curOffice = isInsideOffice(curX, curZ);
  const goalOffice = isInsideOffice(goalX, goalZ);
  if (curOffice && !goalOffice) {
    if (curZ < 4.35 && curX > 16.95) {
      _uWay.x = 16.45;
      _uWay.z = 3.75;
      return _uWay;
    }
    if (curZ < 5.55 && curX < 17.15) {
      _uWay.x = 16.45;
      _uWay.z = 5.75;
      return _uWay;
    }
    if (curZ < 6.85) {
      _uWay.x = 18.5;
      _uWay.z = Math.abs(curX - 18.5) > 0.75 ? 5.85 : 7.55;
      return _uWay;
    }
  }
  if (!curOffice && goalOffice) {
    if (curZ <= 7.05 && (curX < 17.35 || curX > 19.65)) {
      _uWay.x = curX < 18.5 ? 14.45 : 22.45;
      _uWay.z = 7.65;
      return _uWay;
    }
    if (curZ > 6.85 || Math.abs(curX - 18.5) > 0.65) {
      _uWay.x = 18.5;
      _uWay.z = curZ > 7.35 && Math.abs(curX - 18.5) > 0.7 ? 7.55 : 5.85;
      return _uWay;
    }
    if (goalZ < 4.15) {
      _uWay.x = 16.45;
      _uWay.z = 5.65;
      return _uWay;
    }
  }
  if (curOffice && goalOffice && goalZ < 4.15 && curZ > 4.25) {
    if (curX > 16.95) {
      _uWay.x = 16.45;
      _uWay.z = 5.55;
      return _uWay;
    }
    _uWay.x = 16.45;
    _uWay.z = 3.65;
    return _uWay;
  }

  // 2. Room-to-Room & Indoor-to-Outdoor routing strictly through Doorways
  if (curRoom !== goalRoom) {
    const { bedroom, bathroom, kitchen } = HOUSE_ROOMS;
    // Exit current enclosed room through its open doorway first
    if (curRoom === 'bedroom') {
      _uWay.x = bedroom.maxX + 0.58;
      _uWay.z = bedroom.doorZ;
      return _uWay;
    }
    if (curRoom === 'kitchen') {
      _uWay.x = kitchen.doorX;
      _uWay.z = kitchen.maxZ + 0.58;
      return _uWay;
    }
    if (curRoom === 'bathroom') {
      _uWay.x = bathroom.maxX + 0.58;
      _uWay.z = bathroom.doorZ;
      return _uWay;
    }

    // Outdoor -> House: cross compound gates & route around house exterior walls to Front Door
    if (curRoom === 'outdoor' && goalRoom !== 'outdoor') {
      if (!isInsideCompound(curX, curZ)) {
        if (curZ <= 9.95 && curX > -12.4 && curX < 11.5) {
          _uWay.x = curX >= 0 ? 11.95 : -12.75;
          _uWay.z = 10.85;
          return _uWay;
        }
        if (curZ <= 9.95) {
          _uWay.x = curX;
          _uWay.z = 10.85;
          return _uWay;
        }
        const gateX = curX > 4.2 ? 7.4 : 0;
        if (Math.abs(curX - gateX) > 0.65 && curZ < 10.5) {
          _uWay.x = gateX;
          _uWay.z = 10.85;
          return _uWay;
        }
        _uWay.x = gateX;
        _uWay.z = 9.05;
        return _uWay;
      }

      // Inside compound: if beside or behind the house walls, walk clear outside south of front wall first
      if (curZ <= frontPorchZ - 0.15 && Math.abs(curX) > 0.52) {
        _uWay.x = curX >= 0 ? Math.max(curX, bounds.maxX + 0.72) : Math.min(curX, bounds.minX - 0.72);
        _uWay.z = frontPorchZ;
        return _uWay;
      }
      // Route around the central garden bed when walking from Driveway/East yard to Front Door
      if (curX > 4.4 && curZ > 6.4) {
        _uWay.x = 5.2;
        _uWay.z = frontPorchZ;
        return _uWay;
      }
      if (curZ > bounds.maxZ + 0.18 && Math.abs(curX) > 0.45) {
        _uWay.x = 0;
        _uWay.z = frontPorchZ;
        return _uWay;
      }
      _uWay.x = 0;
      _uWay.z = bounds.maxZ - 0.65;
      return _uWay;
    }

    // House -> Outdoor: always exit through Front Door (0, bounds.maxZ)
    if (curRoom !== 'outdoor' && goalRoom === 'outdoor') {
      if (Math.abs(curX) > 0.42 || curZ < bounds.maxZ - 0.85) {
        _uWay.x = 0;
        _uWay.z = bounds.maxZ - 0.55;
        return _uWay;
      }
      _uWay.x = 0;
      _uWay.z = frontPorchZ;
      return _uWay;
    }

    // Entering an enclosed room from Living Hall via its doorway
    if (goalRoom === 'bedroom') {
      if (curX > bedroom.maxX + 0.35 && curZ < kitchen.maxZ && curX > kitchen.minX - 0.35) {
        _uWay.x = 1.6;
        _uWay.z = 0.2;
        return _uWay;
      }
      if (Math.hypot(curX - (bedroom.maxX + 0.55), curZ - bedroom.doorZ) > 0.45) {
        _uWay.x = bedroom.maxX + 0.55;
        _uWay.z = bedroom.doorZ;
        return _uWay;
      }
      _uWay.x = bedroom.maxX - 0.55;
      _uWay.z = bedroom.doorZ;
      return _uWay;
    }
    if (goalRoom === 'kitchen') {
      if (curX < bathroom.maxX + 0.35) {
        _uWay.x = -2.4;
        _uWay.z = 0.2;
        return _uWay;
      }
      if (Math.hypot(curX - kitchen.doorX, curZ - (kitchen.maxZ + 0.55)) > 0.45) {
        _uWay.x = kitchen.doorX;
        _uWay.z = kitchen.maxZ + 0.55;
        return _uWay;
      }
      _uWay.x = kitchen.doorX;
      _uWay.z = kitchen.maxZ - 0.55;
      return _uWay;
    }
    if (goalRoom === 'bathroom') {
      if (Math.hypot(curX - (bathroom.maxX + 0.55), curZ - bathroom.doorZ) > 0.45) {
        _uWay.x = bathroom.maxX + 0.55;
        _uWay.z = bathroom.doorZ;
        return _uWay;
      }
      _uWay.x = bathroom.maxX - 0.55;
      _uWay.z = bathroom.doorZ;
      return _uWay;
    }
  }

  // 3. Same-room Living Hall safety: never clip interior bedroom/kitchen corners
  if (curRoom === 'living' && goalRoom === 'living') {
    const { bedroom, kitchen } = HOUSE_ROOMS;
    if (
      segmentCrossesBox(
        curX,
        curZ,
        goalX,
        goalZ,
        kitchen.minX - 0.2,
        kitchen.maxX + 0.2,
        kitchen.minZ - 0.2,
        kitchen.maxZ + 0.2
      )
    ) {
      _uWay.x = Math.min(curX, kitchen.minX - 0.55);
      _uWay.z = kitchen.maxZ + 0.55;
      return _uWay;
    }
    if (
      segmentCrossesBox(
        curX,
        curZ,
        goalX,
        goalZ,
        bedroom.minX - 0.2,
        bedroom.maxX + 0.2,
        bedroom.minZ - 0.2,
        bedroom.maxZ + 0.2
      )
    ) {
      _uWay.x = bedroom.maxX + 0.55;
      _uWay.z = Math.max(curZ, 0.25);
      return _uWay;
    }
    // Route around dining table (x: 3.82..5.68, z: 1.25..2.45) when walking from north/east to dining seat
    if (
      curX > 3.7 &&
      curZ < 1.35 &&
      segmentCrossesBox(curX, curZ, goalX, goalZ, 3.8, 5.7, 1.25, 2.45)
    ) {
      _uWay.x = 3.35;
      _uWay.z = 1.55;
      return _uWay;
    }
  }

  // 4. Outdoor-to-Outdoor routing: stay clear of compound walls, house exterior, garden bed & office walls
  if (curRoom === 'outdoor' && goalRoom === 'outdoor') {
    const curIn = isInsideCompound(curX, curZ);
    const goalIn = isInsideCompound(goalX, goalZ);

    if (curIn && !goalIn) {
      const gateX = curX > 3.6 || goalX > 3.6 ? 7.4 : 0;
      if (curZ < 9.5 && curX > 4.4 && gateX === 0) {
        _uWay.x = 5.2;
        _uWay.z = frontPorchZ;
        return _uWay;
      }
      if (Math.abs(curX - gateX) > 0.55 || curZ < 9.35) {
        _uWay.x = gateX;
        _uWay.z = 9.15;
        return _uWay;
      }
      _uWay.x = gateX;
      _uWay.z = 10.85;
      return _uWay;
    }

    if (!curIn && goalIn) {
      if (curZ <= 9.95 && curX > -12.4 && curX < 11.5) {
        _uWay.x = curX >= 0 ? 11.95 : -12.75;
        _uWay.z = 10.85;
        return _uWay;
      }
      if (curZ <= 9.95) {
        _uWay.x = curX;
        _uWay.z = 10.85;
        return _uWay;
      }
      const gateX = curX > 3.6 || goalX > 3.6 ? 7.4 : 0;
      if (Math.abs(curX - gateX) > 0.65) {
        _uWay.x = gateX;
        _uWay.z = 10.85;
        return _uWay;
      }
      _uWay.x = gateX;
      _uWay.z = 9.15;
      return _uWay;
    }

    if (curIn && goalIn) {
      // Avoid walking straight across the house footprint or garden bed (x: 1.8..4.4, z: 6.9..9.5)
      if (
        segmentCrossesBox(
          curX,
          curZ,
          goalX,
          goalZ,
          bounds.minX - 0.35,
          bounds.maxX + 0.35,
          bounds.minZ - 0.35,
          bounds.maxZ + 0.35
        )
      ) {
        _uWay.x = curX < bounds.minX ? bounds.minX - 0.65 : curX > bounds.maxX ? bounds.maxX + 0.65 : 0;
        _uWay.z = frontPorchZ;
        return _uWay;
      }
      if (
        segmentCrossesBox(curX, curZ, goalX, goalZ, 1.6, 4.6, 6.7, 9.6)
      ) {
        _uWay.x = 5.15;
        _uWay.z = frontPorchZ;
        return _uWay;
      }
    }

    if (!curIn && !goalIn) {
      // Never cut diagonally across the compound perimeter when walking outside
      if (segmentCrossesBox(curX, curZ, goalX, goalZ, -12.3, 11.4, -7.2, 10.05)) {
        if (curZ < 10.2) {
          _uWay.x = curX >= 0 ? Math.max(curX, 11.95) : Math.min(curX, -12.75);
          _uWay.z = 10.85;
          return _uWay;
        }
        _uWay.x = goalX;
        _uWay.z = 10.85;
        return _uWay;
      }
      // Avoid clipping outside walls of Skyline Office
      if (!curOffice && !goalOffice && segmentCrossesBox(curX, curZ, goalX, goalZ, 14.9, 22.1, 1.3, 7.1)) {
        _uWay.x = curX < 18.5 ? 14.45 : 22.45;
        _uWay.z = 7.65;
        return _uWay;
      }
    }
  }

  _uWay.x = goalX;
  _uWay.z = goalZ;
  return _uWay;
}

function applyUmeshWallCollisions(
  prevX: number,
  prevZ: number,
  nextX: number,
  nextZ: number,
  bounds: HouseWorldRefs['bounds'],
  obstacles: HouseWorldRefs['obstacles'],
  allowFurnitureOverlap: boolean
) {
  let x = nextX;
  let z = nextZ;
  const r = 0.3;
  const { bathroom, bedroom, kitchen } = HOUSE_ROOMS;
  const prevRoom = detectRoom(prevX, prevZ, bounds);

  if (prevRoom === 'bathroom') {
    x = Math.max(bathroom.minX + r, x);
    z = THREE.MathUtils.clamp(z, bathroom.minZ + r, bathroom.maxZ - r);
    const atDoor = z >= bathroom.doorZ - bathroom.doorHalf && z <= bathroom.doorZ + bathroom.doorHalf;
    if (!atDoor) x = Math.min(bathroom.maxX - r, x);
    return { x, z };
  }

  if (prevRoom === 'bedroom') {
    x = Math.max(bedroom.minX + r, x);
    z = THREE.MathUtils.clamp(z, bedroom.minZ + r, bedroom.maxZ - r);
    const atDoor = z >= bedroom.doorZ - bedroom.doorHalf && z <= bedroom.doorZ + bedroom.doorHalf;
    if (!atDoor) x = Math.min(bedroom.maxX - r, x);
    return { x, z };
  }

  if (prevRoom === 'kitchen') {
    x = THREE.MathUtils.clamp(x, kitchen.minX + r, kitchen.maxX - r);
    z = Math.max(kitchen.minZ + r, z);
    const atDoor = x >= kitchen.doorX - kitchen.doorHalf && x <= kitchen.doorX + kitchen.doorHalf;
    if (!atDoor) z = Math.min(kitchen.maxZ - r, z);
    return { x, z };
  }

  if (prevRoom === 'living') {
    x = THREE.MathUtils.clamp(x, bounds.minX + r, bounds.maxX - r);
    z = Math.max(bounds.minZ + r, z);
    const atFrontDoor = x >= -0.54 && x <= 0.54;
    if (!atFrontDoor) z = Math.min(bounds.maxZ - r, z);

    if (z > bathroom.minZ - r && z < bathroom.maxZ + r && x < bathroom.maxX + r && prevX >= bathroom.maxX) {
      const atBathDoor = z >= bathroom.doorZ - bathroom.doorHalf && z <= bathroom.doorZ + bathroom.doorHalf;
      if (!atBathDoor) x = Math.max(bathroom.maxX + r, x);
    }
    if (z < bedroom.maxZ + r && z > bedroom.minZ - r && x < bedroom.maxX + r && prevX >= bedroom.maxX) {
      const atBedDoor = z >= bedroom.doorZ - bedroom.doorHalf && z <= bedroom.doorZ + bedroom.doorHalf;
      if (!atBedDoor) x = Math.max(bedroom.maxX + r, x);
    }
    if (x > kitchen.minX - r && x < kitchen.maxX + r && z < kitchen.maxZ + r) {
      if (prevX <= kitchen.minX && x > kitchen.minX - r) x = kitchen.minX - r;
      else if (prevX >= kitchen.maxX && x < kitchen.maxX + r) x = kitchen.maxX + r;
      else if (prevZ >= kitchen.maxZ && z < kitchen.maxZ + r) {
        const atKitDoor = x >= kitchen.doorX - kitchen.doorHalf && x <= kitchen.doorX + kitchen.doorHalf;
        if (!atKitDoor) z = kitchen.maxZ + r;
      }
    }
    return { x, z };
  }

  // Outdoor: keep outside house perimeter walls EXCEPT Front Door [-0.54 .. 0.54] at z = bounds.maxZ
  if (x > bounds.minX - r && x < bounds.maxX + r && z > bounds.minZ - r && z < bounds.maxZ + r) {
    const atFrontDoor = x >= -0.54 && x <= 0.54 && prevZ >= bounds.maxZ - 0.1;
    if (!atFrontDoor) {
      if (prevZ >= bounds.maxZ) z = Math.max(bounds.maxZ + r, z);
      else if (prevZ <= bounds.minZ) z = Math.min(bounds.minZ - r, z);
      else if (prevX <= bounds.minX) x = Math.min(bounds.minX - r, x);
      else if (prevX >= bounds.maxX) x = Math.max(bounds.maxX + r, x);
    }
  }

  // Compound fence walls: only passable at Main Garden Gate [-1.05..1.05] & Driveway Gate [5.05..9.75]
  const inCompoundX = x > -12.15 - r && x < 11.25 + r;
  const inCompoundZ = z > -7.0 - r && z < 9.92 + r;
  if (inCompoundX && inCompoundZ) {
    if (prevX <= -12.15 && x > -12.15 - r) x = -12.15 - r;
    else if (prevX >= 11.25 && x < 11.25 + r) x = 11.25 + r;
    else if (prevZ <= -7.0 && z > -7.0 - r) z = -7.0 - r;
    else {
      const atGate = (x >= -1.05 && x <= 1.05) || (x >= 5.05 && x <= 9.75);
      if (!atGate) {
        if (prevZ <= 9.92 && z > 9.92 - r) z = 9.92 - r;
        else if (prevZ >= 9.92 && z < 9.92 + r) z = 9.92 + r;
      }
    }
  }
  if (isInsideCompound(prevX, prevZ)) {
    if (x < -12.15 + r) x = -12.15 + r;
    if (x > 11.25 - r) x = 11.25 - r;
    if (z < -7.0 + r) z = -7.0 + r;
    const atGate = (x >= -1.05 && x <= 1.05) || (x >= 5.05 && x <= 9.75);
    if (!atGate && z > 9.92 - r) z = 9.92 - r;
  }

  // Outdoor static obstacles (Office walls/desk, Shop walls, Neighbor houses, Garden beds)
  if (!allowFurnitureOverlap) {
    for (let i = 0; i < obstacles.length; i++) {
      const ob = obstacles[i];
      // Skip fence boxes we already handled with gate openings above
      if (ob.minZ >= 9.7 && ob.maxZ <= 10.15 && ob.maxX - ob.minX > 8) continue;
      if (ob.minX <= -12.3 && ob.maxX >= 11.4 && ob.minZ <= -7.1) continue;
      const cx = THREE.MathUtils.clamp(x, ob.minX, ob.maxX);
      const cz = THREE.MathUtils.clamp(z, ob.minZ, ob.maxZ);
      const dx = x - cx;
      const dz = z - cz;
      const dSq = dx * dx + dz * dz;
      if (dSq < r * r) {
        if (dSq > 1e-6) {
          const d = Math.sqrt(dSq);
          x += (dx / d) * (r - d);
          z += (dz / d) * (r - d);
        } else {
          const dL = Math.abs(x - ob.minX);
          const dR = Math.abs(ob.maxX - x);
          const dT = Math.abs(z - ob.minZ);
          const dB = Math.abs(ob.maxZ - z);
          const m = Math.min(dL, dR, dT, dB);
          if (m === dL) x = ob.minX - r;
          else if (m === dR) x = ob.maxX + r;
          else if (m === dT) z = ob.minZ - r;
          else z = ob.maxZ + r;
        }
      }
    }
  }

  return { x, z };
}

export const GameScene: React.FC<GameSceneProps> = ({
  gameState,
  joystickRef,
  jumpTriggerRef,
  autoWalkTargetRef,
  roomCommandRef,
  vehicleCommandRef,
  vehicleControlInputRef,
  brushBurstRef,
  pasteProgressRef,
  liveStepCountRef,
  liveChoreKindRef,
  cameraZoomCmdRef,
  capturePhotoTriggerRef,
  remoteBubbleRef,
  activeAction,
  highlightStationId,
  wardrobeOpen = false,
  isPaused = false,
  onNearStationChange,
  onRoomChange,
  onInteractKey,
  minimapChannel,
  onMinimapUpdate,
  onDrivingChange,
  onWorldToast,
  onUmeshDeliverSalary,
  onPoliceFine,
  onPhotoCaptured,
  onLoadProgress,
  onSceneReady,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [rendererAttempt, setRendererAttempt] = useState(0);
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

  const minimapChannelRef = useRef(minimapChannel);
  minimapChannelRef.current = minimapChannel;

  const minimapCallbackRef = useRef(onMinimapUpdate);
  minimapCallbackRef.current = onMinimapUpdate;

  const drivingCallbackRef = useRef(onDrivingChange);
  drivingCallbackRef.current = onDrivingChange;

  const worldToastCallbackRef = useRef(onWorldToast);
  worldToastCallbackRef.current = onWorldToast;

  const deliverSalaryCallbackRef = useRef(onUmeshDeliverSalary);
  deliverSalaryCallbackRef.current = onUmeshDeliverSalary;

  const policeFineCallbackRef = useRef(onPoliceFine);
  policeFineCallbackRef.current = onPoliceFine;

  const photoCapturedCallbackRef = useRef(onPhotoCaptured);
  photoCapturedCallbackRef.current = onPhotoCaptured;

  const loadProgressCallbackRef = useRef(onLoadProgress);
  loadProgressCallbackRef.current = onLoadProgress;

  const sceneReadyCallbackRef = useRef(onSceneReady);
  sceneReadyCallbackRef.current = onSceneReady;
  const remoteBubbleQueueRef = useRef(remoteBubbleRef);
  remoteBubbleQueueRef.current = remoteBubbleRef;
  const deliveredDayRef = useRef<number>(-1);

  const structuralWorldKey = `${gameState.level}|${gameState.ownedItems
    .filter((id) => STRUCTURAL_SHOP_IDS.has(id))
    .sort()
    .join(',')}`;
  const worldKeyRef = useRef(structuralWorldKey);
  const rebuildFlagRef = useRef(false);

  if (worldKeyRef.current !== structuralWorldKey) {
    worldKeyRef.current = structuralWorldKey;
    rebuildFlagRef.current = true;
  }

  const ownedItemsSig = gameState.ownedItems.slice().sort().join(',');
  const ownedItemsSigRef = useRef(ownedItemsSig);
  const syncItemsFlagRef = useRef(false);

  if (ownedItemsSigRef.current !== ownedItemsSig) {
    ownedItemsSigRef.current = ownedItemsSig;
    syncItemsFlagRef.current = true;
  }

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    setWebglError(null);

    const isTouchDevice =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches ||
        /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent));

    // Reuse a SINGLE canvas & WebGL context without calling loseContext(),
    // which can trigger Chromium's "Web page caused context loss and was blocked" guard.
    const targetCanvas = document.createElement('canvas');
    targetCanvas.style.display = 'block';
    targetCanvas.style.width = '100%';
    targetCanvas.style.height = '100%';

    const tryGetContext = (
      kind: 'webgl2' | 'webgl' | 'experimental-webgl',
      attrs: WebGLContextAttributes
    ): WebGL2RenderingContext | WebGLRenderingContext | null => {
      try {
        return targetCanvas.getContext(kind, attrs) as
          | WebGL2RenderingContext
          | WebGLRenderingContext
          | null;
      } catch {
        return null;
      }
    };

    const acquiredGl =
      tryGetContext('webgl2', {
        antialias: true,
        alpha: false,
        depth: true,
        stencil: true,
        powerPreference: 'default',
        failIfMajorPerformanceCaveat: true,
      }) ||
      tryGetContext('webgl2', {
        antialias: false,
        alpha: false,
        depth: true,
        stencil: true,
        powerPreference: 'default',
        failIfMajorPerformanceCaveat: false,
      }) ||
      tryGetContext('webgl', {
        antialias: false,
        alpha: false,
        depth: true,
        stencil: true,
        powerPreference: 'default',
        failIfMajorPerformanceCaveat: false,
      }) ||
      tryGetContext('experimental-webgl', {
        antialias: false,
        alpha: false,
        depth: true,
        stencil: true,
        powerPreference: 'default',
      });

    if (!acquiredGl) {
      setWebglError(
        '3D graphics (WebGL) could not start because the browser paused or blocked WebGL. Please reload the page or enable hardware acceleration.'
      );
      sceneReadyCallbackRef.current?.();
      return;
    }

    const isSoftwareGl = (() => {
      try {
        const ext = acquiredGl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : acquiredGl.RENDERER;
        const gpu = String(acquiredGl.getParameter(param) ?? '');
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return false;
      }
    })();

    const maxTargetDpr = isSoftwareGl
      ? 1
      : isTouchDevice
        ? 2.0
        : 2.25;
    const getCrispDpr = (quality: 'high' | 'standard', adaptiveLow = false) => {
      if (isSoftwareGl) return 1;
      const devDpr = window.devicePixelRatio || 1.25;
      if (isTouchDevice) {
        return quality === 'high'
          ? Math.min(devDpr, adaptiveLow ? 1.55 : maxTargetDpr)
          : Math.min(devDpr, 1.4);
      }
      return quality === 'high'
        ? Math.min(devDpr, adaptiveLow ? 1.7 : maxTargetDpr)
        : Math.min(devDpr, 1.45);
    };

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: targetCanvas,
        context: acquiredGl,
        antialias: !isSoftwareGl,
        powerPreference: 'default',
      });
    } catch {
      setWebglError(
        '3D graphics (WebGL) could not initialize in this browser tab. Please reload the page or try again.'
      );
      sceneReadyCallbackRef.current?.();
      return;
    }
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = isTouchDevice ? 1.09 : 1.07;
    renderer.setPixelRatio(getCrispDpr(stateRef.current.settings.displayQuality));
    const initWidth = Math.max(1, container.clientWidth || window.innerWidth || 360);
    const initHeight = Math.max(1, container.clientHeight || window.innerHeight || 640);
    renderer.setSize(initWidth, initHeight);
    renderer.shadowMap.enabled =
      !isSoftwareGl && stateRef.current.settings.displayQuality === 'high';
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.type = isTouchDevice ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x6bb8f0);
    scene.fog = new THREE.Fog(
      0xcce4f5,
      isTouchDevice ? 128 : 165,
      isTouchDevice ? 300 : 390
    );

    let pmremEnvTexture: THREE.Texture | null = null;
    let skyAtmosphere: ReturnType<typeof createSkyAtmosphere>;
    let mats: ReturnType<typeof createMaterialLibrary>;
    let worldRefs: HouseWorldRefs;
    let purnima: ReturnType<typeof createCharacterRigForPreset>;
    let umesh: ReturnType<typeof createCharacterRigForPreset>;
    let remotePlayersMgr: ReturnType<typeof createRemotePlayerManager>;

    const initAspect = initWidth / initHeight;
    const computeFovForAspect = (asp: number, wide = false) => {
      const base = asp < 1.0 ? THREE.MathUtils.clamp(54 + (1.0 - asp) * 28, 54, 69) : 54;
      return wide ? Math.min(78, base + 10) : base;
    };

    const camera = new THREE.PerspectiveCamera(
      computeFovForAspect(initAspect, Boolean(stateRef.current.settings.wideFov)),
      initAspect,
      0.24,
      isTouchDevice ? 620 : 950
    );

    const ambientFill = new THREE.AmbientLight(0xfff7ed, isTouchDevice ? 0.3 : 0.24);
    scene.add(ambientFill);

    const hemiLight = new THREE.HemisphereLight(0xbbe8ff, 0x525754, isTouchDevice ? 0.9 : 0.88);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff1d6, 1.65);
    sunLight.position.set(18, 26, 16);
    sunLight.castShadow = !isSoftwareGl && stateRef.current.settings.displayQuality === 'high';
    const shadowRes = isSoftwareGl ? 512 : isTouchDevice ? 1024 : 2048;
    const shadowSpan = isTouchDevice ? 22 : 30;
    sunLight.shadow.mapSize.set(shadowRes, shadowRes);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = isTouchDevice ? 84 : 112;
    sunLight.shadow.camera.left = -shadowSpan;
    sunLight.shadow.camera.right = shadowSpan;
    sunLight.shadow.camera.top = shadowSpan;
    sunLight.shadow.camera.bottom = -shadowSpan;
    sunLight.shadow.bias = -0.0006;
    sunLight.shadow.normalBias = 0.03;
    scene.add(sunLight);
    scene.add(sunLight.target);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, isTouchDevice ? 0.48 : 0.42);
    rimLight.position.set(-16, 12, -18);
    scene.add(rimLight);

    try {
      if (!isSoftwareGl) {
        const pmremGenerator = new THREE.PMREMGenerator(renderer);
        pmremEnvTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
        if (stateRef.current.settings.displayQuality === 'high') {
          scene.environment = pmremEnvTexture;
        }
        scene.environmentIntensity = isTouchDevice ? 0.44 : 0.46;
        pmremGenerator.dispose();
      }

      loadProgressCallbackRef.current?.(32, 'Preparing sky & lighting...');
      skyAtmosphere = createSkyAtmosphere(isSoftwareGl);
      scene.add(skyAtmosphere.group);

      loadProgressCallbackRef.current?.(50, 'Building dream house & city...');
      mats = createMaterialLibrary(
        renderer.capabilities.getMaxAnisotropy(),
        isSoftwareGl,
        isTouchDevice
      );
      worldRefs = buildHouseWorld(
        stateRef.current.level,
        stateRef.current.ownedItems,
        stateRef.current.dirtSpotsRemaining,
        mats,
        isSoftwareGl
      );
      scene.add(worldRefs.root);

      const initPair = resolveCharacterPair(
        stateRef.current.playerCharacterId,
        stateRef.current.partnerCharacterId
      );
      loadProgressCallbackRef.current?.(74, `Getting ${initPair.player.name} & ${initPair.partner.name} ready...`);
      purnima = createCharacterRigForPreset(initPair.player, false);
      purnima.root.position.set(0, 0.14, 1.4);
      applyPurnimaOutfit(purnima, stateRef.current.equippedOutfit);
      applyPurnimaAccessories(
        purnima,
        stateRef.current.equippedShoes,
        stateRef.current.equippedSunglasses
      );
      scene.add(purnima.root);

      umesh = createCharacterRigForPreset(initPair.partner, true);
      umesh.root.position.set(2.2, 0.14, 1.35);
      scene.add(umesh.root);

      remotePlayersMgr = createRemotePlayerManager(scene);
    } catch (initErr) {
      console.error('3D world initialization failed:', initErr);
      pmremEnvTexture?.dispose();
      try {
        renderer.dispose();
      } catch {
        // ignore
      }
      if (targetCanvas.parentNode === container) {
        container.removeChild(targetCanvas);
      }
      const errDetail = initErr instanceof Error ? initErr.message : 'Unexpected 3D error';
      setWebglError(`3D world could not load (${errDetail}). Tap Retry or Reload Game.`);
      sceneReadyCallbackRef.current?.();
      return;
    }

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

    const swimRippleGeo = new THREE.RingGeometry(0.28, 0.42, 20);
    swimRippleGeo.rotateX(-Math.PI / 2);
    const swimRippleMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const swimRipple = new THREE.Mesh(swimRippleGeo, swimRippleMat);
    swimRipple.visible = false;
    scene.add(swimRipple);

    // Realistic Wind-Slanted Rain Streaks (player-following 3D volume) + Expanding Puddle Splash Ripples
    const rainCount = isSoftwareGl ? 220 : isTouchDevice ? 360 : 720;
    const rainPositions = new Float32Array(rainCount * 6);
    const rainColors = new Float32Array(rainCount * 6);
    const rainX = new Float32Array(rainCount);
    const rainY = new Float32Array(rainCount);
    const rainZ = new Float32Array(rainCount);
    const rainSpeed = new Float32Array(rainCount);
    const rainLen = new Float32Array(rainCount);
    for (let i = 0; i < rainCount; i++) {
      rainX[i] = (Math.random() - 0.5) * 36;
      rainY[i] = Math.random() * 17;
      rainZ[i] = (Math.random() - 0.5) * 36;
      rainSpeed[i] = 16.5 + Math.random() * 7.5;
      rainLen[i] = 0.42 + Math.random() * 0.42;
      // Head vertex (crisp silver-white) -> Tail vertex (soft slate mist)
      const ci = i * 6;
      rainColors[ci] = 0.88;
      rainColors[ci + 1] = 0.94;
      rainColors[ci + 2] = 1.0;
      rainColors[ci + 3] = 0.4;
      rainColors[ci + 4] = 0.52;
      rainColors[ci + 5] = 0.68;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
    rainGeo.setAttribute('color', new THREE.BufferAttribute(rainColors, 3));
    const rainMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    });
    const rainStreaks = new THREE.LineSegments(rainGeo, rainMat);
    rainStreaks.visible = false;
    rainStreaks.frustumCulled = false;
    scene.add(rainStreaks);

    const splashCount = isSoftwareGl ? 24 : isTouchDevice ? 40 : 72;
    const splashGeo = new THREE.RingGeometry(0.055, 0.11, 12);
    splashGeo.rotateX(-Math.PI / 2);
    const splashMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const rainSplashMesh = new THREE.InstancedMesh(splashGeo, splashMat, splashCount);
    rainSplashMesh.visible = false;
    rainSplashMesh.frustumCulled = false;
    const splashX = new Float32Array(splashCount);
    const splashY = new Float32Array(splashCount);
    const splashZ = new Float32Array(splashCount);
    const splashAge = new Float32Array(splashCount);
    const splashDur = new Float32Array(splashCount);
    const splashScale = new Float32Array(splashCount);
    for (let i = 0; i < splashCount; i++) {
      splashX[i] = (Math.random() - 0.5) * 24;
      splashZ[i] = (Math.random() - 0.5) * 24;
      splashY[i] = 0.032;
      splashAge[i] = Math.random();
      splashDur[i] = 0.28 + Math.random() * 0.2;
      splashScale[i] = 1.2 + Math.random() * 1.15;
      _rainSplashDummy.position.set(splashX[i], splashY[i], splashZ[i]);
      _rainSplashDummy.scale.setScalar(0.5);
      _rainSplashDummy.updateMatrix();
      rainSplashMesh.setMatrixAt(i, _rainSplashDummy.matrix);
      rainSplashMesh.setColorAt(i, _rainSplashColor.setRGB(0, 0, 0));
    }
    rainSplashMesh.instanceMatrix.needsUpdate = true;
    if (rainSplashMesh.instanceColor) rainSplashMesh.instanceColor.needsUpdate = true;
    scene.add(rainSplashMesh);

    let wetFactor = 0;
    let snowFactor = 0;
    let lightningFlash = 0;
    let lightningEchoTimer = 0;
    let lightningEchoMag = 0;
    sound.setThunderCallback((intensity) => {
      lightningFlash = Math.max(lightningFlash, Math.min(1, intensity * 0.95));
      lightningEchoTimer = 0.095;
      lightningEchoMag = Math.min(0.85, intensity * 0.72);
    });

    const snowSystem = createSnowWeatherSystem({
      scene,
      mats,
      isSoftwareGl,
      isTouchDevice,
      getSkipObjects: () => [
        purnima.root,
        umesh.root,
        worldRefs.cat.group,
        worldRefs.dog.group,
        ...(worldRefs.diamondCat ? [worldRefs.diamondCat.group] : []),
        ...(worldRefs.diamondDog ? [worldRefs.diamondDog.group] : []),
        ...worldRefs.outdoor.vehicles.map((v) => v.group),
        ...worldRefs.outdoor.pedestrians.map((p) => p.root),
        ...worldRefs.nepalWorld.cityWorld.phewaBoats.map((b) => b.group),
        worldRefs.nepalWorld.airport.plane.group,
        worldRefs.nepalWorld.airport.helicopter.group,
      ],
    });

    loadProgressCallbackRef.current?.(88, 'Finishing 3D shaders...');
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
      if (renderer.shadowMap.enabled) {
        renderer.shadowMap.needsUpdate = true;
      }
    }
    loadProgressCallbackRef.current?.(95, 'Entering neighborhood...');

    let camYaw = 0;
    let camPitch = 0.5;
    let camZoom = 1.0;
    let camZoomSmooth = 1.0;

    const keys: Record<string, boolean> = {};
    let isDrivingNow = false;
    let isFlyingNow = false;
    const onKeyDown = (e: KeyboardEvent) => {
      keys[e.code] = true;
      if (e.code === 'Space' && !isDrivingNow && !isFlyingNow) jumpTriggerRef.current = true;
      if (e.code === 'KeyE') interactCallbackRef.current();
      if (e.code === 'KeyH' && vehicleCommandRef) {
        vehicleCommandRef.current = { type: 'horn' };
      }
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

    let contextLostTimer = 0;
    const onWebGLContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.clearTimeout(contextLostTimer);
      contextLostTimer = window.setTimeout(() => {
        if (!disposed) {
          setWebglError(
            '3D graphics paused because the browser reset WebGL. Tap Retry or reload the page to continue.'
          );
        }
      }, 2500);
    };
    const onWebGLContextRestored = () => {
      window.clearTimeout(contextLostTimer);
      if (!disposed) {
        setWebglError(null);
        lastTime = performance.now();
        frameId = requestAnimationFrame(tick);
      }
    };
    canvasEl.addEventListener('webglcontextlost', onWebGLContextLost);
    canvasEl.addEventListener('webglcontextrestored', onWebGLContextRestored);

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
    let resizeSettleTimer = 0;
    const onDelayedResize = () => {
      onResize();
      window.clearTimeout(resizeSettleTimer);
      resizeSettleTimer = window.setTimeout(onResize, 140);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onDelayedResize);
    window.addEventListener('focus', onDelayedResize);
    document.addEventListener('fullscreenchange', onDelayedResize);
    document.addEventListener('webkitfullscreenchange', onDelayedResize);
    document.addEventListener('visibilitychange', onDelayedResize);
    window.visualViewport?.addEventListener('resize', onResize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    resizeObserver?.observe(container);

    const pPos = { x: 0, y: 0.14, z: 1.4, yaw: Math.PI };
    const startMins = stateRef.current.timeMinutes;
    const uPos = {
      x: startMins >= 360 && startMins < 440 ? -4.1 : startMins >= 1320 || startMins < 360 ? -5.8 : 3.68,
      y: startMins >= 1320 || startMins < 360 ? 0.45 : 0.14,
      z: startMins >= 360 && startMins < 440 ? -3.55 : startMins >= 1320 || startMins < 360 ? -4.22 : 1.85,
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
    const initPairIds = resolveCharacterPair(
      stateRef.current.playerCharacterId,
      stateRef.current.partnerCharacterId
    );
    let lastPlayerCharId = initPairIds.player.id;
    let lastPartnerCharId = initPairIds.partner.id;
    let lastShoes = stateRef.current.equippedShoes;
    let lastSunglasses = stateRef.current.equippedSunglasses;
    let lastQuality = stateRef.current.settings.displayQuality;
    let lastWideFov = Boolean(stateRef.current.settings.wideFov);
    let adaptiveLowQuality = false;
    let avgFrameDelta = 0.016;
    let slowFrameTime = 0;
    let fastFrameTime = 0;
    let shadowFrameCounter = 0;
    let wasFarFromHome = false;
    let wasLiveChore = false;
    let camInitDone = false;
    let prevCamRoom: RoomId = currentRoom;
    let prevCamNeighborRig: object | null = null;
    let prevCamVehMode: 'foot' | 'car' | 'bike' | 'plane' | 'heli' | 'boat' = 'foot';
    let camEaseElapsed = 99;
    let camEaseDuration = 0.85;
    let camEaseLiftAmp = 0;
    let camFovPunch = 0;
    let camLastAppliedFov = camera.fov;
    let minimapTimer = 0;
    let ambientAudioTimer = 0;
    let proximityScanTimer = 0;
    let lastWallClockSec = -1;
    let cachedStationsSig = '';
    let cachedBaseStations: InteractiveStation[] = [];
    let cachedClosestStation: InteractiveStation | null = null;
    let cachedGuideTarget: InteractiveStation | null = null;
    let cachedNearbyVeh: {
      id: number;
      kind: 'car' | 'motorbike' | 'scooter' | 'plane' | 'helicopter' | 'boat';
      label: string;
      x: number;
      z: number;
    } | null = null;
    let lastMapPx = NaN;
    let lastMapPz = NaN;
    let lastMapYaw = NaN;
    let lastMapUx = NaN;
    let lastMapUz = NaN;
    let lastMapUVis = true;
    let lastMapRoom: RoomId = 'living';
    let lastMapTx: number | undefined = undefined;
    let lastMapTz: number | undefined = undefined;
    let lastShadowFocusX = NaN;
    let lastShadowFocusZ = NaN;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let disposed = false;
    let smoothMins = startMins;
    let lastDiscreteMins = startMins;
    let drivenVehicle: StreetVehicleRig | null = null;
    let drivenPlane: PlaneRig | null = null;
    let drivenHeli: HelicopterRig | null = null;
    let drivenBoat: PhewaBoatRig | null = null;
    let playerStumbleTimer = 0;
    let playerKnockVX = 0;
    let playerKnockVZ = 0;
    let worldToastCooldown = 0;
    let crashSfxCooldown = 0;
    let hornSfxCooldown = 0;
    let accidentHornTimer = 0;
    let fallSfxCooldown = 0;
    let fireCrackleCooldown = 0;
    let revSfxCooldown = 0;
    let birdChirpSfxCooldown = 0;
    let wasThrottleRevActive = false;
    let blastShakeTimer = 0;
    let blastShakeMag = 0;
    let wasInRiver = false;
    let lastDrivingSig = '';
    let driveHudTimer = 0;
    const smoothCarPos = {
      x: startMins >= 560 && startMins < 1096 ? 18.5 : 7.4,
      z: startMins >= 560 && startMins < 1096 ? 8.9 : 7.6,
      yaw: startMins >= 560 && startMins < 1096 ? Math.PI : 0,
    };

    camera.position.set(pPos.x, pPos.y + 4.8, pPos.z + 6.2);
    camera.lookAt(pPos.x, pPos.y + 1.0, pPos.z);
    camera.updateMatrixWorld();
    _cullProjMat.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    _cullFrustum.setFromProjectionMatrix(_cullProjMat);

    const clock = new THREE.Clock();

    function applyRoomWallCollisions(prevX: number, prevZ: number, nextX: number, nextZ: number) {
      let x = nextX;
      let z = nextZ;
      const r = 0.34;
      const b = worldRefs.bounds;
      const prevRoom = detectRoom(prevX, prevZ, b);

      const { bathroom, bedroom, kitchen } = HOUSE_ROOMS;

      // Strict containment inside enclosed rooms: ONLY allow exiting through an OPEN doorway!
      if (prevRoom === 'bathroom') {
        x = Math.max(bathroom.minX + r, x);
        z = THREE.MathUtils.clamp(z, bathroom.minZ + r, bathroom.maxZ - r);
        const atOpenBathDoor =
          (doorsOpen.bathroom || pPos.x >= bathroom.maxX - 0.65) &&
          z >= bathroom.doorZ - bathroom.doorHalf &&
          z <= bathroom.doorZ + bathroom.doorHalf;
        if (!atOpenBathDoor) {
          x = Math.min(bathroom.maxX - r, x);
        }
        return { x, z };
      }

      if (prevRoom === 'bedroom') {
        x = Math.max(bedroom.minX + r, x);
        z = THREE.MathUtils.clamp(z, bedroom.minZ + r, bedroom.maxZ - r);
        const atOpenBedDoor =
          doorsOpen.bedroom &&
          z >= bedroom.doorZ - bedroom.doorHalf &&
          z <= bedroom.doorZ + bedroom.doorHalf;
        if (!atOpenBedDoor) {
          x = Math.min(bedroom.maxX - r, x);
        }
        return { x, z };
      }

      if (prevRoom === 'kitchen') {
        x = THREE.MathUtils.clamp(x, kitchen.minX + r, kitchen.maxX - r);
        z = Math.max(kitchen.minZ + r, z);
        const atOpenKitchenDoor =
          doorsOpen.kitchen &&
          x >= kitchen.doorX - kitchen.doorHalf &&
          x <= kitchen.doorX + kitchen.doorHalf;
        if (!atOpenKitchenDoor) {
          z = Math.min(kitchen.maxZ - r, z);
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
        if (z > bathroom.minZ - r && z < bathroom.maxZ + r && x < bathroom.maxX + r && prevX >= bathroom.maxX) {
          const atOpenBathDoor =
            doorsOpen.bathroom &&
            z >= bathroom.doorZ - bathroom.doorHalf &&
            z <= bathroom.doorZ + bathroom.doorHalf;
          if (!atOpenBathDoor) {
            x = Math.max(bathroom.maxX + r, x);
          }
        }
        // Prevent entering Bathroom/Bedroom/Kitchen from Lv3-5 perimeter wrap-around hallways
        if (x < bathroom.maxX && x > bathroom.minX - r) {
          if (prevZ >= bathroom.maxZ && z < bathroom.maxZ + r) z = bathroom.maxZ + r;
          if (prevZ <= bedroom.minZ && z > bedroom.minZ - r) z = bedroom.minZ - r;
          if (prevX <= bedroom.minX && x > bedroom.minX - r && z < bathroom.maxZ + r && z > bedroom.minZ - r) {
            x = bedroom.minX - r;
          }
        }

        // Prevent entering Bedroom from Living Hall unless its door is open and aligned
        if (z < bedroom.maxZ + r && z > bedroom.minZ - r && x < bedroom.maxX + r && prevX >= bedroom.maxX) {
          const atOpenBedDoor =
            doorsOpen.bedroom &&
            z >= bedroom.doorZ - bedroom.doorHalf &&
            z <= bedroom.doorZ + bedroom.doorHalf;
          if (!atOpenBedDoor) {
            x = Math.max(bedroom.maxX + r, x);
          }
        }

        // Prevent entering Kitchen from Living Hall unless its door is open and aligned
        if (x > kitchen.minX - r && x < kitchen.maxX + r && z < kitchen.maxZ + r) {
          if (prevX <= kitchen.minX && x > kitchen.minX - r) {
            x = kitchen.minX - r;
          } else if (prevX >= kitchen.maxX && x < kitchen.maxX + r) {
            x = kitchen.maxX + r;
          } else if (prevZ >= kitchen.maxZ && z < kitchen.maxZ + r) {
            const atOpenKitchenDoor =
              doorsOpen.kitchen &&
              x >= kitchen.doorX - kitchen.doorHalf &&
              x <= kitchen.doorX + kitchen.doorHalf;
            if (!atOpenKitchenDoor) {
              z = kitchen.maxZ + r;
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
      const pr = 0.32;
      const obstacles = worldRefs.obstacles;
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < obstacles.length; i++) {
          const ob = obstacles[i];
          if (
            cxPos < ob.minX - pr ||
            cxPos > ob.maxX + pr ||
            czPos < ob.minZ - pr ||
            czPos > ob.maxZ + pr
          ) {
            continue;
          }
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

    const _vehColPos = { x: 0, z: 0 };
    function pushOutOrientedBox(
      px: number,
      pz: number,
      bx: number,
      bz: number,
      byaw: number,
      halfW: number,
      halfL: number
    ) {
      const cosB = Math.cos(byaw);
      const sinB = Math.sin(byaw);
      const rx = px - bx;
      const rz = pz - bz;
      // Forward axis of vehicle (+Z local) points along (sinB, cosB); Right (+X local) along (cosB, -sinB)
      const localX = rx * cosB - rz * sinB;
      const localZ = rx * sinB + rz * cosB;
      const cx = THREE.MathUtils.clamp(localX, -halfW, halfW);
      const cz = THREE.MathUtils.clamp(localZ, -halfL, halfL);
      const dx = localX - cx;
      const dz = localZ - cz;
      const distSq = dx * dx + dz * dz;
      const pad = 0.34;
      if (distSq < pad * pad) {
        let outLX = localX;
        let outLZ = localZ;
        if (distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          const push = pad - dist;
          outLX += (dx / dist) * push;
          outLZ += (dz / dist) * push;
        } else {
          const dLeft = Math.abs(localX + halfW);
          const dRight = Math.abs(halfW - localX);
          const dBack = Math.abs(localZ + halfL);
          const dFront = Math.abs(halfL - localZ);
          const m = Math.min(dLeft, dRight, dBack, dFront);
          if (m === dLeft) outLX = -halfW - pad;
          else if (m === dRight) outLX = halfW + pad;
          else if (m === dBack) outLZ = -halfL - pad;
          else outLZ = halfL + pad;
        }
        _vehColPos.x = bx + outLX * cosB + outLZ * sinB;
        _vehColPos.z = bz - outLX * sinB + outLZ * cosB;
        return true;
      }
      return false;
    }

    function pushOutOrientedOffsetBox(
      px: number,
      pz: number,
      bx: number,
      bz: number,
      byaw: number,
      offX: number,
      offZ: number,
      halfW: number,
      halfL: number,
      pad = 0.34
    ) {
      const cosB = Math.cos(byaw);
      const sinB = Math.sin(byaw);
      const rx = px - bx;
      const rz = pz - bz;
      const localX = rx * cosB - rz * sinB;
      const localZ = rx * sinB + rz * cosB;
      const minX = offX - halfW;
      const maxX = offX + halfW;
      const minZ = offZ - halfL;
      const maxZ = offZ + halfL;
      const cx = THREE.MathUtils.clamp(localX, minX, maxX);
      const cz = THREE.MathUtils.clamp(localZ, minZ, maxZ);
      const dx = localX - cx;
      const dz = localZ - cz;
      const distSq = dx * dx + dz * dz;
      if (distSq < pad * pad) {
        let outLX = localX;
        let outLZ = localZ;
        if (distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          const push = pad - dist;
          outLX += (dx / dist) * push;
          outLZ += (dz / dist) * push;
        } else {
          const dLeft = Math.abs(localX - minX);
          const dRight = Math.abs(maxX - localX);
          const dBack = Math.abs(localZ - minZ);
          const dFront = Math.abs(maxZ - localZ);
          const m = Math.min(dLeft, dRight, dBack, dFront);
          if (m === dLeft) outLX = minX - pad;
          else if (m === dRight) outLX = maxX + pad;
          else if (m === dBack) outLZ = minZ - pad;
          else outLZ = maxZ + pad;
        }
        _vehColPos.x = bx + outLX * cosB + outLZ * sinB;
        _vehColPos.z = bz - outLX * sinB + outLZ * cosB;
        return true;
      }
      return false;
    }

    function pushOutJetComposite(
      px: number,
      pz: number,
      jx: number,
      jz: number,
      jyaw: number,
      pad: number
    ) {
      let cx = px;
      let cz = pz;
      let hit = false;
      // Nosecone + fuselage + tail APU
      if (pushOutOrientedOffsetBox(cx, cz, jx, jz, jyaw, 0, -0.1, 1.05, 5.55, pad)) {
        cx = _vehColPos.x;
        cz = _vehColPos.z;
        hit = true;
      }
      // Swept main wings + winglets
      if (pushOutOrientedOffsetBox(cx, cz, jx, jz, jyaw, 0, 0.05, 5.45, 1.48, pad)) {
        cx = _vehColPos.x;
        cz = _vehColPos.z;
        hit = true;
      }
      // Port & starboard turbofan engine nacelles
      if (pushOutOrientedOffsetBox(cx, cz, jx, jz, jyaw, -2.35, 0.32, 0.52, 1.02, pad)) {
        cx = _vehColPos.x;
        cz = _vehColPos.z;
        hit = true;
      }
      if (pushOutOrientedOffsetBox(cx, cz, jx, jz, jyaw, 2.35, 0.32, 0.52, 1.02, pad)) {
        cx = _vehColPos.x;
        cz = _vehColPos.z;
        hit = true;
      }
      // Horizontal tailplanes
      if (pushOutOrientedOffsetBox(cx, cz, jx, jz, jyaw, 0, -4.68, 2.08, 0.68, pad)) {
        cx = _vehColPos.x;
        cz = _vehColPos.z;
        hit = true;
      }
      _vehColPos.x = cx;
      _vehColPos.z = cz;
      return hit;
    }

    function pushOutHeliComposite(
      px: number,
      pz: number,
      hx: number,
      hz: number,
      hyaw: number,
      pad: number
    ) {
      let cx = px;
      let cz = pz;
      let hit = false;
      // Forward bubble canopy + cabin + skids
      if (pushOutOrientedOffsetBox(cx, cz, hx, hz, hyaw, 0, 0.24, 0.98, 1.75, pad)) {
        cx = _vehColPos.x;
        cz = _vehColPos.z;
        hit = true;
      }
      // Tail boom + horizontal stabilizers
      if (pushOutOrientedOffsetBox(cx, cz, hx, hz, hyaw, 0, -2.55, 0.85, 1.25, pad)) {
        cx = _vehColPos.x;
        cz = _vehColPos.z;
        hit = true;
      }
      _vehColPos.x = cx;
      _vehColPos.z = cz;
      return hit;
    }

    function updateLightingForTime(
      minutes: number,
      weather: WeatherType,
      tElapsed: number,
      tDelta: number,
      lowQualityTierNow: boolean
    ) {
      const hour = minutes / 60;
      const isNight = hour >= 20.5 || hour < 5.5;
      const isDawn = hour >= 5.5 && hour < 6.5;
      const isDusk = hour >= 17.5 && hour < 20.5;
      const indoorIntensity = isNight ? 2.95 : isDusk ? 2.35 : isDawn ? 1.4 : 0;

      const indoorArr = worldRefs.indoorLights;
      for (let i = 0; i < indoorArr.length; i++) {
        const l = indoorArr[i];
        if (!l.userData?.pooledExterior) {
          l.intensity = indoorIntensity;
        }
        l.visible = l.intensity > 0.01;
      }

      if (isNight) {
        ambientFill.intensity = isTouchDevice ? 0.38 : 0.32;
      } else if (isDawn) {
        ambientFill.intensity = isTouchDevice ? 0.34 : 0.28;
      } else if (isDusk) {
        ambientFill.intensity = isTouchDevice ? 0.35 : 0.3;
      } else {
        ambientFill.intensity = isTouchDevice ? 0.3 : lowQualityTierNow ? 0.28 : 0.24;
      }
      if (weather === 'rainy' && lightningFlash > 0.01) {
        ambientFill.intensity += lightningFlash * 0.42;
      }

      skyAtmosphere.update(
        minutes,
        weather,
        tElapsed,
        tDelta,
        sunLight,
        hemiLight,
        weather === 'rainy' ? lightningFlash : 0
      );

      (scene.background as THREE.Color).lerp(skyAtmosphere.skyColorOut, 0.08);
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.color.lerp(skyAtmosphere.fogColorOut, 0.08);
      }
      sunLight.color.lerp(skyAtmosphere.sunLightColorOut, 0.08);
      hemiLight.color.lerp(skyAtmosphere.hemiSkyOut, 0.08);
      hemiLight.groundColor.lerp(skyAtmosphere.hemiGroundOut, 0.08);
      rimLight.color.lerp(skyAtmosphere.rimLightColorOut, 0.08);
      rimLight.intensity = THREE.MathUtils.lerp(
        rimLight.intensity,
        skyAtmosphere.rimIntensityTarget,
        0.08
      );
      ambientFill.color.lerp(skyAtmosphere.ambientColorOut, 0.08);
      const targetExposure = skyAtmosphere.exposureTarget + (isTouchDevice ? 0.02 : 0);
      renderer.toneMappingExposure = THREE.MathUtils.lerp(
        renderer.toneMappingExposure,
        targetExposure,
        0.08
      );
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext | WebGLRenderingContext;
      if (gl.isContextLost?.() || typeof (gl as WebGL2RenderingContext).fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const gl2 = gl as WebGL2RenderingContext;
      const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl2.flush();
      const poll = () => {
        if (disposed || gl2.isContextLost?.()) return;
        const status = sync && gl2.getSyncParameter(sync, gl2.SYNC_STATUS);
        if (status === gl2.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl2.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    let reportedSceneReady = false;
    function tick() {
      if (disposed) return;
      const now = performance.now();
      const delta = Math.min(0.08, Math.max(0.001, (now - lastTime) / 1000 || clock.getDelta()));
      lastTime = now;
      elapsed += delta;

      const gs = stateRef.current;

      if (rebuildFlagRef.current) {
        rebuildFlagRef.current = false;
        syncItemsFlagRef.current = false;
        drivenVehicle = null;
        drivenPlane = null;
        drivenHeli = null;
        drivenBoat = null;
        const reusedExt: ReusedExteriorContext = worldRefs.detachExterior();
        worldRefs.dispose(true);
        scene.remove(worldRefs.root);
        snowSystem.resetSnapshots();
        worldRefs = buildHouseWorld(
          gs.level,
          gs.ownedItems,
          gs.dirtSpotsRemaining,
          mats,
          isSoftwareGl,
          reusedExt
        );
        scene.add(worldRefs.root);
      } else if (syncItemsFlagRef.current) {
        syncItemsFlagRef.current = false;
        wasFarFromHome = false;
        worldRefs.syncOwnedItems(gs.ownedItems);
      }

      const livePair = resolveCharacterPair(gs.playerCharacterId, gs.partnerCharacterId);
      if (livePair.player.id !== lastPlayerCharId || livePair.partner.id !== lastPartnerCharId) {
        if (livePair.player.id !== lastPlayerCharId) {
          const prevPos = purnima.root.position.clone();
          const prevRotY = purnima.root.rotation.y;
          const prevVis = purnima.root.visible;
          scene.remove(purnima.root);
          purnima = createCharacterRigForPreset(livePair.player, false);
          purnima.root.position.copy(prevPos);
          purnima.root.rotation.y = prevRotY;
          purnima.root.visible = prevVis;
          applyPurnimaOutfit(purnima, gs.equippedOutfit);
          applyPurnimaAccessories(purnima, gs.equippedShoes, gs.equippedSunglasses);
          scene.add(purnima.root);
          lastPlayerCharId = livePair.player.id;
        }
        if (livePair.partner.id !== lastPartnerCharId) {
          const prevPos = umesh.root.position.clone();
          const prevRotY = umesh.root.rotation.y;
          const prevVis = umesh.root.visible;
          scene.remove(umesh.root);
          umesh = createCharacterRigForPreset(livePair.partner, true);
          umesh.root.position.copy(prevPos);
          umesh.root.rotation.y = prevRotY;
          umesh.root.visible = prevVis;
          scene.add(umesh.root);
          lastPartnerCharId = livePair.partner.id;
        }
        snowSystem.resetSnapshots();
      }

      if (lastOutfit !== gs.equippedOutfit) {
        lastOutfit = gs.equippedOutfit;
        applyPurnimaOutfit(purnima, gs.equippedOutfit);
      }
      if (lastShoes !== gs.equippedShoes || lastSunglasses !== gs.equippedSunglasses) {
        lastShoes = gs.equippedShoes;
        lastSunglasses = gs.equippedSunglasses;
        applyPurnimaAccessories(purnima, gs.equippedShoes, gs.equippedSunglasses);
      }

      let qualitySettingsDirty = false;
      if (lastQuality !== gs.settings.displayQuality) {
        lastQuality = gs.settings.displayQuality;
        adaptiveLowQuality = false;
        slowFrameTime = 0;
        fastFrameTime = 0;
        qualitySettingsDirty = true;
      }

      // Adaptive FPS protection: gently trim DPR & shadow refresh stride ONLY on sustained (<24fps) lag without killing shadows/reflections
      if (!isSoftwareGl && elapsed > 2.2 && !pausedRef.current) {
        avgFrameDelta = avgFrameDelta * 0.92 + delta * 0.08;
        const slowThresh = 0.042;
        const slowHold = 1.6;
        const fastThresh = 0.03;
        if (avgFrameDelta > slowThresh) {
          slowFrameTime += delta;
          fastFrameTime = 0;
          if (!adaptiveLowQuality && slowFrameTime > slowHold) {
            adaptiveLowQuality = true;
            qualitySettingsDirty = true;
          }
        } else if (adaptiveLowQuality && avgFrameDelta < fastThresh) {
          fastFrameTime += delta;
          slowFrameTime = 0;
          if (fastFrameTime > 2.2) {
            adaptiveLowQuality = false;
            qualitySettingsDirty = true;
          }
        } else {
          slowFrameTime = Math.max(0, slowFrameTime - delta * 0.5);
        }
      }
      if (qualitySettingsDirty && !isSoftwareGl) {
        const allowShadows = lastQuality === 'high';
        renderer.setPixelRatio(getCrispDpr(lastQuality, adaptiveLowQuality));
        renderer.shadowMap.enabled = allowShadows;
        sunLight.castShadow = allowShadows;
        if (allowShadows) {
          renderer.shadowMap.needsUpdate = true;
        }
      }
      const lowQualityTier = adaptiveLowQuality || gs.settings.displayQuality !== 'high';
      if (pmremEnvTexture) {
        const wantEnv = gs.settings.displayQuality === 'high';
        if (wantEnv && scene.environment !== pmremEnvTexture) {
          scene.environment = pmremEnvTexture;
        } else if (!wantEnv && scene.environment !== null) {
          scene.environment = null;
        }
      }

      if (!renderer.shadowMap.autoUpdate && renderer.shadowMap.enabled) {
        const shadowStride = isTouchDevice
          ? adaptiveLowQuality
            ? 4
            : 3
          : adaptiveLowQuality
            ? 3
            : 2;
        shadowFrameCounter = (shadowFrameCounter + 1) % shadowStride;
        if (shadowFrameCounter === 0) {
          renderer.shadowMap.needsUpdate = true;
        }
      }

      const wideFovNow = Boolean(gs.settings.wideFov);
      if (lastWideFov !== wideFovNow) {
        lastWideFov = wideFovNow;
        camEaseElapsed = Math.min(camEaseElapsed, 0.25);
        camEaseDuration = 0.65;
      }

      const distFromHome = Math.hypot(pPos.x, pPos.z);
      const farFromHomeNow = distFromHome > 44 && currentRoom === 'outdoor';
      if (farFromHomeNow && !wasFarFromHome) {
        wasFarFromHome = true;
        worldRefs.aquarium.group.visible = false;
        worldRefs.cat.group.visible = false;
        worldRefs.dog.group.visible = false;
        if (worldRefs.diamondCat) worldRefs.diamondCat.group.visible = false;
        if (worldRefs.diamondDog) worldRefs.diamondDog.group.visible = false;
        worldRefs.catFeeding.group.visible = false;
        worldRefs.dogFeeding.group.visible = false;
        worldRefs.petTower.group.visible = false;
        worldRefs.dirtGroup.visible = false;
      } else if (!farFromHomeNow && wasFarFromHome) {
        wasFarFromHome = false;
        worldRefs.dirtGroup.visible = true;
        worldRefs.syncOwnedItems(gs.ownedItems);
      }

      if (!farFromHomeNow) {
        worldRefs.gardenBed.updateAnimations(elapsed);
        for (let fi = 0; fi < worldRefs.wallFans.length; fi++) {
          const wf = worldRefs.wallFans[fi];
          wf.bladesPivot.rotation.z -= delta * 13.5;
          wf.headPivot.rotation.y = Math.sin(elapsed * 1.1 + fi * 1.4) * 0.44;
        }

        // Throttle Date allocation & digital clock redraw to once per integer wall second
        const wallSecNow = Math.floor(Date.now() / 1000);
        if (wallSecNow !== lastWallClockSec) {
          lastWallClockSec = wallSecNow;
          const liveWallDate = new Date();
          if (worldRefs.clockHourPivot && worldRefs.clockMinutePivot && worldRefs.clockSecondPivot) {
            const secFloat = liveWallDate.getSeconds();
            const minFloat = liveWallDate.getMinutes() + secFloat / 60;
            const hrFloat = (liveWallDate.getHours() % 12) + minFloat / 60;
            worldRefs.clockHourPivot.rotation.z = -(hrFloat / 12) * Math.PI * 2;
            worldRefs.clockMinutePivot.rotation.z = -(minFloat / 60) * Math.PI * 2;
            worldRefs.clockSecondPivot.rotation.z = -(secFloat / 60) * Math.PI * 2;
          }
          worldRefs.updateDigitalClock(liveWallDate);
        }
      }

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
        } else if (cmd.type === 'ring_mandir_bell') {
          worldRefs.nepalWorld.triggerBellRing();
        } else if (cmd.type === 'open_and_enter') {
          if (cmd.room === 'bathroom') {
            // Auto-close bathroom door right behind Purnima after entering!
            doorsOpen.bathroom = false;
            doorAngles.bathroom = -1.42;
            pPos.x = -4.25;
            pPos.z = 1.8;
            pPos.yaw = -Math.PI / 2;
          } else {
            doorsOpen[cmd.room] = true;
            if (cmd.room === 'kitchen') {
              pPos.x = 4.2;
              pPos.z = -1.15;
              pPos.yaw = Math.PI;
            } else if (cmd.room === 'bedroom') {
              pPos.x = -3.72;
              pPos.z = -3.0;
              pPos.yaw = -Math.PI / 2;
            }
          }
          if (cmd.targetAfter) {
            autoWalkTargetRef.current = { x: cmd.targetAfter.x, z: cmd.targetAfter.z };
          }
        } else if (cmd.type === 'exit_room') {
          doorsOpen[cmd.room] = false;
          if (cmd.room === 'bathroom') {
            pPos.x = -2.6;
            pPos.z = 1.8;
            pPos.yaw = Math.PI / 2;
          } else if (cmd.room === 'kitchen') {
            pPos.x = 4.2;
            pPos.z = 0.05;
            pPos.yaw = 0;
          } else if (cmd.room === 'bedroom') {
            pPos.x = -2.6;
            pPos.z = -3.0;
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
      const isFeedCatChore = actionRef.current === 'feedCat';
      const isFeedDogChore = actionRef.current === 'feedDog';
      const isGardenChore = actionRef.current === 'waterGarden';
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
        isFeedCatChore ||
        isFeedDogChore ||
        isGardenChore ||
        isOfficeWorkChore;

      if (worldToastCooldown > 0) worldToastCooldown = Math.max(0, worldToastCooldown - delta);
      if (crashSfxCooldown > 0) crashSfxCooldown = Math.max(0, crashSfxCooldown - delta);
      if (hornSfxCooldown > 0) hornSfxCooldown = Math.max(0, hornSfxCooldown - delta);
      if (fallSfxCooldown > 0) fallSfxCooldown = Math.max(0, fallSfxCooldown - delta);
      if (fireCrackleCooldown > 0) fireCrackleCooldown = Math.max(0, fireCrackleCooldown - delta);
      if (revSfxCooldown > 0) revSfxCooldown = Math.max(0, revSfxCooldown - delta);
      if (birdChirpSfxCooldown > 0) birdChirpSfxCooldown = Math.max(0, birdChirpSfxCooldown - delta);
      if (blastShakeTimer > 0) blastShakeTimer = Math.max(0, blastShakeTimer - delta);

      // Process GTA-style Vehicle & Jet Plane Commands
      if (vehicleCommandRef?.current) {
        const vCmd = vehicleCommandRef.current;
        vehicleCommandRef.current = null;
        if (
          vCmd.type === 'enter_nearest' &&
          !drivenVehicle &&
          !drivenPlane &&
          !drivenHeli &&
          !drivenBoat &&
          !isLiveChore &&
          currentRoom === 'outdoor'
        ) {
          let bestVeh: StreetVehicleRig | null = null;
          let bestDist = 3.5;
          let nearWrecked = false;
          for (let vi = 0; vi < worldRefs.outdoor.vehicles.length; vi++) {
            const veh = worldRefs.outdoor.vehicles[vi];
            if (veh.hijacked) continue;
            const d = Math.hypot(veh.x - pPos.x, veh.z - pPos.z);
            if (veh.explodedTimer > 0) {
              if (d < 3.5) nearWrecked = true;
              continue;
            }
            if (d < bestDist) {
              bestDist = d;
              bestVeh = veh;
            }
          }
          const heli = worldRefs.nepalWorld.airport.helicopter;
          const heliDist = Math.hypot(heli.x - pPos.x, heli.z - pPos.z);
          const nearHeli = heliDist < 5.6 && heli.y < 2.6;

          const jet = worldRefs.nepalWorld.airport.plane;
          const planeDist = Math.hypot(jet.x - pPos.x, jet.z - pPos.z);
          const nearJet = planeDist < 7.6 && jet.y < 2.2;

          let bestBoat: PhewaBoatRig | null = null;
          let bestBoatDist = 5.4;
          const lakeBoats = worldRefs.nepalWorld.cityWorld.phewaBoats;
          for (let bi = 0; bi < lakeBoats.length; bi++) {
            const bt = lakeBoats[bi];
            if (bt.riddenByPlayer) continue;
            const bd = Math.hypot(bt.x - pPos.x, bt.z - pPos.z);
            if (bd < bestBoatDist) {
              bestBoatDist = bd;
              bestBoat = bt;
            }
          }

          if (bestBoat && !bestVeh && !nearHeli && !nearJet) {
            drivenBoat = bestBoat;
            bestBoat.riddenByPlayer = true;
            bestBoat.parkedByPlayer = true;
            bestBoat.speed = 0;
            autoWalkTargetRef.current = null;
            playerStumbleTimer = 0;
            wasThrottleRevActive = false;
            sound.playSplash();
            worldToastCallbackRef.current?.(
              `Boarded ${bestBoat.label}! Joystick / WASD le Phewa Taal ma boat chalaunu hos!`
            );
          } else if (nearHeli && (!nearJet || heliDist <= planeDist) && (!bestVeh || heliDist < bestDist + 1.2)) {
            drivenHeli = heli;
            heli.speed = 0;
            heli.vy = 0;
            autoWalkTargetRef.current = null;
            playerStumbleTimer = 0;
            wasThrottleRevActive = false;
            sound.playJetTakeoffChime();
            sound.playEngineRev('helicopter', 0.85);
            worldToastCallbackRef.current?.(
              'Boarded Rescue Helicopter! Hold UP ↑ (or Space) to lift off vertically!'
            );
          } else if (nearJet && (!bestVeh || planeDist < bestDist + 1.2)) {
            drivenPlane = jet;
            jet.speed = 0;
            jet.vy = 0;
            autoWalkTargetRef.current = null;
            playerStumbleTimer = 0;
            wasThrottleRevActive = false;
            sound.playJetTakeoffChime();
            sound.playEngineRev('plane', 0.88);
            worldToastCallbackRef.current?.(
              'Boarded Himalayan Jet! Push Joystick + hold UP ↑ to take off down Runway 02!'
            );
          } else if (bestVeh) {
            drivenVehicle = bestVeh;
            bestVeh.hijacked = true;
            bestVeh.parkedByPlayer = true;
            bestVeh.crashTimer = 0;
            bestVeh.speed = 0;
            bestVeh.vx = 0;
            bestVeh.vz = 0;
            for (let oi = 0; oi < bestVeh.npcOccupantRoots.length; oi++) {
              bestVeh.npcOccupantRoots[oi].visible = false;
            }
            autoWalkTargetRef.current = null;
            playerStumbleTimer = 0;
            wasThrottleRevActive = false;
            sound.playEngineRev(bestVeh.kind, 0.92);
            worldToastCallbackRef.current?.(
              bestVeh.fireHeat >= 0.5
                ? `Hosiyar! ${bestVeh.label} ma aago lageko cha!`
                : bestVeh.kind === 'car'
                  ? `Driving ${bestVeh.label}! Use joystick or WASD to steer.`
                  : `Riding ${bestVeh.label}!`
            );
          } else if (nearWrecked && worldToastCooldown <= 0) {
            worldToastCallbackRef.current?.('Gadhi jaleko cha! Alik ber ma aafai thik huncha!');
            worldToastCooldown = 2.4;
          }
        } else if (vCmd.type === 'exit' && drivenHeli) {
          const dh = drivenHeli;
          const floorY = getNepalSurfaceFloorY(dh.x, dh.z);
          const airborne = dh.y > floorY + 1.8;
          if (airborne) {
            dh.x = dh.homeX;
            dh.z = dh.homeZ;
            dh.y = 0.08;
            dh.yaw = dh.homeYaw;
            dh.pitch = 0;
            dh.roll = 0;
            dh.speed = 0;
            dh.vy = 0;
            dh.group.position.set(dh.x, dh.y, dh.z);
            dh.group.rotation.set(0, dh.yaw, 0);
            dh.bodyGroup.rotation.set(0, 0, 0);
            pPos.x = dh.homeX - 2.6;
            pPos.z = dh.homeZ - 2.4;
            pPos.y = 0;
            pPos.yaw = 0;
            worldToastCallbackRef.current?.(
              'Safe sky return! Helicopter parked back on Helipad H.'
            );
          } else {
            dh.speed = 0;
            dh.vy = 0;
            dh.pitch = 0;
            dh.roll = 0;
            dh.y = floorY;
            dh.group.position.set(dh.x, dh.y, dh.z);
            dh.group.rotation.set(0, dh.yaw, 0);
            dh.bodyGroup.rotation.set(0, 0, 0);
            const cosH = Math.cos(dh.yaw);
            const sinH = Math.sin(dh.yaw);
            pPos.x = THREE.MathUtils.clamp(dh.x - cosH * 1.65 + sinH * 0.2, -345, 385);
            pPos.z = THREE.MathUtils.clamp(dh.z + sinH * 1.65 + cosH * 0.2, -195, 185);
            pPos.y = getSurfaceFloorY(pPos.x, pPos.z, worldRefs.bounds, worldRefs.neighborHouses);
            pPos.yaw = dh.yaw;
          }
          purnima.root.visible = true;
          purnima.root.scale.setScalar(0.75);
          pShadow.visible = true;
          drivenHeli = null;
          isDrivingNow = false;
          isFlyingNow = false;
          sound.playTap();
        } else if (vCmd.type === 'exit' && drivenPlane) {
          const dp = drivenPlane;
          const floorY = getNepalSurfaceFloorY(dp.x, dp.z);
          const airborne = dp.y > floorY + 1.6;
          if (airborne) {
            // Safe sky-return parachute landing right back at Tribhuvan Airport Gate
            dp.x = dp.homeX;
            dp.z = dp.homeZ;
            dp.y = 0;
            dp.yaw = dp.homeYaw;
            dp.pitch = 0;
            dp.roll = 0;
            dp.speed = 0;
            dp.vy = 0;
            dp.group.position.set(dp.x, dp.y, dp.z);
            dp.group.rotation.set(0, dp.yaw, 0);
            dp.bodyGroup.rotation.set(0, 0, 0);
            for (let gi = 0; gi < dp.landingGear.length; gi++) {
              dp.landingGear[gi].visible = true;
              dp.landingGear[gi].scale.y = 1;
            }
            pPos.x = dp.homeX + 2.4;
            pPos.z = dp.homeZ - 2.6;
            pPos.y = 0;
            pPos.yaw = 0;
            worldToastCallbackRef.current?.(
              'Safe parachute return! Himalayan Jet parked back at Tribhuvan Airport.'
            );
          } else {
            dp.speed = 0;
            dp.vy = 0;
            dp.pitch = 0;
            dp.roll = 0;
            dp.y = floorY;
            dp.group.position.set(dp.x, dp.y, dp.z);
            dp.group.rotation.set(0, dp.yaw, 0);
            dp.bodyGroup.rotation.set(0, 0, 0);
            const cosP = Math.cos(dp.yaw);
            const sinP = Math.sin(dp.yaw);
            pPos.x = THREE.MathUtils.clamp(dp.x - cosP * 1.85 + sinP * 2.4, -345, 385);
            pPos.z = THREE.MathUtils.clamp(dp.z + sinP * 1.85 + cosP * 2.4, -195, 185);
            pPos.y = getSurfaceFloorY(pPos.x, pPos.z, worldRefs.bounds, worldRefs.neighborHouses);
            pPos.yaw = dp.yaw;
          }
          purnima.root.visible = true;
          purnima.root.scale.setScalar(0.75);
          pShadow.visible = true;
          drivenPlane = null;
          isDrivingNow = false;
          isFlyingNow = false;
          sound.playTap();
        } else if (vCmd.type === 'exit' && drivenVehicle) {
          const dv = drivenVehicle;
          dv.hijacked = false;
          dv.parkedByPlayer = true;
          dv.speed = 0;
          dv.crashRoll = 0;
          dv.crashPitch = 0;
          dv.group.rotation.set(0, dv.yaw, 0);
          const cosV = Math.cos(dv.yaw);
          const sinV = Math.sin(dv.yaw);
          const exitSide = dv.kind === 'car' ? 1.42 : 1.05;
          pPos.x = THREE.MathUtils.clamp(dv.x - cosV * exitSide, -345, 385);
          pPos.z = THREE.MathUtils.clamp(dv.z + sinV * exitSide, -195, 185);
          pPos.y = getSurfaceFloorY(pPos.x, pPos.z, worldRefs.bounds, worldRefs.neighborHouses);
          pPos.yaw = dv.yaw;
          purnima.root.scale.setScalar(0.75);
          drivenVehicle = null;
          isDrivingNow = false;
          sound.playTap();
        } else if (vCmd.type === 'exit' && drivenBoat) {
          const bt = drivenBoat;
          bt.riddenByPlayer = false;
          bt.speed = 0;
          bt.wakeMesh.visible = false;
          const safeBt = clampToPhewaLakeWater(bt.x, bt.z, 3.6);
          bt.x = safeBt.x;
          bt.z = safeBt.z;
          // Drop player safely onto nearby pier or Tal Barahi island if close, else swimming beside the boat
          const nePierX = PHEWA_LAKE.cx + 34.0;
          const nePierZ = PHEWA_LAKE.cz - 38.0;
          const wPierX = PHEWA_LAKE.cx - 66.0;
          const wPierZ = PHEWA_LAKE.cz - 4.0;
          if (Math.hypot(bt.x - nePierX, bt.z - nePierZ) < 8.5) {
            pPos.x = nePierX;
            pPos.z = nePierZ - 0.5;
            pPos.y = 0.25;
          } else if (Math.hypot(bt.x - wPierX, bt.z - wPierZ) < 7.8) {
            pPos.x = wPierX - 1.5;
            pPos.z = wPierZ;
            pPos.y = 0.25;
          } else if (Math.hypot(bt.x - TAL_BARAHI_ISLAND.cx, bt.z - TAL_BARAHI_ISLAND.cz) < 13.8) {
            pPos.x = TAL_BARAHI_ISLAND.cx;
            pPos.z = TAL_BARAHI_ISLAND.cz - 4.6;
            pPos.y = 0.72;
          } else {
            const sideX = bt.x - Math.cos(bt.yaw) * 1.45;
            const sideZ = bt.z + Math.sin(bt.yaw) * 1.45;
            const safeExit = clampToPhewaLakeWater(sideX, sideZ, 2.5);
            pPos.x = safeExit.x;
            pPos.z = safeExit.z;
            pPos.y = -0.05;
          }
          pPos.yaw = bt.yaw;
          purnima.root.visible = true;
          purnima.root.scale.setScalar(0.75);
          purnima.root.rotation.set(0, pPos.yaw, 0);
          purnima.root.position.set(pPos.x, pPos.y, pPos.z);
          pShadow.visible = true;
          drivenBoat = null;
          isDrivingNow = false;
          sound.playSplash();
        } else if (vCmd.type === 'horn' && drivenBoat) {
          sound.playTap();
        } else if (vCmd.type === 'horn' && (drivenPlane || drivenHeli)) {
          sound.playJetTakeoffChime();
        } else if (vCmd.type === 'horn' && drivenVehicle) {
          if (drivenVehicle.kind === 'car') sound.playCarHorn(1.0, 0.24, true);
          else sound.playBikeHorn();
          // Startle nearby pedestrians on horn blast
          for (let pi = 0; pi < worldRefs.outdoor.pedestrians.length; pi++) {
            const ped = worldRefs.outdoor.pedestrians[pi];
            if (ped.fallTimer > 0) continue;
            const pdx = ped.x - drivenVehicle.x;
            const pdz = ped.z - drivenVehicle.z;
            const pd = Math.hypot(pdx, pdz);
            if (pd < 6.5 && pd > 0.05) {
              ped.vx = (pdx / pd) * 1.4;
              ped.vz = (pdz / pd) * 1.2;
            }
          }
        }
      }

      // 1. Movement Input (Walking OR GTA-style Vehicle Driving!)
      const joySens = gs.settings.joystickSensitivity ?? 1;
      const usingJoystick =
        joystickRef.current.active &&
        !(
          keys['KeyW'] ||
          keys['ArrowUp'] ||
          keys['KeyS'] ||
          keys['ArrowDown'] ||
          keys['KeyA'] ||
          keys['ArrowLeft'] ||
          keys['KeyD'] ||
          keys['ArrowRight']
        );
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
      let playerStepSpeed = 0;
      let isPlayerTurbo = false;

      if (isBrushingOrWashing) {
        doorsOpen.bathroom = false;
        nextX = THREE.MathUtils.damp(pPos.x, -5.9, 8, delta);
        nextZ = THREE.MathUtils.damp(pPos.z, 1.85, 8, delta);
        pPos.yaw = -Math.PI / 2;
      } else if (isKitchenSinkChore) {
        doorsOpen.kitchen = true;
        nextX = THREE.MathUtils.damp(pPos.x, 3.73, 8, delta);
        nextZ = THREE.MathUtils.damp(pPos.z, -4.08, 8, delta);
        pPos.yaw = Math.PI;
      } else if (isKitchenStoveChore) {
        doorsOpen.kitchen = true;
        const targetX = liveChoreKindRef.current === 'pack_tiffin' ? 4.48 : 4.95;
        nextX = THREE.MathUtils.damp(pPos.x, targetX, 8, delta);
        nextZ = THREE.MathUtils.damp(pPos.z, -4.08, 8, delta);
        pPos.yaw = Math.PI;
      } else if (isWashClothesChore) {
        doorsOpen.bathroom = false;
        doorsOpen.kitchen = false;
        doorsOpen.bedroom = false;
        nextX = THREE.MathUtils.damp(
          pPos.x,
          liveStepCountRef.current === 1 ? -2.76 : -2.55,
          8,
          delta
        );
        nextZ = THREE.MathUtils.damp(pPos.z, 2.75, 8, delta);
        pPos.yaw = 0;
      } else if (isFoldClothesChore) {
        doorsOpen.bathroom = false;
        doorsOpen.kitchen = false;
        doorsOpen.bedroom = false;
        nextX = THREE.MathUtils.damp(pPos.x, -1.39, 8, delta);
        nextZ = THREE.MathUtils.damp(pPos.z, 2.75, 8, delta);
        pPos.yaw = 0.25;
      } else if (isTikTokChore) {
        doorsOpen.bathroom = false;
        doorsOpen.kitchen = false;
        doorsOpen.bedroom = false;
        nextX = THREE.MathUtils.damp(pPos.x, 2.15, 8, delta);
        nextZ = THREE.MathUtils.damp(pPos.z, 2.45, 8, delta);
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
        nextX = THREE.MathUtils.damp(pPos.x, 5.8, 8, delta);
        nextZ = THREE.MathUtils.damp(pPos.z, 1.85, 8, delta);
        pPos.yaw = -Math.PI / 2;
      } else if (isWatchTVChore) {
        doorsOpen.bathroom = false;
        doorsOpen.kitchen = false;
        doorsOpen.bedroom = false;
        nextX = THREE.MathUtils.damp(pPos.x, -0.58, 8, delta);
        nextZ = THREE.MathUtils.damp(pPos.z, -1.95, 8, delta);
        pPos.yaw = Math.PI;
      } else if (isFeedFishChore) {
        doorsOpen.bathroom = false;
        doorsOpen.kitchen = false;
        doorsOpen.bedroom = false;
        nextX = THREE.MathUtils.damp(pPos.x, -2.35, 8, delta);
        nextZ = THREE.MathUtils.damp(pPos.z, -3.92, 8, delta);
        pPos.yaw = Math.PI;
      } else if (isFeedCatChore) {
        doorsOpen.bathroom = false;
        doorsOpen.kitchen = false;
        doorsOpen.bedroom = false;
        nextX = THREE.MathUtils.damp(pPos.x, -1.22, 8, delta);
        nextZ = THREE.MathUtils.damp(pPos.z, 0.66, 8, delta);
        pPos.yaw = Math.PI;
      } else if (isFeedDogChore) {
        doorsOpen.bathroom = false;
        doorsOpen.kitchen = false;
        doorsOpen.bedroom = false;
        nextX = THREE.MathUtils.damp(pPos.x, -4.65, 8, delta);
        nextZ = THREE.MathUtils.damp(pPos.z, 8.56, 8, delta);
        pPos.yaw = Math.PI;
      } else if (isGardenChore) {
        doorsOpen.bathroom = false;
        doorsOpen.kitchen = false;
        doorsOpen.bedroom = false;
        nextX = THREE.MathUtils.damp(pPos.x, 1.62, 8, delta);
        nextZ = THREE.MathUtils.damp(pPos.z, 6.25, 8, delta);
        pPos.yaw = Math.PI / 2;
      } else if (drivenVehicle && !isLiveChore) {
        isDrivingNow = true;
        isFlyingNow = false;
        // GTA Vice City Style Driving & Steering with Accelerator (GAS) & Brake/Reverse (BREK)!
        const dv = drivenVehicle;
        const cruiseMax = dv.kind === 'motorbike' ? 15.6 : dv.kind === 'car' ? (dv.isSports ? 16.0 : 13.8) : 11.2;
        const turboMax = dv.kind === 'motorbike' ? 21.5 : dv.kind === 'car' ? (dv.isSports ? 23.5 : 19.2) : 15.0;
        const maxReverse = -6.0;
        const turnRate = dv.kind === 'car' ? 2.75 : 3.55;
        let steerLean = 0;

        const vCtrl = vehicleControlInputRef?.current ?? { gas: false, brake: false };
        const gasPressed = vCtrl.gas || Boolean(keys['ShiftLeft'] || keys['ShiftRight']);
        const brakePressed = vCtrl.brake || Boolean(keys['Space']);
        isPlayerTurbo = gasPressed;
        const revEdge =
          gasPressed ||
          ((Boolean(keys['KeyW'] || keys['ArrowUp']) || (usingJoystick && hasManualInput)) &&
            Math.abs(dv.speed) < 1.8);
        if (revEdge && !wasThrottleRevActive && revSfxCooldown <= 0) {
          sound.playEngineRev(dv.kind, gasPressed ? 1.0 : 0.72);
          revSfxCooldown = 0.82;
        }
        wasThrottleRevActive = revEdge;
        let isBraking = false;

        if (usingJoystick && hasManualInput) {
          const len = Math.hypot(moveX, moveZ);
          const nx = moveX / Math.max(1, len);
          const nz = moveZ / Math.max(1, len);
          const sinY = Math.sin(camYaw);
          const cosY = Math.cos(camYaw);
          const worldDX = nx * cosY + nz * sinY;
          const worldDZ = -nx * sinY + nz * cosY;
          const desiredYaw = Math.atan2(worldDX, worldDZ);
          let yDiff = desiredYaw - dv.yaw;
          while (yDiff > Math.PI) yDiff -= Math.PI * 2;
          while (yDiff < -Math.PI) yDiff += Math.PI * 2;
          const clampedTurn = THREE.MathUtils.clamp(yDiff * 2.2, -1, 1);
          dv.yaw += clampedTurn * turnRate * delta;
          steerLean = clampedTurn;
          if (brakePressed) {
            isBraking = true;
            if (dv.speed > 0.35) {
              dv.speed = THREE.MathUtils.damp(dv.speed, 0, 12.5, delta);
            } else {
              dv.speed = THREE.MathUtils.damp(dv.speed, maxReverse, 5.2, delta);
            }
          } else if (gasPressed) {
            dv.speed = THREE.MathUtils.damp(dv.speed, turboMax, 5.4, delta);
          } else {
            const targetSpd = Math.min(1, len) * cruiseMax * (joySens > 1 ? 1.08 : 1);
            dv.speed = THREE.MathUtils.damp(dv.speed, targetSpd, 4.6, delta);
          }
        } else {
          const throttle =
            (gasPressed || keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) -
            (brakePressed || keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
          const steer =
            (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) -
            (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0);

          if (brakePressed || keys['KeyS'] || keys['ArrowDown']) {
            isBraking = true;
            if (dv.speed > 0.35) {
              dv.speed = THREE.MathUtils.damp(dv.speed, 0, 12.5, delta);
            } else {
              dv.speed = THREE.MathUtils.damp(dv.speed, maxReverse, 5.2, delta);
            }
          } else if (gasPressed) {
            dv.speed = THREE.MathUtils.damp(dv.speed, turboMax, 5.4, delta);
          } else {
            const targetSpd = throttle > 0 ? cruiseMax : 0;
            dv.speed = THREE.MathUtils.damp(dv.speed, targetSpd, throttle === 0 ? 2.2 : 4.2, delta);
          }

          if (Math.abs(dv.speed) > 0.2 || throttle !== 0) {
            const steerSign = dv.speed < -0.2 ? -1 : 1;
            dv.yaw += steer * steerSign * turnRate * delta;
            steerLean = steer;
          }
        }

        const prevVX = dv.x;
        const prevVZ = dv.z;
        let candX = THREE.MathUtils.clamp(dv.x + Math.sin(dv.yaw) * dv.speed * delta, -350, 390);
        let candZ = THREE.MathUtils.clamp(dv.z + Math.cos(dv.yaw) * dv.speed * delta, -200, 190);

        // Keep driven vehicles out of river water (except bridges), Phewa Lake, house/garden compound & buildings
        const onAnyCarBridge =
          (candZ >= 10.75 && candZ <= 16.85) ||
          (candZ >= -38.9 && candZ <= -33.1) ||
          (candZ >= 53.1 && candZ <= 58.9);
        const hitRiverWater =
          (Math.abs(candX - getNepalRiverCenterX(candZ)) < 4.0 && !onAnyCarBridge) ||
          isInPhewaLake(candX, candZ);
        const inCompoundYard =
          candX > -12.6 && candX < 11.7 && candZ > -7.5 && candZ < 10.35 && !(candX >= 6.0 && candX <= 8.8 && candZ >= 6.2);
        const inShop = candX > -18.9 && candX < -12.3 && candZ > 1.4 && candZ < 7.6;
        const inOffice = candX > 14.7 && candX < 22.3 && candZ > 1.0 && candZ < 7.4;
        const inMandir = candX > 25.0 && candX < 32.2 && candZ > 18.8 && candZ < 26.8;
        const inAirportBuilding =
          (candX > 125.6 && candX < 146.4 && candZ > -1.0 && candZ < 8.2) ||
          (candX > 148.5 && candX < 154.5 && candZ > 1.5 && candZ < 7.5) ||
          (candX > 117.4 && candX < 129.6 && candZ > 36.2 && candZ < 46.2);
        let inNeighbor = false;
        for (let ni = 0; ni < worldRefs.neighborHouses.length; ni++) {
          const nb = worldRefs.neighborHouses[ni].spec;
          if (Math.abs(candX - nb.centerX) < 5.2 && Math.abs(candZ - nb.centerZ) < 3.6) {
            inNeighbor = true;
            break;
          }
        }

        const vehR = dv.kind === 'car' ? 0.85 : 0.44;
        let hitObject = false;
        let hitObjX = candX;
        let hitObjZ = candZ;
        for (let oi = 0; oi < worldRefs.obstacles.length; oi++) {
          const box = worldRefs.obstacles[oi];
          const closestX = THREE.MathUtils.clamp(candX, box.minX, box.maxX);
          const closestZ = THREE.MathUtils.clamp(candZ, box.minZ, box.maxZ);
          const dx = candX - closestX;
          const dz = candZ - closestZ;
          const distSq = dx * dx + dz * dz;
          if (distSq < vehR * vehR) {
            hitObject = true;
            hitObjX = closestX;
            hitObjZ = closestZ;
            const dist = Math.sqrt(distSq);
            if (dist > 0.0001) {
              const push = vehR - dist + 0.02;
              candX += (dx / dist) * push;
              candZ += (dz / dist) * push;
            } else {
              candX = prevVX;
              candZ = prevVZ;
            }
          }
        }

        // Solid collision against family driveway car, police cruiser, street traffic & parked aircraft
        if (worldRefs.drivewayCar && pushOutOrientedBox(candX, candZ, smoothCarPos.x, smoothCarPos.z, smoothCarPos.yaw, 0.9 + vehR * 0.5, 2.0 + vehR * 0.4)) {
          hitObject = true;
          hitObjX = smoothCarPos.x;
          hitObjZ = smoothCarPos.z;
          candX = _vehColPos.x;
          candZ = _vehColPos.z;
        }
        const polCar = worldRefs.outdoor.police;
        if (pushOutOrientedBox(candX, candZ, polCar.x, polCar.z, polCar.yaw, 0.92 + vehR * 0.5, 2.08 + vehR * 0.4)) {
          hitObject = true;
          hitObjX = polCar.x;
          hitObjZ = polCar.z;
          candX = _vehColPos.x;
          candZ = _vehColPos.z;
        }
        const allVehs = worldRefs.outdoor.vehicles;
        for (let vi = 0; vi < allVehs.length; vi++) {
          const ov = allVehs[vi];
          if (ov === dv || ov.explodedTimer > 0) continue;
          const oDx = candX - ov.x;
          const oDz = candZ - ov.z;
          const oDistSq = oDx * oDx + oDz * oDz;
          const minSep = vehR + (ov.kind === 'car' ? 1.15 : 0.65);
          if (oDistSq < minSep * minSep && oDistSq > 1e-6) {
            hitObject = true;
            hitObjX = ov.x;
            hitObjZ = ov.z;
            const oDist = Math.sqrt(oDistSq);
            const push = minSep - oDist + 0.02;
            candX += (oDx / oDist) * push;
            candZ += (oDz / oDist) * push;
          }
        }
        const parkedJet = worldRefs.nepalWorld.airport.plane;
        if (parkedJet.y < 2.6 && pushOutJetComposite(candX, candZ, parkedJet.x, parkedJet.z, parkedJet.yaw, vehR)) {
          hitObject = true;
          hitObjX = parkedJet.x;
          hitObjZ = parkedJet.z;
          candX = _vehColPos.x;
          candZ = _vehColPos.z;
        }
        const parkedHeli = worldRefs.nepalWorld.airport.helicopter;
        if (parkedHeli.y < 2.6 && pushOutHeliComposite(candX, candZ, parkedHeli.x, parkedHeli.z, parkedHeli.yaw, vehR)) {
          hitObject = true;
          hitObjX = parkedHeli.x;
          hitObjZ = parkedHeli.z;
          candX = _vehColPos.x;
          candZ = _vehColPos.z;
        }

        const hitBoundary =
          hitRiverWater || inCompoundYard || inShop || inOffice || inMandir || inAirportBuilding || inNeighbor;
        if (hitBoundary) {
          candX = prevVX;
          candZ = prevVZ;
        }
        if (hitBoundary || hitObject) {
          const impactSpd = Math.abs(dv.speed);
          if (impactSpd > 1.75 && dv.crashCooldown <= 0) {
            dv.crashCooldown = 0.65;
            dv.crashPitch = dv.speed >= 0 ? -0.1 : 0.1;
            dv.crashRoll = (Math.sin(elapsed * 9) >= 0 ? 1 : -1) * 0.11;
            const fxX = hitObject ? (dv.x + hitObjX) * 0.5 : dv.x;
            const fxZ = hitObject ? (dv.z + hitObjZ) * 0.5 : dv.z;
            worldRefs.outdoor.spawnCrashFx(
              fxX,
              getNepalSurfaceFloorY(fxX, fxZ) + 0.65,
              fxZ,
              impactSpd > 4.2 ? 'crash' : 'bump'
            );
            damageVehicleFromImpact(worldRefs.outdoor, dv, impactSpd, fxX, fxZ, (stage) => {
              if (stage === 'smoke') {
                worldToastCallbackRef.current?.('Dhuwa aayo! Gadhi ma aago lagna lagyo!');
              } else if (stage === 'fire') {
                worldToastCallbackRef.current?.('Gadhi ma aago lagyo! Tadha bhagnuhosh!');
              }
              worldToastCooldown = 2.6;
            });
            if (crashSfxCooldown <= 0) {
              sound.playCarCrash();
              crashSfxCooldown = 0.65;
            }
            if (hornSfxCooldown <= 0) {
              if (dv.kind === 'car') sound.playCarHorn(1.0);
              else sound.playBikeHorn();
              hornSfxCooldown = 0.55;
            }
          }
          dv.speed *= hitBoundary ? -0.35 : -0.28;
        }

        dv.x = candX;
        dv.z = candZ;
        const vFloorY = getNepalSurfaceFloorY(dv.x, dv.z);
        const fwdSin = Math.sin(dv.yaw);
        const fwdCos = Math.cos(dv.yaw);
        const yFront = getNepalSurfaceFloorY(dv.x + fwdSin * 0.9, dv.z + fwdCos * 0.9);
        const yBack = getNepalSurfaceFloorY(dv.x - fwdSin * 0.9, dv.z - fwdCos * 0.9);
        const slopePitch = Math.atan2(yBack - yFront, 1.8);
        dv.group.position.set(dv.x, vFloorY, dv.z);
        const targetLeanRoll = dv.kind === 'car' ? dv.crashRoll : -steerLean * Math.min(1, Math.abs(dv.speed) / 8) * 0.24 + dv.crashRoll;
        dv.group.rotation.set(dv.crashPitch + slopePitch, dv.yaw, targetLeanRoll);

        if (dv.carRig) {
          animateCarWheels(
            dv.carRig,
            Math.abs(dv.speed),
            delta,
            smoothMins >= 1050 || smoothMins < 390,
            isBraking
          );
        } else {
          for (let wi = 0; wi < dv.wheels.length; wi++) {
            dv.wheels[wi].rotation.x += dv.speed * delta * 3.8;
          }
          const nightVeh = smoothMins >= 1050 || smoothMins < 390;
          dv.headlightMat.emissiveIntensity = nightVeh ? 2.25 : 0;
          if (dv.taillightMat) dv.taillightMat.emissiveIntensity = isBraking ? 2.9 : nightVeh ? 1.3 : 0;
          if (dv.blinkerMat) dv.blinkerMat.emissiveIntensity = nightVeh ? 0.85 : 0;
        }

        // Seat Purnima right into the driver seat or bike/scooter saddle cleanly inside cabin!
        const cosV = Math.cos(dv.yaw);
        const sinV = Math.sin(dv.yaw);
        const lx = dv.kind === 'car' ? -0.34 : 0;
        const ly = dv.kind === 'car' ? 0.14 : dv.kind === 'motorbike' ? 0.42 : 0.38;
        const lz = dv.kind === 'car' ? -0.18 : dv.kind === 'motorbike' ? -0.14 : -0.18;
        purnima.root.scale.setScalar(dv.kind === 'car' ? 0.68 : 0.75);
        pPos.x = dv.x + lx * cosV + lz * sinV;
        pPos.z = dv.z - lx * sinV + lz * cosV;
        pPos.y = vFloorY + ly;
        pPos.yaw = dv.yaw;
        purnima.root.position.set(pPos.x, pPos.y, pPos.z);
        purnima.root.rotation.y = dv.yaw;
        pShadow.position.set(dv.x, vFloorY + 0.02, dv.z);
        playerStepSpeed = Math.abs(dv.speed);
      } else if (drivenPlane && !isLiveChore) {
        isDrivingNow = true;
        isFlyingNow = true;
        const dp = drivenPlane;
        const vCtrl = vehicleControlInputRef?.current ?? {
          gas: false,
          brake: false,
          climb: false,
          descend: false,
        };
        const gasPressed = vCtrl.gas || Boolean(keys['ShiftLeft'] || keys['ShiftRight']);
        const brakePressed = vCtrl.brake || Boolean(keys['KeyS'] || keys['ArrowDown']);
        const climbPressed = Boolean(vCtrl.climb || keys['Space'] || keys['KeyR']);
        const descendPressed = Boolean(vCtrl.descend || keys['KeyC'] || keys['KeyF']);
        isPlayerTurbo = gasPressed;
        const revEdgePlane = gasPressed || (climbPressed && dp.speed < 8);
        if (revEdgePlane && !wasThrottleRevActive && revSfxCooldown <= 0) {
          sound.playEngineRev('plane', 0.95);
          revSfxCooldown = 1.05;
        }
        wasThrottleRevActive = revEdgePlane;

        const floorNow = getNepalSurfaceFloorY(dp.x, dp.z);
        const inAir = dp.y > floorNow + 0.16;
        const cruiseAir = 24.0;
        const turboAir = 38.0;
        const turnRate = inAir ? 1.58 : 2.15;
        let steerLean = 0;

        if (usingJoystick && hasManualInput) {
          const len = Math.hypot(moveX, moveZ);
          const nx = moveX / Math.max(1, len);
          const nz = moveZ / Math.max(1, len);
          const sinY = Math.sin(camYaw);
          const cosY = Math.cos(camYaw);
          const worldDX = nx * cosY + nz * sinY;
          const worldDZ = -nx * sinY + nz * cosY;
          const desiredYaw = Math.atan2(worldDX, worldDZ);
          let yDiff = desiredYaw - dp.yaw;
          while (yDiff > Math.PI) yDiff -= Math.PI * 2;
          while (yDiff < -Math.PI) yDiff += Math.PI * 2;
          const clampedTurn = THREE.MathUtils.clamp(yDiff * 2.1, -1, 1);
          dp.yaw += clampedTurn * turnRate * delta;
          steerLean = clampedTurn;
          if (!inAir && descendPressed && dp.speed > 0.2) {
            dp.speed = THREE.MathUtils.damp(dp.speed, 0, 7.5, delta);
          } else if (gasPressed) {
            dp.speed = THREE.MathUtils.damp(dp.speed, turboAir, 3.2, delta);
          } else {
            const stickAirSpd = len > 0.78 ? 33.5 : Math.min(1, len) * cruiseAir;
            const targetSpd = inAir ? Math.max(13.5, stickAirSpd) : Math.max(climbPressed ? 13.5 : 0, Math.min(1, len) * cruiseAir);
            dp.speed = THREE.MathUtils.damp(dp.speed, targetSpd, 3.4, delta);
          }
        } else {
          const throttle =
            (gasPressed || climbPressed || keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) -
            (brakePressed ? 1 : 0);
          const steer =
            (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) -
            (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0);

          if (brakePressed || (!inAir && descendPressed)) {
            if (inAir) {
              dp.speed = THREE.MathUtils.damp(dp.speed, 10.5, 4.5, delta);
            } else if (dp.speed > 0.35) {
              dp.speed = THREE.MathUtils.damp(dp.speed, 0, 8.5, delta);
            } else {
              dp.speed = THREE.MathUtils.damp(dp.speed, -3.5, 4.0, delta);
            }
          } else if (gasPressed) {
            dp.speed = THREE.MathUtils.damp(dp.speed, turboAir, 3.2, delta);
          } else if (throttle > 0) {
            dp.speed = THREE.MathUtils.damp(dp.speed, cruiseAir, 3.4, delta);
          } else {
            dp.speed = THREE.MathUtils.damp(dp.speed, inAir ? 14.0 : 0, inAir ? 1.8 : 1.6, delta);
          }

          if (Math.abs(dp.speed) > 0.25 || throttle !== 0) {
            const steerSign = dp.speed < -0.2 ? -1 : 1;
            dp.yaw += steer * steerSign * turnRate * delta;
            steerLean = steer;
          }
        }
        isPlayerTurbo = isPlayerTurbo || dp.speed > 26;

        // Lift / Climb / Descend vertical flight dynamics (take off seamlessly with UP ↑ + joystick!)
        let targetVy = 0;
        if (climbPressed && (inAir || dp.speed >= 6.8)) {
          targetVy = 12.2;
        } else if (descendPressed && inAir) {
          targetVy = -11.4;
        } else if (!inAir && dp.speed > 26) {
          targetVy = 2.6;
        }
        dp.vy = THREE.MathUtils.damp(dp.vy, targetVy, 5.2, delta);

        const prevPX = dp.x;
        const prevPY = dp.y;
        const prevPZ = dp.z;
        let candX = THREE.MathUtils.clamp(dp.x + Math.sin(dp.yaw) * dp.speed * delta, -405, 435);
        let candZ = THREE.MathUtils.clamp(dp.z + Math.cos(dp.yaw) * dp.speed * delta, -260, 245);
        let candY = dp.y + dp.vy * delta;
        let roofFloorY = -Infinity;
        let hitBuilding = false;
        let hitFX = candX;
        let hitFZ = candZ;
        const jetPad = 1.9;

        const testAircraftBox = (minX: number, maxX: number, minZ: number, maxZ: number, maxY: number) => {
          const cx = THREE.MathUtils.clamp(candX, minX, maxX);
          const cz = THREE.MathUtils.clamp(candZ, minZ, maxZ);
          const dx = candX - cx;
          const dz = candZ - cz;
          if (dx * dx + dz * dz >= jetPad * jetPad) return;
          if (prevPY >= maxY - 0.35 && dp.vy <= 0.6) {
            if (maxY > roofFloorY) roofFloorY = maxY;
          } else if (candY < maxY + 0.15) {
            hitBuilding = true;
            hitFX = cx;
            hitFZ = cz;
          }
        };

        // Check ALL 3D city buildings, skyscrapers, temples, rural houses, airport, shop, office & police station
        const cityAB = worldRefs.nepalWorld.cityWorld.aircraftBuildings;
        for (let bi = 0; bi < cityAB.length; bi++) {
          const b = cityAB[bi];
          testAircraftBox(b.minX, b.maxX, b.minZ, b.maxZ, b.maxY);
          if (hitBuilding) break;
        }
        if (!hitBuilding) {
          const ruralAB = worldRefs.nepalWorld.aircraftBuildings;
          for (let bi = 0; bi < ruralAB.length; bi++) {
            const b = ruralAB[bi];
            testAircraftBox(b.minX, b.maxX, b.minZ, b.maxZ, b.maxY);
            if (hitBuilding) break;
          }
        }
        // Main Purnima Home & Neighbor Houses
        if (!hitBuilding) {
          const hb = worldRefs.bounds;
          testAircraftBox(hb.minX - 0.3, hb.maxX + 0.3, hb.minZ - 0.3, hb.maxZ + 0.3, 6.4);
        }
        if (!hitBuilding) {
          for (let ni = 0; ni < worldRefs.neighborHouses.length; ni++) {
            const nb = worldRefs.neighborHouses[ni].spec;
            testAircraftBox(nb.centerX - 4.9, nb.centerX + 4.9, nb.centerZ - 3.3, nb.centerZ + 3.3, 5.5);
            if (hitBuilding) break;
          }
        }

        // Low-altitude solid obstacle checks (fuel truck, windsock, props & helicopter)
        let hitProp = false;
        if (!hitBuilding && candY < 5.2) {
          const pObs = worldRefs.obstacles;
          for (let oi = 0; oi < pObs.length; oi++) {
            const b = pObs[oi];
            const cx = THREE.MathUtils.clamp(candX, b.minX, b.maxX);
            const cz = THREE.MathUtils.clamp(candZ, b.minZ, b.maxZ);
            const dx = candX - cx;
            const dz = candZ - cz;
            if (dx * dx + dz * dz < 1.55 * 1.55) {
              hitProp = true;
              hitFX = cx;
              hitFZ = cz;
              break;
            }
          }
          const heliOther = worldRefs.nepalWorld.airport.helicopter;
          if (!hitProp && Math.abs(heliOther.y - candY) < 3.6 && Math.hypot(candX - heliOther.x, candZ - heliOther.z) < 4.5) {
            hitProp = true;
            hitFX = (candX + heliOther.x) * 0.5;
            hitFZ = (candZ + heliOther.z) * 0.5;
          }
        }

        let planeImpactJolt = false;
        if (hitBuilding || hitProp) {
          const impactSpd = Math.abs(dp.speed);
          candX = prevPX;
          candZ = prevPZ;
          dp.speed *= -0.32;
          if (impactSpd > 2.2) {
            planeImpactJolt = true;
            worldRefs.outdoor.spawnCrashFx(hitFX, Math.max(0.5, candY + 0.35), hitFZ, 'crash');
            blastShakeTimer = Math.max(blastShakeTimer, 0.34);
            blastShakeMag = Math.max(blastShakeMag, 0.22);
            if (crashSfxCooldown <= 0) {
              sound.playCarCrash();
              crashSfxCooldown = 0.55;
            }
            if (worldToastCooldown <= 0) {
              worldToastCallbackRef.current?.('Ghar ma thokiyo! Mathi udayera janu hos!');
              worldToastCooldown = 2.0;
            }
          }
        }

        dp.x = candX;
        dp.z = candZ;
        const groundY = Math.max(getNepalSurfaceFloorY(dp.x, dp.z), roofFloorY);
        dp.y = THREE.MathUtils.clamp(candY, groundY, 95);
        if (dp.y <= groundY + 0.04 && dp.vy < 0) {
          dp.vy = 0;
        }

        const nowInAir = dp.y > groundY + 0.14;
        const targetPitch = nowInAir
          ? -THREE.MathUtils.clamp(dp.vy * 0.036, -0.34, 0.36)
          : climbPressed && dp.speed > 5.5
            ? -0.16
            : 0;
        const targetRoll = nowInAir ? -THREE.MathUtils.clamp(steerLean * 0.44, -0.46, 0.46) : 0;
        dp.pitch = THREE.MathUtils.damp(dp.pitch, targetPitch, 6.5, delta) + (planeImpactJolt ? -0.18 : 0);
        dp.roll = THREE.MathUtils.damp(dp.roll, targetRoll, 6.5, delta) + (planeImpactJolt ? (Math.sin(elapsed * 19) >= 0 ? 0.22 : -0.22) : 0);

        dp.group.position.set(dp.x, dp.y, dp.z);
        dp.group.rotation.set(0, dp.yaw, 0);
        dp.bodyGroup.rotation.set(dp.pitch, 0, dp.roll);

        const gearTarget = dp.y < groundY + 2.4 ? 1 : 0.05;
        for (let gi = 0; gi < dp.landingGear.length; gi++) {
          const g = dp.landingGear[gi];
          g.scale.y = THREE.MathUtils.damp(g.scale.y, gearTarget, 6.5, delta);
          g.visible = g.scale.y > 0.14;
        }

        // Keep pilot hidden cleanly inside opaque sealed cockpit so body/mesh never pokes through exterior shell
        const cosP = Math.cos(dp.yaw);
        const sinP = Math.sin(dp.yaw);
        const lz = 2.68;
        purnima.root.visible = false;
        pPos.x = dp.x + lz * sinP;
        pPos.z = dp.z + lz * cosP;
        pPos.y = dp.y + 1.66;
        pPos.yaw = dp.yaw;
        pShadow.visible = dp.y < groundY + 18;
        pShadow.position.set(dp.x, groundY + 0.03, dp.z);
        playerStepSpeed = Math.abs(dp.speed);
      } else if (drivenHeli && !isLiveChore) {
        isDrivingNow = true;
        isFlyingNow = true;
        const dh = drivenHeli;
        const vCtrl = vehicleControlInputRef?.current ?? {
          gas: false,
          brake: false,
          climb: false,
          descend: false,
        };
        const gasPressed = vCtrl.gas || Boolean(keys['ShiftLeft'] || keys['ShiftRight']);
        const brakePressed = vCtrl.brake || Boolean(keys['KeyS'] || keys['ArrowDown']);
        const climbPressed = Boolean(vCtrl.climb || keys['Space'] || keys['KeyR']);
        const descendPressed = Boolean(vCtrl.descend || keys['KeyC'] || keys['KeyF']);
        isPlayerTurbo = gasPressed;
        const revEdgeHeli = gasPressed || climbPressed;
        if (revEdgeHeli && !wasThrottleRevActive && revSfxCooldown <= 0) {
          sound.playEngineRev('helicopter', 0.92);
          revSfxCooldown = 1.05;
        }
        wasThrottleRevActive = revEdgeHeli;

        const floorNow = getNepalSurfaceFloorY(dh.x, dh.z);
        const inAir = dh.y > floorNow + 0.16;
        const cruiseHeli = 18.5;
        const turboHeli = 28.0;
        const turnRate = 2.1;
        let steerLean = 0;

        if (usingJoystick && hasManualInput) {
          const len = Math.hypot(moveX, moveZ);
          const nx = moveX / Math.max(1, len);
          const nz = moveZ / Math.max(1, len);
          const sinY = Math.sin(camYaw);
          const cosY = Math.cos(camYaw);
          const worldDX = nx * cosY + nz * sinY;
          const worldDZ = -nx * sinY + nz * cosY;
          const desiredYaw = Math.atan2(worldDX, worldDZ);
          let yDiff = desiredYaw - dh.yaw;
          while (yDiff > Math.PI) yDiff -= Math.PI * 2;
          while (yDiff < -Math.PI) yDiff += Math.PI * 2;
          const clampedTurn = THREE.MathUtils.clamp(yDiff * 2.2, -1, 1);
          dh.yaw += clampedTurn * turnRate * delta;
          steerLean = clampedTurn;
          if (gasPressed) {
            dh.speed = THREE.MathUtils.damp(dh.speed, turboHeli, 3.6, delta);
          } else {
            const stickAirSpd = len > 0.78 ? 25.0 : Math.min(1, len) * cruiseHeli;
            const targetSpd = inAir ? stickAirSpd : Math.min(1, len) * 6.5;
            dh.speed = THREE.MathUtils.damp(dh.speed, targetSpd, 4.0, delta);
          }
        } else {
          const throttle =
            (gasPressed || keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) - (brakePressed ? 1 : 0);
          const steer =
            (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) -
            (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0);

          if (brakePressed) {
            dh.speed = THREE.MathUtils.damp(dh.speed, inAir ? 0 : -4.5, 5.5, delta);
          } else if (gasPressed) {
            dh.speed = THREE.MathUtils.damp(dh.speed, turboHeli, 3.6, delta);
          } else if (throttle > 0 && inAir) {
            dh.speed = THREE.MathUtils.damp(dh.speed, cruiseHeli, 3.8, delta);
          } else if (throttle > 0) {
            dh.speed = THREE.MathUtils.damp(dh.speed, 6.5, 3.8, delta);
          } else {
            dh.speed = THREE.MathUtils.damp(dh.speed, 0, 3.2, delta);
          }

          if (inAir || Math.abs(dh.speed) > 0.2 || steer !== 0) {
            dh.yaw += steer * turnRate * delta;
            steerLean = steer;
          }
        }
        isPlayerTurbo = isPlayerTurbo || dh.speed > 20;

        // True VTOL Helicopter Climb / Hover / Descend
        let targetVy = 0;
        if (climbPressed) {
          targetVy = 11.2;
        } else if (descendPressed && inAir) {
          targetVy = -10.4;
        }
        dh.vy = THREE.MathUtils.damp(dh.vy, targetVy, 5.8, delta);

        const prevHX = dh.x;
        const prevHY = dh.y;
        const prevHZ = dh.z;
        let candHX = THREE.MathUtils.clamp(dh.x + Math.sin(dh.yaw) * dh.speed * delta, -405, 435);
        let candHZ = THREE.MathUtils.clamp(dh.z + Math.cos(dh.yaw) * dh.speed * delta, -260, 245);
        let candHY = dh.y + dh.vy * delta;
        let heliRoofY = -Infinity;
        let hitHeliBuilding = false;
        let hHitX = candHX;
        let hHitZ = candHZ;
        const heliPad = 1.65;

        const testHeliBox = (minX: number, maxX: number, minZ: number, maxZ: number, maxY: number) => {
          const cx = THREE.MathUtils.clamp(candHX, minX, maxX);
          const cz = THREE.MathUtils.clamp(candHZ, minZ, maxZ);
          const dx = candHX - cx;
          const dz = candHZ - cz;
          if (dx * dx + dz * dz >= heliPad * heliPad) return;
          if (prevHY >= maxY - 0.35 && dh.vy <= 0.6) {
            if (maxY > heliRoofY) heliRoofY = maxY;
          } else if (candHY < maxY + 0.15) {
            hitHeliBuilding = true;
            hHitX = cx;
            hHitZ = cz;
          }
        };

        const cityABH = worldRefs.nepalWorld.cityWorld.aircraftBuildings;
        for (let bi = 0; bi < cityABH.length; bi++) {
          const b = cityABH[bi];
          testHeliBox(b.minX, b.maxX, b.minZ, b.maxZ, b.maxY);
          if (hitHeliBuilding) break;
        }
        if (!hitHeliBuilding) {
          const ruralABH = worldRefs.nepalWorld.aircraftBuildings;
          for (let bi = 0; bi < ruralABH.length; bi++) {
            const b = ruralABH[bi];
            testHeliBox(b.minX, b.maxX, b.minZ, b.maxZ, b.maxY);
            if (hitHeliBuilding) break;
          }
        }
        if (!hitHeliBuilding) {
          const hb = worldRefs.bounds;
          testHeliBox(hb.minX - 0.3, hb.maxX + 0.3, hb.minZ - 0.3, hb.maxZ + 0.3, 6.4);
        }
        if (!hitHeliBuilding) {
          for (let ni = 0; ni < worldRefs.neighborHouses.length; ni++) {
            const nb = worldRefs.neighborHouses[ni].spec;
            testHeliBox(nb.centerX - 4.9, nb.centerX + 4.9, nb.centerZ - 3.3, nb.centerZ + 3.3, 5.5);
            if (hitHeliBuilding) break;
          }
        }

        let hitHeliProp = false;
        if (!hitHeliBuilding && candHY < 5.2) {
          const hObs = worldRefs.obstacles;
          for (let oi = 0; oi < hObs.length; oi++) {
            const b = hObs[oi];
            const cx = THREE.MathUtils.clamp(candHX, b.minX, b.maxX);
            const cz = THREE.MathUtils.clamp(candHZ, b.minZ, b.maxZ);
            const dx = candHX - cx;
            const dz = candHZ - cz;
            if (dx * dx + dz * dz < 1.35 * 1.35) {
              hitHeliProp = true;
              hHitX = cx;
              hHitZ = cz;
              break;
            }
          }
          const planeOther = worldRefs.nepalWorld.airport.plane;
          if (!hitHeliProp && Math.abs(planeOther.y - candHY) < 3.6 && Math.hypot(candHX - planeOther.x, candHZ - planeOther.z) < 4.5) {
            hitHeliProp = true;
            hHitX = (candHX + planeOther.x) * 0.5;
            hHitZ = (candHZ + planeOther.z) * 0.5;
          }
        }

        let heliImpactJolt = false;
        if (hitHeliBuilding || hitHeliProp) {
          const impactSpd = Math.abs(dh.speed);
          candHX = prevHX;
          candHZ = prevHZ;
          dh.speed *= -0.32;
          if (impactSpd > 1.8) {
            heliImpactJolt = true;
            worldRefs.outdoor.spawnCrashFx(hHitX, Math.max(0.5, candHY + 0.35), hHitZ, 'crash');
            blastShakeTimer = Math.max(blastShakeTimer, 0.34);
            blastShakeMag = Math.max(blastShakeMag, 0.22);
            if (crashSfxCooldown <= 0) {
              sound.playCarCrash();
              crashSfxCooldown = 0.55;
            }
            if (worldToastCooldown <= 0) {
              worldToastCallbackRef.current?.('Ghar ma thokiyo! Mathi udayera janu hos!');
              worldToastCooldown = 2.0;
            }
          }
        }

        dh.x = candHX;
        dh.z = candHZ;
        const groundY = Math.max(getNepalSurfaceFloorY(dh.x, dh.z), heliRoofY);
        dh.y = THREE.MathUtils.clamp(candHY, groundY + 0.06, 90);
        if (dh.y <= groundY + 0.08 && dh.vy < 0) {
          dh.vy = 0;
        }

        const nowInAir = dh.y > groundY + 0.2;
        const targetPitch = nowInAir ? THREE.MathUtils.clamp(dh.speed * 0.011, -0.18, 0.28) : 0;
        const targetRoll = nowInAir ? -THREE.MathUtils.clamp(steerLean * 0.36, -0.38, 0.38) : 0;
        dh.pitch = THREE.MathUtils.damp(dh.pitch, targetPitch, 6.0, delta) + (heliImpactJolt ? -0.16 : 0);
        dh.roll = THREE.MathUtils.damp(dh.roll, targetRoll, 6.0, delta) + (heliImpactJolt ? (Math.sin(elapsed * 21) >= 0 ? 0.2 : -0.2) : 0);

        dh.group.position.set(dh.x, dh.y, dh.z);
        dh.group.rotation.set(0, dh.yaw, 0);
        dh.bodyGroup.rotation.set(dh.pitch, 0, dh.roll);

        // Keep pilot hidden cleanly inside opaque sealed helicopter canopy so zero interior clipping occurs
        const cosH = Math.cos(dh.yaw);
        const sinH = Math.sin(dh.yaw);
        const lz = 0.65;
        purnima.root.visible = false;
        pPos.x = dh.x + lz * sinH;
        pPos.z = dh.z + lz * cosH;
        pPos.y = dh.y + 0.86;
        pPos.yaw = dh.yaw;
        pShadow.visible = dh.y < groundY + 18;
        pShadow.position.set(dh.x, groundY + 0.03, dh.z);
        playerStepSpeed = Math.abs(dh.speed);
      } else if (drivenBoat && !isLiveChore) {
        // Realistic Phewa Lake Doonga boat sailing strictly inside water!
        isDrivingNow = true;
        isFlyingNow = false;
        const bt = drivenBoat;
        const moveInput = moveZ;
        const steerInput = -moveX;
        const maxBoatSpeed = 6.2;
        if (Math.abs(moveInput) > 0.08) {
          const targetSpd = -moveInput * maxBoatSpeed;
          bt.speed = THREE.MathUtils.damp(bt.speed, targetSpd, 2.4, delta);
        } else {
          // Natural water drag glides the boat softly to rest
          bt.speed = THREE.MathUtils.damp(bt.speed, 0, 1.85, delta);
        }
        if (Math.abs(steerInput) > 0.06) {
          const turnRate = 1.65 * (0.45 + 0.55 * (Math.abs(bt.speed) / maxBoatSpeed));
          const revSign = bt.speed < -0.25 ? -1 : 1;
          bt.yaw += steerInput * turnRate * revSign * delta;
        }

        const candBX = bt.x + Math.sin(bt.yaw) * bt.speed * delta;
        const candBZ = bt.z + Math.cos(bt.yaw) * bt.speed * delta;
        const clamped = clampToPhewaLakeWater(candBX, candBZ, 4.8);
        bt.x = clamped.x;
        bt.z = clamped.z;
        if (clamped.hitShore) {
          bt.speed *= 0.35;
        }
        bt.y = 0.175 + Math.sin(elapsed * 2.1 + bt.phase) * 0.024;
        const pitch = THREE.MathUtils.clamp(-bt.speed * 0.01, -0.055, 0.035);
        const roll = THREE.MathUtils.clamp(steerInput * 0.055, -0.06, 0.06) + Math.sin(elapsed * 1.6 + bt.phase) * 0.022;

        bt.group.position.set(bt.x - PHEWA_LAKE.cx, bt.y, bt.z - PHEWA_LAKE.cz);
        bt.group.rotation.set(pitch, bt.yaw, roll);

        // Animate white bow/stern wake ripple proportional to boat speed
        const spdRatio = Math.min(1, Math.abs(bt.speed) / maxBoatSpeed);
        bt.wakeMesh.visible = spdRatio > 0.06;
        if (bt.wakeMesh.visible) {
          const ws = 0.85 + spdRatio * 1.05 + Math.sin(elapsed * 7) * 0.08;
          bt.wakeMesh.scale.set(ws, 1, ws * (1 + spdRatio * 0.45));
        }

        // Seat Purnima cleanly INSIDE the dry wooden boat cockpit facing forward!
        const seatBack = -0.18;
        pPos.x = bt.x + Math.sin(bt.yaw) * seatBack;
        pPos.z = bt.z + Math.cos(bt.yaw) * seatBack;
        pPos.y = bt.y + 0.085;
        pPos.yaw = bt.yaw;
        purnima.root.visible = true;
        purnima.root.scale.setScalar(0.68);
        purnima.root.position.set(pPos.x, pPos.y, pPos.z);
        purnima.root.rotation.set(pitch, bt.yaw, roll);
        pShadow.visible = false;
        playerStepSpeed = Math.abs(bt.speed);
      } else if (playerStumbleTimer > 0) {
        wasThrottleRevActive = false;
        playerStumbleTimer = Math.max(0, playerStumbleTimer - delta);
        nextX += playerKnockVX * delta;
        nextZ += playerKnockVZ * delta;
        playerKnockVX *= Math.exp(-5.0 * delta);
        playerKnockVZ *= Math.exp(-5.0 * delta);
        speedMag = 0;
      } else if (hasManualInput) {
        wasThrottleRevActive = false;
        autoWalkTargetRef.current = null;
        const len = Math.hypot(moveX, moveZ);
        const nx = moveX / Math.max(1, len);
        const nz = moveZ / Math.max(1, len);
        speedMag = Math.min(1, len);

        const sinY = Math.sin(camYaw);
        const cosY = Math.cos(camYaw);
        const worldDX = nx * cosY + nz * sinY;
        const worldDZ = -nx * sinY + nz * cosY;

        const baseWalkSpeed = speedMag > 0.75 ? 4.5 : 3.2;
        const walkSpeed = baseWalkSpeed * (usingJoystick ? joySens : 1);
        playerStepSpeed = walkSpeed * speedMag;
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
              ? { x: -2.72, z: 1.8 }
              : targetEnclosedRoom === 'kitchen'
                ? { x: 4.2, z: -0.12 }
                : { x: -2.72, z: -3.0 };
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

      // Apply neighborhood world bounds, door-only room wall collisions, furniture, vehicles/aircraft & enterable neighbor house collisions
      const prevPlayerZ = pPos.z;
      if ((!drivenVehicle && !drivenPlane && !drivenHeli && !drivenBoat) || isLiveChore) {
        isDrivingNow = false;
        isFlyingNow = false;
        nextX = THREE.MathUtils.clamp(nextX, -345, 385);
        nextZ = THREE.MathUtils.clamp(nextZ, -195, 185);
        if (!isLiveChore) {
          const wallPass1 = applyRoomWallCollisions(pPos.x, pPos.z, nextX, nextZ);
          const furnPass = resolveObstacleCollisions(wallPass1.x, wallPass1.z);
          const wallPass2 = applyRoomWallCollisions(pPos.x, pPos.z, furnPass.x, furnPass.z);
          const neighPass = applyNeighborHouseCollisions(
            pPos.x,
            pPos.z,
            wallPass2.x,
            wallPass2.z,
            worldRefs.neighborHouses
          );

          // Solid collision pushout against street vehicles, police cruiser, family car & parked aircraft
          let colX = neighPass.x;
          let colZ = neighPass.z;
          if (currentRoom === 'outdoor') {
            const vehs = worldRefs.outdoor.vehicles;
            for (let vi = 0; vi < vehs.length; vi++) {
              const v = vehs[vi];
              if (
                pushOutOrientedBox(
                  colX,
                  colZ,
                  v.x,
                  v.z,
                  v.yaw,
                  v.width * 0.48,
                  v.length * 0.48
                )
              ) {
                colX = _vehColPos.x;
                colZ = _vehColPos.z;
              }
            }
            const pol = worldRefs.outdoor.police;
            if (pushOutOrientedBox(colX, colZ, pol.x, pol.z, pol.yaw, 0.92, 2.08)) {
              colX = _vehColPos.x;
              colZ = _vehColPos.z;
            }
            if (worldRefs.drivewayCar) {
              if (pushOutOrientedBox(colX, colZ, smoothCarPos.x, smoothCarPos.z, smoothCarPos.yaw, 0.9, 2.0)) {
                colX = _vehColPos.x;
                colZ = _vehColPos.z;
              }
            }
            const jet = worldRefs.nepalWorld.airport.plane;
            if (jet.y < 2.2 && pushOutJetComposite(colX, colZ, jet.x, jet.z, jet.yaw, 0.38)) {
              colX = _vehColPos.x;
              colZ = _vehColPos.z;
            }
            const heli = worldRefs.nepalWorld.airport.helicopter;
            if (heli.y < 2.2 && pushOutHeliComposite(colX, colZ, heli.x, heli.z, heli.yaw, 0.38)) {
              colX = _vehColPos.x;
              colZ = _vehColPos.z;
            }
            // Gentle solid separation against active street pedestrians during walking
            const peds = worldRefs.outdoor.pedestrians;
            const pedSep = 0.34;
            for (let pi = 0; pi < peds.length; pi++) {
              const ped = peds[pi];
              if (ped.fallTimer > 0) continue;
              if (playerStepSpeed > 3.6 && ped.hitCooldown <= 0) continue;
              const pdx = colX - ped.x;
              const pdz = colZ - ped.z;
              const pDistSq = pdx * pdx + pdz * pdz;
              if (pDistSq < pedSep * pedSep && pDistSq > 1e-6) {
                const pDist = Math.sqrt(pDistSq);
                const push = pedSep - pDist;
                colX += (pdx / pDist) * push;
                colZ += (pdz / pDist) * push;
              }
            }
          }

          // Gentle solid separation against Umesh (when standing/walking) & indoor Neighbor NPCs
          if (umesh.root.visible && uPos.y < 0.4 && Math.abs(uPos.y - pPos.y) < 0.45) {
            const uSep = 0.4;
            const udx = colX - uPos.x;
            const udz = colZ - uPos.z;
            const uDistSq = udx * udx + udz * udz;
            if (uDistSq < uSep * uSep && uDistSq > 1e-6) {
              const uDist = Math.sqrt(uDistSq);
              const push = uSep - uDist;
              colX += (udx / uDist) * push;
              colZ += (udz / uDist) * push;
            }
          }
          for (let ni = 0; ni < worldRefs.neighborHouses.length; ni++) {
            const nr = worldRefs.neighborHouses[ni];
            const nSep = 0.4;
            const ndx = colX - nr.npcWorldX;
            const ndz = colZ - nr.npcWorldZ;
            const nDistSq = ndx * ndx + ndz * ndz;
            if (nDistSq < nSep * nSep && nDistSq > 1e-6) {
              const nDist = Math.sqrt(nDistSq);
              const push = nSep - nDist;
              colX += (ndx / nDist) * push;
              colZ += (ndz / nDist) * push;
            }
          }

          // Re-clamp against walls & static world obstacles so pushouts never force Purnima inside walls/props
          const postWall = applyRoomWallCollisions(pPos.x, pPos.z, colX, colZ);
          const postObs = resolveObstacleCollisions(postWall.x, postWall.z);
          colX = postObs.x;
          colZ = postObs.z;

          // If auto-walk is blocked head-on by furniture (e.g. dining table or kitchen island), steer laterally
          if (
            !hasManualInput &&
            autoWalkTargetRef.current &&
            Math.hypot(colX - pPos.x, colZ - pPos.z) < 0.8 * delta
          ) {
            const g = autoWalkTargetRef.current;
            const dirAng = Math.atan2(g.x - pPos.x, g.z - pPos.z);
            const sideX = pPos.x + Math.cos(dirAng) * 3.2 * delta;
            const sideZ = pPos.z - Math.sin(dirAng) * 3.2 * delta;
            const sw1 = applyRoomWallCollisions(pPos.x, pPos.z, sideX, sideZ);
            const sf = resolveObstacleCollisions(sw1.x, sw1.z);
            const sw2 = applyRoomWallCollisions(pPos.x, pPos.z, sf.x, sf.z);
            const sn = applyNeighborHouseCollisions(
              pPos.x,
              pPos.z,
              sw2.x,
              sw2.z,
              worldRefs.neighborHouses
            );
            pPos.x = sn.x;
            pPos.z = sn.z;
          } else {
            pPos.x = colX;
            pPos.z = colZ;
          }
        } else {
          pPos.x = nextX;
          pPos.z = nextZ;
        }
      }

      const prevRoom = currentRoom;
      currentRoom =
        drivenVehicle || drivenPlane || drivenHeli || drivenBoat
          ? 'outdoor'
          : detectRoom(pPos.x, pPos.z, worldRefs.bounds);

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

      const baseFloorY = getSurfaceFloorY(
        pPos.x,
        pPos.z,
        worldRefs.bounds,
        worldRefs.neighborHouses
      );
      const inPhewaNow = isInPhewaLake(pPos.x, pPos.z);
      const inRiverNow =
        !drivenVehicle &&
        !drivenPlane &&
        !drivenHeli &&
        !drivenBoat &&
        !isLiveChore &&
        currentRoom === 'outdoor' &&
        (isInNepalRiverWater(pPos.x, pPos.z) || inPhewaNow);

      if (inRiverNow && !wasInRiver) {
        sound.playSplash();
        if (worldToastCooldown <= 0) {
          worldToastCallbackRef.current?.(
            inPhewaNow
              ? 'Phewa Taal ma swimming garna suru! Baira aauna jump garnu hos wa kinara tira janu hos!'
              : 'Khola ma swimming garna suru! Baira aauna jump garnu hos wa kinara tira janu hos!'
          );
          worldToastCooldown = 3.2;
        }
      }
      wasInRiver = inRiverNow;

      if (!drivenVehicle && !drivenPlane && !drivenHeli && !drivenBoat) {
        if (inRiverNow) {
          const swimFloatY = -0.05 + Math.sin(elapsed * 3.8) * 0.025;
          if (jumpTriggerRef.current && pPos.y <= swimFloatY + 0.14) {
            jumpVel = 5.6;
          }
          jumpTriggerRef.current = false;
          if (jumpVel > 0 || pPos.y > swimFloatY + 0.08) {
            pPos.y += jumpVel * delta;
            jumpVel -= 14.5 * delta;
            if (pPos.y <= swimFloatY) {
              pPos.y = swimFloatY;
              jumpVel = 0;
            }
          } else {
            pPos.y = THREE.MathUtils.damp(pPos.y, swimFloatY, 8, delta);
            jumpVel = 0;
          }
          pShadow.visible = false;
          swimRipple.visible = true;
          swimRipple.position.set(pPos.x, 0.108, pPos.z);
          const ripScale = 1 + Math.sin(elapsed * (playerStepSpeed > 0.2 ? 9 : 4)) * 0.18;
          swimRipple.scale.set(ripScale, 1, ripScale);
        } else {
          swimRipple.visible = false;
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
          pShadow.visible = true;
          pShadow.position.set(pPos.x, baseFloorY + 0.02, pPos.z);
        }

        purnima.root.visible = true;
        purnima.root.scale.setScalar(0.75);
        purnima.root.position.set(pPos.x, pPos.y, pPos.z);
        purnima.root.rotation.y = pPos.yaw;
      } else {
        swimRipple.visible = false;
        jumpTriggerRef.current = false;
      }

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
        uGoalX = -4.1;
        uGoalZ = -3.55;
        uIdleYaw = Math.PI * 0.45;
        umeshMode = mins >= 375 ? 'getReady' : 'idle';
      } else if (mins >= 390 && mins < 440) {
        // 6:30 AM - 7:20 AM: Change into office outfit & get ready near daraz
        setUmeshOutfit(umesh, mins >= 408 ? 'office' : 'sleepwear');
        uGoalX = -4.2;
        uGoalZ = -2.1;
        uIdleYaw = Math.PI * 0.5;
        umeshMode = 'getReady';
      } else if (mins >= 440 && mins < 490) {
        // 7:20 AM - 8:10 AM: Sit & eat breakfast at dining table
        setUmeshOutfit(umesh, 'office');
        uGoalX = 3.68;
        uGoalZ = 1.85;
        uIdleYaw = Math.PI / 2;
        umeshMode = 'eat';
      } else if (mins >= 490 && mins < 535) {
        // 8:10 AM - 8:55 AM: Go to kitchen to take lunchbox (tiffin) & briefcase
        setUmeshOutfit(umesh, 'office');
        if (mins < 514) {
          uGoalX = 4.3;
          uGoalZ = -3.7;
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
          uGoalZ = 3.96;
          uIdleYaw = 0;
          umeshMode = 'idle';
        } else if (mins < 1074) {
          uGoalX = 18.5;
          uGoalZ = 3.96;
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
        uGoalX = 3.68;
        uGoalZ = 1.85;
        uIdleYaw = Math.PI / 2;
        umeshMode = 'eat';
      } else if (mins >= 1200 && mins < 1280) {
        // 8:00 PM - 9:20 PM: Change into comfy clothes & watch TV on sofa
        setUmeshOutfit(umesh, 'sleepwear');
        uGoalX = 0.38;
        uGoalZ = -1.95;
        uIdleYaw = Math.PI;
        umeshMode = 'watchTV';
      } else if (mins >= 1280 && mins < 1320) {
        // 9:20 PM - 10:00 PM: Hand salary money to Purnima, then stop following & go do own home tasks
        setUmeshOutfit(umesh, 'sleepwear');
        if (!gs.umesh.gaveMoneyToday) {
          showCash = true;
          const pRoom = detectRoom(pPos.x, pPos.z, worldRefs.bounds);
          if (pRoom === 'bathroom') {
            uGoalX = -2.45;
            uGoalZ = 1.8;
          } else if (pRoom === 'living') {
            uGoalX = THREE.MathUtils.clamp(pPos.x, -2.6, 6.0);
            uGoalZ = pPos.z > 2.4 ? pPos.z - 0.92 : pPos.z + 0.92;
          } else if (pRoom === 'outdoor') {
            if (isInsideCompound(pPos.x, pPos.z)) {
              uGoalX = THREE.MathUtils.clamp(pPos.x, -10.8, 10.2);
              uGoalZ = THREE.MathUtils.clamp(
                pPos.z > worldRefs.bounds.maxZ + 1.2 ? pPos.z - 0.92 : worldRefs.bounds.maxZ + 0.95,
                worldRefs.bounds.maxZ + 0.75,
                9.25
              );
            } else {
              // Purnima is out in the neighborhood: meet cleanly just outside front garden gate
              uGoalX = THREE.MathUtils.clamp(pPos.x, -11.0, 11.0);
              uGoalZ = THREE.MathUtils.clamp(pPos.z - 0.92, 10.75, 13.8);
            }
          } else {
            uGoalX = pPos.x;
            uGoalZ = pPos.z + 0.85;
          }
          const distToWife = Math.hypot(pPos.x - uPos.x, pPos.z - uPos.z);
          uIdleYaw = Math.atan2(pPos.x - uPos.x, pPos.z - uPos.z);
          umeshMode = distToWife < 1.8 ? 'giveMoney' : 'walk';
          if ((distToWife < 1.55 || mins >= 1298) && deliveredDayRef.current !== gs.day) {
            deliveredDayRef.current = gs.day;
            deliverSalaryCallbackRef.current?.();
          }
        } else {
          // Wife already received the money: Umesh does his own work at home and does NOT follow her!
          showCash = false;
          if (mins < 1304) {
            uGoalX = 1.95;
            uGoalZ = -4.25;
            uIdleYaw = Math.PI;
            umeshMode = 'idle';
          } else {
            uGoalX = -4.2;
            uGoalZ = -2.1;
            uIdleYaw = Math.PI * 0.5;
            umeshMode = 'getReady';
          }
        }
      } else {
        // 10:00 PM - 6:00 AM: Walk into bedroom & sleep in bed
        setUmeshOutfit(umesh, 'sleepwear');
        uGoalX = -5.8;
        uGoalZ = -4.22;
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
        uPos.z = 3.96;
        uPos.y = 0.14;
        uPos.yaw = 0;
        uGoalX = 18.5;
        uGoalZ = 3.96;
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
          uGoalX = 3.68;
          uGoalZ = 1.85;
          uIdleYaw = Math.PI / 2;
          umeshMode = 'eat';
        } else if (isWatchTVChore) {
          umeshVisible = true;
          uGoalX = 0.38;
          uGoalZ = -1.95;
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
        const headlightsOn = mins >= 1050 || mins < 390;
        animateCarWheels(worldRefs.drivewayCar, carSpeed, delta, headlightsOn);
      }

      if (isDrivingCar) {
        umeshVisible = true;
        umeshMode = 'drive';
        umesh.root.scale.setScalar(0.66);
        const localX = -0.34;
        const localZ = -0.18;
        const cosC = Math.cos(smoothCarPos.yaw);
        const sinC = Math.sin(smoothCarPos.yaw);
        uPos.x = smoothCarPos.x + localX * cosC + localZ * sinC;
        uPos.z = smoothCarPos.z - localX * sinC + localZ * cosC;
        uPos.y = 0.2;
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
            const prevUX = uPos.x;
            const prevUZ = uPos.z;
            const candUX = prevUX + (udx / udist) * walkStep;
            const candUZ = prevUZ + (udz / udist) * walkStep;
            const distToGoal = Math.hypot(uGoalX - candUX, uGoalZ - candUZ);
            const allowSeatOverlap =
              distToGoal < 0.55 &&
              (umeshMode === 'sleep' ||
                umeshMode === 'eat' ||
                umeshMode === 'watchTV' ||
                umeshMode === 'work');
            const resolvedU = applyUmeshWallCollisions(
              prevUX,
              prevUZ,
              candUX,
              candUZ,
              worldRefs.bounds,
              worldRefs.obstacles,
              allowSeatOverlap
            );
            uPos.x = resolvedU.x;
            uPos.z = resolvedU.z;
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
      const uNearBedDoor = umeshVisible && Math.hypot(uPos.x - -3.2, uPos.z - -3.0) < 1.35;
      const uNearKitchenDoor = umeshVisible && Math.hypot(uPos.x - 4.2, uPos.z - -0.6) < 1.35;
      const uNearFrontDoor = umeshVisible && Math.hypot(uPos.x - 0, uPos.z - worldRefs.bounds.maxZ) < 1.5;

      // Bathroom door automatically closes once Purnima is inside, opening briefly when walking through doorway
      const atBathExit =
        currentRoom === 'bathroom' &&
        !isBrushingOrWashing &&
        Math.hypot(pPos.x - -3.2, pPos.z - 1.8) < 0.72;
      const approachingBathOutside =
        currentRoom === 'living' &&
        doorsOpen.bathroom &&
        Math.hypot(pPos.x - -3.2, pPos.z - 1.8) < 1.35;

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
        currentRoom === 'bedroom' && Math.hypot(pPos.x - -5.4, pPos.z - -1.78) < 1.05;
      const shouldOpenDaraz = wardrobeOpenRef.current || nearDaraz;
      doorAngles.wardrobe = THREE.MathUtils.damp(
        doorAngles.wardrobe,
        shouldOpenDaraz ? 1.72 : 0,
        9,
        delta
      );
      worldRefs.wardrobeLeftPivot.rotation.y = doorAngles.wardrobe;
      worldRefs.wardrobeRightPivot.rotation.y = -doorAngles.wardrobe;

      // Full realistic house exterior when outside; hidden automatically when inside so all rooms stay clear!
      const isLiveIndoorChore =
        isLiveChore && !isOfficeWorkChore && !isGardenChore && !isFeedDogChore;
      const showFullHouseExterior =
        currentRoom === 'outdoor' && !isLiveIndoorChore && !wardrobeOpenRef.current;
      worldRefs.houseExteriorGroup.visible = showFullHouseExterior;

      // Closed rooms show roof cover until she opens door / enters room!
      worldRefs.bathroomRoof.visible =
        !showFullHouseExterior &&
        !(doorsOpen.bathroom || currentRoom === 'bathroom' || isBrushingOrWashing);
      worldRefs.kitchenRoof.visible =
        !showFullHouseExterior &&
        !(doorsOpen.kitchen || currentRoom === 'kitchen' || isKitchenSinkChore || isKitchenStoveChore);
      worldRefs.bedroomRoof.visible =
        !showFullHouseExterior &&
        !(doorsOpen.bedroom || currentRoom === 'bedroom' || wardrobeOpenRef.current);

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

      // Neighbor Houses: hide roof/exterior & interior cutaways when inside, animate doors & neighbor NPCs!
      const activeNeighbor = detectActiveNeighborHouse(
        pPos.x,
        pPos.z,
        worldRefs.neighborHouses
      );
      const enclosedIndoor =
        !drivenVehicle &&
        !drivenPlane &&
        !drivenHeli &&
        (currentRoom === 'bathroom' ||
          currentRoom === 'bedroom' ||
          currentRoom === 'kitchen' ||
          wardrobeOpenRef.current ||
          isBrushingOrWashing ||
          isKitchenSinkChore ||
          isKitchenStoveChore ||
          Boolean(activeNeighbor));
      const maxZoneViewDist =
        drivenPlane || drivenHeli
          ? isTouchDevice
            ? lowQualityTier
              ? 320
              : 400
            : 540
          : enclosedIndoor
            ? isTouchDevice
              ? 20
              : 28
            : currentRoom === 'living'
              ? isTouchDevice
                ? 115
                : 160
              : isTouchDevice
                ? lowQualityTier
                  ? 210
                  : 275
                : 360;
      const detailViewDist = isTouchDevice ? (lowQualityTier ? 92 : 128) : 165;
      const weather = computeWeatherFromState(mins, gs.weatherMode, gs.day);
      const isRainyNow = weather === 'rainy';
      const isSnowyNow = weather === 'snowy';
      if (scene.fog instanceof THREE.Fog) {
        const rainFogNearMult =
          isSnowyNow && !enclosedIndoor ? 0.62 : isRainyNow && !enclosedIndoor ? 0.72 : 1.0;
        const rainFogFarMult =
          isSnowyNow && !enclosedIndoor ? 0.72 : isRainyNow && !enclosedIndoor ? 0.78 : 1.0;
        const targetFogNear =
          (enclosedIndoor
            ? 140
            : drivenPlane || drivenHeli
              ? isTouchDevice
                ? 195
                : 250
              : currentRoom === 'living'
                ? 115
                : isTouchDevice
                  ? lowQualityTier
                    ? 105
                    : 128
                  : 165) * rainFogNearMult;
        const targetFogFar =
          (enclosedIndoor
            ? 360
            : drivenPlane || drivenHeli
              ? isTouchDevice
                ? 460
                : 620
              : currentRoom === 'living'
                ? 270
                : isTouchDevice
                  ? lowQualityTier
                    ? 245
                    : 300
                  : 390) * rainFogFarMult;
        scene.fog.near = THREE.MathUtils.damp(scene.fog.near, targetFogNear, 4.5, delta);
        scene.fog.far = THREE.MathUtils.damp(scene.fog.far, targetFogFar, 4.5, delta);
      }
      for (let ni = 0; ni < worldRefs.neighborHouses.length; ni++) {
        const nRig = worldRefs.neighborHouses[ni];
        const isHere = activeNeighbor?.rig === nRig;
        nRig.exteriorGroup.visible = !isHere;
        nRig.cutawayGroup.visible = !isHere;
        if (!isHere) {
          nRig.northWall.visible = true;
          nRig.westWall.visible = true;
          nRig.eastWall.visible = true;
        }

        const distDoor = Math.hypot(
          pPos.x - nRig.frontDoorWorldX,
          pPos.z - nRig.frontDoorWorldZ
        );
        const nearInsideFront = isHere && distDoor < 2.2;
        nRig.doorAngle = THREE.MathUtils.damp(
          nRig.doorAngle,
          distDoor < 1.95 || nearInsideFront ? -1.45 : 0,
          7,
          delta
        );
        nRig.doorPivot.rotation.y = nRig.doorAngle;

        const distNpc = Math.hypot(pPos.x - nRig.npcWorldX, pPos.z - nRig.npcWorldZ);
        nRig.npcHead.rotation.y =
          distNpc < 4.5
            ? Math.sin(elapsed * 2.2 + ni) * 0.25
            : Math.sin(elapsed * 1.1 + ni * 1.7) * 0.14;
        nRig.npcRightArm.rotation.z =
          distNpc < 3.6
            ? -2.35 + Math.sin(elapsed * 6.5 + ni) * 0.28
            : Math.sin(elapsed * 1.8 + ni) * 0.08 - 0.1;
      }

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
      worldRefs.tvGlowLight.visible = tvIsOn;
      worldRefs.tvGlowLight.color.setHex(
        tvChannel === 1 ? 0xe879f9 : tvChannel === 2 ? 0x38bdf8 : 0xf97316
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
        (drivenVehicle || drivenPlane || drivenHeli || drivenBoat) && !isLiveChore
          ? drivenPlane || drivenHeli || drivenBoat || drivenVehicle?.kind === 'car'
            ? 'drive'
            : 'rideBike'
          : playerStumbleTimer > 0
            ? 'stumble'
            : inRiverNow && actionRef.current === 'idle'
              ? 'swim'
              : actionRef.current !== 'idle'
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
      if (drivenBoat && !isLiveChore) {
        const rowAmt = Math.min(1, Math.abs(drivenBoat.speed) / 4.2);
        const rowSwing = Math.sin(elapsed * (2.6 + rowAmt * 4.2)) * (0.14 + rowAmt * 0.34);
        purnima.leftArm.rotation.x = -0.95 + rowSwing;
        purnima.rightArm.rotation.x = -0.95 + rowSwing;
        purnima.bodyGroup.rotation.x = rowSwing * 0.12;
      }

      // Online Multiplayer: send local avatar state & animate live remote players
      const activeDriveKind = drivenPlane
        ? 'plane'
        : drivenHeli
          ? 'helicopter'
          : drivenBoat
            ? 'boat'
            : drivenVehicle
              ? drivenVehicle.kind
              : null;
      const syncX = drivenPlane
        ? drivenPlane.x
        : drivenHeli
          ? drivenHeli.x
          : drivenBoat
            ? drivenBoat.x
            : drivenVehicle
              ? drivenVehicle.x
              : pPos.x;
      const syncY = drivenPlane
        ? drivenPlane.y
        : drivenHeli
          ? drivenHeli.y
          : drivenBoat
            ? drivenBoat.y
            : drivenVehicle
              ? drivenVehicle.group.position.y
              : pPos.y;
      const syncZ = drivenPlane
        ? drivenPlane.z
        : drivenHeli
          ? drivenHeli.z
          : drivenBoat
            ? drivenBoat.z
            : drivenVehicle
              ? drivenVehicle.z
              : pPos.z;
      const syncYaw = drivenPlane
        ? drivenPlane.yaw
        : drivenHeli
          ? drivenHeli.yaw
          : drivenBoat
            ? drivenBoat.yaw
            : drivenVehicle
              ? drivenVehicle.yaw
              : pPos.yaw;
      multiplayerClient.sendState({
        x: syncX,
        y: syncY,
        z: syncZ,
        yaw: syncYaw,
        room: currentRoom,
        action: resolvedAction,
        drivingKind: activeDriveKind,
        outfit: gs.equippedOutfit,
        shoes: gs.equippedShoes,
        sunglasses: gs.equippedSunglasses,
        houseLevel: gs.level,
      });

      const bubbleRef = remoteBubbleQueueRef.current;
      if (bubbleRef?.current && bubbleRef.current.length > 0) {
        while (bubbleRef.current.length > 0) {
          const item = bubbleRef.current.shift();
          if (item) {
            remotePlayersMgr.showBubble(item.id, item.text);
          }
        }
      }
      remotePlayersMgr.update(multiplayerClient.getRemotePlayers(), delta, elapsed);

      // 3. Animate Pets & Pet Play Tower
      if (worldRefs.aquarium.group.visible) {
        animateAquarium(
          worldRefs.aquarium,
          delta,
          elapsed,
          isFeedFishChore,
          liveStepCountRef.current,
          brushBurstRef.current
        );
      }
      if (worldRefs.catFeeding.group.visible) {
        animatePetFeedingStation(
          worldRefs.catFeeding,
          delta,
          elapsed,
          isFeedCatChore,
          liveStepCountRef.current,
          brushBurstRef.current
        );
      }
      if (worldRefs.cat.group.visible) {
        if (isFeedCatChore) {
          const catStep = liveStepCountRef.current;
          const targetCX = catStep === 0 ? -1.36 : catStep === 1 ? -1.08 : -1.22;
          const targetCZ = catStep >= 2 ? 0.08 : -0.05;
          worldRefs.cat.group.position.x = THREE.MathUtils.damp(
            worldRefs.cat.group.position.x,
            targetCX,
            8,
            delta
          );
          worldRefs.cat.group.position.y = 0.14;
          worldRefs.cat.group.position.z = THREE.MathUtils.damp(
            worldRefs.cat.group.position.z,
            targetCZ,
            8,
            delta
          );
          worldRefs.cat.group.rotation.y = THREE.MathUtils.damp(
            worldRefs.cat.group.rotation.y,
            0,
            8,
            delta
          );
          animateCatPet(
            worldRefs.cat,
            elapsed,
            catStep === 0 ? 'eatFood' : catStep === 1 ? 'drinkLiquid' : 'petBliss',
            brushBurstRef.current
          );
        } else {
          const cx = -1.22 + Math.sin(elapsed * 0.55) * 0.68;
          const cz = -0.25 + Math.cos(elapsed * 0.42) * 0.56;
          worldRefs.cat.group.position.set(cx, 0.14, cz);
          worldRefs.cat.group.rotation.y = Math.atan2(
            Math.cos(elapsed * 0.55) * 0.68 * 0.55,
            -Math.sin(elapsed * 0.42) * 0.56 * 0.42
          );
          animateCatPet(worldRefs.cat, elapsed, 'roam');
        }
      }
      if (worldRefs.diamondCat && worldRefs.diamondCat.group.visible) {
        const dcx = -0.35 + Math.cos(elapsed * 0.48 + 1.2) * 0.52;
        const dcz = -0.68 + Math.sin(elapsed * 0.58 + 0.6) * 0.44;
        worldRefs.diamondCat.group.position.set(dcx, 0.14, dcz);
        worldRefs.diamondCat.group.rotation.y = Math.atan2(
          -Math.sin(elapsed * 0.48 + 1.2) * 0.52 * 0.48,
          Math.cos(elapsed * 0.58 + 0.6) * 0.44 * 0.58
        );
        animateCatPet(worldRefs.diamondCat, elapsed + 1.1, isFeedCatChore ? 'petBliss' : 'roam');
      }
      if (worldRefs.diamondDog && worldRefs.diamondDog.group.visible) {
        const ddx = -3.45 + Math.sin(elapsed * 0.66 + 0.9) * 0.72;
        const ddz = 7.35 + Math.cos(elapsed * 0.54 + 0.4) * 0.52;
        worldRefs.diamondDog.group.position.set(ddx, 0, ddz);
        worldRefs.diamondDog.group.rotation.y = Math.atan2(
          Math.cos(elapsed * 0.66 + 0.9) * 0.72 * 0.66,
          -Math.sin(elapsed * 0.54 + 0.4) * 0.52 * 0.54
        );
        animateDogPet(worldRefs.diamondDog, elapsed + 0.7, isFeedDogChore ? 'fetchSprint' : 'roam');
      }
      if (worldRefs.dogFeeding.group.visible) {
        animatePetFeedingStation(
          worldRefs.dogFeeding,
          delta,
          elapsed,
          isFeedDogChore,
          liveStepCountRef.current,
          brushBurstRef.current
        );
      }
      if (worldRefs.dog.group.visible) {
        if (isFeedDogChore) {
          const dogStep = liveStepCountRef.current;
          if (dogStep < 2) {
            const targetDX = dogStep === 0 ? -4.81 : -4.48;
            const targetDZ = 7.64;
            worldRefs.dog.group.position.x = THREE.MathUtils.damp(
              worldRefs.dog.group.position.x,
              targetDX,
              8,
              delta
            );
            worldRefs.dog.group.position.y = 0;
            worldRefs.dog.group.position.z = THREE.MathUtils.damp(
              worldRefs.dog.group.position.z,
              targetDZ,
              8,
              delta
            );
            worldRefs.dog.group.rotation.y = THREE.MathUtils.damp(
              worldRefs.dog.group.rotation.y,
              0,
              8,
              delta
            );
            animateDogPet(
              worldRefs.dog,
              elapsed,
              dogStep === 0 ? 'eatFood' : 'drinkLiquid',
              brushBurstRef.current
            );
          } else {
            // Bruno sprints across the front lawn to fetch the thrown red ball & trots back!
            const cycle = (elapsed * 0.72) % 1.0;
            let fx = -4.35;
            let fz = 8.1;
            let fYaw = 0.8;
            if (cycle < 0.52) {
              const arcT = cycle / 0.52;
              fx = THREE.MathUtils.lerp(-4.5, -2.55, arcT);
              fz = THREE.MathUtils.lerp(7.78, 9.02, arcT);
              fYaw = Math.atan2(-2.55 - -4.5, 9.02 - 7.78);
            } else {
              const retT = (cycle - 0.52) / 0.48;
              fx = THREE.MathUtils.lerp(-2.55, -4.35, retT);
              fz = THREE.MathUtils.lerp(9.02, 8.15, retT);
              fYaw = Math.atan2(-4.35 - -2.55, 8.15 - 9.02);
            }
            worldRefs.dog.group.position.set(fx, 0, fz);
            worldRefs.dog.group.rotation.y = fYaw;
            animateDogPet(worldRefs.dog, elapsed, 'fetchSprint', brushBurstRef.current);
          }
        } else {
          const dx = -4.65 + Math.cos(elapsed * 0.9) * 1.15;
          const dz = 7.45 + Math.sin(elapsed * 0.9) * 0.95;
          worldRefs.dog.group.position.set(dx, 0, dz);
          worldRefs.dog.group.rotation.y = Math.atan2(
            -Math.sin(elapsed * 0.9) * 1.15,
            Math.cos(elapsed * 0.9) * 0.95
          );
          animateDogPet(worldRefs.dog, elapsed, 'roam');
        }
      }
      if (worldRefs.petTower.group.visible) {
        worldRefs.petTower.toyBall.rotation.z = Math.sin(elapsed * 2.8) * 0.18;
      }

      // 3b. Animate Outdoor Road Traffic, Accidents, Pedestrian Falls, Khola River & Mandir Bell
      const isDuskOrNight = mins >= 1050 || mins < 390;
      updateOutdoorWorld(worldRefs.outdoor, elapsed, delta, isDuskOrNight, {
        umeshCar: {
          active: isDrivingCar,
          x: smoothCarPos.x,
          z: smoothCarPos.z,
        },
        playerPos: { x: pPos.x, y: pPos.y, z: pPos.z },
        playerSpeed: playerStepSpeed,
        isDriving: Boolean(drivenVehicle || drivenPlane || drivenHeli),
        viewFilter: {
          frustum: _cullFrustum,
          camX: camera.position.x,
          camZ: camera.position.z,
          maxViewDist: maxZoneViewDist,
          enclosedIndoor,
          isMobile: isTouchDevice,
          lowQuality: lowQualityTier,
        },
        onAccident: (_severity, ax, az) => {
          const distToCam = Math.hypot(ax - pPos.x, az - pPos.z);
          if (distToCam < 44) {
            if (hornSfxCooldown <= 0) {
              sound.playCarHorn(1.0);
              window.clearTimeout(accidentHornTimer);
              accidentHornTimer = window.setTimeout(() => {
                if (!disposed) sound.playCarHorn(0.84);
              }, 95);
              hornSfxCooldown = 0.52;
            }
            if (crashSfxCooldown <= 0) {
              sound.playCarCrash();
              crashSfxCooldown = 0.85;
            }
          }
          if (distToCam < 22 && worldToastCooldown <= 0) {
            worldToastCallbackRef.current?.('Peeep! Gadhi thokiyo!');
            worldToastCooldown = 4.2;
          }
        },
        onPedestrianFall: (byVehicle, byPlayer, px, pz) => {
          const distToCam = Math.hypot(px - pPos.x, pz - pPos.z);
          if (fallSfxCooldown <= 0 && distToCam < 32) {
            sound.playPedestrianFall();
            fallSfxCooldown = 0.65;
          }
          if (distToCam < 18 && worldToastCooldown <= 0) {
            worldToastCallbackRef.current?.(
              byPlayer
                ? 'Oops! Manche ladhyo — bistarai chalaunu hola!'
                : byVehicle
                  ? 'Oops! Gadhi le manche lai thokyo!'
                  : 'Oops! Manche ladhyo!'
            );
            worldToastCooldown = 3.2;
          }
        },
        onPoliceCatchPlayer: () => {
          sound.playPoliceFine();
          if (drivenVehicle) {
            drivenVehicle.speed = 0;
          }
          policeFineCallbackRef.current?.(50);
          worldToastCallbackRef.current?.(
            'Police le samatyo! -$50 Fine! Gadhi blast nagarnu hola!'
          );
          worldToastCooldown = 4.0;
        },
        onPlayerHitByVehicle: (kx, kz) => {
          if (playerStumbleTimer <= 0) {
            playerStumbleTimer = 0.85;
            playerKnockVX = kx;
            playerKnockVZ = kz;
            sound.playCarHorn(0.94);
            sound.playPedestrianFall();
            if (worldToastCooldown <= 0) {
              worldToastCallbackRef.current?.('Aiyya! Gadhi le thokyo! Watch the traffic!');
              worldToastCooldown = 2.8;
            }
          }
        },
        onVehicleFireCue: (stage, veh) => {
          const nearPlayer = veh === drivenVehicle || Math.hypot(veh.x - pPos.x, veh.z - pPos.z) < 28;
          if (!nearPlayer) return;
          if (stage === 'critical') {
            worldToastCallbackRef.current?.('Dherai aago lagyo! Abba blast huna lagyo!');
            worldToastCooldown = 2.4;
          } else if (worldToastCooldown <= 0) {
            worldToastCallbackRef.current?.(
              stage === 'fire'
                ? 'Gadhi ma aago lagyo! Tadha bhagnuhosh!'
                : 'Dhuwa aayo! Gadhi ma aago lagna lagyo!'
            );
            worldToastCooldown = 2.6;
          }
        },
        onFireCrackleNearby: (intensity) => {
          if (fireCrackleCooldown <= 0) {
            sound.playFireCrackle(intensity);
            fireCrackleCooldown = 0.28;
          }
        },
        onBirdChirp: (species, dist) => {
          if (birdChirpSfxCooldown <= 0 && !pausedRef.current && dist < 24) {
            sound.playBirdChirp(THREE.MathUtils.clamp(1 - dist / 26, 0.28, 0.95), species);
            birdChirpSfxCooldown = 0.45;
          }
        },
        onVehicleBlast: (v, bx, bz, wasDrivenByPlayer, playerDist, knockX, knockZ) => {
          const wasWanted = worldRefs.outdoor.police.wantedTimer > 0;
          triggerPoliceChase(worldRefs.outdoor, bx, bz);
          if (!wasWanted && playerDist < 140) {
            sound.playPoliceAlert();
          }
          if (playerDist < 60) {
            sound.playVehicleExplosion(Math.max(0.22, 1 - playerDist / 56));
          }
          if (playerDist < 32) {
            const shakeFactor = 1 - playerDist / 32;
            blastShakeTimer = Math.max(blastShakeTimer, 0.45 + shakeFactor * 0.45);
            blastShakeMag = Math.max(blastShakeMag, 0.22 + shakeFactor * 0.55);
          }
          if (wasDrivenByPlayer && drivenVehicle === v) {
            drivenVehicle = null;
            const ejectAngle = v.yaw + Math.PI / 2;
            const ejX = THREE.MathUtils.clamp(bx + Math.sin(ejectAngle) * 1.9, -345, 385);
            const ejZ = THREE.MathUtils.clamp(bz + Math.cos(ejectAngle) * 1.9, -195, 185);
            pPos.x = ejX;
            pPos.z = ejZ;
            pPos.y = getNepalSurfaceFloorY(ejX, ejZ);
            purnima.root.scale.setScalar(0.75);
            purnima.root.position.set(pPos.x, pPos.y, pPos.z);
            playerStumbleTimer = 1.45;
            playerKnockVX = knockX;
            playerKnockVZ = knockZ;
            sound.playPedestrianFall();
            worldToastCallbackRef.current?.('BAAAM! Gadhi blast bhayo — Police aaudaicha!');
            worldToastCooldown = 3.4;
          } else if (playerDist < 8.5 && !drivenPlane && !drivenHeli) {
            if (drivenVehicle && drivenVehicle !== v) {
              const pushScale = (1 - playerDist / 8.5) * 0.45;
              drivenVehicle.x = THREE.MathUtils.clamp(drivenVehicle.x + knockX * pushScale * 0.25, -350, 390);
              drivenVehicle.z = THREE.MathUtils.clamp(drivenVehicle.z + knockZ * pushScale * 0.25, -200, 190);
              drivenVehicle.crashRoll = (Math.sin(elapsed * 7) >= 0 ? 1 : -1) * 0.18;
              drivenVehicle.crashPitch = -0.14;
              if (drivenVehicle.explodedTimer <= 0) {
                drivenVehicle.fireHeat = Math.min(0.92, drivenVehicle.fireHeat + (playerDist < 4.5 ? 0.52 : 0.28));
              }
              worldToastCallbackRef.current?.('BAAAM! Gadhi blast bhayo — Police aaudaicha!');
              worldToastCooldown = 3.0;
            } else if (!drivenVehicle && playerStumbleTimer <= 0) {
              playerStumbleTimer = 1.15;
              playerKnockVX = knockX;
              playerKnockVZ = knockZ;
              sound.playPedestrianFall();
              worldToastCallbackRef.current?.('BAAAM! Najeekai gadhi blast bhayo — Police aaudaicha!');
              worldToastCooldown = 3.0;
            }
          } else if (playerDist < 120 && worldToastCooldown <= 0) {
            worldToastCallbackRef.current?.('Police Alert! Gadhi blast bhayo — Police aaudaicha!');
            worldToastCooldown = 3.2;
          }
        },
        onVehicleRecovered: (v) => {
          if (Math.hypot(v.x - pPos.x, v.z - pPos.z) < 26 && worldToastCooldown <= 0) {
            worldToastCallbackRef.current?.('Gadhi aafai thik bhayo!');
            worldToastCooldown = 2.2;
          }
        },
      });
      worldRefs.updateHouseNightLights(isDuskOrNight);
      updateNeighborNightLights(worldRefs.neighborHouses, isDuskOrNight, pPos.x, pPos.z);
      worldRefs.nepalWorld.update(
        elapsed,
        delta,
        isDuskOrNight,
        Boolean(drivenPlane),
        Boolean(drivenPlane && isPlayerTurbo),
        Boolean(drivenHeli),
        Boolean(drivenHeli && isPlayerTurbo),
        true,
        camera.position.y
      );

      // 4. Weather & Day/Night Lighting + Natural Sky/Clouds/Sun/Moon + Wet Glossy Surfaces + Lightning
      if (isRainyNow) {
        if (lightningEchoTimer > 0) {
          lightningEchoTimer -= delta;
          if (lightningEchoTimer <= 0) {
            lightningFlash = Math.max(lightningFlash, lightningEchoMag);
            lightningEchoMag = 0;
          }
        }
        lightningFlash = THREE.MathUtils.damp(lightningFlash, 0, 14, delta);
      } else {
        lightningFlash = 0;
        lightningEchoTimer = 0;
      }

      const prevWet = wetFactor;
      wetFactor = THREE.MathUtils.damp(wetFactor, isRainyNow ? 1 : 0, isRainyNow ? 0.65 : 0.35, delta);
      if (
        !isSnowyNow &&
        snowFactor <= 0.02 &&
        (Math.abs(wetFactor - prevWet) > 0.0005 || (isRainyNow && wetFactor > 0.99 && prevWet <= 0.99))
      ) {
        mats.roadAsphalt.roughness = THREE.MathUtils.lerp(0.84, 0.2, wetFactor);
        mats.roadAsphalt.metalness = THREE.MathUtils.lerp(0.04, 0.22, wetFactor);
        const roadShade = THREE.MathUtils.lerp(1.0, 0.74, wetFactor);
        mats.roadAsphalt.color.setRGB(roadShade, roadShade * 1.01, roadShade * 1.04);
        mats.sidewalkPaver.roughness = THREE.MathUtils.lerp(0.88, 0.34, wetFactor);
        mats.walkwayStone.roughness = THREE.MathUtils.lerp(0.86, 0.32, wetFactor);
        mats.roofTile.roughness = THREE.MathUtils.lerp(0.62, 0.24, wetFactor);
        mats.grassGround.roughness = THREE.MathUtils.lerp(0.9, 0.56, wetFactor);
      }

      updateLightingForTime(mins, weather, elapsed, delta, lowQualityTier);
      if (gs.garden?.plots) {
        worldRefs.gardenBed.syncPlots(gs.garden.plots, gs.day, isRainyNow || isSnowyNow);
      }
      const focusShadowX = drivenPlane
        ? drivenPlane.x
        : drivenHeli
          ? drivenHeli.x
          : drivenBoat
            ? drivenBoat.x
            : drivenVehicle
              ? drivenVehicle.x
              : pPos.x;
      const focusShadowZ = drivenPlane
        ? drivenPlane.z
        : drivenHeli
          ? drivenHeli.z
          : drivenBoat
            ? drivenBoat.z
            : drivenVehicle
              ? drivenVehicle.z
              : pPos.z;
      if (
        Math.abs(focusShadowX - lastShadowFocusX) > 0.45 ||
        Math.abs(focusShadowZ - lastShadowFocusZ) > 0.45
      ) {
        lastShadowFocusX = focusShadowX;
        lastShadowFocusZ = focusShadowZ;
        sunLight.target.position.set(focusShadowX, 0, focusShadowZ);
        sunLight.target.updateMatrixWorld();
      }
      sunLight.position.x += focusShadowX;
      sunLight.position.z += focusShadowZ;

      const focusBaseY = drivenPlane
        ? drivenPlane.y
        : drivenHeli
          ? drivenHeli.y
          : drivenBoat
            ? drivenBoat.y
            : drivenVehicle
              ? drivenVehicle.group.position.y
              : pPos.y;
      const hBounds = getHouseBounds(gs.level);
      const shelterMinX = hBounds.minX - 0.55;
      const shelterMaxX = hBounds.maxX + 0.55;
      const shelterMinZ = hBounds.minZ - 0.55;
      const shelterMaxZ = hBounds.maxZ + 1.15;

      snowFactor = snowSystem.update({
        isSnowy: isSnowyNow,
        enclosedIndoor,
        showFullHouseExterior,
        level: gs.level,
        focusX: focusShadowX,
        focusY: focusBaseY,
        focusZ: focusShadowZ,
        shelterMinX,
        shelterMaxX,
        shelterMinZ,
        shelterMaxZ,
        elapsed,
        delta,
      });

      rainStreaks.visible = isRainyNow && !enclosedIndoor;
      if (rainStreaks.visible) {
        const posAttr = rainGeo.getAttribute('position') as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const windVX = 2.6 + Math.sin(elapsed * 0.43) * 1.45 + Math.sin(elapsed * 1.15) * 0.65;
        const windVZ = 0.75 + Math.cos(elapsed * 0.37) * 0.55;
        const boxMinX = focusShadowX - 18;
        const boxMinZ = focusShadowZ - 18;
        const groundWrapY = Math.max(0.02, focusBaseY - 1.8);
        const skyTopY = focusBaseY + 16.5;

        for (let i = 0; i < rainCount; i++) {
          let rx = rainX[i] + windVX * delta;
          let ry = rainY[i] - rainSpeed[i] * delta;
          let rz = rainZ[i] + windVZ * delta;

          rx = boxMinX + ((((rx - boxMinX) % 36) + 36) % 36);
          rz = boxMinZ + ((((rz - boxMinZ) % 36) + 36) % 36);

          const inHouseShelter =
            rx >= shelterMinX && rx <= shelterMaxX && rz >= shelterMinZ && rz <= shelterMaxZ;
          const stopY = inHouseShelter ? Math.max(3.65, groundWrapY) : groundWrapY;
          if (ry < stopY) {
            ry = skyTopY - Math.random() * 2.5;
          }

          rainX[i] = rx;
          rainY[i] = ry;
          rainZ[i] = rz;

          const vi = i * 6;
          if (inHouseShelter && !showFullHouseExterior) {
            arr[vi] = 0;
            arr[vi + 1] = -50;
            arr[vi + 2] = 0;
            arr[vi + 3] = 0;
            arr[vi + 4] = -50;
            arr[vi + 5] = 0;
          } else {
            const len = rainLen[i];
            const dtStreak = (len / rainSpeed[i]) * 1.35;
            arr[vi] = rx;
            arr[vi + 1] = ry;
            arr[vi + 2] = rz;
            arr[vi + 3] = rx - windVX * dtStreak;
            arr[vi + 4] = ry + len;
            arr[vi + 5] = rz - windVZ * dtStreak;
          }
        }
        posAttr.needsUpdate = true;
      }

      rainSplashMesh.visible = rainStreaks.visible && focusBaseY < 6.5;
      if (rainSplashMesh.visible) {
        for (let i = 0; i < splashCount; i++) {
          let age = splashAge[i] + delta / splashDur[i];
          const dx = splashX[i] - focusShadowX;
          const dz = splashZ[i] - focusShadowZ;
          if (age >= 1 || dx * dx + dz * dz > 340) {
            age %= 1;
            let sx = focusShadowX + (Math.random() - 0.5) * 28;
            let sz = focusShadowZ + (Math.random() - 0.5) * 28;
            if (sx >= shelterMinX && sx <= shelterMaxX && sz >= shelterMinZ && sz <= shelterMaxZ) {
              sz = shelterMaxZ + 0.4 + Math.random() * 6;
            }
            splashX[i] = sx;
            splashZ[i] = sz;
            splashY[i] = getNepalSurfaceFloorY(sx, sz) + 0.032;
            splashDur[i] = 0.28 + Math.random() * 0.2;
            splashScale[i] = 1.15 + Math.random() * 1.25;
          }
          splashAge[i] = age;

          const easeOut = 1 - Math.pow(1 - age, 2.2);
          const sc = 0.28 + easeOut * splashScale[i];
          const fade = Math.pow(1 - age, 1.5) * 0.72;
          _rainSplashDummy.position.set(splashX[i], splashY[i], splashZ[i]);
          _rainSplashDummy.scale.setScalar(sc);
          _rainSplashDummy.updateMatrix();
          rainSplashMesh.setMatrixAt(i, _rainSplashDummy.matrix);
          rainSplashMesh.setColorAt(
            i,
            _rainSplashColor.setRGB(0.75 * fade, 0.88 * fade, 1.0 * fade)
          );
        }
        rainSplashMesh.instanceMatrix.needsUpdate = true;
        if (rainSplashMesh.instanceColor) rainSplashMesh.instanceColor.needsUpdate = true;
      }

      // 4b. Throttled (10Hz) Spatial Vehicle Traffic & Ambient Audio Update
      const polRig = worldRefs.outdoor.police;
      const policeChasing = polRig.wantedTimer > 0;
      ambientAudioTimer += delta;
      if (ambientAudioTimer >= 0.1) {
        ambientAudioTimer = 0;
        let closestCarDist = Infinity;
        let closestCarSpeed = 0;
        let closestBikeDist = Infinity;
        let closestBikeSpeed = 0;
        for (let vi = 0; vi < worldRefs.outdoor.vehicles.length; vi++) {
          const v = worldRefs.outdoor.vehicles[vi];
          const d = Math.hypot(v.x - pPos.x, v.z - pPos.z);
          if (v.kind === 'car') {
            if (d < closestCarDist) {
              closestCarDist = d;
              closestCarSpeed = Math.abs(v.speed);
            }
          } else if (d < closestBikeDist) {
            closestBikeDist = d;
            closestBikeSpeed = Math.abs(v.speed);
          }
        }
        if (isDrivingCar) {
          const dHomeCar = Math.hypot(smoothCarPos.x - pPos.x, smoothCarPos.z - pPos.z);
          if (dHomeCar < closestCarDist) {
            closestCarDist = dHomeCar;
            closestCarSpeed = Math.max(4, carSpeed);
          }
        }
        const carProximity =
          closestCarDist < 22 ? THREE.MathUtils.clamp(1 - closestCarDist / 22, 0, 1) : 0;
        const bikeProximity =
          closestBikeDist < 20 ? THREE.MathUtils.clamp(1 - closestBikeDist / 20, 0, 1) : 0;
        const riverDist = Math.abs(pPos.x - getNepalRiverCenterX(pPos.z));
        const riverProximity =
          riverDist < 22 ? THREE.MathUtils.clamp(1 - riverDist / 22, 0, 1) : 0;
        const inAnyIndoors = currentRoom !== 'outdoor' || Boolean(activeNeighbor);
        const activeDriveKind = drivenPlane
          ? 'plane'
          : drivenHeli
            ? 'helicopter'
            : drivenBoat
              ? 'boat'
              : drivenVehicle
                ? drivenVehicle.kind
                : null;
        const policeDist = Math.hypot(polRig.x - pPos.x, polRig.z - pPos.z);
        const dayForecast = getDayForecast(gs.day);
        const isRainyWeather = weather === 'rainy';
        const forecastWindNorm = THREE.MathUtils.clamp((dayForecast.windKmh - 5) / 18, 0.08, 1.0);
        const squallWave =
          0.55 + 0.27 * Math.sin(elapsed * 0.18) + 0.18 * Math.sin(elapsed * 0.43 + 0.8);
        const flightAlt = drivenPlane
          ? Math.max(0, drivenPlane.y - 2)
          : drivenHeli
            ? Math.max(0, drivenHeli.y - 2)
            : 0;
        const flightWindBoost = THREE.MathUtils.clamp(flightAlt / 28, 0, 0.35);
        const stormIntensity = isRainyWeather
          ? THREE.MathUtils.clamp(forecastWindNorm * 0.45 + squallWave * 0.55, 0.38, 1.0)
          : 0;
        const windStrength = isRainyWeather
          ? THREE.MathUtils.clamp(
              forecastWindNorm * 0.5 + squallWave * 0.45 + flightWindBoost,
              0.42,
              1.0
            )
          : isSnowyNow
            ? THREE.MathUtils.clamp(
                forecastWindNorm * 0.42 + squallWave * 0.25 + flightWindBoost,
                0.24,
                0.78
              )
            : THREE.MathUtils.clamp(
                forecastWindNorm * 0.25 + flightWindBoost,
                0.04,
                0.65
              );
        sound.updateAmbient({
          raining: isRainyWeather,
          stormy: isRainyWeather,
          stormIntensity,
          windStrength,
          outdoorFactor: inAnyIndoors ? 0.35 : 1.0,
          carProximity,
          carSpeed: closestCarSpeed,
          bikeProximity,
          bikeSpeed: closestBikeSpeed,
          riverProximity,
          birdFactor: inAnyIndoors ? 0.25 : isDuskOrNight || isSnowyNow ? 0.15 : 1.0,
          isSwimming: inRiverNow,
          swimSpeed: inRiverNow ? playerStepSpeed : 0,
          playerDriveActive: Boolean(drivenVehicle || drivenPlane || drivenHeli),
          playerDriveSpeed: drivenPlane
            ? Math.abs(drivenPlane.speed)
            : drivenHeli
              ? Math.abs(drivenHeli.speed)
              : drivenVehicle
                ? Math.abs(drivenVehicle.speed)
                : 0,
          playerDriveKind: activeDriveKind,
          playerTurbo: isPlayerTurbo,
          policeChaseActive: policeChasing,
          policeProximity: policeChasing ? THREE.MathUtils.clamp(1 - policeDist / 48, 0.2, 1) : 0,
          isPaused: Boolean(pausedRef.current),
        });
      }

      // 5. Throttled (10Hz) Proximity Station Check & Nearby Vehicle / Aircraft / Boat Detection
      const isVehicleDrivenNow = Boolean(drivenVehicle || drivenPlane || drivenHeli || drivenBoat);
      const nextStationsSig = isVehicleDrivenNow
        ? 'DRV'
        : `${gs.level}|${ownedItemsSig}|${umeshVisible ? 1 : 0}|${currentRoom}|${doorsOpen.bathroom ? 1 : 0}${doorsOpen.kitchen ? 1 : 0}${doorsOpen.bedroom ? 1 : 0}${doorsOpen.garden ? 1 : 0}|${isDrivingCar ? 1 : 0}`;
      const stationsInvalidated = nextStationsSig !== cachedStationsSig;
      if (stationsInvalidated) {
        cachedStationsSig = nextStationsSig;
        if (isVehicleDrivenNow) {
          cachedBaseStations = [];
        } else {
          const list = getInteractiveStations(
            gs.level,
            gs.ownedItems,
            !umeshVisible,
            currentRoom,
            doorsOpen
          );
          if (umeshVisible && !isDrivingCar) {
            list.push({
              id: 'talk_umesh',
              label: 'Umesh',
              actionLabel: 'Talk (AI Voice)',
              x: uPos.x,
              z: uPos.z,
              radius: 2.25,
            });
          }
          for (let ni = 0; ni < worldRefs.neighborHouses.length; ni++) {
            const nRig = worldRefs.neighborHouses[ni];
            list.push({
              id: `talk_${nRig.spec.id}` as StationId,
              label: `${nRig.spec.npcName} (${nRig.spec.houseTitle})`,
              actionLabel: `Talk to ${nRig.spec.npcName}`,
              x: nRig.npcWorldX,
              z: nRig.npcWorldZ,
              radius: 2.35,
            });
          }
          cachedBaseStations = list;
        }
      }

      proximityScanTimer += delta;
      if (stationsInvalidated || proximityScanTimer >= 0.1) {
        proximityScanTimer = 0;
        if (!isVehicleDrivenNow && umeshVisible && !isDrivingCar) {
          const umeshStation = cachedBaseStations.find((s) => s.id === 'talk_umesh');
          if (umeshStation) {
            umeshStation.x = uPos.x;
            umeshStation.z = uPos.z;
          }
        }
        let closest: InteractiveStation | null = null;
        let bestDist = Infinity;
        for (let si = 0; si < cachedBaseStations.length; si++) {
          const st = cachedBaseStations[si];
          const d = Math.hypot(st.x - pPos.x, st.z - pPos.z);
          if (d <= st.radius && d < bestDist) {
            bestDist = d;
            closest = st;
          }
        }
        cachedClosestStation = closest;

        const nearId = closest ? closest.id : null;
        if (nearId !== lastNearId) {
          lastNearId = nearId;
          nearCallbackRef.current(closest);
        }

        let nearbyVeh: {
          id: number;
          kind: 'car' | 'motorbike' | 'scooter' | 'plane' | 'helicopter' | 'boat';
          label: string;
          x: number;
          z: number;
        } | null = null;
        if (!isVehicleDrivenNow && !isLiveChore && currentRoom === 'outdoor') {
          let bestVDist = 3.5;
          for (let vi = 0; vi < worldRefs.outdoor.vehicles.length; vi++) {
            const veh = worldRefs.outdoor.vehicles[vi];
            if (veh.hijacked) continue;
            const vd = Math.hypot(veh.x - pPos.x, veh.z - pPos.z);
            if (vd < bestVDist) {
              bestVDist = vd;
              nearbyVeh = { id: veh.id, kind: veh.kind, label: veh.label, x: veh.x, z: veh.z };
            }
          }
          const heli = worldRefs.nepalWorld.airport.helicopter;
          const hDist = Math.hypot(heli.x - pPos.x, heli.z - pPos.z);
          const jet = worldRefs.nepalWorld.airport.plane;
          const pDist = Math.hypot(jet.x - pPos.x, jet.z - pPos.z);
          if (hDist < 5.6 && heli.y < 2.6 && (!nearbyVeh || hDist < bestVDist + 1.2) && (pDist >= 7.6 || hDist <= pDist)) {
            nearbyVeh = {
              id: -102,
              kind: 'helicopter',
              label: 'Rescue Helicopter',
              x: heli.x,
              z: heli.z,
            };
          } else if (pDist < 7.6 && jet.y < 2.2 && (!nearbyVeh || pDist < bestVDist + 1.2)) {
            nearbyVeh = {
              id: -101,
              kind: 'plane',
              label: 'Himalayan Jet',
              x: jet.x,
              z: jet.z,
            };
          }
          if (!nearbyVeh) {
            const lakeBoats = worldRefs.nepalWorld.cityWorld.phewaBoats;
            let bestBDist = 5.4;
            for (let bi = 0; bi < lakeBoats.length; bi++) {
              const bt = lakeBoats[bi];
              if (bt.riddenByPlayer) continue;
              const bd = Math.hypot(bt.x - pPos.x, bt.z - pPos.z);
              if (bd < bestBDist) {
                bestBDist = bd;
                nearbyVeh = {
                  id: -200 - bt.id,
                  kind: 'boat',
                  label: bt.label,
                  x: bt.x,
                  z: bt.z,
                };
              }
            }
          }
        }
        cachedNearbyVeh = nearbyVeh;

        cachedGuideTarget =
          closest ??
          (highlightRef.current
            ? cachedBaseStations.find((s) => s.id === highlightRef.current) ?? null
            : null);
      } else if (
        highlightRef.current &&
        (!cachedGuideTarget || cachedGuideTarget.id !== highlightRef.current)
      ) {
        cachedGuideTarget =
          cachedClosestStation ??
          cachedBaseStations.find((s) => s.id === highlightRef.current) ??
          null;
      }

      const closest = cachedClosestStation;
      const nearbyVeh = cachedNearbyVeh;
      const guideTarget = cachedGuideTarget;

      driveHudTimer += delta;
      const spdKmh = drivenPlane
        ? Math.round(Math.abs(drivenPlane.speed) * 9.5)
        : drivenHeli
          ? Math.round(Math.abs(drivenHeli.speed) * 8.2)
          : drivenBoat
            ? Math.round(Math.abs(drivenBoat.speed) * 4.5)
            : drivenVehicle
              ? Math.round(Math.abs(drivenVehicle.speed) * 6.5)
              : 0;
      const altM = drivenPlane
        ? Math.max(0, Math.round(drivenPlane.y))
        : drivenHeli
          ? Math.max(0, Math.round(drivenHeli.y))
          : undefined;
      const wantedSecs = policeChasing ? Math.max(1, Math.ceil(polRig.wantedTimer)) : 0;
      const sig = drivenPlane
        ? `P:${spdKmh}:${altM}:${wantedSecs}`
        : drivenHeli
          ? `H:${spdKmh}:${altM}:${wantedSecs}`
          : drivenBoat
            ? `B:${drivenBoat.id}:${spdKmh}`
            : drivenVehicle
              ? `D:${drivenVehicle.id}:${spdKmh}:${wantedSecs}`
              : `N:${nearbyVeh ? nearbyVeh.id : 0}:${wantedSecs}`;
      if (
        drivingCallbackRef.current &&
        (sig !== lastDrivingSig || ((isVehicleDrivenNow || policeChasing) && driveHudTimer >= 0.14))
      ) {
        lastDrivingSig = sig;
        driveHudTimer = 0;
        drivingCallbackRef.current({
          drivingKind: drivenPlane
            ? 'plane'
            : drivenHeli
              ? 'helicopter'
              : drivenBoat
                ? 'boat'
                : drivenVehicle
                  ? drivenVehicle.kind
                  : null,
          drivingLabel: drivenPlane
            ? 'Himalayan Jet'
            : drivenHeli
              ? 'Rescue Helicopter'
              : drivenBoat
                ? drivenBoat.label
                : drivenVehicle
                  ? drivenVehicle.label
                  : undefined,
          speedKmh: spdKmh,
          altitudeM: altM,
          policeChasing,
          wantedSecondsLeft: wantedSecs,
          nearbyVehicle: nearbyVeh
            ? { id: nearbyVeh.id, kind: nearbyVeh.kind, label: nearbyVeh.label }
            : null,
        });
      }

      if (nearbyVeh && !closest && !isVehicleDrivenNow && !isLiveChore) {
        beaconRing.visible = true;
        beaconRing.position.set(nearbyVeh.x, getNepalSurfaceFloorY(nearbyVeh.x, nearbyVeh.z) + 0.19, nearbyVeh.z);
        const pulse =
          nearbyVeh.kind === 'plane'
            ? 2.2 + Math.sin(elapsed * 5) * 0.18
            : nearbyVeh.kind === 'helicopter'
              ? 1.9 + Math.sin(elapsed * 5) * 0.16
              : 1.35 + Math.sin(elapsed * 5) * 0.14;
        beaconRing.scale.set(pulse, 1, pulse);
      } else if (guideTarget && !isLiveChore && !isVehicleDrivenNow) {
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
          _lookTarget.set(-6.08, 1.06, 1.85);
          _camGoal.set(
            _lookTarget.x + 1.42 * pull,
            _lookTarget.y + 0.36 * pull,
            _lookTarget.z + 0.72 * pull
          );
        } else if (isBrushingOrWashing) {
          _lookTarget.set(-6.32, 1.14, 1.84);
          _camGoal.set(
            _lookTarget.x + 1.84 * pull,
            _lookTarget.y + 0.34 * pull,
            _lookTarget.z + 0.84 * pull
          );
        } else if (isKitchenSinkChore) {
          _lookTarget.set(3.73, 1.06, -4.78);
          _camGoal.set(
            3.73 + (isPortrait ? 0.95 * pull : 1.35),
            1.74 + 0.25 * pull,
            -2.95 + 0.28 * pull
          );
        } else if (isKitchenStoveChore) {
          _lookTarget.set(4.82, 1.1, -4.78);
          _camGoal.set(
            4.82 - (isPortrait ? 0.92 * pull : 1.32),
            1.74 + 0.25 * pull,
            -2.95 + 0.28 * pull
          );
        } else if (isWashClothesChore) {
          _lookTarget.set(-2.42, 0.74, 3.16);
          _camGoal.set(
            isPortrait ? -1.88 : -1.27,
            1.56 + 0.28 * pull,
            isPortrait ? 1.26 - 0.24 * pull : 1.65
          );
        } else if (isFoldClothesChore) {
          _lookTarget.set(-1.39, 0.7, 3.18);
          _camGoal.set(
            isPortrait ? -0.95 : -0.35,
            1.58 + 0.25 * pull,
            isPortrait ? 1.28 - 0.22 * pull : 1.68
          );
        } else if (isTikTokChore) {
          _lookTarget.set(2.15, 0.98, 2.52);
          _camGoal.set(
            2.15 + (isPortrait ? 0.42 * pull : 0.88),
            1.46 + 0.26 * pull,
            Math.min(4.1, 3.72 + 0.42 * pull)
          );
        } else if (isVacuumChore) {
          _lookTarget.set(pPos.x, 0.62, pPos.z + 0.48);
          _camGoal.set(
            pPos.x + (isPortrait ? 0.88 * pull : 1.55),
            2.1 + 0.42 * pull,
            pPos.z + 1.98 * pull
          );
        } else if (isEatChore) {
          _lookTarget.set(4.75, 0.88, 1.82);
          if (isPortrait) {
            _camGoal.set(4.75, 2.55 + 0.28 * pull, 4.95 + 0.35 * pull);
          } else {
            _camGoal.set(4.05, 1.88, 3.62);
          }
        } else if (isFeedFishChore) {
          _lookTarget.set(-2.35, 1.06, -4.48);
          if (isPortrait) {
            _camGoal.set(-1.25 + 0.25 * pull, 1.72 + 0.2 * pull, -2.68 + 0.38 * pull);
          } else {
            _camGoal.set(-1.12, 1.66, -2.95);
          }
        } else if (isFeedCatChore) {
          _lookTarget.set(-1.22, 0.56, 0.14);
          if (isPortrait) {
            _camGoal.set(-0.08 + 0.24 * pull, 1.48 + 0.2 * pull, 1.42 + 0.36 * pull);
          } else {
            _camGoal.set(-0.06, 1.34, 1.12);
          }
        } else if (isFeedDogChore) {
          const isFetchPhase = liveStepCountRef.current >= 2;
          _lookTarget.set(isFetchPhase ? -3.85 : -4.65, 0.58, isFetchPhase ? 8.32 : 8.05);
          if (isPortrait) {
            _camGoal.set(-2.72 + 0.32 * pull, 1.84 + 0.25 * pull, 10.68 + 0.44 * pull);
          } else {
            _camGoal.set(-2.62, 1.56, 10.22);
          }
        } else if (isGardenChore) {
          _lookTarget.set(2.65, 0.58, 6.25);
          if (isPortrait) {
            _camGoal.set(1.92 + 0.25 * pull, 1.88 + 0.25 * pull, 9.25 + 0.4 * pull);
          } else {
            _camGoal.set(1.98, 1.76, 8.95);
          }
        } else if (isWatchTVChore) {
          _lookTarget.set(-0.15, 1.12, -4.35);
          if (isPortrait) {
            _camGoal.set(0.22 + 0.18 * pull, 1.72 + 0.18 * pull, -1.22 + 0.32 * pull);
          } else {
            _camGoal.set(0.46, 1.62, -1.52);
          }
        } else if (isOfficeWorkChore) {
          _lookTarget.set(18.42, 0.96, 4.18);
          if (isPortrait) {
            _camGoal.set(16.32, 1.72, 2.95);
          } else {
            _camGoal.set(16.45, 1.6, 3.16);
          }
        } else {
          _lookTarget.set(-0.15, 1.0, -3.55);
          if (isPortrait) {
            _camGoal.set(0.35, 2.25 + 0.28 * pull, 0.65 + 0.78 * pull);
          } else {
            _camGoal.set(1.25, 1.72, -0.75);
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
        _lookTarget.set(-5.3, 1.02, -1.25);
        _camGoal.set(
          -3.7 + (isPortrait ? 0.45 * pull : 0),
          1.62 + 0.2 * pull,
          -2.55 - 0.25 * pull
        );
      } else if (currentRoom === 'bathroom' || currentRoom === 'kitchen' || currentRoom === 'bedroom') {
        const roomCenterX = currentRoom === 'kitchen' ? 4.8 : -5.2;
        const roomCenterZ =
          currentRoom === 'bathroom' ? 1.8 : currentRoom === 'kitchen' ? -3.0 : -3.0;
        const roomBaseYaw = currentRoom === 'kitchen' ? -0.72 : 0.78;
        const focusPlayer = THREE.MathUtils.clamp((0.88 - camZoomSmooth) / 0.48, 0, 1);

        _lookTarget.set(
          THREE.MathUtils.lerp(roomCenterX, pPos.x, focusPlayer),
          THREE.MathUtils.lerp(1.0, pPos.y + 1.02, focusPlayer),
          THREE.MathUtils.lerp(roomCenterZ, pPos.z, focusPlayer)
        );

        const roomDist = 4.8 * mobileFit * camZoomSmooth;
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
        const driveExtraDist = drivenPlane
          ? 8.2
          : drivenHeli
            ? 5.8
            : drivenBoat
              ? 3.2
              : drivenVehicle
                ? drivenVehicle.kind === 'car'
                  ? 2.4
                  : 1.5
                : 0;
        const baseDist =
          (7.4 + driveExtraDist) *
          (isPortrait ? THREE.MathUtils.clamp(0.78 / Math.max(0.45, camera.aspect), 1.0, 1.45) : 1.0);
        const camDistRaw = baseDist * camZoomSmooth;
        const camDist = drivenPlane
          ? Math.max(10.6, camDistRaw)
          : drivenHeli
            ? Math.max(7.4, camDistRaw)
            : camDistRaw;
        const closeFactor = THREE.MathUtils.clamp((camDist - 1.6) / 3.2, 0, 1);
        const horizDist = camDist * Math.cos(camPitch);
        const camHeight = camDist * Math.sin(camPitch) + THREE.MathUtils.lerp(0.14, 1.32, closeFactor);
        const focusX = drivenPlane
          ? drivenPlane.x
          : drivenHeli
            ? drivenHeli.x
            : drivenBoat
              ? drivenBoat.x
              : drivenVehicle
                ? drivenVehicle.x
                : pPos.x;
        const focusZ = drivenPlane
          ? drivenPlane.z
          : drivenHeli
            ? drivenHeli.z
            : drivenBoat
              ? drivenBoat.z
              : drivenVehicle
                ? drivenVehicle.z
                : pPos.z;
        const focusY = drivenPlane
          ? drivenPlane.y + 1.45
          : drivenHeli
            ? drivenHeli.y + 1.3
            : drivenVehicle
              ? drivenVehicle.group.position.y + 0.55
              : pPos.y;
        _lookTarget.set(focusX, focusY + THREE.MathUtils.lerp(0.98, 1.12, closeFactor), focusZ);
        _camGoal.set(
          focusX + Math.sin(camYaw) * horizDist,
          focusY + camHeight,
          focusZ + Math.cos(camYaw) * horizDist
        );
      }

      const camVehMode: 'foot' | 'car' | 'bike' | 'plane' | 'heli' | 'boat' = drivenPlane
        ? 'plane'
        : drivenHeli
          ? 'heli'
          : drivenBoat
            ? 'boat'
            : drivenVehicle
              ? drivenVehicle.kind === 'car'
                ? 'car'
                : 'bike'
              : 'foot';
      const curNeighborRig: object | null = activeNeighbor?.rig ?? null;

      if (!camInitDone) {
        camInitDone = true;
        prevCamRoom = currentRoom;
        prevCamNeighborRig = curNeighborRig;
        prevCamVehMode = camVehMode;
        camera.position.copy(_camGoal);
        _lookCurrent.copy(_lookTarget);
      } else {
        const vehChanged = camVehMode !== prevCamVehMode;
        const roomChanged = currentRoom !== prevCamRoom;
        const neighborChanged = curNeighborRig !== prevCamNeighborRig;
        if (vehChanged || roomChanged || neighborChanged) {
          camEaseElapsed = 0;
          if (vehChanged) {
            const enteredAir = camVehMode === 'plane' || camVehMode === 'heli';
            const exitedAir = prevCamVehMode === 'plane' || prevCamVehMode === 'heli';
            if (enteredAir || exitedAir) {
              camEaseDuration = 1.05;
              camEaseLiftAmp = 0.52;
              camFovPunch = enteredAir ? 3.2 : -1.8;
            } else {
              camEaseDuration = 0.8;
              camEaseLiftAmp = 0.26;
              camFovPunch = camVehMode !== 'foot' ? 2.4 : -1.3;
            }
          } else {
            const goingOutdoors =
              currentRoom === 'outdoor' && curNeighborRig === null && (prevCamRoom !== 'outdoor' || prevCamNeighborRig !== null);
            camEaseDuration = 0.86;
            camEaseLiftAmp = 0.22;
            camFovPunch = goingOutdoors ? 2.2 : -1.7;
          }
          prevCamRoom = currentRoom;
          prevCamNeighborRig = curNeighborRig;
          prevCamVehMode = camVehMode;
        }
      }

      camEaseElapsed = Math.min(camEaseElapsed + delta, camEaseDuration + 0.1);
      const easeRawT = THREE.MathUtils.clamp(camEaseElapsed / Math.max(0.001, camEaseDuration), 0, 1);
      const easeInOut =
        easeRawT < 0.5
          ? 4 * easeRawT * easeRawT * easeRawT
          : 1 - Math.pow(-2 * easeRawT + 2, 3) / 2;
      const steadyPosLambda =
        camVehMode === 'plane' || camVehMode === 'heli'
          ? 8.2
          : camVehMode !== 'foot'
            ? 8.5
            : 7.8;
      const posLambda =
        easeRawT < 1
          ? THREE.MathUtils.lerp(2.7, steadyPosLambda, easeInOut)
          : steadyPosLambda;
      const lookLambda =
        easeRawT < 1
          ? THREE.MathUtils.lerp(3.4, 12.2, easeInOut)
          : 12.2;
      const camEaseLift =
        easeRawT < 1 && !isLiveChore
          ? Math.sin(easeRawT * Math.PI) * camEaseLiftAmp
          : 0;

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, posLambda, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y + camEaseLift, posLambda, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, posLambda, delta);
      _lookCurrent.x = THREE.MathUtils.damp(_lookCurrent.x, _lookTarget.x, lookLambda, delta);
      _lookCurrent.y = THREE.MathUtils.damp(_lookCurrent.y, _lookTarget.y, lookLambda, delta);
      _lookCurrent.z = THREE.MathUtils.damp(_lookCurrent.z, _lookTarget.z, lookLambda, delta);

      const contextFovOffset = isLiveChore || wardrobeOpenRef.current
        ? -2.0
        : camVehMode === 'plane'
          ? 6.0
          : camVehMode === 'heli'
            ? 4.5
            : camVehMode === 'car'
              ? 3.2
              : camVehMode === 'bike'
                ? 2.4
                : currentRoom === 'bathroom' || currentRoom === 'kitchen' || currentRoom === 'bedroom'
                  ? -2.0
                  : currentRoom === 'living' || curNeighborRig !== null
                    ? -0.8
                    : 0;
      const fovBreath = easeRawT < 1 ? Math.sin(easeRawT * Math.PI) * camFovPunch : 0;
      const targetFov = THREE.MathUtils.clamp(
        computeFovForAspect(camera.aspect, wideFovNow) + contextFovOffset + fovBreath,
        44,
        84
      );
      camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 4.2, delta);
      if (Math.abs(camera.fov - camLastAppliedFov) > 0.02) {
        camLastAppliedFov = camera.fov;
        camera.updateProjectionMatrix();
      }

      // Keep camera strictly outside parked/landed aircraft shells so near-plane clipping never sees inside
      if (!drivenPlane && !drivenHeli) {
        const cJet = worldRefs.nepalWorld.airport.plane;
        if (camera.position.y < cJet.y + 4.4 && pushOutJetComposite(camera.position.x, camera.position.z, cJet.x, cJet.z, cJet.yaw, 0.9)) {
          camera.position.x = _vehColPos.x;
          camera.position.z = _vehColPos.z;
        }
        const cHeli = worldRefs.nepalWorld.airport.helicopter;
        if (camera.position.y < cHeli.y + 3.4 && pushOutHeliComposite(camera.position.x, camera.position.z, cHeli.x, cHeli.z, cHeli.yaw, 0.85)) {
          camera.position.x = _vehColPos.x;
          camera.position.z = _vehColPos.z;
        }
      }
      if (blastShakeTimer > 0) {
        const shakeAmt = blastShakeMag * Math.min(1, blastShakeTimer / 0.65);
        camera.position.x += Math.sin(elapsed * 58) * shakeAmt;
        camera.position.y += Math.cos(elapsed * 67) * shakeAmt * 0.72;
        camera.position.z += Math.sin(elapsed * 49 + 1.3) * shakeAmt * 0.65;
      }
      camera.lookAt(_lookCurrent);
      camera.updateMatrixWorld();
      _cullProjMat.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      _cullFrustum.setFromProjectionMatrix(_cullProjMat);

      // View-based world chunk culling: only render distant districts, landmarks, forests, aircraft & neighbors in view
      const camCullX = camera.position.x;
      const camCullZ = camera.position.z;
      const districtZones = worldRefs.nepalWorld.cityWorld.districtZones;
      for (let zi = 0; zi < districtZones.length; zi++) {
        const dz = districtZones[zi];
        if (enclosedIndoor) {
          dz.group.visible = false;
          dz.detailGroup.visible = false;
        } else {
          const d = Math.hypot(dz.x - camCullX, dz.z - camCullZ);
          const vis =
            d < dz.radius + maxZoneViewDist &&
            (d < dz.radius + 26 ||
              _cullFrustum.intersectsSphere(_cullSphere.set(_cullCenter.set(dz.x, 4, dz.z), dz.radius)));
          dz.group.visible = vis;
          dz.detailGroup.visible = vis && d < dz.radius + detailViewDist;
        }
      }
      const nepalZones = worldRefs.nepalWorld.viewZones;
      for (let zi = 0; zi < nepalZones.length; zi++) {
        const vz = nepalZones[zi];
        if (vz.hideWhenEnclosed && enclosedIndoor) {
          vz.group.visible = false;
          if (vz.detailGroup) vz.detailGroup.visible = false;
        } else {
          const d = Math.hypot(vz.x - camCullX, vz.z - camCullZ);
          const vis =
            d < vz.radius + maxZoneViewDist &&
            (d < vz.radius + 26 ||
              _cullFrustum.intersectsSphere(_cullSphere.set(_cullCenter.set(vz.x, 4, vz.z), vz.radius)));
          vz.group.visible = vis;
          if (vz.detailGroup) {
            vz.detailGroup.visible = vis && d < vz.radius + detailViewDist;
          }
        }
      }
      const cullJet = worldRefs.nepalWorld.airport.plane;
      if (drivenPlane) {
        cullJet.group.visible = true;
      } else if (enclosedIndoor) {
        cullJet.group.visible = false;
      } else {
        const dj = Math.hypot(cullJet.x - camCullX, cullJet.z - camCullZ);
        cullJet.group.visible =
          dj < maxZoneViewDist &&
          (dj < 28 ||
            _cullFrustum.intersectsSphere(
              _cullSphere.set(_cullCenter.set(cullJet.x, cullJet.y + 1.5, cullJet.z), 8.5)
            ));
      }
      const cullHeli = worldRefs.nepalWorld.airport.helicopter;
      if (drivenHeli) {
        cullHeli.group.visible = true;
      } else if (enclosedIndoor) {
        cullHeli.group.visible = false;
      } else {
        const dh = Math.hypot(cullHeli.x - camCullX, cullHeli.z - camCullZ);
        cullHeli.group.visible =
          dh < maxZoneViewDist &&
          (dh < 24 ||
            _cullFrustum.intersectsSphere(
              _cullSphere.set(_cullCenter.set(cullHeli.x, cullHeli.y + 1.5, cullHeli.z), 6.5)
            ));
      }
      for (let ni = 0; ni < worldRefs.neighborHouses.length; ni++) {
        const nRig = worldRefs.neighborHouses[ni];
        const isHere = activeNeighbor?.rig === nRig;
        if (isHere) {
          nRig.group.visible = true;
        } else if (enclosedIndoor) {
          nRig.group.visible = false;
        } else {
          const dn = Math.hypot(nRig.spec.centerX - camCullX, nRig.spec.centerZ - camCullZ);
          nRig.group.visible =
            dn < maxZoneViewDist &&
            (dn < 28 ||
              _cullFrustum.intersectsSphere(
                _cullSphere.set(_cullCenter.set(nRig.spec.centerX, 2, nRig.spec.centerZ), 12)
              ));
        }
      }

      // Dynamic 360-degree camera-aware perimeter wall cutaways (kept solid outdoors when showing full house exterior!)
      const bnd = worldRefs.bounds;
      const camBehindNorth =
        !showFullHouseExterior && camera.position.z < bnd.minZ + 0.35 && _lookCurrent.z > bnd.minZ;
      const camOutsideWest =
        !showFullHouseExterior && camera.position.x < bnd.minX + 0.35 && _lookCurrent.x > bnd.minX;
      const camOutsideEast =
        !showFullHouseExterior && camera.position.x > bnd.maxX - 0.35 && _lookCurrent.x < bnd.maxX;
      worldRefs.northWall.visible = !camBehindNorth;
      worldRefs.westWall.visible = !camOutsideWest;
      worldRefs.eastWall.visible = !camOutsideEast;

      if (worldRefs.bathWestWall) {
        worldRefs.bathWestWall.visible = !(currentRoom === 'bathroom' && camera.position.x < -6.95);
      }
      if (worldRefs.bedWestWall) {
        worldRefs.bedWestWall.visible = !(currentRoom === 'bedroom' && camera.position.x < -6.95);
      }
      if (worldRefs.bedNorthWall) {
        worldRefs.bedNorthWall.visible = !(currentRoom === 'bedroom' && camera.position.z < -5.2);
      }
      if (worldRefs.kitchenEastWall) {
        worldRefs.kitchenEastWall.visible = !(currentRoom === 'kitchen' && camera.position.x > 6.55);
      }
      if (worldRefs.kitchenNorthWall) {
        worldRefs.kitchenNorthWall.visible = !(currentRoom === 'kitchen' && camera.position.z < -5.2);
      }
      if (currentRoom === 'bathroom' && camera.position.z < -0.45) {
        worldRefs.bathNorthWall.visible = false;
      }

      // Smart 360-degree camera-aware wall cutaways inside any entered Neighbor House!
      if (activeNeighbor) {
        const nRig = activeNeighbor.rig;
        const camLoc = worldToNeighborLocal(camera.position.x, camera.position.z, nRig.spec);
        nRig.northWall.visible = !(camLoc.lz < -3.55);
        nRig.westWall.visible = !(camLoc.lx < -5.05);
        nRig.eastWall.visible = !(camLoc.lx > 5.05);
      }

      // 7. Throttled Minimap update (publishes directly via channel so root <App /> never re-renders at 10Hz!)
      minimapTimer += delta;
      if (minimapTimer >= 0.15) {
        minimapTimer = 0;
        const tx = guideTarget?.x;
        const tz = guideTarget?.z;
        const remotes = multiplayerClient.getRemotePlayers();
        const changed =
          remotes.length > 0 ||
          Math.abs(pPos.x - lastMapPx) > 0.08 ||
          Math.abs(pPos.z - lastMapPz) > 0.08 ||
          Math.abs(pPos.yaw - lastMapYaw) > 0.05 ||
          currentRoom !== lastMapRoom ||
          Math.abs(uPos.x - lastMapUx) > 0.12 ||
          Math.abs(uPos.z - lastMapUz) > 0.12 ||
          umeshVisible !== lastMapUVis ||
          tx !== lastMapTx ||
          tz !== lastMapTz;
        if (changed) {
          lastMapPx = pPos.x;
          lastMapPz = pPos.z;
          lastMapYaw = pPos.yaw;
          lastMapUx = uPos.x;
          lastMapUz = uPos.z;
          lastMapUVis = umeshVisible;
          lastMapRoom = currentRoom;
          lastMapTx = tx;
          lastMapTz = tz;
          const snap: MinimapSnapshot = {
            purnimaX: pPos.x,
            purnimaZ: pPos.z,
            purnimaYaw: pPos.yaw,
            umeshX: uPos.x,
            umeshZ: uPos.z,
            umeshVisible,
            currentRoom,
            targetX: tx,
            targetZ: tz,
            remotePlayers: remotes.map((r) => ({
              id: r.id,
              name: r.name,
              x: r.x,
              z: r.z,
            })),
          };
          minimapChannelRef.current?.publish(snap);
          minimapCallbackRef.current?.(snap);
        }
      }

      renderer.render(scene, camera);
      if (capturePhotoTriggerRef?.current) {
        capturePhotoTriggerRef.current = false;
        try {
          const srcCanvas = renderer.domElement;
          const maxW = 960;
          const ratio = srcCanvas.width > maxW ? maxW / srcCanvas.width : 1;
          const targetW = Math.max(320, Math.round(srcCanvas.width * ratio));
          const targetH = Math.max(180, Math.round(srcCanvas.height * ratio));
          const offscreen = document.createElement('canvas');
          offscreen.width = targetW;
          offscreen.height = targetH;
          const ctx2d = offscreen.getContext('2d');
          let dataUrl = '';
          if (ctx2d) {
            ctx2d.drawImage(srcCanvas, 0, 0, targetW, targetH);
            dataUrl = offscreen.toDataURL('image/jpeg', 0.84);
          } else {
            dataUrl = srcCanvas.toDataURL('image/jpeg', 0.82);
          }
          if (dataUrl) {
            photoCapturedCallbackRef.current?.({
              dataUrl,
              x: pPos.x,
              z: pPos.z,
              room: currentRoom,
            });
          }
        } catch {
          // ignore snapshot errors
        }
      }
      if (!reportedSceneReady) {
        reportedSceneReady = true;
        sceneReadyCallbackRef.current?.();
      }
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
      sound.updateAmbient({
        raining: false,
        stormy: false,
        stormIntensity: 0,
        windStrength: 0,
        outdoorFactor: 0,
        carProximity: 0,
        carSpeed: 0,
        bikeProximity: 0,
        bikeSpeed: 0,
        riverProximity: 0,
        birdFactor: 0,
        isSwimming: false,
        swimSpeed: 0,
        playerDriveActive: false,
        playerDriveSpeed: 0,
        playerDriveKind: null,
        playerTurbo: false,
        isPaused: true,
      });
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvasEl.removeEventListener('pointerdown', onPointerDown);
      canvasEl.removeEventListener('wheel', onWheel);
      canvasEl.removeEventListener('webglcontextlost', onWebGLContextLost);
      canvasEl.removeEventListener('webglcontextrestored', onWebGLContextRestored);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onDelayedResize);
      window.removeEventListener('focus', onDelayedResize);
      document.removeEventListener('fullscreenchange', onDelayedResize);
      document.removeEventListener('webkitfullscreenchange', onDelayedResize);
      document.removeEventListener('visibilitychange', onDelayedResize);
      window.visualViewport?.removeEventListener('resize', onResize);
      window.clearTimeout(resizeSettleTimer);
      window.clearTimeout(contextLostTimer);
      window.clearTimeout(accidentHornTimer);
      resizeObserver?.disconnect();
      remotePlayersMgr.dispose();
      worldRefs.dispose(false);
      skyAtmosphere.dispose();
      mats.dispose();
      shadowDiscMat.dispose();
      beaconGeo.dispose();
      beaconMat.dispose();
      sound.setThunderCallback(null);
      swimRippleGeo.dispose();
      swimRippleMat.dispose();
      snowSystem.dispose();
      rainGeo.dispose();
      rainMat.dispose();
      splashGeo.dispose();
      splashMat.dispose();
      pmremEnvTexture?.dispose();
      try {
        renderer.dispose();
      } catch {
        // ignore disposal errors after context loss
      }
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, [joystickRef, jumpTriggerRef, autoWalkTargetRef, roomCommandRef, vehicleCommandRef, vehicleControlInputRef, brushBurstRef, pasteProgressRef, liveStepCountRef, liveChoreKindRef, cameraZoomCmdRef, capturePhotoTriggerRef, rendererAttempt]);

  return (
    <div className="absolute inset-0 w-full h-full">
      <div
        ref={mountRef}
        className="absolute inset-0 w-full h-full touch-none-canvas"
        aria-label="3D Dream Life Simulator World"
      />
      {/* Subtle cinema-grade edge vignette (zero GPU post-pass cost) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_58%,rgba(12,18,36,0.16)_88%,rgba(9,13,28,0.34)_100%)]"
      />
      {webglError && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/95 p-6 text-white">
          <div className="max-w-md w-full rounded-3xl bg-slate-900 border border-white/15 p-6 space-y-4 shadow-2xl text-center">
            <h2 className="font-display text-xl font-bold text-amber-300">
              3D Graphics Paused
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">{webglError}</p>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setWebglError(null);
                  setRendererAttempt((n) => n + 1);
                }}
                className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm transition"
              >
                Retry 3D Graphics
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-bold text-sm transition"
              >
                Reload Game
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
