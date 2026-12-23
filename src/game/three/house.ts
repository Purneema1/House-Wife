import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import couplePortraitImgUrl from '../../assets/images/title_scene_landscape_1796631415474.jpg';
import { DRESS_CATALOG } from '../catalog';
import { HouseLevel, InteractiveStation, RoomId, ShopItemId } from '../types';
import { ProceduralMaterialLibrary } from './materials';
import { NeighborHouseRig, buildNeighborHouses } from './neighbors';
import { NepalSurroundingsRig, createNepalSurroundings } from './nepalWorld';
import {
  AquariumRig,
  CarRig,
  PetFeedingStationRig,
  PetPlayTowerRig,
  PetRig,
  createAquariumModel,
  createCarModel,
  createCatModel,
  createDogModel,
  createPetFeedingStationModel,
  createPetPlayTowerModel,
  createRealisticVacuumModel,
} from './pets';
import { OutdoorWorldRig, buildGardenAndStreetWorld } from './outdoor';
import { InteractiveGardenBedRig, createInteractiveGardenBed } from './gardenBeds';

export interface ObstacleBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface ReusedExteriorContext {
  level: HouseLevel;
  outdoorGroup: THREE.Group;
  outdoor: OutdoorWorldRig;
  outdoorObstacles: ObstacleBox[];
  outdoorLights: THREE.PointLight[];
  neighborsGroup: THREE.Group;
  neighborHouses: NeighborHouseRig[];
  nepalWorld: NepalSurroundingsRig;
  staticExteriorObstacles: ObstacleBox[];
  staticExteriorLights: THREE.PointLight[];
}

export interface HouseWorldRefs {
  root: THREE.Group;
  obstacles: ObstacleBox[];
  aquarium: AquariumRig;
  cat: PetRig;
  dog: PetRig;
  diamondCat?: PetRig;
  diamondDog?: PetRig;
  catFeeding: PetFeedingStationRig;
  dogFeeding: PetFeedingStationRig;
  petTower: PetPlayTowerRig;
  drivewayCar: CarRig | null;
  dirtGroup: THREE.Group;
  tvScreenMat: THREE.MeshStandardMaterial | null;
  officeLaptopLight: THREE.PointLight;
  updateOfficeLaptop: (elapsed: number, isWorking: boolean) => void;
  indoorLights: THREE.PointLight[];
  bathroomDoorPivot: THREE.Group;
  kitchenDoorPivot: THREE.Group;
  bedroomDoorPivot: THREE.Group;
  wardrobeLeftPivot: THREE.Group;
  wardrobeRightPivot: THREE.Group;
  frontDoorPivot: THREE.Group;
  gardenGateLeftPivot: THREE.Group;
  gardenGateRightPivot: THREE.Group;
  drivewayGateLeftPivot: THREE.Group;
  drivewayGateRightPivot: THREE.Group;
  bathroomRoof: THREE.Mesh;
  kitchenRoof: THREE.Mesh;
  bedroomRoof: THREE.Mesh;
  bathroomCutaway: THREE.Group;
  kitchenCutaway: THREE.Group;
  bedroomCutaway: THREE.Group;
  houseExteriorGroup: THREE.Group;
  bathNorthWall: THREE.Mesh;
  northWall: THREE.Mesh;
  westWall: THREE.Mesh;
  eastWall: THREE.Mesh;
  bathWestWall: THREE.Mesh | null;
  bedWestWall: THREE.Mesh | null;
  bedNorthWall: THREE.Mesh | null;
  kitchenEastWall: THREE.Mesh | null;
  kitchenNorthWall: THREE.Mesh | null;
  bathroomMirror: Reflector;
  bathroomFaucetWater: THREE.Mesh;
  kitchenFaucetWater: THREE.Mesh;
  sinkFoamGroup: THREE.Group;
  kSinkWaterMesh: THREE.Mesh;
  dirtySinkPlates: THREE.Group[];
  dishRackPlates: THREE.Mesh[];
  stoveSteamGroup: THREE.Group;
  stoveFlames: THREE.Mesh[];
  panFoodStages: THREE.Group[];
  stoveSizzleSparks: THREE.Group;
  potSoupMesh: THREE.Mesh;
  tiffinLayers: THREE.Group[];
  washerMachineGroup: THREE.Group;
  washerDoorPivot: THREE.Group;
  washerDrum: THREE.Group;
  washerInsideClothes: THREE.Group;
  washerFoamGroup: THREE.Group;
  washerDrawer: THREE.Mesh;
  washerLedMat: THREE.MeshStandardMaterial;
  dirtyBasketClothes: THREE.Mesh[];
  foldedClothesPile: THREE.Mesh[];
  parkedVacuum: THREE.Group;
  tiktokRingMat: THREE.MeshStandardMaterial | null;
  tiktokSparkles: THREE.Group;
  dirtSpots: THREE.Group[];
  dirtCoords: [number, number][];
  wallFans: { headPivot: THREE.Group; bladesPivot: THREE.Group }[];
  diningFoodStages: THREE.Group[];
  diningSteamGroup: THREE.Group;
  diningJuiceFills: THREE.Mesh[];
  popcornBowl: THREE.Group;
  tvCoffeeDrinks: THREE.Group;
  tvCoffeeRemote: THREE.Mesh;
  tvGlowLight: THREE.PointLight;
  updateTvScreen: (channel: number, elapsed: number, isOn: boolean) => void;
  clockHourPivot: THREE.Group | null;
  clockMinutePivot: THREE.Group | null;
  clockSecondPivot: THREE.Group | null;
  updateDigitalClock: (now: Date) => void;
  outdoor: OutdoorWorldRig;
  gardenBed: InteractiveGardenBedRig;
  neighborHouses: NeighborHouseRig[];
  nepalWorld: NepalSurroundingsRig;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  updateHouseNightLights: (isNightOrDusk: boolean) => void;
  syncOwnedItems: (ownedItems: ShopItemId[]) => void;
  detachExterior: () => ReusedExteriorContext;
  dispose: (keepExterior?: boolean) => void;
}

export const HOUSE_ROOMS = {
  bedroom: { minX: -7.2, maxX: -3.2, minZ: -5.4, maxZ: -0.6, doorZ: -3.0, doorHalf: 0.5 },
  bathroom: { minX: -7.2, maxX: -3.2, minZ: -0.6, maxZ: 4.2, doorZ: 1.8, doorHalf: 0.5 },
  kitchen: { minX: 2.8, maxX: 6.8, minZ: -5.4, maxZ: -0.6, doorX: 4.2, doorHalf: 0.5 },
} as const;

export function getHouseBounds(level: HouseLevel) {
  switch (level) {
    case 1:
    case 2:
      return { minX: -7.2, maxX: 6.8, minZ: -5.4, maxZ: 4.2 };
    case 3:
      return { minX: -7.8, maxX: 7.4, minZ: -5.7, maxZ: 4.4 };
    case 4:
      return { minX: -8.6, maxX: 8.2, minZ: -6.0, maxZ: 4.6 };
    case 5:
      return { minX: -9.6, maxX: 9.2, minZ: -6.2, maxZ: 4.8 };
  }
}

export function getInteractiveStations(
  level: HouseLevel,
  ownedItems: ShopItemId[],
  umeshAtOffice: boolean,
  currentRoom: RoomId = 'living',
  doorsOpen: { bathroom: boolean; kitchen: boolean; bedroom: boolean; garden?: boolean } = {
    bathroom: false,
    kitchen: false,
    bedroom: false,
    garden: false,
  }
): InteractiveStation[] {
  const has = (id: ShopItemId) => ownedItems.includes(id);
  const stations: InteractiveStation[] = [];

  // Room-specific stations (only active inside that room or in living/outdoor!)
  if (currentRoom === 'bathroom') {
    stations.push(
      {
        id: 'bathroom_sink',
        label: 'Bathroom Mirror & Sink',
        actionLabel: 'Brush / Wash Face',
        x: -5.78,
        z: 1.85,
        radius: 1.55,
        taskId: 'brush_teeth',
      },
      {
        id: 'bathroom_exit',
        label: 'Bathroom Doorway',
        actionLabel: 'Exit Bathroom',
        x: -3.58,
        z: 1.8,
        radius: 1.05,
      }
    );
    return stations;
  }

  if (currentRoom === 'kitchen') {
    stations.push(
      {
        id: 'kitchen_stove',
        label: 'Gas Stove & Counter',
        actionLabel: 'Cook / Pack Tiffin',
        x: 5.0,
        z: -4.02,
        radius: 1.45,
        taskId: 'cook_breakfast',
      },
      {
        id: 'kitchen_sink',
        label: 'Dishwashing Sink',
        actionLabel: 'Wash Dishes',
        x: 3.78,
        z: -4.02,
        radius: 1.35,
        taskId: 'wash_dishes',
      },
      {
        id: 'kitchen_exit',
        label: 'Kitchen Doorway',
        actionLabel: 'Exit Kitchen',
        x: 4.2,
        z: -1.08,
        radius: 1.0,
      }
    );
    return stations;
  }

  if (currentRoom === 'bedroom') {
    stations.push(
      {
        id: 'bedroom_bed',
        label: has('bed_royal_canopy')
          ? 'Maharani Canopy Bed'
          : has('bed_upgrade')
            ? 'King Luxury Bed'
            : 'Cozy Bed',
        actionLabel: 'Sleep (Next Day)',
        x: -4.05,
        z: -3.75,
        radius: 1.5,
        taskId: 'sleep',
      },
      {
        id: 'bedroom_wardrobe',
        label: 'Bedroom Daraz',
        actionLabel: 'Open Daraz & Dresses',
        x: -5.4,
        z: -1.78,
        radius: 1.35,
      },
      {
        id: 'bedroom_exit',
        label: 'Bedroom Doorway',
        actionLabel: 'Exit Bedroom',
        x: -3.58,
        z: -3.0,
        radius: 1.05,
      }
    );
    return stations;
  }

  // Living Hall & Outdoor Stations + Closed/Open Doors into Bathroom, Kitchen, Bedroom
  stations.push(
    {
      id: 'bathroom_door',
      label: 'Bathroom Door',
      actionLabel: doorsOpen.bathroom ? 'Enter Bathroom' : 'Open Bathroom Door',
      x: -2.72,
      z: 1.8,
      radius: 1.35,
    },
    {
      id: 'kitchen_door',
      label: 'Kitchen Door',
      actionLabel: doorsOpen.kitchen ? 'Enter Kitchen' : 'Open Kitchen Door',
      x: 4.2,
      z: -0.12,
      radius: 1.35,
    },
    {
      id: 'bedroom_door',
      label: 'Bedroom Door',
      actionLabel: doorsOpen.bedroom ? 'Enter Bedroom' : 'Open Bedroom Door',
      x: -2.72,
      z: -3.0,
      radius: 1.35,
    },
    {
      id: 'laundry_area',
      label: has('washing_machine') ? 'Washing Machine' : 'Laundry Bucket',
      actionLabel: 'Wash / Fold Laundry',
      x: -2.1,
      z: 2.75,
      radius: 1.45,
      taskId: 'wash_clothes',
    },
    {
      id: 'dining_table',
      label: has('dining_crystal_set')
        ? 'Royal Crystal Dining'
        : has('dining_table_upgrade')
          ? 'Marble Dining Table'
          : 'Dining Table',
      actionLabel: 'Eat Meal Together',
      x: 4.75,
      z: 2.72,
      radius: 1.65,
      taskId: 'eat_breakfast',
    },
    {
      id: 'living_floor',
      label: has('vacuum_cleaner') ? 'Vacuum Zone' : 'Sweep Floor',
      actionLabel: 'Clean House',
      x: 0.0,
      z: 0.75,
      radius: 1.55,
      taskId: 'vacuum_clean',
    },
    {
      id: 'sofa_tv',
      label: has('tv_4k_oled')
        ? '85" 4K OLED Cinema TV'
        : has('television')
          ? 'Smart TV & Sofa'
          : has('sofa_royal_velvet')
            ? 'Royal Velvet Lounge'
            : 'Living Lounge',
      actionLabel: 'Watch TV & Relax',
      x: -0.15,
      z: -1.12,
      radius: 1.45,
      taskId: 'watch_tv',
    },
    {
      id: 'creator_corner',
      label: has('gaming_cinema_rig')
        ? 'Gold Creator Pro Studio'
        : has('ring_light')
          ? 'Creator Ring-Light Studio'
          : 'TikTok Phone Corner',
      actionLabel: 'Record TikTok',
      x: 2.15,
      z: 2.45,
      radius: 1.45,
      taskId: 'tiktok_video',
    },
    {
      id: 'garden_gate',
      label: 'Garden Gate',
      actionLabel: doorsOpen.garden ? 'Close Garden Gate' : 'Open Garden Gate',
      x: 0.0,
      z: 9.92,
      radius: 2.05,
    },
    {
      id: 'garden_bed',
      label: 'Family Garden Beds',
      actionLabel: 'Plant, Water & Harvest',
      x: 1.65,
      z: 6.25,
      radius: 2.55,
      taskId: 'water_garden',
    },
    {
      id: 'shop_gate',
      label: 'Dream Mart Shop',
      actionLabel: 'Enter Shop',
      x: -15.6,
      z: 8.4,
      radius: 2.5,
    },
    {
      id: 'mandir_bell',
      label: 'Pashupati Mandir',
      actionLabel: 'Ring Temple Bell & Pray',
      x: 28.6,
      z: 19.35,
      radius: 2.2,
    },
    {
      id: 'festival_stage',
      label: 'Neighborhood Festival Pavilion',
      actionLabel: 'Join Festival Event',
      x: 10.0,
      z: 31.4,
      radius: 2.7,
    }
  );

  if (has('aquarium_fish') || has('aquarium_reef_royal')) {
    stations.push({
      id: 'aquarium',
      label: has('aquarium_reef_royal') ? 'Royal Reef 4K Aquarium' : 'Fish Aquarium',
      actionLabel: 'Feed & Clean Fish',
      x: -2.35,
      z: -3.85,
      radius: 1.55,
      taskId: 'feed_fish',
    });
  }

  if (has('cat') || has('cat_persian_white')) {
    stations.push({
      id: 'cat_spot',
      label: has('cat_persian_white') ? 'Snowy & Whiskers (Cats)' : 'Whiskers (Cat)',
      actionLabel: 'Feed & Pet Cat',
      x: -1.2,
      z: 0.2,
      radius: 1.55,
      taskId: 'feed_cat',
    });
  }

  if (has('dog') || has('dog_fluffy_pom')) {
    stations.push({
      id: 'dog_spot',
      label: has('dog_fluffy_pom') ? 'Cloud & Bruno (Pups)' : 'Bruno (Dog)',
      actionLabel: 'Feed & Play Fetch',
      x: -4.4,
      z: 7.4,
      radius: 2.0,
      taskId: 'feed_dog',
    });
  }

  if (umeshAtOffice || level >= 1) {
    stations.push({
      id: 'office_portal',
      label: 'Skyline Office',
      actionLabel: 'Open Office Work',
      x: 18.5,
      z: 8.2,
      radius: 2.6,
    });
  }

  return stations;
}

function createTree(scale = 1, leafHex = 0x22c55e): THREE.Group {
  const tree = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.88 });
  const leafMat = new THREE.MeshStandardMaterial({ color: leafHex, roughness: 0.78 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.6, 8), trunkMat);
  trunk.position.y = 0.8;
  trunk.castShadow = true;
  tree.add(trunk);

  const crown1 = new THREE.Mesh(new THREE.SphereGeometry(0.95, 12, 10), leafMat);
  crown1.position.y = 2.1;
  crown1.castShadow = true;
  tree.add(crown1);

  const crown2 = new THREE.Mesh(new THREE.SphereGeometry(0.72, 10, 10), leafMat);
  crown2.position.set(0.4, 2.55, 0.25);
  crown2.castShadow = true;
  tree.add(crown2);

  const crown3 = new THREE.Mesh(new THREE.SphereGeometry(0.66, 10, 10), leafMat);
  crown3.position.set(-0.42, 2.45, -0.2);
  crown3.castShadow = true;
  tree.add(crown3);

  tree.scale.setScalar(scale);
  return tree;
}

function createDoorLeaf(
  width: number,
  height: number,
  woodMat: THREE.Material,
  chromeMat: THREE.Material,
  hasGlass: boolean,
  alongZ: boolean
): THREE.Group {
  const pivot = new THREE.Group();
  const thick = 0.08;

  const panelGeo = alongZ
    ? new THREE.BoxGeometry(thick, height, width)
    : new THREE.BoxGeometry(width, height, thick);
  const panel = new THREE.Mesh(panelGeo, woodMat);
  if (alongZ) {
    panel.position.set(0, height / 2, width / 2);
  } else {
    panel.position.set(width / 2, height / 2, 0);
  }
  panel.castShadow = true;
  pivot.add(panel);

  if (hasGlass) {
    const glassGeo = alongZ
      ? new THREE.BoxGeometry(thick + 0.015, 0.58, width * 0.56)
      : new THREE.BoxGeometry(width * 0.56, 0.58, thick + 0.015);
    const glassMesh = new THREE.Mesh(
      glassGeo,
      new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.22, metalness: 0.1 })
    );
    if (alongZ) {
      glassMesh.position.set(0, height * 0.72, width / 2);
    } else {
      glassMesh.position.set(width / 2, height * 0.72, 0);
    }
    pivot.add(glassMesh);
  }

  // Handles on both faces
  [-0.07, 0.07].forEach((offset) => {
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), chromeMat);
    if (alongZ) {
      knob.position.set(offset, 0.98, width - 0.14);
    } else {
      knob.position.set(width - 0.14, 0.98, offset);
    }
    pivot.add(knob);
  });

  return pivot;
}

