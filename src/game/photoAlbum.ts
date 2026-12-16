import familyDashainImg from '../assets/images/family_dashain_family_1797247422736.jpg';
import familyMorningTeaImg from '../assets/images/family_morning_tea_1797247422828.jpg';
import familyPokharaLakeImg from '../assets/images/family_pokhara_lake_1797247421418.jpg';
import familyTiharLightsImg from '../assets/images/family_tihar_lights_1797247421810.jpg';
import purnimaKitchenImg from '../assets/images/house_wife_purnima_hero_1796584441089.jpg';
import titleGardenHomeImg from '../assets/images/title_scene_landscape.webp';
import { RoomId } from './types';

export type PhotoCategory = 'captured' | 'family';
export type AlbumFilter = 'all' | PhotoCategory | 'favorites';
export type PhotoFilterTone = 'natural' | 'golden' | 'vintage' | 'festival';

export interface AlbumPhoto {
  id: string;
  category: PhotoCategory;
  title: string;
  caption: string;
  src: string;
  locationLabel: string;
  dateLabel: string;
  takenAt: number;
  featured?: boolean;
  isCustom?: boolean;
  favorite?: boolean;
  filterTone?: PhotoFilterTone;
  fallbackTone?: string;
}

export interface PendingPhotoDraft {
  dataUrl: string;
  defaultTitle: string;
  defaultCaption: string;
  locationLabel: string;
  dateLabel: string;
  source: '3d' | 'upload';
}

export const PHOTO_TONE_PRESETS: readonly {
  id: PhotoFilterTone;
  label: string;
  filterClass: string;
  swatchClass: string;
}[] = [
  {
    id: 'natural',
    label: 'Natural',
    filterClass: '',
    swatchClass: 'bg-zinc-300',
  },
  {
    id: 'golden',
    label: 'Golden Hour',
    filterClass: 'sepia-[.24] saturate-[1.3] brightness-105 contrast-[1.04]',
    swatchClass: 'bg-amber-400',
  },
  {
    id: 'vintage',
    label: 'Vintage Film',
    filterClass: 'sepia-[.48] contrast-[1.08] brightness-95',
    swatchClass: 'bg-orange-700',
  },
  {
    id: 'festival',
    label: 'Festival Glow',
    filterClass: 'saturate-[1.45] contrast-[1.08] hue-rotate-[-6deg]',
    swatchClass: 'bg-rose-500',
  },
] as const;

export function getPhotoToneClass(tone?: PhotoFilterTone): string {
  const found = PHOTO_TONE_PRESETS.find((t) => t.id === tone);
  return found?.filterClass ?? '';
}

const PHOTO_ALBUM_STORAGE_KEY = 'purnima_umesh_photo_album_v1';
const PHOTO_FAVORITES_STORAGE_KEY = 'purnima_umesh_photo_favs_v1';
const MAX_USER_ALBUM_PHOTOS = 30;

export const FAMILY_PHOTOS: AlbumPhoto[] = [
  {
    id: 'family_pokhara_lake',
    category: 'family',
    title: 'Golden Hour on Phewa Lake',
    caption: 'Purnima and Umesh rowing past the reflection of Machhapuchhre in Pokhara.',
    src: familyPokharaLakeImg,
    locationLabel: 'Phewa Lake, Pokhara',
    dateLabel: 'Anniversary Trip',
    takenAt: 1700000600000,
    featured: true,
    favorite: true,
    fallbackTone: 'from-amber-700 to-sky-900',
  },
  {
    id: 'family_tihar_lights',
    category: 'family',
    title: 'Tihar Diyo & Marigolds',
    caption: 'Lighting clay diyo lamps together on the front porch under marigold garlands.',
    src: familyTiharLightsImg,
    locationLabel: 'Home Porch',
    dateLabel: 'Tihar Evening',
    takenAt: 1700000500000,
    fallbackTone: 'from-orange-900 to-amber-700',
  },
  {
    id: 'family_morning_tea',
    category: 'family',
    title: 'Morning Masala Chiya',
    caption: 'Quiet cups of spiced tea on the sunny veranda overlooking the green hills.',
    src: familyMorningTeaImg,
    locationLabel: 'Hillside Veranda',
    dateLabel: 'Sunday Morning',
    takenAt: 1700000400000,
    fallbackTone: 'from-emerald-800 to-amber-700',
  },
  {
    id: 'family_cottage_pets',
    category: 'family',
    title: 'Home Sweet Cottage & Pets',
    caption: 'Smiling on the front lawn with our playful tabby cat and golden puppy.',
    src: familyDashainImg,
    locationLabel: 'Front Lawn',
    dateLabel: 'Family Portrait',
    takenAt: 1700000300000,
    fallbackTone: 'from-emerald-700 to-sky-700',
  },
  {
    id: 'family_moving_in',
    category: 'family',
    title: 'Welcome to Our Dream Home',
    caption: 'Our very first afternoon together in front of the cottage garden.',
    src: titleGardenHomeImg,
    locationLabel: 'Dream Cottage',
    dateLabel: 'Moving-In Day',
    takenAt: 1700000200000,
    fallbackTone: 'from-amber-600 to-emerald-700',
  },
  {
    id: 'family_purnima_kitchen',
    category: 'family',
    title: 'Sunlight in Purnima’s Kitchen',
    caption: 'Warm morning light across the counter before preparing breakfast for Umesh.',
    src: purnimaKitchenImg,
    locationLabel: 'Home Kitchen',
    dateLabel: 'Morning Routine',
    takenAt: 1700000100000,
    fallbackTone: 'from-teal-700 to-amber-600',
  },
];

