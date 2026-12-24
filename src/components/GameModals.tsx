import React, { useRef, useState } from 'react';
import {
  Award,
  Check,
  Coins,
  Crown,
  ExternalLink,
  Fish,
  Footprints,
  Gamepad2,
  Glasses,
  Globe,
  Home,
  Images,
  Lock,
  LogOut,
  Monitor,
  Move,
  Music,
  Package,
  PartyPopper,
  PawPrint,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Settings,
  Shirt,
  ShoppingBag,
  Sliders,
  Sparkles,
  Sprout,
  TrendingUp,
  UserRound,
  Users,
  Volume2,
  VolumeX,
  Wallet,
  X,
} from 'lucide-react';
import {
  DRESS_CATALOG,
  getUmeshCareerInfo,
  HOUSE_LEVELS,
  SHOES_CATALOG,
  SHOP_CATALOG,
  SUNGLASSES_CATALOG,
} from '../game/catalog';
import { resolveCharacterPair } from '../game/characterPresets';
import { getFestivalSchedule } from '../game/festival';
import { GoogleAuthDiagnostic } from '../game/firebase';
import {
  DiamondPackDef,
  FALLBACK_DIAMOND_PACKS,
  createDiamondCheckoutSession,
  estimateDiamondRealValue,
  fetchPaymentConfig,
  isRunningInIframe,
} from '../game/payments';
import { sound } from '../game/sound';
import {
  ActiveModal,
  GameState,
  GroceryId,
  HouseLevel,
  JoystickColorTheme,
  PetType,
  PlayableCharacterId,
  ShoesId,
  ShopCategory,
  ShopItemDef,
  SunglassesId,
} from '../game/types';
import {
  AlbumPhoto,
  PendingPhotoDraft,
  PhotoCategory,
  PhotoFilterTone,
} from '../game/photoAlbum';
import { CharacterFacePortrait } from './CharacterFacePortrait';
import { CharacterFacePickerBody, CharacterSelectModal } from './CharacterSelectModal';
import { DiamondDetailsPanel } from './DiamondDetailsPanel';
import { PhotoAlbumModal } from './PhotoAlbumModal';
import { PWAInstallButton } from './PWAInstallButton';
import { RealDiamondIcon } from './RealDiamondIcon';
import { OutfitPhoto, ShoePhoto, ShopItemPhoto, SunglassesPhoto } from './ShopItemPhoto';

interface GameModalsProps {
  activeModal: ActiveModal;
  gameState: GameState;
  hasSave: boolean;
  onClose: () => void;
  onStartNewGame: () => void;
  onContinueGame: () => void;
  onOpenModal: (modal: ActiveModal) => void;
  onOpenShop: () => void;
  requestedShopTab?: { tab: ShopCategory; nonce: number } | null;
  onBackToTitle?: () => void;
  onBuyItem: (item: ShopItemDef) => void;
  onUpgradeHouse: (targetLevel: HouseLevel) => void;
  onEquipOutfit: (outfit: GameState['equippedOutfit']) => void;
  onEquipShoes: (shoes: ShoesId) => void;
  onEquipSunglasses: (shades: SunglassesId) => void;
  onCarePet: (pet: PetType, action: 'feed' | 'play' | 'clean') => void;
  onClaimChallenge: (challengeId: string) => void;
  onUpdateSettings: (patch: Partial<GameState['settings']>) => void;
  onWeatherChange: (mode: GameState['weatherMode']) => void;
  onOpenHudCustomizer: () => void;
  onOpenFestival?: () => void;
  capturedPhotos: AlbumPhoto[];
  canCaptureFromWorld: boolean;
  pendingPhotoDraft: PendingPhotoDraft | null;
  onStartCameraMode: () => void;
  onSaveDraftPhoto: (
    draft: PendingPhotoDraft,
    title: string,
    caption: string,
    category: PhotoCategory,
    filterTone?: PhotoFilterTone,
    locationLabel?: string
  ) => void;
  onClearPhotoDraft: () => void;
  onSetPendingPhotoDraft: (draft: PendingPhotoDraft) => void;
  onMovePhotoCategory: (id: string, category: PhotoCategory) => void;
  onDeletePhoto: (id: string) => void;
  onUpdatePhotoCaption: (id: string, caption: string) => void;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  onResetSave: () => void;
  onlineUserName?: string | null;
  onlineUserEmail?: string | null;
  onlineUserPhoto?: string | null;
  playerAlias?: string;
  onChangePlayerAlias?: (name: string) => void;
  menuTitle?: string;
  onChangeMenuTitle?: (title: string) => void;
  onSelectCharacterPair?: (playerId: PlayableCharacterId, partnerId: PlayableCharacterId) => void;
  isAuthenticated?: boolean;
  isGuest?: boolean;
  authBusy?: boolean;
  authError?: GoogleAuthDiagnostic | null;
  onSignInGoogle?: () => void;
  onSignInGoogleRedirect?: () => void;
  onClearAuthError?: () => void;
  onSwitchAccount?: () => void;
}

interface ModalShellProps {
  title: string;
  subtitle?: string;
  money: number;
  diamonds?: number;
  onAddDiamonds?: () => void;
  onClose: () => void;
  children: React.ReactNode;
}

