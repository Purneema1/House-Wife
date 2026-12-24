import { createInitialGardenState } from './garden';
import {
  AchievementBadge,
  GameState,
  GroceryId,
  HouseLevel,
  OutfitId,
  ShopItemDef,
  ShopItemId,
  ShoesId,
  SunglassesId,
  TaskDef,
  WeeklyChallenge,
} from './types';

export interface DressDef {
  id: OutfitId;
  name: string;
  swatchHex: string;
  accentHex: string;
  gender?: 'girl' | 'boy' | 'unisex';
  shopItemId?: ShopItemId;
  isPremium?: boolean;
  description: string;
}

export const DRESS_CATALOG: DressDef[] = [
  {
    id: 'simple',
    name: 'Default Signature Outfit',
    swatchHex: '#7ae2b2',
    accentHex: '#d1fae5',
    gender: 'unisex',
    description: 'Breezy everyday signature outfit tailored for your character.',
  },
  {
    id: 'dress_rose',
    name: 'Blush Rose Party Dress',
    swatchHex: '#fb7185',
    accentHex: '#ffe4e6',
    gender: 'girl',
    shopItemId: 'dress_rose',
    description: 'Sweet rosy pink flared dress for family outings and reels.',
  },
  {
    id: 'dress_sunflower',
    name: 'Marigold Sunshine Dress',
    swatchHex: '#fbbf24',
    accentHex: '#fef3c7',
    gender: 'girl',
    shopItemId: 'dress_sunflower',
    description: 'Bright golden-yellow sundress with warm summer shimmer.',
  },
  {
    id: 'dress_crimson',
    name: 'Crimson Festive Dress',
    swatchHex: '#e11d48',
    accentHex: '#fda4af',
    gender: 'girl',
    shopItemId: 'dress_crimson',
    description: 'Vibrant festive crimson silhouette with subtle satin finish.',
  },
  {
    id: 'dress_emerald',
    name: 'Royal Emerald Silk Dress',
    swatchHex: '#10b981',
    accentHex: '#a7f3d0',
    gender: 'girl',
    shopItemId: 'dress_emerald',
    description: 'Rich jewel-toned emerald silk gown with lustrous sheen.',
  },
  {
    id: 'stylish',
    name: 'Lavender Designer Dress',
    swatchHex: '#c084fc',
    accentHex: '#f3e8ff',
    gender: 'girl',
    shopItemId: 'better_clothes',
    description: 'Boutique lilac satin dress from the Designer Collection.',
  },
  {
    id: 'luxury',
    name: 'Royal Sky Silk Gown',
    swatchHex: '#38bdf8',
    accentHex: '#e0f2fe',
    gender: 'girl',
    shopItemId: 'better_clothes',
    description: 'Shimmering sky-sapphire silk luxury dress from the Designer Collection.',
  },
  {
    id: 'dress_pearl_anarkali',
    name: 'Pearl Ivory Royal Anarkali',
    swatchHex: '#fef3c7',
    accentHex: '#fce7f3',
    gender: 'girl',
    shopItemId: 'dress_pearl_anarkali',
    isPremium: true,
    description: 'Luxury ivory silk anarkali with shimmering rose-gold border and royal flare.',
  },
  {
    id: 'dress_golden_saree',
    name: 'Imperial Gold Banarasi',
    swatchHex: '#f59e0b',
    accentHex: '#fef08a',
    gender: 'girl',
    shopItemId: 'dress_golden_saree',
    isPremium: true,
    description: 'Pure liquid-gold Banarasi silk drape crafted for grand celebrations.',
  },
  {
    id: 'dress_bridal_red',
    name: 'Royal Bridal Lehenga',
    swatchHex: '#b91c1c',
    accentHex: '#fde68a',
    gender: 'girl',
    shopItemId: 'dress_bridal_red',
    isPremium: true,
    description: 'Iconic crimson-and-24K-gold embroidered bridal lehenga with velvet sheen.',
  },
  {
    id: 'dress_midnight_gown',
    name: 'Midnight Star Velvet Gown',
    swatchHex: '#312e81',
    accentHex: '#c7d2fe',
    gender: 'girl',
    shopItemId: 'dress_midnight_gown',
    isPremium: true,
    description: 'Couture indigo velvet evening gown dusted with silver starlight shimmer.',
  },
  // Boys Clothes & Suits
  {
    id: 'boy_suit_navy',
    name: 'Royal Navy Gentleman Suit',
    swatchHex: '#1d4ed8',
    accentHex: '#dbeafe',
    gender: 'boy',
    shopItemId: 'boy_suit_navy',
    description: 'Sharp tailored navy waistcoat, bowler hat, trousers & gold bowtie.',
  },
  {
    id: 'boy_suit_charcoal',
    name: 'Executive Charcoal Suit',
    swatchHex: '#334155',
    accentHex: '#e2e8f0',
    gender: 'boy',
    shopItemId: 'boy_suit_charcoal',
    description: 'Crisp slate-charcoal vintage suit with silver satin accents for office & town.',
  },
  {
    id: 'boy_suit_burgundy',
    name: 'Burgundy Velvet Tuxedo',
    swatchHex: '#9f1239',
    accentHex: '#ffe4e6',
    gender: 'boy',
    shopItemId: 'boy_suit_burgundy',
    description: 'Dashing deep-wine velvet waistcoat suit with crisp dark trim.',
  },
  {
    id: 'boy_suit_emerald',
    name: 'Forest Emerald Vintage Suit',
    swatchHex: '#15803d',
    accentHex: '#dcfce7',
    gender: 'boy',
    shopItemId: 'boy_suit_emerald',
    description: 'Classic rich emerald gentleman suit with brass buttons & crimson tie.',
  },
  {
    id: 'boy_kurta_gold',
    name: 'Royal Gold Daura Suruwal',
    swatchHex: '#d97706',
    accentHex: '#fef3c7',
    gender: 'boy',
    shopItemId: 'boy_kurta_gold',
    isPremium: true,
    description: 'Festival-grade metallic gold Nepali heritage outfit crafted for celebrations.',
  },
  {
    id: 'boy_sherwani_ivory',
    name: 'Ivory Royal Sherwani',
    swatchHex: '#f8fafc',
    accentHex: '#fef08a',
    gender: 'boy',
    shopItemId: 'boy_sherwani_ivory',
    isPremium: true,
    description: 'Regal pearl-ivory embroidered sherwani trimmed in gleaming 24K gold.',
  },
];

export interface ShoesDef {
  id: ShoesId;
  name: string;
  swatchHex: string;
  gender?: 'girl' | 'boy' | 'unisex';
  shopItemId?: ShopItemId;
  isPremium?: boolean;
  description: string;
}

