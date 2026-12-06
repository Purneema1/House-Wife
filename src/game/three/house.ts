import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { HouseLevel, InteractiveStation, RoomId, ShopItemId } from '../types';
import { ProceduralMaterialLibrary } from './materials';
import {
  AquariumRig,
  PetRig,
  createAquariumModel,
  createCarModel,
  createCatModel,
  createDogModel,
} from './pets';

export interface ObstacleBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface HouseWorldRefs {
  root: THREE.Group;
  obstacles: ObstacleBox[];
  aquarium: AquariumRig | null;
  cat: PetRig | null;
  dog: PetRig | null;
  drivewayCar: THREE.Group | null;
  dirtGroup: THREE.Group;
  tvScreenMat: THREE.MeshStandardMaterial | null;
  indoorLights: THREE.PointLight[];
  bathroomDoorPivot: THREE.Group;
  kitchenDoorPivot: THREE.Group;
  bedroomDoorPivot: THREE.Group;
  frontDoorPivot: THREE.Group;
  bathroomRoof: THREE.Mesh;
  kitchenRoof: THREE.Mesh;
  bedroomRoof: THREE.Mesh;
  bathroomCutaway: THREE.Group;
  kitchenCutaway: THREE.Group;
  bedroomCutaway: THREE.Group;
  bathNorthWall: THREE.Mesh;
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
  ceilingFan: THREE.Group;
  diningFoodStages: THREE.Group[];
  diningSteamGroup: THREE.Group;
  diningJuiceFills: THREE.Mesh[];
  popcornBowl: THREE.Group;
  tvCoffeeDrinks: THREE.Group;
  tvCoffeeRemote: THREE.Mesh;
  tvGlowLight: THREE.PointLight;
  updateTvScreen: (channel: number, elapsed: number, isOn: boolean) => void;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  dispose: () => void;
}

export function getHouseBounds(level: HouseLevel) {
  switch (level) {
    case 1:
    case 2:
      return { minX: -5.5, maxX: 5.5, minZ: -4.2, maxZ: 3.6 };
    case 3:
      return { minX: -6.6, maxX: 6.6, minZ: -4.8, maxZ: 4.0 };
    case 4:
      return { minX: -8.0, maxX: 8.0, minZ: -5.5, maxZ: 4.5 };
    case 5:
      return { minX: -9.6, maxX: 9.6, minZ: -6.2, maxZ: 5.0 };
  }
}