const ModalShell: React.FC<ModalShellProps> = ({
  title,
  subtitle,
  money,
  diamonds,
  onAddDiamonds,
  onClose,
  children,
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 sm:p-5">
    <div
      onWheel={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
      className="w-full max-w-2xl max-h-[88dvh] flex flex-col rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
    >
      <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 sm:py-4 bg-slate-50 border-b border-slate-200 shrink-0 gap-2">
        <div className="min-w-0">
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 truncate">
            {title}
          </h2>
          {subtitle && (
            <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 line-clamp-1">
              {subtitle}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="px-2 sm:px-2.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 font-mono-num text-[11px] sm:text-sm font-bold flex items-center gap-1">
            <Coins className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>${money.toLocaleString()}</span>
          </div>
          {typeof diamonds === 'number' && (
            <button
              type="button"
              onClick={onAddDiamonds}
              title="Buy Diamonds"
              className="px-2 sm:px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-violet-50 to-fuchsia-50 border border-violet-200 hover:border-violet-400 text-violet-700 font-mono-num text-[11px] sm:text-sm font-bold flex items-center gap-1 transition active:scale-95"
            >
              <RealDiamondIcon className="w-4 h-4" sparkle />
              <span>{diamonds.toLocaleString()}</span>
              {onAddDiamonds && <Plus className="w-3 h-3 text-violet-500" />}
            </button>
          )}
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-200/80 hover:bg-slate-300 flex items-center justify-center text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y game-scroll p-4 sm:p-5">
        {children}
      </div>
    </div>
  </div>
);

const PREVIEW_THEME_CLASSES: Record<JoystickColorTheme, { ring: string; knob: string }> = {
  amber: { ring: 'border-amber-300/60 bg-slate-900/80', knob: 'bg-amber-400 border-white' },
  sky: { ring: 'border-sky-300/60 bg-slate-900/80', knob: 'bg-sky-400 border-white' },
  emerald: { ring: 'border-emerald-300/60 bg-slate-900/80', knob: 'bg-emerald-400 border-white' },
  rose: { ring: 'border-rose-300/60 bg-slate-900/80', knob: 'bg-rose-400 border-white' },
};

const PREVIEW_BOTTOM_CLASSES = [
  'bottom-2',
  'bottom-3',
  'bottom-4',
  'bottom-5',
  'bottom-6',
  'bottom-7',
  'bottom-8',
  'bottom-9',
  'bottom-10',
  'bottom-11',
  'bottom-12',
  'bottom-14',
  'bottom-15',
  'bottom-16',
  'bottom-17',
  'bottom-18',
  'bottom-19',
  'bottom-20',
] as const;

const PREVIEW_LEFT_CLASSES = [
  'left-2',
  'left-3',
  'left-4',
  'left-5',
  'left-6',
  'left-7',
  'left-8',
  'left-9',
  'left-10',
] as const;

const PREVIEW_RIGHT_CLASSES = [
  'right-2',
  'right-3',
  'right-4',
  'right-5',
  'right-6',
  'right-7',
  'right-8',
  'right-9',
  'right-10',
] as const;

const PREVIEW_SIZE_CLASSES: Array<{ max: number; outer: string; knob: string }> = [
  { max: 0.82, outer: 'w-11 h-11', knob: 'w-4.5 h-4.5' },
  { max: 0.94, outer: 'w-13 h-13', knob: 'w-5.5 h-5.5' },
  { max: 1.07, outer: 'w-14 h-14', knob: 'w-6 h-6' },
  { max: 1.22, outer: 'w-16 h-16', knob: 'w-7 h-7' },
  { max: 2.0, outer: 'w-18 h-18', knob: 'w-8 h-8' },
];

const PREVIEW_OPACITY_CLASSES = [
  'opacity-45',
  'opacity-55',
  'opacity-65',
  'opacity-75',
  'opacity-85',
  'opacity-90',
  'opacity-100',
] as const;

interface JoystickPreviewPadProps {
  side: 'left' | 'right';
  offsetY: number;
  offsetX: number;
  scale: number;
  opacity: number;
  color: JoystickColorTheme;
  actionScale: number;
  actionOffsetY: number;
  actionOpacity: number;
  shortcutsVisible: boolean;
  onDragPosition: (nextOffsetX: number, nextOffsetY: number) => void;
}

const PREVIEW_ACTION_SCALES: Array<{ max: number; cls: string }> = [
  { max: 0.85, cls: 'scale-75' },
  { max: 0.94, cls: 'scale-90' },
  { max: 1.07, cls: 'scale-100' },
  { max: 1.2, cls: 'scale-110' },
  { max: 2.0, cls: 'scale-125' },
];

const JoystickPreviewPad: React.FC<JoystickPreviewPadProps> = ({
  side,
  offsetY,
  offsetX,
  scale,
  opacity,
  color,
  actionScale,
  actionOffsetY,
  actionOpacity,
  shortcutsVisible,
  onDragPosition,
}) => {
  const padRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const bottomCls =
    PREVIEW_BOTTOM_CLASSES[
      Math.max(0, Math.min(PREVIEW_BOTTOM_CLASSES.length - 1, Math.round(offsetY / 8)))
    ];
  const actionBottomCls =
    PREVIEW_BOTTOM_CLASSES[
      Math.max(0, Math.min(PREVIEW_BOTTOM_CLASSES.length - 1, Math.round(actionOffsetY / 8)))
    ];
  const actionScaleCls =
    (PREVIEW_ACTION_SCALES.find((s) => actionScale <= s.max) ?? PREVIEW_ACTION_SCALES[2]).cls;
  const xIdx = Math.max(0, Math.min(PREVIEW_LEFT_CLASSES.length - 1, Math.round(offsetX / 8)));
  const edgeCls = side === 'right' ? PREVIEW_RIGHT_CLASSES[xIdx] : PREVIEW_LEFT_CLASSES[xIdx];
  const sizeCls =
    PREVIEW_SIZE_CLASSES.find((s) => scale <= s.max) ??
    PREVIEW_SIZE_CLASSES[PREVIEW_SIZE_CLASSES.length - 1];
  const opIdx =
    opacity <= 0.48
      ? 0
      : opacity <= 0.58
        ? 1
        : opacity <= 0.68
          ? 2
          : opacity <= 0.78
            ? 3
            : opacity <= 0.87
              ? 4
              : opacity <= 0.94
                ? 5
                : 6;
  const actionOpIdx =
    actionOpacity <= 0.48
      ? 0
      : actionOpacity <= 0.58
        ? 1
        : actionOpacity <= 0.68
          ? 2
          : actionOpacity <= 0.78
            ? 3
            : actionOpacity <= 0.87
              ? 4
              : actionOpacity <= 0.94
                ? 5
                : 6;
  const theme = PREVIEW_THEME_CLASSES[color] ?? PREVIEW_THEME_CLASSES.amber;

  const updateFromPointer = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const distFromBottom = rect.bottom - clientY;
    const rawRatioY = Math.max(0, Math.min(1, (distFromBottom - 26) / Math.max(40, rect.height - 58)));
    const nextY = Math.round((rawRatioY * 136) / 8) * 8;

    const distFromSide =
      side === 'right' ? rect.right - clientX : clientX - rect.left;
    const rawRatioX = Math.max(0, Math.min(1, (distFromSide - 26) / Math.max(40, rect.width * 0.42)));
    const nextX = Math.round((rawRatioX * 64) / 8) * 8;

    onDragPosition(nextX, nextY);
  };

  return (
    <div
      ref={padRef}
      onPointerDown={(e) => {
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromPointer(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        updateFromPointer(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (!draggingRef.current) return;
        draggingRef.current = false;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      }}
      onPointerCancel={() => {
        draggingRef.current = false;
      }}
      className="relative h-44 sm:h-48 w-full rounded-2xl bg-gradient-to-b from-sky-950 via-slate-900 to-emerald-950 border border-slate-700 overflow-hidden touch-none select-none cursor-grab active:cursor-grabbing"
    >
      {/* Subtle 3D world horizon & placement grid */}
      <div className="pointer-events-none absolute inset-x-0 bottom-1/3 h-px bg-white/10" />
      <div className="pointer-events-none absolute inset-x-0 bottom-2/3 h-px bg-white/10" />
      <div className="pointer-events-none absolute top-2.5 inset-x-3 flex items-center justify-between text-[11px] text-slate-300 font-medium">
        <span className="inline-flex items-center gap-1.5">
          <Move className="w-3.5 h-3.5 text-amber-300" />
          <span>Drag joystick to move position</span>
        </span>
        <span className="font-mono-num text-amber-200 font-bold">
          +{offsetY}px up · +{offsetX}px in
        </span>
      </div>

      {/* Action, Jump & Shortcut buttons live preview on opposite corner */}
      <div
        className={`pointer-events-none absolute ${actionBottomCls} ${PREVIEW_OPACITY_CLASSES[actionOpIdx]} ${actionScaleCls} flex flex-col gap-1 transition-all duration-75 ${
          side === 'right' ? 'left-3 origin-bottom-left items-start' : 'right-3 origin-bottom-right items-end'
        }`}
      >
        {shortcutsVisible && (
          <div className="flex gap-1">
            <div className="w-4 h-4 rounded bg-slate-800 border border-white/25" />
            <div className="w-4 h-4 rounded bg-slate-800 border border-white/25" />
            <div className="w-4 h-4 rounded bg-sky-700 border border-white/25" />
          </div>
        )}
        <div
          className={`flex items-center gap-1.5 ${
            side === 'right' ? 'flex-row-reverse' : 'flex-row'
          }`}
        >
          <div className="w-8 h-8 rounded-full bg-slate-800 border border-white/30 flex items-center justify-center text-[9px] font-bold text-white">
            Jump
          </div>
          <div className="w-12 h-9 rounded-xl bg-orange-500/85 border border-amber-200/70 flex items-center justify-center text-[9px] font-bold text-white">
            Action
          </div>
        </div>
      </div>

      {/* Live Preview Joystick */}
      <div
        className={`pointer-events-none absolute ${bottomCls} ${edgeCls} ${sizeCls.outer} ${PREVIEW_OPACITY_CLASSES[opIdx]} ${theme.ring} rounded-full border-2 flex items-center justify-center shadow-lg transition-all duration-75`}
      >
        <div className="absolute inset-1.5 rounded-full border border-white/15" />
        <div
          className={`${sizeCls.knob} ${theme.knob} rounded-full border-2 shadow flex items-center justify-center`}
        >
          <div className="w-2 h-2 rounded-full bg-white/80" />
        </div>
      </div>
    </div>
  );
};

export const GameModals: React.FC<GameModalsProps> = React.memo(({
  activeModal,
  gameState,
  hasSave,
  onClose,
  onStartNewGame,
  onContinueGame,
  onOpenModal,
  onOpenShop,
  requestedShopTab,
  onBackToTitle,
  onBuyItem,
  onUpgradeHouse,
  onEquipOutfit,
  onEquipShoes,
  onEquipSunglasses,
  onCarePet,
  onClaimChallenge,
  onUpdateSettings,
  onWeatherChange,
  onOpenHudCustomizer,
  onOpenFestival,
  capturedPhotos,
  canCaptureFromWorld,
  pendingPhotoDraft,
  onStartCameraMode,
  onSaveDraftPhoto,
  onClearPhotoDraft,
  onSetPendingPhotoDraft,
  onMovePhotoCategory,
  onDeletePhoto,
  onUpdatePhotoCaption,
  isFullscreen = false,
  onToggleFullscreen,
  onResetSave,
  onlineUserName = null,
  onlineUserEmail = null,
  onlineUserPhoto = null,
  playerAlias,
  onChangePlayerAlias,
  menuTitle = 'Purnima & Umesh',
  onChangeMenuTitle,
  onSelectCharacterPair,
  isAuthenticated = false,
  isGuest = false,
  authBusy = false,
  authError = null,
  onSignInGoogle,
  onSignInGoogleRedirect,
  onClearAuthError,
  onSwitchAccount,
}) => {
  const [shopTab, setShopTab] = useState<ShopCategory>('groceries');
  const [darazTab, setDarazTab] = useState<'dresses' | 'shoes' | 'sunglasses'>('dresses');
  const [fashionGender, setFashionGender] = useState<'all' | 'boy' | 'girl'>('all');
  const [settingsTab, setSettingsTab] = useState<'sound' | 'display' | 'controls' | 'characters' | 'game'>('sound');
  const [confirmReset, setConfirmReset] = useState(false);
  const [editingMenuTitle, setEditingMenuTitle] = useState(false);
  const [draftMenuTitle, setDraftMenuTitle] = useState(menuTitle);
  const [editingUserName, setEditingUserName] = useState(false);
  const [draftUserName, setDraftUserName] = useState('');
  const [diamondPacks, setDiamondPacks] = useState<DiamondPackDef[]>(FALLBACK_DIAMOND_PACKS);
  const [stripeConfigured, setStripeConfigured] = useState<boolean | null>(null);
  const [paymentLoadingPack, setPaymentLoadingPack] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [readyCheckoutUrl, setReadyCheckoutUrl] = useState<{ packName: string; url: string } | null>(null);

  React.useEffect(() => {
    setDraftMenuTitle(menuTitle);
  }, [menuTitle]);

  React.useEffect(() => {
    if (requestedShopTab) {
      setShopTab(requestedShopTab.tab);
    }
  }, [requestedShopTab]);

  React.useEffect(() => {
    if (activeModal !== 'shop') return;
    let cancelled = false;
    fetchPaymentConfig()
      .then((cfg) => {
        if (cancelled) return;
        setStripeConfigured(cfg.stripeConfigured);
        if (Array.isArray(cfg.packs) && cfg.packs.length > 0) {
          setDiamondPacks(cfg.packs);
        }
      })
      .catch(() => {
        if (!cancelled) setStripeConfigured(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeModal]);

  const diamondBalance = Math.max(0, Math.floor(gameState.diamonds ?? 0));

  const handleStartDiamondPurchase = async (pack: DiamondPackDef) => {
    sound.playTap();
    setPaymentError(null);
    setReadyCheckoutUrl(null);
    setPaymentLoadingPack(pack.id);
    try {
      const { url } = await createDiamondCheckoutSession(pack.id);
      if (isRunningInIframe()) {
        setReadyCheckoutUrl({ packName: pack.name, url });
      } else {
        window.location.assign(url);
      }
    } catch (err) {
      setPaymentError(
        err instanceof Error ? err.message : 'Unable to start payment checkout right now.'
      );
    } finally {
      setPaymentLoadingPack(null);
    }
  };

  if (!activeModal) return null;

  if (activeModal === 'album') {
    return (
      <PhotoAlbumModal
        userPhotos={capturedPhotos}
        canCaptureFromWorld={canCaptureFromWorld}
        pendingDraft={pendingPhotoDraft}
        onStartCameraMode={onStartCameraMode}
        onSaveDraftPhoto={onSaveDraftPhoto}
        onClearDraft={onClearPhotoDraft}
        onSetPendingDraft={onSetPendingPhotoDraft}
        onMovePhotoCategory={onMovePhotoCategory}
        onDeletePhoto={onDeletePhoto}
        onUpdatePhotoCaption={onUpdatePhotoCaption}
        onClose={onClose}
      />
    );
  }

  // MAIN MENU
  if (activeModal === 'main_menu') {
    const levelName = HOUSE_LEVELS[Math.max(0, Math.min(HOUSE_LEVELS.length - 1, gameState.level - 1))].name;
    const isFestivalLive = getFestivalSchedule(gameState.day).isGrandFestivalDay;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/82 p-3 sm:p-5">
        <div
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          className="w-full max-w-lg max-h-[88dvh] flex flex-col rounded-3xl bg-[#101828] border border-white/12 text-white shadow-2xl overflow-hidden"
        >
          {/* Elevated Atmospheric Header */}
          <div className="relative px-5 pt-5 pb-4 sm:px-6 sm:pt-6 sm:pb-5 border-b border-white/10 shrink-0 bg-[radial-gradient(ellipse_at_top_left,rgba(245,158,11,0.18),transparent_58%),radial-gradient(ellipse_at_top_right,rgba(16,185,129,0.12),transparent_55%)]">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-medium tracking-wide text-amber-300/90">
                  Dream Life Simulator
                </div>
                {editingMenuTitle ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const clean = draftMenuTitle.trim().slice(0, 32);
                      if (clean && onChangeMenuTitle) {
                        sound.playTap();
                        onChangeMenuTitle(clean);
                      }
                      setEditingMenuTitle(false);
                    }}
                    className="flex items-center gap-1.5 mt-1"
                  >
                    <input
                      type="text"
                      value={draftMenuTitle}
                      onChange={(e) => setDraftMenuTitle(e.target.value)}
                      maxLength={32}
                      autoFocus
                      placeholder="Enter menu name"
                      className="min-w-0 flex-1 px-2.5 py-1.5 rounded-xl bg-slate-950/80 border border-amber-400/60 text-white text-sm sm:text-base font-display font-bold focus:outline-none focus:ring-2 focus:ring-amber-400/50"
                    />
                    <button
                      type="submit"
                      aria-label="Save menu name"
                      className="w-8 h-8 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 transition active:scale-95"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDraftMenuTitle(menuTitle);
                        setEditingMenuTitle(false);
                      }}
                      aria-label="Cancel editing menu name"
                      className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 flex items-center justify-center shrink-0 transition"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </form>
                ) : (
                  <div className="flex items-center gap-2 mt-0.5 min-w-0">
                    <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-white leading-tight truncate">
                      {menuTitle}
                    </h1>
                    {onChangeMenuTitle && (
                      <button
                        type="button"
                        onClick={() => {
                          sound.playTap();
                          setDraftMenuTitle(menuTitle);
                          setEditingMenuTitle(true);
                        }}
                        aria-label="Change menu name"
                        title="Change menu name"
                        className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-amber-200 shrink-0 transition active:scale-95"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1.5 text-xs text-slate-300 tabular-nums">
                  <span>Day {gameState.day}</span>
                  <span className="text-white/25" aria-hidden="true">·</span>
                  <span className="truncate">Lv.{gameState.level} {levelName}</span>
                  <span className="text-white/25" aria-hidden="true">·</span>
                  <span className="font-mono font-semibold text-emerald-300">
                    ${gameState.money.toLocaleString()}
                  </span>
                  <span className="text-white/25" aria-hidden="true">·</span>
                  <span className="font-mono font-semibold text-sky-200 inline-flex items-center gap-1">
                    <RealDiamondIcon className="w-3.5 h-3.5" sparkle />
                    {diamondBalance.toLocaleString()}
                  </span>
                </div>
              </div>
              {gameState.started && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    onClose();
                  }}
                  aria-label="Resume Game"
                  className="w-9 h-9 rounded-xl bg-white/8 hover:bg-white/15 border border-white/10 flex items-center justify-center text-slate-200 shrink-0 transition active:scale-95"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Logged-in User Identity Bar */}
            {(isAuthenticated || isGuest || onlineUserName || playerAlias) && (() => {
              const effectiveDisplayName =
                (playerAlias && playerAlias.trim()) ||
                (isAuthenticated
                  ? onlineUserName || onlineUserEmail?.split('@')[0] || 'Google User'
                  : 'Guest Player');
              return (
                <div className="mt-3.5 rounded-2xl bg-slate-950/60 border border-white/12 px-3 py-2 flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    {isAuthenticated && onlineUserPhoto ? (
                      <img
                        src={onlineUserPhoto}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 rounded-full object-cover border border-emerald-400/60 shrink-0"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
                        <UserRound className="w-4 h-4" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      {editingUserName ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            const clean = draftUserName.trim().slice(0, 28);
                            if (clean && onChangePlayerAlias) {
                              sound.playTap();
                              onChangePlayerAlias(clean);
                            }
                            setEditingUserName(false);
                          }}
                          className="flex items-center gap-1"
                        >
                          <input
                            type="text"
                            value={draftUserName}
                            onChange={(e) => setDraftUserName(e.target.value)}
                            maxLength={28}
                            autoFocus
                            placeholder="Your name"
                            className="min-w-0 flex-1 px-2 py-1 rounded-lg bg-slate-900 border border-amber-400/60 text-amber-100 text-xs font-display font-bold focus:outline-none focus:ring-2 focus:ring-amber-400/50"
                          />
                          <button
                            type="submit"
                            aria-label="Save your name"
                            className="w-7 h-7 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 transition"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingUserName(false)}
                            aria-label="Cancel editing name"
                            className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 flex items-center justify-center shrink-0 transition"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </form>
                      ) : (
                        <div className="flex items-center gap-1.5 min-w-0">
                          <div className="text-xs sm:text-sm font-display font-bold text-amber-100 truncate">
                            {effectiveDisplayName}
                          </div>
                          {onChangePlayerAlias && (
                            <button
                              type="button"
                              onClick={() => {
                                sound.playTap();
                                setDraftUserName(effectiveDisplayName);
                                setEditingUserName(true);
                              }}
                              aria-label="Edit your display name"
                              title="Edit your display name"
                              className="w-6 h-6 rounded-md bg-white/10 hover:bg-white/20 flex items-center justify-center text-amber-200 shrink-0 transition active:scale-95"
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      )}
                      <div className="text-[10px] text-slate-300 truncate">
                        {isAuthenticated
                          ? onlineUserEmail || 'Signed in with Google'
                          : 'Playing in Guest Mode'}
                      </div>
                    </div>
                  </div>
                  {!editingUserName && isAuthenticated && onSwitchAccount ? (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playTap();
                      onSwitchAccount();
                    }}
                    className="inline-flex items-center gap-1 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 px-2.5 py-1.5 text-[11px] font-semibold text-rose-200 shrink-0 transition"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                ) : !editingUserName && !isAuthenticated && onSignInGoogle ? (
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => {
                      sound.playTap();
                      onSignInGoogle();
                    }}
                    className="inline-flex items-center gap-1 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-70 px-2.5 py-1.5 text-[11px] font-bold text-slate-900 shrink-0 transition"
                  >
                    <span>{authBusy ? 'Signing in...' : 'Google Login'}</span>
                  </button>
                ) : null}
              </div>
              );
            })()}

            {!isAuthenticated && authError && (
              <div className="mt-2.5 rounded-xl bg-rose-500/15 border border-rose-400/35 px-3 py-2 text-[11px] text-rose-100 space-y-1.5">
                <div className="font-bold text-rose-200">
                  Google Login Issue ({authError.code})
                </div>
                <div className="leading-snug">{authError.message}</div>
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  {authError.shouldOpenNewTab && (
                    <a
                      href={typeof window !== 'undefined' ? window.location.href : '/'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-white hover:bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-900"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Open Full Browser Tab</span>
                    </a>
                  )}
                  {authError.canTryRedirect && onSignInGoogleRedirect && (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playTap();
                        onSignInGoogleRedirect();
                      }}
                      className="rounded-lg bg-amber-400 hover:bg-amber-300 px-2.5 py-1 text-[11px] font-bold text-slate-950"
                    >
                      Try Redirect Sign-In
                    </button>
                  )}
                  {onClearAuthError && (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playTap();
                        onClearAuthError();
                      }}
                      className="rounded-lg bg-white/10 hover:bg-white/20 px-2 py-1 text-[11px] font-medium text-slate-200"
                    >
                      Dismiss
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Primary CTA */}
            <div className="mt-3.5">
              {hasSave && gameState.started ? (
                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    onContinueGame();
                  }}
                  className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 hover:brightness-105 text-slate-950 font-display font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-[0.985] transition whitespace-nowrap min-h-[48px]"
                >
                  <Play className="w-4 h-4 fill-slate-950" />
                  <span>Continue Game</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    onStartNewGame();
                  }}
                  className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 hover:brightness-105 text-slate-950 font-display font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-[0.985] transition whitespace-nowrap min-h-[48px]"
                >
                  <Play className="w-4 h-4 fill-slate-950" />
                  <span>Play Dream Life</span>
                </button>
              )}
            </div>
          </div>

          {/* Scrollable Grouped Navigation */}
          <div className="min-h-0 flex-1 px-5 py-4 sm:px-6 space-y-5 overflow-y-auto overscroll-contain touch-pan-y game-scroll">
            {/* Home & Life */}
            <section className="space-y-2">
              <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase px-0.5">
                Home &amp; Life
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    onOpenShop();
                  }}
                  className="group p-3 rounded-2xl bg-white/[0.045] hover:bg-white/[0.09] border border-white/[0.07] text-left flex items-center gap-2.5 transition active:scale-[0.98] min-h-[52px]"
                >
                  <span className="w-8 h-8 rounded-xl bg-orange-500/15 text-orange-300 flex items-center justify-center shrink-0">
                    <ShoppingBag className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-semibold text-slate-100 leading-tight truncate">
                    Shop
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    onOpenModal('upgrades');
                  }}
                  className="group p-3 rounded-2xl bg-white/[0.045] hover:bg-white/[0.09] border border-white/[0.07] text-left flex items-center gap-2.5 transition active:scale-[0.98] min-h-[52px]"
                >
                  <span className="w-8 h-8 rounded-xl bg-rose-500/15 text-rose-300 flex items-center justify-center shrink-0">
                    <Home className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-semibold text-slate-100 leading-tight truncate">
                    Upgrades
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    onOpenModal('finances');
                  }}
                  className="group p-3 rounded-2xl bg-white/[0.045] hover:bg-white/[0.09] border border-white/[0.07] text-left flex items-center gap-2.5 transition active:scale-[0.98] min-h-[52px]"
                >
                  <span className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-300 flex items-center justify-center shrink-0">
                    <Wallet className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-semibold text-slate-100 leading-tight truncate">
                    Finances
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    onOpenModal('garden');
                  }}
                  className="group p-3 rounded-2xl bg-white/[0.045] hover:bg-white/[0.09] border border-white/[0.07] text-left flex items-center gap-2.5 transition active:scale-[0.98] min-h-[52px]"
                >
                  <span className="w-8 h-8 rounded-xl bg-lime-500/15 text-lime-300 flex items-center justify-center shrink-0">
                    <Sprout className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-semibold text-slate-100 leading-tight truncate">
                    Garden
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    onOpenModal('pets');
                  }}
                  className="group p-3 rounded-2xl bg-white/[0.045] hover:bg-white/[0.09] border border-white/[0.07] text-left flex items-center gap-2.5 transition active:scale-[0.98] min-h-[52px]"
                >
                  <span className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-300 flex items-center justify-center shrink-0">
                    <PawPrint className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-semibold text-slate-100 leading-tight truncate">
                    Pets
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    onOpenModal('missions');
                  }}
                  className="group p-3 rounded-2xl bg-white/[0.045] hover:bg-white/[0.09] border border-white/[0.07] text-left flex items-center gap-2.5 transition active:scale-[0.98] min-h-[52px]"
                >
                  <span className="w-8 h-8 rounded-xl bg-violet-500/15 text-violet-300 flex items-center justify-center shrink-0">
                    <Award className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-semibold text-slate-100 leading-tight truncate">
                    Missions
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    onOpenModal('characters');
                  }}
                  className="col-span-2 sm:col-span-3 p-3 rounded-2xl bg-gradient-to-r from-indigo-500/18 via-violet-500/14 to-pink-500/16 hover:from-indigo-500/28 hover:to-pink-500/26 border border-indigo-300/25 text-left flex items-center justify-between gap-3 transition active:scale-[0.985] min-h-[58px]"
                >
                  {(() => {
                    const pair = resolveCharacterPair(
                      gameState.playerCharacterId,
                      gameState.partnerCharacterId
                    );
                    return (
                      <>
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="flex items-center -space-x-2 shrink-0">
                            <CharacterFacePortrait
                              preset={pair.player}
                              size="xs"
                              className="ring-2 ring-amber-400/80 z-10"
                            />
                            <CharacterFacePortrait
                              preset={pair.partner}
                              size="xs"
                              className="ring-2 ring-sky-400/80"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white leading-tight truncate">
                              Characters &amp; Faces · Boy / Girl
                            </div>
                            <div className="text-[11px] text-indigo-200/85 truncate mt-0.5">
                              Play: {pair.player.name} ({pair.player.gender === 'boy' ? 'Boy' : 'Girl'}) · Office: {pair.partner.name} ({pair.partner.gender === 'boy' ? 'Boy' : 'Girl'})
                            </div>
                          </div>
                        </div>
                        <span className="text-[11px] font-semibold text-indigo-200 shrink-0 px-2.5 py-1 rounded-xl bg-white/10">
                          Swap
                        </span>
                      </>
                    );
                  })()}
                </button>
              </div>
            </section>

            {/* World & Social */}
            <section className="space-y-2">
              <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase px-0.5">
                World &amp; Social
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    onOpenModal('online');
                  }}
                  className="p-3.5 rounded-2xl bg-emerald-500/12 hover:bg-emerald-500/18 border border-emerald-400/25 text-left flex items-center gap-3 transition active:scale-[0.985] min-h-[58px]"
                >
                  <span className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                    <Globe className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-emerald-100 leading-tight truncate">
                      Online Valley
                    </div>
                    <div className="text-[11px] text-emerald-300/80 truncate mt-0.5">
                      Rooms, rankings &amp; cloud
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    onOpenModal('album');
                  }}
                  className="p-3.5 rounded-2xl bg-white/[0.045] hover:bg-white/[0.09] border border-white/[0.07] text-left flex items-center gap-3 transition active:scale-[0.985] min-h-[58px]"
                >
                  <span className="w-9 h-9 rounded-xl bg-sky-500/15 text-sky-300 flex items-center justify-center shrink-0">
                    <Images className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-100 leading-tight truncate">
                      Photo Album
                    </div>
                    <div className="text-[11px] text-slate-400 truncate mt-0.5">
                      Saved memories
                    </div>
                  </div>
                </button>

                {onOpenFestival && (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playTap();
                      onOpenFestival();
                    }}
                    className={`sm:col-span-2 p-3.5 rounded-2xl border text-left flex items-center gap-3 transition active:scale-[0.985] min-h-[56px] ${
                      isFestivalLive
                        ? 'bg-amber-500/16 hover:bg-amber-500/22 border-amber-400/35'
                        : 'bg-white/[0.045] hover:bg-white/[0.09] border-white/[0.07]'
                    }`}
                  >
                    <span className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0">
                      <PartyPopper className="w-4 h-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-slate-100 leading-tight truncate">
                        {isFestivalLive ? 'Neighborhood Festival — Live Now' : 'Neighborhood Festival'}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate mt-0.5">
                        {isFestivalLive
                          ? 'Double rewards active across the valley'
                          : 'View upcoming celebration schedule'}
                      </div>
                    </div>
                  </button>
                )}
              </div>
            </section>

            {/* Controls & Settings */}
            <section className="space-y-2 pt-1 border-t border-white/8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    onOpenHudCustomizer();
                  }}
                  className="w-full py-3 px-4 rounded-2xl bg-amber-500/12 hover:bg-amber-500/20 border border-amber-400/30 text-amber-200 font-semibold text-xs sm:text-sm leading-snug text-center flex items-center justify-center gap-2 transition active:scale-[0.985] min-h-[46px]"
                >
                  <Move className="w-4 h-4 shrink-0" />
                  <span>Customize Buttons</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    onOpenModal('settings');
                  }}
                  className="w-full py-3 px-4 rounded-2xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 text-slate-100 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition active:scale-[0.985] min-h-[46px]"
                >
                  <Settings className="w-4 h-4 text-slate-300 shrink-0" />
                  <span>Settings</span>
                </button>
              </div>
            </section>

            {/* Install + Quiet Footer Links */}
            <div className="pt-2 border-t border-white/8 space-y-2">
              <PWAInstallButton />

              <div className="flex items-center justify-between gap-3 pt-1 text-xs">
                {onBackToTitle ? (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playTap();
                      onBackToTitle();
                    }}
                    className="py-1.5 text-slate-400 hover:text-white font-medium transition"
                  >
                    Title Screen
                  </button>
                ) : (
                  <span />
                )}
                {gameState.started && (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playTap();
                      onClose();
                    }}
                    className="py-1.5 text-amber-300 hover:text-amber-200 font-semibold transition"
                  >
                    Resume 3D World
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // CHARACTER SWITCHER (3 GIRLS + 3 BOYS, AUTO OPPOSITE-GENDER OFFICE PARTNER)
  if (activeModal === 'characters' && onSelectCharacterPair) {
    return (
      <CharacterSelectModal
        playerCharacterId={gameState.playerCharacterId}
        partnerCharacterId={gameState.partnerCharacterId}
        onSelectPair={onSelectCharacterPair}
        onClose={onClose}
      />
    );
  }

  // BEDROOM DARAZ / WARDROBE (DRESSES, SHOES & SUNGLASSES)
  if (activeModal === 'wardrobe') {
    const equippedShoes = gameState.equippedShoes ?? 'barefoot';
    const equippedShades = gameState.equippedSunglasses ?? 'none';

    return (
      <ModalShell
        title="Bedroom Daraz & Fashion"
        subtitle="Wear Boys & Girls Clothes, Shoes & Sunglasses in real-time 3D!"
        money={gameState.money}
        diamonds={diamondBalance}
        onAddDiamonds={() => {
          sound.playTap();
          setShopTab('diamonds');
          onOpenShop();
        }}
        onClose={onClose}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
            {(
              [
                { id: 'dresses', label: 'Outfits', icon: Shirt },
                { id: 'shoes', label: 'Shoes', icon: Footprints },
                { id: 'sunglasses', label: 'Shades', icon: Glasses },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isAct = darazTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    sound.playTap();
                    setDarazTab(tab.id);
                  }}
                  className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition whitespace-nowrap ${
                    isAct ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'boy', label: 'Boys' },
                { id: 'girl', label: 'Girls' },
              ] as const
            ).map((g) => (
              <button
                key={g.id}
                onClick={() => {
                  sound.playTap();
                  setFashionGender(g.id);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                  fashionGender === g.id
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>

          {darazTab === 'dresses' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DRESS_CATALOG.filter(
                (dress) =>
                  fashionGender === 'all' ||
                  !dress.gender ||
                  dress.gender === 'unisex' ||
                  dress.gender === fashionGender
              ).map((dress) => {
                const unlocked =
                  !dress.shopItemId || gameState.ownedItems.includes(dress.shopItemId);
                const active = gameState.equippedOutfit === dress.id;

                return (
                  <div
                    key={dress.id}
                    className={`p-3.5 rounded-2xl border flex flex-col justify-between gap-3 transition ${
                      active
                        ? 'bg-orange-50/80 border-orange-400 shadow-sm'
                        : unlocked
                          ? 'bg-slate-50 border-slate-200'
                          : 'bg-slate-100/70 border-slate-200 opacity-80'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <OutfitPhoto outfitId={dress.id} className="w-16 h-16 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                            style={{ backgroundColor: dress.swatchHex }}
                          />
                          <h4 className="font-display font-bold text-slate-900 text-sm truncate">
                            {dress.name}
                          </h4>
                          {dress.isPremium && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded shrink-0">
                              <Crown className="w-2.5 h-2.5" />
                              VIP
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-semibold mt-0.5 text-orange-600">
                          {active
                            ? 'Currently Wearing'
                            : unlocked
                              ? 'Available in Daraz'
                              : dress.isPremium
                                ? 'Royal Boutique — Diamonds'
                                : 'Locked — Available in Shop'}
                        </div>
                        <p className="text-xs text-slate-600 mt-1 leading-snug">
                          {dress.description}
                        </p>
                      </div>
                    </div>

                    <button
                      disabled={!unlocked}
                      onClick={() => onEquipOutfit(dress.id)}
                      className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition min-h-[40px] whitespace-nowrap ${
                        active
                          ? 'bg-emerald-600 text-white'
                          : unlocked
                            ? 'bg-orange-500 hover:bg-orange-600 text-white active:scale-95'
                            : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {active ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Wearing Now</span>
                        </>
                      ) : unlocked ? (
                        <>
                          <Shirt className="w-4 h-4" />
                          <span>Wear Outfit</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>Buy in Shop First</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {darazTab === 'shoes' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SHOES_CATALOG.filter(
                (shoe) =>
                  fashionGender === 'all' ||
                  !shoe.gender ||
                  shoe.gender === 'unisex' ||
                  shoe.gender === fashionGender
              ).map((shoe) => {
                const unlocked =
                  !shoe.shopItemId || gameState.ownedItems.includes(shoe.shopItemId);
                const active = equippedShoes === shoe.id;

                return (
                  <div
                    key={shoe.id}
                    className={`p-3.5 rounded-2xl border flex flex-col justify-between gap-3 transition ${
                      active
                        ? 'bg-orange-50/80 border-orange-400 shadow-sm'
                        : unlocked
                          ? 'bg-slate-50 border-slate-200'
                          : 'bg-slate-100/70 border-slate-200 opacity-80'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <ShoePhoto shoesId={shoe.id} className="w-16 h-16 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-display font-bold text-slate-900 text-sm truncate">
                            {shoe.name}
                          </h4>
                          {shoe.isPremium && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded shrink-0">
                              <Crown className="w-2.5 h-2.5" />
                              VIP
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-semibold mt-0.5 text-orange-600">
                          {active
                            ? 'Wearing On Feet'
                            : unlocked
                              ? 'Available in Daraz'
                              : shoe.isPremium
                                ? 'Royal Boutique — Diamonds'
                                : 'Locked — Buy in Shop'}
                        </div>
                        <p className="text-xs text-slate-600 mt-1 leading-snug">
                          {shoe.description}
                        </p>
                      </div>
                    </div>

                    <button
                      disabled={!unlocked}
                      onClick={() => onEquipShoes(shoe.id)}
                      className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition min-h-[40px] whitespace-nowrap ${
                        active
                          ? 'bg-emerald-600 text-white'
                          : unlocked
                            ? 'bg-orange-500 hover:bg-orange-600 text-white active:scale-95'
                            : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {active ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Wearing Now</span>
                        </>
                      ) : unlocked ? (
                        <>
                          <Footprints className="w-4 h-4" />
                          <span>Put On Shoes</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>Buy in Shop First</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {darazTab === 'sunglasses' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SUNGLASSES_CATALOG.filter(
                (shade) =>
                  fashionGender === 'all' ||
                  !shade.gender ||
                  shade.gender === 'unisex' ||
                  shade.gender === fashionGender
              ).map((shade) => {
                const unlocked =
                  !shade.shopItemId || gameState.ownedItems.includes(shade.shopItemId);
                const active = equippedShades === shade.id;

                return (
                  <div
                    key={shade.id}
                    className={`p-3.5 rounded-2xl border flex flex-col justify-between gap-3 transition ${
                      active
                        ? 'bg-orange-50/80 border-orange-400 shadow-sm'
                        : unlocked
                          ? 'bg-slate-50 border-slate-200'
                          : 'bg-slate-100/70 border-slate-200 opacity-80'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <SunglassesPhoto shadesId={shade.id} className="w-16 h-16 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-display font-bold text-slate-900 text-sm truncate">
                            {shade.name}
                          </h4>
                          {shade.isPremium && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded shrink-0">
                              <Crown className="w-2.5 h-2.5" />
                              VIP
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-semibold mt-0.5 text-orange-600">
                          {active
                            ? shade.id === 'none'
                              ? 'Currently No Shades'
                              : 'Wearing Now'
                            : unlocked
                              ? 'Available in Daraz'
                              : shade.isPremium
                                ? 'Royal Boutique — Diamonds'
                                : 'Locked — Buy in Shop'}
                        </div>
                        <p className="text-xs text-slate-600 mt-1 leading-snug">
                          {shade.description}
                        </p>
                      </div>
                    </div>

                    <button
                      disabled={!unlocked}
                      onClick={() => onEquipSunglasses(shade.id)}
                      className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition min-h-[40px] whitespace-nowrap ${
                        active
                          ? 'bg-emerald-600 text-white'
                          : unlocked
                            ? 'bg-orange-500 hover:bg-orange-600 text-white active:scale-95'
                            : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {active ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>{shade.id === 'none' ? 'Selected' : 'Wearing Now'}</span>
                        </>
                      ) : unlocked ? (
                        <>
                          <Glasses className="w-4 h-4" />
                          <span>{shade.id === 'none' ? 'Take Off' : 'Wear Sunglasses'}</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>Buy in Shop First</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          <button
            onClick={() => {
              sound.playTap();
              setShopTab(darazTab);
              onOpenShop();
            }}
            className="w-full py-3 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-display font-bold text-xs flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <ShoppingBag className="w-4 h-4 text-orange-400" />
            <span>
              Walk to Dream Mart Shop for More{' '}
              {darazTab === 'shoes' ? 'Shoes' : darazTab === 'sunglasses' ? 'Sunglasses' : 'Outfits'}
            </span>
          </button>
        </div>
      </ModalShell>
    );
  }

  // SHOPPING MALL & GROCERY STORE
  if (activeModal === 'shop') {
    const categories: { id: ShopCategory; label: string }[] = [
      { id: 'groceries', label: 'Groceries' },
      { id: 'dresses', label: 'Clothes' },
      { id: 'shoes', label: 'Shoes' },
      { id: 'sunglasses', label: 'Shades' },
      { id: 'appliances', label: 'Appliances' },
      { id: 'furniture', label: 'Furniture' },
      { id: 'pets', label: 'Pets' },
      { id: 'other', label: 'Lifestyle' },
      { id: 'diamonds', label: 'Diamonds' },
    ];
    const isFashionShopTab =
      shopTab === 'dresses' || shopTab === 'shoes' || shopTab === 'sunglasses';
    const filtered = SHOP_CATALOG.filter((item) => {
      if (item.category !== shopTab) return false;
      if (!isFashionShopTab || fashionGender === 'all') return true;
      return !item.gender || item.gender === 'unisex' || item.gender === fashionGender;
    }).sort((a, b) => Number(Boolean(a.diamondPrice)) - Number(Boolean(b.diamondPrice)));

    return (
      <ModalShell
        title="Dream Mart Shop & Boutique"
        subtitle="Everyday items use game cash ($) · Boys & Girls Clothes, Shoes, Shades & VIP Luxury Items!"
        money={gameState.money}
        diamonds={diamondBalance}
        onAddDiamonds={() => {
          sound.playTap();
          setShopTab('diamonds');
        }}
        onClose={onClose}
      >
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl mb-3 overflow-x-auto touch-pan-x shrink-0">
          {categories.map((cat) => {
            const isDiamondTab = cat.id === 'diamonds';
            const active = shopTab === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  sound.playTap();
                  setShopTab(cat.id);
                }}
                className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition inline-flex items-center gap-1 ${
                  active
                    ? isDiamondTab
                      ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-sm'
                      : 'bg-white text-slate-900 shadow-sm'
                    : isDiamondTab
                      ? 'text-violet-700 hover:bg-violet-50'
                      : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isDiamondTab && <RealDiamondIcon className="w-3.5 h-3.5" sparkle={active} />}
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {isFashionShopTab && (
          <div className="flex items-center gap-1.5 mb-3 shrink-0">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'boy', label: 'Boys' },
                { id: 'girl', label: 'Girls' },
              ] as const
            ).map((g) => (
              <button
                key={g.id}
                onClick={() => {
                  sound.playTap();
                  setFashionGender(g.id);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                  fashionGender === g.id
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        )}

        {shopTab === 'diamonds' ? (
          <DiamondDetailsPanel
            diamondBalance={diamondBalance}
            ownedItems={gameState.ownedItems}
            playerLevel={gameState.level}
            diamondPacks={diamondPacks}
            stripeConfigured={stripeConfigured}
            paymentLoadingPack={paymentLoadingPack}
            paymentError={paymentError}
            readyCheckoutUrl={readyCheckoutUrl}
            onStartPurchase={(pack) => void handleStartDiamondPurchase(pack)}
            onBuyItem={onBuyItem}
            onJumpCategory={(cat) => setShopTab(cat)}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filtered.map((item) => {
              const isOwned = !item.consumable && gameState.ownedItems.includes(item.id);
              const levelLocked = item.minLevel ? gameState.level < item.minLevel : false;
              const diamondCost = item.diamondPrice ?? 0;
              const isDiamondItem = diamondCost > 0;
              const cantAfford = isDiamondItem
                ? diamondBalance < diamondCost
                : gameState.money < item.price;
              const stockCount = item.consumable
                ? gameState.groceries[item.id as GroceryId] ?? 0
                : 0;
              const isWearable =
                item.category === 'dresses' ||
                item.category === 'shoes' ||
                item.category === 'sunglasses';

              return (
                <div
                  key={item.id}
                  className={`p-3.5 rounded-2xl border flex flex-col justify-between gap-3 ${
                    isDiamondItem
                      ? 'border-amber-300 bg-gradient-to-br from-amber-50/70 via-white to-fuchsia-50/50 shadow-sm'
                      : 'border-slate-200 bg-slate-50/80'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <ShopItemPhoto itemId={item.id} className="w-16 h-16 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="font-display font-bold text-slate-900 text-sm leading-tight">
                            {item.name}
                          </h4>
                          {isDiamondItem && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded mt-1">
                              <Crown className="w-2.5 h-2.5" />
                              Premium Royal Design
                            </span>
                          )}
                        </div>
                        {isDiamondItem ? (
                          <div className="shrink-0 flex flex-col items-end">
                            <span className="font-mono-num font-bold text-sm text-violet-700 inline-flex items-center gap-1">
                              <RealDiamondIcon className="w-4 h-4" sparkle />
                              {diamondCost}
                            </span>
                            <span className="text-[9px] font-mono-num text-slate-500 leading-tight">
                              ≈ {estimateDiamondRealValue(diamondCost, diamondPacks).rangeUsdText}
                            </span>
                          </div>
                        ) : (
                          <span className="font-mono-num font-bold text-sm text-emerald-700 shrink-0">
                            ${item.price}
                          </span>
                        )}
                      </div>
                      <div
                        className={`text-[11px] font-medium mt-0.5 ${
                          isDiamondItem ? 'text-violet-700' : 'text-orange-600'
                        }`}
                      >
                        {item.roomLabel}
                        {item.consumable ? ` · Stock: ${stockCount}` : ''}
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-snug">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  {isDiamondItem && !isOwned && !levelLocked && cantAfford ? (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playTap();
                        setShopTab('diamonds');
                      }}
                      className="w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition min-h-[42px] whitespace-nowrap bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white active:scale-95"
                    >
                      <RealDiamondIcon className="w-4 h-4" />
                      <span>Get Diamonds (Need {diamondCost - diamondBalance} more)</span>
                    </button>
                  ) : (
                    <button
                      disabled={isOwned || levelLocked || cantAfford}
                      onClick={() => onBuyItem(item)}
                      className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition min-h-[42px] whitespace-nowrap ${
                        isOwned
                          ? 'bg-emerald-100 text-emerald-700 cursor-default'
                          : levelLocked
                            ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                            : cantAfford
                              ? 'bg-rose-50 text-rose-500 border border-rose-200 cursor-not-allowed'
                              : isDiamondItem
                                ? 'bg-gradient-to-r from-amber-500 to-fuchsia-600 hover:from-amber-600 hover:to-fuchsia-700 text-white active:scale-95'
                                : 'bg-orange-500 hover:bg-orange-600 text-white active:scale-95'
                      }`}
                    >
                      {isOwned ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>{isWearable ? 'In Bedroom Daraz' : 'Placed in House'}</span>
                        </>
                      ) : levelLocked ? (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>Requires House Level {item.minLevel}</span>
                        </>
                      ) : cantAfford ? (
                        <span>Need ${item.price - gameState.money} more</span>
                      ) : isDiamondItem ? (
                        <>
                          <RealDiamondIcon className="w-4 h-4" sparkle />
                          <span>Unlock for {diamondCost} Diamonds</span>
                        </>
                      ) : (
                        <span>
                          {item.consumable
                            ? 'Buy Groceries'
                            : isWearable
                              ? 'Buy & Store in Daraz'
                              : 'Buy & Place'}
                        </span>
                      )}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </ModalShell>
    );
  }

  // HOUSE UPGRADES (LEVELS 1 TO 5)
  if (activeModal === 'upgrades') {
    return (
      <ModalShell
        title="House Level Progression"
        subtitle="Grow from a modest poor cottage to a millionaire dream mansion!"
        money={gameState.money}
        onClose={onClose}
      >
        <div className="space-y-3">
          {HOUSE_LEVELS.map((lvl) => {
            const isUnlocked = gameState.level >= lvl.level;
            const isNext = gameState.level + 1 === lvl.level;
            const missingReqs = lvl.requiredItems.filter(
              (req) => !gameState.ownedItems.includes(req)
            );
            const canUpgrade =
              isNext && missingReqs.length === 0 && gameState.money >= lvl.upgradeCost;

            return (
              <div
                key={lvl.level}
                className={`p-4 rounded-2xl border transition ${
                  isUnlocked
                    ? 'bg-emerald-50/70 border-emerald-300'
                    : isNext
                      ? 'bg-amber-50/70 border-amber-300'
                      : 'bg-slate-50 border-slate-200 opacity-85'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-orange-600">
                      Level {lvl.level} · Umesh Base Salary ${lvl.dailySalaryBase}/day
                    </div>
                    <h4 className="font-display text-base font-bold text-slate-900">
                      {lvl.name}
                    </h4>
                    <p className="text-xs text-slate-600">{lvl.subtitle}</p>
                  </div>
                  {isUnlocked ? (
                    <span className="px-3 py-1 rounded-xl bg-emerald-600 text-white text-xs font-bold">
                      Unlocked
                    </span>
                  ) : (
                    <span className="font-mono-num text-sm font-bold text-slate-900">
                      Upgrade: ${lvl.upgradeCost.toLocaleString()}
                    </span>
                  )}
                </div>

                <ul className="mt-2.5 text-xs text-slate-700 space-y-1 list-disc pl-4">
                  {lvl.perks.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>

                {!isUnlocked && lvl.requiredItems.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-slate-200/80 text-xs">
                    <span className="font-semibold text-slate-700">Required Items: </span>
                    {lvl.requiredItems.map((reqId, idx) => {
                      const def = SHOP_CATALOG.find((s) => s.id === reqId);
                      const hasReq = gameState.ownedItems.includes(reqId);
                      return (
                        <span
                          key={reqId}
                          className={hasReq ? 'text-emerald-700 font-semibold' : 'text-rose-600 font-medium'}
                        >
                          {def?.name ?? reqId}
                          {hasReq ? ' (Owned)' : ' (Buy in Mall)'}
                          {idx < lvl.requiredItems.length - 1 ? ' · ' : ''}
                        </span>
                      );
                    })}
                  </div>
                )}

                {isNext && (
                  <button
                    disabled={!canUpgrade}
                    onClick={() => onUpgradeHouse(lvl.level)}
                    className={`mt-3 w-full py-3 rounded-xl font-display font-bold text-sm transition min-h-[44px] ${
                      canUpgrade
                        ? 'bg-orange-500 hover:bg-orange-600 text-white shadow-md active:scale-98'
                        : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {missingReqs.length > 0
                      ? `Buy ${missingReqs.length} required item(s) first`
                      : gameState.money < lvl.upgradeCost
                        ? `Save $${(lvl.upgradeCost - gameState.money).toLocaleString()} more to Upgrade`
                        : `Transform House to Level ${lvl.level}!`}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </ModalShell>
    );
  }

  // FINANCES & INVENTORY
  if (activeModal === 'finances') {
    const f = gameState.finances;
    const career = getUmeshCareerInfo(gameState.umesh.officeLevel ?? 1);
    const rows = [
      { label: 'Total Family Wallet', value: `$${gameState.money.toLocaleString()}`, tone: 'text-emerald-700' },
      { label: 'Umesh Office Career', value: `Lv.${career.level} · ${career.title} (+$${career.dailySalaryBonus}/day)`, tone: 'text-indigo-700' },
      { label: 'Umesh Daily Salary Rate', value: `$${f.dailySalaryRate}/day`, tone: 'text-blue-700' },
      { label: 'Umesh Wallet (Brings Evening)', value: `$${gameState.umesh.pendingSalary.toLocaleString()}`, tone: 'text-amber-600' },
      { label: 'Cumulative Office Salary', value: `$${f.salaryEarned.toLocaleString()}`, tone: 'text-slate-900' },
      { label: 'TikTok Creator Earnings', value: `$${f.creatorEarnings.toLocaleString()}`, tone: 'text-fuchsia-700' },
      { label: 'Shopping & Appliances', value: `-$${f.shoppingExpenses.toLocaleString()}`, tone: 'text-rose-600' },
      { label: 'Grocery Expenses', value: `-$${f.groceryExpenses.toLocaleString()}`, tone: 'text-rose-600' },
      { label: 'Pet Expenses', value: `-$${f.petExpenses.toLocaleString()}`, tone: 'text-rose-600' },
      { label: 'House Upgrade Costs', value: `-$${f.upgradeCosts.toLocaleString()}`, tone: 'text-rose-600' },
    ];

    return (
      <ModalShell
        title="Family Finances & Pantry"
        subtitle="Track Umesh’s office salary, household expenses, groceries, and outfits."
        money={gameState.money}
        onClose={onClose}
      >
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 divide-y divide-slate-100">
            {rows.map((r) => (
              <div key={r.label} className="flex items-center justify-between px-4 py-2.5 text-sm">
                <span className="text-slate-600">{r.label}</span>
                <span className={`font-mono-num font-bold ${r.tone}`}>{r.value}</span>
              </div>
            ))}
          </div>

          <div>
            <h4 className="font-display font-bold text-sm text-slate-900 mb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-orange-500" />
              <span>Purnima’s Daraz Dresses</span>
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {DRESS_CATALOG.map((d) => {
                const locked = Boolean(d.shopItemId && !gameState.ownedItems.includes(d.shopItemId));
                const active = gameState.equippedOutfit === d.id;
                return (
                  <button
                    key={d.id}
                    disabled={locked}
                    onClick={() => onEquipOutfit(d.id)}
                    className={`py-2 px-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition min-h-[44px] ${
                      active
                        ? 'bg-orange-500 border-orange-600 text-white'
                        : locked
                          ? 'bg-slate-100 border-slate-200 text-slate-400'
                          : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: d.swatchHex }}
                    />
                    <span className="truncate">
                      {locked ? `${d.name.split(' ')[0]} (Shop)` : d.name.split(' ').slice(0, 2).join(' ')}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h4 className="font-display font-bold text-sm text-slate-900 mb-2 flex items-center gap-2">
              <Package className="w-4 h-4 text-emerald-600" />
              <span>Kitchen Grocery Stock</span>
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {Object.entries(gameState.groceries).map(([gId, count]) => (
                <div
                  key={gId}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
                >
                  <span className="capitalize text-slate-700 font-medium">
                    {gId.replace('_', ' ')}
                  </span>
                  <span className="font-mono-num font-bold text-slate-900">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </ModalShell>
    );
  }

  // PET MANAGEMENT
  if (activeModal === 'pets') {
    const petEntries: { key: PetType; title: string; role: string }[] = [
      { key: 'fish', title: 'Tropical Aquarium Fish', role: 'Living Room Aquarium' },
      { key: 'cat', title: 'Whiskers (Ginger Cat)', role: 'Indoor Companion' },
      { key: 'dog', title: 'Bruno (Golden Puppy)', role: 'Front Yard & Fetch' },
    ];

    return (
      <ModalShell
        title="Pet Management"
        subtitle="Keep your pets fed, happy, and clean for bonus family happiness!"
        money={gameState.money}
        onClose={onClose}
      >
        <div className="space-y-3">
          {petEntries.map((p) => {
            const pet = gameState.pets[p.key];
            return (
              <div
                key={p.key}
                className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                      {p.key === 'fish' ? <Fish className="w-5 h-5" /> : <PawPrint className="w-5 h-5" />}
                    </div>
                    <div>
                      <h4 className="font-display font-bold text-sm text-slate-900">{p.title}</h4>
                      <div className="text-xs text-slate-500">{p.role}</div>
                    </div>
                  </div>
                  {!pet.owned && (
                    <button
                      onClick={() => {
                        setShopTab('pets');
                        onOpenShop();
                      }}
                      className="px-3 py-2 rounded-xl bg-orange-500 text-white text-xs font-bold whitespace-nowrap"
                    >
                      Walk to Shop
                    </button>
                  )}
                </div>

                {pet.owned && (
                  <>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      {[
                        { label: 'Hunger', val: pet.hunger, color: 'bg-emerald-500' },
                        { label: 'Happiness', val: pet.happiness, color: 'bg-rose-500' },
                        { label: 'Clean', val: pet.cleanliness, color: 'bg-sky-500' },
                      ].map((bar) => (
                        <div key={bar.label}>
                          <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                            <span>{bar.label}</span>
                            <span className="font-mono-num">{bar.val}%</span>
                          </div>
                          <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${bar.color}`}
                              style={{ width: `${bar.val}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => onCarePet(p.key, 'feed')}
                        className="py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold active:scale-95"
                      >
                        Feed ($5)
                      </button>
                      <button
                        onClick={() => onCarePet(p.key, 'play')}
                        className="py-2 rounded-xl bg-rose-500 text-white text-xs font-bold active:scale-95"
                      >
                        Play (+Happy)
                      </button>
                      <button
                        onClick={() => onCarePet(p.key, 'clean')}
                        className="py-2 rounded-xl bg-sky-600 text-white text-xs font-bold active:scale-95"
                      >
                        Clean Tank/Fur
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </ModalShell>
    );
  }

  // MISSIONS & ACHIEVEMENTS
  if (activeModal === 'missions') {
    return (
      <ModalShell
        title="Weekly Challenges & Achievements"
        subtitle="Complete milestones to earn extra coins and XP!"
        money={gameState.money}
        onClose={onClose}
      >
        <div className="space-y-5">
          {onOpenFestival && (
            <div className="p-4 rounded-2xl border border-amber-300 bg-amber-50 flex items-center justify-between gap-3">
              <div>
                <div className="font-display font-bold text-sm text-amber-950 flex items-center gap-1.5">
                  <PartyPopper className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Week {getFestivalSchedule(gameState.day).weekNumber} Neighborhood Festival</span>
                </div>
                <div className="text-xs text-amber-800 mt-0.5">
                  {getFestivalSchedule(gameState.day).isGrandFestivalDay
                    ? 'Grand Festival Day is live! Join dance & food stalls for 2x rewards.'
                    : `Dance & run food stalls together · Grand Day in ${getFestivalSchedule(gameState.day).daysUntilGrandFestival}d`}
                </div>
              </div>
              <button
                onClick={() => {
                  sound.playTap();
                  onOpenFestival();
                }}
                className="px-3.5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shrink-0 min-h-[42px] active:scale-95 transition"
              >
                Play Event
              </button>
            </div>
          )}
          <div>
            <h4 className="font-display font-bold text-sm text-slate-900 mb-2 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-orange-500" />
              <span>Weekly Challenges</span>
            </h4>
            <div className="space-y-2.5">
              {gameState.weeklyChallenges.map((c) => {
                const ready = c.progress >= c.target && !c.claimed;
                return (
                  <div
                    key={c.id}
                    className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3"
                  >
                    <div className="flex-1">
                      <div className="font-bold text-sm text-slate-900">{c.title}</div>
                      <div className="text-xs text-slate-600">{c.description}</div>
                      <div className="mt-1.5 flex items-center gap-2 text-xs font-mono-num text-slate-700">
                        <span>
                          {Math.min(c.progress, c.target)} / {c.target}
                        </span>
                        <span>·</span>
                        <span className="text-emerald-700 font-bold">
                          +${c.rewardCoins} &amp; +{c.rewardXp} XP
                        </span>
                      </div>
                    </div>
                    <button
                      disabled={!ready}
                      onClick={() => onClaimChallenge(c.id)}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 min-h-[42px] ${
                        c.claimed
                          ? 'bg-emerald-100 text-emerald-700'
                          : ready
                            ? 'bg-orange-500 text-white shadow-sm active:scale-95'
                            : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {c.claimed ? 'Claimed' : ready ? 'Claim' : 'In Progress'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h4 className="font-display font-bold text-sm text-slate-900 mb-2 flex items-center gap-2">
              <Award className="w-4 h-4 text-violet-600" />
              <span>Achievement Badges</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {gameState.achievements.map((a) => (
                <div
                  key={a.id}
                  className={`p-3 rounded-2xl border ${
                    a.unlocked
                      ? 'bg-amber-50 border-amber-300'
                      : 'bg-slate-50 border-slate-200 opacity-70'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900">{a.title}</span>
                    <span className="text-[11px] font-mono-num font-bold text-emerald-700">
                      +${a.rewardCoins}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{a.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </ModalShell>
    );
  }

  // SETTINGS (SOUND · DISPLAY · CONTROLS · GAME)
  if (activeModal === 'settings') {
    const soundVol = gameState.settings.soundVolume ?? 0.9;
    const musicVol = gameState.settings.musicVolume ?? 0.8;
    const musicOn = gameState.settings.musicEnabled ?? true;
    const displayQuality = gameState.settings.displayQuality ?? 'high';
    const showMinimap = gameState.settings.showMinimap ?? true;
    const wideFov = Boolean(gameState.settings.wideFov);
    const joystickSide = gameState.settings.joystickSide ?? 'left';
    const joystickScale = gameState.settings.joystickScale ?? 1;
    const joystickOffsetY = gameState.settings.joystickOffsetY ?? 56;
    const joystickOffsetX = gameState.settings.joystickOffsetX ?? 12;
    const joystickSensitivity = gameState.settings.joystickSensitivity ?? 1;
    const joystickOpacity = gameState.settings.joystickOpacity ?? 0.9;
    const joystickColor = gameState.settings.joystickColor ?? 'amber';
    const actionButtonsScale = gameState.settings.actionButtonsScale ?? 1;
    const actionButtonsOffsetY = gameState.settings.actionButtonsOffsetY ?? 0;
    const actionButtonsOpacity = gameState.settings.actionButtonsOpacity ?? 1;
    const shortcutsVisible = gameState.settings.shortcutsVisible ?? true;
    const shortcutsScale = gameState.settings.shortcutsScale ?? 1;
    const drivePedalsScale = gameState.settings.drivePedalsScale ?? 1;

    return (
      <ModalShell
        title="Settings"
        subtitle="Customize Sound, HD Display, All On-Screen Buttons, and Game controls."
        money={gameState.money}
        onClose={onClose}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-5 gap-1 p-1 bg-slate-100 rounded-xl">
            {(
              [
                { id: 'sound', label: 'Sound', icon: Volume2 },
                { id: 'display', label: 'Display', icon: Monitor },
                { id: 'controls', label: 'Controls', icon: Gamepad2 },
                { id: 'characters', label: 'Faces', icon: Users },
                { id: 'game', label: 'Game', icon: Sliders },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = settingsTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    sound.playTap();
                    setSettingsTab(tab.id);
                  }}
                  className={`py-2 px-1.5 sm:px-2.5 rounded-lg text-[10px] sm:text-xs font-bold flex items-center justify-center gap-1 transition whitespace-nowrap ${
                    active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {settingsTab === 'characters' && onSelectCharacterPair && (
            <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4">
              <CharacterFacePickerBody
                playerCharacterId={gameState.playerCharacterId}
                partnerCharacterId={gameState.partnerCharacterId}
                onSelectPair={onSelectCharacterPair}
                compact
              />
            </div>
          )}

          {settingsTab === 'sound' && (
            <div className="space-y-3">
              {/* Sound Effects Toggle + Individual Volume Slider */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {gameState.settings.soundEnabled && soundVol > 0 ? (
                      <Volume2 className="w-5 h-5 text-orange-500 shrink-0" />
                    ) : (
                      <VolumeX className="w-5 h-5 text-slate-400 shrink-0" />
                    )}
                    <div>
                      <div className="font-bold text-sm text-slate-900">Sound Effects</div>
                      <div className="text-xs text-slate-500">
                        Chimes, footsteps, cooking, vehicles, and pet voices
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const nextSound = !gameState.settings.soundEnabled;
                      sound.enabled = nextSound;
                      if (nextSound) {
                        sound.unlockAudio(true);
                        sound.playTap();
                      }
                      onUpdateSettings({ soundEnabled: nextSound });
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold min-h-[40px] whitespace-nowrap ${
                      gameState.settings.soundEnabled
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {gameState.settings.soundEnabled ? 'On' : 'Off'}
                  </button>
                </div>

                <div className="pt-2 border-t border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="sfx-volume-slider"
                      className="text-xs font-semibold text-slate-700"
                    >
                      Sound Effects Volume
                    </label>
                    <span className="font-mono-num text-xs font-bold text-orange-600">
                      {Math.round(soundVol * 100)}%
                    </span>
                  </div>
                  <input
                    id="sfx-volume-slider"
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={soundVol}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      sound.unlockAudio(true);
                      sound.syncMusicSettings(
                        val > 0 ? true : gameState.settings.soundEnabled,
                        musicOn,
                        val,
                        musicVol
                      );
                      onUpdateSettings({
                        soundVolume: val,
                        ...(val > 0 && !gameState.settings.soundEnabled ? { soundEnabled: true } : {}),
                      });
                    }}
                    onMouseUp={() => sound.playTap()}
                    onTouchEnd={() => sound.playTap()}
                    className="w-full accent-orange-500 cursor-pointer"
                  />
                  <div className="flex gap-1.5">
                    {[0, 0.25, 0.5, 0.75, 1.0].map((v) => (
                      <button
                        key={v}
                        onClick={() => {
                          sound.unlockAudio(true);
                          const nextEnabled = v > 0 ? true : gameState.settings.soundEnabled;
                          sound.syncMusicSettings(nextEnabled, musicOn, v, musicVol);
                          if (v > 0) sound.playTap();
                          onUpdateSettings({
                            soundVolume: v,
                            ...(v > 0 && !gameState.settings.soundEnabled ? { soundEnabled: true } : {}),
                          });
                        }}
                        className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold ${
                          Math.abs(soundVol - v) < 0.03
                            ? 'bg-orange-500 text-white'
                            : 'bg-white border border-slate-200 text-slate-700'
                        }`}
                      >
                        {Math.round(v * 100)}%
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Background Music Toggle + Individual Volume Slider */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Music
                      className={`w-5 h-5 shrink-0 ${
                        musicOn && musicVol > 0 ? 'text-sky-600' : 'text-slate-400'
                      }`}
                    />
                    <div>
                      <div className="font-bold text-sm text-slate-900">Background Music</div>
                      <div className="text-xs text-slate-500">
                        &ldquo;Ginger Sweet&rdquo; &mdash; cozy lo-fi chill soundtrack
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const nextMusic = !musicOn;
                      sound.unlockAudio(true);
                      sound.playTap();
                      sound.syncMusicSettings(
                        gameState.settings.soundEnabled,
                        nextMusic,
                        soundVol,
                        musicVol
                      );
                      onUpdateSettings({ musicEnabled: nextMusic });
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold min-h-[40px] whitespace-nowrap ${
                      musicOn ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {musicOn ? 'On' : 'Off'}
                  </button>
                </div>

                <div className="pt-2 border-t border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="music-volume-slider"
                      className="text-xs font-semibold text-slate-700"
                    >
                      Background Music Volume
                    </label>
                    <span className="font-mono-num text-xs font-bold text-sky-600">
                      {Math.round(musicVol * 100)}%
                    </span>
                  </div>
                  <input
                    id="music-volume-slider"
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={musicVol}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      sound.unlockAudio(true);
                      const nextMusicEnabled = val > 0 ? true : musicOn;
                      sound.syncMusicSettings(
                        gameState.settings.soundEnabled,
                        nextMusicEnabled,
                        soundVol,
                        val
                      );
                      onUpdateSettings({
                        musicVolume: val,
                        ...(val > 0 && !musicOn ? { musicEnabled: true } : {}),
                      });
                    }}
                    className="w-full accent-sky-600 cursor-pointer"
                  />
                  <div className="flex gap-1.5">
                    {[0, 0.25, 0.5, 0.75, 1.0].map((v) => (
                      <button
                        key={v}
                        onClick={() => {
                          sound.unlockAudio(true);
                          const nextMusicEnabled = v > 0 ? true : musicOn;
                          sound.syncMusicSettings(
                            gameState.settings.soundEnabled,
                            nextMusicEnabled,
                            soundVol,
                            v
                          );
                          sound.playTap();
                          onUpdateSettings({
                            musicVolume: v,
                            ...(v > 0 && !musicOn ? { musicEnabled: true } : {}),
                          });
                        }}
                        className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold ${
                          Math.abs(musicVol - v) < 0.03
                            ? 'bg-sky-600 text-white'
                            : 'bg-white border border-slate-200 text-slate-700'
                        }`}
                      >
                        {Math.round(v * 100)}%
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {settingsTab === 'display' && (
            <div className="space-y-3">
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-sm text-slate-900">Graphics Quality</div>
                  <div className="text-xs text-slate-500">Shadows &amp; HD resolution scaling</div>
                </div>
                <div className="flex gap-1.5">
                  {(
                    [
                      { id: 'standard', label: 'Standard' },
                      { id: 'high', label: 'High' },
                    ] as const
                  ).map((q) => (
                    <button
                      key={q.id}
                      onClick={() => {
                        sound.playTap();
                        onUpdateSettings({ displayQuality: q.id });
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-bold min-h-[40px] whitespace-nowrap ${
                        displayQuality === q.id
                          ? 'bg-orange-500 text-white'
                          : 'bg-white border border-slate-200 text-slate-700'
                      }`}
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-sm text-slate-900">Camera View Width</div>
                  <div className="text-xs text-slate-500">Wide angle shows more of rooms &amp; garden</div>
                </div>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => {
                      sound.playTap();
                      onUpdateSettings({ wideFov: false });
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-bold min-h-[40px] whitespace-nowrap ${
                      !wideFov
                        ? 'bg-orange-500 text-white'
                        : 'bg-white border border-slate-200 text-slate-700'
                    }`}
                  >
                    Normal
                  </button>
                  <button
                    onClick={() => {
                      sound.playTap();
                      onUpdateSettings({ wideFov: true });
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-bold min-h-[40px] whitespace-nowrap ${
                      wideFov
                        ? 'bg-orange-500 text-white'
                        : 'bg-white border border-slate-200 text-slate-700'
                    }`}
                  >
                    Wide
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-sm text-slate-900">Show Minimap</div>
                  <div className="text-xs text-slate-500">Top-right house &amp; street radar map</div>
                </div>
                <button
                  onClick={() => {
                    sound.playTap();
                    onUpdateSettings({ showMinimap: !showMinimap });
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold min-h-[40px] whitespace-nowrap ${
                    showMinimap
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {showMinimap ? 'Visible' : 'Hidden'}
                </button>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-sm text-slate-900">Weather Mood</div>
                  <div className="text-xs text-slate-500">Dynamic day/night, rain, or full white snow</div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(['auto', 'sunny', 'rainy', 'snowy'] as const).map((w) => (
                    <button
                      key={w}
                      onClick={() => {
                        sound.playTap();
                        onWeatherChange(w);
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-bold capitalize min-h-[40px] ${
                        gameState.weatherMode === w
                          ? w === 'snowy'
                            ? 'bg-sky-200 text-slate-900 border border-sky-400'
                            : 'bg-sky-600 text-white'
                          : 'bg-white border border-slate-200 text-slate-700'
                      }`}
                    >
                      {w === 'snowy' ? 'Snow' : w}
                    </button>
                  ))}
                </div>
              </div>

              {onToggleFullscreen && (
                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm text-slate-900">Browser Fullscreen</div>
                    <div className="text-xs text-slate-500">
                      Expand view edge-to-edge (Install App hides browser bar without banner)
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      sound.playTap();
                      onToggleFullscreen();
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold min-h-[40px] whitespace-nowrap ${
                      isFullscreen
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {isFullscreen ? 'On' : 'Off'}
                  </button>
                </div>
              )}
            </div>
          )}

          {settingsTab === 'controls' && (
            <div className="space-y-3">
              {/* Direct Launch Button for Live Full-Screen 3D Game HUD Customizer */}
              <div className="p-4 rounded-2xl border-2 border-orange-300 bg-gradient-to-r from-orange-50 to-amber-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="font-display font-bold text-sm text-slate-900">
                    Customize All Buttons on Live Game Screen
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">
                    Opens the real 3D game screen so you can drag &amp; resize Joystick, Action, Jump, GAS, BREK, Shortcuts &amp; Camera anywhere!
                  </div>
                </div>
                <button
                  onClick={() => {
                    sound.playTap();
                    onOpenHudCustomizer();
                  }}
                  className="max-w-full px-4 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-display font-bold text-xs leading-snug text-center shadow-md active:scale-95 transition flex items-center justify-center gap-2 shrink-0 sm:whitespace-nowrap min-h-[44px]"
                >
                  <Move className="w-4 h-4 shrink-0" />
                  <span>Customize on Screen</span>
                </button>
              </div>

              <div className="p-3.5 sm:p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm text-slate-900">Quick Controls Preview</div>
                    <div className="text-xs text-slate-500">
                      Or use sliders below &amp; tap Reset All anytime
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      sound.playTap();
                      onUpdateSettings({
                        joystickSide: 'left',
                        joystickScale: 1,
                        joystickOffsetY: 56,
                        joystickOffsetX: 12,
                        joystickSensitivity: 1,
                        joystickOpacity: 0.9,
                        joystickColor: 'amber',
                        joystickCustomized: true,
                        actionButtonsScale: 1,
                        actionButtonsOffsetY: 0,
                        actionButtonsOpacity: 1,
                        shortcutsVisible: true,
                        shortcutsScale: 1,
                        drivePedalsScale: 1,
                        hudLayout: undefined,
                      });
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-[11px] font-bold text-slate-700 shrink-0 whitespace-nowrap"
                  >
                    Reset All
                  </button>
                </div>

                <JoystickPreviewPad
                  side={joystickSide}
                  offsetY={joystickOffsetY}
                  offsetX={joystickOffsetX}
                  scale={joystickScale}
                  opacity={joystickOpacity}
                  color={joystickColor}
                  actionScale={actionButtonsScale}
                  actionOffsetY={actionButtonsOffsetY}
                  actionOpacity={actionButtonsOpacity}
                  shortcutsVisible={shortcutsVisible}
                  onDragPosition={(nextX, nextY) =>
                    onUpdateSettings({
                      joystickOffsetX: nextX,
                      joystickOffsetY: nextY,
                      joystickCustomized: true,
                    })
                  }
                />

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200">
                  <span className="text-xs font-semibold text-slate-700">Joystick Side</span>
                  <div className="flex gap-1.5">
                    {(['left', 'right'] as const).map((side) => {
                      const activeSide = joystickSide === side;
                      return (
                        <button
                          key={side}
                          onClick={() => {
                            sound.playTap();
                            onUpdateSettings({ joystickSide: side, joystickCustomized: true });
                          }}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize min-h-[38px] whitespace-nowrap ${
                            activeSide
                              ? 'bg-orange-500 text-white'
                              : 'bg-white border border-slate-200 text-slate-700'
                          }`}
                        >
                          {side} Hand
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">Vertical Height (Mathi / Tala)</span>
                    <span className="font-mono-num font-bold text-orange-600">
                      +{joystickOffsetY}px
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(
                      [
                        { label: 'Low', val: 16 },
                        { label: 'Raised', val: 56 },
                        { label: 'High', val: 96 },
                        { label: 'Top', val: 128 },
                      ] as const
                    ).map((preset) => (
                      <button
                        key={preset.val}
                        onClick={() => {
                          sound.playTap();
                          onUpdateSettings({
                            joystickOffsetY: preset.val,
                            joystickCustomized: true,
                          });
                        }}
                        className={`py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap ${
                          Math.abs(joystickOffsetY - preset.val) <= 8
                            ? 'bg-orange-500 text-white'
                            : 'bg-white border border-slate-200 text-slate-700'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={136}
                    step={8}
                    value={joystickOffsetY}
                    onChange={(e) =>
                      onUpdateSettings({
                        joystickOffsetY: Number(e.target.value),
                        joystickCustomized: true,
                      })
                    }
                    className="w-full accent-orange-500 cursor-pointer"
                  />
                </div>

                <div className="space-y-1 pt-2 border-t border-slate-200">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">Side Edge Inset (Vitra / Bahira)</span>
                    <span className="font-mono-num font-bold text-orange-600">
                      +{joystickOffsetX}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={64}
                    step={8}
                    value={joystickOffsetX}
                    onChange={(e) =>
                      onUpdateSettings({
                        joystickOffsetX: Number(e.target.value),
                        joystickCustomized: true,
                      })
                    }
                    className="w-full accent-orange-500 cursor-pointer"
                  />
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">Joystick Size</span>
                    <span className="font-mono-num font-bold text-orange-600">
                      {Math.round(joystickScale * 100)}%
                    </span>
                  </div>
                  <div className="flex flex-wrap sm:grid sm:grid-cols-5 gap-1.5">
                    {(
                      [
                        { val: 0.78, label: 'Small' },
                        { val: 0.9, label: 'Compact' },
                        { val: 1.0, label: 'Normal' },
                        { val: 1.15, label: 'Large' },
                        { val: 1.35, label: 'XL' },
                      ] as const
                    ).map((preset) => {
                      const activeScale = Math.abs(joystickScale - preset.val) < 0.05;
                      return (
                        <button
                          key={preset.val}
                          onClick={() => {
                            sound.playTap();
                            onUpdateSettings({
                              joystickScale: preset.val,
                              joystickCustomized: true,
                            });
                          }}
                          className={`flex-1 min-w-[68px] sm:min-w-0 px-2 py-2 sm:py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition ${
                            activeScale
                              ? 'bg-orange-500 text-white'
                              : 'bg-white border border-slate-200 text-slate-700'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="range"
                    min={0.75}
                    max={1.4}
                    step={0.05}
                    value={joystickScale}
                    onChange={(e) =>
                      onUpdateSettings({
                        joystickScale: Number(e.target.value),
                        joystickCustomized: true,
                      })
                    }
                    className="w-full accent-orange-500 cursor-pointer"
                  />
                </div>

                <div className="space-y-1 pt-2 border-t border-slate-200">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">Movement Speed Sensitivity</span>
                    <span className="font-mono-num font-bold text-orange-600">
                      {joystickSensitivity.toFixed(1)}x
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.6}
                    max={1.5}
                    step={0.1}
                    value={joystickSensitivity}
                    onChange={(e) =>
                      onUpdateSettings({
                        joystickSensitivity: Number(e.target.value),
                        joystickCustomized: true,
                      })
                    }
                    className="w-full accent-orange-500 cursor-pointer"
                  />
                </div>

                <div className="space-y-1 pt-2 border-t border-slate-200">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">Joystick Transparency</span>
                    <span className="font-mono-num font-bold text-orange-600">
                      {Math.round(joystickOpacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.45}
                    max={1.0}
                    step={0.05}
                    value={joystickOpacity}
                    onChange={(e) =>
                      onUpdateSettings({
                        joystickOpacity: Number(e.target.value),
                        joystickCustomized: true,
                      })
                    }
                    className="w-full accent-orange-500 cursor-pointer"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-2 border-t border-slate-200">
                  <span className="text-xs font-bold text-slate-800">Knob Color</span>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'amber', label: 'Amber', dot: 'bg-amber-400' },
                        { id: 'sky', label: 'Sky', dot: 'bg-sky-400' },
                        { id: 'emerald', label: 'Green', dot: 'bg-emerald-400' },
                        { id: 'rose', label: 'Rose', dot: 'bg-rose-400' },
                      ] as const
                    ).map((c) => (
                      <button
                        key={c.id}
                        onClick={() => {
                          sound.playTap();
                          onUpdateSettings({ joystickColor: c.id, joystickCustomized: true });
                        }}
                        className={`flex-1 sm:flex-none justify-center px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap ${
                          joystickColor === c.id
                            ? 'bg-slate-900 text-white'
                            : 'bg-white border border-slate-200 text-slate-700'
                        }`}
                      >
                        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${c.dot}`} />
                        <span>{c.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action, Jump, Quick Shortcuts & Drive Pedals Customization */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-3">
                <div className="font-bold text-sm text-slate-900">
                  Action, Jump &amp; Driving Buttons
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">Action &amp; Jump Size</span>
                    <span className="font-mono-num font-bold text-orange-600">
                      {Math.round(actionButtonsScale * 100)}%
                    </span>
                  </div>
                  <div className="flex flex-wrap sm:grid sm:grid-cols-5 gap-1.5">
                    {(
                      [
                        { val: 0.8, label: 'Small' },
                        { val: 0.9, label: 'Compact' },
                        { val: 1.0, label: 'Normal' },
                        { val: 1.15, label: 'Large' },
                        { val: 1.3, label: 'XL' },
                      ] as const
                    ).map((preset) => (
                      <button
                        key={preset.val}
                        onClick={() => {
                          sound.playTap();
                          onUpdateSettings({ actionButtonsScale: preset.val });
                        }}
                        className={`flex-1 min-w-[68px] sm:min-w-0 px-2 py-2 sm:py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition ${
                          Math.abs(actionButtonsScale - preset.val) < 0.05
                            ? 'bg-orange-500 text-white'
                            : 'bg-white border border-slate-200 text-slate-700'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-200">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">Action Buttons Height (Mathi / Tala)</span>
                    <span className="font-mono-num font-bold text-orange-600">
                      +{actionButtonsOffsetY}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={96}
                    step={8}
                    value={actionButtonsOffsetY}
                    onChange={(e) =>
                      onUpdateSettings({ actionButtonsOffsetY: Number(e.target.value) })
                    }
                    className="w-full accent-orange-500 cursor-pointer"
                  />
                </div>

                <div className="space-y-1 pt-2 border-t border-slate-200">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">Action Buttons Transparency</span>
                    <span className="font-mono-num font-bold text-orange-600">
                      {Math.round(actionButtonsOpacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={1.0}
                    step={0.05}
                    value={actionButtonsOpacity}
                    onChange={(e) =>
                      onUpdateSettings({ actionButtonsOpacity: Number(e.target.value) })
                    }
                    className="w-full accent-orange-500 cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-200">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">Driving Pedals (GAS / BREK) Size</span>
                    <span className="font-mono-num font-bold text-orange-600">
                      {Math.round(drivePedalsScale * 100)}%
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(
                      [
                        { val: 0.85, label: 'Small' },
                        { val: 1.0, label: 'Normal' },
                        { val: 1.15, label: 'Large' },
                        { val: 1.3, label: 'XL' },
                      ] as const
                    ).map((p) => (
                      <button
                        key={p.val}
                        onClick={() => {
                          sound.playTap();
                          onUpdateSettings({ drivePedalsScale: p.val });
                        }}
                        className={`py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap ${
                          Math.abs(drivePedalsScale - p.val) < 0.06
                            ? 'bg-orange-500 text-white'
                            : 'bg-white border border-slate-200 text-slate-700'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200">
                  <div>
                    <div className="text-xs font-bold text-slate-800">Bottom Shortcut Buttons</div>
                    <div className="text-[11px] text-slate-500">Shop, House, AI Talk, Neighbors, Office</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        sound.playTap();
                        onUpdateSettings({ shortcutsVisible: !shortcutsVisible });
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap ${
                        shortcutsVisible
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {shortcutsVisible ? 'Visible' : 'Hidden'}
                    </button>
                  </div>
                </div>

                {shortcutsVisible && (
                  <div className="space-y-1 pt-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800">Shortcut Bar Size</span>
                      <span className="font-mono-num font-bold text-orange-600">
                        {Math.round(shortcutsScale * 100)}%
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { val: 0.85, label: 'Compact' },
                          { val: 1.0, label: 'Normal' },
                          { val: 1.15, label: 'Large' },
                        ] as const
                      ).map((p) => (
                        <button
                          key={p.val}
                          onClick={() => {
                            sound.playTap();
                            onUpdateSettings({ shortcutsScale: p.val });
                          }}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap min-w-0 ${
                            Math.abs(shortcutsScale - p.val) < 0.06
                              ? 'bg-orange-500 text-white'
                              : 'bg-white border border-slate-200 text-slate-700'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {settingsTab === 'game' && (
            <div className="space-y-3">
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-sm text-slate-900">Day Clock Speed</div>
                  <div className="text-xs text-slate-500">How quickly morning turns to evening</div>
                </div>
                <div className="flex gap-1.5">
                  {([1, 2, 4] as const).map((spd) => (
                    <button
                      key={spd}
                      onClick={() => {
                        sound.playTap();
                        onUpdateSettings({ daySpeed: spd });
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-bold min-h-[40px] ${
                        gameState.settings.daySpeed === spd
                          ? 'bg-orange-500 text-white'
                          : 'bg-white border border-slate-200 text-slate-700'
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
                {(() => {
                  const pair = resolveCharacterPair(
                    gameState.playerCharacterId,
                    gameState.partnerCharacterId
                  );
                  return (
                    <>
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex items-center -space-x-2 shrink-0">
                          <CharacterFacePortrait
                            preset={pair.player}
                            size="sm"
                            className="ring-2 ring-amber-400 z-10"
                          />
                          <CharacterFacePortrait
                            preset={pair.partner}
                            size="sm"
                            className="ring-2 ring-sky-400"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-sm text-slate-900">
                            Characters &amp; Faces
                          </div>
                          <div className="text-xs text-slate-600 truncate">
                            You: {pair.player.name} · Office: {pair.partner.name}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate mt-0.5">
                            {pair.player.faceTraits.slice(0, 2).join(' · ')}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          sound.playTap();
                          setSettingsTab('characters');
                        }}
                        className="px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shrink-0 min-h-[40px]"
                      >
                        Change
                      </button>
                    </>
                  );
                })()}
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm text-slate-900">Camera Drag Sensitivity</div>
                    <div className="text-xs text-slate-500">Speed of 360° touch/mouse look</div>
                  </div>
                  <span className="font-mono-num text-xs font-bold text-orange-600">
                    {gameState.settings.cameraSensitivity.toFixed(1)}x
                  </span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={2.0}
                  step={0.1}
                  value={gameState.settings.cameraSensitivity}
                  onChange={(e) =>
                    onUpdateSettings({ cameraSensitivity: Number(e.target.value) })
                  }
                  className="w-full accent-orange-500 cursor-pointer"
                />
              </div>

              <div className="p-4 rounded-2xl border border-orange-200 bg-orange-50/70 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-sm text-slate-900">All HUD Buttons &amp; Joystick</div>
                  <div className="text-xs text-slate-600">
                    Open live game display to drag &amp; resize every button
                  </div>
                </div>
                <button
                  onClick={() => {
                    sound.playTap();
                    onOpenHudCustomizer();
                  }}
                  className="shrink-0 px-3.5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold whitespace-nowrap shadow-sm min-h-[42px]"
                >
                  Customize
                </button>
              </div>

              <div className="p-4 rounded-2xl border border-orange-200 bg-orange-50 space-y-2.5">
                <div className="font-bold text-sm text-slate-900">Install on Android / Mobile</div>
                <p className="text-xs text-slate-600">
                  Install House Wife as an offline-ready standalone app on your home screen.
                </p>
                <PWAInstallButton />
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="font-bold text-sm text-slate-900">Privacy &amp; Play Store Info</div>
                <p className="text-xs text-slate-600">
                  View Privacy Policy or manage/delete your cloud account data anytime.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href="/privacy"
                    className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-sky-700"
                  >
                    Privacy Policy
                  </a>
                  <a
                    href="/delete-account"
                    className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-rose-700"
                  >
                    Delete Cloud Account
                  </a>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200">
                {!confirmReset ? (
                  <button
                    onClick={() => setConfirmReset(true)}
                    className="w-full py-3 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset Saved Progress</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setConfirmReset(false);
                        onResetSave();
                      }}
                      className="flex-1 py-3 rounded-xl bg-rose-600 text-white text-xs font-bold"
                    >
                      Confirm Reset to Day 1
                    </button>
                    <button
                      onClick={() => setConfirmReset(false)}
                      className="px-4 py-3 rounded-xl bg-slate-200 text-slate-700 text-xs font-bold"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </ModalShell>
    );
  }

  return null;
});