export const SHOES_CATALOG: ShoesDef[] = [
  {
    id: 'barefoot',
    name: 'Default / Natural Style',
    swatchHex: '#f8d0b4',
    gender: 'unisex',
    description: 'Comfortable everyday default footwear style.',
  },
  {
    id: 'shoes_sneakers',
    name: 'White Sport Sneakers',
    swatchHex: '#f8fafc',
    gender: 'unisex',
    shopItemId: 'shoes_sneakers',
    description: 'Cushioned white-and-coral running sneakers for long walks.',
  },
  {
    id: 'shoes_sandals',
    name: 'Golden Summer Sandals',
    swatchHex: '#fbbf24',
    gender: 'girl',
    shopItemId: 'shoes_sandals',
    description: 'Strappy golden flat sandals ideal for shopping & neighborhood visits.',
  },
  {
    id: 'shoes_heels',
    name: 'Ruby Party Heels',
    swatchHex: '#e11d48',
    gender: 'girl',
    shopItemId: 'shoes_heels',
    description: 'Chic crimson block heels with ankle strap for evening outings.',
  },
  {
    id: 'shoes_boots',
    name: 'Himalayan Leather Boots',
    swatchHex: '#7c2d12',
    gender: 'unisex',
    shopItemId: 'shoes_boots',
    description: 'Stylish tan leather ankle boots built for exploring mountain paths.',
  },
  {
    id: 'shoes_gold_jutti',
    name: 'Royal Gold Bridal Jutti',
    swatchHex: '#f59e0b',
    gender: 'girl',
    shopItemId: 'shoes_gold_jutti',
    isPremium: true,
    description: 'Hand-stitched metallic gold bridal jutti adorned with tiny pearl accents.',
  },
  {
    id: 'shoes_diamond_heels',
    name: 'Crystal Diamond Stilettos',
    swatchHex: '#e0f2fe',
    gender: 'girl',
    shopItemId: 'shoes_diamond_heels',
    isPremium: true,
    description: 'Dazzling crystal-encrusted silver heels that sparkle under valley lights.',
  },
  {
    id: 'shoes_velvet_boots',
    name: 'Obsidian Velvet High Boots',
    swatchHex: '#1e1b4b',
    gender: 'girl',
    shopItemId: 'shoes_velvet_boots',
    isPremium: true,
    description: 'Tailored midnight-velvet tall boots trimmed with gleaming champagne gold.',
  },
  // Boys Shoes Collection
  {
    id: 'boy_shoes_oxfords',
    name: 'Classic Chestnut Oxfords',
    swatchHex: '#7c2d12',
    gender: 'boy',
    shopItemId: 'boy_shoes_oxfords',
    description: 'Polished chestnut-brown lace-up leather Oxfords with stacked heels.',
  },
  {
    id: 'boy_shoes_loafers',
    name: 'Espresso Suede Loafers',
    swatchHex: '#451a03',
    gender: 'boy',
    shopItemId: 'boy_shoes_loafers',
    description: 'Soft dark espresso slip-on suede loafers for smart casual looks.',
  },
  {
    id: 'boy_shoes_sneakers',
    name: 'Urban Black & White Sneakers',
    swatchHex: '#0f172a',
    gender: 'boy',
    shopItemId: 'boy_shoes_sneakers',
    description: 'Crisp high-contrast monochrome street sneakers for everyday running.',
  },
  {
    id: 'boy_shoes_boots',
    name: 'Mountain Trek Leather Boots',
    swatchHex: '#57534e',
    gender: 'boy',
    shopItemId: 'boy_shoes_boots',
    description: 'Rugged ankle-high trek boots made for Himalayan trails.',
  },
  {
    id: 'boy_shoes_royal_mojari',
    name: 'Royal Gold Nepali Mojari',
    swatchHex: '#d97706',
    gender: 'boy',
    shopItemId: 'boy_shoes_royal_mojari',
    isPremium: true,
    description: 'Hand-embroidered 24K gold curved-toe royal mojari for festive wear.',
  },
];

export interface SunglassesDef {
  id: SunglassesId;
  name: string;
  swatchHex: string;
  gender?: 'girl' | 'boy' | 'unisex';
  shopItemId?: ShopItemId;
  isPremium?: boolean;
  description: string;
}

export const SUNGLASSES_CATALOG: SunglassesDef[] = [
  {
    id: 'none',
    name: 'No Sunglasses',
    swatchHex: '#e2e8f0',
    gender: 'unisex',
    description: 'Natural bare-face look showing sparkling expressive eyes.',
  },
  {
    id: 'shades_aviator',
    name: 'Gold Aviator Shades',
    swatchHex: '#d97706',
    gender: 'unisex',
    shopItemId: 'shades_aviator',
    description: 'Classic gold metal aviators with cool smoky gradient lenses.',
  },
  {
    id: 'shades_rose',
    name: 'Rose Cat-Eye Shades',
    swatchHex: '#f43f5e',
    gender: 'girl',
    shopItemId: 'shades_rose',
    description: 'Glamorous rose-tinted cat-eye frames for sunny TikTok reels.',
  },
  {
    id: 'shades_wayfarer',
    name: 'Classic Noir Wayfarer',
    swatchHex: '#0f172a',
    gender: 'unisex',
    shopItemId: 'shades_wayfarer',
    description: 'Sleek matte-black street shades with crisp dark UV lenses.',
  },
  {
    id: 'shades_sport',
    name: 'Sky Mirror Cruiser Shades',
    swatchHex: '#0284c7',
    gender: 'unisex',
    shopItemId: 'shades_sport',
    description: 'Reflective ocean-blue shield sunglasses for highway driving.',
  },
  {
    id: 'shades_emerald_cat',
    name: 'Emerald Jewel Cat-Eye',
    swatchHex: '#059669',
    gender: 'girl',
    shopItemId: 'shades_emerald_cat',
    isPremium: true,
    description: 'Sculpted gold cat-eye frames with radiant emerald-tinted crystal lenses.',
  },
  {
    id: 'shades_diamond_gold',
    name: '24K Gold Rimless Shades',
    swatchHex: '#fbbf24',
    gender: 'unisex',
    shopItemId: 'shades_diamond_gold',
    isPremium: true,
    description: 'Ultra-luxury champagne-gold rimless shades with diamond-cut temples.',
  },
  {
    id: 'shades_prism_visor',
    name: 'Prism Chrome Starlight Visor',
    swatchHex: '#a855f7',
    gender: 'girl',
    shopItemId: 'shades_prism_visor',
    isPremium: true,
    description: 'Futuristic iridescent violet-and-silver runway visor for iconic reels.',
  },
  // Boys Sunglasses Collection
  {
    id: 'boy_shades_aviator',
    name: 'Pilot Dark Aviators',
    swatchHex: '#334155',
    gender: 'boy',
    shopItemId: 'boy_shades_aviator',
    description: 'Gunmetal pilot frames with deep dark polarised lenses.',
  },
  {
    id: 'boy_shades_round',
    name: 'Vintage Round Tortoise',
    swatchHex: '#78350f',
    gender: 'boy',
    shopItemId: 'boy_shades_round',
    description: 'Retro gentleman round tortoiseshell shades matching the bowler hat.',
  },
  {
    id: 'boy_shades_clubmaster',
    name: 'Classic Gold Clubmaster',
    swatchHex: '#b45309',
    gender: 'boy',
    shopItemId: 'boy_shades_clubmaster',
    description: 'Half-rim black & gold browline sunglasses for sharp executive style.',
  },
  {
    id: 'boy_shades_sport',
    name: 'Neon Carbon Racer Shades',
    swatchHex: '#10b981',
    gender: 'boy',
    shopItemId: 'boy_shades_sport',
    description: 'Matte carbon wraparound shades with emerald mirror glare tint.',
  },
  {
    id: 'boy_shades_gold_vip',
    name: '24K Titanium Luxury Shades',
    swatchHex: '#f59e0b',
    gender: 'boy',
    shopItemId: 'boy_shades_gold_vip',
    isPremium: true,
    description: 'Ultra-light brushed titanium & gold VIP frames with sapphire UV lenses.',
  },
];

export interface HouseLevelDef {
  level: HouseLevel;
  name: string;
  subtitle: string;
  upgradeCost: number;
  requiredItems: ShopItemId[];
  perks: string[];
  dailySalaryBase: number;
}

export const HOUSE_LEVELS: HouseLevelDef[] = [
  {
    level: 1,
    name: 'Poor Family Cottage',
    subtitle: 'Modest beginnings with big dreams',
    upgradeCost: 0,
    requiredItems: [],
    perks: ['Tiny 1-bedroom cottage', 'Basic gas stove & dining table', 'Hand-wash laundry'],
    dailySalaryBase: 65,
  },
  {
    level: 2,
    name: 'Better Home',
    subtitle: 'Modern appliances & fresh kitchen',
    upgradeCost: 350,
    requiredItems: ['refrigerator', 'washing_machine', 'television'],
    perks: [
      'Tiled kitchen & upgraded cabinetry',
      'Porch veranda & brighter windows',
      'Umesh earns $95/day base salary',
    ],
    dailySalaryBase: 95,
  },
  {
    level: 3,
    name: 'Middle Class Residence',
    subtitle: 'Spacious rooms, sofa & family car',
    upgradeCost: 900,
    requiredItems: ['sofa', 'car', 'vacuum_cleaner'],
    perks: [
      'Expanded living hall & cozy bedroom',
      'Paved driveway & family car',
      'Umesh earns $140/day base salary',
    ],
    dailySalaryBase: 140,
  },
  {
    level: 4,
    name: 'Rich Modern Villa',
    subtitle: 'Garden courtyard, luxury kitchen & pets',
    upgradeCost: 2200,
    requiredItems: ['bed_upgrade', 'kitchen_appliances', 'dog'],
    perks: [
      'Two-tone modern villa + stone patio',
      'Garden fountain & pergola lounge',
      'Umesh earns $220/day base salary',
    ],
    dailySalaryBase: 220,
  },
  {
    level: 5,
    name: 'Millionaire Dream Mansion',
    subtitle: 'Swimming pool, luxury cars & estate living',
    upgradeCost: 5000,
    requiredItems: ['dining_table_upgrade', 'decorations', 'better_clothes'],
    perks: [
      'Grand estate with turquoise swimming pool',
      'Twin luxury cars & manicured palm garden',
      'Umesh earns $360/day executive salary',
    ],
    dailySalaryBase: 360,
  },
];