export function buildHouseWorld(
  level: HouseLevel,
  ownedItems: ShopItemId[],
  dirtSpotsRemaining: number,
  mats: ProceduralMaterialLibrary,
  isSoftwareGl: boolean,
  reusedExterior?: ReusedExteriorContext
): HouseWorldRefs {
  const sceneRoot = new THREE.Group();
  const root = new THREE.Group();
  sceneRoot.add(root);
  const obstacles: ObstacleBox[] = [];
  const has = (id: ShopItemId) => ownedItems.includes(id);
  const bounds = getHouseBounds(level);
  const houseW = bounds.maxX - bounds.minX;
  const houseD = bounds.maxZ - bounds.minZ;
  const centerX = (bounds.minX + bounds.maxX) / 2;
  const centerZ = (bounds.minZ + bounds.maxZ) / 2;
  const indoorLights: THREE.PointLight[] = [];
  const createWarmPoolTex = () => {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
      g.addColorStop(0, 'rgba(255, 247, 204, 0.94)');
      g.addColorStop(0.35, 'rgba(253, 224, 71, 0.46)');
      g.addColorStop(0.75, 'rgba(251, 191, 36, 0.14)');
      g.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
    }
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const nightPoolTex = createWarmPoolTex();
  const porchLanternMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfbbf24,
    emissiveIntensity: 0,
    roughness: 0.2,
  });
  const houseCeilingLedMat = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    emissive: 0xfde68a,
    emissiveIntensity: 0,
    roughness: 0.2,
  });
  const nightPoolMat = new THREE.MeshBasicMaterial({
    map: nightPoolTex,
    color: 0xfde68a,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
  });
  const nightPoolMeshes: THREE.Mesh[] = [];
  const housePoolGeoLarge = new THREE.CircleGeometry(2.65, 18);
  const housePoolGeoSmall = new THREE.CircleGeometry(1.75, 16);

  // Shared Framed Couple Portrait Texture (Umesh & Purnima)
  const coupleCanvas = document.createElement('canvas');
  coupleCanvas.width = 512;
  coupleCanvas.height = 384;
  const coupleCtx = coupleCanvas.getContext('2d');
  const couplePortraitTex = new THREE.CanvasTexture(coupleCanvas);
  couplePortraitTex.colorSpace = THREE.SRGBColorSpace;

  const drawMatBoardFrame = (ctx: CanvasRenderingContext2D) => {
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 18;
    ctx.strokeRect(9, 9, 494, 366);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, 472, 344);
    // Subtle caption banner along lower mat border
    ctx.fillStyle = 'rgba(255, 251, 235, 0.92)';
    ctx.fillRect(156, 338, 200, 26);
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(156, 338, 200, 26);
    ctx.fillStyle = '#78350f';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Purnima ♥ Umesh', 256, 351);
  };

  if (coupleCtx) {
    const bgGrad = coupleCtx.createLinearGradient(0, 0, 0, 384);
    bgGrad.addColorStop(0, '#fde68a');
    bgGrad.addColorStop(1, '#86efac');
    coupleCtx.fillStyle = bgGrad;
    coupleCtx.fillRect(0, 0, 512, 384);
    drawMatBoardFrame(coupleCtx);
  }

  let isDisposed = false;
  const coupleImg = new Image();
  coupleImg.onload = () => {
    if (isDisposed || !coupleCtx) return;
    // Crop tightly around the house, Purnima & Umesh in the center of the couple artwork
    const sx = coupleImg.width * 0.2;
    const sy = coupleImg.height * 0.16;
    const sw = coupleImg.width * 0.6;
    const sh = coupleImg.height * 0.78;
    coupleCtx.drawImage(coupleImg, sx, sy, sw, sh, 20, 20, 472, 344);
    drawMatBoardFrame(coupleCtx);
    couplePortraitTex.needsUpdate = true;
  };
  coupleImg.src = couplePortraitImgUrl;
  const couplePortraitMat = new THREE.MeshStandardMaterial({
    map: couplePortraitTex,
    roughness: 0.35,
    metalness: 0.04,
  });

  // 1. Expansive Ground Lawn + Road (Split around Khola River Bridge) + Walkway + Driveway
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(860, 620), mats.grassGround);
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.set(45, 0, 0);
  lawn.receiveShadow = true;
  root.add(lawn);

  const roadWest = new THREE.Mesh(new THREE.PlaneGeometry(228, 5.6), mats.roadAsphalt);
  roadWest.rotation.x = -Math.PI / 2;
  roadWest.position.set(-78.0, 0.022, 13.8);
  roadWest.receiveShadow = true;
  roadWest.renderOrder = 1;
  root.add(roadWest);

  const roadEast = new THREE.Mesh(new THREE.PlaneGeometry(225.5, 5.6), mats.roadAsphalt);
  roadEast.rotation.x = -Math.PI / 2;
  roadEast.position.set(161.25, 0.022, 13.8);
  roadEast.receiveShadow = true;
  roadEast.renderOrder = 1;
  root.add(roadEast);

  const walkwayMat = mats.walkwayStone;
  const walkwayLen = Math.max(2.0, 9.92 - bounds.maxZ);
  const walkway = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.036, walkwayLen), walkwayMat);
  walkway.position.set(0, 0.018, bounds.maxZ + walkwayLen / 2);
  walkway.receiveShadow = true;
  root.add(walkway);

  const drivewayMat = new THREE.MeshStandardMaterial({
    color: level >= 3 ? 0x737e8c : 0x8a8179,
    roughness: 0.84,
  });
  const drivewayStartZ = bounds.maxZ + 0.05;
  const drivewayLen = Math.max(4.0, 10.98 - drivewayStartZ);
  const driveway = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.026, drivewayLen), drivewayMat);
  driveway.position.set(7.4, 0.013, drivewayStartZ + drivewayLen / 2);
  driveway.receiveShadow = true;
  root.add(driveway);

  // 2. House Foundation & Floors
  const floorMat = level >= 4 ? mats.marbleFloor : mats.woodFloor;
  const houseFloor = new THREE.Mesh(new THREE.BoxGeometry(houseW, 0.14, houseD), floorMat);
  houseFloor.position.set(centerX, 0.07, centerZ);
  houseFloor.receiveShadow = true;
  root.add(houseFloor);

  // Offset tile material to avoid any coplanar z-fighting against foundation slab
  const raisedTileMat = mats.tileFloor.clone();
  raisedTileMat.polygonOffset = true;
  raisedTileMat.polygonOffsetFactor = -1;
  raisedTileMat.polygonOffsetUnits = -1;

  // Bathroom Tiled Floor (x: -7.2..-3.2, z: -0.6..4.2)
  const bathFloor = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 4.8), raisedTileMat);
  bathFloor.rotation.x = -Math.PI / 2;
  bathFloor.position.set(-5.2, 0.15, 1.8);
  bathFloor.receiveShadow = true;
  root.add(bathFloor);

  const bathmatGroup = new THREE.Group();
  bathmatGroup.position.set(-5.78, 0.158, 1.85);
  const bathmatBorder = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 0.014, 0.78),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 })
  );
  bathmatBorder.position.y = 0.007;
  bathmatGroup.add(bathmatBorder);
  const bathmat = new THREE.Mesh(
    new THREE.BoxGeometry(1.02, 0.024, 0.68),
    new THREE.MeshStandardMaterial({
      color: 0xfb7185,
      roughness: 0.95,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  bathmat.position.y = 0.016;
  bathmatGroup.add(bathmat);
  root.add(bathmatGroup);

  // Kitchen Tiled Floor (x: 2.8..6.8, z: -5.4..-0.6)
  const kitchenFloor = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 4.8), raisedTileMat);
  kitchenFloor.rotation.x = -Math.PI / 2;
  kitchenFloor.position.set(4.8, 0.15, -3.0);
  kitchenFloor.receiveShadow = true;
  root.add(kitchenFloor);

  // Living Room & Bedroom Rugs (cleanly elevated above houseFloor top 0.140)
  const rugColors = [0xfda4af, 0xfb7185, 0x38bdf8, 0xf59e0b, 0xa855f7];
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.024, 2.7),
    new THREE.MeshStandardMaterial({
      color: rugColors[level - 1],
      roughness: 0.92,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  rug.position.set(-0.15, 0.162, -2.55);
  rug.receiveShadow = true;
  root.add(rug);

  const bedRug = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.022, 1.55),
    new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      roughness: 0.95,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  bedRug.position.set(-5.25, 0.161, -2.28);
  root.add(bedRug);

  // 3. Exterior Perimeter Walls + Front Main Door
  const wallMat = level >= 4 ? mats.wallCream : level >= 2 ? mats.wallWarm : mats.wallMint;
  const wallH = 2.9;

  const northWall = new THREE.Mesh(new THREE.BoxGeometry(houseW, wallH, 0.24), wallMat);
  northWall.position.set(centerX, wallH / 2 + 0.12, bounds.minZ);
  northWall.castShadow = true;
  northWall.receiveShadow = true;
  root.add(northWall);

  const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, wallH, houseD), wallMat);
  westWall.position.set(bounds.minX, wallH / 2 + 0.12, centerZ);
  westWall.castShadow = true;
  westWall.receiveShadow = true;
  root.add(westWall);

  const eastWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, wallH, houseD), wallMat);
  eastWall.position.set(bounds.maxX, wallH / 2 + 0.12, centerZ);
  eastWall.castShadow = true;
  eastWall.receiveShadow = true;
  root.add(eastWall);

  // South Exterior Wall with Front Entrance Doorway (open center [-0.6..0.6])
  const bathroomCutaway = new THREE.Group();
  const kitchenCutaway = new THREE.Group();
  const bedroomCutaway = new THREE.Group();
  root.add(bathroomCutaway);
  root.add(kitchenCutaway);
  root.add(bedroomCutaway);

  if (bounds.maxZ > 4.21) {
    // Lv3-5: full left south wall is separate from bathroom south wall
    const leftSouthLen = -0.6 - bounds.minX;
    const leftSouthWall = new THREE.Mesh(new THREE.BoxGeometry(leftSouthLen, 2.55, 0.22), wallMat);
    leftSouthWall.position.set(bounds.minX + leftSouthLen / 2, 1.4, bounds.maxZ);
    leftSouthWall.castShadow = true;
    bathroomCutaway.add(leftSouthWall);
  } else {
    // Lv1-2: living hall portion from -3.2 to -0.6 stays visible; -7.2 to -3.2 is in bathroomCutaway
    const hallLeftSouth = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.55, 0.22), wallMat);
    hallLeftSouth.position.set(-1.9, 1.4, bounds.maxZ);
    hallLeftSouth.castShadow = true;
    root.add(hallLeftSouth);
  }

  const rightSouthLen = bounds.maxX - 0.6;
  const rightSouthWall = new THREE.Mesh(new THREE.BoxGeometry(rightSouthLen, 1.1, 0.22), wallMat);
  rightSouthWall.position.set(0.6 + rightSouthLen / 2, 0.68, bounds.maxZ);
  rightSouthWall.castShadow = true;
  root.add(rightSouthWall);

  const frontDoorHeader = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.4, 0.24), mats.woodDark);
  frontDoorHeader.position.set(0, 2.38, bounds.maxZ);
  root.add(frontDoorHeader);

  [-0.6, 0.6].forEach((jx) => {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.2, 0.26), mats.woodDark);
    jamb.position.set(jx, 1.24, bounds.maxZ);
    root.add(jamb);
  });

  // Non-flickering Raised 3D Coir Welcome Doormat with Rubber Border Trim (cleanly proud above walkway top 0.036)
  const frontWelcomeMat = new THREE.Group();
  frontWelcomeMat.position.set(0, 0.044, bounds.maxZ + 0.44);
  const matRubberBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.16, 0.016, 0.64),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88 })
  );
  matRubberBase.position.y = 0.008;
  matRubberBase.receiveShadow = true;
  frontWelcomeMat.add(matRubberBase);
  const matCoirCenter = new THREE.Mesh(
    new THREE.BoxGeometry(1.02, 0.022, 0.52),
    new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.96,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
  );
  matCoirCenter.position.y = 0.015;
  matCoirCenter.receiveShadow = true;
  frontWelcomeMat.add(matCoirCenter);
  const matAccentStripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.006, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.9 })
  );
  matAccentStripe.position.y = 0.027;
  frontWelcomeMat.add(matAccentStripe);
  root.add(frontWelcomeMat);

  // Wall-Mounted Porch Sconce Lantern beside Front Door
  const frontPorchSconce = new THREE.Group();
  frontPorchSconce.position.set(-0.92, 2.0, bounds.maxZ + 0.1);
  const fpsPlate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.04), mats.woodDark);
  frontPorchSconce.add(fpsPlate);
  const fpsArm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.14, 8), mats.chrome);
  fpsArm.rotation.x = Math.PI / 2;
  fpsArm.position.set(0, -0.04, 0.07);
  frontPorchSconce.add(fpsArm);
  const fpsBulb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.14), porchLanternMat);
  fpsBulb.position.set(0, 0.02, 0.13);
  frontPorchSconce.add(fpsBulb);
  const fpsCap = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.1, 4), mats.woodDark);
  fpsCap.rotation.y = Math.PI / 4;
  fpsCap.position.set(0, 0.17, 0.13);
  frontPorchSconce.add(fpsCap);
  root.add(frontPorchSconce);

  const frontDoorPivot = createDoorLeaf(1.12, 2.06, mats.woodDark, mats.chrome, true, false);
  frontDoorPivot.position.set(-0.56, 0.14, bounds.maxZ);
  root.add(frontDoorPivot);

  // 4. SEPARATE ROOM 1: ENCLOSED BATHROOM (x: -7.2..-3.2, z: -0.6..4.2) WITH DOOR & ROOF
  // Partition wall between Bedroom & Bathroom (x: -7.2..-3.2, z: -0.6)
  const bathNorthWall = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.55, 0.18), wallMat);
  bathNorthWall.position.set(-5.2, 1.4, -0.6);
  bathNorthWall.castShadow = true;
  root.add(bathNorthWall);

  // Bathroom own West wall (needed on Lv3-5 when exterior westWall shifts outward)
  let bathWestWall: THREE.Mesh | null = null;
  if (bounds.minX < -7.21) {
    bathWestWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 4.8), wallMat);
    bathWestWall.position.set(-7.2, 1.4, 1.8);
    bathWestWall.castShadow = true;
    root.add(bathWestWall);
  }

  // Bathroom South wall (always enclosed at z = 4.2; cutaway when camera views inside bathroom)
  const bathSouthWall = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.55, 0.22), wallMat);
  bathSouthWall.position.set(-5.2, 1.4, 4.2);
  bathSouthWall.castShadow = true;
  bathroomCutaway.add(bathSouthWall);

  // Bathroom East Wall separating Bathroom from Living Hall (x: -3.2, doorway z: 1.25..2.35)
  const bathEastUpper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 1.88), wallMat);
  bathEastUpper.position.set(-3.2, 1.4, 0.34);
  bathEastUpper.castShadow = true;
  bathroomCutaway.add(bathEastUpper);

  const bathEastLower = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 1.88), wallMat);
  bathEastLower.position.set(-3.2, 1.4, 3.26);
  bathEastLower.castShadow = true;
  bathroomCutaway.add(bathEastLower);

  const bathDoorHeader = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.45, 1.2), mats.woodDark);
  bathDoorHeader.position.set(-3.2, 2.42, 1.8);
  bathroomCutaway.add(bathDoorHeader);

  [1.26, 2.34].forEach((jz) => {
    const jPost = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.2, 0.08), mats.woodDark);
    jPost.position.set(-3.2, 1.24, jz);
    root.add(jPost);
  });

  const bathroomDoorPivot = createDoorLeaf(1.04, 2.06, mats.woodLight, mats.chrome, true, true);
  bathroomDoorPivot.position.set(-3.2, 0.14, 1.28);
  root.add(bathroomDoorPivot);

  // Bathroom Privacy Roof (closed until she opens/enters bathroom!)
  const bathroomRoof = new THREE.Mesh(
    new THREE.BoxGeometry(4.15, 0.12, 4.9),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75 })
  );
  bathroomRoof.position.set(-5.2, 2.72, 1.8);
  root.add(bathroomRoof);

  // Detailed Bathroom Interior: Vanity, Sink, Faucet, Running Water, REAL REFLECTOR MIRROR, Toothbrushes, Toothpaste, Face Wash, Towels
  const vanityGroup = new THREE.Group();
  vanityGroup.position.set(-6.62, 0.14, 1.85);
  obstacles.push({ minX: -7.15, maxX: -6.18, minZ: 1.08, maxZ: 2.62 });

  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.76, 1.45), mats.ceramicWhite);
  cabinet.position.y = 0.38;
  cabinet.castShadow = true;
  vanityGroup.add(cabinet);

  const counterTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.82, 0.06, 1.52),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.2, metalness: 0.12 })
  );
  counterTop.position.y = 0.78;
  vanityGroup.add(counterTop);

  [-0.34, 0.34].forEach((dz) => {
    const pull = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 0.03), mats.chrome);
    pull.position.set(0.39, 0.45, dz);
    vanityGroup.add(pull);
  });

  // Ceramic Sink + Gooseneck Faucet
  const basinOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.21, 0.14, 18), mats.ceramicWhite);
  basinOuter.position.set(0.05, 0.84, 0);
  vanityGroup.add(basinOuter);
  const basinInner = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.17, 0.08, 16),
    new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.18 })
  );
  basinInner.position.set(0.05, 0.88, 0);
  vanityGroup.add(basinInner);

  const faucetPost = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.25, 10), mats.chrome);
  faucetPost.position.set(-0.2, 0.94, 0);
  vanityGroup.add(faucetPost);
  const faucetSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.19, 10), mats.chrome);
  faucetSpout.rotation.z = Math.PI / 2.4;
  faucetSpout.position.set(-0.12, 1.05, 0);
  vanityGroup.add(faucetSpout);

  // Hot & Cold Tap Knobs
  [
    { dz: -0.13, color: 0xef4444 },
    { dz: 0.13, color: 0x3b82f6 },
  ].forEach(({ dz, color }) => {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.04, 10), mats.chrome);
    knob.position.set(-0.18, 0.83, dz);
    vanityGroup.add(knob);
    const dot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.01, 8),
      new THREE.MeshStandardMaterial({ color, roughness: 0.3 })
    );
    dot.position.set(-0.18, 0.853, dz);
    vanityGroup.add(dot);
  });

  const bathroomFaucetWater = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.022, 0.22, 8),
    new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.4,
      transparent: true,
      opacity: 0.8,
    })
  );
  bathroomFaucetWater.position.set(-0.04, 0.92, 0);
  bathroomFaucetWater.visible = false;
  vanityGroup.add(bathroomFaucetWater);

  // Framed Mirror Backing + TRUE Planar Reflector (lowered & taller for cute compact character height!)
  const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.22, 1.28), mats.woodDark);
  mirrorFrame.position.set(-0.37, 1.46, 0);
  vanityGroup.add(mirrorFrame);

  const mirrorGeo = new THREE.PlaneGeometry(1.16, 1.1);
  const bathroomMirror = new Reflector(mirrorGeo, {
    clipBias: 0.003,
    textureWidth: isSoftwareGl ? 256 : 512,
    textureHeight: isSoftwareGl ? 256 : 512,
    color: 0xcbeafe,
    multisample: isSoftwareGl ? 0 : 2,
  });
  bathroomMirror.rotation.y = Math.PI / 2;
  bathroomMirror.position.set(-0.33, 1.46, 0);
  vanityGroup.add(bathroomMirror);

  const bathLampBarMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfde047,
    emissiveIntensity: 0,
  });
  const vanityLampBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.07, 0.92),
    bathLampBarMat
  );
  vanityLampBar.position.set(-0.3, 2.13, 0);
  vanityGroup.add(vanityLampBar);

  // Toothbrush Cup Holder with 2 Colorful Toothbrushes
  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.048, 0.14, 12),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.35 })
  );
  cup.position.set(0.08, 0.88, -0.48);
  vanityGroup.add(cup);

  [
    { color: 0xec4899, dz: -0.5, rz: 0.15 },
    { color: 0x3b82f6, dz: -0.46, rz: -0.18 },
  ].forEach(({ color, dz, rz }) => {
    const brush = new THREE.Group();
    const handle = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, 0.19, 0.015),
      new THREE.MeshStandardMaterial({ color, roughness: 0.3 })
    );
    handle.position.y = 0.09;
    brush.add(handle);
    const bristles = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.038, 0.02),
      mats.ceramicWhite
    );
    bristles.position.set(0.006, 0.17, 0);
    brush.add(bristles);
    brush.position.set(0.08, 0.88, dz);
    brush.rotation.x = rz;
    vanityGroup.add(brush);
  });

  // Toothpaste Tube + Face Wash Bottle + Soap Dish
  const pasteBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.035, 0.16, 10),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 })
  );
  pasteBody.rotation.z = Math.PI / 2;
  pasteBody.rotation.y = 0.45;
  pasteBody.position.set(0.14, 0.838, 0.44);
  vanityGroup.add(pasteBody);
  const pasteCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.017, 0.017, 0.032, 8),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 })
  );
  pasteCap.rotation.z = Math.PI / 2;
  pasteCap.rotation.y = 0.45;
  pasteCap.position.set(0.22, 0.838, 0.41);
  vanityGroup.add(pasteCap);

  const faceWash = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 0.19, 12),
    new THREE.MeshStandardMaterial({ color: 0x14b8a6, roughness: 0.3 })
  );
  faceWash.position.set(-0.05, 0.91, 0.52);
  vanityGroup.add(faceWash);
  const pumpHead = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.042, 0.028), mats.ceramicWhite);
  pumpHead.position.set(-0.05, 1.02, 0.52);
  vanityGroup.add(pumpHead);

  const soapDish = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.018, 0.085), mats.ceramicWhite);
  soapDish.position.set(0.18, 0.82, 0.27);
  vanityGroup.add(soapDish);
  const soapBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.028, 0.052),
    new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.4 })
  );
  soapBar.position.set(0.18, 0.84, 0.27);
  vanityGroup.add(soapBar);
  root.add(vanityGroup);

  // Wall Towel Rack + Hanging Pink & Blue Plush Towels
  const towelRack = new THREE.Group();
  towelRack.position.set(-5.2, 1.48, -0.44);
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.2, 10), mats.chrome);
  rail.rotation.z = Math.PI / 2;
  towelRack.add(rail);
  [
    { x: -0.3, color: 0xf43f5e },
    { x: 0.3, color: 0x38bdf8 },
  ].forEach(({ x, color }) => {
    const tMat = new THREE.MeshStandardMaterial({ color, roughness: 0.92 });
    const towel = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.7, 0.075), tMat);
    towel.position.set(x, -0.34, 0.04);
    towel.castShadow = true;
    towelRack.add(towel);
    const foldTop = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.44, 10), tMat);
    foldTop.rotation.z = Math.PI / 2;
    foldTop.position.set(x, 0.01, 0.02);
    towelRack.add(foldTop);
  });
  root.add(towelRack);

  // Bathroom Toilet + Toilet Paper + Shower (well spaced apart)
  const toilet = new THREE.Group();
  toilet.position.set(-6.48, 0.14, 0.25);
  obstacles.push({ minX: -7.15, maxX: -6.12, minZ: -0.15, maxZ: 0.65 });
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.18, 0.42, 14), mats.ceramicWhite);
  bowl.position.y = 0.21;
  toilet.add(bowl);
  const seatLid = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 14), mats.ceramicWhite);
  seatLid.position.y = 0.43;
  toilet.add(seatLid);
  const tank = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.5, 0.46), mats.ceramicWhite);
  tank.position.set(-0.18, 0.58, 0);
  toilet.add(tank);
  root.add(toilet);

  const tpRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.11, 12), mats.ceramicWhite);
  tpRoll.rotation.x = Math.PI / 2;
  tpRoll.position.set(-6.94, 0.72, 0.72);
  root.add(tpRoll);

  // Flush handle & cozy Bathroom Vanity Mat
  const flushLever = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.03), mats.chrome);
  flushLever.position.set(-6.52, 0.88, 0.45);
  root.add(flushLever);

  const bathMat = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.025, 1.35),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.94 })
  );
  bathMat.position.set(-5.78, 0.155, 1.85);
  root.add(bathMat);

  // Bathroom Wall Shelf + Shampoo, Conditioner & Lotion Bottles
  const bathShelf = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.95), mats.woodLight);
  bathShelf.position.set(-6.94, 1.45, 0.25);
  root.add(bathShelf);
  [
    { dz: -0.02, h: 0.22, color: 0xa855f7 },
    { dz: 0.25, h: 0.18, color: 0xf59e0b },
    { dz: 0.52, h: 0.2, color: 0xec4899 },
  ].forEach(({ dz, h, color }) => {
    const btl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.042, h, 10),
      new THREE.MeshStandardMaterial({ color, roughness: 0.3 })
    );
    btl.position.set(-6.93, 1.47 + h / 2, dz);
    root.add(btl);
  });

  // Shower Glass Screen + Mixer Valve + Drain
  const showerScreen = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.85, 1.12), mats.glass);
  showerScreen.position.set(-5.75, 1.08, 3.55);
  root.add(showerScreen);
  obstacles.push({ minX: -5.82, maxX: -5.68, minZ: 2.98, maxZ: 4.14 });

  const showerValve = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 10), mats.chrome);
  showerValve.rotation.x = Math.PI / 2;
  showerValve.position.set(-4.85, 1.25, 4.05);
  root.add(showerValve);

  const showerDrain = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.012, 12), mats.chrome);
  showerDrain.position.set(-4.9, 0.15, 3.65);
  root.add(showerDrain);

  const showerHead = new THREE.Group();
  showerHead.position.set(-4.85, 2.22, 3.92);
  const sPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.35, 8), mats.chrome);
  sPipe.rotation.x = Math.PI / 2.3;
  showerHead.add(sPipe);
  const sPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.04, 14), mats.chrome);
  sPlate.position.set(0, -0.06, -0.18);
  sPlate.rotation.x = 0.35;
  showerHead.add(sPlate);
  root.add(showerHead);

  // 5. SEPARATE ROOM 2: ENCLOSED BEDROOM (x: -7.2..-3.2, z: -5.4..-0.6) WITH DOOR & ROOF
  let bedWestWall: THREE.Mesh | null = null;
  let bedNorthWall: THREE.Mesh | null = null;
  if (bounds.minX < -7.21) {
    bedWestWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 4.8), wallMat);
    bedWestWall.position.set(-7.2, 1.4, -3.0);
    bedWestWall.castShadow = true;
    root.add(bedWestWall);
  }
  if (bounds.minZ < -5.41) {
    bedNorthWall = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.55, 0.18), wallMat);
    bedNorthWall.position.set(-5.2, 1.4, -5.4);
    bedNorthWall.castShadow = true;
    root.add(bedNorthWall);
  }

  const bedEastUpper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 1.88), wallMat);
  bedEastUpper.position.set(-3.2, 1.4, -4.46);
  bedEastUpper.castShadow = true;
  bedroomCutaway.add(bedEastUpper);

  const bedEastLower = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 1.88), wallMat);
  bedEastLower.position.set(-3.2, 1.4, -1.54);
  bedEastLower.castShadow = true;
  bedroomCutaway.add(bedEastLower);

  const bedDoorHeader = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.45, 1.15), mats.woodDark);
  bedDoorHeader.position.set(-3.2, 2.42, -3.0);
  bedroomCutaway.add(bedDoorHeader);

  [-3.54, -2.46].forEach((jz) => {
    const jPost = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.2, 0.08), mats.woodDark);
    jPost.position.set(-3.2, 1.24, jz);
    root.add(jPost);
  });

  const bedroomDoorPivot = createDoorLeaf(1.04, 2.06, mats.woodDark, mats.chrome, false, true);
  bedroomDoorPivot.position.set(-3.2, 0.14, -3.52);
  root.add(bedroomDoorPivot);

  const bedroomRoof = new THREE.Mesh(
    new THREE.BoxGeometry(4.15, 0.12, 4.9),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.78 })
  );
  bedroomRoof.position.set(-5.2, 2.72, -3.0);
  root.add(bedroomRoof);

  // Detailed Bedroom Furniture (Spacious: Bed at North z=-4.18, 1.8m walkway, Daraz against South wall z=-0.98)
  const bedGroup = new THREE.Group();
  bedGroup.position.set(-5.45, 0.14, -4.18);
  const isCanopyBed = has('bed_royal_canopy');
  const isKingBed = isCanopyBed || has('bed_upgrade') || level >= 4;
  const bedW = isKingBed ? 2.02 : 1.54;
  obstacles.push({
    minX: -5.45 - bedW / 2,
    maxX: -5.45 + bedW / 2,
    minZ: -5.28,
    maxZ: -3.08,
  });
  obstacles.push({
    minX: -5.45 + bedW / 2 + 0.08,
    maxX: -5.45 + bedW / 2 + 0.56,
    minZ: -5.25,
    maxZ: -4.75,
  });
  const royalGoldMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.22,
    metalness: 0.85,
  });
  const royalBurgundyMat = new THREE.MeshStandardMaterial({
    color: 0x881337,
    roughness: 0.65,
    metalness: 0.12,
  });
  const bedFrame = new THREE.Mesh(
    new THREE.BoxGeometry(bedW, 0.32, 2.2),
    isCanopyBed ? royalGoldMat : isKingBed ? mats.woodDark : mats.woodLight
  );
  bedFrame.position.y = 0.16;
  bedFrame.castShadow = true;
  bedGroup.add(bedFrame);

  const mattress = new THREE.Mesh(new THREE.BoxGeometry(bedW - 0.14, 0.22, 2.04), mats.ceramicWhite);
  mattress.position.y = 0.42;
  bedGroup.add(mattress);

  const blanket = new THREE.Mesh(
    new THREE.BoxGeometry(bedW - 0.1, 0.24, 1.35),
    isCanopyBed ? royalBurgundyMat : isKingBed ? mats.fabricTeal : mats.fabricCoral
  );
  blanket.position.set(0, 0.43, 0.32);
  bedGroup.add(blanket);

  const headboard = new THREE.Mesh(
    new THREE.BoxGeometry(bedW, isCanopyBed ? 1.25 : isKingBed ? 1.05 : 0.72, 0.14),
    isCanopyBed ? royalBurgundyMat : mats.woodDark
  );
  headboard.position.set(0, isCanopyBed ? 0.65 : isKingBed ? 0.55 : 0.4, -1.04);
  headboard.castShadow = true;
  bedGroup.add(headboard);

  if (isCanopyBed) {
    // 4-poster gold Maharani canopy frame & soft sheer cream valances
    [-bedW / 2 + 0.05, bedW / 2 - 0.05].forEach((px) => {
      [-1.04, 1.04].forEach((pz) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 2.38, 10), royalGoldMat);
        post.position.set(px, 1.19, pz);
        bedGroup.add(post);
        const finial = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), royalGoldMat);
        finial.position.set(px, 2.42, pz);
        bedGroup.add(finial);
      });
    });
    const canopyRailX = new THREE.CylinderGeometry(0.026, 0.026, bedW - 0.06, 8);
    canopyRailX.rotateZ(Math.PI / 2);
    [-1.04, 1.04].forEach((pz) => {
      const r = new THREE.Mesh(canopyRailX, royalGoldMat);
      r.position.set(0, 2.36, pz);
      bedGroup.add(r);
    });
    const canopyRailZ = new THREE.CylinderGeometry(0.026, 0.026, 2.1, 8);
    canopyRailZ.rotateX(Math.PI / 2);
    [-bedW / 2 + 0.05, bedW / 2 - 0.05].forEach((px) => {
      const r = new THREE.Mesh(canopyRailZ, royalGoldMat);
      r.position.set(px, 2.36, 0);
      bedGroup.add(r);
    });
    const sheerMat = new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      roughness: 0.7,
      transparent: true,
      opacity: 0.58,
      side: THREE.DoubleSide,
    });
    const canopyTop = new THREE.Mesh(new THREE.PlaneGeometry(bedW - 0.1, 2.08), sheerMat);
    canopyTop.rotation.x = Math.PI / 2;
    canopyTop.position.set(0, 2.36, 0);
    bedGroup.add(canopyTop);
    const frontValance = new THREE.Mesh(new THREE.BoxGeometry(bedW - 0.1, 0.24, 0.03), sheerMat);
    frontValance.position.set(0, 2.24, 1.04);
    bedGroup.add(frontValance);
  }

  [-bedW * 0.25, bedW * 0.25].forEach((px) => {
    const pillow = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.13, 0.36),
      isCanopyBed ? new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.55 }) : mats.ceramicWhite
    );
    pillow.position.set(px, 0.56, -0.75);
    bedGroup.add(pillow);
  });

  const nightstand = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.48), mats.woodDark);
  nightstand.position.set(bedW / 2 + 0.32, 0.24, -0.82);
  bedGroup.add(nightstand);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.16, 10), mats.chrome);
  lampBase.position.set(bedW / 2 + 0.32, 0.56, -0.82);
  bedGroup.add(lampBase);
  const bedLampShadeMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfbbf24,
    emissiveIntensity: 0,
  });
  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.16, 0.2, 12),
    bedLampShadeMat
  );
  lampShade.position.set(bedW / 2 + 0.32, 0.72, -0.82);
  bedGroup.add(lampShade);

  // Alarm Clock & Bedtime Book on Nightstand
  const alarmClock = new THREE.Mesh(
    new THREE.BoxGeometry(0.13, 0.1, 0.07),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.3 })
  );
  alarmClock.position.set(bedW / 2 + 0.32, 0.53, -0.64);
  bedGroup.add(alarmClock);

  const bedsideRunner = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.02, 1.35),
    mats.fabricCoral
  );
  bedsideRunner.position.set(bedW / 2 + 0.42, 0.015, 0.18);
  bedGroup.add(bedsideRunner);

  // Framed Bedroom Wall Couple Photo mounted cleanly on the solid Bedroom West Wall (facing +X into bedroom)
  const bedWestWallFaceX = (bounds.minX < -7.21 ? -7.2 : bounds.minX) + 0.135;
  const bedWallPhotoGroup = new THREE.Group();
  bedWallPhotoGroup.position.set(bedWestWallFaceX, 1.76, -3.55);
  bedWallPhotoGroup.rotation.y = Math.PI / 2;
  const artFrameBed = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.76, 0.055), mats.woodDark);
  artFrameBed.castShadow = true;
  bedWallPhotoGroup.add(artFrameBed);
  const artTrimBed = new THREE.Mesh(
    new THREE.BoxGeometry(0.94, 0.66, 0.062),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.72 })
  );
  artTrimBed.position.z = 0.004;
  bedWallPhotoGroup.add(artTrimBed);
  const artCanvasBed = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.58), couplePortraitMat);
  artCanvasBed.position.z = 0.036;
  bedWallPhotoGroup.add(artCanvasBed);
  root.add(bedWallPhotoGroup);

  // Subtle decorative headboard wall photo above bed on solid North Wall (clear of shifted window)
  const bedNorthPhotoGroup = new THREE.Group();
  bedNorthPhotoGroup.position.set(-4.72, 1.72, -5.4 + 0.135);
  const bedNFrame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.56, 0.045), mats.woodDark);
  bedNorthPhotoGroup.add(bedNFrame);
  const bedNTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.48, 0.052),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.72 })
  );
  bedNorthPhotoGroup.add(bedNTrim);
  const bedNCanvas = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.42), couplePortraitMat);
  bedNCanvas.position.z = 0.028;
  bedNorthPhotoGroup.add(bedNCanvas);
  root.add(bedNorthPhotoGroup);

  // Cute Slippers & Nightstand Storybook
  [-0.09, 0.09].forEach((sx) => {
    const slipper = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.04, 0.22),
      new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.85 })
    );
    slipper.position.set(bedW / 2 + 0.36 + sx, 0.045, 0.42);
    bedGroup.add(slipper);
  });
  const bookBed = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.035, 0.15),
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.6 })
  );
  bookBed.position.set(bedW / 2 + 0.32, 0.5, -0.84);
  bedGroup.add(bookBed);
  root.add(bedGroup);

  // Interactive Bedroom Daraz (Wardrobe) against South Wall (-5.4, -0.98) with Hinged Double Doors & Hanging 3D Dresses
  const hasLuxuryDaraz = has('wardrobe') || level >= 3;
  const darazMat = hasLuxuryDaraz ? mats.woodDark : mats.woodLight;
  const darazInnerMat = new THREE.MeshStandardMaterial({ color: 0xe7dcc8, roughness: 0.78 });
  const darazAccentMat = new THREE.MeshStandardMaterial({
    color: hasLuxuryDaraz ? 0xfbbf24 : 0x94a3b8,
    roughness: 0.28,
    metalness: 0.72,
  });
  const darazGroup = new THREE.Group();
  darazGroup.position.set(-5.4, 0.14, -0.98);
  obstacles.push({ minX: -6.12, maxX: -4.68, minZ: -1.32, maxZ: -0.64 });

  const darazBack = new THREE.Mesh(new THREE.BoxGeometry(1.28, 1.92, 0.06), darazMat);
  darazBack.position.set(0, 0.96, 0.25);
  darazBack.castShadow = true;
  darazGroup.add(darazBack);

  [-0.61, 0.61].forEach((sx) => {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.92, 0.56), darazMat);
    side.position.set(sx, 0.96, 0);
    side.castShadow = true;
    darazGroup.add(side);
  });

  const darazTop = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.08, 0.6), darazMat);
  darazTop.position.set(0, 1.94, 0);
  darazTop.castShadow = true;
  darazGroup.add(darazTop);

  const darazBase = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.34, 0.54), darazMat);
  darazBase.position.set(0, 0.17, 0);
  darazGroup.add(darazBase);

  const darazDrawerTrim = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.22, 0.03), darazInnerMat);
  darazDrawerTrim.position.set(0, 0.18, -0.275);
  darazGroup.add(darazDrawerTrim);
  [-0.22, 0.22].forEach((hx) => {
    const dKnob = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), darazAccentMat);
    dKnob.position.set(hx, 0.18, -0.295);
    darazGroup.add(dKnob);
  });

  const darazShelf = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.04, 0.48), darazInnerMat);
  darazShelf.position.set(0, 1.62, 0.02);
  darazGroup.add(darazShelf);

  const hangerRod = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.14, 10), mats.chrome);
  hangerRod.rotation.z = Math.PI / 2;
  hangerRod.position.set(0, 1.48, 0);
  darazGroup.add(hangerRod);

  // Build all Daraz dress hangers upfront and toggle visibility/spacing dynamically on purchase
  const darazHangers: { dressShopId?: ShopItemId; group: THREE.Group }[] = [];
  DRESS_CATALOG.forEach((dress) => {
    const hanger = new THREE.Group();
    hanger.position.set(0, 1.48, 0);

    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.005, 6, 10), mats.chrome);
    hook.position.y = -0.01;
    hanger.add(hook);

    const dressMat = new THREE.MeshStandardMaterial({
      color: dress.swatchHex,
      roughness: dress.isPremium ? 0.28 : 0.52,
      metalness: dress.isPremium
        ? 0.52
        : dress.id === 'dress_emerald' || dress.id === 'luxury'
          ? 0.22
          : 0.05,
    });
    const shoulders = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.06), dressMat);
    shoulders.position.y = -0.14;
    hanger.add(shoulders);
    const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.44, 10), dressMat);
    skirt.position.y = -0.42;
    hanger.add(skirt);

    darazGroup.add(hanger);
    darazHangers.push({ dressShopId: dress.shopItemId, group: hanger });
  });

  const syncDarazHangers = (curHas: (id: ShopItemId) => boolean) => {
    const active = darazHangers.filter((d) => !d.dressShopId || curHas(d.dressShopId));
    darazHangers.forEach((d) => {
      const idx = active.indexOf(d);
      if (idx === -1) {
        d.group.visible = false;
      } else {
        d.group.visible = true;
        const spread = active.length > 1 ? 0.92 / (active.length - 1) : 0;
        d.group.position.x = active.length === 1 ? 0 : -0.46 + idx * spread;
      }
    });
  };
  syncDarazHangers(has);

  root.add(darazGroup);

  const buildWardrobeDoor = (isLeft: boolean): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(isLeft ? -6.01 : -4.79, 0.14, -1.26);
    const dir = isLeft ? 1 : -1;
    const doorW = 0.6;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(doorW, 1.54, 0.045), darazMat);
    panel.position.set(dir * (doorW / 2), 1.13, 0);
    panel.castShadow = true;
    pivot.add(panel);

    const insetMat = hasLuxuryDaraz
      ? new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.12, metalness: 0.78 })
      : darazInnerMat;
    const inset = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.24, 0.015), insetMat);
    inset.position.set(dir * (doorW / 2), 1.13, -0.024);
    pivot.add(inset);

    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.2, 0.03), darazAccentMat);
    handle.position.set(dir * (doorW - 0.08), 1.08, -0.038);
    pivot.add(handle);

    root.add(pivot);
    return pivot;
  };

  const wardrobeLeftPivot = buildWardrobeDoor(true);
  const wardrobeRightPivot = buildWardrobeDoor(false);

  // 6. SEPARATE ROOM 3: ENCLOSED KITCHEN (x: 2.8..6.8, z: -5.4..-0.6) WITH DOOR & ROOF
  let kitchenEastWall: THREE.Mesh | null = null;
  let kitchenNorthWall: THREE.Mesh | null = null;
  if (bounds.maxX > 6.81) {
    kitchenEastWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 4.82), wallMat);
    kitchenEastWall.position.set(6.8, 1.4, -3.0);
    kitchenEastWall.castShadow = true;
    root.add(kitchenEastWall);
  }
  if (bounds.minZ < -5.41) {
    kitchenNorthWall = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.55, 0.18), wallMat);
    kitchenNorthWall.position.set(4.8, 1.4, -5.4);
    kitchenNorthWall.castShadow = true;
    root.add(kitchenNorthWall);
  }

  const kitchenWestWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 4.82), wallMat);
  kitchenWestWall.position.set(2.8, 1.4, -3.0);
  kitchenWestWall.castShadow = true;
  kitchenCutaway.add(kitchenWestWall);

  // Kitchen South Wall with Doorway at x: 3.65..4.75
  const kitchenSouthLeft = new THREE.Mesh(new THREE.BoxGeometry(0.88, 2.55, 0.18), wallMat);
  kitchenSouthLeft.position.set(3.24, 1.4, -0.6);
  kitchenSouthLeft.castShadow = true;
  kitchenCutaway.add(kitchenSouthLeft);

  const kitchenSouthRight = new THREE.Mesh(new THREE.BoxGeometry(2.08, 2.55, 0.18), wallMat);
  kitchenSouthRight.position.set(5.78, 1.4, -0.6);
  kitchenSouthRight.castShadow = true;
  kitchenCutaway.add(kitchenSouthRight);

  const kitchenDoorHeader = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.45, 0.2), mats.woodDark);
  kitchenDoorHeader.position.set(4.2, 2.42, -0.6);
  kitchenCutaway.add(kitchenDoorHeader);

  [3.66, 4.74].forEach((jx) => {
    const jPost = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.2, 0.22), mats.woodDark);
    jPost.position.set(jx, 1.24, -0.6);
    root.add(jPost);
  });

  const kitchenDoorPivot = createDoorLeaf(1.04, 2.06, mats.woodLight, mats.chrome, true, false);
  kitchenDoorPivot.position.set(3.68, 0.14, -0.6);
  root.add(kitchenDoorPivot);

  const kitchenRoof = new THREE.Mesh(
    new THREE.BoxGeometry(4.15, 0.12, 4.95),
    new THREE.MeshStandardMaterial({ color: 0xfde6c4, roughness: 0.78 })
  );
  kitchenRoof.position.set(4.8, 2.72, -3.0);
  root.add(kitchenRoof);

  // Detailed Kitchen Interior (Counter, Sink, Stove, Fridge & Island all cleanly spaced apart)
  const kitchenCounterMat =
    has('kitchen_appliances') || level >= 4
      ? new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25, metalness: 0.15 })
      : mats.woodLight;

  const kShiftX = 1.08;
  const kShiftZ = -1.23;

  const stoveCounter = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.86, 0.88), kitchenCounterMat);
  stoveCounter.position.set(4.28, 0.57, -4.78);
  stoveCounter.castShadow = true;
  root.add(stoveCounter);
  // Solid collision covering the entire kitchen counter, stove, sink, and dish drying rack (separated from Fridge at 5.83!)
  obstacles.push({ minX: 2.88, maxX: 5.66, minZ: -5.32, maxZ: -4.28 });

  const backsplash = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.9, 0.05), mats.tileFloor);
  backsplash.position.set(4.28, 1.45, -5.21);
  root.add(backsplash);

  const stoveTop = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.64), mats.chrome);
  stoveTop.position.set(4.05 + kShiftX, 1.03, -3.55 + kShiftZ);
  root.add(stoveTop);

  const stoveFlames: THREE.Mesh[] = [];
  [-0.22, 0.22].forEach((bx) => {
    const burner = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.016, 6, 14),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
    );
    burner.rotation.x = Math.PI / 2;
    burner.position.set(4.05 + kShiftX + bx, 1.07, -3.55 + kShiftZ);
    root.add(burner);

    const flame = new THREE.Mesh(
      new THREE.TorusGeometry(0.088, 0.011, 6, 16),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.7 })
    );
    flame.rotation.x = Math.PI / 2;
    flame.position.set(4.05 + kShiftX + bx, 1.074, -3.55 + kShiftZ);
    root.add(flame);
    stoveFlames.push(flame);

    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.025, 8), mats.chrome);
    dial.rotation.x = Math.PI / 2;
    dial.position.set(4.05 + kShiftX + bx, 0.94, -3.1 + kShiftZ);
    root.add(dial);
  });

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.18, 14), mats.chrome);
  pot.position.set(4.27 + kShiftX, 1.16, -3.55 + kShiftZ);
  root.add(pot);
  const potSoupMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.025, 14),
    new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0xb45309, emissiveIntensity: 0.25, roughness: 0.25 })
  );
  potSoupMesh.position.set(4.27 + kShiftX, 1.22, -3.55 + kShiftZ);
  potSoupMesh.visible = false;
  root.add(potSoupMesh);
  const potLid = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.18, 0.05, 14), mats.chrome);
  potLid.position.set(4.27 + kShiftX, 1.27, -3.55 + kShiftZ);
  root.add(potLid);

  const fryPan = new THREE.Mesh(
    new THREE.CylinderGeometry(0.185, 0.155, 0.065, 16),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35 })
  );
  fryPan.position.set(3.82 + kShiftX, 1.1, -3.55 + kShiftZ);
  root.add(fryPan);
  const panHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.018, 0.22, 8),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
  );
  panHandle.rotation.x = Math.PI / 2 - 0.15;
  panHandle.position.set(3.74 + kShiftX, 1.13, -3.32 + kShiftZ);
  root.add(panHandle);

  // Progressive 3D Food Stages inside Frying Pan (oil + eggs/veggies -> rice/toast/curry -> golden cooked garnish!)
  const panFoodStages: THREE.Group[] = [];
  const panStage0 = new THREE.Group();
  panStage0.position.set(3.82 + kShiftX, 1.125, -3.55 + kShiftZ);
  const oilDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.145, 0.008, 14),
    new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.15, transparent: true, opacity: 0.85 })
  );
  panStage0.add(oilDisc);
  [
    { x: -0.05, z: -0.03, r: 0.03, c: 0xef4444 },
    { x: 0.05, z: 0.02, r: 0.028, c: 0x22c55e },
    { x: -0.01, z: 0.05, r: 0.028, c: 0xf97316 },
    { x: 0.04, z: -0.05, r: 0.032, c: 0xfef3c7 },
  ].forEach(({ x, z, r, c }) => {
    const bit = new THREE.Mesh(
      new THREE.SphereGeometry(r, 8, 8),
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.4 })
    );
    bit.scale.y = 0.65;
    bit.position.set(x, 0.014, z);
    panStage0.add(bit);
  });
  panStage0.visible = false;
  root.add(panStage0);
  panFoodStages.push(panStage0);

  const panStage1 = new THREE.Group();
  panStage1.position.set(3.82 + kShiftX, 1.14, -3.55 + kShiftZ);
  const eggWhite1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.072, 0.015, 12),
    mats.ceramicWhite
  );
  eggWhite1.position.set(-0.045, 0, -0.02);
  panStage1.add(eggWhite1);
  const eggYolk1 = new THREE.Mesh(
    new THREE.SphereGeometry(0.028, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25 })
  );
  eggYolk1.scale.y = 0.7;
  eggYolk1.position.set(-0.045, 0.014, -0.02);
  panStage1.add(eggYolk1);
  const toastCube = new THREE.Mesh(
    new THREE.BoxGeometry(0.095, 0.022, 0.095),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.72 })
  );
  toastCube.position.set(0.055, 0.008, 0.035);
  toastCube.rotation.y = 0.35;
  panStage1.add(toastCube);
  panStage1.visible = false;
  root.add(panStage1);
  panFoodStages.push(panStage1);

  const panStage2 = new THREE.Group();
  panStage2.position.set(3.82 + kShiftX, 1.148, -3.55 + kShiftZ);
  const goldenMeal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.135, 0.022, 14),
    new THREE.MeshStandardMaterial({ color: 0xea580c, emissive: 0xc2410c, emissiveIntensity: 0.22, roughness: 0.3 })
  );
  panStage2.add(goldenMeal);
  [-0.04, 0.03, 0.0].forEach((gx, gi) => {
    const herb = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 6, 6),
      new THREE.MeshStandardMaterial({ color: gi === 1 ? 0xef4444 : 0x16a34a, roughness: 0.5 })
    );
    herb.position.set(gx, 0.016, gi === 2 ? 0.04 : -0.03);
    panStage2.add(herb);
  });
  panStage2.visible = false;
  root.add(panStage2);
  panFoodStages.push(panStage2);

  const stoveSizzleSparks = new THREE.Group();
  stoveSizzleSparks.position.set(3.82 + kShiftX, 1.18, -3.55 + kShiftZ);
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
  [
    [-0.08, 0.05, 0.02],
    [0.07, 0.08, -0.04],
    [0.01, 0.11, 0.05],
    [-0.04, 0.09, -0.05],
  ].forEach(([sx, sy, sz]) => {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), sparkMat);
    sp.position.set(sx, sy, sz);
    stoveSizzleSparks.add(sp);
  });
  stoveSizzleSparks.visible = false;
  root.add(stoveSizzleSparks);

  // Wooden Cutting Board + Tomato & Carrot Slices + Overhead Kitchen Cabinets
  const cutBoard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.025, 0.28), mats.woodLight);
  cutBoard.position.set(2.38 + kShiftX, 1.02, -3.32 + kShiftZ);
  root.add(cutBoard);
  [
    { dx: 2.3 + kShiftX, color: 0xef4444 },
    { dx: 2.42 + kShiftX, color: 0xf97316 },
    { dx: 2.48 + kShiftX, color: 0x22c55e },
  ].forEach(({ dx, color }) => {
    const veg = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 8, 8),
      new THREE.MeshStandardMaterial({ color, roughness: 0.5 })
    );
    veg.position.set(dx, 1.05, -3.32 + kShiftZ);
    root.add(veg);
  });

  const upperCab = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.58, 0.38), mats.woodLight);
  upperCab.position.set(2.9 + kShiftX, 2.18, -3.84 + kShiftZ);
  upperCab.castShadow = true;
  root.add(upperCab);

  const kitchenRunner = new THREE.Mesh(
    new THREE.BoxGeometry(1.95, 0.02, 0.78),
    mats.fabricTeal
  );
  kitchenRunner.position.set(4.5, 0.155, -3.65);
  root.add(kitchenRunner);

  const spiceShelf = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.05, 0.24), mats.woodDark);
  spiceShelf.position.set(4.05 + kShiftX, 1.82, -3.9 + kShiftZ);
  root.add(spiceShelf);
  [0xf97316, 0xeab308, 0xef4444, 0x22c55e].forEach((sc, idx) => {
    const jar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.13, 10),
      new THREE.MeshStandardMaterial({ color: sc, roughness: 0.35 })
    );
    jar.position.set(3.68 + kShiftX + idx * 0.22, 1.91, -3.9 + kShiftZ);
    root.add(jar);
  });

  // Recessed Kitchen Sink Basin + Soapy Water + Dirty Stacked Plates + Clean Drying Rack!
  const kSink = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.07, 0.58), mats.chrome);
  kSink.position.set(2.65 + kShiftX, 1.01, -3.55 + kShiftZ);
  root.add(kSink);
  const kSinkWell = new THREE.Mesh(
    new THREE.BoxGeometry(0.64, 0.03, 0.46),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.6 })
  );
  kSinkWell.position.set(2.65 + kShiftX, 1.04, -3.55 + kShiftZ);
  root.add(kSinkWell);
  const kSinkWaterMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.015, 0.42),
    new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.78,
      roughness: 0.15,
    })
  );
  kSinkWaterMesh.position.set(2.65 + kShiftX, 1.055, -3.55 + kShiftZ);
  kSinkWaterMesh.visible = false;
  root.add(kSinkWaterMesh);

  const kFaucet = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.24, 8), mats.chrome);
  kFaucet.position.set(2.65 + kShiftX, 1.14, -3.8 + kShiftZ);
  root.add(kFaucet);
  const kFaucetSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.14, 8), mats.chrome);
  kFaucetSpout.rotation.x = Math.PI / 2;
  kFaucetSpout.position.set(2.65 + kShiftX, 1.24, -3.72 + kShiftZ);
  root.add(kFaucetSpout);

  const kitchenFaucetWater = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.024, 0.2, 8),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.78 })
  );
  kitchenFaucetWater.position.set(2.65 + kShiftX, 1.13, -3.65 + kShiftZ);
  kitchenFaucetWater.visible = false;
  root.add(kitchenFaucetWater);

  const dirtySinkPlates: THREE.Group[] = [];
  for (let dp = 0; dp < 6; dp++) {
    const pGrp = new THREE.Group();
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.095, 0.018, 14),
      mats.ceramicWhite
    );
    pGrp.add(plate);
    const stain = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.008, 10),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.75 })
    );
    stain.position.y = 0.01;
    pGrp.add(stain);
    pGrp.position.set(2.74 + kShiftX - (dp % 2) * 0.14, 1.06 + dp * 0.02, -3.52 + kShiftZ + (dp % 2) * 0.04);
    pGrp.rotation.z = (dp % 2 === 0 ? 1 : -1) * 0.14;
    root.add(pGrp);
    dirtySinkPlates.push(pGrp);
  }

  // Dish Drying Rack beside Sink (clean plates slot upright one by one as scrubbed!)
  const dishRackBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.025, 0.38), mats.chrome);
  dishRackBase.position.set(2.12 + kShiftX, 1.02, -3.55 + kShiftZ);
  root.add(dishRackBase);
  const dishRackPlates: THREE.Mesh[] = [];
  for (let cp = 0; cp < 6; cp++) {
    const cleanP = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.1, 0.018, 14),
      mats.ceramicWhite
    );
    cleanP.rotation.z = Math.PI / 2 - 0.18;
    cleanP.position.set(1.96 + kShiftX + cp * 0.062, 1.14, -3.55 + kShiftZ);
    cleanP.visible = false;
    root.add(cleanP);
    dishRackPlates.push(cleanP);
  }

  const sinkFoamGroup = new THREE.Group();
  sinkFoamGroup.position.set(2.65 + kShiftX, 1.07, -3.55 + kShiftZ);
  const kFoamMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
  [
    [-0.14, 0.01, 0.05, 0.045],
    [0.12, 0.015, -0.04, 0.05],
    [0.0, 0.02, 0.02, 0.055],
    [-0.06, 0.012, -0.08, 0.04],
    [0.08, 0.01, 0.09, 0.038],
    [-0.18, 0.01, -0.05, 0.035],
    [0.18, 0.012, 0.04, 0.036],
  ].forEach(([bx, by, bz, br]) => {
    const bubble = new THREE.Mesh(new THREE.SphereGeometry(br, 8, 8), kFoamMat);
    bubble.position.set(bx, by, bz);
    sinkFoamGroup.add(bubble);
  });
  sinkFoamGroup.visible = false;
  root.add(sinkFoamGroup);

  const stoveSteamGroup = new THREE.Group();
  stoveSteamGroup.position.set(3.96 + kShiftX, 1.2, -3.55 + kShiftZ);
  const steamMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.52,
  });
  [
    [-0.14, 0.08, 0.02, 0.075],
    [-0.1, 0.22, -0.02, 0.095],
    [-0.16, 0.38, 0.03, 0.08],
    [0.24, 0.16, 0.0, 0.085],
    [0.2, 0.34, 0.02, 0.1],
    [0.26, 0.48, -0.02, 0.07],
  ].forEach(([sx, sy, sz, sr]) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(sr, 8, 8), steamMat);
    puff.position.set(sx, sy, sz);
    stoveSteamGroup.add(puff);
  });
  stoveSteamGroup.visible = false;
  root.add(stoveSteamGroup);

  // Stacked Counter Plates + Progressive 3-Tier Open Tiffin Packing Station!
  for (let p = 0; p < 3; p++) {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.022, 14), mats.ceramicWhite);
    plate.position.set(3.2 + kShiftX, 1.03 + p * 0.028, -3.48 + kShiftZ);
    root.add(plate);
  }
  const tiffinLayers: THREE.Group[] = [];
  const tiffinBaseGrp = new THREE.Group();
  tiffinBaseGrp.position.set(3.4 + kShiftX, 1.03, -3.32 + kShiftZ);
  const tBot = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.07, 14), mats.chrome);
  tBot.position.y = 0.035;
  tiffinBaseGrp.add(tBot);
  const tRice = new THREE.Mesh(
    new THREE.SphereGeometry(0.076, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 })
  );
  tRice.scale.y = 0.45;
  tRice.position.y = 0.072;
  tiffinBaseGrp.add(tRice);
  tiffinBaseGrp.visible = false;
  root.add(tiffinBaseGrp);
  tiffinLayers.push(tiffinBaseGrp);

  const tiffinMidGrp = new THREE.Group();
  tiffinMidGrp.position.set(3.4 + kShiftX, 1.11, -3.32 + kShiftZ);
  const tMid = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.07, 14), mats.chrome);
  tMid.position.y = 0.035;
  tiffinMidGrp.add(tMid);
  const tDal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.015, 12),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3 })
  );
  tDal.position.y = 0.068;
  tiffinMidGrp.add(tDal);
  tiffinMidGrp.visible = false;
  root.add(tiffinMidGrp);
  tiffinLayers.push(tiffinMidGrp);

  const tiffinTopGrp = new THREE.Group();
  tiffinTopGrp.position.set(3.4 + kShiftX, 1.19, -3.32 + kShiftZ);
  const tTop = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.07, 14), mats.chrome);
  tTop.position.y = 0.035;
  tiffinTopGrp.add(tTop);
  const tRoti = new THREE.Mesh(
    new THREE.CylinderGeometry(0.076, 0.076, 0.02, 12),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.75 })
  );
  tRoti.position.y = 0.07;
  tiffinTopGrp.add(tRoti);
  const tLid = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.02, 14), mats.chrome);
  tLid.position.y = 0.09;
  tiffinTopGrp.add(tLid);
  tiffinTopGrp.visible = false;
  root.add(tiffinTopGrp);
  tiffinLayers.push(tiffinTopGrp);

  if (has('microwave')) {
    const mw = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.34, 0.38), mats.chrome);
    mw.position.set(3.45 + kShiftX, 1.18, -3.6 + kShiftZ);
    root.add(mw);
  }

  if (has('espresso_bar')) {
    const espGrp = new THREE.Group();
    espGrp.position.set(4.18 + kShiftX, 1.02, -3.62 + kShiftZ);
    const espGold = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.2, metalness: 0.85 });
    const espDark = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.28, metalness: 0.4 });
    const espBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.34), espDark);
    espBody.position.y = 0.22;
    espGrp.add(espBody);
    const espTop = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.06, 0.36), espGold);
    espTop.position.y = 0.45;
    espGrp.add(espTop);
    const espTrim = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 0.04), espGold);
    espTrim.position.set(0, 0.34, 0.17);
    espGrp.add(espTrim);
    [-0.1, 0.1].forEach((cx) => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, 0.068, 10), mats.ceramicWhite);
      cup.position.set(cx, 0.075, 0.1);
      espGrp.add(cup);
      const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.07, 8), mats.chrome);
      spout.position.set(cx, 0.22, 0.14);
      espGrp.add(spout);
    });
    root.add(espGrp);
  }

  if (has('refrigerator') || level >= 2) {
    const fridge = new THREE.Group();
    fridge.position.set(6.26, 0.14, -4.78);
    obstacles.push({ minX: 5.83, maxX: 6.69, minZ: -5.22, maxZ: -4.34 });
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 1.98, 0.84),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.58 })
    );
    body.position.y = 0.99;
    body.castShadow = true;
    fridge.add(body);
    const seam = new THREE.Mesh(
      new THREE.BoxGeometry(0.88, 0.025, 0.86),
      new THREE.MeshStandardMaterial({ color: 0x475569 })
    );
    seam.position.y = 1.32;
    fridge.add(seam);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.72, 0.06), mats.chrome);
    handle.position.set(-0.32, 1.0, 0.44);
    fridge.add(handle);
    root.add(fridge);
  }

  if (has('kitchen_appliances') || level >= 4) {
    const island = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.88, 0.85), kitchenCounterMat);
    island.position.set(4.8, 0.58, -2.35);
    island.castShadow = true;
    root.add(island);
    obstacles.push({ minX: 3.95, maxX: 5.65, minZ: -2.78, maxZ: -1.92 });
  }

  // Kitchen Range Hood + Tea Kettle + Fruit Bowl
  const hoodFlue = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.65, 0.28), mats.chrome);
  hoodFlue.position.set(4.05 + kShiftX, 2.42, -3.72 + kShiftZ);
  root.add(hoodFlue);
  const hoodCanopy = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.34, 4), mats.chrome);
  hoodCanopy.rotation.y = Math.PI / 4;
  hoodCanopy.position.set(4.05 + kShiftX, 2.02, -3.56 + kShiftZ);
  root.add(hoodCanopy);

  const kettleBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.11, 0.14, 12),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.28, metalness: 0.4 })
  );
  kettleBody.position.set(4.5 + kShiftX, 1.1, -3.45 + kShiftZ);
  root.add(kettleBody);

  const fruitBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.08, 0.06, 12), mats.woodLight);
  fruitBowl.position.set(2.98 + kShiftX, 1.04, -3.28 + kShiftZ);
  root.add(fruitBowl);
  [0xef4444, 0xfacc15, 0xf97316].forEach((fc, idx) => {
    const fr = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 8, 8),
      new THREE.MeshStandardMaterial({ color: fc, roughness: 0.4 })
    );
    fr.position.set(2.93 + kShiftX + idx * 0.05, 1.09, -3.28 + kShiftZ + (idx === 1 ? 0.04 : -0.02));
    root.add(fr);
  });

  // Decorative Roof Cornice Trim (sits neatly flush under exterior roof eaves with zero protrusion)
  const trimMat =
    level >= 5
      ? new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.6 })
      : mats.roofTile;
  const northRoofTrim = new THREE.Mesh(new THREE.BoxGeometry(houseW + 0.24, 0.1, 0.26), trimMat);
  northRoofTrim.position.set(centerX, wallH + 0.06, bounds.minZ - 0.03);
  northRoofTrim.castShadow = true;
  root.add(northRoofTrim);

  // Windows on North Wall + Curtains (Bedroom window shifted to -6.32 so bed wall stays solid for wall photo!)
  [
    { wx: -6.32, w: 0.96 },
    { wx: -0.15, w: 1.4 },
    { wx: 4.8, w: 1.4 },
  ].forEach(({ wx, w }) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w, 1.1, 0.28), mats.woodDark);
    frame.position.set(wx, 1.8, bounds.minZ);
    root.add(frame);
    const pane = new THREE.Mesh(new THREE.BoxGeometry(w - 0.18, 0.9, 0.3), mats.glass);
    pane.position.set(wx, 1.8, bounds.minZ);
    root.add(pane);

    if (has('curtains') || level >= 3) {
      const cOff = w * 0.46;
      [-cOff, cOff].forEach((cx) => {
        const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 1.35, 8), mats.fabricCoral);
        drape.position.set(wx + cx, 1.75, bounds.minZ + 0.18);
        root.add(drape);
      });
    }
  });

  // Wall-Mounted Indoor Lights (Wall Sconces) + Floor Night Pools + Wall-Mounted Oscillating Fans
  const homeLight = new THREE.PointLight(0xffedd5, 1.65, 28, 1.35);
  homeLight.position.set(0, 2.45, -0.4);
  root.add(homeLight);
  indoorLights.push(homeLight);

  const homeBedKitchenLight = new THREE.PointLight(0xffedd5, 1.25, 18, 1.4);
  homeBedKitchenLight.position.set(-3.2, 2.35, -2.5);
  root.add(homeBedKitchenLight);
  indoorLights.push(homeBedKitchenLight);

  const sconceMetalMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.28,
    metalness: 0.78,
  });
  const addWallSconce = (
    wx: number,
    wy: number,
    wz: number,
    yaw: number,
    parent: THREE.Object3D = root
  ) => {
    const sconce = new THREE.Group();
    sconce.position.set(wx, wy, wz);
    sconce.rotation.y = yaw;
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 12), mats.woodDark);
    plate.rotation.x = Math.PI / 2;
    sconce.add(plate);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.18, 8), sconceMetalMat);
    arm.rotation.x = Math.PI / 2;
    arm.position.set(0, 0.02, 0.09);
    sconce.add(arm);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.05, 10), sconceMetalMat);
    collar.position.set(0, 0.05, 0.16);
    sconce.add(collar);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), houseCeilingLedMat);
    globe.scale.set(1.0, 1.15, 1.0);
    globe.position.set(0, 0.14, 0.16);
    sconce.add(globe);
    parent.add(sconce);
  };

  // Mount Wall Sconces cleanly onto Living Hall, Bedroom, Kitchen & Bathroom interior walls!
  const bedWestWallX = bounds.minX < -7.21 ? -7.2 : bounds.minX;
  const kitchenEastWallX = bounds.maxX > 6.81 ? 6.8 : bounds.maxX;
  addWallSconce(-2.45, 2.15, bounds.minZ + 0.13, 0);          // Living Hall North Wall
  addWallSconce(bounds.maxX - 0.13, 2.15, 1.65, -Math.PI / 2); // Living Hall / Dining East Wall
  addWallSconce(bedWestWallX + 0.11, 2.14, -4.65, Math.PI / 2); // Bedroom West Wall
  addWallSconce(kitchenEastWallX - 0.11, 2.14, -2.95, -Math.PI / 2); // Kitchen East Wall
  addWallSconce(-5.2, 2.14, -0.48, 0);                        // Bathroom North Wall

  // Warm Indoor & Porch Night Floor Glow Pools (visible & additive only at night/dusk)
  [
    [0, 0.158, 0.6, true],
    [-5.1, 0.158, -3.0, false],
    [4.6, 0.158, -3.0, false],
    [-5.1, 0.158, 1.8, false],
    [0, 0.088, bounds.maxZ + 0.72, false],
    [-1.2, 0.042, 9.92, false],
    [1.2, 0.042, 9.92, false],
    [-18.5, 0.158, 4.3, true],
    [18.5, 0.158, 4.3, true],
  ].forEach(([px, py, pz, isLarge]) => {
    const pMesh = new THREE.Mesh(
      isLarge ? housePoolGeoLarge : housePoolGeoSmall,
      nightPoolMat
    );
    pMesh.rotation.x = -Math.PI / 2;
    pMesh.position.set(px as number, py as number, pz as number);
    pMesh.visible = false;
    root.add(pMesh);
    nightPoolMeshes.push(pMesh);
  });

  // Wall-Mounted Oscillating Electric Fans (Living Hall North Wall + Bedroom West Wall)
  const fanHousingMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const fanBladeMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.28,
    metalness: 0.12,
  });
  const wallFans: { headPivot: THREE.Group; bladesPivot: THREE.Group }[] = [];
  const addWallMountedFan = (fx: number, fy: number, fz: number, yaw: number) => {
    const wallFan = new THREE.Group();
    wallFan.position.set(fx, fy, fz);
    wallFan.rotation.y = yaw;

    // Wall bracket backplate + angled arm
    const backPlate = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.045), mats.woodDark);
    wallFan.add(backPlate);
    const neckJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.22, 10), mats.chrome);
    neckJoint.rotation.x = Math.PI / 2 - 0.28;
    neckJoint.position.set(0, -0.02, 0.11);
    wallFan.add(neckJoint);

    // Oscillating Head Pivot
    const headPivot = new THREE.Group();
    headPivot.position.set(0, -0.05, 0.22);
    headPivot.rotation.x = 0.22; // Slight natural downward tilt into room

    const motorShell = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.22, 12), fanHousingMat);
    motorShell.rotation.x = Math.PI / 2;
    headPivot.add(motorShell);

    // Outer Safety Guard Ring + Spokes
    const guardRim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.015, 8, 22), mats.chrome);
    guardRim.position.z = 0.13;
    headPivot.add(guardRim);
    const backGuard = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.008, 6, 18), mats.chrome);
    backGuard.position.z = 0.1;
    headPivot.add(backGuard);
    for (let s = 0; s < 4; s++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.012, 0.01), mats.chrome);
      spoke.position.z = 0.145;
      spoke.rotation.z = (s * Math.PI) / 4;
      headPivot.add(spoke);
    }
    const frontBadge = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.025, 12), mats.chrome);
    frontBadge.rotation.x = Math.PI / 2;
    frontBadge.position.z = 0.15;
    headPivot.add(frontBadge);

    // Spinning Blades Hub inside safety cage
    const bladesPivot = new THREE.Group();
    bladesPivot.position.z = 0.125;
    const spinner = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.05, 10), fanHousingMat);
    spinner.rotation.x = Math.PI / 2;
    bladesPivot.add(spinner);
    for (let b = 0; b < 3; b++) {
      const bladeWrap = new THREE.Group();
      bladeWrap.rotation.z = (b * Math.PI * 2) / 3;
      const bladeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.24, 0.014), fanBladeMat);
      bladeMesh.position.y = 0.15;
      bladeMesh.rotation.y = 0.34;
      bladeWrap.add(bladeMesh);
      bladesPivot.add(bladeWrap);
    }
    headPivot.add(bladesPivot);

    wallFan.add(headPivot);
    root.add(wallFan);
    wallFans.push({ headPivot, bladesPivot });
  };

  addWallMountedFan(2.18, 2.18, bounds.minZ + 0.13, 0);          // Living Hall Wall Fan (above bookshelf, North wall)
  addWallMountedFan(bedWestWallX + 0.11, 2.16, -2.05, Math.PI / 2); // Bedroom Wall Fan (West wall)

  // 7. REAL 3D WASHING MACHINE & LAUNDRY FOLDING STATION (South-West Living Hall Nook, clear of doorways)
  const laundryGroup = new THREE.Group();
  laundryGroup.position.set(-2.55, 0.14, 3.45);
  obstacles.push({ minX: -3.02, maxX: -1.08, minZ: 3.04, maxZ: 3.86 });

  const washerMachineGroup = new THREE.Group();
  const isDeluxeWasher = has('washing_machine') || level >= 2;
  const washerBodyMat = isDeluxeWasher
    ? new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.24, metalness: 0.22 })
    : mats.ceramicWhite;

  const washerCab = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.96, 0.76), washerBodyMat);
  washerCab.position.y = 0.48;
  washerCab.castShadow = true;
  washerMachineGroup.add(washerCab);

  // Dark Inner Drum Housing Recess on Front (-Z) Face
  const drumCavity = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.14, 18),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
  );
  drumCavity.rotation.x = Math.PI / 2;
  drumCavity.position.set(0, 0.44, -0.33);
  washerMachineGroup.add(drumCavity);

  // Spinning Stainless Steel Inner Drum + Tumbled Colorful Clothes + Soap Suds!
  const washerDrum = new THREE.Group();
  washerDrum.position.set(0, 0.44, -0.35);

  const drumMetal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.12, 18),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.8 })
  );
  drumMetal.rotation.x = Math.PI / 2;
  washerDrum.add(drumMetal);

  const washerInsideClothes = new THREE.Group();
  [
    { x: -0.08, y: -0.06, c: 0xf43f5e },
    { x: 0.08, y: -0.05, c: 0x3b82f6 },
    { x: 0.02, y: 0.07, c: 0xfacc15 },
    { x: -0.07, y: 0.05, c: 0xa855f7 },
  ].forEach(({ x, y, c }) => {
    const cloth = new THREE.Mesh(
      new THREE.SphereGeometry(0.072, 8, 8),
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.86 })
    );
    cloth.scale.set(1.25, 0.85, 0.55);
    cloth.position.set(x, y, -0.04);
    washerInsideClothes.add(cloth);
  });
  washerInsideClothes.visible = false;
  washerDrum.add(washerInsideClothes);

  const washerFoamGroup = new THREE.Group();
  const wFoamMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
  [
    [-0.11, 0.02, -0.05, 0.036],
    [0.1, -0.03, -0.05, 0.04],
    [0.0, 0.09, -0.05, 0.038],
    [-0.04, -0.1, -0.05, 0.035],
    [0.07, 0.08, -0.05, 0.03],
  ].forEach(([bx, by, bz, br]) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(br, 7, 7), wFoamMat);
    b.position.set(bx, by, bz);
    washerFoamGroup.add(b);
  });
  washerFoamGroup.visible = false;
  washerDrum.add(washerFoamGroup);
  washerMachineGroup.add(washerDrum);

  // Hinged Circular Porthole Door (pivots open from left edge!)
  const washerDoorPivot = new THREE.Group();
  washerDoorPivot.position.set(-0.25, 0.44, -0.39);
  const doorRing = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.032, 8, 22), mats.chrome);
  doorRing.position.set(0.25, 0, 0);
  washerDoorPivot.add(doorRing);
  const doorGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.23, 0.23, 0.024, 18),
    new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.34,
      roughness: 0.12,
      metalness: 0.1,
    })
  );
  doorGlass.rotation.x = Math.PI / 2;
  doorGlass.position.set(0.25, 0, 0);
  washerDoorPivot.add(doorGlass);
  washerMachineGroup.add(washerDoorPivot);

  // Control Panel, Rotary Cycle Dial, Glowing Status LED & Pull-out Detergent Drawer
  const controlStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.82, 0.16, 0.03),
    new THREE.MeshStandardMaterial({ color: isDeluxeWasher ? 0x1e293b : 0x334155, roughness: 0.3 })
  );
  controlStrip.position.set(0, 0.84, -0.382);
  washerMachineGroup.add(controlStrip);

  const cycleDial = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.03, 14), mats.chrome);
  cycleDial.rotation.x = Math.PI / 2;
  cycleDial.position.set(0.02, 0.84, -0.4);
  washerMachineGroup.add(cycleDial);

  const washerLedMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.85,
  });
  const washerLed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.045, 0.02), washerLedMat);
  washerLed.position.set(0.24, 0.84, -0.395);
  washerMachineGroup.add(washerLed);

  const washerDrawer = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.09, 0.16), mats.ceramicWhite);
  washerDrawer.position.set(-0.26, 0.84, -0.34);
  washerMachineGroup.add(washerDrawer);

  // Detergent Bottle sitting on top of the Washing Machine
  const soapBottle = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.22, 0.09),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.3 })
  );
  soapBottle.position.set(-0.22, 1.07, -0.1);
  washerMachineGroup.add(soapBottle);
  const soapCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.03, 0.04, 10),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 })
  );
  soapCap.position.set(-0.22, 1.2, -0.1);
  washerMachineGroup.add(soapCap);

  laundryGroup.add(washerMachineGroup);

  // Laundry Basket + Dirty Clothes Inside + Clean Folded Stack Beside It!
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.34, 14), mats.woodLight);
  basket.position.set(0.68, 0.17, -0.05);
  laundryGroup.add(basket);

  const dirtyBasketClothes: THREE.Mesh[] = [];
  [
    { dx: 0.62, dy: 0.32, dz: -0.08, c: 0xf43f5e },
    { dx: 0.72, dy: 0.34, dz: -0.03, c: 0x3b82f6 },
    { dx: 0.67, dy: 0.38, dz: -0.06, c: 0xfacc15 },
    { dx: 0.7, dy: 0.31, dz: 0.03, c: 0xa855f7 },
  ].forEach(({ dx, dy, dz, c }) => {
    const item = new THREE.Mesh(
      new THREE.SphereGeometry(0.082, 8, 8),
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 })
    );
    item.scale.set(1.2, 0.7, 1.0);
    item.position.set(dx, dy, dz);
    laundryGroup.add(item);
    dirtyBasketClothes.push(item);
  });

  // Folding Stool + Clean Folded Clothes Stack (grows step-by-step during fold_clothes!)
  const foldStool = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.38), mats.woodDark);
  foldStool.position.set(1.16, 0.12, -0.05);
  laundryGroup.add(foldStool);
  const foldedClothesPile: THREE.Mesh[] = [];
  [0xf43f5e, 0x38bdf8, 0xfef08a].forEach((fc, fi) => {
    const folded = new THREE.Mesh(
      new THREE.BoxGeometry(0.28 - fi * 0.02, 0.055, 0.24 - fi * 0.015),
      new THREE.MeshStandardMaterial({ color: fc, roughness: 0.85 })
    );
    folded.position.set(1.16, 0.268 + fi * 0.056, -0.05);
    folded.rotation.y = fi * 0.08;
    folded.visible = false;
    laundryGroup.add(folded);
    foldedClothesPile.push(folded);
  });

  root.add(laundryGroup);

  // 8. DINING AREA (In Dedicated Spacious Dining Wing South of Kitchen)
  const diningGroup = new THREE.Group();
  diningGroup.position.set(4.75, 0.14, 1.85);
  obstacles.push({ minX: 3.82, maxX: 5.68, minZ: 1.25, maxZ: 2.45 });
  const isCrystalDining = has('dining_crystal_set');
  const isMarbleDining = isCrystalDining || has('dining_table_upgrade') || level >= 5;
  const tableTop = new THREE.Mesh(
    new THREE.BoxGeometry(isCrystalDining ? 1.92 : 1.75, 0.1, isCrystalDining ? 1.24 : 1.15),
    isCrystalDining
      ? new THREE.MeshStandardMaterial({ color: 0x064e3b, roughness: 0.14, metalness: 0.35 })
      : isMarbleDining
        ? mats.marbleFloor
        : mats.woodDark
  );
  tableTop.position.y = 0.78;
  tableTop.castShadow = true;
  diningGroup.add(tableTop);

  if (isCrystalDining) {
    const goldEdge = new THREE.Mesh(
      new THREE.BoxGeometry(1.96, 0.04, 1.28),
      new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.2, metalness: 0.88 })
    );
    goldEdge.position.y = 0.76;
    diningGroup.add(goldEdge);
    const centerBowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.1, 0.1, 14),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.18, metalness: 0.88 })
    );
    centerBowl.position.set(0, 0.88, 0);
    diningGroup.add(centerBowl);
    const bouquet = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xfb7185, emissiveIntensity: 0.15, roughness: 0.55 })
    );
    bouquet.position.set(0, 1.0, 0);
    diningGroup.add(bouquet);
  }

  const runner = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 0.015, 0.34),
    isCrystalDining
      ? new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.42, metalness: 0.3 })
      : mats.fabricCoral
  );
  runner.position.y = 0.84;
  diningGroup.add(runner);

  const diningJuiceFills: THREE.Mesh[] = [];
  const diningFoodStages: THREE.Group[] = [new THREE.Group(), new THREE.Group(), new THREE.Group()];
  diningFoodStages.forEach((sg) => {
    sg.visible = false;
    diningGroup.add(sg);
  });

  const riceFoodMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.78 });
  const curryFoodMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.5 });
  const dalFoodMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 });
  const rotiFoodMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.82 });
  const vegFoodMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.72 });
  const juiceMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25 });

  [-0.5, 0.5].forEach((px) => {
    const dPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.025, 16), mats.ceramicWhite);
    dPlate.position.set(px, 0.85, 0);
    diningGroup.add(dPlate);

    // Stage 0: Rice Mound + Veggies on Plate
    const rice = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), riceFoodMat);
    rice.scale.set(1.15, 0.48, 1.05);
    rice.position.set(px, 0.875, -0.02);
    diningFoodStages[0].add(rice);
    const peas = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), vegFoodMat);
    peas.scale.set(1.1, 0.45, 1.0);
    peas.position.set(px + (px > 0 ? -0.07 : 0.07), 0.872, 0.06);
    diningFoodStages[0].add(peas);

    // Stage 1: Warm Rotis & Dal Curry Katori Bowl
    const roti1 = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.012, 12), rotiFoodMat);
    roti1.position.set(px + (px > 0 ? 0.065 : -0.065), 0.87, 0.05);
    diningFoodStages[1].add(roti1);
    const katori = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.036, 0.04, 12), mats.chrome);
    katori.position.set(px + (px > 0 ? -0.05 : 0.05), 0.88, -0.07);
    diningFoodStages[1].add(katori);
    const katoriCurry = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.014, 12), curryFoodMat);
    katoriCurry.position.set(px + (px > 0 ? -0.05 : 0.05), 0.896, -0.07);
    diningFoodStages[1].add(katoriCurry);

    // Stage 2: Sweet Gulab Jamun Dessert Bite & Mango Drink Fill
    const sweet = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), rotiFoodMat);
    sweet.position.set(px, 0.882, 0.08);
    diningFoodStages[2].add(sweet);

    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.1, 10), mats.glass);
    cup.position.set(px + (px > 0 ? -0.22 : 0.22), 0.89, 0.22);
    diningGroup.add(cup);

    const juiceFill = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.032, 0.072, 10), juiceMat);
    juiceFill.position.set(px + (px > 0 ? -0.22 : 0.22), 0.88, 0.22);
    diningGroup.add(juiceFill);
    diningJuiceFills.push(juiceFill);
  });

  // Shared Center Curry Serving Bowl & Steam Wisps
  const servingPot = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.095, 0.09, 14), mats.ceramicWhite);
  servingPot.position.set(0, 0.885, -0.26);
  diningGroup.add(servingPot);
  const servingDal = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.02, 14), dalFoodMat);
  servingDal.position.set(0, 0.922, -0.26);
  diningGroup.add(servingDal);

  const diningSteamGroup = new THREE.Group();
  const diningSteamMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.45,
    roughness: 0.9,
  });
  [
    [-0.48, 0.96, 0],
    [0.0, 1.0, -0.26],
    [0.48, 0.96, 0],
  ].forEach(([sx, sy, sz]) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), diningSteamMat);
    puff.position.set(sx, sy, sz);
    diningSteamGroup.add(puff);
  });
  diningSteamGroup.visible = false;
  diningGroup.add(diningSteamGroup);

  const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.24, 12), mats.glass);
  jug.position.set(0, 0.96, 0.08);
  diningGroup.add(jug);

  [-0.72, 0.72].forEach((lx) => {
    [-0.45, 0.45].forEach((lz) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.75, 8), mats.woodDark);
      leg.position.set(lx, 0.375, lz);
      diningGroup.add(leg);
    });
  });

  const chairMat = has('chairs_upgrade') || level >= 3 ? mats.fabricTeal : mats.woodLight;
  [-1.05, 1.05].forEach((cx) => {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.42), chairMat);
    seat.position.set(cx, 0.45, 0);
    seat.castShadow = true;
    diningGroup.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.42), chairMat);
    back.position.set(cx + (cx > 0 ? 0.17 : -0.17), 0.72, 0);
    diningGroup.add(back);
  });
  root.add(diningGroup);

  // 9. LIVING HALL: TV + UMESH & PURNIMA PORTRAIT + BOOKSHELF + SOFA + COFFEE TABLE + CREATOR CORNER
  const wallArtFrame = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.78, 0.06), mats.woodDark);
  wallArtFrame.position.set(-1.48, 2.15, bounds.minZ + 0.145);
  wallArtFrame.castShadow = true;
  root.add(wallArtFrame);
  const wallArtGoldTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.96, 0.69, 0.066),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.75 })
  );
  wallArtGoldTrim.position.set(-1.48, 2.15, bounds.minZ + 0.15);
  root.add(wallArtGoldTrim);
  const wallArtCanvas = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.61), couplePortraitMat);
  wallArtCanvas.position.set(-1.48, 2.15, bounds.minZ + 0.186);
  root.add(wallArtCanvas);

  // Living Hall Wooden Bookshelf on North-East Side (well clear of TV Stand maxX=0.77 & Kitchen wall 2.71!)
  const bookShelf = new THREE.Group();
  bookShelf.position.set(1.95, 0.14, -4.78);
  obstacles.push({ minX: 1.5, maxX: 2.4, minZ: -4.98, maxZ: -4.58 });
  const bsFrame = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.48, 0.36), mats.woodDark);
  bsFrame.position.y = 0.74;
  bsFrame.castShadow = true;
  bookShelf.add(bsFrame);
  [0.45, 0.92].forEach((sy, rowIdx) => {
    [0xef4444, 0x3b82f6, 0x22c55e, 0xfacc15, 0xa855f7].forEach((bc, bi) => {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.26, 0.26),
        new THREE.MeshStandardMaterial({ color: bc, roughness: 0.65 })
      );
      book.position.set(-0.26 + bi * 0.13, sy, 0.08);
      if (rowIdx === 1 && bi === 4) book.rotation.z = 0.18;
      bookShelf.add(book);
    });
  });
  root.add(bookShelf);

  // Animated 2D CanvasTexture Television (modest CRT in Lv1 -> 4K Smart TV when upgraded!)
  const tvCanvas = document.createElement('canvas');
  tvCanvas.width = 512;
  tvCanvas.height = 288;
  const tvCtx = tvCanvas.getContext('2d');
  const tvTexture = new THREE.CanvasTexture(tvCanvas);
  tvTexture.colorSpace = THREE.SRGBColorSpace;
  let lastTvDrawTime = -1;
  let lastTvWasOn: boolean | null = null;
  let lastTvChannel = -1;

  const drawPersonSilhouette = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    scale: number,
    outfitColor: string,
    skinColor: string,
    armL: number,
    armR: number,
    legSpread: number,
    scarfColor?: string
  ) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Scarf / Dupatta flowing trail
    if (scarfColor) {
      ctx.strokeStyle = scarfColor;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-6, -24);
      ctx.quadraticCurveTo(-22, -16 + armL * 8, -28, -4 + armR * 10);
      ctx.stroke();
    }

    // Legs
    ctx.strokeStyle = outfitColor;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -2);
    ctx.lineTo(-7 - legSpread, 18);
    ctx.moveTo(4, -2);
    ctx.lineTo(7 + legSpread, 18);
    ctx.stroke();

    // Torso / Tunic or Skirt
    ctx.fillStyle = outfitColor;
    ctx.beginPath();
    ctx.moveTo(-8, -28);
    ctx.lineTo(8, -28);
    ctx.lineTo(scarfColor ? 13 : 9, 0);
    ctx.lineTo(scarfColor ? -13 : -9, 0);
    ctx.closePath();
    ctx.fill();

    // Arms
    ctx.strokeStyle = skinColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-7, -25);
    ctx.lineTo(-18, -25 - armL * 14);
    ctx.moveTo(7, -25);
    ctx.lineTo(18, -25 - armR * 14);
    ctx.stroke();

    // Head + Hair
    ctx.fillStyle = skinColor;
    ctx.beginPath();
    ctx.arc(0, -37, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, -40, 7.2, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const updateTvScreen = (channel: number, elapsed: number, isOn: boolean) => {
    if (!tvCtx) return;
    if (!isOn) {
      if (lastTvWasOn === false) return;
      lastTvWasOn = false;
      tvCtx.fillStyle = '#090d16';
      tvCtx.fillRect(0, 0, tvCanvas.width, tvCanvas.height);
      tvCtx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      tvCtx.beginPath();
      tvCtx.arc(tvCanvas.width / 2, tvCanvas.height / 2, 34, 0, Math.PI * 2);
      tvCtx.fill();
      tvCtx.fillStyle = 'rgba(148, 163, 184, 0.55)';
      tvCtx.font = 'bold 14px sans-serif';
      tvCtx.textAlign = 'center';
      tvCtx.fillText('SMART TV · STANDBY', tvCanvas.width / 2, tvCanvas.height / 2 + 5);
      tvTexture.needsUpdate = true;
      return;
    }
    if (
      lastTvWasOn === true &&
      lastTvChannel === channel &&
      elapsed - lastTvDrawTime < 0.05 &&
      lastTvDrawTime >= 0
    ) {
      return;
    }
    lastTvWasOn = true;
    lastTvChannel = channel;
    lastTvDrawTime = elapsed;

    const w = tvCanvas.width;
    const h = tvCanvas.height;

    const ch = Math.max(0, channel % 3);
    if (ch === 0) {
      // Channel 1: BOLLYWOOD ACTION MOVIE (Widescreen Cinema, Helicopter, Explosion, Stunt Fight!)
      const skyGrad = tvCtx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, '#1e1b4b');
      skyGrad.addColorStop(0.55, '#9a3412');
      skyGrad.addColorStop(1, '#f97316');
      tvCtx.fillStyle = skyGrad;
      tvCtx.fillRect(0, 0, w, h);

      // Fiery action sun / lens flare
      tvCtx.fillStyle = 'rgba(254, 240, 138, 0.35)';
      tvCtx.beginPath();
      tvCtx.arc(w * 0.72, 108, 56, 0, Math.PI * 2);
      tvCtx.fill();

      // City skyline silhouettes + Bridge deck
      tvCtx.fillStyle = '#1e293b';
      const blds = [32, 68, 48, 86, 54, 72, 94, 44, 66, 82, 50];
      blds.forEach((bh, bi) => {
        tvCtx.fillRect(bi * 48, 188 - bh, 42, bh);
      });
      tvCtx.fillStyle = '#0f172a';
      tvCtx.fillRect(0, 188, w, 78);
      tvCtx.fillStyle = '#475569';
      tvCtx.fillRect(0, 188, w, 5);

      // Speeding Action Chase Helicopter + Searchlight Cone
      const heliX = 115 + Math.sin(elapsed * 1.4) * 32;
      const heliY = 66 + Math.cos(elapsed * 2.3) * 7;
      tvCtx.fillStyle = 'rgba(254, 249, 195, 0.18)';
      tvCtx.beginPath();
      tvCtx.moveTo(heliX + 18, heliY + 12);
      tvCtx.lineTo(heliX - 35 + Math.sin(elapsed * 3) * 35, 215);
      tvCtx.lineTo(heliX + 75 + Math.sin(elapsed * 3) * 35, 215);
      tvCtx.closePath();
      tvCtx.fill();

      tvCtx.fillStyle = '#0f172a';
      tvCtx.beginPath();
      tvCtx.ellipse(heliX, heliY, 26, 10, -0.1, 0, Math.PI * 2);
      tvCtx.fill();
      tvCtx.fillRect(heliX - 48, heliY - 3, 28, 5);
      const bladeSpan = 28 + Math.abs(Math.sin(elapsed * 28)) * 34;
      tvCtx.fillStyle = '#e2e8f0';
      tvCtx.fillRect(heliX - bladeSpan, heliY - 13, bladeSpan * 2, 3);

      // Speeding Action Stunt Car racing on bridge
      const carX = ((elapsed * 195) % (w + 140)) - 70;
      tvCtx.fillStyle = '#dc2626';
      tvCtx.fillRect(carX, 170, 56, 15);
      tvCtx.fillStyle = '#0f172a';
      tvCtx.beginPath();
      tvCtx.arc(carX + 12, 186, 6, 0, Math.PI * 2);
      tvCtx.arc(carX + 44, 186, 6, 0, Math.PI * 2);
      tvCtx.fill();
      tvCtx.fillStyle = '#fef08a';
      tvCtx.fillRect(carX + 54, 173, 18, 5);

      // Fiery Explosion Burst behind Action Hero
      const blastCycle = (elapsed * 1.65) % 1.0;
      const blastR = 18 + Math.sin(blastCycle * Math.PI) * 44;
      const exGrad = tvCtx.createRadialGradient(256, 176, 4, 256, 176, blastR);
      exGrad.addColorStop(0, '#ffffff');
      exGrad.addColorStop(0.35, '#fef08a');
      exGrad.addColorStop(0.7, '#f97316');
      exGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');
      tvCtx.fillStyle = exGrad;
      tvCtx.beginPath();
      tvCtx.arc(256, 176, blastR, 0, Math.PI * 2);
      tvCtx.fill();

      // Dynamic Flying Kick Action Hero & Stunt Rival
      const kickPhase = Math.sin(elapsed * 6.5);
      drawPersonSilhouette(
        tvCtx,
        220 + kickPhase * 12,
        186 - Math.abs(kickPhase) * 14,
        1.15,
        '#0f172a',
        '#f59e0b',
        0.9,
        -0.3,
        Math.abs(kickPhase) * 8
      );
      drawPersonSilhouette(
        tvCtx,
        304 - kickPhase * 10,
        192,
        1.08,
        '#334155',
        '#cbd5e1',
        -0.4,
        0.8,
        4
      );

      // Cinema Widescreen 2.39:1 Letterbox Bars & Gold Title
      tvCtx.fillStyle = '#020617';
      tvCtx.fillRect(0, 0, w, 26);
      tvCtx.fillRect(0, h - 28, w, 28);
      tvCtx.fillStyle = '#dc2626';
      tvCtx.fillRect(14, 6, 86, 14);
      tvCtx.fillStyle = '#ffffff';
      tvCtx.font = 'bold 9px sans-serif';
      tvCtx.textAlign = 'center';
      tvCtx.fillText('ACTION CINEMA', 57, 16);
      tvCtx.fillStyle = '#facc15';
      tvCtx.font = 'bold 12px sans-serif';
      tvCtx.fillText('CH 1 · BOLLYWOOD ACTION BLOCKBUSTER', w / 2, h - 10);
    } else if (ch === 1) {
      // Channel 2: BOLLYWOOD DANCE & MUSIC SHOW (Choreographed Dancers + Concert Lasers + Beat Sync!)
      const beat = elapsed * 2.133 * Math.PI * 2; // 128 BPM beat phase
      const beatPulse = Math.max(0, Math.sin(beat));

      const stageGrad = tvCtx.createLinearGradient(0, 0, 0, h);
      stageGrad.addColorStop(0, '#2e1065');
      stageGrad.addColorStop(0.65, '#86198f');
      stageGrad.addColorStop(1, '#1e1b4b');
      tvCtx.fillStyle = stageGrad;
      tvCtx.fillRect(0, 0, w, h);

      // Sweeping Multi-Color Concert Spotlight Beams
      const beamColors = ['rgba(56, 189, 248, 0.24)', 'rgba(250, 204, 21, 0.24)', 'rgba(244, 114, 182, 0.28)'];
      for (let s = 0; s < 3; s++) {
        const bx = 90 + s * 166;
        const sway = Math.sin(elapsed * 2.8 + s * 1.9) * 85;
        tvCtx.fillStyle = beamColors[s];
        tvCtx.beginPath();
        tvCtx.moveTo(bx, 0);
        tvCtx.lineTo(w / 2 + sway - 46, 224);
        tvCtx.lineTo(w / 2 + sway + 46, 224);
        tvCtx.closePath();
        tvCtx.fill();
      }

      // Spinning Faceted Disco Ball at top center
      tvCtx.fillStyle = '#cbd5e1';
      tvCtx.fillRect(w / 2 - 1, 0, 2, 24);
      tvCtx.beginPath();
      tvCtx.arc(w / 2, 34, 16 + beatPulse * 1.5, 0, Math.PI * 2);
      tvCtx.fill();
      for (let d = -2; d <= 2; d++) {
        tvCtx.fillStyle = (Math.floor(elapsed * 8) + d) % 2 === 0 ? '#ffffff' : '#fde047';
        tvCtx.fillRect(w / 2 + d * 5 - 2, 28 + Math.abs(d) * 2, 3, 4);
      }

      // 16-bar Equalizer wall pulsing behind dancers
      for (let b = 0; b < 16; b++) {
        const bh = 22 + Math.abs(Math.sin(elapsed * 8.5 + b * 0.65)) * 74;
        tvCtx.fillStyle = b % 2 === 0 ? 'rgba(250, 204, 21, 0.55)' : 'rgba(56, 189, 248, 0.55)';
        tvCtx.fillRect(28 + b * 29, 214 - bh, 18, bh);
      }

      // Glossy Illuminated Concert Dance Floor
      tvCtx.fillStyle = '#312e81';
      tvCtx.fillRect(0, 214, w, 74);
      tvCtx.fillStyle = `rgba(244, 114, 182, ${0.25 + beatPulse * 0.3})`;
      tvCtx.fillRect(40, 218, w - 80, 14);

      // Synchronized Bollywood Lead & Backup Dancers performing Choreography!
      const bounceY = Math.abs(Math.sin(beat * 0.5)) * 10;
      const swayX = Math.sin(beat * 0.25) * 10;
      const armWave = Math.sin(beat * 0.5);
      const armOpp = Math.cos(beat * 0.5);

      // Backup dancers (left & right)
      drawPersonSilhouette(tvCtx, 112 + swayX * 0.6, 196 - bounceY * 0.7, 0.92, '#38bdf8', '#fde68a', armWave, -armWave, Math.abs(armWave) * 5);
      drawPersonSilhouette(tvCtx, 400 + swayX * 0.6, 196 - bounceY * 0.7, 0.92, '#38bdf8', '#fde68a', -armWave, armWave, Math.abs(armWave) * 5);
      // Lead Heroine (Lehenga + flowing gold dupatta) & Lead Hero (Kurta) center stage!
      drawPersonSilhouette(tvCtx, 212 + swayX, 198 - bounceY, 1.24, '#f43f5e', '#fde68a', 0.8 + armWave * 0.5, 0.7 - armWave * 0.5, Math.abs(armOpp) * 7, '#facc15');
      drawPersonSilhouette(tvCtx, 300 + swayX, 196 - bounceY, 1.26, '#facc15', '#fed7aa', 0.7 - armWave * 0.5, 0.9 + armWave * 0.5, Math.abs(armWave) * 7);

      // Sparkling stage confetti & music notes
      for (let c = 0; c < 12; c++) {
        const cx = (c * 43 + elapsed * 35) % w;
        const cy = (c * 29 + elapsed * 58) % 210;
        tvCtx.fillStyle = c % 3 === 0 ? '#facc15' : c % 3 === 1 ? '#38bdf8' : '#f472b6';
        tvCtx.fillRect(cx, cy, 4, 4);
      }

      tvCtx.fillStyle = 'rgba(15, 23, 42, 0.86)';
      tvCtx.fillRect(0, h - 30, w, 30);
      tvCtx.fillStyle = '#fde047';
      tvCtx.font = 'bold 12px sans-serif';
      tvCtx.textAlign = 'center';
      tvCtx.fillText('CH 2 · BOLLYWOOD MUSIC & DANCE SPECIAL', w / 2, h - 11);
    } else {
      // Channel 3: REAL LIVE TV NEWS BROADCAST (Anchor + Weather/Map Graphic + Breaking Ticker!)
      const newsBg = tvCtx.createLinearGradient(0, 0, w, h);
      newsBg.addColorStop(0, '#0c1938');
      newsBg.addColorStop(1, '#1e3a8a');
      tvCtx.fillStyle = newsBg;
      tvCtx.fillRect(0, 0, w, h);

      // Subtle glowing Studio World/Nepal Map grid lines
      tvCtx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
      tvCtx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 32) {
        tvCtx.beginPath();
        tvCtx.moveTo(gx, 0);
        tvCtx.lineTo(gx, h);
        tvCtx.stroke();
      }
      for (let gy = 0; gy < h; gy += 32) {
        tvCtx.beginPath();
        tvCtx.moveTo(0, gy);
        tvCtx.lineTo(w, gy);
        tvCtx.stroke();
      }

      // Right-hand Live Report / Weather Inset Screen
      tvCtx.fillStyle = '#0f172a';
      tvCtx.fillRect(306, 40, 184, 118);
      tvCtx.strokeStyle = '#38bdf8';
      tvCtx.lineWidth = 2;
      tvCtx.strokeRect(306, 40, 184, 118);
      tvCtx.fillStyle = '#0284c7';
      tvCtx.fillRect(308, 42, 180, 22);
      tvCtx.fillStyle = '#ffffff';
      tvCtx.font = 'bold 10px sans-serif';
      tvCtx.textAlign = 'center';
      tvCtx.fillText('KATHMANDU LIVE REPORT', 398, 56);
      // Glowing Sun & Skyline inside Weather Box
      tvCtx.fillStyle = '#facc15';
      tvCtx.beginPath();
      tvCtx.arc(348, 95, 16, 0, Math.PI * 2);
      tvCtx.fill();
      tvCtx.fillStyle = '#e0f2fe';
      tvCtx.font = 'bold 20px sans-serif';
      tvCtx.fillText('22°C SUNNY', 426, 98);
      tvCtx.fillStyle = '#93c5fd';
      tvCtx.font = 'bold 10px sans-serif';
      tvCtx.fillText('METRO TRAFFIC: CLEAR', 398, 138);

      // News Anchor in Studio Suit + Red Tie seated behind Glass Anchor Desk
      const nodY = Math.sin(elapsed * 2.2) * 2;
      const mouthOpen = 1.5 + Math.abs(Math.sin(elapsed * 12)) * 3.5;
      // Anchor Torso & Blazer
      tvCtx.fillStyle = '#0f172a';
      tvCtx.beginPath();
      tvCtx.roundRect(114, 120 + nodY, 96, 68, 14);
      tvCtx.fill();
      // White Shirt V + Crimson Tie
      tvCtx.fillStyle = '#f8fafc';
      tvCtx.beginPath();
      tvCtx.moveTo(148, 120 + nodY);
      tvCtx.lineTo(176, 120 + nodY);
      tvCtx.lineTo(162, 162 + nodY);
      tvCtx.closePath();
      tvCtx.fill();
      tvCtx.fillStyle = '#dc2626';
      tvCtx.fillRect(159, 126 + nodY, 6, 30);
      // Anchor Neck & Head
      tvCtx.fillStyle = '#fed7aa';
      tvCtx.fillRect(153, 102 + nodY, 18, 22);
      tvCtx.beginPath();
      tvCtx.arc(162, 82 + nodY, 24, 0, Math.PI * 2);
      tvCtx.fill();
      // Hair & Eyes
      tvCtx.fillStyle = '#0f172a';
      tvCtx.beginPath();
      tvCtx.arc(162, 74 + nodY, 24.5, Math.PI, Math.PI * 2);
      tvCtx.fill();
      tvCtx.fillRect(151, 78 + nodY, 4, 4);
      tvCtx.fillRect(169, 78 + nodY, 4, 4);
      // Speaking Mouth + Script Hand Gesture
      tvCtx.fillStyle = '#991b1b';
      tvCtx.fillRect(156, 93 + nodY, 12, mouthOpen);
      const handWave = Math.sin(elapsed * 4.5) * 4;
      tvCtx.fillStyle = '#fed7aa';
      tvCtx.beginPath();
      tvCtx.arc(214, 160 + handWave, 8, 0, Math.PI * 2);
      tvCtx.fill();

      // Curved Glass Studio Anchor Desk
      const deskGrad = tvCtx.createLinearGradient(0, 166, 0, 216);
      deskGrad.addColorStop(0, '#38bdf8');
      deskGrad.addColorStop(1, '#1e3a8a');
      tvCtx.fillStyle = deskGrad;
      tvCtx.fillRect(44, 168, 242, 46);
      tvCtx.fillStyle = '#e0f2fe';
      tvCtx.fillRect(44, 166, 242, 4);
      tvCtx.fillStyle = '#0f172a';
      tvCtx.fillRect(92, 180, 146, 22);
      tvCtx.fillStyle = '#38bdf8';
      tvCtx.font = 'bold 11px sans-serif';
      tvCtx.textAlign = 'center';
      tvCtx.fillText('NEPAL NEWS 24x7', 165, 195);

      // Top-Left Pulsing LIVE Badge & Station Clock
      const livePulse = Math.floor(elapsed * 2.5) % 2 === 0;
      tvCtx.fillStyle = livePulse ? '#dc2626' : '#991b1b';
      tvCtx.fillRect(14, 12, 56, 20);
      tvCtx.fillStyle = '#ffffff';
      tvCtx.font = 'bold 11px sans-serif';
      tvCtx.textAlign = 'center';
      tvCtx.fillText('● LIVE', 42, 26);

      tvCtx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      tvCtx.fillRect(74, 12, 128, 20);
      tvCtx.fillStyle = '#7dd3fc';
      tvCtx.fillText('NTV WORLD NEWS', 138, 26);

      // Breaking News Headline Bar
      const headlines = [
        'HIMALAYAN SKYLINE METRO EXPANDS ALL-CITY SERVICE',
        'KATHMANDU WEATHER PLEASANT 22°C SUNSHINE TODAY',
        'DREAM CITY SHOPPING & FILM FESTIVAL OPENS NIGHTLY',
      ];
      const activeHeadline = headlines[Math.floor(elapsed / 4.5) % headlines.length];
      tvCtx.fillStyle = '#b91c1c';
      tvCtx.fillRect(0, 214, 112, 34);
      tvCtx.fillStyle = '#ffffff';
      tvCtx.font = 'bold 12px sans-serif';
      tvCtx.fillText('BREAKING', 56, 235);
      tvCtx.fillStyle = '#f8fafc';
      tvCtx.fillRect(112, 214, w - 112, 34);
      tvCtx.fillStyle = '#0f172a';
      tvCtx.font = 'bold 12px sans-serif';
      tvCtx.textAlign = 'left';
      tvCtx.fillText(activeHeadline, 124, 235);

      // Smooth Scrolling Bottom News Ticker
      tvCtx.fillStyle = '#020617';
      tvCtx.fillRect(0, h - 40, w, 40);
      tvCtx.fillStyle = '#facc15';
      tvCtx.font = 'bold 12px sans-serif';
      const tickerMsg =
        'LIVE UPDATE: Kathmandu Airport flights operating smoothly · City Hospital emergency & bank services open · Stay tuned for evening Bollywood Cinema & Sports highlights!   ';
      const tickerOffset = (elapsed * 78) % 980;
      tvCtx.fillText(tickerMsg + tickerMsg, w - tickerOffset, h - 15);
    }
    if (isOn && has('tv_4k_oled')) {
      tvCtx.fillStyle = 'rgba(15,23,42,0.72)';
      tvCtx.fillRect(w - 92, 10, 82, 24);
      tvCtx.strokeStyle = '#facc15';
      tvCtx.lineWidth = 1.6;
      tvCtx.strokeRect(w - 92, 10, 82, 24);
      tvCtx.fillStyle = '#fde047';
      tvCtx.font = 'bold 12px sans-serif';
      tvCtx.textAlign = 'center';
      tvCtx.fillText('4K OLED', w - 51, 26);
    }
    tvTexture.needsUpdate = true;
  };
  updateTvScreen(0, 0, false);

  const is4kOled = has('tv_4k_oled');
  const isSmartTv = is4kOled || has('television') || level >= 2;
  const tvStand = new THREE.Mesh(
    new THREE.BoxGeometry(is4kOled ? 2.45 : isSmartTv ? 1.8 : 1.25, 0.52, 0.48),
    is4kOled
      ? new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.24, metalness: 0.52 })
      : mats.woodDark
  );
  tvStand.position.set(-0.15, 0.4, -4.74);
  tvStand.castShadow = true;
  root.add(tvStand);
  obstacles.push({
    minX: is4kOled ? -1.4 : isSmartTv ? -1.07 : -0.79,
    maxX: is4kOled ? 1.1 : isSmartTv ? 0.77 : 0.49,
    minZ: -5.02,
    maxZ: -4.46,
  });

  if (is4kOled) {
    // Glowing RGB ambient cinema halo behind 85" OLED TV
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x8b5cf6,
      transparent: true,
      opacity: 0.36,
    });
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(2.58, 1.48), haloMat);
    halo.position.set(-0.15, 1.42, -4.92);
    root.add(halo);

    // Gold-trimmed Dolby Soundbar
    const sbGold = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.22, metalness: 0.85 });
    const soundbar = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.11, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x020617, roughness: 0.28, metalness: 0.5 })
    );
    soundbar.position.set(-0.15, 0.73, -4.64);
    root.add(soundbar);
    const sbTrim = new THREE.Mesh(new THREE.BoxGeometry(1.77, 0.02, 0.15), sbGold);
    sbTrim.position.set(-0.15, 0.78, -4.64);
    root.add(sbTrim);

    // Twin floor-standing cinema tower speakers
    [-1.42, 1.12].forEach((sx) => {
      const spk = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 1.18, 0.3),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.45 })
      );
      spk.position.set(sx, 0.73, -4.74);
      root.add(spk);
      [0.48, 0.82, 1.08].forEach((wy) => {
        const cone = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.08, 0.025, 14),
          new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.24, metalness: 0.8 })
        );
        cone.rotation.x = Math.PI / 2;
        cone.position.set(sx, wy, -4.58);
        root.add(cone);
      });
    });
  }

  const tvFrame = new THREE.Mesh(
    new THREE.BoxGeometry(
      is4kOled ? 2.3 : isSmartTv ? 1.56 : 0.96,
      is4kOled ? 1.28 : isSmartTv ? 0.9 : 0.68,
      is4kOled ? 0.05 : isSmartTv ? 0.08 : 0.34
    ),
    new THREE.MeshStandardMaterial({
      color: is4kOled ? 0xeab308 : isSmartTv ? 0x0f172a : 0x475569,
      roughness: is4kOled ? 0.2 : 0.32,
      metalness: is4kOled ? 0.88 : 0.35,
    })
  );
  tvFrame.position.set(-0.15, is4kOled ? 1.44 : isSmartTv ? 1.25 : 1.04, isSmartTv ? -4.79 : -4.76);
  root.add(tvFrame);

  if (!isSmartTv) {
    [-0.14, 0.14].forEach((ax, idx) => {
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.38, 6), mats.chrome);
      ant.position.set(-0.15 + ax, 1.5, -4.76);
      ant.rotation.z = idx === 0 ? 0.38 : -0.38;
      root.add(ant);
    });
  }

  const tvScreenMat = new THREE.MeshStandardMaterial({
    map: tvTexture,
    emissive: 0xffffff,
    emissiveMap: tvTexture,
    emissiveIntensity: is4kOled ? 0.55 : 0.25,
    roughness: is4kOled ? 0.08 : 0.15,
  });
  const tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(is4kOled ? 2.18 : isSmartTv ? 1.44 : 0.78, is4kOled ? 1.18 : isSmartTv ? 0.78 : 0.5),
    tvScreenMat
  );
  tvScreen.position.set(-0.15, is4kOled ? 1.44 : isSmartTv ? 1.25 : 1.05, isSmartTv ? -4.74 : -4.58);
  root.add(tvScreen);

  const tvGlowLight = new THREE.PointLight(is4kOled ? 0xa855f7 : 0x38bdf8, 0, is4kOled ? 7.5 : 5.5, 1.8);
  tvGlowLight.position.set(-0.15, is4kOled ? 1.44 : 1.25, -4.05);
  root.add(tvGlowLight);

  // Living Room Sofa (centered cleanly in front of TV with spacious walking aisles all around)
  const isRoyalSofa = has('sofa_royal_velvet');
  const isPlushSofa = isRoyalSofa || has('sofa') || level >= 3;
  const royalSapphireMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a8a,
    roughness: 0.42,
    metalness: 0.16,
  });
  const sofaGoldMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.2,
    metalness: 0.88,
  });
  const sofaGroup = new THREE.Group();
  sofaGroup.position.set(-0.15, 0.14, -1.95);
  obstacles.push({ minX: -1.18, maxX: 0.88, minZ: -2.38, maxZ: -1.52 });
  const sofaBase = new THREE.Mesh(
    new THREE.BoxGeometry(isRoyalSofa ? 2.22 : 2.05, 0.4, 0.86),
    isRoyalSofa ? royalSapphireMat : isPlushSofa ? mats.fabricCoral : mats.woodLight
  );
  sofaBase.position.y = 0.22;
  sofaBase.castShadow = true;
  sofaGroup.add(sofaBase);
  const sofaSeatPad = new THREE.Mesh(
    new THREE.BoxGeometry(isRoyalSofa ? 2.02 : 1.9, 0.1, 0.76),
    isRoyalSofa ? new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.4 }) : isPlushSofa ? mats.fabricCoral : mats.fabricTeal
  );
  sofaSeatPad.position.set(0, 0.44, -0.02);
  sofaGroup.add(sofaSeatPad);
  const sofaBack = new THREE.Mesh(
    new THREE.BoxGeometry(isRoyalSofa ? 2.22 : 2.05, 0.56, 0.2),
    isRoyalSofa ? royalSapphireMat : isPlushSofa ? mats.fabricCoral : mats.woodDark
  );
  sofaBack.position.set(0, 0.58, 0.34);
  sofaGroup.add(sofaBack);
  [isRoyalSofa ? -1.02 : -0.92, isRoyalSofa ? 1.02 : 0.92].forEach((ax) => {
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.45, 0.86),
      isRoyalSofa ? royalSapphireMat : isPlushSofa ? mats.fabricCoral : mats.woodDark
    );
    arm.position.set(ax, 0.43, 0);
    sofaGroup.add(arm);
    if (isRoyalSofa) {
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.88), sofaGoldMat);
      trim.position.set(ax, 0.66, 0);
      sofaGroup.add(trim);
    }
  });
  [-0.52, 0, 0.52].forEach((cx, i) => {
    const cush = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.26, 0.12),
      new THREE.MeshStandardMaterial({
        color: isRoyalSofa ? (i === 1 ? 0xfde047 : 0xf472b6) : i === 1 ? 0xfbbf24 : 0x38bdf8,
        roughness: isRoyalSofa ? 0.48 : 0.88,
      })
    );
    cush.position.set(cx, 0.56, 0.16);
    cush.rotation.x = -0.25;
    sofaGroup.add(cush);
  });
  root.add(sofaGroup);

  const coffeeTable = new THREE.Group();
  coffeeTable.position.set(-0.15, 0.14, -3.28);
  obstacles.push({ minX: -0.73, maxX: 0.43, minZ: -3.59, maxZ: -2.97 });
  const ctTop = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.08, 0.62),
    isRoyalSofa ? mats.glass : mats.woodLight
  );
  ctTop.position.y = 0.38;
  ctTop.castShadow = true;
  coffeeTable.add(ctTop);
  if (isRoyalSofa) {
    const ctGoldRim = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.035, 0.66), sofaGoldMat);
    ctGoldRim.position.y = 0.35;
    coffeeTable.add(ctGoldRim);
  }
  [-0.42, 0.42].forEach((lx) => {
    [-0.2, 0.2].forEach((lz) => {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 0.36, 8),
        isRoyalSofa ? sofaGoldMat : mats.woodDark
      );
      leg.position.set(lx, 0.18, lz);
      coffeeTable.add(leg);
    });
  });
  const vase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.08, 0.18, 10),
    new THREE.MeshStandardMaterial({ color: isRoyalSofa ? 0xeab308 : 0xf43f5e, roughness: 0.25, metalness: isRoyalSofa ? 0.8 : 0.1 })
  );
  vase.position.set(-0.34, 0.5, -0.08);
  coffeeTable.add(vase);

  // Movie-Night Popcorn Tub & Mango Juice Glasses on Coffee Table
  const popcornBowl = new THREE.Group();
  popcornBowl.position.set(0.02, 0.42, 0.04);
  const tub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.085, 0.13, 12),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.55 })
  );
  tub.position.y = 0.065;
  popcornBowl.add(tub);
  const cornMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.78 });
  [
    [0, 0.13, 0],
    [-0.04, 0.14, 0.03],
    [0.04, 0.14, -0.02],
    [-0.02, 0.15, -0.04],
    [0.03, 0.15, 0.04],
  ].forEach(([kx, ky, kz]) => {
    const kern = new THREE.Mesh(new THREE.SphereGeometry(0.034, 7, 7), cornMat);
    kern.position.set(kx, ky, kz);
    popcornBowl.add(kern);
  });
  coffeeTable.add(popcornBowl);

  const tvCoffeeDrinks = new THREE.Group();
  [-0.14, 0.22].forEach((dx) => {
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.034, 0.1, 10), mats.glass);
    glass.position.set(dx, 0.47, -0.14);
    tvCoffeeDrinks.add(glass);
    const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.03, 0.072, 10), juiceMat);
    fill.position.set(dx, 0.46, -0.14);
    tvCoffeeDrinks.add(fill);
  });
  coffeeTable.add(tvCoffeeDrinks);

  const tvCoffeeRemote = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.022, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35 })
  );
  tvCoffeeRemote.position.set(0.36, 0.43, 0.08);
  tvCoffeeRemote.rotation.y = 0.3;
  coffeeTable.add(tvCoffeeRemote);
  root.add(coffeeTable);

  // Wall Clock Side Mount:
  // - If Digital LED Wall Clock is NOT bought yet -> show Analog Wall Clock neatly on the right side (x = 1.14)
  // - Once Digital LED Wall Clock IS bought -> remove old Analog Clock completely & mount Digital LED Clock in its place!
  const clockSideX = 1.14;
  const clockWallY = 2.24;
  const clockWallZ = bounds.minZ + 0.145;

  let analogDialTex: THREE.CanvasTexture | null = null;
  let clockHourPivot: THREE.Group | null = null;
  let clockMinutePivot: THREE.Group | null = null;
  let clockSecondPivot: THREE.Group | null = null;
  let digitalClockTex: THREE.CanvasTexture | null = null;
  let updateDigitalClock = (_now: Date) => {};

  if (!has('digital_clock')) {
    const analogDialCanvas = document.createElement('canvas');
    analogDialCanvas.width = 512;
    analogDialCanvas.height = 512;
    const aCtx = analogDialCanvas.getContext('2d');
    if (aCtx) {
      const cx = 256;
      const cy = 256;
      const faceGrad = aCtx.createRadialGradient(cx, cy - 24, 30, cx, cy, 248);
      faceGrad.addColorStop(0, '#fffdf7');
      faceGrad.addColorStop(0.82, '#f8f3e6');
      faceGrad.addColorStop(1, '#e2d8c3');
      aCtx.fillStyle = faceGrad;
      aCtx.beginPath();
      aCtx.arc(cx, cy, 250, 0, Math.PI * 2);
      aCtx.fill();

      aCtx.strokeStyle = '#334155';
      aCtx.lineWidth = 3;
      aCtx.beginPath();
      aCtx.arc(cx, cy, 224, 0, Math.PI * 2);
      aCtx.stroke();
      aCtx.lineWidth = 1.5;
      aCtx.beginPath();
      aCtx.arc(cx, cy, 210, 0, Math.PI * 2);
      aCtx.stroke();

      for (let t = 0; t < 60; t++) {
        const ang = (t / 60) * Math.PI * 2 - Math.PI / 2;
        const isHour = t % 5 === 0;
        const rOuter = 222;
        const rInner = isHour ? 200 : 211;
        aCtx.strokeStyle = isHour ? '#0f172a' : '#64748b';
        aCtx.lineWidth = isHour ? 5 : 2;
        aCtx.beginPath();
        aCtx.moveTo(cx + Math.cos(ang) * rInner, cy + Math.sin(ang) * rInner);
        aCtx.lineTo(cx + Math.cos(ang) * rOuter, cy + Math.sin(ang) * rOuter);
        aCtx.stroke();
      }

      aCtx.fillStyle = '#0f172a';
      aCtx.font = 'bold 38px Georgia, serif';
      aCtx.textAlign = 'center';
      aCtx.textBaseline = 'middle';
      for (let num = 1; num <= 12; num++) {
        const ang = (num / 12) * Math.PI * 2 - Math.PI / 2;
        const nr = 168;
        aCtx.fillText(String(num), cx + Math.cos(ang) * nr, cy + Math.sin(ang) * nr + 2);
      }

      aCtx.fillStyle = '#64748b';
      aCtx.font = 'bold 14px sans-serif';
      aCtx.fillText('CHRONO QUARTZ', cx, cy - 68);
      aCtx.fillStyle = '#b45309';
      aCtx.font = 'italic 13px Georgia, serif';
      aCtx.fillText('Home Edition', cx, cy + 78);
    }
    analogDialTex = new THREE.CanvasTexture(analogDialCanvas);
    analogDialTex.colorSpace = THREE.SRGBColorSpace;

    const analogClockGroup = new THREE.Group();
    analogClockGroup.position.set(clockSideX, clockWallY, clockWallZ);
    root.add(analogClockGroup);

    const clockCase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.285, 0.295, 0.056, 32),
      mats.woodDark
    );
    clockCase.rotation.x = Math.PI / 2;
    clockCase.castShadow = true;
    analogClockGroup.add(clockCase);

    const clockBrassRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.26, 0.015, 12, 32),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.25, metalness: 0.85 })
    );
    clockBrassRing.position.z = 0.029;
    analogClockGroup.add(clockBrassRing);

    const clockDial = new THREE.Mesh(
      new THREE.CircleGeometry(0.25, 32),
      new THREE.MeshStandardMaterial({ map: analogDialTex, roughness: 0.45 })
    );
    clockDial.position.z = 0.029;
    analogClockGroup.add(clockDial);

    const clockHandDarkMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.35,
      metalness: 0.4,
    });
    const clockSecondMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.3,
      metalness: 0.2,
    });

    clockHourPivot = new THREE.Group();
    clockHourPivot.position.z = 0.034;
    const hourBlade = new THREE.Mesh(new THREE.BoxGeometry(0.019, 0.132, 0.005), clockHandDarkMat);
    hourBlade.position.y = 0.048;
    clockHourPivot.add(hourBlade);
    analogClockGroup.add(clockHourPivot);

    clockMinutePivot = new THREE.Group();
    clockMinutePivot.position.z = 0.038;
    const minuteBlade = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.184, 0.005), clockHandDarkMat);
    minuteBlade.position.y = 0.072;
    clockMinutePivot.add(minuteBlade);
    analogClockGroup.add(clockMinutePivot);

    clockSecondPivot = new THREE.Group();
    clockSecondPivot.position.z = 0.042;
    const secondBlade = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.215, 0.004), clockSecondMat);
    secondBlade.position.y = 0.076;
    clockSecondPivot.add(secondBlade);
    const secondTip = new THREE.Mesh(new THREE.CircleGeometry(0.012, 10), clockSecondMat);
    secondTip.position.y = -0.034;
    clockSecondPivot.add(secondTip);
    analogClockGroup.add(clockSecondPivot);

    const clockPin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 0.014, 14),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.2, metalness: 0.9 })
    );
    clockPin.rotation.x = Math.PI / 2;
    clockPin.position.z = 0.044;
    analogClockGroup.add(clockPin);

    const clockGlass = new THREE.Mesh(
      new THREE.CircleGeometry(0.254, 32),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.06,
        metalness: 0.05,
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
      })
    );
    clockGlass.position.z = 0.049;
    analogClockGroup.add(clockGlass);
  } else {
    const dCanvas = document.createElement('canvas');
    dCanvas.width = 512;
    dCanvas.height = 192;
    const dCtx = dCanvas.getContext('2d');
    digitalClockTex = new THREE.CanvasTexture(dCanvas);
    digitalClockTex.colorSpace = THREE.SRGBColorSpace;

    let lastDigitalKey = -1;
    const weekNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

    updateDigitalClock = (now: Date) => {
      if (!dCtx || !digitalClockTex) return;
      const key = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
      if (key === lastDigitalKey) return;
      lastDigitalKey = key;

      const hr24 = now.getHours();
      const ampm = hr24 >= 12 ? 'PM' : 'AM';
      const hr12 = hr24 % 12 === 0 ? 12 : hr24 % 12;
      const hh = String(hr12).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const ss = String(now.getSeconds()).padStart(2, '0');

      dCtx.fillStyle = '#040b16';
      dCtx.fillRect(0, 0, 512, 192);

      dCtx.strokeStyle = '#0f2942';
      dCtx.lineWidth = 4;
      dCtx.strokeRect(8, 8, 496, 176);

      const colon = now.getSeconds() % 2 === 0 ? ':' : ' ';
      dCtx.fillStyle = '#22d3ee';
      dCtx.shadowColor = 'rgba(34, 211, 238, 0.7)';
      dCtx.shadowBlur = 14;
      dCtx.font = 'bold 96px monospace';
      dCtx.textAlign = 'left';
      dCtx.textBaseline = 'middle';
      dCtx.fillText(`${hh}${colon}${mm}`, 30, 88);

      dCtx.shadowColor = 'rgba(52, 211, 153, 0.65)';
      dCtx.shadowBlur = 10;
      dCtx.fillStyle = '#34d399';
      dCtx.font = 'bold 48px monospace';
      dCtx.fillText(ss, 366, 72);

      dCtx.shadowBlur = 0;
      dCtx.fillStyle = '#fbbf24';
      dCtx.font = 'bold 26px sans-serif';
      dCtx.fillText(ampm, 376, 114);

      dCtx.fillStyle = '#0f172a';
      dCtx.fillRect(22, 136, 468, 38);
      dCtx.fillStyle = '#bae6fd';
      dCtx.font = 'bold 21px sans-serif';
      const dateStr = `${weekNames[now.getDay()]}  ${monthNames[now.getMonth()]} ${String(now.getDate()).padStart(2, '0')}, ${now.getFullYear()}`;
      dCtx.fillText(dateStr, 36, 157);
      dCtx.fillStyle = '#38bdf8';
      dCtx.fillText('LIVE', 420, 157);

      digitalClockTex.needsUpdate = true;
    };
    updateDigitalClock(new Date());

    const digitalClockGroup = new THREE.Group();
    digitalClockGroup.position.set(clockSideX, clockWallY, clockWallZ);
    root.add(digitalClockGroup);

    const dFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.28, 0.048),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.55 })
    );
    dFrame.castShadow = true;
    digitalClockGroup.add(dFrame);

    const dTrim = new THREE.Mesh(
      new THREE.BoxGeometry(0.64, 0.24, 0.052),
      mats.chrome
    );
    digitalClockGroup.add(dTrim);

    const dDisplay = new THREE.Mesh(
      new THREE.PlaneGeometry(0.6, 0.205),
      new THREE.MeshStandardMaterial({
        map: digitalClockTex,
        emissive: 0xffffff,
        emissiveMap: digitalClockTex,
        emissiveIntensity: 0.92,
        roughness: 0.15,
      })
    );
    dDisplay.position.z = 0.028;
    digitalClockGroup.add(dDisplay);
  }

  // Creator Corner (South-East of Living Hall, clear of front door & dining wing)
  const creatorGroup = new THREE.Group();
  creatorGroup.position.set(2.15, 0.14, 3.35);
  obstacles.push({ minX: 1.92, maxX: 2.38, minZ: 3.12, maxZ: 3.58 });

  const standBlackMat = new THREE.MeshStandardMaterial({ color: 0x181c23, roughness: 0.42, metalness: 0.78 });
  const standSatinMat = new THREE.MeshStandardMaterial({ color: 0x333c4a, roughness: 0.36, metalness: 0.82 });
  const standRubberMat = new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.94, metalness: 0.04 });
  const standBrassMat = new THREE.MeshStandardMaterial({ color: 0xc2934b, roughness: 0.3, metalness: 0.86 });
  const phoneBodyMat = new THREE.MeshStandardMaterial({ color: 0x1d232d, roughness: 0.28, metalness: 0.88 });
  const phoneIslandMat = new THREE.MeshStandardMaterial({ color: 0x0f131a, roughness: 0.14, metalness: 0.65 });
  const lensGlassMat = new THREE.MeshStandardMaterial({ color: 0x0b1628, roughness: 0.06, metalness: 0.92 });

  // Tripod lower leg collar + 3 splayed folding legs with rubber feet & central spreader hub
  const lowerCollarY = 0.54;
  const spreaderHubY = 0.26;
  const footRadius = 0.235;
  const collarRing = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.055, 14), standBlackMat);
  collarRing.position.y = lowerCollarY;
  creatorGroup.add(collarRing);
  const collarKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.032, 10), standBrassMat);
  collarKnob.rotation.z = Math.PI / 2;
  collarKnob.position.set(0.05, lowerCollarY, 0);
  creatorGroup.add(collarKnob);

  const spreaderHub = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.042, 12), standSatinMat);
  spreaderHub.position.y = spreaderHubY;
  creatorGroup.add(spreaderHub);

  const legUpperGeo = new THREE.CylinderGeometry(0.013, 0.011, 1, 8);
  const legLowerGeo = new THREE.CylinderGeometry(0.01, 0.0085, 1, 8);
  const strutGeo = new THREE.CylinderGeometry(0.0055, 0.0055, 1, 6);
  const footGeo = new THREE.CylinderGeometry(0.015, 0.022, 0.028, 10);
  const legLockGeo = new THREE.CylinderGeometry(0.0165, 0.0165, 0.026, 10);

  const addTubeBetween = (
    a: THREE.Vector3,
    b: THREE.Vector3,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    parent: THREE.Object3D
  ) => {
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.scale.set(1, len, 1);
    mesh.position.copy(a).addScaledVector(dir, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    parent.add(mesh);
    return mesh;
  };

  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3 + Math.PI / 6;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const topPt = new THREE.Vector3(cos * 0.036, lowerCollarY - 0.01, sin * 0.036);
    const midPt = new THREE.Vector3(cos * (footRadius * 0.58), 0.25, sin * (footRadius * 0.58));
    const footPt = new THREE.Vector3(cos * footRadius, 0.024, sin * footRadius);
    const hubPt = new THREE.Vector3(cos * 0.032, spreaderHubY, sin * 0.032);

    const hingeLug = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.026, 0.024), standSatinMat);
    hingeLug.position.copy(topPt);
    hingeLug.rotation.y = -angle;
    creatorGroup.add(hingeLug);

    addTubeBetween(topPt, midPt, legUpperGeo, standBlackMat, creatorGroup);
    addTubeBetween(midPt, footPt, legLowerGeo, standSatinMat, creatorGroup);
    addTubeBetween(hubPt, midPt, strutGeo, standBlackMat, creatorGroup);

    const legLock = new THREE.Mesh(legLockGeo, standRubberMat);
    legLock.position.copy(midPt);
    const legDir = new THREE.Vector3().subVectors(footPt, topPt).normalize();
    legLock.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), legDir);
    creatorGroup.add(legLock);

    const footCap = new THREE.Mesh(footGeo, standRubberMat);
    footCap.position.set(footPt.x, 0.014, footPt.z);
    creatorGroup.add(footCap);
  }

  // 3-Stage Telescoping Center Column + Twist-Lock Collars
  const lowerTube = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.58, 12), standBlackMat);
  lowerTube.position.y = 0.54;
  creatorGroup.add(lowerTube);
  const bottomCap = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.02, 0.03, 12), standRubberMat);
  bottomCap.position.y = 0.24;
  creatorGroup.add(bottomCap);

  const lock1 = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.031, 0.044, 14), standRubberMat);
  lock1.position.y = 0.83;
  creatorGroup.add(lock1);
  const lock1Trim = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.008, 14), standBrassMat);
  lock1Trim.position.y = 0.848;
  creatorGroup.add(lock1Trim);

  const midTube = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.31, 12), standSatinMat);
  midTube.position.y = 0.985;
  creatorGroup.add(midTube);

  const lock2 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.038, 14), standRubberMat);
  lock2.position.y = 1.14;
  creatorGroup.add(lock2);
  const lock2Lever = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.016, 0.01), standBrassMat);
  lock2Lever.position.set(0.026, 1.14, 0);
  creatorGroup.add(lock2Lever);

  const upperTube = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 12), mats.chrome);
  upperTube.position.y = 1.21;
  creatorGroup.add(upperTube);

  // Articulated Ball-Head Gimbal Joint
  const ballBase = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.028, 14), standBlackMat);
  ballBase.position.y = 1.29;
  creatorGroup.add(ballBase);
  const ballBody = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.042, 14), standSatinMat);
  ballBody.position.y = 1.32;
  creatorGroup.add(ballBody);
  const ballKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.03, 10), standRubberMat);
  ballKnob.rotation.z = Math.PI / 2;
  ballKnob.position.set(-0.034, 1.322, 0);
  creatorGroup.add(ballKnob);
  const ballSphere = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 10), mats.chrome);
  ballSphere.position.y = 1.348;
  creatorGroup.add(ballSphere);

  let tiktokRingMat: THREE.MeshStandardMaterial | null = null;
  const hasRingLight = has('ring_light') || has('gaming_cinema_rig') || level >= 3;
  const phonePivot = new THREE.Group();
  phonePivot.position.set(0, hasRingLight ? 1.61 : 1.43, hasRingLight ? 0.02 : 0.012);
  phonePivot.rotation.x = -0.06;
  creatorGroup.add(phonePivot);

  if (has('gaming_cinema_rig')) {
    const proGoldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.22, metalness: 0.85 });
    [-0.58, 0.58].forEach((sx, idx) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 1.56, 8), proGoldMat);
      pole.position.set(sx, 0.78, -0.18);
      creatorGroup.add(pole);
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.44, 0.04),
        new THREE.MeshStandardMaterial({
          color: idx === 0 ? 0x38bdf8 : 0xf472b6,
          emissive: idx === 0 ? 0x38bdf8 : 0xf472b6,
          emissiveIntensity: 1.4,
          roughness: 0.2,
        })
      );
      panel.position.set(sx, 1.46, -0.14);
      panel.rotation.y = idx === 0 ? 0.42 : -0.42;
      creatorGroup.add(panel);
    });
  }

  if (hasRingLight) {
    // Tilt yoke bracket sitting atop ball head
    const yokeMount = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.056, 12), standBlackMat);
    yokeMount.position.set(0, 1.375, -0.01);
    creatorGroup.add(yokeMount);
    const yokeScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.02, 10), standBrassMat);
    yokeScrew.rotation.z = Math.PI / 2;
    yokeScrew.position.set(0.032, 1.378, -0.01);
    creatorGroup.add(yokeScrew);

    // Outer dark bezel housing resting flush on yokeMount (bottom rim ~1.39)
    const ringCenterY = 1.635;
    const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(0.218, 0.034, 12, 32), standBlackMat);
    ringOuter.scale.z = 0.72;
    ringOuter.position.set(0, ringCenterY, -0.016);
    creatorGroup.add(ringOuter);

    const ringInnerTrim = new THREE.Mesh(new THREE.TorusGeometry(0.184, 0.007, 8, 32), mats.chrome);
    ringInnerTrim.position.set(0, ringCenterY, 0.004);
    creatorGroup.add(ringInnerTrim);

    tiktokRingMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfef08a,
      emissiveIntensity: 1.2,
      roughness: 0.22,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.214, 0.025, 12, 32), tiktokRingMat);
    ring.position.set(0, ringCenterY, 0.006);
    creatorGroup.add(ring);

    const rearPod = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.064, 0.032), standBlackMat);
    rearPod.position.set(0, 1.43, -0.038);
    creatorGroup.add(rearPod);

    // Curved flexible gooseneck arm rising from bottom inside edge of ring to phone clamp
    const neckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.445, -0.014),
      new THREE.Vector3(0, 1.495, -0.036),
      new THREE.Vector3(0, 1.565, -0.028),
      new THREE.Vector3(0, 1.608, -0.002),
    ]);
    const neckMesh = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 12, 0.0085, 8, false), standRubberMat);
    creatorGroup.add(neckMesh);

    // Draped USB power cable from bottom of rear pod + inline remote control box
    const cableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.016, 1.4, -0.042),
      new THREE.Vector3(0.044, 1.24, -0.046),
      new THREE.Vector3(0.038, 1.0, -0.038),
      new THREE.Vector3(0.052, 0.74, -0.032),
      new THREE.Vector3(0.04, 0.56, -0.022),
    ]);
    const cableMesh = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 14, 0.0042, 6, false), standRubberMat);
    creatorGroup.add(cableMesh);

    const remoteBox = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.068, 0.016), standBlackMat);
    remoteBox.position.set(0.048, 0.84, -0.034);
    creatorGroup.add(remoteBox);
    const remoteLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.0045, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    remoteLed.position.set(0.048, 0.858, -0.024);
    creatorGroup.add(remoteLed);
  } else {
    // Compact riser stem straight into clamp when ring light not yet bought
    const shortNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.011, 0.075, 10), standBlackMat);
    shortNeck.position.set(0, 1.375, 0.006);
    creatorGroup.add(shortNeck);
  }

  // Spring-Loaded Smartphone Clamp Cradle
  const clampBack = new THREE.Mesh(new THREE.BoxGeometry(0.146, 0.056, 0.016), standBlackMat);
  clampBack.position.set(0, 0, -0.014);
  phonePivot.add(clampBack);
  const clampKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.018, 10), standBrassMat);
  clampKnob.rotation.x = Math.PI / 2;
  clampKnob.position.set(0, 0, -0.028);
  phonePivot.add(clampKnob);

  [-0.066, 0.066].forEach((jx) => {
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.052, 0.03), standBlackMat);
    jaw.position.set(jx, 0, -0.002);
    phonePivot.add(jaw);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.046, 0.022), standRubberMat);
    grip.position.set(jx > 0 ? jx - 0.008 : jx + 0.008, 0, 0.001);
    phonePivot.add(grip);
  });
  const clampShoe = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.012, 0.02), standSatinMat);
  clampShoe.position.set(0, 0.122, -0.002);
  phonePivot.add(clampShoe);

  // Detailed Smartphone (titanium bezel, live preview canvas screen, side buttons, triple rear camera)
  const phoneBody = new THREE.Mesh(new THREE.BoxGeometry(0.116, 0.214, 0.014), phoneBodyMat);
  phonePivot.add(phoneBody);
  const phoneFrame = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.218, 0.01), standBrassMat);
  phonePivot.add(phoneFrame);

  // Side volume & power buttons
  const volUp = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.028, 0.005), mats.chrome);
  volUp.position.set(-0.061, 0.042, 0);
  phonePivot.add(volUp);
  const volDown = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.028, 0.005), mats.chrome);
  volDown.position.set(-0.061, 0.008, 0);
  phonePivot.add(volDown);
  const pwrBtn = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.036, 0.005), mats.chrome);
  pwrBtn.position.set(0.061, 0.03, 0);
  phonePivot.add(pwrBtn);

  // Procedural live recording screen CanvasTexture
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 128;
  screenCanvas.height = 224;
  const sctx = screenCanvas.getContext('2d');
  if (sctx) {
    const grad = sctx.createLinearGradient(0, 0, 0, 224);
    grad.addColorStop(0, '#1e293b');
    grad.addColorStop(0.55, '#3b2e4a');
    grad.addColorStop(1, '#151b26');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 128, 224);

    // Subtle soft bokeh & studio preview glow
    const glow = sctx.createRadialGradient(64, 96, 8, 64, 96, 72);
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.34)');
    glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
    sctx.fillStyle = glow;
    sctx.fillRect(0, 0, 128, 224);

    // Stylized silhouette subject inside framing guide
    sctx.fillStyle = 'rgba(226, 232, 240, 0.24)';
    sctx.beginPath();
    sctx.arc(64, 88, 20, 0, Math.PI * 2);
    sctx.fill();
    sctx.beginPath();
    sctx.ellipse(64, 152, 34, 42, 0, Math.PI, Math.PI * 2);
    sctx.fill();

    // Framing brackets
    sctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    sctx.lineWidth = 2;
    const drawCorner = (x: number, y: number, dx: number, dy: number) => {
      sctx.beginPath();
      sctx.moveTo(x + dx * 12, y);
      sctx.lineTo(x, y);
      sctx.lineTo(x, y + dy * 12);
      sctx.stroke();
    };
    drawCorner(14, 34, 1, 1);
    drawCorner(114, 34, -1, 1);
    drawCorner(14, 166, 1, -1);
    drawCorner(114, 166, -1, -1);

    // Top REC badge + timer
    sctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
    sctx.fillRect(28, 12, 72, 16);
    sctx.fillStyle = '#ef4444';
    sctx.beginPath();
    sctx.arc(40, 20, 4, 0, Math.PI * 2);
    sctx.fill();
    sctx.fillStyle = '#f8fafc';
    sctx.font = 'bold 10px sans-serif';
    sctx.fillText('REC 00:14', 48, 23.5);

    // Bottom camera shutter ring + bar
    sctx.strokeStyle = '#ffffff';
    sctx.lineWidth = 3;
    sctx.beginPath();
    sctx.arc(64, 194, 14, 0, Math.PI * 2);
    sctx.stroke();
    sctx.fillStyle = '#ef4444';
    sctx.beginPath();
    sctx.arc(64, 194, 9, 0, Math.PI * 2);
    sctx.fill();

    // Dynamic notch pill at very top
    sctx.fillStyle = '#090c12';
    sctx.fillRect(46, 2, 36, 7);
  }
  const phoneScreenTex = new THREE.CanvasTexture(screenCanvas);
  phoneScreenTex.colorSpace = THREE.SRGBColorSpace;
  const phoneScreenMat = new THREE.MeshStandardMaterial({
    map: phoneScreenTex,
    emissive: 0xffffff,
    emissiveMap: phoneScreenTex,
    emissiveIntensity: 0.52,
    roughness: 0.12,
    metalness: 0.15,
  });
  const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.104, 0.2), phoneScreenMat);
  phoneScreen.position.z = 0.0076;
  phonePivot.add(phoneScreen);

  // Rear triple-camera island + lenses + LED flash
  const camIsland = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.056, 0.008), phoneIslandMat);
  camIsland.position.set(-0.022, 0.068, -0.009);
  phonePivot.add(camIsland);

  const lensRingGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.006, 12);
  const lensCoreGeo = new THREE.CylinderGeometry(0.0075, 0.0075, 0.007, 10);
  [
    [-0.034, 0.08],
    [-0.034, 0.054],
    [-0.011, 0.067],
  ].forEach(([lx, ly]) => {
    const lRing = new THREE.Mesh(lensRingGeo, mats.chrome);
    lRing.rotation.x = Math.PI / 2;
    lRing.position.set(lx, ly, -0.012);
    phonePivot.add(lRing);
    const lCore = new THREE.Mesh(lensCoreGeo, lensGlassMat);
    lCore.rotation.x = Math.PI / 2;
    lCore.position.set(lx, ly, -0.0125);
    phonePivot.add(lCore);
  });
  const flashDot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0045, 0.0045, 0.005, 8),
    new THREE.MeshBasicMaterial({ color: 0xfef9c3 })
  );
  flashDot.rotation.x = Math.PI / 2;
  flashDot.position.set(-0.011, 0.083, -0.011);
  phonePivot.add(flashDot);

  root.add(creatorGroup);

  const tiktokSparkles = new THREE.Group();
  tiktokSparkles.position.set(2.15, 1.15, 2.45);
  const spPinkMat = new THREE.MeshBasicMaterial({ color: 0xf472b6 });
  const spGoldMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  [
    [-0.55, 0.42, 0.15, true],
    [0.58, 0.35, -0.1, false],
    [-0.48, -0.18, 0.25, false],
    [0.52, -0.22, 0.18, true],
    [0.0, 0.65, -0.15, true],
    [-0.32, 0.55, -0.2, false],
  ].forEach(([sx, sy, sz, isPink]) => {
    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.055, 0),
      (isPink as boolean) ? spPinkMat : spGoldMat
    );
    star.position.set(sx as number, sy as number, sz as number);
    tiktokSparkles.add(star);
  });
  tiktokSparkles.visible = false;
  root.add(tiktokSparkles);

  // Realistic Parked Upright Cyclone Vacuum Cleaner (hidden while Purnima is actively vacuuming!)
  const parkedVacRig = createRealisticVacuumModel(
    has('vacuum_cleaner') ? 0x06b6d4 : 0x0ea5e9,
    true
  );
  const parkedVacuum = parkedVacRig.group;
  parkedVacuum.position.set(1.18, 0.14, 3.58);
  obstacles.push({ minX: 0.96, maxX: 1.4, minZ: 3.36, maxZ: 3.8 });
  root.add(parkedVacuum);

  if (has('decorations') || level >= 4) {
    const potPlant = new THREE.Group();
    potPlant.position.set(6.22, 0.14, 3.55);
    obstacles.push({ minX: 5.88, maxX: 6.56, minZ: 3.21, maxZ: 3.89 });
    const pVase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.45, 12), mats.ceramicWhite);
    pVase.position.y = 0.225;
    potPlant.add(pVase);
    const foliage = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.8 })
    );
    foliage.position.y = 0.65;
    potPlant.add(foliage);
    root.add(potPlant);
  }

  if (has('fountain_chandelier')) {
    const chandGrp = new THREE.Group();
    chandGrp.position.set(-0.15, 3.32, -2.15);
    const chGold = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.18, metalness: 0.9 });
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0xfef08a,
      emissiveIntensity: 1.35,
      roughness: 0.08,
      metalness: 0.4,
    });
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.48, 8), chGold);
    rod.position.y = 0.24;
    chandGrp.add(rod);
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.026, 8, 24), chGold);
    ring1.rotation.x = Math.PI / 2;
    chandGrp.add(ring1);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.022, 8, 20), chGold);
    ring2.rotation.x = Math.PI / 2;
    ring2.position.y = -0.24;
    chandGrp.add(ring2);
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), crystalMat);
      bulb.position.set(Math.cos(ang) * 0.56, -0.06, Math.sin(ang) * 0.56);
      chandGrp.add(bulb);
      if (i % 2 === 0) {
        const drop = new THREE.Mesh(new THREE.OctahedronGeometry(0.065), crystalMat);
        drop.position.set(Math.cos(ang) * 0.32, -0.34, Math.sin(ang) * 0.32);
        chandGrp.add(drop);
      }
    }
    const chGlow = new THREE.PointLight(0xfef08a, 1.5, 9.5, 1.6);
    chGlow.position.set(0, -0.25, 0);
    chandGrp.add(chGlow);
    indoorLights.push(chGlow);
    root.add(chandGrp);
  }

  // 10. PETS, AQUARIUM, REALISTIC DOGHOUSE & DELUXE PET PLAY TOWER (pre-built & visibility-toggled to avoid hangs)
  const hasRoyalReef = has('aquarium_reef_royal');
  const aquarium = createAquariumModel(hasRoyalReef || level >= 4);
  aquarium.group.position.set(-2.35, 0.14, -4.72);
  aquarium.group.visible = has('aquarium_fish') || hasRoyalReef;
  if (hasRoyalReef) {
    const reefGlow = new THREE.PointLight(0xc084fc, 1.65, 5.2, 1.7);
    reefGlow.position.set(0, 1.25, 0.25);
    aquarium.group.add(reefGlow);
    indoorLights.push(reefGlow);
  }
  root.add(aquarium.group);
  const aquariumObstacle: ObstacleBox = { minX: -2.88, maxX: -1.82, minZ: -5.04, maxZ: -4.4 };

  const cat = createCatModel('classic');
  cat.group.position.set(-1.22, 0.14, -0.25);
  cat.group.visible = has('cat');
  root.add(cat.group);

  const diamondCat = createCatModel('persian');
  diamondCat.group.position.set(-0.55, 0.14, -0.65);
  diamondCat.group.visible = has('cat_persian_white');
  root.add(diamondCat.group);

  const catFeeding = createPetFeedingStationModel('cat');
  catFeeding.group.position.set(-1.22, 0.14, 0.16);
  catFeeding.group.visible = has('cat') || has('cat_persian_white');
  root.add(catFeeding.group);

  const dog = createDogModel('classic');
  dog.group.position.set(-4.65, 0, 7.45);
  dog.group.visible = has('dog');
  root.add(dog.group);

  const diamondDog = createDogModel('pomeranian');
  diamondDog.group.position.set(-3.75, 0, 7.25);
  diamondDog.group.visible = has('dog_fluffy_pom');
  root.add(diamondDog.group);

  const dogFeeding = createPetFeedingStationModel('dog');
  dogFeeding.group.position.set(-4.65, 0, 7.95);
  dogFeeding.group.visible = has('dog') || has('dog_fluffy_pom');
  root.add(dogFeeding.group);

  // Detailed Timber Doghouse + Cushioned Interior + Bruno Nameplate + Steel Water Bowl
  const dogHouse = new THREE.Group();
  dogHouse.position.set(-5.6, 0, 7.2);
  dogHouse.visible = has('dog');
  const dogHouseObstacle: ObstacleBox = { minX: -6.22, maxX: -4.98, minZ: 6.55, maxZ: 7.85 };

  const dhPlankFloor = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.08, 1.32), mats.woodDark);
  dhPlankFloor.position.y = 0.04;
  dhPlankFloor.castShadow = true;
  dhPlankFloor.receiveShadow = true;
  dogHouse.add(dhPlankFloor);

  const dhWallMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.72 });
  const dhInteriorMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });
  const dhTrimMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55 });
  const dhCushionMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.85 });

  [-0.52, 0.52].forEach((sx) => {
    const sWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 1.14), dhWallMat);
    sWall.position.set(sx, 0.44, 0);
    sWall.castShadow = true;
    dogHouse.add(sWall);
  });
  const dhBackWall = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.72, 0.08), dhWallMat);
  dhBackWall.position.set(0, 0.44, -0.53);
  dhBackWall.castShadow = true;
  dogHouse.add(dhBackWall);

  // Front facade flanking doorway
  [-0.38, 0.38].forEach((fx) => {
    const fCol = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.72, 0.08), dhWallMat);
    fCol.position.set(fx, 0.44, 0.53);
    fCol.castShadow = true;
    dogHouse.add(fCol);
  });
  const dhHeader = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.08), dhWallMat);
  dhHeader.position.set(0, 0.69, 0.53);
  dogHouse.add(dhHeader);

  // Dark recessed doorway interior & cushioned bed inside
  const dhDarkCave = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.62, 0.96), dhInteriorMat);
  dhDarkCave.position.set(0, 0.39, -0.02);
  dogHouse.add(dhDarkCave);
  const dhBedCushion = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.09, 0.76), dhCushionMat);
  dhBedCushion.position.set(0, 0.125, -0.02);
  dogHouse.add(dhBedCushion);

  // Doorway timber trim & pitched gable roof
  [-0.21, 0.21].forEach((tx) => {
    const dPost = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.56, 0.1), dhTrimMat);
    dPost.position.set(tx, 0.36, 0.535);
    dogHouse.add(dPost);
  });
  const dArch = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.05, 0.1), dhTrimMat);
  dArch.position.set(0, 0.62, 0.535);
  dogHouse.add(dArch);

  // Pitched Gable Roof Panels + Ridge Beam
  [-1, 1].forEach((side) => {
    const rPanel = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.07, 1.38), mats.roofTile);
    rPanel.position.set(side * 0.34, 0.98, 0);
    rPanel.rotation.z = -side * 0.64;
    rPanel.castShadow = true;
    dogHouse.add(rPanel);
  });
  const dhRidge = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.4, 8), dhTrimMat);
  dhRidge.rotation.x = Math.PI / 2;
  dhRidge.position.set(0, 1.22, 0);
  dogHouse.add(dhRidge);

  // Brass "BRUNO" Nameplate on Gable Front
  const dogSignCanvas = document.createElement('canvas');
  dogSignCanvas.width = 128;
  dogSignCanvas.height = 48;
  const dsCtx = dogSignCanvas.getContext('2d');
  if (dsCtx) {
    dsCtx.fillStyle = '#451a03';
    dsCtx.fillRect(0, 0, 128, 48);
    dsCtx.strokeStyle = '#facc15';
    dsCtx.lineWidth = 4;
    dsCtx.strokeRect(3, 3, 122, 42);
    dsCtx.fillStyle = '#fef3c7';
    dsCtx.font = 'bold 22px sans-serif';
    dsCtx.textAlign = 'center';
    dsCtx.textBaseline = 'middle';
    dsCtx.fillText('BRUNO', 64, 25);
  }
  const dogSignTex = new THREE.CanvasTexture(dogSignCanvas);
  dogSignTex.colorSpace = THREE.SRGBColorSpace;
  const dhPlaque = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.14, 0.03),
    new THREE.MeshStandardMaterial({ map: dogSignTex, roughness: 0.35 })
  );
  dhPlaque.position.set(0, 0.88, 0.58);
  dogHouse.add(dhPlaque);
  root.add(dogHouse);

  // Deluxe Pet Play Tower & Feeding Bowls (Living Room West Corner when 'pet_accessories' owned)
  const petTower = createPetPlayTowerModel();
  petTower.group.position.set(-2.62, 0.14, -0.55);
  petTower.group.rotation.y = Math.PI / 2;
  petTower.group.visible = has('pet_accessories');
  root.add(petTower.group);
  const petTowerObstacle: ObstacleBox = { minX: -3.02, maxX: -2.26, minZ: -0.94, maxZ: -0.16 };

  // 11. DRIVEWAY CARS, POOL & GARDEN
  const carColor = level >= 5 ? 0xf59e0b : level >= 4 ? 0x0ea5e9 : has('car') ? 0x2563eb : 0xef4444;
  const drivewayCar: CarRig = createCarModel(carColor, level >= 4 || has('car'));
  drivewayCar.group.position.set(7.4, 0, 7.6);
  root.add(drivewayCar.group);

  if (level === 5) {
    const secondCar = createCarModel(0xf8fafc, true);
    secondCar.group.position.set(9.9, 0, 7.6);
    root.add(secondCar.group);
    obstacles.push({ minX: 9.05, maxX: 10.75, minZ: 5.55, maxZ: 9.65 });
  }

  if (level >= 4) {
    const fountain = new THREE.Group();
    fountain.position.set(3.1, 0, 8.2);
    obstacles.push({ minX: 1.8, maxX: 4.4, minZ: 6.9, maxZ: 9.5 });
    const fBase = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.3, 0.35, 16), mats.ceramicWhite);
    fBase.position.y = 0.175;
    fountain.add(fBase);
    const fWater = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.12, 16), mats.waterPool);
    fWater.position.y = 0.32;
    fountain.add(fWater);
    const fPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.88, 12), mats.ceramicWhite);
    fPillar.position.y = 0.65;
    fountain.add(fPillar);
    root.add(fountain);
  }

  if (level === 5) {
    const poolGroup = new THREE.Group();
    poolGroup.position.set(-8.8, 0.02, 7.8);
    const poolDeck = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.08, 4.2),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 })
    );
    poolDeck.receiveShadow = true;
    poolGroup.add(poolDeck);
    const poolWater = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.09, 3.2), mats.waterPool);
    poolWater.position.y = 0.02;
    poolGroup.add(poolWater);
    root.add(poolGroup);
  }

  // Interactive 6-Plot Vegetable & Flower Beds (Vegetables, Fruits & Puja Blooms)
  const gardenBed = createInteractiveGardenBed();
  gardenBed.group.position.set(3.2, 0, 6.25);
  root.add(gardenBed.group);

  // Detailed Realistic Roadside Postbox Beside the Front Garden Gate + Stepping Stones + Flower Planters
  const postboxGroup = new THREE.Group();
  postboxGroup.position.set(1.66, 0, 10.18);
  obstacles.push({ minX: 1.44, maxX: 1.88, minZ: 9.96, maxZ: 10.38 });

  const pbStoneMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.82 });
  const pbWoodMat = mats.woodDark;
  const pbBodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xb91c1c,
    roughness: 0.24,
    metalness: 0.35,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
  });
  const pbDarkInnerMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 });
  const pbBrassMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.85 });
  const pbFlagMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 });

  // Stone footing collar & sturdy wooden post with diagonal support bracket
  const pbFooting = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.24), pbStoneMat);
  pbFooting.position.y = 0.07;
  pbFooting.castShadow = true;
  postboxGroup.add(pbFooting);

  const pbPost = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.06, 0.11), pbWoodMat);
  pbPost.position.y = 0.56;
  pbPost.castShadow = true;
  postboxGroup.add(pbPost);

  const pbPlateArm = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.045, 0.42), pbWoodMat);
  pbPlateArm.position.set(0, 1.09, 0.04);
  postboxGroup.add(pbPlateArm);

  const pbBrace = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.26, 0.055), pbWoodMat);
  pbBrace.position.set(0, 0.97, 0.14);
  pbBrace.rotation.x = 0.75;
  postboxGroup.add(pbBrace);

  // Lower newspaper cubby tube with rolled newspaper
  const pbTube = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.13, 0.36), pbDarkInnerMat);
  pbTube.position.set(0, 0.96, 0.03);
  postboxGroup.add(pbTube);
  const pbNewspaper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.34, 10),
    mats.ceramicWhite
  );
  pbNewspaper.rotation.x = Math.PI / 2;
  pbNewspaper.position.set(0, 0.96, 0.08);
  postboxGroup.add(pbNewspaper);
  const pbPaperRibbon = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.03, 10), pbFlagMat);
  pbPaperRibbon.rotation.x = Math.PI / 2;
  pbPaperRibbon.position.set(0, 0.96, 0.12);
  postboxGroup.add(pbPaperRibbon);

  // Classic arched-top mailbox body
  const pbLowerBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.15, 0.44), pbBodyMat);
  pbLowerBox.position.set(0, 1.19, 0.04);
  pbLowerBox.castShadow = true;
  postboxGroup.add(pbLowerBox);

  const pbArchGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.44, 18, 1, false, 0, Math.PI);
  pbArchGeo.rotateZ(Math.PI / 2);
  pbArchGeo.rotateY(Math.PI / 2);
  const pbArchTop = new THREE.Mesh(pbArchGeo, pbBodyMat);
  pbArchTop.position.set(0, 1.265, 0.04);
  pbArchTop.castShadow = true;
  postboxGroup.add(pbArchTop);

  // Back wall cap & front hinged drop-door with brass knob, mail slot & letter envelope peeking out
  const pbFrontDoor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.025), pbBodyMat);
  pbFrontDoor.position.set(0, 1.24, 0.265);
  pbFrontDoor.rotation.x = 0.06;
  postboxGroup.add(pbFrontDoor);

  const pbSlot = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.026, 0.032), pbDarkInnerMat);
  pbSlot.position.set(0, 1.29, 0.27);
  postboxGroup.add(pbSlot);

  const pbEnvelope = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.014, 0.08), mats.ceramicWhite);
  pbEnvelope.position.set(0, 1.29, 0.295);
  pbEnvelope.rotation.x = 0.08;
  postboxGroup.add(pbEnvelope);

  const pbKnob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), pbBrassMat);
  pbKnob.position.set(0, 1.21, 0.285);
  postboxGroup.add(pbKnob);

  // House number plaque ("108") & "POST" nameplate texture
  const pbPlaqueCanvas = document.createElement('canvas');
  pbPlaqueCanvas.width = 128;
  pbPlaqueCanvas.height = 64;
  const pbCtx = pbPlaqueCanvas.getContext('2d');
  if (pbCtx) {
    pbCtx.fillStyle = '#0f172a';
    pbCtx.fillRect(0, 0, 128, 64);
    pbCtx.strokeStyle = '#fbbf24';
    pbCtx.lineWidth = 4;
    pbCtx.strokeRect(4, 4, 120, 56);
    pbCtx.fillStyle = '#fef3c7';
    pbCtx.font = 'bold 34px Georgia, serif';
    pbCtx.textAlign = 'center';
    pbCtx.textBaseline = 'middle';
    pbCtx.fillText('108', 64, 33);
  }
  const pbPlaqueTex = new THREE.CanvasTexture(pbPlaqueCanvas);
  pbPlaqueTex.colorSpace = THREE.SRGBColorSpace;
  const pbNumberPlaque = new THREE.Mesh(
    new THREE.PlaneGeometry(0.14, 0.07),
    new THREE.MeshStandardMaterial({ map: pbPlaqueTex, roughness: 0.35 })
  );
  pbNumberPlaque.position.set(0, 0.78, 0.06);
  postboxGroup.add(pbNumberPlaque);

  // Side red signal flag & mounting bracket
  const pbFlagArm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 6), mats.chrome);
  pbFlagArm.position.set(0.155, 1.28, 0.06);
  postboxGroup.add(pbFlagArm);
  const pbFlagHead = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.065, 0.095), pbFlagMat);
  pbFlagHead.position.set(0.155, 1.37, 0.025);
  postboxGroup.add(pbFlagHead);

  root.add(postboxGroup);

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 });
  for (let s = 0; s < 4; s++) {
    const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.028, 10), stoneMat);
    stone.position.set(s % 2 === 0 ? -0.18 : 0.18, 0.036, bounds.maxZ + 1.08 + s * 0.92);
    stone.receiveShadow = true;
    root.add(stone);
  }
  [-1.55, 1.55].forEach((fx) => {
    const planter = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.28, 0.35), mats.woodDark);
    planter.position.set(fx, 0.14, bounds.maxZ + 0.45);
    root.add(planter);
    [0xf43f5e, 0xfacc15, 0xa855f7].forEach((fc, idx) => {
      const bloom = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 8, 8),
        new THREE.MeshStandardMaterial({ color: fc, roughness: 0.7 })
      );
      bloom.position.set(fx - 0.18 + idx * 0.18, 0.34, bounds.maxZ + 0.45);
      root.add(bloom);
    });
  });

  // Front paved sidewalk segmented cleanly around T-junction mouths & Airport Terminal drive
  const shopPatioMat = new THREE.MeshStandardMaterial({
    color: 0x82513e,
    roughness: 0.88,
    metalness: 0.02,
  });

  const addNorthSidewalkSpan = (x1: number, x2: number) => {
    const len = x2 - x1;
    if (len < 0.5) return;
    const segTex = mats.sidewalkPaver.map ? mats.sidewalkPaver.map.clone() : null;
    if (segTex) {
      segTex.repeat.set(Math.max(1, Math.round(len * 0.5)), 1);
      segTex.needsUpdate = true;
    }
    const segMat = new THREE.MeshStandardMaterial({
      color: segTex ? 0xffffff : 0x82513e,
      map: segTex ?? undefined,
      roughness: 0.88,
      metalness: 0.02,
    });
    segMat.userData.snowRole = 'sidewalk';
    const seg = new THREE.Mesh(new THREE.BoxGeometry(len, 0.044, 1.35), segMat);
    seg.position.set((x1 + x2) * 0.5, 0.022, 10.28);
    seg.receiveShadow = true;
    root.add(seg);
  };

  [
    [-186.2, -172.4],
    [-165.6, -71.2],
    [-61.2, 36.0],
    [48.5, 102.2],
    [110.5, 117.5],
    [154.5, 270.8],
  ].forEach(([sx1, sx2]) => addNorthSidewalkSpan(sx1, sx2));

  // 12. REALISTIC 3D NEIGHBORHOOD SHOP ("DREAM MART") RIGHT BESIDE HOUSE (x: -15.6, z: 4.6)
  const shopGroup = new THREE.Group();
  shopGroup.position.set(-15.6, 0, 4.6);
  root.add(shopGroup);

  const shopFloorMesh = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.14, 5.1), mats.tileFloor);
  shopFloorMesh.position.set(0, 0.07, 0);
  shopFloorMesh.receiveShadow = true;
  shopGroup.add(shopFloorMesh);

  const shopPatio = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.04, 2.8), shopPatioMat);
  shopPatio.position.set(0, 0.02, 3.9);
  shopPatio.receiveShadow = true;
  shopGroup.add(shopPatio);

  const shopWallMat = new THREE.MeshStandardMaterial({ color: 0xf5b96b, roughness: 0.76 });
  const shopAccentMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.45 });
  const shopShelfMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 });

  // Shop North, West & East exterior walls
  const shopBackWall = new THREE.Mesh(new THREE.BoxGeometry(5.5, 3.05, 0.22), shopWallMat);
  shopBackWall.position.set(0, 1.6, -2.45);
  shopBackWall.castShadow = true;
  shopGroup.add(shopBackWall);

  const shopWestWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.05, 5.1), shopWallMat);
  shopWestWall.position.set(-2.65, 1.6, 0);
  shopWestWall.castShadow = true;
  shopGroup.add(shopWestWall);

  const shopEastWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.05, 5.1), shopWallMat);
  shopEastWall.position.set(2.65, 1.6, 0);
  shopEastWall.castShadow = true;
  shopGroup.add(shopEastWall);

  // Shop Terracotta Storefront Lower Wainscot & Panoramic Display Windows with Open Double Doors
  [-1.88, 1.88].forEach((wx) => {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.72, 0.22), shopAccentMat);
    skirt.position.set(wx, 0.44, 2.45);
    skirt.castShadow = true;
    shopGroup.add(skirt);

    const glassPane = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.72, 0.06), mats.glass);
    glassPane.position.set(wx, 1.66, 2.45);
    shopGroup.add(glassPane);
  });

  const shopHeaderWall = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.68, 0.28), shopAccentMat);
  shopHeaderWall.position.set(0, 2.86, 2.48);
  shopHeaderWall.castShadow = true;
  shopGroup.add(shopHeaderWall);

  // Hinged glass doors held welcomingly open at shop entrance
  [-1.08, 1.08].forEach((dx) => {
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.25, 0.92), mats.glass);
    doorLeaf.position.set(dx, 1.26, 2.85);
    shopGroup.add(doorLeaf);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.3, 0.09), mats.chrome);
    frame.position.set(dx, 1.28, 2.45);
    shopGroup.add(frame);
  });

  // Striped Red & Cream Storefront Awning
  const awningNum = 9;
  for (let i = 0; i < awningNum; i++) {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.12, 1.35),
      new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? 0xdc2626 : 0xfef3c7,
        roughness: 0.6,
      })
    );
    stripe.position.set(-2.48 + i * 0.62, 2.42, 3.05);
    stripe.rotation.x = 0.28;
    stripe.castShadow = true;
    shopGroup.add(stripe);
  }

  // Shop Roof Slab + Painted Cornice
  const shopRoof = new THREE.Mesh(
    new THREE.BoxGeometry(5.85, 0.22, 5.45),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72 })
  );
  shopRoof.position.set(0, 3.25, 0);
  shopRoof.castShadow = true;
  shopGroup.add(shopRoof);

  // CanvasTexture Signboard: DREAM MART · GROCERIES & MALL
  const shopSignCanvas = document.createElement('canvas');
  shopSignCanvas.width = 512;
  shopSignCanvas.height = 128;
  const sCtx = shopSignCanvas.getContext('2d');
  if (sCtx) {
    const grad = sCtx.createLinearGradient(0, 0, 512, 128);
    grad.addColorStop(0, '#7c2d12');
    grad.addColorStop(1, '#c2410c');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 512, 128);
    sCtx.strokeStyle = '#fde68a';
    sCtx.lineWidth = 6;
    sCtx.strokeRect(8, 8, 496, 112);
    sCtx.fillStyle = '#fef08a';
    sCtx.font = 'bold 48px sans-serif';
    sCtx.textAlign = 'center';
    sCtx.fillText('DREAM MART', 256, 62);
    sCtx.fillStyle = '#ffffff';
    sCtx.font = 'bold 22px sans-serif';
    sCtx.fillText('GROCERIES • APPLIANCES • PETS', 256, 98);
  }
  const shopSignTex = new THREE.CanvasTexture(shopSignCanvas);
  const shopSignMat = new THREE.MeshStandardMaterial({
    map: shopSignTex,
    emissive: 0xfff7ed,
    emissiveMap: shopSignTex,
    emissiveIntensity: 0,
    roughness: 0.3,
  });
  const shopSignMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 0.85),
    shopSignMat
  );
  shopSignMesh.position.set(0, 3.05, 2.66);
  shopGroup.add(shopSignMesh);
  // Wall-mounted bulbs inside Dream Mart Shop (North, West & East interior walls)
  addWallSconce(0, 2.38, -2.33, 0, shopGroup);
  addWallSconce(-2.53, 2.38, 1.15, Math.PI / 2, shopGroup);
  addWallSconce(2.53, 2.38, -0.55, -Math.PI / 2, shopGroup);

  // Outdoor Wooden Fruit & Vegetable Produce Crates flanking entrance
  const produceColors = [0xef4444, 0xf97316, 0xfacc15, 0x22c55e, 0xa855f7];
  [-1.92, 1.92].forEach((cx, sideIdx) => {
    const crateStand = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.65, 0.72), shopShelfMat);
    crateStand.position.set(cx, 0.38, 3.18);
    crateStand.castShadow = true;
    shopGroup.add(crateStand);
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 4; col++) {
        const fruit = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 8, 8),
          new THREE.MeshStandardMaterial({
            color: produceColors[(sideIdx * 2 + row + col) % produceColors.length],
            roughness: 0.45,
          })
        );
        fruit.position.set(cx - 0.42 + col * 0.28, 0.76 + row * 0.08, 3.04 + row * 0.25);
        shopGroup.add(fruit);
      }
    }
  });

  // Shop Interior Stocked Shelves, Cold Beverage Fridge & Checkout Counter
  const backRack = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.1, 0.56), shopShelfMat);
  backRack.position.set(0, 1.15, -1.95);
  backRack.castShadow = true;
  shopGroup.add(backRack);

  const boxPalette = [0xf43f5e, 0x3b82f6, 0xfacc15, 0x22c55e, 0xf97316, 0x06b6d4];
  for (let shelf = 0; shelf < 3; shelf++) {
    for (let item = 0; item < 8; item++) {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.34, 0.26),
        new THREE.MeshStandardMaterial({
          color: boxPalette[(shelf * 3 + item) % boxPalette.length],
          roughness: 0.48,
        })
      );
      box.position.set(-1.75 + item * 0.5, 0.68 + shelf * 0.58, -1.78);
      shopGroup.add(box);
    }
  }

  // Cold Beverage Fridge on West Wall
  const shopFridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 2.05, 1.45),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.2 })
  );
  shopFridge.position.set(-2.12, 1.16, -0.15);
  shopFridge.castShadow = true;
  shopGroup.add(shopFridge);
  const fridgeDoorGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.18, 1.55),
    new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.6,
      roughness: 0.15,
    })
  );
  fridgeDoorGlow.rotation.y = Math.PI / 2;
  fridgeDoorGlow.position.set(-1.76, 1.22, -0.15);
  shopGroup.add(fridgeDoorGlow);

  // Checkout Counter + POS Monitor on East Side
  const checkoutCounter = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.94, 1.75), mats.woodLight);
  checkoutCounter.position.set(1.75, 0.61, 0.35);
  checkoutCounter.castShadow = true;
  shopGroup.add(checkoutCounter);
  const posMonitor = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.32, 0.42),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x0ea5e9, emissiveIntensity: 0.5 })
  );
  posMonitor.position.set(1.72, 1.26, 0.35);
  shopGroup.add(posMonitor);

  // Solid perimeter walls & counters inside Dream Mart Shop (front entrance at x: -16.65..-14.55 remains walk-in!)
  obstacles.push(
    { minX: -18.45, maxX: -12.75, minZ: 1.9, maxZ: 3.15 },
    { minX: -18.45, maxX: -17.05, minZ: 2.0, maxZ: 7.45 },
    { minX: -14.45, maxX: -12.75, minZ: 2.0, maxZ: 7.45 },
    { minX: -18.45, maxX: -16.65, minZ: 6.85, maxZ: 8.25 },
    { minX: -14.55, maxX: -12.75, minZ: 6.85, maxZ: 8.25 },
    { minX: -18.2, maxX: -16.84, minZ: 8.0, maxZ: 8.76 },
    { minX: -14.36, maxX: -13.0, minZ: 8.0, maxZ: 8.76 }
  );

  // 13. REALISTIC 3D SKYLINE OFFICE BUILDING & UMESH'S LAPTOP WORKSPACE (x: 18.5, z: 4.2)
  const officeGroup = new THREE.Group();
  officeGroup.position.set(18.5, 0, 4.2);
  root.add(officeGroup);

  // Office Parking Bay connected flush to main road curb (world x: 18.5, z: 6.65..10.98)
  const officeParking = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.026, 4.33), drivewayMat);
  officeParking.position.set(0, 0.013, 4.615);
  officeParking.receiveShadow = true;
  officeGroup.add(officeParking);

  // White painted parking lines + rubber wheel stop
  const lineMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.7,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  [-1.35, 1.35].forEach((lx) => {
    const pLine = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.012, 3.6), lineMat);
    pLine.position.set(lx, 0.034, 4.9);
    officeGroup.add(pLine);
  });
  const wheelStop = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 0.11, 0.18),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 })
  );
  wheelStop.position.set(0, 0.08, 3.08);
  officeGroup.add(wheelStop);

  // Corporate Slate & Glass Architectural Shell
  const officeFloor = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.14, 5.2), mats.marbleFloor);
  officeFloor.position.set(0, 0.07, 0);
  officeFloor.receiveShadow = true;
  officeGroup.add(officeFloor);

  const officeWallMat = new THREE.MeshStandardMaterial({ color: 0x7c90a6, roughness: 0.68 });
  const officeFacadeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.3 });

  const offBackWall = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.15, 0.22), officeWallMat);
  offBackWall.position.set(0, 1.65, -2.5);
  offBackWall.castShadow = true;
  officeGroup.add(offBackWall);

  const offWestWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.15, 5.2), officeWallMat);
  offWestWall.position.set(-3.1, 1.65, 0);
  offWestWall.castShadow = true;
  officeGroup.add(offWestWall);

  const offEastWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.15, 5.2), officeWallMat);
  offEastWall.position.set(3.1, 1.65, 0);
  offEastWall.castShadow = true;
  officeGroup.add(offEastWall);

  // Huge Panoramic Front Glass Windows (leaving wide doorway center & clear visibility inside!)
  [-2.05, 2.05].forEach((gx) => {
    const lowFrame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.36, 0.18), officeFacadeMat);
    lowFrame.position.set(gx, 0.28, 2.52);
    officeGroup.add(lowFrame);

    const glassWall = new THREE.Mesh(new THREE.BoxGeometry(2.02, 2.25, 0.05), mats.glass);
    glassWall.position.set(gx, 1.56, 2.52);
    officeGroup.add(glassWall);
  });

  const officeHeader = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.62, 0.3), officeFacadeMat);
  officeHeader.position.set(0, 2.95, 2.54);
  officeHeader.castShadow = true;
  officeGroup.add(officeHeader);

  const officeRoof = new THREE.Mesh(new THREE.BoxGeometry(6.75, 0.22, 5.55), officeFacadeMat);
  officeRoof.position.set(0, 3.3, 0);
  officeRoof.castShadow = true;
  officeGroup.add(officeRoof);

  // CanvasTexture Signboard: SKYLINE OFFICE · UMESH TECH
  const officeSignCanvas = document.createElement('canvas');
  officeSignCanvas.width = 512;
  officeSignCanvas.height = 128;
  const oCtx = officeSignCanvas.getContext('2d');
  if (oCtx) {
    const grad = oCtx.createLinearGradient(0, 0, 512, 128);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(1, '#1d4ed8');
    oCtx.fillStyle = grad;
    oCtx.fillRect(0, 0, 512, 128);
    oCtx.strokeStyle = '#38bdf8';
    oCtx.lineWidth = 5;
    oCtx.strokeRect(8, 8, 496, 112);
    oCtx.fillStyle = '#38bdf8';
    oCtx.font = 'bold 42px sans-serif';
    oCtx.textAlign = 'center';
    oCtx.fillText('SKYLINE OFFICE', 256, 60);
    oCtx.fillStyle = '#f8fafc';
    oCtx.font = 'bold 21px sans-serif';
    oCtx.fillText('UMESH TECH WORKSPACE', 256, 98);
  }
  const officeSignTex = new THREE.CanvasTexture(officeSignCanvas);
  const officeSignMat = new THREE.MeshStandardMaterial({
    map: officeSignTex,
    emissive: 0xe0f2fe,
    emissiveMap: officeSignTex,
    emissiveIntensity: 0,
    roughness: 0.25,
  });
  const officeSignMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 0.78),
    officeSignMat
  );
  officeSignMesh.position.set(0, 3.04, 2.71);
  officeGroup.add(officeSignMesh);
  // Wall-mounted bulbs inside Skyline Office (North, West & East interior walls)
  addWallSconce(0, 2.42, -2.38, 0, officeGroup);
  addWallSconce(-2.98, 2.42, 0.2, Math.PI / 2, officeGroup);
  addWallSconce(2.98, 2.42, 0.2, -Math.PI / 2, officeGroup);

  // Office Woven Floor Mat under Desk & Chair
  const officeRug = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.014, 1.65),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 })
  );
  officeRug.position.set(0, 0.145, 0.08);
  officeRug.receiveShadow = true;
  officeGroup.add(officeRug);

  // Executive Walnut Office Desk + Dual Monitor + Ergonomic Swivel Chair (Umesh sits at local z=-0.24 facing +Z)
  const offDesk = new THREE.Group();
  offDesk.position.set(0, 0.14, 0.48);
  officeGroup.add(offDesk);

  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.08, 0.88), mats.woodDark);
  deskTop.position.set(0, 0.72, 0);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  offDesk.add(deskTop);
  [-0.98, 0.98].forEach((lx) => {
    const sideLeg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.78), officeFacadeMat);
    sideLeg.position.set(lx, 0.36, 0);
    sideLeg.castShadow = true;
    offDesk.add(sideLeg);
  });
  const modestyPanel = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.46, 0.045), mats.woodDark);
  modestyPanel.position.set(0, 0.46, 0.36);
  modestyPanel.castShadow = true;
  offDesk.add(modestyPanel);

  // Extended Felt Desk Mat & Wireless Ergonomic Mouse
  const deskMat = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 0.008, 0.42),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 })
  );
  deskMat.position.set(0.14, 0.764, -0.18);
  deskMat.receiveShadow = true;
  offDesk.add(deskMat);

  const mouseBody = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.026, 0.045, 6, 10),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.32, metalness: 0.25 })
  );
  mouseBody.rotation.x = Math.PI / 2;
  mouseBody.scale.set(1.0, 1.0, 0.58);
  mouseBody.position.set(0.5, 0.778, -0.2);
  mouseBody.castShadow = true;
  offDesk.add(mouseBody);

  // Animated 3D Laptop CanvasTexture + External Ultrawide Analytics Monitor
  const laptopCanvas = document.createElement('canvas');
  laptopCanvas.width = 256;
  laptopCanvas.height = 160;
  const lCtx = laptopCanvas.getContext('2d');
  const laptopTex = new THREE.CanvasTexture(laptopCanvas);

  const monitorCanvas = document.createElement('canvas');
  monitorCanvas.width = 320;
  monitorCanvas.height = 180;
  const mCtx = monitorCanvas.getContext('2d');
  const monitorTex = new THREE.CanvasTexture(monitorCanvas);

  let lastLaptopDrawTime = -1;
  let lastLaptopWorking: boolean | null = null;

  const updateOfficeLaptop = (t: number, isWorking: boolean) => {
    if (lastLaptopWorking === isWorking) {
      if (!isWorking) return;
      if (t - lastLaptopDrawTime < 0.22 && lastLaptopDrawTime >= 0) return;
    }
    lastLaptopWorking = isWorking;
    lastLaptopDrawTime = t;

    if (lCtx) {
      lCtx.fillStyle = isWorking ? '#0b1120' : '#1e293b';
      lCtx.fillRect(0, 0, 256, 160);
      lCtx.fillStyle = '#1d4ed8';
      lCtx.fillRect(0, 0, 256, 22);
      lCtx.fillStyle = '#e0f2fe';
      lCtx.font = 'bold 11px sans-serif';
      lCtx.fillText('SKYLINE WORKBENCH · UMESH', 10, 15);
      if (isWorking) {
        const scroll = Math.floor(t * 6) % 6;
        for (let i = 0; i < 6; i++) {
          const wLine = 45 + ((i * 37 + scroll * 19) % 85);
          lCtx.fillStyle = i % 2 === 0 ? '#38bdf8' : '#34d399';
          lCtx.fillRect(14, 34 + i * 16, wLine, 8);
        }
        const barColors = ['#38bdf8', '#f59e0b', '#10b981', '#a855f7'];
        for (let b = 0; b < 4; b++) {
          const bh = 24 + Math.abs(Math.sin(t * 2.5 + b)) * 46;
          lCtx.fillStyle = barColors[b];
          lCtx.fillRect(160 + b * 20, 128 - bh, 14, bh);
        }
        lCtx.fillStyle = '#fef08a';
        lCtx.font = 'bold 10px sans-serif';
        lCtx.fillText('TASK STATUS: ACTIVE ✓', 14, 146);
      } else {
        lCtx.fillStyle = '#64748b';
        lCtx.font = 'bold 14px sans-serif';
        lCtx.fillText('STANDBY MODE', 72, 86);
      }
      laptopTex.needsUpdate = true;
    }

    if (mCtx) {
      mCtx.fillStyle = isWorking ? '#090f1d' : '#1e293b';
      mCtx.fillRect(0, 0, 320, 180);
      mCtx.fillStyle = '#0f172a';
      mCtx.fillRect(0, 0, 320, 26);
      mCtx.fillStyle = '#38bdf8';
      mCtx.font = 'bold 12px sans-serif';
      mCtx.fillText('FINANCE & KPI DASHBOARD', 12, 17);
      if (isWorking) {
        // KPI Cards
        mCtx.fillStyle = '#1e293b';
        mCtx.fillRect(12, 34, 90, 42);
        mCtx.fillRect(112, 34, 90, 42);
        mCtx.fillRect(212, 34, 96, 42);
        mCtx.fillStyle = '#34d399';
        mCtx.font = 'bold 13px sans-serif';
        mCtx.fillText('+$14,820', 20, 62);
        mCtx.fillStyle = '#fbbf24';
        mCtx.fillText('98.4% SLA', 120, 62);
        mCtx.fillStyle = '#a78bfa';
        mCtx.fillText('CAREER +XP', 220, 62);
        // Live Trend Line
        mCtx.strokeStyle = '#38bdf8';
        mCtx.lineWidth = 3;
        mCtx.beginPath();
        for (let px = 0; px <= 14; px++) {
          const x = 18 + px * 20;
          const y = 135 - Math.sin(t * 2.1 + px * 0.6) * 24 - px * 1.4;
          if (px === 0) mCtx.moveTo(x, y);
          else mCtx.lineTo(x, y);
        }
        mCtx.stroke();
      } else {
        mCtx.fillStyle = '#475569';
        mCtx.font = 'bold 13px sans-serif';
        mCtx.fillText('DISPLAY SLEEPING', 96, 98);
      }
      monitorTex.needsUpdate = true;
    }
  };
  updateOfficeLaptop(0, true);

  // Secondary Widescreen Monitor (left-center angled toward Umesh)
  const extMonGroup = new THREE.Group();
  extMonGroup.position.set(-0.48, 0.76, 0.14);
  extMonGroup.rotation.y = 0.36;
  offDesk.add(extMonGroup);

  const monFoot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.018, 0.18), mats.chrome);
  monFoot.position.y = 0.009;
  extMonGroup.add(monFoot);
  const monNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.24, 10), mats.chrome);
  monNeck.position.set(0, 0.13, 0.04);
  extMonGroup.add(monNeck);
  const monShell = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.44, 0.028), officeFacadeMat);
  monShell.position.set(0, 0.34, 0);
  monShell.castShadow = true;
  extMonGroup.add(monShell);
  const monScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.71, 0.39),
    new THREE.MeshStandardMaterial({
      map: monitorTex,
      emissive: 0xffffff,
      emissiveMap: monitorTex,
      emissiveIntensity: 0.78,
      roughness: 0.15,
    })
  );
  monScreen.rotation.y = Math.PI;
  monScreen.position.set(0, 0.34, -0.016);
  extMonGroup.add(monScreen);

  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(0.1, 0.768, -0.18);
  offDesk.add(laptopGroup);

  const lapBase = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.024, 0.36), mats.chrome);
  lapBase.castShadow = true;
  laptopGroup.add(lapBase);

  const keyboardDeck = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.008, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 })
  );
  keyboardDeck.position.set(0, 0.014, -0.02);
  laptopGroup.add(keyboardDeck);

  // Laptop screen lid angled toward Umesh (-Z side) with illuminated screen + glowing back logo!
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.015, 0.16);
  lidPivot.rotation.x = -0.34;
  laptopGroup.add(lidPivot);

  const lidShell = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.35, 0.018), mats.chrome);
  lidShell.position.set(0, 0.175, 0);
  lidPivot.add(lidShell);

  const lidScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.5, 0.31),
    new THREE.MeshStandardMaterial({
      map: laptopTex,
      emissive: 0xffffff,
      emissiveMap: laptopTex,
      emissiveIntensity: 0.85,
      roughness: 0.15,
    })
  );
  lidScreen.rotation.y = Math.PI;
  lidScreen.position.set(0, 0.175, -0.011);
  lidPivot.add(lidScreen);

  // Glowing tech emblem on back of laptop lid (visible from front showcase glass window!)
  const lidLogo = new THREE.Mesh(
    new THREE.CircleGeometry(0.032, 12),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.5 })
  );
  lidLogo.position.set(0, 0.18, 0.011);
  lidPivot.add(lidLogo);

  // Desk Coffee Mug + Lamp + Pen Cup + Stacked Folders
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.11, 10), mats.ceramicWhite);
  mug.position.set(0.68, 0.815, -0.14);
  offDesk.add(mug);

  const penCup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.04, 0.1, 10),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
  );
  penCup.position.set(0.78, 0.81, 0.12);
  offDesk.add(penCup);
  const deskFileA = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.032, 0.34),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 })
  );
  deskFileA.position.set(0.76, 0.776, 0.16);
  deskFileA.rotation.y = 0.18;
  offDesk.add(deskFileA);

  const deskLampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.03, 10), officeFacadeMat);
  deskLampBase.position.set(-0.88, 0.775, 0.16);
  offDesk.add(deskLampBase);
  const deskLampNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.38, 8), mats.chrome);
  deskLampNeck.position.set(-0.88, 0.96, 0.16);
  offDesk.add(deskLampNeck);
  const deskLampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.12, 10),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0xfef08a, emissiveIntensity: 0.45 })
  );
  deskLampShade.position.set(-0.81, 1.12, 0.16);
  deskLampShade.rotation.z = 0.45;
  offDesk.add(deskLampShade);

  // Executive Ergonomic Swivel Chair (world (18.5, 0.14, 3.94))
  const offChair = new THREE.Group();
  offChair.position.set(0, 0.14, -0.26);
  officeGroup.add(offChair);

  const chairLeatherMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.58 });
  const chairBackMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55 });
  const casterWheelMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.65 });

  // 5-Spoke Chrome Caster Base
  for (let s = 0; s < 5; s++) {
    const ang = (s / 5) * Math.PI * 2;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.028, 0.31), mats.chrome);
    arm.position.set(Math.sin(ang) * 0.15, 0.055, Math.cos(ang) * 0.15);
    arm.rotation.y = ang;
    offChair.add(arm);

    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.028, 10), casterWheelMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(Math.sin(ang) * 0.28, 0.026, Math.cos(ang) * 0.28);
    offChair.add(wheel);
  }
  const chairPole = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.3, 10), mats.chrome);
  chairPole.position.y = 0.2;
  offChair.add(chairPole);

  const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.085, 0.52), chairLeatherMat);
  chairSeat.position.set(0, 0.37, 0);
  chairSeat.castShadow = true;
  offChair.add(chairSeat);

  // Contoured High-Back Cushion + Lumbar Bolster + Headrest
  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.66, 0.085), chairBackMat);
  chairBack.position.set(0, 0.72, -0.25);
  chairBack.castShadow = true;
  offChair.add(chairBack);

  const chairLumbar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.15, 0.045), chairLeatherMat);
  chairLumbar.position.set(0, 0.54, -0.195);
  offChair.add(chairLumbar);

  const chairHeadrest = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.08), chairLeatherMat);
  chairHeadrest.position.set(0, 1.12, -0.24);
  chairHeadrest.castShadow = true;
  offChair.add(chairHeadrest);

  // Padded Ergonomic Left & Right Armrests
  [-0.31, 0.31].forEach((ax) => {
    const armStem = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.18, 0.05), mats.chrome);
    armStem.position.set(ax, 0.46, -0.02);
    offChair.add(armStem);
    const armPad = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.038, 0.32), chairBackMat);
    armPad.position.set(ax, 0.56, 0.02);
    armPad.castShadow = true;
    offChair.add(armPad);
  });

  // Back Wall Framed Office KPI / Career Growth Board
  const wallBoardFrame = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.05, 0.06), mats.woodDark);
  wallBoardFrame.position.set(-0.25, 1.95, -2.42);
  officeGroup.add(wallBoardFrame);
  const wallBoardFace = new THREE.Mesh(
    new THREE.BoxGeometry(1.92, 0.92, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 })
  );
  wallBoardFace.position.set(-0.25, 1.95, -2.385);
  officeGroup.add(wallBoardFace);
  [
    { x: -0.78, w: 0.32, h: 0.45, c: 0x38bdf8 },
    { x: -0.35, w: 0.32, h: 0.62, c: 0x34d399 },
    { x: 0.08, w: 0.32, h: 0.52, c: 0xf59e0b },
    { x: 0.5, w: 0.32, h: 0.72, c: 0x8b5cf6 },
  ].forEach((bar) => {
    const bMesh = new THREE.Mesh(
      new THREE.BoxGeometry(bar.w * 0.65, bar.h, 0.015),
      new THREE.MeshStandardMaterial({ color: bar.c, roughness: 0.45 })
    );
    bMesh.position.set(-0.25 + bar.x * 0.8, 1.56 + bar.h / 2, -2.37);
    officeGroup.add(bMesh);
  });

  // Office Bookshelf, Water Cooler & Potted Plant
  const offBookcase = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.05, 0.48), mats.woodDark);
  offBookcase.position.set(2.05, 1.16, -1.95);
  offBookcase.castShadow = true;
  officeGroup.add(offBookcase);
  [0.72, 1.24, 1.72].forEach((by, row) => {
    for (let k = 0; k < 5; k++) {
      const binder = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.32, 0.28),
        new THREE.MeshStandardMaterial({
          color: boxPalette[(row + k) % boxPalette.length],
          roughness: 0.6,
        })
      );
      binder.position.set(1.55 + k * 0.25, by, -1.9);
      officeGroup.add(binder);
    }
  });

  const waterCooler = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.96, 0.46), mats.ceramicWhite);
  waterCooler.position.set(-2.38, 0.62, -1.9);
  waterCooler.castShadow = true;
  officeGroup.add(waterCooler);
  const waterJug = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.42, 12), mats.waterPool);
  waterJug.position.set(-2.38, 1.31, -1.9);
  officeGroup.add(waterJug);

  const offPlantPot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.36, 10), mats.ceramicWhite);
  offPlantPot.position.set(-2.4, 0.32, 1.82);
  officeGroup.add(offPlantPot);
  const offPlantLeaf = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.36, 1),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 })
  );
  offPlantLeaf.position.set(-2.4, 0.76, 1.82);
  officeGroup.add(offPlantLeaf);

  const officeLight = new THREE.PointLight(0xe0f2fe, 1.9, 16, 1.4);
  officeLight.position.set(18.5, 2.8, 4.4);
  root.add(officeLight);
  indoorLights.push(officeLight);

  // Kept unattached to scene to avoid extra fragment-shader PointLight passes while preserving interface
  const officeLaptopLight = new THREE.PointLight(0x38bdf8, 0.9, 3.2, 1.8);

  // Office walls, desk, chair, bookshelf, cooler & plant obstacles (front open glass doorway x: 17.45..19.55 remains walkable!)
  obstacles.push(
    { minX: 15.2, maxX: 21.8, minZ: 1.5, maxZ: 2.3 },
    { minX: 15.2, maxX: 15.75, minZ: 1.6, maxZ: 6.95 },
    { minX: 21.25, maxX: 21.8, minZ: 1.6, maxZ: 6.95 },
    { minX: 15.2, maxX: 17.45, minZ: 6.55, maxZ: 6.95 },
    { minX: 19.55, maxX: 21.8, minZ: 6.55, maxZ: 6.95 },
    { minX: 17.35, maxX: 19.65, minZ: 4.18, maxZ: 5.18 },
    { minX: 18.24, maxX: 18.76, minZ: 3.74, maxZ: 4.16 },
    { minX: 19.77, maxX: 21.33, minZ: 2.0, maxZ: 2.5 },
    { minX: 15.88, maxX: 16.36, minZ: 2.06, maxZ: 2.54 },
    { minX: 15.82, maxX: 16.38, minZ: 5.74, maxZ: 6.3 }
  );

  // Realistic Multi-Layer Dust Bunny, Crumb & Lint Piles (6 organic floor spots across living hall)
  const dirtGroup = new THREE.Group();
  const dirtCoords: [number, number][] = [
    [-1.25, 0.25],
    [0.35, 0.85],
    [-0.35, -0.45],
    [1.55, 0.15],
    [-0.85, 1.85],
    [1.15, 1.45],
  ];

  // Feathered radial canvas dust smudge decal (soft organic edge, zero hard disc rim)
  const dustSmudgeCanvas = document.createElement('canvas');
  dustSmudgeCanvas.width = 128;
  dustSmudgeCanvas.height = 128;
  const dctx = dustSmudgeCanvas.getContext('2d');
  if (dctx) {
    dctx.clearRect(0, 0, 128, 128);
    const lobes = [
      [64, 64, 52, 'rgba(116, 102, 88, 0.56)'],
      [48, 56, 36, 'rgba(148, 136, 122, 0.42)'],
      [82, 70, 34, 'rgba(98, 86, 74, 0.44)'],
      [62, 78, 30, 'rgba(130, 118, 104, 0.38)'],
    ] as const;
    lobes.forEach(([cx, cy, r, col]) => {
      const g = dctx.createRadialGradient(cx, cy, 2, cx, cy, r);
      g.addColorStop(0, col);
      g.addColorStop(0.55, col.replace(/0\.\d+\)/, '0.22)'));
      g.addColorStop(1, 'rgba(116, 102, 88, 0)');
      dctx.fillStyle = g;
      dctx.beginPath();
      dctx.arc(cx, cy, r, 0, Math.PI * 2);
      dctx.fill();
    });
    // Fine dusty micro-grain speckles inside the smudge
    for (let s = 0; s < 140; s++) {
      const a = (s * 2.39996) % (Math.PI * 2);
      const dist = Math.sqrt(s / 140) * 50;
      const px = 64 + Math.cos(a) * dist;
      const py = 64 + Math.sin(a) * dist;
      dctx.fillStyle = s % 3 === 0 ? 'rgba(84, 70, 56, 0.48)' : 'rgba(182, 172, 158, 0.42)';
      const sz = s % 5 === 0 ? 2.2 : 1.3;
      dctx.fillRect(px, py, sz, sz);
    }
  }
  const dustSmudgeTex = new THREE.CanvasTexture(dustSmudgeCanvas);
  dustSmudgeTex.colorSpace = THREE.SRGBColorSpace;
  const dustSmudgeMat = new THREE.MeshStandardMaterial({
    map: dustSmudgeTex,
    transparent: true,
    depthWrite: false,
    roughness: 1.0,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });

  const dustLightMat = new THREE.MeshStandardMaterial({ color: 0xc2bbb1, roughness: 0.98 });
  const dustMidMat = new THREE.MeshStandardMaterial({ color: 0x999187, roughness: 0.98 });
  const dustDarkMat = new THREE.MeshStandardMaterial({ color: 0x726960, roughness: 0.97 });
  const crumbLightMat = new THREE.MeshStandardMaterial({ color: 0xe2c18f, roughness: 0.88 });
  const crumbAmberMat = new THREE.MeshStandardMaterial({ color: 0xc4803a, roughness: 0.86 });
  const crumbDarkMat = new THREE.MeshStandardMaterial({ color: 0x734625, roughness: 0.92 });
  const scrapPaperMat = new THREE.MeshStandardMaterial({
    color: 0xece6da,
    roughness: 0.96,
    side: THREE.DoubleSide,
  });
  const scrapLintMat = new THREE.MeshStandardMaterial({
    color: 0xd0c1a6,
    roughness: 0.96,
    side: THREE.DoubleSide,
  });
  const fiberHairMat = new THREE.MeshStandardMaterial({ color: 0x45372e, roughness: 0.9 });

  const smudgeGeo = new THREE.PlaneGeometry(0.66, 0.66);
  const puffGeo = new THREE.IcosahedronGeometry(1, 0);
  const crumbGeo = new THREE.DodecahedronGeometry(1, 0);
  const scrapGeo = new THREE.PlaneGeometry(1, 0.66);
  const fiberGeo = new THREE.CylinderGeometry(0.0028, 0.0018, 1, 4);
  const speckGeo = new THREE.OctahedronGeometry(1, 0);

  const dustMats = [dustLightMat, dustMidMat, dustDarkMat];
  const crumbMats = [crumbLightMat, crumbAmberMat, crumbDarkMat];

  const dirtSpots: THREE.Group[] = [];
  for (let i = 0; i < dirtCoords.length; i++) {
    const [dx, dz] = dirtCoords[i];
    const pile = new THREE.Group();

    // Deterministic pseudo-random per pile so layout is rich & stable across rebuilds
    let seed = (i + 1) * 9176 + 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    // Main feathered dust smudge decal + offset secondary lobe for irregular outline
    const smudgeA = new THREE.Mesh(smudgeGeo, dustSmudgeMat);
    smudgeA.rotation.x = -Math.PI / 2;
    smudgeA.rotation.z = rand() * Math.PI * 2;
    const scA = 0.92 + rand() * 0.24;
    smudgeA.scale.set(scA, scA * (0.85 + rand() * 0.25), 1);
    smudgeA.position.y = 0.003;
    pile.add(smudgeA);

    const smudgeB = new THREE.Mesh(smudgeGeo, dustSmudgeMat);
    smudgeB.rotation.x = -Math.PI / 2;
    smudgeB.rotation.z = rand() * Math.PI * 2;
    smudgeB.scale.set(0.58 + rand() * 0.16, 0.52 + rand() * 0.18, 1);
    smudgeB.position.set((rand() - 0.5) * 0.22, 0.004, (rand() - 0.5) * 0.22);
    pile.add(smudgeB);

    // Layered irregular fluffy dust bunnies (clustered in organic sub-tufts)
    const puffCount = 6 + (i % 3);
    for (let p = 0; p < puffCount; p++) {
      const ang = rand() * Math.PI * 2;
      const dist = p < 2 ? rand() * 0.055 : 0.05 + rand() * 0.135;
      const r = 0.028 + rand() * 0.036;
      const puff = new THREE.Mesh(puffGeo, dustMats[p % dustMats.length]);
      puff.scale.set(r * (0.95 + rand() * 0.55), r * (0.42 + rand() * 0.26), r * (0.85 + rand() * 0.45));
      puff.rotation.set(rand() * 0.4, rand() * Math.PI * 2, rand() * 0.4);
      puff.position.set(Math.cos(ang) * dist, r * 0.24, Math.sin(ang) * dist);
      pile.add(puff);
    }

    // Angular biscuit/dirt crumbs scattered through & around the dust cluster
    const crumbCount = 7 + (i % 2);
    for (let c = 0; c < crumbCount; c++) {
      const ang = rand() * Math.PI * 2;
      const dist = 0.03 + rand() * 0.22;
      const r = 0.011 + rand() * 0.016;
      const crumb = new THREE.Mesh(crumbGeo, crumbMats[c % crumbMats.length]);
      crumb.scale.set(r * (0.85 + rand() * 0.6), r * (0.55 + rand() * 0.4), r * (0.8 + rand() * 0.5));
      crumb.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
      crumb.position.set(Math.cos(ang) * dist, r * 0.36, Math.sin(ang) * dist);
      pile.add(crumb);
    }

    // Curled paper/lint flakes resting flat at slight angles
    const scrapCount = 3 + (i % 2);
    for (let f = 0; f < scrapCount; f++) {
      const ang = rand() * Math.PI * 2;
      const dist = 0.06 + rand() * 0.19;
      const w = 0.032 + rand() * 0.028;
      const scrap = new THREE.Mesh(scrapGeo, f % 2 === 0 ? scrapPaperMat : scrapLintMat);
      scrap.scale.set(w, w, 1);
      scrap.rotation.set(-Math.PI / 2 + (rand() - 0.5) * 0.42, (rand() - 0.5) * 0.26, rand() * Math.PI * 2);
      scrap.position.set(Math.cos(ang) * dist, 0.011 + rand() * 0.01, Math.sin(ang) * dist);
      pile.add(scrap);
    }

    // Delicate hair/fiber wisps nestled across the dust bunnies
    for (let h = 0; h < 3; h++) {
      const ang = rand() * Math.PI * 2;
      const dist = rand() * 0.12;
      const len = 0.09 + rand() * 0.08;
      const fiber = new THREE.Mesh(fiberGeo, fiberHairMat);
      fiber.scale.set(1, len, 1);
      fiber.rotation.set(Math.PI / 2 + (rand() - 0.5) * 0.18, rand() * Math.PI * 2, (rand() - 0.5) * 0.35);
      fiber.position.set(Math.cos(ang) * dist, 0.016 + rand() * 0.014, Math.sin(ang) * dist);
      pile.add(fiber);
    }

    // Micro-grit specks dispersing naturally at the perimeter
    for (let g = 0; g < 10; g++) {
      const ang = rand() * Math.PI * 2;
      const dist = 0.14 + rand() * 0.16;
      const r = 0.0045 + rand() * 0.0055;
      const speck = new THREE.Mesh(speckGeo, g % 2 === 0 ? dustDarkMat : crumbDarkMat);
      speck.scale.set(r, r * 0.6, r);
      speck.rotation.set(rand() * Math.PI, rand() * Math.PI, 0);
      speck.position.set(Math.cos(ang) * dist, r * 0.38, Math.sin(ang) * dist);
      pile.add(speck);
    }

    pile.position.set(dx, 0.165, dz);
    pile.visible = i < dirtSpotsRemaining;
    dirtGroup.add(pile);
    dirtSpots.push(pile);
  }
  root.add(dirtGroup);

  // Exterior garden, neighbor houses, and Nepal surroundings are attached/reused after fence obstacles below.

  // Enclosed Garden Compound Perimeter Fence + Ornate Double Walk-In Garden Gate + Driveway Car Gate
  const fenceCreamMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.72 });
  const pillarStoneMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.8 });
  const pillarCapMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 });
  const wroughtIronMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.36, metalness: 0.78 });
  const gateGoldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.28, metalness: 0.84 });
  const gateTimberMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.68 });
  const lanternGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xf59e0b,
    emissiveIntensity: 0,
    roughness: 0.2,
  });

  const buildFenceSegment = (x1: number, z1: number, x2: number, z2: number) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.2) return;
    const yaw = Math.atan2(dx, dz);
    const seg = new THREE.Group();
    seg.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
    seg.rotation.y = yaw;

    // Low stone plinth + upper & lower rails + evenly spaced pointed pickets
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, len), pillarStoneMat);
    plinth.position.y = 0.12;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    seg.add(plinth);

    [0.42, 0.96].forEach((ry) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, len), fenceCreamMat);
      rail.position.y = ry;
      seg.add(rail);
    });

    const count = Math.max(2, Math.floor(len / 0.36));
    const step = len / count;
    for (let i = 0; i <= count; i++) {
      const pz = -len / 2 + i * step;
      const picket = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.96, 0.11), fenceCreamMat);
      picket.position.set(0, 0.66, pz);
      seg.add(picket);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.1, 4), fenceCreamMat);
      cap.position.set(0, 1.19, pz);
      cap.rotation.y = Math.PI / 4;
      seg.add(cap);
    }

    // Corner/end fence posts every ~2.6m
    const postCount = Math.max(2, Math.ceil(len / 2.6) + 1);
    for (let p = 0; p < postCount; p++) {
      const pz = -len / 2 + (p / (postCount - 1)) * len;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.24, 0.22), pillarStoneMat);
      post.position.set(0, 0.62, pz);
      post.castShadow = true;
      seg.add(post);
      const pCap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.28), pillarCapMat);
      pCap.position.set(0, 1.28, pz);
      seg.add(pCap);
    }
    root.add(seg);
  };

  // Compound Bounds: West (-12.15), East (+11.25), North (-7.0), Front (+9.92)
  // Openings ONLY at Main Walk-In Garden Gate (x: -1.1..+1.1) and Driveway Car Gate (x: 5.1..9.7)
  buildFenceSegment(-12.15, -7.0, -12.15, 9.92); // West Perimeter
  buildFenceSegment(11.25, -7.0, 11.25, 9.92);   // East Perimeter
  buildFenceSegment(-12.15, -7.0, 11.25, -7.0);  // North Back Perimeter
  buildFenceSegment(-12.15, 9.92, -1.18, 9.92);  // Front-Left Lawn Fence
  buildFenceSegment(1.18, 9.92, 5.02, 9.92);     // Front-Center Fence
  buildFenceSegment(9.78, 9.92, 11.25, 9.92);    // Front-Right Corner Fence

  // Brick/Stone Gate Pillars & Glowing Carriage Lanterns flanking Main Walk-In Garden Gate
  [-1.2, 1.2].forEach((gx) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.56, 0.38), pillarStoneMat);
    pillar.position.set(gx, 0.78, 9.92);
    pillar.castShadow = true;
    root.add(pillar);

    const pCap = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.1, 0.46), pillarCapMat);
    pCap.position.set(gx, 1.61, 9.92);
    root.add(pCap);

    const lanternBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.08, 8), wroughtIronMat);
    lanternBase.position.set(gx, 1.7, 9.92);
    root.add(lanternBase);

    const lanternGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.22, 8), lanternGlowMat);
    lanternGlass.position.set(gx, 1.84, 9.92);
    root.add(lanternGlass);

    const lanternRoof = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.12, 8), wroughtIronMat);
    lanternRoof.position.set(gx, 2.0, 9.92);
    root.add(lanternRoof);
  });

  // Paved Threshold Stepping Pad connecting Yard Stepping Stones to Front Sidewalk
  const gateThreshold = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.036, 1.15), walkwayMat);
  gateThreshold.position.set(0, 0.018, 9.75);
  gateThreshold.receiveShadow = true;
  root.add(gateThreshold);

  // Ornate Double Swing Main Garden Gate Leaves (hinged at x = ±1.06, swings inward into yard)
  const buildWalkGateLeaf = (isLeft: boolean): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(isLeft ? -1.04 : 1.04, 0, 9.92);
    const dir = isLeft ? 1 : -1;
    const leafW = 1.02;

    const lowerWood = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.44, 0.06), gateTimberMat);
    lowerWood.position.set(dir * (leafW / 2), 0.3, 0);
    lowerWood.castShadow = true;
    pivot.add(lowerWood);

    [0.08, 0.56, 1.18].forEach((ry) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.055, 0.07), wroughtIronMat);
      bar.position.set(dir * (leafW / 2), ry, 0);
      pivot.add(bar);
    });

    const outerStile = new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.22, 0.075), wroughtIronMat);
    outerStile.position.set(dir * 0.03, 0.65, 0);
    pivot.add(outerStile);

    const innerStile = new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.32, 0.075), wroughtIronMat);
    innerStile.position.set(dir * (leafW - 0.03), 0.7, 0);
    pivot.add(innerStile);

    for (let k = 1; k <= 5; k++) {
      const px = dir * (k * (leafW / 6));
      const height = 0.66 + (k / 6) * 0.14;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, height, 6), wroughtIronMat);
      rod.position.set(px, 0.86, 0);
      pivot.add(rod);
      const spear = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 6), gateGoldMat);
      spear.position.set(px, 0.86 + height / 2 + 0.03, 0);
      pivot.add(spear);
    }

    const latch = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), gateGoldMat);
    latch.position.set(dir * (leafW - 0.12), 0.82, 0.055);
    pivot.add(latch);
    const latchBack = latch.clone();
    latchBack.position.z = -0.055;
    pivot.add(latchBack);

    root.add(pivot);
    return pivot;
  };

  const gardenGateLeftPivot = buildWalkGateLeaf(true);
  const gardenGateRightPivot = buildWalkGateLeaf(false);

  // Driveway Vehicle Gate Pillars & Slatted Double Car Gate (opens ONLY for Umesh's car!)
  [5.02, 9.78].forEach((dx) => {
    const dPillar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.48, 0.36), pillarStoneMat);
    dPillar.position.set(dx, 0.74, 9.92);
    dPillar.castShadow = true;
    root.add(dPillar);
    const dCap = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.1, 0.44), pillarCapMat);
    dCap.position.set(dx, 1.53, 9.92);
    root.add(dCap);
  });

  const buildDrivewayLeaf = (isLeft: boolean): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(isLeft ? 5.18 : 9.62, 0, 9.92);
    const dir = isLeft ? 1 : -1;
    const leafW = 2.2;

    [0.18, 0.65, 1.18].forEach((ry) => {
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.06, 0.075), wroughtIronMat);
      hBar.position.set(dir * (leafW / 2), ry, 0);
      pivot.add(hBar);
    });
    const endPost = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.2, 0.08), wroughtIronMat);
    endPost.position.set(dir * (leafW - 0.04), 0.66, 0);
    pivot.add(endPost);

    for (let s = 1; s <= 9; s++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.12, 0.045), gateTimberMat);
      bar.position.set(dir * (s * (leafW / 10)), 0.66, 0);
      pivot.add(bar);
    }
    root.add(pivot);
    return pivot;
  };

  const drivewayGateLeftPivot = buildDrivewayLeaf(true);
  const drivewayGateRightPivot = buildDrivewayLeaf(false);

  // Solid Perimeter Fence Obstacles (so Purnima can ONLY enter/exit the yard through the Main Garden Gate!)
  obstacles.push(
    { minX: -12.35, maxX: -11.95, minZ: -7.15, maxZ: 10.05 }, // West Fence
    { minX: 11.05, maxX: 11.45, minZ: -7.15, maxZ: 10.05 },   // East Fence
    { minX: -12.35, maxX: 11.45, minZ: -7.2, maxZ: -6.8 },    // North Back Fence
    { minX: -12.35, maxX: -1.06, minZ: 9.72, maxZ: 10.12 },   // Front-Left Fence
    { minX: 1.06, maxX: 11.45, minZ: 9.72, maxZ: 10.12 }      // Front-Center + Driveway Car Gate
  );

  // Front Porch Side Columns & Balusters (keep center front door & steps wide open!)
  obstacles.push(
    { minX: -1.5, maxX: -1.22, minZ: bounds.maxZ + 0.04, maxZ: bounds.maxZ + 1.08 },
    { minX: 1.22, maxX: 1.5, minZ: bounds.maxZ + 0.04, maxZ: bounds.maxZ + 1.08 }
  );

  // Snapshot house + shop + office + fence static obstacles, then reuse/build exterior groups cleanly
  const baseHouseObstacles = obstacles.slice();

  let outdoorGroup: THREE.Group;
  let outdoor: OutdoorWorldRig;
  let outdoorObstacles: ObstacleBox[];
  let outdoorLights: THREE.PointLight[];
  if (reusedExterior && reusedExterior.level === level) {
    outdoorGroup = reusedExterior.outdoorGroup;
    outdoor = reusedExterior.outdoor;
    outdoorObstacles = reusedExterior.outdoorObstacles;
    outdoorLights = reusedExterior.outdoorLights;
  } else {
    if (reusedExterior) {
      reusedExterior.outdoor.dispose();
    }
    outdoorGroup = new THREE.Group();
    outdoorObstacles = [];
    outdoorLights = [];
    outdoor = buildGardenAndStreetWorld(level, false, outdoorGroup, outdoorObstacles, outdoorLights);
  }
  sceneRoot.add(outdoorGroup);

  let neighborsGroup: THREE.Group;
  let neighborHouses: NeighborHouseRig[];
  let nepalWorld: NepalSurroundingsRig;
  let staticExteriorObstacles: ObstacleBox[];
  let staticExteriorLights: THREE.PointLight[];
  if (reusedExterior) {
    neighborsGroup = reusedExterior.neighborsGroup;
    neighborHouses = reusedExterior.neighborHouses;
    nepalWorld = reusedExterior.nepalWorld;
    staticExteriorObstacles = reusedExterior.staticExteriorObstacles;
    staticExteriorLights = reusedExterior.staticExteriorLights;
  } else {
    neighborsGroup = new THREE.Group();
    staticExteriorObstacles = [];
    staticExteriorLights = [];
    neighborHouses = buildNeighborHouses(neighborsGroup, mats, staticExteriorLights);
    nepalWorld = createNepalSurroundings(staticExteriorObstacles, staticExteriorLights, isSoftwareGl);
  }
  sceneRoot.add(neighborsGroup);
  sceneRoot.add(nepalWorld.group);
  indoorLights.push(...outdoorLights, ...staticExteriorLights);

  const syncOwnedItems = (nextOwned: ShopItemId[]) => {
    const curHas = (id: ShopItemId) => nextOwned.includes(id);
    const hasFish = curHas('aquarium_fish') || curHas('aquarium_reef_royal');
    const hasCat = curHas('cat');
    const hasPersianCat = curHas('cat_persian_white');
    const hasDog = curHas('dog');
    const hasPomDog = curHas('dog_fluffy_pom');
    const hasPetAcc = curHas('pet_accessories');

    aquarium.group.visible = hasFish;
    cat.group.visible = hasCat;
    diamondCat.group.visible = hasPersianCat;
    catFeeding.group.visible = hasCat || hasPersianCat;
    dog.group.visible = hasDog;
    diamondDog.group.visible = hasPomDog;
    dogFeeding.group.visible = hasDog || hasPomDog;
    dogHouse.visible = hasDog || hasPomDog;
    petTower.group.visible = hasPetAcc;
    syncDarazHangers(curHas);

    obstacles.length = 0;
    for (let i = 0; i < baseHouseObstacles.length; i++) obstacles.push(baseHouseObstacles[i]);
    if (hasFish) obstacles.push(aquariumObstacle);
    if (hasDog || hasPomDog) obstacles.push(dogHouseObstacle);
    if (hasPetAcc) obstacles.push(petTowerObstacle);
    for (let i = 0; i < outdoorObstacles.length; i++) obstacles.push(outdoorObstacles[i]);
    for (let i = 0; i < staticExteriorObstacles.length; i++) obstacles.push(staticExteriorObstacles[i]);
  };
  syncOwnedItems(ownedItems);

  // 13. FULL REALISTIC HOUSE EXTERIOR (visible when outside; hidden automatically when inside!)
  const houseExteriorGroup = new THREE.Group();
  root.add(houseExteriorGroup);

  // Procedural Terracotta Barrel Roof Tile Texture + Exterior Brick/Stone Masonry Texture
  const roofTileCanvas = document.createElement('canvas');
  roofTileCanvas.width = 256;
  roofTileCanvas.height = 256;
  const rtCtx = roofTileCanvas.getContext('2d');
  if (rtCtx) {
    rtCtx.fillStyle = '#c2410c';
    rtCtx.fillRect(0, 0, 256, 256);
    const cols = 8;
    const rows = 8;
    const cw = 256 / cols;
    const rh = 256 / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const shade = (r + c) % 3 === 0 ? '#ea580c' : (r + c) % 2 === 0 ? '#d95326' : '#b83c14';
        const grad = rtCtx.createLinearGradient(c * cw, r * rh, (c + 1) * cw, r * rh);
        grad.addColorStop(0, '#9a3412');
        grad.addColorStop(0.45, shade);
        grad.addColorStop(1, '#7c2d12');
        rtCtx.fillStyle = grad;
        rtCtx.fillRect(c * cw + 1, r * rh + 1, cw - 2, rh - 3);
        rtCtx.fillStyle = 'rgba(67, 20, 7, 0.45)';
        rtCtx.fillRect(c * cw, (r + 1) * rh - 3, cw, 3);
      }
    }
  }
  const roofTileTex = new THREE.CanvasTexture(roofTileCanvas);
  roofTileTex.colorSpace = THREE.SRGBColorSpace;
  roofTileTex.wrapS = THREE.RepeatWrapping;
  roofTileTex.wrapT = THREE.RepeatWrapping;
  roofTileTex.repeat.set(Math.max(4, Math.round(houseW * 0.45)), 3);

  const brickCanvas = document.createElement('canvas');
  brickCanvas.width = 256;
  brickCanvas.height = 128;
  const brCtx = brickCanvas.getContext('2d');
  if (brCtx) {
    brCtx.fillStyle = '#475569';
    brCtx.fillRect(0, 0, 256, 128);
    const rowH = 32;
    const brickW = 64;
    for (let r = 0; r < 4; r++) {
      const off = r % 2 === 0 ? 0 : brickW / 2;
      for (let c = -1; c < 5; c++) {
        brCtx.fillStyle = (r + c) % 2 === 0 ? '#64748b' : '#78716c';
        brCtx.fillRect(c * brickW + off + 3, r * rowH + 3, brickW - 6, rowH - 6);
      }
    }
  }
  const stoneBrickTex = new THREE.CanvasTexture(brickCanvas);
  stoneBrickTex.colorSpace = THREE.SRGBColorSpace;
  stoneBrickTex.wrapS = THREE.RepeatWrapping;
  stoneBrickTex.wrapT = THREE.RepeatWrapping;
  stoneBrickTex.repeat.set(Math.max(6, Math.round(houseW * 0.55)), 1);

  const extRoofMat = new THREE.MeshStandardMaterial({
    map: roofTileTex,
    roughness: 0.68,
    metalness: 0.05,
  });
  const extFasciaMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.65 });
  const extStoneMat = new THREE.MeshStandardMaterial({ map: stoneBrickTex, roughness: 0.85 });
  const extShutterMat = new THREE.MeshStandardMaterial({
    color: level >= 4 ? 0x1e3a8a : 0x9a3412,
    roughness: 0.62,
  });
  const extWarmWinMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xf59e0b,
    emissiveIntensity: 0,
    roughness: 0.15,
    metalness: 0.1,
  });
  const extGutterMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4, metalness: 0.55 });

  // A. Complete Full-Height South Exterior Facade (fills above low rightSouthWall & around front door)
  const extRightUpper = new THREE.Mesh(
    new THREE.BoxGeometry(rightSouthLen, 1.84, 0.22),
    wallMat
  );
  extRightUpper.position.set(0.6 + rightSouthLen / 2, 2.1, bounds.maxZ);
  extRightUpper.castShadow = true;
  houseExteriorGroup.add(extRightUpper);

  const extLeftBand = new THREE.Mesh(
    new THREE.BoxGeometry(-0.6 - bounds.minX, 0.42, 0.22),
    wallMat
  );
  extLeftBand.position.set(bounds.minX + (-0.6 - bounds.minX) / 2, 2.81, bounds.maxZ);
  houseExteriorGroup.add(extLeftBand);

  const extDoorUpper = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.46, 0.22), wallMat);
  extDoorUpper.position.set(0, 2.79, bounds.maxZ);
  houseExteriorGroup.add(extDoorUpper);

  // B. Masonry Foundation Skirt + Corner Architectural Pilasters
  const plinthH = 0.62;
  const frontPlinthLeftLen = -0.64 - bounds.minX;
  const fPlinthL = new THREE.Mesh(new THREE.BoxGeometry(frontPlinthLeftLen, plinthH, 0.28), extStoneMat);
  fPlinthL.position.set(bounds.minX + frontPlinthLeftLen / 2, plinthH / 2 + 0.02, bounds.maxZ);
  houseExteriorGroup.add(fPlinthL);

  const frontPlinthRightLen = bounds.maxX - 0.64;
  const fPlinthR = new THREE.Mesh(new THREE.BoxGeometry(frontPlinthRightLen, plinthH, 0.28), extStoneMat);
  fPlinthR.position.set(0.64 + frontPlinthRightLen / 2, plinthH / 2 + 0.02, bounds.maxZ);
  houseExteriorGroup.add(fPlinthR);

  const backPlinth = new THREE.Mesh(new THREE.BoxGeometry(houseW + 0.08, plinthH, 0.28), extStoneMat);
  backPlinth.position.set(centerX, plinthH / 2 + 0.02, bounds.minZ);
  houseExteriorGroup.add(backPlinth);

  [bounds.minX, bounds.maxX].forEach((sx) => {
    const sPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.28, plinthH, houseD + 0.08), extStoneMat);
    sPlinth.position.set(sx, plinthH / 2 + 0.02, centerZ);
    houseExteriorGroup.add(sPlinth);
  });

  [
    [bounds.minX, bounds.minZ],
    [bounds.maxX, bounds.minZ],
    [bounds.minX, bounds.maxZ],
    [bounds.maxX, bounds.maxZ],
  ].forEach(([cx, cz]) => {
    const quoin = new THREE.Mesh(new THREE.BoxGeometry(0.32, wallH + 0.05, 0.32), extFasciaMat);
    quoin.position.set(cx, wallH / 2 + 0.14, cz);
    quoin.castShadow = true;
    houseExteriorGroup.add(quoin);
  });

  // Decorative Stone Belt-Course Molding & Top Eaves Frieze Band around All 4 Walls
  const beltFrontL = new THREE.Mesh(new THREE.BoxGeometry(frontPlinthLeftLen, 0.09, 0.32), extFasciaMat);
  beltFrontL.position.set(bounds.minX + frontPlinthLeftLen / 2, plinthH + 0.04, bounds.maxZ);
  houseExteriorGroup.add(beltFrontL);
  const beltFrontR = new THREE.Mesh(new THREE.BoxGeometry(frontPlinthRightLen, 0.09, 0.32), extFasciaMat);
  beltFrontR.position.set(0.64 + frontPlinthRightLen / 2, plinthH + 0.04, bounds.maxZ);
  houseExteriorGroup.add(beltFrontR);
  const beltBack = new THREE.Mesh(new THREE.BoxGeometry(houseW + 0.14, 0.09, 0.32), extFasciaMat);
  beltBack.position.set(centerX, plinthH + 0.04, bounds.minZ);
  houseExteriorGroup.add(beltBack);
  const friezeFront = new THREE.Mesh(new THREE.BoxGeometry(houseW + 0.16, 0.12, 0.28), extFasciaMat);
  friezeFront.position.set(centerX, wallH + 0.06, bounds.maxZ);
  houseExteriorGroup.add(friezeFront);
  const friezeBack = new THREE.Mesh(new THREE.BoxGeometry(houseW + 0.16, 0.12, 0.28), extFasciaMat);
  friezeBack.position.set(centerX, wallH + 0.06, bounds.minZ);
  houseExteriorGroup.add(friezeBack);
  [bounds.minX, bounds.maxX].forEach((sx) => {
    const sBelt = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, houseD + 0.14), extFasciaMat);
    sBelt.position.set(sx, plinthH + 0.04, centerZ);
    houseExteriorGroup.add(sBelt);
    const sFrieze = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, houseD + 0.16), extFasciaMat);
    sFrieze.position.set(sx, wallH + 0.06, centerZ);
    houseExteriorGroup.add(sFrieze);
  });

  // C. Helper for Detailed Exterior Framed Windows with Shutters, Mullions & Flower Boxes
  const addExteriorWindow = (x: number, y: number, z: number, rotY: number) => {
    const wg = new THREE.Group();
    wg.position.set(x, y, z);
    wg.rotation.y = rotY;

    const outer = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.12, 0.08), extFasciaMat);
    outer.castShadow = true;
    wg.add(outer);

    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.92, 0.095), extWarmWinMat);
    wg.add(glass);

    // Cross muntin grid bars
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.94, 0.11), extFasciaMat);
    wg.add(vBar);
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.05, 0.11), extFasciaMat);
    wg.add(hBar);

    // Left & right shutters
    [-0.86, 0.86].forEach((sx) => {
      const sh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.1, 0.06), extShutterMat);
      sh.position.set(sx, 0, 0.01);
      sh.castShadow = true;
      wg.add(sh);
    });

    // Sill & blooming flower box underneath
    const sill = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.09, 0.2), extFasciaMat);
    sill.position.set(0, -0.58, 0.06);
    wg.add(sill);

    const fBox = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.2, 0.24), mats.woodDark);
    fBox.position.set(0, -0.7, 0.1);
    wg.add(fBox);

    [-0.4, -0.14, 0.14, 0.4].forEach((bx, bi) => {
      const leaf = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 7, 7),
        new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.8 })
      );
      leaf.position.set(bx, -0.57, 0.11);
      wg.add(leaf);
      const fl = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 6, 6),
        new THREE.MeshStandardMaterial({
          color: [0xf43f5e, 0xfacc15, 0xec4899, 0xa855f7][bi],
          roughness: 0.65,
        })
      );
      fl.position.set(bx, -0.49, 0.14);
      wg.add(fl);
    });

    houseExteriorGroup.add(wg);
  };

  // Front South Facade Windows
  addExteriorWindow(bounds.minX + houseW * 0.22, 1.72, bounds.maxZ + 0.12, 0);
  addExteriorWindow(Math.min(bounds.maxX - 1.75, 3.25), 1.72, bounds.maxZ + 0.12, 0);
  if (houseW >= 16.2) {
    addExteriorWindow(bounds.maxX - 1.55, 1.72, bounds.maxZ + 0.12, 0);
  }
  // Side West & East Exterior Windows
  [-1.95, 1.85].forEach((wz) => {
    addExteriorWindow(bounds.minX - 0.12, 1.72, centerZ + wz * 0.85, -Math.PI / 2);
    addExteriorWindow(bounds.maxX + 0.12, 1.72, centerZ + wz * 0.85, Math.PI / 2);
  });
  // Rear North Exterior Windows overlooking Backyard Garden
  addExteriorWindow(bounds.minX + houseW * 0.25, 1.72, bounds.minZ - 0.12, Math.PI);
  addExteriorWindow(bounds.maxX - houseW * 0.25, 1.72, bounds.minZ - 0.12, Math.PI);

  // Side Exterior AC Condenser Unit on East Wall (clear of paths & windows)
  const acUnit = new THREE.Group();
  acUnit.position.set(bounds.maxX + 0.22, 0.92, centerZ);
  const acBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.56, 0.82),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45, metalness: 0.25 })
  );
  acUnit.add(acBox);
  const acFan = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.21, 0.05, 14),
    extGutterMat
  );
  acFan.rotation.z = Math.PI / 2;
  acFan.position.x = 0.14;
  acUnit.add(acFan);
  houseExteriorGroup.add(acUnit);

  // D. Covered Front Porch Landing, Steps, Turned Balusters, Corbels, Twin Lanterns & Brass Nameplate
  const porchZ = bounds.maxZ + 0.56;
  const porchDeck = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 1.12), extStoneMat);
  porchDeck.position.set(0, 0.04, porchZ);
  porchDeck.receiveShadow = true;
  houseExteriorGroup.add(porchDeck);

  const porchStep = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.045, 0.42), extStoneMat);
  porchStep.position.set(0, 0.022, bounds.maxZ + 1.24);
  porchStep.receiveShadow = true;
  houseExteriorGroup.add(porchStep);

  [-1.36, 1.36].forEach((cx) => {
    const colBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 0.24), extStoneMat);
    colBase.position.set(cx, 0.22, bounds.maxZ + 0.96);
    houseExteriorGroup.add(colBase);

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.095, 2.15, 10), extFasciaMat);
    col.position.set(cx, 1.44, bounds.maxZ + 0.96);
    col.castShadow = true;
    houseExteriorGroup.add(col);

    // Side wooden porch railing + turned vertical balusters
    const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.96), mats.woodDark);
    railTop.position.set(cx, 0.78, bounds.maxZ + 0.5);
    houseExteriorGroup.add(railTop);
    const railBot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.96), mats.woodDark);
    railBot.position.set(cx, 0.18, bounds.maxZ + 0.5);
    houseExteriorGroup.add(railBot);
    for (let bz = 0.2; bz <= 0.8; bz += 0.2) {
      const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.56, 7), extFasciaMat);
      bal.position.set(cx, 0.48, bounds.maxZ + bz);
      houseExteriorGroup.add(bal);
    }

    // Carved wooden eave corbel bracket supporting porch roof beam
    const corbel = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.28), mats.woodDark);
    corbel.position.set(cx, 2.34, bounds.maxZ + 0.84);
    corbel.rotation.x = 0.45;
    houseExteriorGroup.add(corbel);
  });

  // Front Porch Pitched Canopy Roof + Flashing Trim + Columns Beam
  const porchRoofLen = 3.45;
  const porchSlope = new THREE.Mesh(new THREE.BoxGeometry(porchRoofLen, 0.12, 1.38), extRoofMat);
  porchSlope.position.set(0, 2.72, bounds.maxZ + 0.58);
  porchSlope.rotation.x = 0.28;
  porchSlope.castShadow = true;
  houseExteriorGroup.add(porchSlope);

  const porchBeam = new THREE.Mesh(new THREE.BoxGeometry(3.12, 0.16, 0.16), extFasciaMat);
  porchBeam.position.set(0, 2.52, bounds.maxZ + 0.96);
  houseExteriorGroup.add(porchBeam);

  const porchWallFlash = new THREE.Mesh(new THREE.BoxGeometry(porchRoofLen + 0.04, 0.1, 0.1), extFasciaMat);
  porchWallFlash.position.set(0, 2.91, bounds.maxZ - 0.04);
  houseExteriorGroup.add(porchWallFlash);

  // Twin Symmetric Wall-Mounted Porch Lantern Sconces + Brass House Nameplate Plaque
  [-0.92, 0.92].forEach((lx) => {
    const extSconce = new THREE.Group();
    extSconce.position.set(lx, 2.0, bounds.maxZ + 0.09);
    const backPlate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, 0.04), extGutterMat);
    extSconce.add(backPlate);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.14, 8), sconceMetalMat);
    arm.rotation.x = Math.PI / 2;
    arm.position.set(0, -0.04, 0.07);
    extSconce.add(arm);
    const baseCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.05, 8), extGutterMat);
    baseCollar.position.set(0, -0.1, 0.13);
    extSconce.add(baseCollar);
    const lanternBody = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.23, 0.15), porchLanternMat);
    lanternBody.position.set(0, 0.03, 0.13);
    extSconce.add(lanternBody);
    const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.11, 4), extGutterMat);
    lanternCap.rotation.y = Math.PI / 4;
    lanternCap.position.set(0, 0.19, 0.13);
    extSconce.add(lanternCap);
    houseExteriorGroup.add(extSconce);
  });

  const houseSignCanvas = document.createElement('canvas');
  houseSignCanvas.width = 256;
  houseSignCanvas.height = 96;
  const hsCtx = houseSignCanvas.getContext('2d');
  if (hsCtx) {
    hsCtx.fillStyle = '#451a03';
    hsCtx.fillRect(0, 0, 256, 96);
    hsCtx.strokeStyle = '#facc15';
    hsCtx.lineWidth = 6;
    hsCtx.strokeRect(5, 5, 246, 86);
    hsCtx.fillStyle = '#fef3c7';
    hsCtx.font = 'bold 24px Georgia, serif';
    hsCtx.textAlign = 'center';
    hsCtx.fillText('SHANTI NIVAS', 128, 42);
    hsCtx.fillStyle = '#fde047';
    hsCtx.font = 'bold 16px sans-serif';
    hsCtx.fillText(`UMESH & PURNIMA · LV ${level}`, 128, 72);
  }
  const houseSignTex = new THREE.CanvasTexture(houseSignCanvas);
  houseSignTex.colorSpace = THREE.SRGBColorSpace;
  const housePlaque = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.26, 0.04),
    new THREE.MeshStandardMaterial({ map: houseSignTex, roughness: 0.32, metalness: 0.25 })
  );
  housePlaque.position.set(0.92, 1.48, bounds.maxZ + 0.12);
  houseExteriorGroup.add(housePlaque);

  // E. Full Realistic Pitched Gable Roof + Flush Pentagon Gable Walls + Front Cross-Gable + Chimney + Gutters
  const eavesY = wallH + 0.14; // 3.04m
  const roofRise = 2.35;
  const halfSpanZ = (houseD + 1.05) / 2;
  const slopeLen = Math.hypot(halfSpanZ, roofRise);
  const slopeAng = Math.atan2(roofRise, halfSpanZ);
  const roofFullW = houseW + 1.15;

  // Front & Back Main Roof Slopes + Tilted Eaves Fascia + Rake Trim
  [-1, 1].forEach((side) => {
    const slope = new THREE.Mesh(new THREE.BoxGeometry(roofFullW, 0.16, slopeLen), extRoofMat);
    slope.position.set(centerX, eavesY + roofRise / 2, centerZ + side * (halfSpanZ / 2));
    slope.rotation.x = side * slopeAng;
    slope.castShadow = true;
    slope.receiveShadow = true;
    houseExteriorGroup.add(slope);

    const eavesFascia = new THREE.Mesh(new THREE.BoxGeometry(roofFullW + 0.06, 0.14, 0.08), extFasciaMat);
    eavesFascia.position.set(centerX, eavesY - 0.03, centerZ + side * halfSpanZ);
    eavesFascia.rotation.x = side * slopeAng;
    houseExteriorGroup.add(eavesFascia);

    // Side Rake Fascia Boards along West & East roof edges
    [-1, 1].forEach((xSide) => {
      const rake = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.15, slopeLen), extFasciaMat);
      rake.position.set(
        centerX + xSide * (roofFullW / 2 - 0.02),
        eavesY + roofRise / 2 - 0.01,
        centerZ + side * (halfSpanZ / 2)
      );
      rake.rotation.x = side * slopeAng;
      houseExteriorGroup.add(rake);
    });
  });

  // Top Roof Ridge Cap
  const ridgeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, roofFullW + 0.06, 10), extRoofMat);
  ridgeCap.rotation.z = Math.PI / 2;
  ridgeCap.position.set(centerX, eavesY + roofRise + 0.04, centerZ);
  houseExteriorGroup.add(ridgeCap);

  // Left & Right Gable End Pentagon Walls (exact roof slope match -> zero corner/eave gaps!)
  const gableBaseY = wallH + 0.08;
  const eaveWallTopY = eavesY - gableBaseY + roofRise * (0.525 / halfSpanZ) - 0.03;
  const peakWallTopY = eavesY - gableBaseY + roofRise - 0.03;
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-houseD / 2, 0);
  gableShape.lineTo(houseD / 2, 0);
  gableShape.lineTo(houseD / 2, eaveWallTopY);
  gableShape.lineTo(0, peakWallTopY);
  gableShape.lineTo(-houseD / 2, eaveWallTopY);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.24, bevelEnabled: false });
  gableGeo.rotateY(Math.PI / 2);

  [bounds.minX - 0.12, bounds.maxX - 0.12].forEach((gx, idx) => {
    const gable = new THREE.Mesh(gableGeo, wallMat);
    gable.position.set(gx, gableBaseY, centerZ);
    gable.castShadow = true;
    houseExteriorGroup.add(gable);

    // Gable Louvered Attic Vent + Decorative King-Post Trim
    const ventX = idx === 0 ? bounds.minX - 0.15 : bounds.maxX + 0.15;
    const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 12), extShutterMat);
    vent.rotation.z = Math.PI / 2;
    vent.position.set(ventX, gableBaseY + 1.05, centerZ);
    houseExteriorGroup.add(vent);
    const ventRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 6, 16), extFasciaMat);
    ventRing.rotation.y = Math.PI / 2;
    ventRing.position.set(ventX, gableBaseY + 1.05, centerZ);
    houseExteriorGroup.add(ventRing);
  });

  // Rooftop Solar PV Panels on South/Front Main Roof Slope (flanking Cross-Gable Dormer)
  const solarMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    emissive: 0x0284c7,
    emissiveIntensity: 0.16,
    roughness: 0.14,
    metalness: 0.72,
    clearcoat: 0.85,
  });
  [-houseW * 0.28, houseW * 0.28].forEach((sx) => {
    const pGrp = new THREE.Group();
    const pz = centerZ + halfSpanZ * 0.5;
    const py = eavesY + roofRise * 0.5 + 0.11;
    pGrp.position.set(centerX + sx, py, pz);
    pGrp.rotation.x = slopeAng;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.05, 1.45), extGutterMat);
    pGrp.add(frame);
    const cell = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 1.3), solarMat);
    pGrp.add(cell);
    houseExteriorGroup.add(pGrp);
  });

  // Front Center Cross-Gable Dormer Peak (valley-trimmed so back NEVER pokes past main ridge/slope!)
  const crossGableW = 4.3;
  const cgHalfW = crossGableW / 2;
  const crossGableRise = 1.68;
  const zRidgeMeet = centerZ + halfSpanZ * (1 - crossGableRise / roofRise);
  const cgFrontZ = bounds.maxZ + 0.02;
  const cgWallDepth = Math.max(1.2, cgFrontZ - zRidgeMeet);

  const cgShape = new THREE.Shape();
  cgShape.moveTo(-cgHalfW, 0);
  cgShape.lineTo(cgHalfW, 0);
  cgShape.lineTo(0, crossGableRise - 0.02);
  cgShape.closePath();
  const cgGeo = new THREE.ExtrudeGeometry(cgShape, { depth: cgWallDepth, bevelEnabled: false });
  const crossGableBody = new THREE.Mesh(cgGeo, wallMat);
  crossGableBody.position.set(0, gableBaseY, zRidgeMeet);
  crossGableBody.castShadow = true;
  houseExteriorGroup.add(crossGableBody);

  const cgRoofOverhangX = 0.32;
  const cgSpanX = cgHalfW + cgRoofOverhangX;
  const cgSlopeLen = Math.hypot(cgSpanX, crossGableRise);
  const cgSlopeAng = Math.atan2(crossGableRise, cgSpanX);
  const cgRoofFrontZ = bounds.maxZ + 0.42;
  const cgRoofBackZ = zRidgeMeet - 0.14;
  const cgRoofDepth = Math.max(1.4, cgRoofFrontZ - cgRoofBackZ);
  const cgRoofCenterZ = (cgRoofFrontZ + cgRoofBackZ) / 2;

  [-1, 1].forEach((side) => {
    const cgRoof = new THREE.Mesh(
      new THREE.BoxGeometry(cgSlopeLen, 0.14, cgRoofDepth),
      extRoofMat
    );
    cgRoof.position.set(
      side * (cgSpanX / 2),
      eavesY + crossGableRise / 2 + 0.02,
      cgRoofCenterZ
    );
    cgRoof.rotation.z = -side * cgSlopeAng;
    cgRoof.castShadow = true;
    cgRoof.receiveShadow = true;
    houseExteriorGroup.add(cgRoof);

    // Front Cross-Gable Bargeboard Fascia
    const cgBarge = new THREE.Mesh(
      new THREE.BoxGeometry(cgSlopeLen + 0.06, 0.13, 0.08),
      extFasciaMat
    );
    cgBarge.position.set(
      side * (cgSpanX / 2),
      eavesY + crossGableRise / 2 + 0.01,
      cgRoofFrontZ - 0.02
    );
    cgBarge.rotation.z = -side * cgSlopeAng;
    houseExteriorGroup.add(cgBarge);
  });

  const cgRidgeCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, cgRoofDepth + 0.04, 10),
    extRoofMat
  );
  cgRidgeCap.rotation.x = Math.PI / 2;
  cgRidgeCap.position.set(0, eavesY + crossGableRise + 0.04, cgRoofCenterZ);
  houseExteriorGroup.add(cgRidgeCap);

  // Arched Attic Window on Cross-Gable Front Face
  const atticWinFrame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.88, 0.08), extFasciaMat);
  atticWinFrame.position.set(0, eavesY + 0.64, bounds.maxZ + 0.03);
  houseExteriorGroup.add(atticWinFrame);
  const atticWinGlass = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.72, 0.095), extWarmWinMat);
  atticWinGlass.position.set(0, eavesY + 0.64, bounds.maxZ + 0.035);
  houseExteriorGroup.add(atticWinGlass);
  const atticWinTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.095, 16, 1, false, 0, Math.PI),
    extWarmWinMat
  );
  atticWinTop.rotation.x = Math.PI / 2;
  atticWinTop.rotation.z = Math.PI / 2;
  atticWinTop.position.set(0, eavesY + 0.98, bounds.maxZ + 0.035);
  houseExteriorGroup.add(atticWinTop);
  const atticCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.9, 0.11), extFasciaMat);
  atticCrossV.position.set(0, eavesY + 0.7, bounds.maxZ + 0.04);
  houseExteriorGroup.add(atticCrossV);
  const atticCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.045, 0.11), extFasciaMat);
  atticCrossH.position.set(0, eavesY + 0.67, bounds.maxZ + 0.04);
  houseExteriorGroup.add(atticCrossH);

  // Brick Chimney Stack + Roof Flashing Apron + Terracotta Flue Pots + Rain Cap Hood
  const chimney = new THREE.Group();
  const chimZ = centerZ - houseD * 0.18;
  const chimRoofY = eavesY + roofRise * (1 - Math.abs(chimZ - centerZ) / halfSpanZ);
  chimney.position.set(centerX + houseW * 0.28, chimRoofY + 0.45, chimZ);
  const chimFlash = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.22, 0.94), extGutterMat);
  chimFlash.position.y = -0.48;
  chimFlash.rotation.x = -slopeAng;
  chimney.add(chimFlash);
  const chimShaft = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.9, 0.76), extStoneMat);
  chimShaft.castShadow = true;
  chimney.add(chimShaft);
  const chimCrown = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.14, 0.9), extFasciaMat);
  chimCrown.position.y = 0.98;
  chimney.add(chimCrown);
  [-0.18, 0.18].forEach((px) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.28, 10), extRoofMat);
    pot.position.set(px, 1.17, 0);
    chimney.add(pot);
  });
  const chimHood = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.44), extGutterMat);
  chimHood.position.y = 1.4;
  chimney.add(chimHood);
  houseExteriorGroup.add(chimney);

  // Front & Rear Eaves Gutters + Corner Downspouts
  [-1, 1].forEach((side) => {
    const gutter = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, roofFullW, 8), extGutterMat);
    gutter.rotation.z = Math.PI / 2;
    gutter.position.set(centerX, eavesY - 0.1, centerZ + side * halfSpanZ);
    houseExteriorGroup.add(gutter);
  });

  [bounds.minX - 0.08, bounds.maxX + 0.08].forEach((dx) => {
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, eavesY - 0.1, 8), extGutterMat);
    spout.position.set(dx, (eavesY - 0.1) / 2, bounds.maxZ + 0.22);
    houseExteriorGroup.add(spout);
  });

  const sharedMaterials = new Set<THREE.Material>([
    mats.grassGround,
    mats.woodFloor,
    mats.tileFloor,
    mats.marbleFloor,
    mats.wallWarm,
    mats.wallCream,
    mats.wallMint,
    mats.woodDark,
    mats.woodLight,
    mats.chrome,
    mats.glass,
    mats.roofTile,
    mats.ceramicWhite,
    mats.waterPool,
    mats.fabricCoral,
    mats.fabricTeal,
    mats.roadAsphalt,
    mats.walkwayStone,
    mats.sidewalkPaver,
  ]);
  const sharedTextures = new Set<THREE.Texture>();
  sharedMaterials.forEach((m) => {
    const std = m as THREE.MeshStandardMaterial;
    if (std.map) sharedTextures.add(std.map);
    if (std.bumpMap) sharedTextures.add(std.bumpMap);
    if (std.roughnessMap) sharedTextures.add(std.roughnessMap);
  });

  return {
    root: sceneRoot,
    obstacles,
    aquarium,
    cat,
    dog,
    diamondCat,
    diamondDog,
    catFeeding,
    dogFeeding,
    petTower,
    drivewayCar,
    dirtGroup,
    tvScreenMat,
    officeLaptopLight,
    updateOfficeLaptop,
    indoorLights,
    bathroomDoorPivot,
    kitchenDoorPivot,
    bedroomDoorPivot,
    wardrobeLeftPivot,
    wardrobeRightPivot,
    frontDoorPivot,
    gardenGateLeftPivot,
    gardenGateRightPivot,
    drivewayGateLeftPivot,
    drivewayGateRightPivot,
    bathroomRoof,
    kitchenRoof,
    bedroomRoof,
    bathroomCutaway,
    kitchenCutaway,
    bedroomCutaway,
    houseExteriorGroup,
    bathNorthWall,
    northWall,
    westWall,
    eastWall,
    bathWestWall,
    bedWestWall,
    bedNorthWall,
    kitchenEastWall,
    kitchenNorthWall,
    bathroomMirror,
    bathroomFaucetWater,
    kitchenFaucetWater,
    sinkFoamGroup,
    kSinkWaterMesh,
    dirtySinkPlates,
    dishRackPlates,
    stoveSteamGroup,
    stoveFlames,
    panFoodStages,
    stoveSizzleSparks,
    potSoupMesh,
    tiffinLayers,
    washerMachineGroup,
    washerDoorPivot,
    washerDrum,
    washerInsideClothes,
    washerFoamGroup,
    washerDrawer,
    washerLedMat,
    dirtyBasketClothes,
    foldedClothesPile,
    parkedVacuum,
    tiktokRingMat,
    tiktokSparkles,
    dirtSpots,
    dirtCoords,
    wallFans,
    diningFoodStages,
    diningSteamGroup,
    diningJuiceFills,
    popcornBowl,
    tvCoffeeDrinks,
    tvCoffeeRemote,
    tvGlowLight,
    updateTvScreen,
    clockHourPivot,
    clockMinutePivot,
    clockSecondPivot,
    updateDigitalClock,
    outdoor,
    gardenBed,
    neighborHouses,
    nepalWorld,
    bounds,
    updateHouseNightLights: (isNightOrDusk: boolean) => {
      porchLanternMat.emissiveIntensity = isNightOrDusk ? 2.45 : 0;
      lanternGlowMat.emissiveIntensity = isNightOrDusk ? 2.35 : 0;
      extWarmWinMat.emissiveIntensity = isNightOrDusk ? 2.15 : 0;
      houseCeilingLedMat.emissiveIntensity = isNightOrDusk ? 2.0 : 0;
      bathLampBarMat.emissiveIntensity = isNightOrDusk ? 1.95 : 0;
      bedLampShadeMat.emissiveIntensity = isNightOrDusk ? 2.1 : 0;
      shopSignMat.emissiveIntensity = isNightOrDusk ? 1.55 : 0;
      officeSignMat.emissiveIntensity = isNightOrDusk ? 1.55 : 0;
      nightPoolMat.opacity = isNightOrDusk ? 0.42 : 0;
      for (let i = 0; i < nightPoolMeshes.length; i++) {
        nightPoolMeshes[i].visible = isNightOrDusk;
      }
    },
    syncOwnedItems,
    detachExterior: (): ReusedExteriorContext => {
      sceneRoot.remove(outdoorGroup);
      sceneRoot.remove(neighborsGroup);
      sceneRoot.remove(nepalWorld.group);
      return {
        level,
        outdoorGroup,
        outdoor,
        outdoorObstacles,
        outdoorLights,
        neighborsGroup,
        neighborHouses,
        nepalWorld,
        staticExteriorObstacles,
        staticExteriorLights,
      };
    },
    dispose: (keepExterior = false) => {
      isDisposed = true;
      if (!keepExterior) {
        outdoor.dispose();
        neighborHouses.forEach((n) => n.dispose());
        nepalWorld.dispose();
      }
      aquarium.dispose();
      cat.dispose();
      dog.dispose();
      diamondCat.dispose();
      diamondDog.dispose();
      catFeeding.dispose();
      dogFeeding.dispose();
      petTower.dispose();
      gardenBed.dispose();
      bathroomMirror.dispose();
      const disposedGeos = new Set<THREE.BufferGeometry>();
      const disposedMats = new Set<THREE.Material>();
      const disposedTexs = new Set<THREE.Texture>();
      root.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry && !disposedGeos.has(mesh.geometry)) {
          disposedGeos.add(mesh.geometry);
          mesh.geometry.dispose();
        }
        const matList = Array.isArray(mesh.material)
          ? mesh.material
          : mesh.material
            ? [mesh.material]
            : [];
        for (let i = 0; i < matList.length; i++) {
          const m = matList[i];
          if (!m || sharedMaterials.has(m) || disposedMats.has(m)) continue;
          disposedMats.add(m);
          const std = m as THREE.MeshStandardMaterial;
          if (std.map && !sharedTextures.has(std.map) && !disposedTexs.has(std.map)) {
            disposedTexs.add(std.map);
            std.map.dispose();
          }
          if (
            std.emissiveMap &&
            !sharedTextures.has(std.emissiveMap) &&
            !disposedTexs.has(std.emissiveMap)
          ) {
            disposedTexs.add(std.emissiveMap);
            std.emissiveMap.dispose();
          }
          m.dispose();
        }
      });
      nightPoolTex.dispose();
      housePoolGeoLarge.dispose();
      housePoolGeoSmall.dispose();
      tvTexture.dispose();
      analogDialTex?.dispose();
      digitalClockTex?.dispose();
      shopSignTex.dispose();
      officeSignTex.dispose();
      laptopTex.dispose();
      monitorTex.dispose();
      couplePortraitTex.dispose();
      pbPlaqueTex.dispose();
      dogSignTex.dispose();
      roofTileTex.dispose();
      stoneBrickTex.dispose();
      houseSignTex.dispose();
    },
  };
}