export function getInteractiveStations(
  level: HouseLevel,
  ownedItems: ShopItemId[],
  umeshAtOffice: boolean,
  currentRoom: RoomId = 'living',
  doorsOpen: { bathroom: boolean; kitchen: boolean; bedroom: boolean } = {
    bathroom: false,
    kitchen: false,
    bedroom: false,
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
        x: -4.15,
        z: 1.75,
        radius: 1.55,
        taskId: 'brush_teeth',
      },
      {
        id: 'bathroom_exit',
        label: 'Bathroom Doorway',
        actionLabel: 'Exit Bathroom',
        x: -2.65,
        z: 1.65,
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
        x: 3.9,
        z: -2.55,
        radius: 1.45,
        taskId: 'cook_breakfast',
      },
      {
        id: 'kitchen_sink',
        label: 'Dishwashing Sink',
        actionLabel: 'Wash Dishes',
        x: 2.65,
        z: -2.65,
        radius: 1.35,
        taskId: 'wash_dishes',
      },
      {
        id: 'kitchen_exit',
        label: 'Kitchen Doorway',
        actionLabel: 'Exit Kitchen',
        x: 3.2,
        z: -0.95,
        radius: 1.0,
      }
    );
    return stations;
  }

  if (currentRoom === 'bedroom') {
    stations.push(
      {
        id: 'bedroom_bed',
        label: has('bed_upgrade') ? 'King Luxury Bed' : 'Cozy Bed',
        actionLabel: 'Sleep (Next Day)',
        x: -2.8,
        z: -2.0,
        radius: 1.65,
        taskId: 'sleep',
      },
      {
        id: 'bedroom_exit',
        label: 'Bedroom Doorway',
        actionLabel: 'Exit Bedroom',
        x: -2.65,
        z: -2.3,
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
      x: -1.85,
      z: 1.65,
      radius: 1.35,
    },
    {
      id: 'kitchen_door',
      label: 'Kitchen Door',
      actionLabel: doorsOpen.kitchen ? 'Enter Kitchen' : 'Open Kitchen Door',
      x: 3.2,
      z: -0.05,
      radius: 1.35,
    },
    {
      id: 'bedroom_door',
      label: 'Bedroom Door',
      actionLabel: doorsOpen.bedroom ? 'Enter Bedroom' : 'Open Bedroom Door',
      x: -1.85,
      z: -2.3,
      radius: 1.35,
    },
    {
      id: 'laundry_area',
      label: has('washing_machine') ? 'Washing Machine' : 'Laundry Bucket',
      actionLabel: 'Wash / Fold Laundry',
      x: -1.25,
      z: 2.02,
      radius: 1.45,
      taskId: 'wash_clothes',
    },
    {
      id: 'dining_table',
      label: has('dining_table_upgrade') ? 'Marble Dining Table' : 'Dining Table',
      actionLabel: 'Eat Meal Together',
      x: 3.45,
      z: 2.12,
      radius: 1.65,
      taskId: 'eat_breakfast',
    },
    {
      id: 'living_floor',
      label: has('vacuum_cleaner') ? 'Vacuum Zone' : 'Sweep Floor',
      actionLabel: 'Clean House',
      x: 0.0,
      z: 0.8,
      radius: 1.55,
      taskId: 'vacuum_clean',
    },
    {
      id: 'sofa_tv',
      label: has('television') ? 'Smart TV & Sofa' : 'Living Lounge',
      actionLabel: 'Watch TV & Relax',
      x: -0.2,
      z: -0.45,
      radius: 1.45,
      taskId: 'watch_tv',
    },
    {
      id: 'creator_corner',
      label: has('ring_light') ? 'Creator Ring-Light Studio' : 'TikTok Phone Corner',
      actionLabel: 'Record TikTok',
      x: 1.35,
      z: 1.9,
      radius: 1.45,
      taskId: 'tiktok_video',
    },
    {
      id: 'shop_gate',
      label: 'Shopping Gate & Mailbox',
      actionLabel: 'Open Shopping Mall',
      x: 0.0,
      z: 5.8,
      radius: 1.8,
    }
  );

  if (has('aquarium_fish')) {
    stations.push({
      id: 'aquarium',
      label: 'Fish Aquarium',
      actionLabel: 'Feed & Clean Fish',
      x: -1.45,
      z: -3.0,
      radius: 1.55,
      taskId: 'feed_fish',
    });
  }

  if (has('cat')) {
    stations.push({
      id: 'cat_spot',
      label: 'Whiskers (Cat)',
      actionLabel: 'Feed & Pet Cat',
      x: -0.9,
      z: 0.0,
      radius: 1.55,
      taskId: 'feed_cat',
    });
  }

  if (has('dog')) {
    stations.push({
      id: 'dog_spot',
      label: 'Bruno (Dog)',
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
      label: 'Umesh Office Work',
      actionLabel: 'Play Office Work',
      x: 6.4,
      z: 6.8,
      radius: 1.85,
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
  isSoftwareGl: boolean
): HouseWorldRefs {
  const root = new THREE.Group();
  const obstacles: ObstacleBox[] = [];
  const has = (id: ShopItemId) => ownedItems.includes(id);
  const bounds = getHouseBounds(level);
  const houseW = bounds.maxX - bounds.minX;
  const houseD = bounds.maxZ - bounds.minZ;
  const centerX = (bounds.minX + bounds.maxX) / 2;
  const centerZ = (bounds.minZ + bounds.maxZ) / 2;
  const indoorLights: THREE.PointLight[] = [];

  // 1. Expansive Ground Lawn + Road + Walkway + Driveway
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), mats.grassGround);
  lawn.rotation.x = -Math.PI / 2;
  lawn.receiveShadow = true;
  root.add(lawn);

  const road = new THREE.Mesh(new THREE.PlaneGeometry(140, 5.2), mats.roadAsphalt);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.015, 13.8);
  road.receiveShadow = true;
  root.add(road);

  const walkwayMat = new THREE.MeshStandardMaterial({
    color: level >= 4 ? 0xf1f5f9 : 0xcbd5e1,
    roughness: 0.72,
  });
  const walkway = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.04, 7.6), walkwayMat);
  walkway.position.set(0, 0.02, 7.8);
  walkway.receiveShadow = true;
  root.add(walkway);

  const drivewayMat = new THREE.MeshStandardMaterial({
    color: level >= 3 ? 0x94a3b8 : 0xa8a29e,
    roughness: 0.78,
  });
  const driveway = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.035, 8.2), drivewayMat);
  driveway.position.set(7.4, 0.02, 7.6);
  driveway.receiveShadow = true;
  root.add(driveway);

  // 2. House Foundation & Floors
  const floorMat = level >= 4 ? mats.marbleFloor : mats.woodFloor;
  const houseFloor = new THREE.Mesh(new THREE.BoxGeometry(houseW, 0.14, houseD), floorMat);
  houseFloor.position.set(centerX, 0.07, centerZ);
  houseFloor.receiveShadow = true;
  root.add(houseFloor);

  // Bathroom Tiled Floor (x: -5.5..-2.3, z: -0.3..3.6)
  const bathFloor = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.9), mats.tileFloor);
  bathFloor.rotation.x = -Math.PI / 2;
  bathFloor.position.set(-3.9, 0.148, 1.65);
  bathFloor.receiveShadow = true;
  root.add(bathFloor);

  const bathmat = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 0.025, 0.72),
    new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.95 })
  );
  bathmat.position.set(-4.15, 0.16, 1.75);
  root.add(bathmat);

  // Kitchen Tiled Floor (x: 2.0..5.5, z: -4.2..-0.5)
  const kitchenFloor = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 3.7), mats.tileFloor);
  kitchenFloor.rotation.x = -Math.PI / 2;
  kitchenFloor.position.set(3.75, 0.148, -2.35);
  kitchenFloor.receiveShadow = true;
  root.add(kitchenFloor);

  // Living Room & Bedroom Rugs
  const rugColors = [0xfda4af, 0xfb7185, 0x38bdf8, 0xf59e0b, 0xa855f7];
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(3.1, 0.025, 2.2),
    new THREE.MeshStandardMaterial({ color: rugColors[level - 1], roughness: 0.92 })
  );
  rug.position.set(-0.2, 0.155, -0.3);
  rug.receiveShadow = true;
  root.add(rug);

  const bedRug = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 0.022, 1.6),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.95 })
  );
  bedRug.position.set(-3.9, 0.152, -2.3);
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

  if (bounds.maxZ > 3.61) {
    // Lv3-5: full left south wall is separate from bathroom south wall
    const leftSouthLen = -0.6 - bounds.minX;
    const leftSouthWall = new THREE.Mesh(new THREE.BoxGeometry(leftSouthLen, 2.55, 0.22), wallMat);
    leftSouthWall.position.set(bounds.minX + leftSouthLen / 2, 1.4, bounds.maxZ);
    leftSouthWall.castShadow = true;
    bathroomCutaway.add(leftSouthWall);
  } else {
    // Lv1-2: living hall portion from -2.3 to -0.6 stays visible; -5.5 to -2.3 is in bathroomCutaway
    const hallLeftSouth = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.55, 0.22), wallMat);
    hallLeftSouth.position.set(-1.45, 1.4, bounds.maxZ);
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

  const frontWelcomeMat = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 0.02, 0.56),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.92 })
  );
  frontWelcomeMat.position.set(0, 0.03, bounds.maxZ + 0.42);
  root.add(frontWelcomeMat);

  // Porch Lantern beside Front Door
  const porchLantern = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.24, 0.16),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfbbf24, emissiveIntensity: 1.1 })
  );
  porchLantern.position.set(-0.92, 2.0, bounds.maxZ + 0.16);
  root.add(porchLantern);

  const frontDoorPivot = createDoorLeaf(1.12, 2.06, mats.woodDark, mats.chrome, true, false);
  frontDoorPivot.position.set(-0.56, 0.14, bounds.maxZ);
  root.add(frontDoorPivot);

  // 4. SEPARATE ROOM 1: ENCLOSED BATHROOM (x: -5.5..-2.3, z: -0.3..3.6) WITH DOOR & ROOF
  // Partition wall between Bedroom & Bathroom (x: -5.5..-2.3, z: -0.3)
  const bathNorthWall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.55, 0.18), wallMat);
  bathNorthWall.position.set(-3.9, 1.4, -0.3);
  bathNorthWall.castShadow = true;
  root.add(bathNorthWall);

  // Bathroom own West wall (needed on Lv3-5 when exterior westWall shifts outward)
  if (bounds.minX < -5.51) {
    const bathWestWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 3.9), wallMat);
    bathWestWall.position.set(-5.5, 1.4, 1.65);
    bathWestWall.castShadow = true;
    root.add(bathWestWall);
  }

  // Bathroom South wall (always enclosed at z = 3.6; cutaway when camera views inside bathroom)
  const bathSouthWall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.55, 0.22), wallMat);
  bathSouthWall.position.set(-3.9, 1.4, 3.6);
  bathSouthWall.castShadow = true;
  bathroomCutaway.add(bathSouthWall);

  // Bathroom East Wall separating Bathroom from Living Hall (x: -2.3, doorway z: 1.1..2.2)
  const bathEastUpper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 1.42), wallMat);
  bathEastUpper.position.set(-2.3, 1.4, 0.4);
  bathEastUpper.castShadow = true;
  bathroomCutaway.add(bathEastUpper);

  const bathEastLower = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 1.42), wallMat);
  bathEastLower.position.set(-2.3, 1.4, 2.9);
  bathEastLower.castShadow = true;
  bathroomCutaway.add(bathEastLower);

  const bathDoorHeader = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.45, 1.2), mats.woodDark);
  bathDoorHeader.position.set(-2.3, 2.42, 1.65);
  bathroomCutaway.add(bathDoorHeader);

  [1.1, 2.2].forEach((jz) => {
    const jPost = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.2, 0.08), mats.woodDark);
    jPost.position.set(-2.3, 1.24, jz);
    root.add(jPost);
  });

  const bathroomDoorPivot = createDoorLeaf(1.04, 2.06, mats.woodLight, mats.chrome, true, true);
  bathroomDoorPivot.position.set(-2.3, 0.14, 1.13);
  root.add(bathroomDoorPivot);

  // Bathroom Privacy Roof (closed until she opens/enters bathroom!)
  const bathroomRoof = new THREE.Mesh(
    new THREE.BoxGeometry(3.35, 0.12, 4.0),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75 })
  );
  bathroomRoof.position.set(-3.9, 2.72, 1.65);
  root.add(bathroomRoof);

  // Detailed Bathroom Interior: Vanity, Sink, Faucet, Running Water, REAL REFLECTOR MIRROR, Toothbrushes, Toothpaste, Face Wash, Towels
  const vanityGroup = new THREE.Group();
  vanityGroup.position.set(-4.95, 0.14, 1.75);
  obstacles.push({ minX: -5.5, maxX: -4.53, minZ: 0.98, maxZ: 2.52 });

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

  const vanityLampBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.07, 0.92),
    new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xfde047,
      emissiveIntensity: 1.2,
    })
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
  towelRack.position.set(-3.75, 1.48, -0.15);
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

  // Bathroom Toilet + Toilet Paper + Shower
  const toilet = new THREE.Group();
  toilet.position.set(-4.8, 0.14, 0.42);
  obstacles.push({ minX: -5.5, maxX: -4.52, minZ: 0.14, maxZ: 0.72 });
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
  tpRoll.position.set(-5.25, 0.72, 0.88);
  root.add(tpRoll);

  // Flush handle & cozy Bathroom Vanity Mat
  const flushLever = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.03), mats.chrome);
  flushLever.position.set(-4.84, 0.88, 0.62);
  root.add(flushLever);

  const bathMat = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.025, 1.35),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.94 })
  );
  bathMat.position.set(-4.1, 0.155, 1.75);
  root.add(bathMat);

  // Bathroom Wall Shelf + Shampoo, Conditioner & Lotion Bottles
  const bathShelf = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.95), mats.woodLight);
  bathShelf.position.set(-5.25, 1.45, 0.42);
  root.add(bathShelf);
  [
    { dz: 0.14, h: 0.22, color: 0xa855f7 },
    { dz: 0.42, h: 0.18, color: 0xf59e0b },
    { dz: 0.68, h: 0.2, color: 0xec4899 },
  ].forEach(({ dz, h, color }) => {
    const btl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.042, h, 10),
      new THREE.MeshStandardMaterial({ color, roughness: 0.3 })
    );
    btl.position.set(-5.24, 1.47 + h / 2, dz);
    root.add(btl);
  });

  // Shower Glass Screen + Mixer Valve + Drain
  const showerScreen = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.85, 1.1), mats.glass);
  showerScreen.position.set(-4.15, 1.08, 2.98);
  root.add(showerScreen);
  obstacles.push({ minX: -4.22, maxX: -4.08, minZ: 2.42, maxZ: 3.56 });

  const showerValve = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 10), mats.chrome);
  showerValve.rotation.x = Math.PI / 2;
  showerValve.position.set(-3.4, 1.25, 3.45);
  root.add(showerValve);

  const showerDrain = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.012, 12), mats.chrome);
  showerDrain.position.set(-3.45, 0.15, 3.12);
  root.add(showerDrain);

  const showerHead = new THREE.Group();
  showerHead.position.set(-3.4, 2.22, 3.32);
  const sPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.35, 8), mats.chrome);
  sPipe.rotation.x = Math.PI / 2.3;
  showerHead.add(sPipe);
  const sPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.04, 14), mats.chrome);
  sPlate.position.set(0, -0.06, -0.18);
  sPlate.rotation.x = 0.35;
  showerHead.add(sPlate);
  root.add(showerHead);

  // 5. SEPARATE ROOM 2: ENCLOSED BEDROOM (x: -5.5..-2.3, z: -4.2..-0.3) WITH DOOR & ROOF
  if (bounds.minX < -5.51) {
    const bedWestWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 3.9), wallMat);
    bedWestWall.position.set(-5.5, 1.4, -2.25);
    bedWestWall.castShadow = true;
    root.add(bedWestWall);
  }
  if (bounds.minZ < -4.21) {
    const bedNorthWall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.55, 0.18), wallMat);
    bedNorthWall.position.set(-3.9, 1.4, -4.2);
    bedNorthWall.castShadow = true;
    root.add(bedNorthWall);
  }

  const bedEastUpper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 1.45), wallMat);
  bedEastUpper.position.set(-2.3, 1.4, -3.48);
  bedEastUpper.castShadow = true;
  bedroomCutaway.add(bedEastUpper);

  const bedEastLower = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 1.45), wallMat);
  bedEastLower.position.set(-2.3, 1.4, -1.03);
  bedEastLower.castShadow = true;
  bedroomCutaway.add(bedEastLower);

  const bedDoorHeader = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.45, 1.15), mats.woodDark);
  bedDoorHeader.position.set(-2.3, 2.42, -2.28);
  bedroomCutaway.add(bedDoorHeader);

  [-2.82, -1.76].forEach((jz) => {
    const jPost = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.2, 0.08), mats.woodDark);
    jPost.position.set(-2.3, 1.24, jz);
    root.add(jPost);
  });

  const bedroomDoorPivot = createDoorLeaf(1.04, 2.06, mats.woodDark, mats.chrome, false, true);
  bedroomDoorPivot.position.set(-2.3, 0.14, -2.8);
  root.add(bedroomDoorPivot);

  const bedroomRoof = new THREE.Mesh(
    new THREE.BoxGeometry(3.35, 0.12, 4.0),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.78 })
  );
  bedroomRoof.position.set(-3.9, 2.72, -2.25);
  root.add(bedroomRoof);

  // Detailed Bedroom Furniture
  const bedGroup = new THREE.Group();
  bedGroup.position.set(-4.05, 0.14, -2.45);
  const isKingBed = has('bed_upgrade') || level >= 4;
  const bedW = isKingBed ? 2.05 : 1.55;
  obstacles.push({
    minX: -4.05 - bedW / 2,
    maxX: -4.05 + bedW / 2,
    minZ: -3.55,
    maxZ: -1.35,
  });
  obstacles.push({
    minX: -4.05 + bedW / 2 + 0.08,
    maxX: -4.05 + bedW / 2 + 0.56,
    minZ: -3.52,
    maxZ: -3.02,
  });
  const bedFrame = new THREE.Mesh(
    new THREE.BoxGeometry(bedW, 0.32, 2.2),
    isKingBed ? mats.woodDark : mats.woodLight
  );
  bedFrame.position.y = 0.16;
  bedFrame.castShadow = true;
  bedGroup.add(bedFrame);

  const mattress = new THREE.Mesh(new THREE.BoxGeometry(bedW - 0.14, 0.22, 2.04), mats.ceramicWhite);
  mattress.position.y = 0.42;
  bedGroup.add(mattress);

  const blanket = new THREE.Mesh(
    new THREE.BoxGeometry(bedW - 0.1, 0.24, 1.35),
    isKingBed ? mats.fabricTeal : mats.fabricCoral
  );
  blanket.position.set(0, 0.43, 0.32);
  bedGroup.add(blanket);

  const headboard = new THREE.Mesh(
    new THREE.BoxGeometry(bedW, isKingBed ? 1.05 : 0.72, 0.14),
    mats.woodDark
  );
  headboard.position.set(0, isKingBed ? 0.55 : 0.4, -1.04);
  headboard.castShadow = true;
  bedGroup.add(headboard);

  [-bedW * 0.25, bedW * 0.25].forEach((px) => {
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.13, 0.36), mats.ceramicWhite);
    pillow.position.set(px, 0.56, -0.75);
    bedGroup.add(pillow);
  });

  const nightstand = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.48), mats.woodDark);
  nightstand.position.set(bedW / 2 + 0.32, 0.24, -0.82);
  bedGroup.add(nightstand);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.16, 10), mats.chrome);
  lampBase.position.set(bedW / 2 + 0.32, 0.56, -0.82);
  bedGroup.add(lampBase);
  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.16, 0.2, 12),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfbbf24, emissiveIntensity: 0.6 })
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
    new THREE.BoxGeometry(1.15, 0.02, 1.5),
    mats.fabricCoral
  );
  bedsideRunner.position.set(1.2, 0.015, 0.15);
  bedGroup.add(bedsideRunner);

  const artFrameBed = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.58, 0.05), mats.woodDark);
  artFrameBed.position.set(0, 1.45, -1.62);
  bedGroup.add(artFrameBed);
  const artCanvasBed = new THREE.Mesh(
    new THREE.BoxGeometry(0.82, 0.45, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.65 })
  );
  artCanvasBed.position.set(0, 1.45, -1.61);
  bedGroup.add(artCanvasBed);

  // Cute Slippers & Nightstand Storybook
  [-0.1, 0.1].forEach((sx) => {
    const slipper = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.04, 0.22),
      new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.85 })
    );
    slipper.position.set(1.0 + sx, 0.045, 0.4);
    bedGroup.add(slipper);
  });
  const bookBed = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.035, 0.15),
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.6 })
  );
  bookBed.position.set(bedW / 2 + 0.32, 0.5, -0.84);
  bedGroup.add(bookBed);
  root.add(bedGroup);

  if (has('wardrobe') || level >= 3) {
    const wardrobe = new THREE.Group();
    wardrobe.position.set(-5.05, 0.14, -1.1);
    obstacles.push({ minX: -5.5, maxX: -4.68, minZ: -1.72, maxZ: -0.48 });
    const wCab = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.9, 1.2), mats.woodDark);
    wCab.position.y = 0.95;
    wCab.castShadow = true;
    wardrobe.add(wCab);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.3, 0.5), mats.chrome);
    mirror.position.set(0.36, 1.0, 0);
    wardrobe.add(mirror);
    root.add(wardrobe);
  }

  // 6. SEPARATE ROOM 3: ENCLOSED KITCHEN (x: 2.0..5.5, z: -4.2..-0.5) WITH DOOR & ROOF
  if (bounds.maxX > 5.51) {
    const kitchenEastWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 3.72), wallMat);
    kitchenEastWall.position.set(5.5, 1.4, -2.35);
    kitchenEastWall.castShadow = true;
    root.add(kitchenEastWall);
  }
  if (bounds.minZ < -4.21) {
    const kitchenNorthWall = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.55, 0.18), wallMat);
    kitchenNorthWall.position.set(3.75, 1.4, -4.2);
    kitchenNorthWall.castShadow = true;
    root.add(kitchenNorthWall);
  }

  const kitchenWestWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 3.72), wallMat);
  kitchenWestWall.position.set(2.0, 1.4, -2.35);
  kitchenWestWall.castShadow = true;
  kitchenCutaway.add(kitchenWestWall);

  // Kitchen South Wall with Doorway at x: 2.65..3.75
  const kitchenSouthLeft = new THREE.Mesh(new THREE.BoxGeometry(0.72, 2.55, 0.18), wallMat);
  kitchenSouthLeft.position.set(2.36, 1.4, -0.5);
  kitchenSouthLeft.castShadow = true;
  kitchenCutaway.add(kitchenSouthLeft);

  const kitchenSouthRight = new THREE.Mesh(new THREE.BoxGeometry(1.78, 2.55, 0.18), wallMat);
  kitchenSouthRight.position.set(4.62, 1.4, -0.5);
  kitchenSouthRight.castShadow = true;
  kitchenCutaway.add(kitchenSouthRight);

  const kitchenDoorHeader = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.45, 0.2), mats.woodDark);
  kitchenDoorHeader.position.set(3.2, 2.42, -0.5);
  kitchenCutaway.add(kitchenDoorHeader);

  [2.66, 3.74].forEach((jx) => {
    const jPost = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.2, 0.22), mats.woodDark);
    jPost.position.set(jx, 1.24, -0.5);
    root.add(jPost);
  });

  const kitchenDoorPivot = createDoorLeaf(1.04, 2.06, mats.woodLight, mats.chrome, true, false);
  kitchenDoorPivot.position.set(2.68, 0.14, -0.5);
  root.add(kitchenDoorPivot);

  const kitchenRoof = new THREE.Mesh(
    new THREE.BoxGeometry(3.65, 0.12, 3.85),
    new THREE.MeshStandardMaterial({ color: 0xfde6c4, roughness: 0.78 })
  );
  kitchenRoof.position.set(3.75, 2.72, -2.35);
  root.add(kitchenRoof);

  // Detailed Kitchen Interior
  const kitchenCounterMat =
    has('kitchen_appliances') || level >= 4
      ? new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25, metalness: 0.15 })
      : mats.woodLight;

  const stoveCounter = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.86, 0.88), kitchenCounterMat);
  stoveCounter.position.set(3.55, 0.57, -3.55);
  stoveCounter.castShadow = true;
  root.add(stoveCounter);
  // Solid collision covering the entire kitchen counter, stove, sink, and dish drying rack
  obstacles.push({ minX: 1.88, maxX: 4.94, minZ: -4.2, maxZ: -3.1 });

  const backsplash = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.9, 0.05), mats.tileFloor);
  backsplash.position.set(3.55, 1.45, -3.98);
  root.add(backsplash);

  const stoveTop = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.64), mats.chrome);
  stoveTop.position.set(4.05, 1.03, -3.55);
  root.add(stoveTop);

  const stoveFlames: THREE.Mesh[] = [];
  [-0.22, 0.22].forEach((bx) => {
    const burner = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.016, 6, 14),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
    );
    burner.rotation.x = Math.PI / 2;
    burner.position.set(4.05 + bx, 1.07, -3.55);
    root.add(burner);

    const flame = new THREE.Mesh(
      new THREE.TorusGeometry(0.088, 0.011, 6, 16),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.7 })
    );
    flame.rotation.x = Math.PI / 2;
    flame.position.set(4.05 + bx, 1.074, -3.55);
    root.add(flame);
    stoveFlames.push(flame);

    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.025, 8), mats.chrome);
    dial.rotation.x = Math.PI / 2;
    dial.position.set(4.05 + bx, 0.94, -3.1);
    root.add(dial);
  });

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.18, 14), mats.chrome);
  pot.position.set(4.27, 1.16, -3.55);
  root.add(pot);
  const potSoupMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.025, 14),
    new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0xb45309, emissiveIntensity: 0.25, roughness: 0.25 })
  );
  potSoupMesh.position.set(4.27, 1.22, -3.55);
  potSoupMesh.visible = false;
  root.add(potSoupMesh);
  const potLid = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.18, 0.05, 14), mats.chrome);
  potLid.position.set(4.27, 1.27, -3.55);
  root.add(potLid);

  const fryPan = new THREE.Mesh(
    new THREE.CylinderGeometry(0.185, 0.155, 0.065, 16),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35 })
  );
  fryPan.position.set(3.82, 1.1, -3.55);
  root.add(fryPan);
  const panHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.018, 0.22, 8),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
  );
  panHandle.rotation.x = Math.PI / 2 - 0.15;
  panHandle.position.set(3.74, 1.13, -3.32);
  root.add(panHandle);

  // Progressive 3D Food Stages inside Frying Pan (oil + eggs/veggies -> rice/toast/curry -> golden cooked garnish!)
  const panFoodStages: THREE.Group[] = [];
  const panStage0 = new THREE.Group();
  panStage0.position.set(3.82, 1.125, -3.55);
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
  panStage1.position.set(3.82, 1.14, -3.55);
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
  panStage2.position.set(3.82, 1.148, -3.55);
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
  stoveSizzleSparks.position.set(3.82, 1.18, -3.55);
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
  cutBoard.position.set(2.38, 1.02, -3.32);
  root.add(cutBoard);
  [
    { dx: 2.3, color: 0xef4444 },
    { dx: 2.42, color: 0xf97316 },
    { dx: 2.48, color: 0x22c55e },
  ].forEach(({ dx, color }) => {
    const veg = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 8, 8),
      new THREE.MeshStandardMaterial({ color, roughness: 0.5 })
    );
    veg.position.set(dx, 1.05, -3.32);
    root.add(veg);
  });

  const upperCab = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.58, 0.38), mats.woodLight);
  upperCab.position.set(2.9, 2.18, -3.84);
  upperCab.castShadow = true;
  root.add(upperCab);

  const kitchenRunner = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 0.02, 0.72),
    mats.fabricTeal
  );
  kitchenRunner.position.set(3.45, 0.155, -2.5);
  root.add(kitchenRunner);

  const spiceShelf = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.05, 0.24), mats.woodDark);
  spiceShelf.position.set(4.05, 1.82, -3.9);
  root.add(spiceShelf);
  [0xf97316, 0xeab308, 0xef4444, 0x22c55e].forEach((sc, idx) => {
    const jar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.13, 10),
      new THREE.MeshStandardMaterial({ color: sc, roughness: 0.35 })
    );
    jar.position.set(3.68 + idx * 0.22, 1.91, -3.9);
    root.add(jar);
  });

  // Recessed Kitchen Sink Basin + Soapy Water + Dirty Stacked Plates + Clean Drying Rack!
  const kSink = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.07, 0.58), mats.chrome);
  kSink.position.set(2.65, 1.01, -3.55);
  root.add(kSink);
  const kSinkWell = new THREE.Mesh(
    new THREE.BoxGeometry(0.64, 0.03, 0.46),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.6 })
  );
  kSinkWell.position.set(2.65, 1.04, -3.55);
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
  kSinkWaterMesh.position.set(2.65, 1.055, -3.55);
  kSinkWaterMesh.visible = false;
  root.add(kSinkWaterMesh);

  const kFaucet = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.24, 8), mats.chrome);
  kFaucet.position.set(2.65, 1.14, -3.8);
  root.add(kFaucet);
  const kFaucetSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.14, 8), mats.chrome);
  kFaucetSpout.rotation.x = Math.PI / 2;
  kFaucetSpout.position.set(2.65, 1.24, -3.72);
  root.add(kFaucetSpout);

  const kitchenFaucetWater = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.024, 0.2, 8),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.78 })
  );
  kitchenFaucetWater.position.set(2.65, 1.13, -3.65);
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
    pGrp.position.set(2.74 - (dp % 2) * 0.14, 1.06 + dp * 0.02, -3.52 + (dp % 2) * 0.04);
    pGrp.rotation.z = (dp % 2 === 0 ? 1 : -1) * 0.14;
    root.add(pGrp);
    dirtySinkPlates.push(pGrp);
  }

  // Dish Drying Rack beside Sink (clean plates slot upright one by one as scrubbed!)
  const dishRackBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.025, 0.38), mats.chrome);
  dishRackBase.position.set(2.12, 1.02, -3.55);
  root.add(dishRackBase);
  const dishRackPlates: THREE.Mesh[] = [];
  for (let cp = 0; cp < 6; cp++) {
    const cleanP = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.1, 0.018, 14),
      mats.ceramicWhite
    );
    cleanP.rotation.z = Math.PI / 2 - 0.18;
    cleanP.position.set(1.96 + cp * 0.062, 1.14, -3.55);
    cleanP.visible = false;
    root.add(cleanP);
    dishRackPlates.push(cleanP);
  }

  const sinkFoamGroup = new THREE.Group();
  sinkFoamGroup.position.set(2.65, 1.07, -3.55);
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
  stoveSteamGroup.position.set(3.96, 1.2, -3.55);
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
    plate.position.set(3.2, 1.03 + p * 0.028, -3.48);
    root.add(plate);
  }
  const tiffinLayers: THREE.Group[] = [];
  const tiffinBaseGrp = new THREE.Group();
  tiffinBaseGrp.position.set(3.4, 1.03, -3.32);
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
  tiffinMidGrp.position.set(3.4, 1.11, -3.32);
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
  tiffinTopGrp.position.set(3.4, 1.19, -3.32);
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
    mw.position.set(3.45, 1.18, -3.6);
    root.add(mw);
  }

  if (has('refrigerator') || level >= 2) {
    const fridge = new THREE.Group();
    fridge.position.set(5.02, 0.14, -3.25);
    obstacles.push({ minX: 4.58, maxX: 5.5, minZ: -3.7, maxZ: -2.81 });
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
    island.position.set(3.75, 0.58, -1.82);
    island.castShadow = true;
    root.add(island);
    obstacles.push({ minX: 2.9, maxX: 4.6, minZ: -2.25, maxZ: -1.39 });
  }

  // Kitchen Range Hood + Tea Kettle + Fruit Bowl
  const hoodFlue = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.65, 0.28), mats.chrome);
  hoodFlue.position.set(4.05, 2.42, -3.72);
  root.add(hoodFlue);
  const hoodCanopy = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.34, 4), mats.chrome);
  hoodCanopy.rotation.y = Math.PI / 4;
  hoodCanopy.position.set(4.05, 2.02, -3.56);
  root.add(hoodCanopy);

  const kettleBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.11, 0.14, 12),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.28, metalness: 0.4 })
  );
  kettleBody.position.set(4.65, 1.1, -3.45);
  root.add(kettleBody);

  const fruitBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.08, 0.06, 12), mats.woodLight);
  fruitBowl.position.set(2.98, 1.04, -3.28);
  root.add(fruitBowl);
  [0xef4444, 0xfacc15, 0xf97316].forEach((fc, idx) => {
    const fr = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 8, 8),
      new THREE.MeshStandardMaterial({ color: fc, roughness: 0.4 })
    );
    fr.position.set(2.93 + idx * 0.05, 1.09, -3.28 + (idx === 1 ? 0.04 : -0.02));
    root.add(fr);
  });

  // Decorative Roof Trim / Overhang
  const trimMat =
    level >= 5
      ? new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.6 })
      : mats.roofTile;
  const northRoofTrim = new THREE.Mesh(new THREE.BoxGeometry(houseW + 0.8, 0.35, 0.9), trimMat);
  northRoofTrim.position.set(centerX, wallH + 0.28, bounds.minZ - 0.15);
  northRoofTrim.castShadow = true;
  root.add(northRoofTrim);

  // Windows on North Wall + Curtains
  [-3.8, -0.2, 3.7].forEach((wx) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 0.28), mats.woodDark);
    frame.position.set(wx, 1.8, bounds.minZ);
    root.add(frame);
    const pane = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 0.3), mats.glass);
    pane.position.set(wx, 1.8, bounds.minZ);
    root.add(pane);

    if (has('curtains') || level >= 3) {
      [-0.65, 0.65].forEach((cx) => {
        const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.35, 8), mats.fabricCoral);
        drape.position.set(wx + cx, 1.75, bounds.minZ + 0.18);
        root.add(drape);
      });
    }
  });

  // Indoor Ceiling Lights + Rotating Ceiling Fan
  const homeLight = new THREE.PointLight(0xffedd5, 1.45, 20, 1.5);
  homeLight.position.set(0, 2.75, -0.5);
  root.add(homeLight);
  indoorLights.push(homeLight);

  const bathLight = new THREE.PointLight(0xfef9c3, 1.1, 7, 1.5);
  bathLight.position.set(-4.0, 2.45, 1.7);
  root.add(bathLight);
  indoorLights.push(bathLight);

  const kitchenLight = new THREE.PointLight(0xfffbeb, 1.1, 7, 1.5);
  kitchenLight.position.set(3.75, 2.45, -2.3);
  root.add(kitchenLight);
  indoorLights.push(kitchenLight);

  const ceilingFan = new THREE.Group();
  ceilingFan.position.set(-0.2, 2.85, -0.4);
  const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.14, 12), mats.chrome);
  ceilingFan.add(fanHub);
  for (let b = 0; b < 4; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.02, 0.16), mats.woodLight);
    blade.position.set(Math.cos((b * Math.PI) / 2) * 0.48, 0, Math.sin((b * Math.PI) / 2) * 0.48);
    blade.rotation.y = -(b * Math.PI) / 2;
    ceilingFan.add(blade);
  }
  root.add(ceilingFan);

  // 7. REAL 3D WASHING MACHINE & LAUNDRY FOLDING STATION (Living Hall Corner near Bathroom)
  const laundryGroup = new THREE.Group();
  laundryGroup.position.set(-1.25, 0.14, 2.75);
  obstacles.push({ minX: -1.68, maxX: 0.12, minZ: 2.36, maxZ: 3.14 });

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

  // 8. DINING AREA (In Living/Dining Hall outside Kitchen Door)
  const diningGroup = new THREE.Group();
  diningGroup.position.set(3.45, 0.14, 1.35);
  obstacles.push({ minX: 2.55, maxX: 4.35, minZ: 0.78, maxZ: 1.92 });
  const isMarbleDining = has('dining_table_upgrade') || level >= 5;
  const tableTop = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.1, 1.15),
    isMarbleDining ? mats.marbleFloor : mats.woodDark
  );
  tableTop.position.y = 0.78;
  tableTop.castShadow = true;
  diningGroup.add(tableTop);

  const runner = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.015, 0.34), mats.fabricCoral);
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

  // 9. LIVING HALL: TV + ART + SOFA + COFFEE TABLE + CREATOR CORNER
  const wallArtFrame = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.7, 0.06), mats.woodDark);
  wallArtFrame.position.set(-1.3, 2.05, bounds.minZ + 0.14);
  root.add(wallArtFrame);
  const wallArtCanvas = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.56, 0.07),
    new THREE.MeshStandardMaterial({ color: 0xfb923c, roughness: 0.7 })
  );
  wallArtCanvas.position.set(-1.3, 2.05, bounds.minZ + 0.15);
  root.add(wallArtCanvas);

  // Living Hall Wooden Bookshelf with Colorful Book Spines
  const bookShelf = new THREE.Group();
  bookShelf.position.set(1.38, 0.14, -3.65);
  obstacles.push({ minX: 0.94, maxX: 1.82, minZ: -3.84, maxZ: -3.46 });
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
  tvCanvas.width = 256;
  tvCanvas.height = 144;
  const tvCtx = tvCanvas.getContext('2d');
  const tvTexture = new THREE.CanvasTexture(tvCanvas);
  tvTexture.colorSpace = THREE.SRGBColorSpace;
  let lastTvDrawTime = -1;

  const updateTvScreen = (channel: number, elapsed: number, isOn: boolean) => {
    if (!tvCtx) return;
    if (elapsed - lastTvDrawTime < 0.08 && lastTvDrawTime >= 0) return;
    lastTvDrawTime = elapsed;

    const w = tvCanvas.width;
    const h = tvCanvas.height;
    if (!isOn) {
      tvCtx.fillStyle = '#0f172a';
      tvCtx.fillRect(0, 0, w, h);
      tvCtx.fillStyle = 'rgba(56, 189, 248, 0.22)';
      tvCtx.beginPath();
      tvCtx.arc(w / 2, h / 2, 18, 0, Math.PI * 2);
      tvCtx.fill();
      tvTexture.needsUpdate = true;
      return;
    }

    const ch = Math.max(0, channel % 3);
    if (ch === 0) {
      // Channel 1: Family Comedy Stage Show
      const grad = tvCtx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#1e3a8a');
      grad.addColorStop(1, '#3b82f6');
      tvCtx.fillStyle = grad;
      tvCtx.fillRect(0, 0, w, h);

      // Stage floor & curtains
      tvCtx.fillStyle = '#f59e0b';
      tvCtx.fillRect(0, h - 26, w, 26);
      tvCtx.fillStyle = '#be123c';
      tvCtx.fillRect(0, 0, 22, h);
      tvCtx.fillRect(w - 22, 0, 22, h);

      // Two cute cartoon hosts bouncing
      const bob1 = Math.sin(elapsed * 5) * 6;
      const bob2 = Math.cos(elapsed * 5) * 6;
      tvCtx.fillStyle = '#fde047';
      tvCtx.beginPath();
      tvCtx.arc(88, 72 + bob1, 18, 0, Math.PI * 2);
      tvCtx.fill();
      tvCtx.fillStyle = '#38bdf8';
      tvCtx.beginPath();
      tvCtx.arc(168, 72 + bob2, 18, 0, Math.PI * 2);
      tvCtx.fill();

      tvCtx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      tvCtx.fillRect(28, h - 22, w - 56, 16);
      tvCtx.fillStyle = '#ffffff';
      tvCtx.font = 'bold 10px sans-serif';
      tvCtx.textAlign = 'center';
      tvCtx.fillText('CH 1 · FAMILY COMEDY NIGHT', w / 2, h - 10);
    } else if (ch === 1) {
      // Channel 2: Bollywood Music & Disco Equalizer
      const grad = tvCtx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#581c87');
      grad.addColorStop(1, '#db2777');
      tvCtx.fillStyle = grad;
      tvCtx.fillRect(0, 0, w, h);

      for (let b = 0; b < 12; b++) {
        const bh = 24 + Math.abs(Math.sin(elapsed * 7 + b * 0.7)) * 66;
        tvCtx.fillStyle = b % 2 === 0 ? '#facc15' : '#38bdf8';
        tvCtx.fillRect(24 + b * 18, h - 26 - bh, 12, bh);
      }

      tvCtx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      tvCtx.fillRect(28, h - 22, w - 56, 16);
      tvCtx.fillStyle = '#fef08a';
      tvCtx.font = 'bold 10px sans-serif';
      tvCtx.textAlign = 'center';
      tvCtx.fillText('CH 2 · BOLLYWOOD MUSIC HITS', w / 2, h - 10);
    } else {
      // Channel 3: Cozy Sunset Cinema Movie
      const grad = tvCtx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#312e81');
      grad.addColorStop(0.6, '#f97316');
      grad.addColorStop(1, '#fb7185');
      tvCtx.fillStyle = grad;
      tvCtx.fillRect(0, 0, w, h);

      tvCtx.fillStyle = '#fef08a';
      tvCtx.beginPath();
      tvCtx.arc(w / 2, 54, 24, 0, Math.PI * 2);
      tvCtx.fill();

      // Floating glowing hearts
      for (let k = 0; k < 4; k++) {
        const hx = 56 + k * 48;
        const hy = 95 - ((elapsed * 22 + k * 25) % 60);
        tvCtx.fillStyle = '#f43f5e';
        tvCtx.beginPath();
        tvCtx.arc(hx, hy, 6, 0, Math.PI * 2);
        tvCtx.fill();
      }

      tvCtx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      tvCtx.fillRect(28, h - 22, w - 56, 16);
      tvCtx.fillStyle = '#fbcfe8';
      tvCtx.font = 'bold 10px sans-serif';
      tvCtx.textAlign = 'center';
      tvCtx.fillText('CH 3 · DREAM ROMANCE CINEMA', w / 2, h - 10);
    }
    tvTexture.needsUpdate = true;
  };
  updateTvScreen(0, 0, false);

  const isSmartTv = has('television') || level >= 2;
  const tvStand = new THREE.Mesh(
    new THREE.BoxGeometry(isSmartTv ? 1.8 : 1.25, 0.52, 0.48),
    mats.woodDark
  );
  tvStand.position.set(-0.2, 0.4, -3.5);
  tvStand.castShadow = true;
  root.add(tvStand);
  obstacles.push({
    minX: isSmartTv ? -1.12 : -0.84,
    maxX: isSmartTv ? 0.72 : 0.44,
    minZ: -3.76,
    maxZ: -3.24,
  });

  const tvFrame = new THREE.Mesh(
    new THREE.BoxGeometry(isSmartTv ? 1.56 : 0.96, isSmartTv ? 0.9 : 0.68, isSmartTv ? 0.08 : 0.34),
    new THREE.MeshStandardMaterial({
      color: isSmartTv ? 0x0f172a : 0x475569,
      roughness: 0.32,
      metalness: 0.35,
    })
  );
  tvFrame.position.set(-0.2, isSmartTv ? 1.25 : 1.04, isSmartTv ? -3.55 : -3.52);
  root.add(tvFrame);

  if (!isSmartTv) {
    [-0.14, 0.14].forEach((ax, idx) => {
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.38, 6), mats.chrome);
      ant.position.set(-0.2 + ax, 1.5, -3.52);
      ant.rotation.z = idx === 0 ? 0.38 : -0.38;
      root.add(ant);
    });
  }

  const tvScreenMat = new THREE.MeshStandardMaterial({
    map: tvTexture,
    emissive: 0xffffff,
    emissiveMap: tvTexture,
    emissiveIntensity: 0.25,
    roughness: 0.15,
  });
  const tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(isSmartTv ? 1.44 : 0.78, isSmartTv ? 0.78 : 0.5),
    tvScreenMat
  );
  tvScreen.position.set(-0.2, isSmartTv ? 1.25 : 1.05, isSmartTv ? -3.5 : -3.34);
  root.add(tvScreen);

  const tvGlowLight = new THREE.PointLight(0x38bdf8, 0, 5.5, 1.8);
  tvGlowLight.position.set(-0.2, 1.25, -2.85);
  root.add(tvGlowLight);

  // Living Room Sofa (modest cushioned loveseat bench in Lv1 -> Plush Coral Sofa when bought/Lv3+)
  const isPlushSofa = has('sofa') || level >= 3;
  const sofaGroup = new THREE.Group();
  sofaGroup.position.set(-0.2, 0.14, -1.2);
  obstacles.push({ minX: -1.23, maxX: 0.83, minZ: -1.63, maxZ: -0.77 });
  const sofaBase = new THREE.Mesh(
    new THREE.BoxGeometry(2.05, 0.4, 0.86),
    isPlushSofa ? mats.fabricCoral : mats.woodLight
  );
  sofaBase.position.y = 0.22;
  sofaBase.castShadow = true;
  sofaGroup.add(sofaBase);
  const sofaSeatPad = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.1, 0.76),
    isPlushSofa ? mats.fabricCoral : mats.fabricTeal
  );
  sofaSeatPad.position.set(0, 0.44, -0.02);
  sofaGroup.add(sofaSeatPad);
  const sofaBack = new THREE.Mesh(
    new THREE.BoxGeometry(2.05, 0.56, 0.2),
    isPlushSofa ? mats.fabricCoral : mats.woodDark
  );
  sofaBack.position.set(0, 0.58, 0.34);
  sofaGroup.add(sofaBack);
  [-0.92, 0.92].forEach((ax) => {
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.45, 0.86),
      isPlushSofa ? mats.fabricCoral : mats.woodDark
    );
    arm.position.set(ax, 0.43, 0);
    sofaGroup.add(arm);
  });
  [-0.52, 0, 0.52].forEach((cx, i) => {
    const cush = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.26, 0.12),
      new THREE.MeshStandardMaterial({ color: i === 1 ? 0xfbbf24 : 0x38bdf8, roughness: 0.88 })
    );
    cush.position.set(cx, 0.56, 0.16);
    cush.rotation.x = -0.25;
    sofaGroup.add(cush);
  });
  root.add(sofaGroup);

  const coffeeTable = new THREE.Group();
  coffeeTable.position.set(-0.2, 0.14, -2.25);
  obstacles.push({ minX: -0.78, maxX: 0.38, minZ: -2.56, maxZ: -1.94 });
  const ctTop = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.62), mats.woodLight);
  ctTop.position.y = 0.38;
  ctTop.castShadow = true;
  coffeeTable.add(ctTop);
  [-0.42, 0.42].forEach((lx) => {
    [-0.2, 0.2].forEach((lz) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.36, 8), mats.woodDark);
      leg.position.set(lx, 0.18, lz);
      coffeeTable.add(leg);
    });
  });
  const vase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.08, 0.18, 10),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.3 })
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

  // Cozy Living Room Carpet Rug + Wall Clock
  const livingRug = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.02, 2.0),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.94 })
  );
  livingRug.position.set(-0.2, 0.152, -2.05);
  livingRug.receiveShadow = true;
  root.add(livingRug);

  const wallClock = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 16), mats.ceramicWhite);
  wallClock.rotation.x = Math.PI / 2;
  wallClock.position.set(0.8, 2.25, bounds.minZ + 0.15);
  root.add(wallClock);
  const clockRim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.02, 8, 18), mats.woodDark);
  clockRim.position.set(0.8, 2.25, bounds.minZ + 0.16);
  root.add(clockRim);

  // Creator Corner
  const creatorGroup = new THREE.Group();
  creatorGroup.position.set(1.35, 0.14, 2.5);
  obstacles.push({ minX: 1.12, maxX: 1.58, minZ: 2.28, maxZ: 2.72 });
  const tripodStand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.22, 1.35, 8), mats.chrome);
  tripodStand.position.y = 0.675;
  creatorGroup.add(tripodStand);
  let tiktokRingMat: THREE.MeshStandardMaterial | null = null;
  if (has('ring_light') || level >= 3) {
    tiktokRingMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfef08a,
      emissiveIntensity: 1.2,
    });
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.035, 8, 22),
      tiktokRingMat
    );
    ring.position.set(0, 1.48, 0);
    creatorGroup.add(ring);
  }
  const phoneMount = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.2, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3 })
  );
  phoneMount.position.set(0, 1.46, 0.02);
  creatorGroup.add(phoneMount);
  root.add(creatorGroup);

  const tiktokSparkles = new THREE.Group();
  tiktokSparkles.position.set(1.35, 1.15, 1.48);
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

  // Parked Upright Cyclone Vacuum Cleaner (hidden while Purnima is actively vacuuming!)
  const parkedVacuum = new THREE.Group();
  parkedVacuum.position.set(0.6, 0.14, 2.7);
  const canister = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.16, 0.24, 12),
    new THREE.MeshStandardMaterial({ color: has('vacuum_cleaner') ? 0x06b6d4 : 0x0ea5e9, roughness: 0.3 })
  );
  canister.position.y = 0.12;
  parkedVacuum.add(canister);
  const vacStandHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.06, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x0891b2, roughness: 0.35 })
  );
  vacStandHead.position.set(0, 0.03, -0.14);
  parkedVacuum.add(vacStandHead);
  const wand = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.0, 8), mats.chrome);
  wand.position.set(0, 0.62, 0);
  parkedVacuum.add(wand);
  root.add(parkedVacuum);

  if (has('decorations') || level >= 4) {
    const potPlant = new THREE.Group();
    potPlant.position.set(4.9, 0.14, 2.8);
    obstacles.push({ minX: 4.56, maxX: 5.24, minZ: 2.46, maxZ: 3.14 });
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

  // 10. PETS & AQUARIUM
  let aquarium: AquariumRig | null = null;
  if (has('aquarium_fish')) {
    aquarium = createAquariumModel(level >= 4);
    aquarium.group.position.set(-1.45, 0.14, -3.55);
    root.add(aquarium.group);
    obstacles.push({ minX: -2.0, maxX: -0.9, minZ: -3.85, maxZ: -3.25 });
  }

  let cat: PetRig | null = null;
  if (has('cat')) {
    cat = createCatModel();
    cat.group.position.set(-0.9, 0.14, -0.1);
    root.add(cat.group);
  }

  let dog: PetRig | null = null;
  if (has('dog')) {
    dog = createDogModel();
    dog.group.position.set(-4.4, 0, 7.4);
    root.add(dog.group);

    const dogHouse = new THREE.Group();
    dogHouse.position.set(-5.6, 0, 7.2);
    obstacles.push({ minX: -6.15, maxX: -5.05, minZ: 6.65, maxZ: 7.75 });
    const dhBody = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.85, 1.1), mats.woodLight);
    dhBody.position.y = 0.425;
    dhBody.castShadow = true;
    dogHouse.add(dhBody);
    const dhRoof = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.65, 4), mats.roofTile);
    dhRoof.position.y = 1.15;
    dhRoof.rotation.y = Math.PI / 4;
    dogHouse.add(dhRoof);
    root.add(dogHouse);
  }

  // 11. DRIVEWAY CARS, POOL & GARDEN
  let drivewayCar: THREE.Group | null = null;
  if (has('car') || level >= 3) {
    const carColor = level >= 5 ? 0xf59e0b : level >= 4 ? 0x0ea5e9 : 0xef4444;
    drivewayCar = createCarModel(carColor, level >= 4);
    drivewayCar.position.set(7.4, 0, 7.6);
    root.add(drivewayCar);
    obstacles.push({ minX: 6.55, maxX: 8.25, minZ: 5.55, maxZ: 9.65 });
  }
  if (level === 5) {
    const secondCar = createCarModel(0xf8fafc, true);
    secondCar.position.set(9.8, 0, 7.6);
    root.add(secondCar);
    obstacles.push({ minX: 8.95, maxX: 10.65, minZ: 5.55, maxZ: 9.65 });
  }

  if (level >= 4) {
    const fountain = new THREE.Group();
    fountain.position.set(-5.5, 0, 9.6);
    obstacles.push({ minX: -6.8, maxX: -4.2, minZ: 8.3, maxZ: 10.9 });
    const fBase = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.35, 0.35, 16), mats.ceramicWhite);
    fBase.position.y = 0.175;
    fountain.add(fBase);
    const fWater = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.12, 16), mats.waterPool);
    fWater.position.y = 0.32;
    fountain.add(fWater);
    const fPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.9, 12), mats.ceramicWhite);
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

  // Shopping Gate + Stepping Stones + Porch Flower Planters
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, 5.8);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.1, 8), mats.woodDark);
  post.position.set(1.25, 0.55, 0);
  gateGroup.add(post);
  const mailbox = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.25, 0.44),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 })
  );
  mailbox.position.set(1.25, 1.12, 0);
  mailbox.castShadow = true;
  gateGroup.add(mailbox);
  root.add(gateGroup);

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 });
  for (let s = 0; s < 4; s++) {
    const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.04, 8), stoneMat);
    stone.position.set(s % 2 === 0 ? -0.15 : 0.15, 0.025, 4.35 + s * 0.95);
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

  // Realistic Multi-Clump Dust & Crumb Piles (6 messy spots across the living room floor!)
  const dirtGroup = new THREE.Group();
  const dirtCoords: [number, number][] = [
    [-0.85, 0.85],
    [0.55, 1.1],
    [-0.1, 0.15],
    [1.05, -0.35],
    [-0.45, 1.65],
    [0.85, 0.4],
  ];
  const dirtMat = new THREE.MeshStandardMaterial({ color: 0x78553a, roughness: 0.95 });
  const dustFluffMat = new THREE.MeshStandardMaterial({ color: 0xa8a29e, roughness: 0.92 });
  const crumbMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 });
  const dirtSpots: THREE.Group[] = [];
  for (let i = 0; i < dirtCoords.length; i++) {
    const [dx, dz] = dirtCoords[i];
    const pile = new THREE.Group();
    const baseSmudge = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.022, 12), dirtMat);
    pile.add(baseSmudge);
    [
      [-0.09, 0.028, 0.05, 0.065, true],
      [0.08, 0.032, -0.04, 0.075, true],
      [0.01, 0.036, 0.02, 0.06, false],
      [-0.04, 0.022, -0.09, 0.042, false],
    ].forEach(([cx, cy, cz, cr, isFluff]) => {
      const bit = new THREE.Mesh(
        new THREE.SphereGeometry(cr as number, 7, 7),
        (isFluff as boolean) ? dustFluffMat : crumbMat
      );
      bit.scale.y = 0.65;
      bit.position.set(cx as number, cy as number, cz as number);
      pile.add(bit);
    });
    pile.position.set(dx, 0.165, dz);
    pile.visible = i < dirtSpotsRemaining;
    dirtGroup.add(pile);
    dirtSpots.push(pile);
  }
  root.add(dirtGroup);

  // Trees & Fence
  const treeCoords: [number, number, number][] = [
    [-12.5, -8.5, 1.1],
    [-14.0, 2.5, 1.25],
    [12.5, -7.5, 1.05],
    [14.2, 1.5, 1.2],
    [-11.5, 17.5, 1.0],
    [11.8, 17.8, 1.15],
    [-20, -14, 1.4],
    [20, -14, 1.35],
    [-22, 9, 1.25],
    [22, 8, 1.3],
  ];
  treeCoords.forEach(([tx, tz, sc], idx) => {
    const tree = createTree(sc, idx % 2 === 0 ? 0x22c55e : 0x16a34a);
    tree.position.set(tx, 0, tz);
    root.add(tree);
  });

  const fenceMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.78 });
  for (let fx = -13; fx <= 13; fx += 1.6) {
    if (Math.abs(fx) < 2.2 || (fx > 5 && fx < 10)) continue;
    const picket = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.85, 0.08), fenceMat);
    picket.position.set(fx, 0.425, 10.9);
    picket.castShadow = true;
    root.add(picket);
  }

  return {
    root,
    obstacles,
    aquarium,
    cat,
    dog,
    drivewayCar,
    dirtGroup,
    tvScreenMat,
    indoorLights,
    bathroomDoorPivot,
    kitchenDoorPivot,
    bedroomDoorPivot,
    frontDoorPivot,
    bathroomRoof,
    kitchenRoof,
    bedroomRoof,
    bathroomCutaway,
    kitchenCutaway,
    bedroomCutaway,
    bathNorthWall,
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
    ceilingFan,
    diningFoodStages,
    diningSteamGroup,
    diningJuiceFills,
    popcornBowl,
    tvCoffeeDrinks,
    tvCoffeeRemote,
    tvGlowLight,
    updateTvScreen,
    bounds,
    dispose: () => {
      bathroomMirror.dispose();
      tvTexture.dispose();
    },
  };
}