export function loadFavoritePhotoIds(): string[] {
  try {
    const raw = localStorage.getItem(PHOTO_FAVORITES_STORAGE_KEY);
    if (!raw) return ['family_pokhara_lake'];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : ['family_pokhara_lake'];
  } catch {
    return ['family_pokhara_lake'];
  }
}

export function saveFavoritePhotoIds(ids: string[]): string[] {
  try {
    localStorage.setItem(PHOTO_FAVORITES_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // ignore quota errors for favorites list
  }
  return ids;
}

export function loadCapturedMemories(): AlbumPhoto[] {
  try {
    const raw = localStorage.getItem(PHOTO_ALBUM_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is AlbumPhoto =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as AlbumPhoto).id === 'string' &&
          typeof (item as AlbumPhoto).src === 'string' &&
          ((item as AlbumPhoto).category === 'captured' ||
            (item as AlbumPhoto).category === 'family')
      )
      .map((item) => ({
        ...item,
        isCustom: true,
        favorite: Boolean(item.favorite),
        filterTone: item.filterTone ?? 'natural',
      }))
      .slice(0, MAX_USER_ALBUM_PHOTOS);
  } catch {
    return [];
  }
}

export function saveCapturedMemories(photos: AlbumPhoto[]): AlbumPhoto[] {
  let candidate = photos
    .filter((p) => p.category === 'captured' || p.category === 'family')
    .map((p) => ({ ...p, isCustom: true }))
    .slice(0, MAX_USER_ALBUM_PHOTOS);

  while (candidate.length >= 0) {
    try {
      localStorage.setItem(PHOTO_ALBUM_STORAGE_KEY, JSON.stringify(candidate));
      return candidate;
    } catch {
      if (candidate.length <= 1) {
        return candidate;
      }
      candidate = candidate.slice(0, candidate.length - 1);
    }
  }
  return candidate;
}

export async function compressImageFileToDataUrl(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read image file'));
      el.src = objectUrl;
    });
    const maxDim = 960;
    const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
    const targetW = Math.max(160, Math.round((img.width || 640) * scale));
    const targetH = Math.max(120, Math.round((img.height || 480) * scale));
    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas context unavailable');
    }
    ctx.drawImage(img, 0, 0, targetW, targetH);
    return canvas.toDataURL('image/jpeg', 0.84);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function getWorldLocationLabel(room: RoomId, x: number, z: number): string {
  switch (room) {
    case 'living':
      return 'Living Hall';
    case 'kitchen':
      return 'Home Kitchen';
    case 'bedroom':
      return 'Master Bedroom';
    case 'bathroom':
      return 'Bathroom';
    case 'outdoor':
    default: {
      if (x > 64 && z < -30) return 'Pokhara Airport';
      if (x < -42 && z > 20) return 'Phewa Lake';
      if (x > 36 && z > 18 && z < 48) return 'Phewa Lakeside';
      if (Math.abs(x) < 28 && z > 14 && z < 36) return 'Neighbor Street';
      if (x > 13 && x < 26 && z > 2 && z < 16) return 'Skyline Office';
      if (Math.abs(x) < 16 && Math.abs(z) < 16) return 'Home Garden';
      if (z < -26) return 'Northern Ridge';
      return 'Valley Road';
    }
  }
}