export interface UmeshCareerTier {
  level: number;
  title: string;
  dailySalaryBonus: number;
  sessionBasePay: number;
  xpForNextLevel: number;
  difficultyLabel: string;
  questionCount: number;
}

export interface OfficeQuestion {
  category: string;
  q: string;
  options: string[];
  ans: string;
}

const UMESH_CAREER_TIERS: UmeshCareerTier[] = [
  {
    level: 1,
    title: 'Junior Trainee',
    dailySalaryBonus: 0,
    sessionBasePay: 35,
    xpForNextLevel: 60,
    difficultyLabel: 'Easy',
    questionCount: 3,
  },
  {
    level: 2,
    title: 'Office Associate',
    dailySalaryBonus: 25,
    sessionBasePay: 55,
    xpForNextLevel: 85,
    difficultyLabel: 'Standard',
    questionCount: 3,
  },
  {
    level: 3,
    title: 'Financial Analyst',
    dailySalaryBonus: 55,
    sessionBasePay: 80,
    xpForNextLevel: 110,
    difficultyLabel: 'Intermediate',
    questionCount: 4,
  },
  {
    level: 4,
    title: 'Senior Specialist',
    dailySalaryBonus: 95,
    sessionBasePay: 115,
    xpForNextLevel: 140,
    difficultyLabel: 'Challenging',
    questionCount: 4,
  },
  {
    level: 5,
    title: 'Project Manager',
    dailySalaryBonus: 145,
    sessionBasePay: 155,
    xpForNextLevel: 175,
    difficultyLabel: 'Hard',
    questionCount: 4,
  },
  {
    level: 6,
    title: 'Department Head',
    dailySalaryBonus: 205,
    sessionBasePay: 205,
    xpForNextLevel: 215,
    difficultyLabel: 'Expert',
    questionCount: 5,
  },
];

