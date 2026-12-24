export type WeatherType = 'sunny' | 'sunset' | 'night' | 'rainy' | 'snowy';

export type HouseLevel = 1 | 2 | 3 | 4 | 5;

export type PlayableCharacterId =
  | 'girl_purnima'
  | 'girl_aarya'
  | 'girl_sita'
  | 'boy_umesh'
  | 'boy_aarav'
  | 'boy_rohan';

export type ShopCategory =
  | 'groceries'
  | 'dresses'
  | 'shoes'
  | 'sunglasses'
  | 'appliances'
  | 'furniture'
  | 'pets'
  | 'other'
  | 'diamonds';

export type GroceryId =
  | 'vegetables'
  | 'fruits'
  | 'rice'
  | 'flour'
  | 'cooking_oil'
  | 'milk'
  | 'eggs'
  | 'bread';

export type ShopItemId =
  | GroceryId
  | 'dress_rose'
  | 'dress_sunflower'
  | 'dress_crimson'
  | 'dress_emerald'
  | 'dress_bridal_red'
  | 'dress_golden_saree'
  | 'dress_midnight_gown'
  | 'dress_pearl_anarkali'
  | 'boy_suit_navy'
  | 'boy_suit_burgundy'
  | 'boy_suit_charcoal'
  | 'boy_suit_emerald'
  | 'boy_kurta_gold'
  | 'boy_sherwani_ivory'
  | 'refrigerator'
  | 'washing_machine'
  | 'vacuum_cleaner'
  | 'television'
  | 'digital_clock'
  | 'microwave'
  | 'kitchen_appliances'
  | 'sofa'
  | 'bed_upgrade'
  | 'dining_table_upgrade'
  | 'chairs_upgrade'
  | 'wardrobe'
  | 'curtains'
  | 'decorations'
  | 'aquarium_fish'
  | 'cat'
  | 'dog'
  | 'pet_accessories'
  | 'smartphone'
  | 'ring_light'
  | 'car'
  | 'better_clothes'
  | 'shoes_sneakers'
  | 'shoes_heels'
  | 'shoes_sandals'
  | 'shoes_boots'
  | 'shoes_gold_jutti'
  | 'shoes_diamond_heels'
  | 'shoes_velvet_boots'
  | 'boy_shoes_oxfords'
  | 'boy_shoes_loafers'
  | 'boy_shoes_sneakers'
  | 'boy_shoes_boots'
  | 'boy_shoes_royal_mojari'
  | 'shades_aviator'
  | 'shades_rose'
  | 'shades_wayfarer'
  | 'shades_sport'
  | 'shades_emerald_cat'
  | 'shades_diamond_gold'
  | 'shades_prism_visor'
  | 'boy_shades_aviator'
  | 'boy_shades_round'
  | 'boy_shades_clubmaster'
  | 'boy_shades_sport'
  | 'boy_shades_gold_vip'
  | 'tv_4k_oled'
  | 'espresso_bar'
  | 'sofa_royal_velvet'
  | 'bed_royal_canopy'
  | 'dining_crystal_set'
  | 'fountain_chandelier'
  | 'cat_persian_white'
  | 'dog_fluffy_pom'
  | 'aquarium_reef_royal'
  | 'gaming_cinema_rig';

export type OutfitId =
  | 'simple'
  | 'dress_rose'
  | 'dress_sunflower'
  | 'dress_crimson'
  | 'dress_emerald'
  | 'dress_bridal_red'
  | 'dress_golden_saree'
  | 'dress_midnight_gown'
  | 'dress_pearl_anarkali'
  | 'boy_suit_navy'
  | 'boy_suit_burgundy'
  | 'boy_suit_charcoal'
  | 'boy_suit_emerald'
  | 'boy_kurta_gold'
  | 'boy_sherwani_ivory'
  | 'stylish'
  | 'luxury';

export type ShoesId =
  | 'barefoot'
  | 'shoes_sneakers'
  | 'shoes_heels'
  | 'shoes_sandals'
  | 'shoes_boots'
  | 'shoes_gold_jutti'
  | 'shoes_diamond_heels'
  | 'shoes_velvet_boots'
  | 'boy_shoes_oxfords'
  | 'boy_shoes_loafers'
  | 'boy_shoes_sneakers'
  | 'boy_shoes_boots'
  | 'boy_shoes_royal_mojari';

export type SunglassesId =
  | 'none'
  | 'shades_aviator'
  | 'shades_rose'
  | 'shades_wayfarer'
  | 'shades_sport'
  | 'shades_emerald_cat'
  | 'shades_diamond_gold'
  | 'shades_prism_visor'
  | 'boy_shades_aviator'
  | 'boy_shades_round'
  | 'boy_shades_clubmaster'
  | 'boy_shades_sport'
  | 'boy_shades_gold_vip';

export type TaskId =
  | 'brush_teeth'
  | 'wash_face'
  | 'cook_breakfast'
  | 'eat_breakfast'
  | 'prepare_lunch'
  | 'pack_tiffin'
  | 'wash_dishes'
  | 'wash_clothes'
  | 'fold_clothes'
  | 'vacuum_clean'
  | 'water_garden'
  | 'feed_fish'
  | 'feed_cat'
  | 'feed_dog'
  | 'tiktok_video'
  | 'cook_dinner'
  | 'eat_dinner'
  | 'watch_tv'
  | 'sleep';

export type MiniGameId = TaskId | 'umesh_office' | 'festival';

export type PurnimaAction =
  | 'idle'
  | 'walk'
  | 'run'
  | 'cook'
  | 'clean'
  | 'wash'
  | 'washDishes'
  | 'washClothes'
  | 'foldClothes'
  | 'applyToothpaste'
  | 'brush'
  | 'washFace'
  | 'feed'
  | 'feedCat'
  | 'feedDog'
  | 'feedFish'
  | 'sleep'
  | 'tiktok'
  | 'eat'
  | 'watchTV'
  | 'waterGarden'
  | 'drive'
  | 'rideBike'
  | 'stumble'
  | 'receiveMoney'
  | 'jump'
  | 'swim';

export type UmeshLocation = 'home' | 'driving_to_office' | 'office' | 'driving_home';

export type PetType = 'fish' | 'cat' | 'dog';

export interface PetStatus {
  owned: boolean;
  name: string;
  hunger: number; // 0-100
  happiness: number; // 0-100
  cleanliness: number; // 0-100
}

export interface FinancialLedger {
  totalEarned: number;
  salaryEarned: number;
  dailySalaryRate: number;
  creatorEarnings: number;
  shoppingExpenses: number;
  groceryExpenses: number;
  petExpenses: number;
  upgradeCosts: number;
  savings: number;
}

export interface WeeklyChallenge {
  id: string;
  title: string;
  description: string;
  target: number;
  progress: number;
  rewardCoins: number;
  rewardXp: number;
  claimed: boolean;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  rewardCoins: number;
}

export interface ShopItemDef {
  id: ShopItemId;
  name: string;
  category: ShopCategory;
  gender?: 'girl' | 'boy' | 'unisex';
  price: number;
  diamondPrice?: number;
  isPremium?: boolean;
  description: string;
  minLevel?: HouseLevel;
  consumable?: boolean;
  roomLabel: string;
}

export interface TaskDef {
  id: TaskId;
  title: string;
  timeLabel: string;
  recommendedMinutes: number; // minutes from midnight (e.g. 360 = 6:00 AM)
  stationId: StationId;
  rewardCoins: number;
  rewardXp: number;
  rewardHappiness: number;
  requiresItem?: ShopItemId;
  requiresGrocery?: GroceryId[];
}

export type RoomId = 'outdoor' | 'living' | 'bathroom' | 'kitchen' | 'bedroom';

export type StationId =
  | 'bathroom_door'
  | 'bathroom_exit'
  | 'kitchen_door'
  | 'kitchen_exit'
  | 'bedroom_door'
  | 'bedroom_exit'
  | 'bathroom_sink'
  | 'kitchen_stove'
  | 'dining_table'
  | 'kitchen_sink'
  | 'laundry_area'
  | 'living_floor'
  | 'aquarium'
  | 'cat_spot'
  | 'dog_spot'
  | 'creator_corner'
  | 'sofa_tv'
  | 'bedroom_bed'
  | 'bedroom_wardrobe'
  | 'shop_gate'
  | 'garden_gate'
  | 'garden_bed'
  | 'mandir_bell'
  | 'office_portal'
  | 'drive_vehicle'
  | 'talk_umesh'
  | 'talk_anu'
  | 'talk_sita'
  | 'talk_maya'
  | 'talk_priya'
  | 'talk_rina'
  | 'festival_stage';

export interface InteractiveStation {
  id: StationId;
  label: string;
  actionLabel: string;
  x: number;
  z: number;
  radius: number;
  taskId?: TaskId;
}