export function getUmeshCareerInfo(officeLevel: number): UmeshCareerTier {
  const lv = Math.max(1, Math.floor(officeLevel));
  if (lv <= UMESH_CAREER_TIERS.length) {
    return UMESH_CAREER_TIERS[lv - 1];
  }
  const extra = lv - UMESH_CAREER_TIERS.length;
  return {
    level: lv,
    title: lv === 7 ? 'VP Director' : `Executive Lv.${lv}`,
    dailySalaryBonus: 205 + extra * 70,
    sessionBasePay: 205 + extra * 55,
    xpForNextLevel: 215 + extra * 45,
    difficultyLabel: 'Master',
    questionCount: 5,
  };
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildNumericOptions(
  correctVal: number,
  offsets: number[],
  format: (n: number) => string
): { options: string[]; ans: string } {
  const ans = format(correctVal);
  const picked = new Set<string>([ans]);
  for (const off of offsets) {
    const candidate = correctVal + off;
    if (candidate > 0) {
      const formatted = format(candidate);
      if (formatted !== ans) picked.add(formatted);
    }
    if (picked.size >= 3) break;
  }
  let bump = 10;
  while (picked.size < 3) {
    const formatted = format(correctVal + bump);
    if (formatted !== ans) picked.add(formatted);
    bump += 12;
  }
  return {
    options: shuffleArray(Array.from(picked).slice(0, 3)),
    ans,
  };
}

export function generateOfficeQuestionsForLevel(officeLevel: number): OfficeQuestion[] {
  const lv = Math.max(1, Math.floor(officeLevel));
  const tier = getUmeshCareerInfo(lv);
  const pool: OfficeQuestion[] = [];
  const rInt = (min: number, max: number) =>
    Math.floor(Math.random() * (max - min + 1)) + min;

  if (lv === 1) {
    // Level 1 (Easy): Warm-up office addition, subtraction & simple multiplication
    const a1 = rInt(12, 45) * 10;
    const b1 = rInt(11, 38) * 10;
    const q1 = buildNumericOptions(a1 + b1, [-20, 40, -40, 20], (n) => `$${n}`);
    pool.push({ category: 'Petty Cash', q: `Client Receipt Audit: $${a1} + $${b1} = ?`, ...q1 });

    const u2 = rInt(6, 12);
    const v2 = rInt(4, 9);
    const q2 = buildNumericOptions(u2 * v2, [6, -5, 12], (n) => `${n}`);
    pool.push({ category: 'Daily Quota', q: `File Target: ${u2} folders × ${v2} sheets = ?`, ...q2 });

    const tot3 = rInt(80, 140);
    const used3 = rInt(24, 52);
    const q3 = buildNumericOptions(tot3 - used3, [10, -8, 14], (n) => `${n}`);
    pool.push({ category: 'Supply Stock', q: `Stock Left: ${tot3} pens − ${used3} issued = ?`, ...q3 });

    pool.push({
      category: 'Inbox Triage',
      q: 'Urgent CEO Deadline Request: Correct Action?',
      options: shuffleArray(['Approve & Submit', 'Delay Until Friday', 'Archive Unread']),
      ans: 'Approve & Submit',
    });
  } else if (lv === 2) {
    // Level 2 (Standard): Hourly pay, simple percentages & averages
    const rate = rInt(14, 24);
    const hrs = rInt(11, 16);
    const q1 = buildNumericOptions(rate * hrs, [16, -14, 28], (n) => `$${n}`);
    pool.push({ category: 'Payroll Check', q: `Overtime Billing: $${rate}/hr × ${hrs} hrs = ?`, ...q1 });

    const base = rInt(3, 8) * 100;
    const pct = [10, 20, 25][rInt(0, 2)];
    const net = Math.round(base * (1 - pct / 100));
    const q2 = buildNumericOptions(net, [pct, -pct, 40], (n) => `$${n}`);
    pool.push({ category: 'Client Quote', q: `Invoice After ${pct}% Discount on $${base} = ?`, ...q2 });

    const mBase = rInt(30, 60);
    const step = rInt(6, 14);
    const avg = mBase + step;
    const q3 = buildNumericOptions(avg, [step, -Math.max(4, Math.floor(step / 2)), 12], (n) => `${n}`);
    pool.push({
      category: 'KPI Average',
      q: `Mean Daily Tickets: (${mBase}, ${mBase + step}, ${mBase + step * 2}) = ?`,
      ...q3,
    });

    const teams = rInt(4, 8);
    const perTeam = rInt(65, 130);
    const q4 = buildNumericOptions(perTeam, [15, -12, 24], (n) => `$${n}`);
    pool.push({
      category: 'Budget Split',
      q: `Split $${teams * perTeam} equally across ${teams} teams = ?`,
      ...q4,
    });
  } else if (lv === 3) {
    // Level 3 (Intermediate): Profit net, tax markup, multi-op & ratios
    const qty = rInt(12, 19);
    const price = rInt(32, 48);
    const cost = rInt(180, 290);
    const profit = qty * price - cost;
    const q1 = buildNumericOptions(profit, [45, -35, 80], (n) => `$${n}`);
    pool.push({
      category: 'Net Profit',
      q: `${qty} orders @ $${price} minus $${cost} cost = Net?`,
      ...q1,
    });

    const preTax = rInt(4, 9) * 100;
    const taxPct = [12, 15, 18][rInt(0, 2)];
    const total = Math.round(preTax * (1 + taxPct / 100));
    const q2 = buildNumericOptions(total, [24, -18, 45], (n) => `$${n}`);
    pool.push({ category: 'Tax Compliance', q: `Bill Total: $${preTax} + ${taxPct}% VAT = ?`, ...q2 });

    const unit = rInt(40, 85);
    const rA = 3;
    const rB = 2;
    const totRatio = unit * (rA + rB);
    const q3 = buildNumericOptions(unit * rA, [-unit, unit, -45], (n) => `$${n}`);
    pool.push({
      category: 'Ratio Allocation',
      q: `Divide $${totRatio} in ${rA}:${rB} ratio. Larger share?`,
      ...q3,
    });

    const servers = rInt(8, 14);
    const perSrv = rInt(35, 65);
    const extra = rInt(18, 42);
    const q4 = buildNumericOptions(perSrv + extra, [-extra, 16, 25], (n) => `${n}`);
    pool.push({
      category: 'Server Ops',
      q: `Load = (${servers * perSrv} ÷ ${servers} nodes) + ${extra} buffer = ?`,
      ...q4,
    });
  } else if (lv === 4) {
    // Level 4 (Challenging): Compound % growth, break-even, dual-tier billing, sequential discounts
    const cap = [1000, 1200, 1500, 2000][rInt(0, 3)];
    const g1 = 20;
    const g2 = 10;
    const finalVal = Math.round(cap * 1.2 * 1.1);
    const q1 = buildNumericOptions(
      finalVal,
      [Math.round(cap * 1.3) - finalVal, -80, 110],
      (n) => `$${n}`
    );
    pool.push({
      category: 'Compound Growth',
      q: `$${cap} grows +${g1}% Q1 then +${g2}% Q2 → Final Value?`,
      ...q1,
    });

    const sell = rInt(45, 70);
    const varCost = rInt(20, 32);
    const margin = sell - varCost;
    const unitsBE = rInt(25, 55);
    const fixed = margin * unitsBE;
    const q2 = buildNumericOptions(unitsBE, [12, -8, 18], (n) => `${n} units`);
    pool.push({
      category: 'Break-Even',
      q: `Fixed $${fixed}, Price $${sell}, Var Cost $${varCost} → Break-even?`,
      ...q2,
    });

    const tag = [600, 800, 1000, 1200][rInt(0, 3)];
    const d1 = 25;
    const d2 = 10;
    const afterTwo = Math.round(tag * 0.75 * 0.9);
    const q3 = buildNumericOptions(
      afterTwo,
      [Math.round(tag * 0.65) - afterTwo, 45, -35],
      (n) => `$${n}`
    );
    pool.push({
      category: 'Stacked Discount',
      q: `$${tag} contract: ${d1}% off, then extra ${d2}% off = ?`,
      ...q3,
    });

    const srHrs = rInt(8, 14);
    const jrHrs = rInt(10, 18);
    const srRate = rInt(55, 75);
    const jrRate = rInt(30, 42);
    const q4 = buildNumericOptions(srHrs * srRate + jrHrs * jrRate, [120, -90, 155], (n) => `$${n}`);
    pool.push({
      category: 'Sprint Costing',
      q: `Dev Sprint: (${srHrs}h × $${srRate}) + (${jrHrs}h × $${jrRate}) = ?`,
      ...q4,
    });
  } else {
    // Level 5+ (Hard / Expert / Master): Margins, multi-year compounding, ARR churn, complex allocations
    const scale = 1 + Math.floor((lv - 5) * 0.4);
    const marginPct = [20, 25, 30][rInt(0, 2)];
    const sellPrice = [400, 500, 800, 1000][rInt(0, 3)] * scale;
    const costPrice = Math.round(sellPrice * (1 - marginPct / 100));
    const q1 = buildNumericOptions(
      marginPct,
      [Math.round(((sellPrice - costPrice) / costPrice) * 100) - marginPct, -5, 8],
      (n) => `${n}%`
    );
    pool.push({
      category: 'Gross Margin',
      q: `Cost $${costPrice}, Revenue $${sellPrice} → Profit Margin on Sales?`,
      ...q1,
    });

    const principal = [2000, 2500, 3000, 4000][rInt(0, 3)] * scale;
    const ratePct = [10, 20][rInt(0, 1)];
    const compounded = Math.round(principal * Math.pow(1 + ratePct / 100, 2));
    const simpleInt = Math.round(principal * (1 + (ratePct * 2) / 100));
    const q2 = buildNumericOptions(compounded, [simpleInt - compounded, 140 * scale, -120 * scale], (n) => `$${n}`);
    pool.push({
      category: 'Treasury Yield',
      q: `$${principal} @ ${ratePct}%/yr compounded for 2 yrs = ?`,
      ...q2,
    });

    const clients = rInt(30, 60) * scale;
    const mrr = 100;
    const churnPct = 10;
    const annualNet = Math.round(clients * mrr * 12 * (1 - churnPct / 100));
    const q3 = buildNumericOptions(annualNet, [clients * mrr * 12 - annualNet, -2400 * scale, 1800 * scale], (n) => `$${n.toLocaleString()}`);
    pool.push({
      category: 'SaaS ARR',
      q: `${clients} clients @ $${mrr}/mo × 12m minus ${churnPct}% churn = ?`,
      ...q3,
    });

    const bBase = rInt(4, 9) * 200 * scale;
    const bonusA = rInt(2, 5) * 150 * scale;
    const totalBudget = bBase * 3 + bonusA;
    const teamA = bBase * 2 + bonusA;
    const q4 = buildNumericOptions(teamA, [-bonusA, 350 * scale, -250 * scale], (n) => `$${n}`);
    pool.push({
      category: 'Headcount Cap',
      q: `Budget $${totalBudget}: Team A = 2×Team B + $${bonusA}. Team A gets?`,
      ...q4,
    });

    const reqRate = rInt(12, 24) * 50 * scale;
    const cacheHitPct = 60;
    const dbCalls = Math.round(reqRate * (1 - cacheHitPct / 100) * 5);
    const q5 = buildNumericOptions(dbCalls, [Math.round(reqRate * 0.6 * 5) - dbCalls, 250 * scale, -180 * scale], (n) => `${n}`);
    pool.push({
      category: 'System Scale',
      q: `${reqRate} req/s with ${cacheHitPct}% cache hit over 5s → DB hits?`,
      ...q5,
    });
  }

  return shuffleArray(pool).slice(0, tier.questionCount);
}

export const SHOP_CATALOG: ShopItemDef[] = [
  // Groceries (consumables)
  {
    id: 'vegetables',
    name: 'Fresh Vegetables',
    category: 'groceries',
    price: 12,
    consumable: true,
    roomLabel: 'Kitchen Pantry (+3 stock)',
    description: 'Farm-fresh veggies for healthy home-cooked meals.',
  },
  {
    id: 'fruits',
    name: 'Seasonal Fruits',
    category: 'groceries',
    price: 14,
    consumable: true,
    roomLabel: 'Kitchen Pantry (+3 stock)',
    description: 'Sweet mangoes, apples, and bananas for breakfast.',
  },
  {
    id: 'rice',
    name: 'Basmati Rice (5kg)',
    category: 'groceries',
    price: 15,
    consumable: true,
    roomLabel: 'Kitchen Pantry (+3 stock)',
    description: 'Fragrant staple grain for lunch tiffins and dinners.',
  },
  {
    id: 'flour',
    name: 'Whole Wheat Flour',
    category: 'groceries',
    price: 10,
    consumable: true,
    roomLabel: 'Kitchen Pantry (+3 stock)',
    description: 'Soft chapatis and warm parathas every morning.',
  },
  {
    id: 'cooking_oil',
    name: 'Cooking Oil',
    category: 'groceries',
    price: 11,
    consumable: true,
    roomLabel: 'Kitchen Pantry (+3 stock)',
    description: 'Pure golden cooking oil for daily curries and stir-fries.',
  },
  {
    id: 'milk',
    name: 'Fresh Milk',
    category: 'groceries',
    price: 8,
    consumable: true,
    roomLabel: 'Kitchen Pantry (+3 stock)',
    description: 'Creamy morning tea, coffee, and desserts.',
  },
  {
    id: 'eggs',
    name: 'Farm Eggs (Dozen)',
    category: 'groceries',
    price: 9,
    consumable: true,
    roomLabel: 'Kitchen Pantry (+3 stock)',
    description: 'Protein-rich breakfast omelettes for Purnima & Umesh.',
  },
  {
    id: 'bread',
    name: 'Artisan Bread',
    category: 'groceries',
    price: 7,
    consumable: true,
    roomLabel: 'Kitchen Pantry (+3 stock)',
    description: 'Warm toasted bread for quick mornings.',
  },

  // Dresses & Outfits Collection
  {
    id: 'dress_rose',
    name: 'Blush Rose Party Dress',
    category: 'dresses',
    gender: 'girl',
    price: 85,
    roomLabel: 'Bedroom Daraz',
    description: 'Sweet rosy pink flared sundress stored in your bedroom daraz.',
  },
  {
    id: 'dress_sunflower',
    name: 'Marigold Sunshine Dress',
    category: 'dresses',
    gender: 'girl',
    price: 110,
    roomLabel: 'Bedroom Daraz',
    description: 'Sunny golden-yellow sundress ready to wear anytime from the daraz.',
  },
  {
    id: 'dress_crimson',
    name: 'Crimson Festive Dress',
    category: 'dresses',
    gender: 'girl',
    price: 145,
    roomLabel: 'Bedroom Daraz',
    description: 'Festive ruby-crimson dress with rich satin sheen in your daraz.',
  },
  {
    id: 'dress_emerald',
    name: 'Royal Emerald Silk Dress',
    category: 'dresses',
    gender: 'girl',
    price: 195,
    roomLabel: 'Bedroom Daraz',
    description: 'Lustrous emerald-green silk gown stored neatly in your daraz.',
  },
  {
    id: 'dress_pearl_anarkali',
    name: 'Pearl Ivory Royal Anarkali',
    category: 'dresses',
    gender: 'girl',
    price: 0,
    diamondPrice: 50,
    isPremium: true,
    roomLabel: 'Luxury Boutique · Daraz',
    description: 'Ivory silk royal anarkali with shimmering rose-gold trim & flare.',
  },
  {
    id: 'dress_golden_saree',
    name: 'Imperial Gold Banarasi',
    category: 'dresses',
    gender: 'girl',
    price: 0,
    diamondPrice: 55,
    isPremium: true,
    roomLabel: 'Luxury Boutique · Daraz',
    description: 'Liquid-gold woven Banarasi silk saree crafted for grand celebrations.',
  },
  {
    id: 'dress_bridal_red',
    name: 'Royal Bridal Lehenga',
    category: 'dresses',
    gender: 'girl',
    price: 0,
    diamondPrice: 60,
    isPremium: true,
    roomLabel: 'Luxury Boutique · Daraz',
    description: 'Signature crimson-and-24K-gold bridal lehenga with royal velvet sheen.',
  },
  {
    id: 'dress_midnight_gown',
    name: 'Midnight Star Velvet Gown',
    category: 'dresses',
    gender: 'girl',
    price: 0,
    diamondPrice: 75,
    isPremium: true,
    roomLabel: 'Luxury Boutique · Daraz',
    description: 'Couture indigo velvet gown with radiant silver starlight sparkle.',
  },
  // Boys Clothes & Suits
  {
    id: 'boy_suit_navy',
    name: 'Royal Navy Gentleman Suit',
    category: 'dresses',
    gender: 'boy',
    price: 110,
    roomLabel: 'Boys Fashion · Daraz',
    description: 'Tailored navy waistcoat, bowler hat, trousers & gold bowtie.',
  },
  {
    id: 'boy_suit_charcoal',
    name: 'Executive Charcoal Suit',
    category: 'dresses',
    gender: 'boy',
    price: 125,
    roomLabel: 'Boys Fashion · Daraz',
    description: 'Crisp slate-charcoal vintage suit for office, meetings & town.',
  },
  {
    id: 'boy_suit_burgundy',
    name: 'Burgundy Velvet Tuxedo',
    category: 'dresses',
    gender: 'boy',
    price: 145,
    roomLabel: 'Boys Fashion · Daraz',
    description: 'Dashing deep-wine velvet waistcoat suit with crisp dark trim.',
  },
  {
    id: 'boy_suit_emerald',
    name: 'Forest Emerald Vintage Suit',
    category: 'dresses',
    gender: 'boy',
    price: 155,
    roomLabel: 'Boys Fashion · Daraz',
    description: 'Classic rich emerald gentleman suit with brass buttons & crimson tie.',
  },
  {
    id: 'boy_kurta_gold',
    name: 'Royal Gold Daura Suruwal',
    category: 'dresses',
    gender: 'boy',
    price: 0,
    diamondPrice: 50,
    isPremium: true,
    roomLabel: 'Boys Luxury · Daraz',
    description: 'Festival-grade metallic gold Nepali heritage outfit for celebrations.',
  },
  {
    id: 'boy_sherwani_ivory',
    name: 'Ivory Royal Sherwani',
    category: 'dresses',
    gender: 'boy',
    price: 0,
    diamondPrice: 60,
    isPremium: true,
    roomLabel: 'Boys Luxury · Daraz',
    description: 'Regal pearl-ivory embroidered sherwani trimmed in gleaming 24K gold.',
  },

  // Shoes Collection
  {
    id: 'shoes_sneakers',
    name: 'White Sport Sneakers',
    category: 'shoes',
    gender: 'unisex',
    price: 42,
    roomLabel: 'Bedroom Daraz',
    description: 'Lightweight cushioned sneakers for brisk neighborhood walks.',
  },
  {
    id: 'shoes_sandals',
    name: 'Golden Summer Sandals',
    category: 'shoes',
    gender: 'girl',
    price: 38,
    roomLabel: 'Bedroom Daraz',
    description: 'Breezy golden strapped sandals with soft soles.',
  },
  {
    id: 'shoes_heels',
    name: 'Ruby Party Heels',
    category: 'shoes',
    gender: 'girl',
    price: 68,
    roomLabel: 'Bedroom Daraz',
    description: 'Elegant crimson party heels stored in your Bedroom Daraz.',
  },
  {
    id: 'shoes_boots',
    name: 'Himalayan Leather Boots',
    category: 'shoes',
    gender: 'unisex',
    price: 85,
    roomLabel: 'Bedroom Daraz',
    description: 'Warm stylish ankle boots ready for exploring across the river.',
  },
  {
    id: 'shoes_gold_jutti',
    name: 'Royal Gold Bridal Jutti',
    category: 'shoes',
    gender: 'girl',
    price: 0,
    diamondPrice: 25,
    isPremium: true,
    roomLabel: 'Luxury Boutique · Daraz',
    description: 'Hand-embroidered metallic gold bridal jutti with pearl sheen.',
  },
  {
    id: 'shoes_diamond_heels',
    name: 'Crystal Diamond Stilettos',
    category: 'shoes',
    gender: 'girl',
    price: 0,
    diamondPrice: 35,
    isPremium: true,
    roomLabel: 'Luxury Boutique · Daraz',
    description: 'Sparkling silver-crystal stilettos crafted for gala evenings.',
  },
  {
    id: 'shoes_velvet_boots',
    name: 'Obsidian Velvet High Boots',
    category: 'shoes',
    gender: 'girl',
    price: 0,
    diamondPrice: 40,
    isPremium: true,
    roomLabel: 'Luxury Boutique · Daraz',
    description: 'Designer midnight-velvet tall boots finished with champagne-gold heels.',
  },
  // Boys Shoes Collection
  {
    id: 'boy_shoes_oxfords',
    name: 'Classic Chestnut Oxfords',
    category: 'shoes',
    gender: 'boy',
    price: 55,
    roomLabel: 'Boys Footwear · Daraz',
    description: 'Polished chestnut-brown lace-up leather Oxfords with stacked heels.',
  },
  {
    id: 'boy_shoes_loafers',
    name: 'Espresso Suede Loafers',
    category: 'shoes',
    gender: 'boy',
    price: 62,
    roomLabel: 'Boys Footwear · Daraz',
    description: 'Soft dark espresso slip-on suede loafers for smart casual looks.',
  },
  {
    id: 'boy_shoes_sneakers',
    name: 'Urban Black & White Sneakers',
    category: 'shoes',
    gender: 'boy',
    price: 48,
    roomLabel: 'Boys Footwear · Daraz',
    description: 'Crisp monochrome street sneakers for everyday running & driving.',
  },
  {
    id: 'boy_shoes_boots',
    name: 'Mountain Trek Leather Boots',
    category: 'shoes',
    gender: 'boy',
    price: 88,
    roomLabel: 'Boys Footwear · Daraz',
    description: 'Rugged ankle-high trek boots made for Himalayan trails.',
  },
  {
    id: 'boy_shoes_royal_mojari',
    name: 'Royal Gold Nepali Mojari',
    category: 'shoes',
    gender: 'boy',
    price: 0,
    diamondPrice: 30,
    isPremium: true,
    roomLabel: 'Boys Luxury · Daraz',
    description: 'Hand-embroidered 24K gold curved-toe royal mojari for festive wear.',
  },

  // Sunglasses Collection
  {
    id: 'shades_aviator',
    name: 'Gold Aviator Shades',
    category: 'sunglasses',
    gender: 'unisex',
    price: 45,
    roomLabel: 'Bedroom Daraz',
    description: 'Golden rimmed aviators with cool smoky UV lenses.',
  },
  {
    id: 'shades_rose',
    name: 'Rose Cat-Eye Shades',
    category: 'sunglasses',
    gender: 'girl',
    price: 54,
    roomLabel: 'Bedroom Daraz',
    description: 'Chic rose-pink cat-eye sunglasses for sunny garden walks.',
  },
  {
    id: 'shades_wayfarer',
    name: 'Classic Noir Wayfarer',
    category: 'sunglasses',
    gender: 'unisex',
    price: 40,
    roomLabel: 'Bedroom Daraz',
    description: 'Iconic matte-black sunglasses for everyday style.',
  },
  {
    id: 'shades_sport',
    name: 'Sky Mirror Cruiser Shades',
    category: 'sunglasses',
    gender: 'unisex',
    price: 78,
    roomLabel: 'Bedroom Daraz',
    description: 'Reflective blue cruiser shades built for highway drives.',
  },
  {
    id: 'shades_emerald_cat',
    name: 'Emerald Jewel Cat-Eye',
    category: 'sunglasses',
    gender: 'girl',
    price: 0,
    diamondPrice: 28,
    isPremium: true,
    roomLabel: 'Luxury Boutique · Daraz',
    description: 'Gold cat-eye luxury shades with glowing emerald jewel lenses.',
  },
  {
    id: 'shades_diamond_gold',
    name: '24K Gold Rimless Shades',
    category: 'sunglasses',
    gender: 'unisex',
    price: 0,
    diamondPrice: 30,
    isPremium: true,
    roomLabel: 'Luxury Boutique · Daraz',
    description: 'Champagne-gold rimless frames with dazzling diamond-cut finish.',
  },
  {
    id: 'shades_prism_visor',
    name: 'Prism Chrome Starlight Visor',
    category: 'sunglasses',
    gender: 'girl',
    price: 0,
    diamondPrice: 35,
    isPremium: true,
    roomLabel: 'Luxury Boutique · Daraz',
    description: 'Iridescent luxury violet-and-silver visor shades for VIP style.',
  },
  // Boys Sunglasses Collection
  {
    id: 'boy_shades_aviator',
    name: 'Pilot Dark Aviators',
    category: 'sunglasses',
    gender: 'boy',
    price: 48,
    roomLabel: 'Boys Shades · Daraz',
    description: 'Gunmetal pilot frames with deep dark polarised lenses.',
  },
  {
    id: 'boy_shades_round',
    name: 'Vintage Round Tortoise',
    category: 'sunglasses',
    gender: 'boy',
    price: 52,
    roomLabel: 'Boys Shades · Daraz',
    description: 'Retro gentleman round tortoiseshell shades matching the bowler hat.',
  },
  {
    id: 'boy_shades_clubmaster',
    name: 'Classic Gold Clubmaster',
    category: 'sunglasses',
    gender: 'boy',
    price: 60,
    roomLabel: 'Boys Shades · Daraz',
    description: 'Half-rim black & gold browline sunglasses for sharp executive style.',
  },
  {
    id: 'boy_shades_sport',
    name: 'Neon Carbon Racer Shades',
    category: 'sunglasses',
    gender: 'boy',
    price: 75,
    roomLabel: 'Boys Shades · Daraz',
    description: 'Matte carbon wraparound shades with emerald mirror glare tint.',
  },
  {
    id: 'boy_shades_gold_vip',
    name: '24K Titanium Luxury Shades',
    category: 'sunglasses',
    gender: 'boy',
    price: 0,
    diamondPrice: 32,
    isPremium: true,
    roomLabel: 'Boys Luxury · Daraz',
    description: 'Ultra-light brushed titanium & gold VIP frames with sapphire UV lenses.',
  },

  // Home Appliances
  {
    id: 'refrigerator',
    name: 'Double-Door Refrigerator',
    category: 'appliances',
    price: 160,
    roomLabel: 'Kitchen',
    description: 'Keeps groceries fresh and boosts cooking rewards.',
  },
  {
    id: 'washing_machine',
    name: 'Front-Load Washing Machine',
    category: 'appliances',
    price: 180,
    roomLabel: 'Laundry Nook',
    description: 'Replaces hand-washing with fast automated spin cycles.',
  },
  {
    id: 'television',
    name: 'Smart LED Television',
    category: 'appliances',
    price: 210,
    roomLabel: 'Living Room',
    description: 'Watch evening shows together on the living room wall.',
  },
  {
    id: 'digital_clock',
    name: 'Digital LED Wall Clock',
    category: 'appliances',
    price: 45,
    roomLabel: 'Living Room Wall',
    description: 'Replaces the old wall clock with a sleek glowing LED clock showing live time, seconds, and date.',
  },
  {
    id: 'vacuum_cleaner',
    name: 'Cyclone Vacuum Cleaner',
    category: 'appliances',
    price: 140,
    roomLabel: 'Living Room',
    description: 'Effortlessly clears dust spots across the whole house.',
  },
  {
    id: 'microwave',
    name: 'Convection Microwave',
    category: 'appliances',
    price: 120,
    roomLabel: 'Kitchen Counter',
    description: 'Speeds up lunch prep and tiffin packing.',
  },
  {
    id: 'kitchen_appliances',
    name: 'Modular Kitchen Suite',
    category: 'appliances',
    price: 420,
    minLevel: 2,
    roomLabel: 'Kitchen',
    description: 'Chimney hood, mixer grinder, and sleek granite prep island.',
  },
  {
    id: 'tv_4k_oled',
    name: '85" Ultra 4K OLED Cinema TV',
    category: 'appliances',
    price: 0,
    diamondPrice: 85,
    isPremium: true,
    roomLabel: 'Living Room · Royal Cinema',
    description: 'Massive frameless 85" 4K OLED wall TV with gold soundbar, tower speakers & RGB halo glow!',
  },
  {
    id: 'espresso_bar',
    name: 'Italian Gold Espresso Bar',
    category: 'appliances',
    price: 0,
    diamondPrice: 45,
    isPremium: true,
    roomLabel: 'Kitchen Counter · VIP',
    description: 'Brushed brass luxury coffee machine with dual chrome portafilters & glowing espresso cups.',
  },

  // Furniture
  {
    id: 'sofa',
    name: 'Plush Family Sofa',
    category: 'furniture',
    price: 260,
    roomLabel: 'Living Room',
    description: 'Cozy cushioned sofa for relaxing together at 9 PM.',
  },
  {
    id: 'chairs_upgrade',
    name: 'Cushioned Dining Chairs',
    category: 'furniture',
    price: 130,
    roomLabel: 'Dining Area',
    description: 'Replaces worn stools with comfortable upholstered chairs.',
  },
  {
    id: 'curtains',
    name: 'Designer Drapes & Curtains',
    category: 'furniture',
    price: 110,
    roomLabel: 'Windows',
    description: 'Warm colorful window curtains throughout the home.',
  },
  {
    id: 'wardrobe',
    name: 'Oak Mirror Wardrobe',
    category: 'furniture',
    price: 240,
    roomLabel: 'Bedroom',
    description: 'Spacious wooden closet for outfits and folded laundry.',
  },
  {
    id: 'bed_upgrade',
    name: 'King Luxury Bed',
    category: 'furniture',
    price: 380,
    minLevel: 2,
    roomLabel: 'Bedroom',
    description: 'Replaces the old cot with a plush tufted king bed.',
  },
  {
    id: 'dining_table_upgrade',
    name: 'Marble Dining Table',
    category: 'furniture',
    price: 450,
    minLevel: 3,
    roomLabel: 'Dining Hall',
    description: 'Elegant 6-seater marble table for family feasts.',
  },
  {
    id: 'decorations',
    name: 'Chandelier & Art Decor',
    category: 'furniture',
    price: 520,
    minLevel: 3,
    roomLabel: 'Living Hall',
    description: 'Indoor plants, framed paintings, and warm floor lamps.',
  },
  {
    id: 'sofa_royal_velvet',
    name: 'Royal Sapphire Velvet Sofa',
    category: 'furniture',
    price: 0,
    diamondPrice: 65,
    isPremium: true,
    roomLabel: 'Living Room · Luxury',
    description: 'Plush sapphire-blue tufted velvet sofa with gold trim, plush pillows & glass-gold coffee table.',
  },
  {
    id: 'bed_royal_canopy',
    name: 'Maharani Canopy Luxury Bed',
    category: 'furniture',
    price: 0,
    diamondPrice: 90,
    isPremium: true,
    roomLabel: 'Bedroom · Royal Suite',
    description: 'Grand four-poster gold canopy bed with sheer silk drapes & royal burgundy velvet duvet.',
  },
  {
    id: 'dining_crystal_set',
    name: 'Royal Crystal Dining Suite',
    category: 'furniture',
    price: 0,
    diamondPrice: 70,
    isPremium: true,
    roomLabel: 'Dining Hall · Banquet',
    description: 'Emerald-marble & gold-inlaid banquet table with velvet chairs and golden floral centerpiece.',
  },
  {
    id: 'fountain_chandelier',
    name: 'Diamond Crystal Chandelier',
    category: 'furniture',
    price: 0,
    diamondPrice: 55,
    isPremium: true,
    roomLabel: 'Living Hall · Ceiling',
    description: 'Dazzling tiered gold-and-crystal chandelier radiating warm palace light across the room.',
  },

  // Pets
  {
    id: 'aquarium_fish',
    name: 'Tropical Fish Aquarium',
    category: 'pets',
    price: 150,
    roomLabel: 'Living Corner',
    description: 'Glowing glass tank with 4 colorful swimming fish.',
  },
  {
    id: 'cat',
    name: 'Adopt Whiskers (Cat)',
    category: 'pets',
    price: 220,
    minLevel: 2,
    roomLabel: 'Living Room',
    description: 'Playful ginger tabby cat who naps on rugs and loves pets.',
  },
  {
    id: 'dog',
    name: 'Adopt Bruno (Golden Pup)',
    category: 'pets',
    price: 320,
    minLevel: 2,
    roomLabel: 'Front Yard',
    description: 'Loyal golden puppy who plays fetch in the garden.',
  },
  {
    id: 'pet_accessories',
    name: 'Deluxe Pet Play Tower & Bowls',
    category: 'pets',
    price: 140,
    roomLabel: 'Living & Yard',
    description: 'Cat scratching post, cozy cushions, and steel bowls.',
  },
  {
    id: 'cat_persian_white',
    name: 'Snowy Persian Princess Cat',
    category: 'pets',
    price: 0,
    diamondPrice: 60,
    isPremium: true,
    roomLabel: 'Living Room · Cute VIP Pet',
    description: 'Adorable fluffy snow-white Persian kitten with sapphire eyes, pink ribbon bow & gold bell!',
  },
  {
    id: 'dog_fluffy_pom',
    name: 'Fluffy Cloud Pomeranian Pup',
    category: 'pets',
    price: 0,
    diamondPrice: 65,
    isPremium: true,
    roomLabel: 'Front Yard · Cute VIP Pet',
    description: 'Super-cute cream-and-honey fluffy Pomeranian puppy with big sparkly eyes & rosy collar bow!',
  },
  {
    id: 'aquarium_reef_royal',
    name: 'Royal Coral Reef 4K Aquarium',
    category: 'pets',
    price: 0,
    diamondPrice: 50,
    isPremium: true,
    roomLabel: 'Living Corner · Glowing Tank',
    description: 'Gold-rimmed luxury reef aquarium glowing with vibrant violet-cyan underwater LED lights.',
  },

  // Other / Lifestyle
  {
    id: 'smartphone',
    name: 'Creator Pro Smartphone',
    category: 'other',
    price: 175,
    roomLabel: 'Creator Studio',
    description: 'Boosts TikTok video quality, followers, and creator payouts.',
  },
  {
    id: 'ring_light',
    name: 'Studio Ring Light Tripod',
    category: 'other',
    price: 125,
    roomLabel: 'Creator Corner',
    description: 'Perfect lighting for viral dance and cooking reels!',
  },
  {
    id: 'car',
    name: 'Family Sedan Car',
    category: 'other',
    price: 650,
    minLevel: 2,
    roomLabel: 'Driveway',
    description: 'Umesh drives to the office faster and earns higher bonuses.',
  },
  {
    id: 'gaming_cinema_rig',
    name: 'Gold Creator Pro Studio',
    category: 'other',
    price: 0,
    diamondPrice: 55,
    isPremium: true,
    roomLabel: 'Creator Corner · VIP',
    description: 'Luxury champagne-gold studio mic stand, RGB dual softbox glow & diamond creator backdrop.',
  },
  {
    id: 'better_clothes',
    name: 'Designer Wardrobe Collection',
    category: 'dresses',
    price: 340,
    roomLabel: 'Bedroom Daraz',
    description: 'Unlocks Lavender Designer & Royal Sky Luxury dresses in your daraz!',
  },
];

export const DAILY_TASKS: TaskDef[] = [
  {
    id: 'brush_teeth',
    title: 'Brush Teeth',
    timeLabel: '6:15 AM',
    recommendedMinutes: 375,
    stationId: 'bathroom_sink',
    rewardCoins: 15,
    rewardXp: 15,
    rewardHappiness: 4,
  },
  {
    id: 'wash_face',
    title: 'Wash Face with Face Wash',
    timeLabel: '6:20 AM',
    recommendedMinutes: 380,
    stationId: 'bathroom_sink',
    rewardCoins: 15,
    rewardXp: 15,
    rewardHappiness: 5,
  },
  {
    id: 'cook_breakfast',
    title: 'Prepare Breakfast',
    timeLabel: '7:00 AM',
    recommendedMinutes: 420,
    stationId: 'kitchen_stove',
    rewardCoins: 25,
    rewardXp: 25,
    rewardHappiness: 6,
    requiresGrocery: ['eggs', 'bread'],
  },
  {
    id: 'eat_breakfast',
    title: 'Breakfast Together with Umesh',
    timeLabel: '7:30 AM',
    recommendedMinutes: 450,
    stationId: 'dining_table',
    rewardCoins: 20,
    rewardXp: 20,
    rewardHappiness: 10,
  },
  {
    id: 'prepare_lunch',
    title: 'Cook Fresh Lunch',
    timeLabel: '8:00 AM',
    recommendedMinutes: 480,
    stationId: 'kitchen_stove',
    rewardCoins: 30,
    rewardXp: 25,
    rewardHappiness: 6,
    requiresGrocery: ['vegetables', 'rice'],
  },
  {
    id: 'pack_tiffin',
    title: 'Pack Umesh’s Tiffin Box',
    timeLabel: '8:30 AM',
    recommendedMinutes: 510,
    stationId: 'kitchen_stove',
    rewardCoins: 25,
    rewardXp: 25,
    rewardHappiness: 8,
  },
  {
    id: 'wash_dishes',
    title: 'Wash Dirty Plates & Dishes',
    timeLabel: '10:00 AM',
    recommendedMinutes: 600,
    stationId: 'kitchen_sink',
    rewardCoins: 25,
    rewardXp: 20,
    rewardHappiness: 5,
  },
  {
    id: 'wash_clothes',
    title: 'Wash Laundry Clothes',
    timeLabel: '11:00 AM',
    recommendedMinutes: 660,
    stationId: 'laundry_area',
    rewardCoins: 28,
    rewardXp: 25,
    rewardHappiness: 5,
  },
  {
    id: 'fold_clothes',
    title: 'Dry & Fold Clothes',
    timeLabel: '11:30 AM',
    recommendedMinutes: 690,
    stationId: 'laundry_area',
    rewardCoins: 22,
    rewardXp: 20,
    rewardHappiness: 5,
  },
  {
    id: 'vacuum_clean',
    title: 'Clean & Vacuum the House',
    timeLabel: '12:00 PM',
    recommendedMinutes: 720,
    stationId: 'living_floor',
    rewardCoins: 35,
    rewardXp: 30,
    rewardHappiness: 7,
  },
  {
    id: 'water_garden',
    title: 'Water the Garden Flowers',
    timeLabel: '12:30 PM',
    recommendedMinutes: 750,
    stationId: 'garden_bed',
    rewardCoins: 28,
    rewardXp: 25,
    rewardHappiness: 8,
  },
  {
    id: 'feed_fish',
    title: 'Feed & Clean Fish Tank',
    timeLabel: '1:00 PM',
    recommendedMinutes: 780,
    stationId: 'aquarium',
    rewardCoins: 25,
    rewardXp: 25,
    rewardHappiness: 8,
    requiresItem: 'aquarium_fish',
  },
  {
    id: 'feed_cat',
    title: 'Feed & Play with Cat',
    timeLabel: '1:15 PM',
    recommendedMinutes: 795,
    stationId: 'cat_spot',
    rewardCoins: 28,
    rewardXp: 25,
    rewardHappiness: 9,
    requiresItem: 'cat',
  },
  {
    id: 'feed_dog',
    title: 'Feed & Fetch with Dog',
    timeLabel: '1:30 PM',
    recommendedMinutes: 810,
    stationId: 'dog_spot',
    rewardCoins: 30,
    rewardXp: 30,
    rewardHappiness: 10,
    requiresItem: 'dog',
  },
  {
    id: 'tiktok_video',
    title: 'Record TikTok Video',
    timeLabel: '2:00 PM',
    recommendedMinutes: 840,
    stationId: 'creator_corner',
    rewardCoins: 40,
    rewardXp: 35,
    rewardHappiness: 8,
  },
  {
    id: 'cook_dinner',
    title: 'Cook Special Dinner',
    timeLabel: '7:00 PM',
    recommendedMinutes: 1140,
    stationId: 'kitchen_stove',
    rewardCoins: 35,
    rewardXp: 30,
    rewardHappiness: 8,
    requiresGrocery: ['vegetables', 'flour'],
  },
  {
    id: 'eat_dinner',
    title: 'Dinner Together with Umesh',
    timeLabel: '7:30 PM',
    recommendedMinutes: 1170,
    stationId: 'dining_table',
    rewardCoins: 25,
    rewardXp: 25,
    rewardHappiness: 12,
  },
  {
    id: 'watch_tv',
    title: 'Relax & Watch TV with Drinks',
    timeLabel: '9:00 PM',
    recommendedMinutes: 1260,
    stationId: 'sofa_tv',
    rewardCoins: 20,
    rewardXp: 20,
    rewardHappiness: 12,
  },
  {
    id: 'sleep',
    title: 'Sleep & Start New Day',
    timeLabel: '10:30 PM',
    recommendedMinutes: 1350,
    stationId: 'bedroom_bed',
    rewardCoins: 30,
    rewardXp: 40,
    rewardHappiness: 15,
  },
];

export const INITIAL_WEEKLY_CHALLENGES: WeeklyChallenge[] = [
  {
    id: 'wc_tasks_10',
    title: 'Super Homemaker',
    description: 'Complete 12 household activities across any days.',
    target: 12,
    progress: 0,
    rewardCoins: 180,
    rewardXp: 120,
    claimed: false,
  },
  {
    id: 'wc_tiktok_3',
    title: 'Rising Reel Creator',
    description: 'Record 4 TikTok videos for your channel.',
    target: 4,
    progress: 0,
    rewardCoins: 220,
    rewardXp: 150,
    claimed: false,
  },
  {
    id: 'wc_office_3',
    title: 'Power Couple Hustle',
    description: 'Complete 3 office work shifts with Umesh.',
    target: 3,
    progress: 0,
    rewardCoins: 250,
    rewardXp: 160,
    claimed: false,
  },
  {
    id: 'wc_shop_5',
    title: 'Smart Shopper',
    description: 'Buy 5 items or groceries from the Shopping Mall.',
    target: 5,
    progress: 0,
    rewardCoins: 160,
    rewardXp: 100,
    claimed: false,
  },
  {
    id: 'wc_festival_1',
    title: 'Neighborhood Festival Star',
    description: 'Join the Weekly Neighborhood Festival for community dance or food stalls.',
    target: 1,
    progress: 0,
    rewardCoins: 240,
    rewardXp: 180,
    claimed: false,
  },
  {
    id: 'wc_garden_harvest',
    title: 'Backyard Harvest',
    description: 'Harvest 4 fresh vegetables, fruits, or flowers from your garden beds.',
    target: 4,
    progress: 0,
    rewardCoins: 175,
    rewardXp: 130,
    claimed: false,
  },
];

export const INITIAL_ACHIEVEMENTS: AchievementBadge[] = [
  {
    id: 'ach_first_chore',
    title: 'Fresh Morning',
    description: 'Complete your very first daily activity.',
    unlocked: false,
    rewardCoins: 50,
  },
  {
    id: 'ach_tiffin_love',
    title: 'Lunchbox with Love',
    description: 'Pack Umesh’s tiffin box before he leaves for work.',
    unlocked: false,
    rewardCoins: 75,
  },
  {
    id: 'ach_level2',
    title: 'Upgrading Up!',
    description: 'Unlock House Level 2 – Better Home.',
    unlocked: false,
    rewardCoins: 150,
  },
  {
    id: 'ach_pet_parent',
    title: 'Happy Pet Family',
    description: 'Adopt a pet (Fish, Cat, or Dog).',
    unlocked: false,
    rewardCoins: 100,
  },
  {
    id: 'ach_viral_creator',
    title: '1,000 Followers',
    description: 'Grow Purnima’s TikTok channel past 1,000 followers.',
    unlocked: false,
    rewardCoins: 300,
  },
  {
    id: 'ach_festival_duo',
    title: 'Festival Heartbeat',
    description: 'Celebrate Community Dance & Food Stalls with Umesh.',
    unlocked: false,
    rewardCoins: 160,
  },
  {
    id: 'ach_green_thumb',
    title: 'Home Garden Harvester',
    description: 'Grow and harvest 3 garden vegetables or flower bouquets.',
    unlocked: false,
    rewardCoins: 120,
  },
  {
    id: 'ach_millionaire',
    title: 'Dream Life Achieved',
    description: 'Reach House Level 5 – Millionaire Dream Mansion!',
    unlocked: false,
    rewardCoins: 1000,
  },
];

export function createInitialGameState(): GameState {
  return {
    started: false,
    money: 100,
    diamonds: 0,
    claimedPaymentSessions: [],
    level: 1,
    day: 1,
    timeMinutes: 360, // 6:00 AM
    weatherMode: 'auto',
    happiness: 75,
    xp: 0,
    followers: 120,
    likes: 45,
    videosMade: 0,
    groceries: {
      vegetables: 2,
      fruits: 2,
      rice: 2,
      flour: 2,
      cooking_oil: 2,
      milk: 2,
      eggs: 2,
      bread: 2,
    },
    ownedItems: [],
    equippedOutfit: 'simple',
    equippedShoes: 'barefoot',
    equippedSunglasses: 'none',
    pets: {
      fish: { owned: false, name: 'Nemo & Bubbles', hunger: 80, happiness: 80, cleanliness: 80 },
      cat: { owned: false, name: 'Whiskers', hunger: 80, happiness: 80, cleanliness: 80 },
      dog: { owned: false, name: 'Bruno', hunger: 80, happiness: 80, cleanliness: 80 },
    },
    completedTasksToday: [],
    dirtSpotsRemaining: 6,
    dirtyDishesCount: 3,
    cookedMeals: {
      breakfast: false,
      lunch: false,
      dinner: false,
    },
    umesh: {
      location: 'home',
      officeProgress: 0,
      officeLevel: 1,
      officeXp: 0,
      salaryToday: 0,
      pendingSalary: 0,
      gaveMoneyToday: false,
      tasksCompletedToday: 0,
      packedTiffin: false,
      currentActivity: 'Waking up in bedroom',
    },
    finances: {
      totalEarned: 100,
      salaryEarned: 0,
      dailySalaryRate: 65,
      creatorEarnings: 0,
      shoppingExpenses: 0,
      groceryExpenses: 0,
      petExpenses: 0,
      upgradeCosts: 0,
      savings: 100,
    },
    weeklyChallenges: INITIAL_WEEKLY_CHALLENGES.map((c) => ({ ...c })),
    achievements: INITIAL_ACHIEVEMENTS.map((a) => ({ ...a })),
    festival: {
      eventsPlayed: 0,
      weeksCelebrated: [],
      bestDanceScore: 0,
      bestStallScore: 0,
      totalNeighborsServed: 0,
      lastPlayedDay: 0,
    },
    garden: createInitialGardenState(),
    tutorialStep: 0,
    settings: {
      soundEnabled: true,
      musicEnabled: true,
      soundVolume: 0.9,
      musicVolume: 0.8,
      daySpeed: 1,
      cameraSensitivity: 1,
      displayQuality: 'high',
      showMinimap: true,
      wideFov: false,
      joystickScale: 1,
      joystickSide: 'left',
      joystickOffsetY: 56,
      joystickOffsetX: 12,
      joystickSensitivity: 1,
      joystickOpacity: 0.9,
      joystickColor: 'amber',
      joystickCustomized: false,
      actionButtonsScale: 1,
      actionButtonsOffsetY: 0,
      actionButtonsOpacity: 0.95,
      shortcutsVisible: true,
      shortcutsScale: 1,
      drivePedalsScale: 1,
      hudLayout: {
        joystick: { xPct: 16, yPct: 84, scale: 1, opacity: 0.9, visible: true, freePos: true },
        interact: { xPct: 84, yPct: 90, scale: 1, opacity: 1, visible: true, freePos: true },
        jump: { xPct: 58, yPct: 90, scale: 1, opacity: 1, visible: true, freePos: true },
        gas: { xPct: 86, yPct: 66, scale: 1, opacity: 1, visible: true, freePos: true },
        brake: { xPct: 64, yPct: 66, scale: 1, opacity: 1, visible: true, freePos: true },
        shortcuts: { xPct: 64, yPct: 78, scale: 1, opacity: 0.95, visible: true, freePos: true },
        camera: { xPct: 84, yPct: 26, scale: 1, opacity: 1, visible: true, freePos: false },
      },
    },
    lastSavedAt: Date.now(),
  };
}