export interface UmeshState {
  location: UmeshLocation;
  officeProgress: number; // 0-100
  officeLevel: number; // Career promotion level (1+)
  officeXp: number; // XP toward next promotion
  salaryToday: number;
  pendingSalary: number;
  gaveMoneyToday: boolean;
  tasksCompletedToday: number;
  packedTiffin: boolean;
  currentActivity: string;
}

export type JoystickColorTheme = 'amber' | 'sky' | 'emerald' | 'rose';

export type HudButtonId =
  | 'joystick'
  | 'interact'
  | 'jump'
  | 'gas'
  | 'brake'
  | 'shortcuts'
  | 'camera';

export interface HudButtonConfig {
  xPct: number; // 6..94 percentage from left
  yPct: number; // 8..94 percentage from top
  scale: number; // 0.75..1.35
  opacity: number; // 0.45..1.0
  visible: boolean;
  freePos?: boolean; // Optional auto-dock vs free screen placement (used by camera bar)
}

export type HudLayoutMap = Record<HudButtonId, HudButtonConfig>;

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled?: boolean;
  soundVolume: number; // 0..1 (Sound Effects volume)
  musicVolume?: number; // 0..1 (Background Music volume)
  daySpeed: 1 | 2 | 4;
  cameraSensitivity: number;
  displayQuality: 'high' | 'standard';
  showMinimap: boolean;
  wideFov: boolean;
  joystickScale: number; // 0.75..1.4
  joystickSide: 'left' | 'right';
  joystickOffsetY: number; // 0..136 px lift from bottom
  joystickOffsetX: number; // 0..64 px horizontal edge inset
  joystickSensitivity: number; // 0.6..1.5
  joystickOpacity: number; // 0.45..1
  joystickColor: JoystickColorTheme;
  joystickCustomized?: boolean;
  actionButtonsScale: number; // 0.8..1.35
  actionButtonsOffsetY: number; // 0..120 px lift
  actionButtonsOpacity: number; // 0.5..1
  shortcutsVisible: boolean;
  shortcutsScale: number; // 0.8..1.25
  drivePedalsScale: number; // 0.8..1.35
  hudLayout?: HudLayoutMap;
}

export type GardenCropId =
  | 'tomato'
  | 'spinach'
  | 'chili'
  | 'cauliflower'
  | 'strawberry'
  | 'marigold'
  | 'sunflower'
  | 'rose';

export interface GardenPlotState {
  plotIndex: number;
  cropId: GardenCropId | null;
  plantedDay: number;
  growthDays: number;
  lastWateredDay: number;
  fertilized?: boolean;
}

export interface GardenState {
  plots: GardenPlotState[];
  totalHarvested: number;
  flowersBloomed: number;
}

export interface FestivalProgress {
  eventsPlayed: number;
  weeksCelebrated: number[];
  bestDanceScore: number;
  bestStallScore: number;
  totalNeighborsServed: number;
  lastPlayedDay: number;
}

export interface GameState {
  started: boolean;
  money: number;
  diamonds?: number;
  claimedPaymentSessions?: string[];
  level: HouseLevel;
  day: number;
  timeMinutes: number; // 0..1439
  weatherMode: 'auto' | 'sunny' | 'rainy' | 'snowy';
  playerCharacterId?: PlayableCharacterId;
  partnerCharacterId?: PlayableCharacterId;
  happiness: number; // 0..100
  xp: number;
  followers: number;
  likes: number;
  videosMade: number;
  groceries: Record<GroceryId, number>;
  ownedItems: ShopItemId[];
  equippedOutfit: OutfitId;
  equippedShoes: ShoesId;
  equippedSunglasses: SunglassesId;
  pets: Record<PetType, PetStatus>;
  completedTasksToday: TaskId[];
  dirtSpotsRemaining: number;
  dirtyDishesCount: number;
  cookedMeals: {
    breakfast: boolean;
    lunch: boolean;
    dinner: boolean;
  };
  umesh: UmeshState;
  finances: FinancialLedger;
  weeklyChallenges: WeeklyChallenge[];
  achievements: AchievementBadge[];
  festival?: FestivalProgress;
  garden?: GardenState;
  tutorialStep: number; // 0..4, 5 = completed
  settings: GameSettings;
  lastSavedAt: number;
}

export type ActiveModal =
  | null
  | 'main_menu'
  | 'shop'
  | 'wardrobe'
  | 'upgrades'
  | 'finances'
  | 'pets'
  | 'missions'
  | 'album'
  | 'garden'
  | 'online'
  | 'characters'
  | 'settings';
