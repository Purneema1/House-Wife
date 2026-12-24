import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bike,
  Briefcase,
  Camera,
  Car,
  Check,
  ChevronDown,
  ChevronUp,
  CloudRain,
  Coins,
  Compass,
  Globe,
  Heart,
  Home,
  Images,
  ListChecks,
  Lock,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  Music,
  PartyPopper,
  Pause,
  Plane,
  RotateCcw,
  Settings,
  ShieldAlert,
  ShoppingBag,
  Snowflake,
  Sparkles,
  Sprout,
  Sun,
  Sunrise,
  Users,
  Volume2,
  VolumeX,
  WifiOff,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AiChatModal, ChatTarget } from './components/AiChatModal';
import { GameModals } from './components/GameModals';
import { GardenModal } from './components/GardenModal';
import { RealDiamondIcon } from './components/RealDiamondIcon';
import {
  DrivingHudInfo,
  GameScene,
  JoystickInput,
  RoomCommand,
  RoomDoorsState,
  VehicleCommand,
  computeWeatherFromState,
  createMinimapChannel,
} from './components/GameScene';
import { MiniGamesModal } from './components/MiniGamesModal';
import { Minimap } from './components/Minimap';
import { LoadingScreen } from './components/LoadingScreen';
import { OnlineModal } from './components/OnlineModal';
import { TitleScreen } from './components/TitleScreen';
import { VirtualJoystick } from './components/VirtualJoystick';
import { HudCustomizerToolbar } from './components/HudCustomizerToolbar';
import { WeatherForecastWidget } from './components/WeatherForecastWidget';
import type { User } from 'firebase/auth';
import {
  CloudSavePayload,
  GoogleAuthDiagnostic,
  OnlineGift,
  classifyGoogleAuthError,
  deleteCloudProfileAndSave,
  fetchMyGifts,
  loadCloudProfileAndSave,
  signInWithGoogleOnline,
  signInWithGoogleRedirectOnline,
  signOutOnline,
  subscribeAuthState,
  syncCloudProfileAndSave,
} from './game/firebase';
import {
  OnlineChatMessage,
  OnlineEmoteId,
  OnlinePlayerPresence,
  multiplayerClient,
  normalizeRoomCode,
} from './game/multiplayer';
import { NEIGHBOR_SPECS } from './game/three/neighbors';
import { resolveCharacterPair } from './game/characterPresets';
import { DAILY_TASKS, HOUSE_LEVELS, createInitialGameState, getUmeshCareerInfo } from './game/catalog';
import {
  DEFAULT_HUD_LAYOUT,
  buildHudLayoutFromSettings,
  cloneHudLayout,
  getHudOpacityClass,
  getHudPosClasses,
  getHudScaleClass,
  snapPct,
} from './game/hudLayout';
import { sound } from './game/sound';
import { verifyDiamondCheckoutSession } from './game/payments';
import { FestivalResultPayload, getFestivalSchedule } from './game/festival';
import {
  COMPOST_COST,
  advanceGardenGrowth,
  createInitialGardenState,
  fertilizeSinglePlot,
  formatRemainingGrowthTime,
  getGardenCrop,
  getGardenVisualStage,
  getPlotHarvestYield,
  isPlotMature,
  waterAllPlots,
  waterSinglePlot,
} from './game/garden';
import {
  AlbumPhoto,
  PendingPhotoDraft,
  PhotoCategory,
  PhotoFilterTone,
  getWorldLocationLabel,
  loadCapturedMemories,
  saveCapturedMemories,
} from './game/photoAlbum';
import {
  formatGameClock,
  hasSavedGame,
  loadGameState,
  resetSavedGame,
  saveGameState,
} from './game/storage';
import { getInteractiveStations } from './game/three/house';
import {
  ActiveModal,
  GameState,
  GardenCropId,
  GroceryId,
  HouseLevel,
  HudButtonConfig,
  HudButtonId,
  HudLayoutMap,
  InteractiveStation,
  JoystickColorTheme,
  MiniGameId,
  PetType,
  PurnimaAction,
  RoomId,
  ShoesId,
  ShopCategory,
  ShopItemDef,
  StationId,
  SunglassesId,
  TaskId,
} from './game/types';
import { useFullscreen } from './hooks/useFullscreen';
import { useOnlineStatus } from './hooks/usePWAInstall';

const TUTORIAL_STEPS = [
  {
    title: 'Move & Look 360°',
    body: 'Use the bottom-left joystick (or WASD) to walk, drag anywhere to rotate 360°, and pinch or tap +/- to zoom in & out.',
  },
  {
    title: 'Morning Routine',
    body: 'Tap any task in the Daily Task List to guide Purnima straight to that room, then tap the Interact button!',
  },
  {
    title: 'Save & Shop',
    body: 'Earn money from chores, TikTok reels, and Umesh’s office work. Buy appliances in the Shopping Mall to see them appear in 3D!',
  },
  {
    title: 'Upgrade Your Dream Home',
    body: 'Open House Upgrades to transform your tiny cottage all the way to a Millionaire Dream Mansion!',
  },
];

const UMESH_CHAT_TARGET: ChatTarget = {
  id: 'umesh',
  speakerName: 'Umesh',
  shortLabel: 'Umesh (Husband)',
  speakerRole:
    "Purnima's loving husband who works at Skyline Office, drives home every evening, and supports the family",
  voiceName: 'Puck',
  voiceStyle: 'Warm, caring, cheerful young husband conversational voice',
  starterPrompts: [
    'Namaste Umesh! Office kasto bhayo?',
    'Aaja khana ma k pakau?',
    'Thakai lagyo hola hai?',
    'How was work today?',
  ],
};

const ALL_CHAT_TARGETS: ChatTarget[] = [
  UMESH_CHAT_TARGET,
  ...NEIGHBOR_SPECS.map((nSpec) => ({
    id: nSpec.id,
    speakerName: nSpec.npcName,
    shortLabel: nSpec.npcName,
    speakerRole: nSpec.npcRole,
    houseTitle: nSpec.houseTitle,
    voiceName: nSpec.voiceName,
    voiceStyle: 'Warm, lively, friendly neighbor chatting over tea',
    starterPrompts: [
      'Namaste! Ghar kasto ramro cha!',
      'Aaja tapai k pakaundai hunuhunchha?',
      'Tapai ko kitchen ra hall dherai ramro chha!',
      'How is everything at home today?',
    ],
  })),
];

export default function App() {
  const [gameState, setGameState] = useState<GameState>(() => loadGameState());
  const activePair = useMemo(
    () => resolveCharacterPair(gameState.playerCharacterId, gameState.partnerCharacterId),
    [gameState.playerCharacterId, gameState.partnerCharacterId]
  );
  const [hasSave, setHasSave] = useState<boolean>(() => hasSavedGame());
  const [showTitleScreen, setShowTitleScreen] = useState<boolean>(true);
  const [worldMounted, setWorldMounted] = useState<boolean>(false);
  const [sceneMountKey, setSceneMountKey] = useState<number>(0);
  const [loadingOverlay, setLoadingOverlay] = useState<{
    visible: boolean;
    exiting: boolean;
    progress: number;
    stage: string;
  }>({
    visible: false,
    exiting: false,
    progress: 0,
    stage: 'Preparing 3D neighborhood...',
  });
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [requestedShopTab, setRequestedShopTab] = useState<{ tab: ShopCategory; nonce: number } | null>(null);
  const [activeMiniGame, setActiveMiniGame] = useState<MiniGameId | null>(null);
  const [chatTarget, setChatTarget] = useState<ChatTarget | null>(null);
  const [stationChooser, setStationChooser] = useState<InteractiveStation | null>(null);
  const [nearStation, setNearStation] = useState<InteractiveStation | null>(null);
  const [highlightStationId, setHighlightStationId] = useState<StationId | null>(null);
  const [activeAction, setActiveAction] = useState<PurnimaAction>('idle');
  const [tasksExpanded, setTasksExpanded] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [currentRoom, setCurrentRoom] = useState<RoomId>('living');
  const [doorsOpen, setDoorsOpen] = useState<RoomDoorsState>({
    bathroom: false,
    kitchen: false,
    bedroom: false,
    garden: false,
  });
  const minimapChannel = useMemo(
    () =>
      createMinimapChannel({
        purnimaX: 0,
        purnimaZ: 1.4,
        purnimaYaw: Math.PI,
        umeshX: 2.2,
        umeshZ: 0.7,
        umeshVisible: true,
        currentRoom: 'living',
      }),
    []
  );

  const isOnline = useOnlineStatus();
  const [wantsFullscreen, setWantsFullscreen] = useState<boolean>(false);
  const { isFullscreen, enterFullscreen, exitFullscreen } = useFullscreen(wantsFullscreen);
  const joystickRef = useRef<JoystickInput>({ dx: 0, dy: 0, active: false });
  const jumpTriggerRef = useRef<boolean>(false);
  const autoWalkTargetRef = useRef<{
    x: number;
    z: number;
    targetRoom?: RoomId;
  } | null>(null);
  const roomCommandRef = useRef<RoomCommand | null>(null);
  const vehicleCommandRef = useRef<VehicleCommand | null>(null);
  const vehicleControlInputRef = useRef<{
    gas: boolean;
    brake: boolean;
    climb: boolean;
    descend: boolean;
  }>({
    gas: false,
    brake: false,
    climb: false,
    descend: false,
  });
  const [largeMapOpen, setLargeMapOpen] = useState<boolean>(false);
  const [gasActive, setGasActive] = useState<boolean>(false);
  const [brakeActive, setBrakeActive] = useState<boolean>(false);
  const [climbActive, setClimbActive] = useState<boolean>(false);
  const [descendActive, setDescendActive] = useState<boolean>(false);
  const [drivingInfo, setDrivingInfo] = useState<DrivingHudInfo>({
    drivingKind: null,
    speedKmh: 0,
    nearbyVehicle: null,
  });
  const [customizingHud, setCustomizingHud] = useState<boolean>(false);
  const [hudDraft, setHudDraft] = useState<HudLayoutMap | null>(null);
  const [selectedHudBtn, setSelectedHudBtn] = useState<HudButtonId>('joystick');
  const [joyExtraDraft, setJoyExtraDraft] = useState<{
    joystickSensitivity: number;
    joystickColor: JoystickColorTheme;
  }>({
    joystickSensitivity: gameState.settings.joystickSensitivity ?? 1,
    joystickColor: gameState.settings.joystickColor ?? 'amber',
  });
  const [editorDockTop, setEditorDockTop] = useState<boolean>(true);
  const [editorCollapsed, setEditorCollapsed] = useState<boolean>(false);
  const returnToTitleAfterHudRef = useRef<boolean>(false);
  const cameraSlotRef = useRef<HTMLDivElement | null>(null);
  const hudDragRef = useRef<{
    id: HudButtonId;
    pointerId: number;
    startClientX: number;
    startClientY: number;
    origXPct: number;
    origYPct: number;
  } | null>(null);
  const brushBurstRef = useRef<number>(0);
  const pasteProgressRef = useRef<number>(0);
  const liveStepCountRef = useRef<number>(0);
  const liveChoreKindRef = useRef<MiniGameId | null>(null);
  const cameraZoomCmdRef = useRef<{ delta?: number; reset?: boolean } | null>(null);
  const capturePhotoTriggerRef = useRef<boolean>(false);
  const viewfinderCapturePendingRef = useRef<boolean>(false);
  const [capturedPhotos, setCapturedPhotos] = useState<AlbumPhoto[]>(() => loadCapturedMemories());
  const [cameraFlash, setCameraFlash] = useState<boolean>(false);
  const [photoCameraMode, setPhotoCameraMode] = useState<boolean>(false);
  const [pendingPhotoDraft, setPendingPhotoDraft] = useState<PendingPhotoDraft | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const prevGaveMoneyRef = useRef<boolean>(gameState.umesh.gaveMoneyToday);
  const loadingMinDoneAtRef = useRef<number>(0);
  const loadingTimersRef = useRef<number[]>([]);

  // Online Multiplayer & Firebase Cloud Sync state
  const remoteBubbleRef = useRef<Array<{ id: string; text: string }>>([]);
  const [onlineUser, setOnlineUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [authBusy, setAuthBusy] = useState<boolean>(false);
  const [guestMode, setGuestMode] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('purnima_guest_mode') === 'true';
    } catch {
      return false;
    }
  });
  const [authDiagnostic, setAuthDiagnostic] = useState<GoogleAuthDiagnostic | null>(null);
  const [playerAlias, setPlayerAlias] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('purnima_online_alias');
      if (saved && saved.trim()) return saved.trim().slice(0, 28);
      const gen = `Purnima_${Math.floor(100 + Math.random() * 900)}`;
      localStorage.setItem('purnima_online_alias', gen);
      return gen;
    } catch {
      return 'Purnima Player';
    }
  });
  const [menuTitle, setMenuTitle] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('purnima_custom_menu_title');
      if (saved && saved.trim()) return saved.trim().slice(0, 32);
      return 'Purnima & Umesh';
    } catch {
      return 'Purnima & Umesh';
    }
  });
  const [roomCode, setRoomCode] = useState<string>(() => {
    try {
      return normalizeRoomCode(localStorage.getItem('purnima_online_room') ?? 'global-valley');
    } catch {
      return 'global-valley';
    }
  });
  const [wsStatus, setWsStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [onlineCount, setOnlineCount] = useState<number>(0);
  const [remotePlayers, setRemotePlayers] = useState<OnlinePlayerPresence[]>([]);
  const [chatMessages, setChatMessages] = useState<OnlineChatMessage[]>([]);
  const [lastCloudSyncAt, setLastCloudSyncAt] = useState<number | null>(null);
  const [pendingCloudSave, setPendingCloudSave] = useState<CloudSavePayload | null>(null);
  const [isSyncingCloud, setIsSyncingCloud] = useState<boolean>(false);
  const [unclaimedGiftsCount, setUnclaimedGiftsCount] = useState<number>(0);
  const [quickChatOpen, setQuickChatOpen] = useState<boolean>(false);
  const [quickChatText, setQuickChatText] = useState<string>('');
  const [mutedSenderIds, setMutedSenderIds] = useState<string[]>([]);
  const mutedSenderIdsRef = useRef<string[]>([]);
  mutedSenderIdsRef.current = mutedSenderIds;

  // Intercept Android / Browser Back button so it never exits the game or leaves fullscreen stuck off
  const backOverlayStateRef = useRef({
    activeMiniGame,
    activeModal,
    chatTarget,
    largeMapOpen,
    stationChooser,
    customizingHud,
    photoCameraMode,
  });
  backOverlayStateRef.current = {
    activeMiniGame,
    activeModal,
    chatTarget,
    largeMapOpen,
    stationChooser,
    customizingHud,
    photoCameraMode,
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const ensureBackGuard = () => {
      try {
        const st = window.history.state as { __dreamLifeBackGuard?: boolean; __guardDepth?: number } | null;
        if (!st?.__dreamLifeBackGuard) {
          window.history.pushState({ __dreamLifeBackGuard: true, __guardDepth: 1 }, '');
          window.history.pushState({ __dreamLifeBackGuard: true, __guardDepth: 2 }, '');
        } else if ((st.__guardDepth ?? 1) < 2) {
          window.history.pushState({ __dreamLifeBackGuard: true, __guardDepth: 2 }, '');
        }
      } catch {
        // ignore
      }
    };
    ensureBackGuard();

    const handlePopState = () => {
      // Re-arm two buffer states immediately so rapid Android/mobile Back presses never exit the game
      try {
        window.history.pushState({ __dreamLifeBackGuard: true, __guardDepth: 1 }, '');
        window.history.pushState({ __dreamLifeBackGuard: true, __guardDepth: 2 }, '');
      } catch {
        // ignore
      }
      const cur = backOverlayStateRef.current;
      if (cur.customizingHud) {
        setCustomizingHud(false);
        setHudDraft(null);
      } else if (cur.photoCameraMode) {
        setPhotoCameraMode(false);
        setActiveModal('album');
      } else if (cur.largeMapOpen) {
        setLargeMapOpen(false);
      } else if (cur.chatTarget) {
        setChatTarget(null);
      } else if (cur.stationChooser) {
        setStationChooser(null);
      } else if (cur.activeMiniGame) {
        setActiveMiniGame(null);
      } else if (cur.activeModal) {
        setActiveModal(null);
      }
    };

    const armOnGesture = () => {
      ensureBackGuard();
    };

    window.addEventListener('popstate', handlePopState);
    document.addEventListener('touchend', armOnGesture, { capture: true, passive: true });
    document.addEventListener('pointerup', armOnGesture, { capture: true, passive: true });
    document.addEventListener('click', armOnGesture, { capture: true, passive: true });
    document.addEventListener('keydown', armOnGesture, { capture: true, passive: true });
    return () => {
      window.removeEventListener('popstate', handlePopState);
      document.removeEventListener('touchend', armOnGesture, { capture: true });
      document.removeEventListener('pointerup', armOnGesture, { capture: true });
      document.removeEventListener('click', armOnGesture, { capture: true });
      document.removeEventListener('keydown', armOnGesture, { capture: true });
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 3200);
  }, []);

  const clearLoadingTimers = useCallback(() => {
    loadingTimersRef.current.forEach((id) => window.clearTimeout(id));
    loadingTimersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearLoadingTimers();
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = null;
      }
    };
  }, [clearLoadingTimers]);

  const finishLoadingScreen = useCallback(() => {
    clearLoadingTimers();
    const waitMs = Math.max(0, loadingMinDoneAtRef.current - performance.now());
    const t1 = window.setTimeout(() => {
      setLoadingOverlay((prev) =>
        prev.visible ? { ...prev, progress: 100, stage: 'Welcome Home!' } : prev
      );
      const t2 = window.setTimeout(() => {
        setLoadingOverlay((prev) =>
          prev.visible ? { ...prev, exiting: true } : prev
        );
        const t3 = window.setTimeout(() => {
          setLoadingOverlay({
            visible: false,
            exiting: false,
            progress: 0,
            stage: 'Preparing 3D neighborhood...',
          });
        }, 320);
        loadingTimersRef.current.push(t3);
      }, 180);
      loadingTimersRef.current.push(t2);
    }, waitMs);
    loadingTimersRef.current.push(t1);
  }, [clearLoadingTimers]);

  const launchWorldWithLoading = useCallback(
    (remount = false) => {
      clearLoadingTimers();
      loadingMinDoneAtRef.current = performance.now() + 620;
      setLoadingOverlay({
        visible: true,
        exiting: false,
        progress: 14,
        stage: 'Preparing 3D neighborhood...',
      });
      setShowTitleScreen(false);
      // Wait for LoadingScreen to actually paint full screen before blocking main thread on 3D build
      const tMount = window.setTimeout(() => {
        window.requestAnimationFrame(() => {
          if (remount) {
            setSceneMountKey((k) => k + 1);
          }
          setWorldMounted(true);
        });
      }, 90);
      const tFallback = window.setTimeout(() => {
        finishLoadingScreen();
      }, 8500);
      loadingTimersRef.current.push(tMount, tFallback);
    },
    [clearLoadingTimers, finishLoadingScreen]
  );

  const handleUmeshDeliverSalary = useCallback(() => {
    setGameState((prev) => {
      if (prev.umesh.gaveMoneyToday) return prev;
      const targetDaily = prev.finances.dailySalaryRate || 280;
      const payout =
        prev.umesh.pendingSalary > 0
          ? prev.umesh.pendingSalary
          : Math.max(0, targetDaily - prev.umesh.salaryToday);
      const nextMoney = prev.money + payout;
      return {
        ...prev,
        money: nextMoney,
        umesh: {
          ...prev.umesh,
          salaryToday: Math.max(prev.umesh.salaryToday, payout),
          pendingSalary: 0,
          gaveMoneyToday: true,
          officeProgress: 100,
          currentActivity: 'Doing own work at home',
        },
        finances: {
          ...prev.finances,
          salaryEarned: prev.finances.salaryEarned + payout,
          totalEarned: prev.finances.totalEarned + payout,
          savings: nextMoney,
        },
      };
    });
    setActiveAction((prev) => (prev === 'idle' || prev === 'walk' ? 'receiveMoney' : prev));
    window.setTimeout(() => {
      setActiveAction((prev) => (prev === 'receiveMoney' ? 'idle' : prev));
    }, 1150);
  }, []);

  const handleRequestCapture = useCallback(
    (fromViewfinder = false) => {
      if (!worldMounted) return;
      sound.unlockAudio(true);
      sound.playCameraShutter();
      setCameraFlash(true);
      window.setTimeout(() => setCameraFlash(false), 180);
      viewfinderCapturePendingRef.current = fromViewfinder;
      capturePhotoTriggerRef.current = true;
    },
    [worldMounted]
  );

  const handleStartCameraMode = useCallback(() => {
    if (!worldMounted || showTitleScreen) return;
    setActiveModal(null);
    setPendingPhotoDraft(null);
    setPhotoCameraMode(true);
  }, [showTitleScreen, worldMounted]);

  const handlePhotoCaptured = useCallback(
    (payload: { dataUrl: string; x: number; z: number; room: RoomId }) => {
      const locationLabel = getWorldLocationLabel(payload.room, payload.x, payload.z);
      const timeLabel = formatGameClock(gameState.timeMinutes);
      if (viewfinderCapturePendingRef.current) {
        viewfinderCapturePendingRef.current = false;
        setPhotoCameraMode(false);
        setPendingPhotoDraft({
          dataUrl: payload.dataUrl,
          defaultTitle: `${locationLabel} Memory`,
          defaultCaption: `Purnima & Umesh moment at ${locationLabel} on Day ${gameState.day}.`,
          locationLabel,
          dateLabel: `Day ${gameState.day} · ${timeLabel}`,
          source: '3d',
        });
        setActiveModal('album');
        return;
      }
      const nextPhoto: AlbumPhoto = {
        id: `mem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        category: 'captured',
        title: `${locationLabel} Memory`,
        caption: `Purnima & Umesh moment at ${locationLabel} on Day ${gameState.day}.`,
        src: payload.dataUrl,
        locationLabel,
        dateLabel: `Day ${gameState.day} · ${timeLabel}`,
        takenAt: Date.now(),
        isCustom: true,
      };
      setCapturedPhotos((prev) => saveCapturedMemories([nextPhoto, ...prev]));
      setToastMessage(`Photo saved to Album (${locationLabel})!`);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2600);
    },
    [gameState.day, gameState.timeMinutes]
  );

  const handleSaveDraftPhoto = useCallback(
    (
      draft: PendingPhotoDraft,
      title: string,
      caption: string,
      category: PhotoCategory,
      filterTone: PhotoFilterTone = 'natural',
      locationLabel?: string
    ) => {
      const nextPhoto: AlbumPhoto = {
        id: `mem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        category,
        title,
        caption,
        src: draft.dataUrl,
        locationLabel: locationLabel?.trim() || draft.locationLabel,
        dateLabel: draft.dateLabel,
        takenAt: Date.now(),
        isCustom: true,
        filterTone,
      };
      setCapturedPhotos((prev) => saveCapturedMemories([nextPhoto, ...prev]));
      setPendingPhotoDraft(null);
      setToastMessage(
        category === 'family'
          ? 'Added to Family Photo Album!'
          : 'Saved to Captured Memories!'
      );
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2600);
    },
    []
  );

  const handleMovePhotoCategory = useCallback((id: string, category: PhotoCategory) => {
    setCapturedPhotos((prev) =>
      saveCapturedMemories(
        prev.map((p) => (p.id === id ? { ...p, category, isCustom: true } : p))
      )
    );
    setToastMessage(
      category === 'family'
        ? 'Added to Family Photos!'
        : 'Moved to Captured Memories!'
    );
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2400);
  }, []);

  const handleDeletePhoto = useCallback((id: string) => {
    setCapturedPhotos((prev) => saveCapturedMemories(prev.filter((p) => p.id !== id)));
  }, []);

  const handleUpdatePhotoCaption = useCallback((id: string, caption: string) => {
    setCapturedPhotos((prev) =>
      saveCapturedMemories(prev.map((p) => (p.id === id ? { ...p, caption } : p)))
    );
  }, []);

  // Notify when Umesh walks over in the evening and hands his salary to Purnima
  useEffect(() => {
    if (gameState.umesh.gaveMoneyToday && !prevGaveMoneyRef.current) {
      sound.playCoin();
      const amt = gameState.umesh.salaryToday || gameState.finances.dailySalaryRate;
      showToast(`Umesh came home and gave you $${amt} salary!`);
    }
    prevGaveMoneyRef.current = gameState.umesh.gaveMoneyToday;
  }, [
    gameState.umesh.gaveMoneyToday,
    gameState.umesh.salaryToday,
    gameState.finances.dailySalaryRate,
    showToast,
  ]);

  // Sync sound setting, background music & individual SFX / music volumes
  useEffect(() => {
    sound.syncMusicSettings(
      gameState.settings.soundEnabled,
      gameState.settings.musicEnabled ?? true,
      gameState.settings.soundVolume ?? 0.9,
      gameState.settings.musicVolume ?? 0.8
    );
  }, [
    gameState.settings.soundEnabled,
    gameState.settings.musicEnabled,
    gameState.settings.soundVolume,
    gameState.settings.musicVolume,
  ]);

  // Verify returning Stripe Checkout session for real-money Diamond top-ups
  const handledPaymentSessionsRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const checkoutStatus = params.get('diamond_checkout');
    const sessionId = (params.get('session_id') || '').trim();
    if (!checkoutStatus) return;

    const cleanUrl = () => {
      const next = new URL(window.location.href);
      next.searchParams.delete('diamond_checkout');
      next.searchParams.delete('session_id');
      window.history.replaceState({}, '', `${next.pathname}${next.search}${next.hash}`);
    };

    if (checkoutStatus === 'cancel') {
      cleanUrl();
      showToast('Diamond payment cancelled. No charge was made.');
      return;
    }

    if (checkoutStatus !== 'success' || !sessionId) return;
    if (handledPaymentSessionsRef.current.has(sessionId)) return;
    handledPaymentSessionsRef.current.add(sessionId);
    cleanUrl();

    if (gameStateRef.current.claimedPaymentSessions?.includes(sessionId)) {
      return;
    }

    verifyDiamondCheckoutSession(sessionId)
      .then((verified) => {
        setGameState((prev) => {
          const prevSessions = Array.isArray(prev.claimedPaymentSessions)
            ? prev.claimedPaymentSessions
            : [];
          if (prevSessions.includes(verified.sessionId)) return prev;
          return {
            ...prev,
            diamonds: Math.max(0, Math.floor(prev.diamonds ?? 0)) + verified.diamonds,
            claimedPaymentSessions: [...prevSessions, verified.sessionId].slice(-50),
          };
        });
        sound.playLevelUp();
        showToast(`Payment verified! +${verified.diamonds} Diamonds added from ${verified.packName}!`);
      })
      .catch((err) => {
        showToast(
          err instanceof Error ? err.message : 'Could not verify Diamond payment.'
        );
      });
  }, [showToast]);

  // Clear pedal & flight holds when exiting a vehicle or plane, and collapse tasks list while driving for clear view
  useEffect(() => {
    if (drivingInfo.drivingKind) {
      setTasksExpanded(false);
    } else {
      vehicleControlInputRef.current.gas = false;
      vehicleControlInputRef.current.brake = false;
      vehicleControlInputRef.current.climb = false;
      vehicleControlInputRef.current.descend = false;
      setGasActive(false);
      setBrakeActive(false);
      setClimbActive(false);
      setDescendActive(false);
    }
  }, [drivingInfo.drivingKind]);

  // Sync active 3D character pose while live 3D interactive chores are open
  useEffect(() => {
    liveStepCountRef.current = 0;
    liveChoreKindRef.current = activeMiniGame;

    if (activeMiniGame === 'brush_teeth') {
      autoWalkTargetRef.current = null;
      pasteProgressRef.current = 0;
      setActiveAction('applyToothpaste');
    } else if (activeMiniGame === 'wash_face') {
      autoWalkTargetRef.current = null;
      setActiveAction('washFace');
    } else if (activeMiniGame === 'wash_dishes') {
      autoWalkTargetRef.current = null;
      setActiveAction('washDishes');
    } else if (activeMiniGame === 'wash_clothes') {
      autoWalkTargetRef.current = null;
      setActiveAction('washClothes');
    } else if (activeMiniGame === 'fold_clothes') {
      autoWalkTargetRef.current = null;
      setActiveAction('foldClothes');
    } else if (
      activeMiniGame === 'cook_breakfast' ||
      activeMiniGame === 'prepare_lunch' ||
      activeMiniGame === 'cook_dinner' ||
      activeMiniGame === 'pack_tiffin'
    ) {
      const def = DAILY_TASKS.find((t) => t.id === activeMiniGame);
      const missing =
        def?.requiresGrocery?.some((g) => (gameState.groceries[g] ?? 0) <= 0) ?? false;
      if (!missing) {
        autoWalkTargetRef.current = null;
        setActiveAction('cook');
      } else {
        liveChoreKindRef.current = null;
      }
    } else if (activeMiniGame === 'tiktok_video') {
      autoWalkTargetRef.current = null;
      setActiveAction('tiktok');
    } else if (activeMiniGame === 'vacuum_clean') {
      autoWalkTargetRef.current = null;
      setActiveAction('clean');
    } else if (activeMiniGame === 'eat_breakfast' || activeMiniGame === 'eat_dinner') {
      autoWalkTargetRef.current = null;
      setActiveAction('eat');
    } else if (activeMiniGame === 'watch_tv') {
      autoWalkTargetRef.current = null;
      setActiveAction('watchTV');
    } else if (activeMiniGame === 'feed_fish') {
      autoWalkTargetRef.current = null;
      setActiveAction('feedFish');
    } else if (activeMiniGame === 'feed_cat') {
      autoWalkTargetRef.current = null;
      setActiveAction('feedCat');
    } else if (activeMiniGame === 'feed_dog') {
      autoWalkTargetRef.current = null;
      setActiveAction('feedDog');
    } else if (activeMiniGame === 'water_garden') {
      autoWalkTargetRef.current = null;
      setActiveAction('waterGarden');
    } else if (
      activeAction === 'applyToothpaste' ||
      activeAction === 'brush' ||
      activeAction === 'washFace' ||
      activeAction === 'washDishes' ||
      activeAction === 'washClothes' ||
      activeAction === 'foldClothes' ||
      activeAction === 'cook' ||
      activeAction === 'tiktok' ||
      activeAction === 'clean' ||
      activeAction === 'eat' ||
      activeAction === 'watchTV' ||
      activeAction === 'feedFish' ||
      activeAction === 'feedCat' ||
      activeAction === 'feedDog' ||
      activeAction === 'waterGarden'
    ) {
      setActiveAction('idle');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMiniGame]);

  // Smart auto-save: save immediately on milestones/actions, throttle 1Hz clock-tick writes to once per 12s
  const latestGameStateRef = useRef(gameState);
  latestGameStateRef.current = gameState;
  const hasSaveRef = useRef(hasSave);
  hasSaveRef.current = hasSave;
  const lastSaveAtRef = useRef<number>(0);
  const lastImportantSaveSigRef = useRef<string>('');
  const pendingSaveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!gameState.started) return;
    const importantSig = [
      gameState.level,
      gameState.day,
      gameState.money,
      gameState.xp,
      gameState.happiness,
      gameState.ownedItems.length,
      gameState.completedTasksToday.length,
      gameState.equippedOutfit,
      gameState.equippedShoes,
      gameState.equippedSunglasses,
      gameState.weatherMode,
      gameState.dirtSpotsRemaining,
      gameState.dirtyDishesCount,
      gameState.umesh.officeLevel,
      gameState.umesh.gaveMoneyToday ? 1 : 0,
      gameState.umesh.packedTiffin ? 1 : 0,
      gameState.garden?.plots?.map((p) => `${p.cropId ?? ''}:${getGardenVisualStage(p)}:${p.lastWateredDay >= gameState.day ? 1 : 0}:${p.fertilized ? 1 : 0}`).join(',') ?? '',
      gameState.festival?.eventsPlayed ?? 0,
      gameState.festival?.lastPlayedDay ?? 0,
      gameState.settings.daySpeed,
      gameState.settings.displayQuality,
      gameState.settings.soundEnabled ? 1 : 0,
      gameState.settings.musicEnabled ? 1 : 0,
    ].join('|');

    const nowMs = Date.now();
    const isImportantChange = importantSig !== lastImportantSaveSigRef.current;
    const flushSave = () => {
      if (pendingSaveTimerRef.current !== null) {
        window.clearTimeout(pendingSaveTimerRef.current);
        pendingSaveTimerRef.current = null;
      }
      saveGameState(latestGameStateRef.current);
      lastSaveAtRef.current = Date.now();
      if (!hasSaveRef.current) {
        hasSaveRef.current = true;
        setHasSave(true);
      }
    };

    if (isImportantChange || nowMs - lastSaveAtRef.current >= 12000) {
      lastImportantSaveSigRef.current = importantSig;
      flushSave();
    } else if (pendingSaveTimerRef.current === null) {
      const waitMs = Math.max(500, 12000 - (nowMs - lastSaveAtRef.current));
      pendingSaveTimerRef.current = window.setTimeout(flushSave, waitMs);
    }
  }, [gameState]);

  useEffect(() => {
    const flushOnLeave = () => {
      if (latestGameStateRef.current.started) {
        saveGameState(latestGameStateRef.current);
      }
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') flushOnLeave();
    };
    window.addEventListener('beforeunload', flushOnLeave);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      if (pendingSaveTimerRef.current !== null) {
        window.clearTimeout(pendingSaveTimerRef.current);
        pendingSaveTimerRef.current = null;
      }
      window.removeEventListener('beforeunload', flushOnLeave);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  // Live Multiplayer WebSocket lifecycle
  const activeModalRef = useRef(activeModal);
  activeModalRef.current = activeModal;

  useEffect(() => {
    multiplayerClient.setCallbacks({
      onStatusChange: (status) => setWsStatus(status),
      onInit: (payload) => {
        setOnlineCount(payload.onlineCount);
        setRemotePlayers(payload.players);
        setChatMessages(payload.chatHistory.slice(-40));
      },
      onPlayersChange: (players, count) => {
        setRemotePlayers(players);
        setOnlineCount(count);
      },
      onChatMessage: (msg) => {
        setChatMessages((prev) => [...prev.slice(-39), msg]);
        if (mutedSenderIdsRef.current.includes(msg.senderId)) return;
        if (msg.senderId !== multiplayerClient.getSelfId()) {
          remoteBubbleRef.current.push({
            id: msg.senderId,
            text: msg.text,
          });
          if (activeModalRef.current !== 'online') {
            showToast(`${msg.senderName}: ${msg.text}`);
          }
        }
      },
      onEmote: (burst) => {
        if (mutedSenderIdsRef.current.includes(burst.id)) return;
        const emoteMap: Record<OnlineEmoteId, string> = {
          wave: '👋 Hi everyone!',
          namaste: '🙏 Namaste!',
          heart: '❤️ Love this valley!',
          dance: '💃 Let’s celebrate!',
          horn: '🎉 Woohoo!',
        };
        if (burst.id !== multiplayerClient.getSelfId()) {
          remoteBubbleRef.current.push({
            id: burst.id,
            text: emoteMap[burst.emote] ?? '👋',
          });
          sound.playTap();
        }
      },
    });
    multiplayerClient.connect(roomCode);
  }, [roomCode, showToast]);

  useEffect(() => {
    return () => {
      multiplayerClient.disconnect();
    };
  }, []);

  useEffect(() => {
    multiplayerClient.updateIdentity(onlineUser?.uid ?? null, playerAlias);
  }, [onlineUser?.uid, playerAlias]);

  // Firebase Auth & Initial Cloud Save / Gift Inbox check
  useEffect(() => {
    const readyFallback = window.setTimeout(() => {
      setAuthReady(true);
    }, 1500);
    const unsub = subscribeAuthState(
      (user, ready) => {
        window.clearTimeout(readyFallback);
        setOnlineUser(user);
        setAuthReady(ready);
        if (!user) {
          setPendingCloudSave(null);
          setUnclaimedGiftsCount(0);
          return;
        }
        setAuthDiagnostic(null);
        setGuestMode(false);
        try {
          sessionStorage.removeItem('purnima_guest_mode');
        } catch {
          // ignore
        }
        const nextGoogleName = (user.displayName || user.email?.split('@')[0] || '').trim().slice(0, 28);
        let hasCustomAlias = false;
        try {
          hasCustomAlias = localStorage.getItem('purnima_custom_alias_set') === '1';
        } catch {
          hasCustomAlias = false;
        }
        if (nextGoogleName && !hasCustomAlias) {
          setPlayerAlias(nextGoogleName);
          try {
            localStorage.setItem('purnima_online_alias', nextGoogleName);
          } catch {
            // ignore
          }
        }
        void (async () => {
          try {
            const [{ profile, cloudSave }, gifts] = await Promise.all([
              loadCloudProfileAndSave(user.uid),
              fetchMyGifts(),
            ]);
            setUnclaimedGiftsCount(gifts.filter((g) => !g.claimed).length);
            const localCur = latestGameStateRef.current;
            const cloudIsNewer =
              cloudSave &&
              (!localCur.started ||
                cloudSave.level > localCur.level ||
                cloudSave.day > localCur.day ||
                cloudSave.updatedAtMs > (localCur.lastSavedAt ?? 0) + 60000);
            if (cloudIsNewer) {
              setPendingCloudSave(cloudSave);
            } else if (!profile && user.emailVerified) {
              await syncCloudProfileAndSave(user, localCur, {
                displayName: user.displayName || 'Purnima Player',
                onlineRoom: 'global-valley',
                isPublic: true,
              });
              setLastCloudSyncAt(Date.now());
            }
          } catch {
            // handled gracefully when offline or unverified
          }
        })();
      },
      (diag) => {
        setAuthDiagnostic(diag);
        showToast(diag.message);
      }
    );
    return () => {
      window.clearTimeout(readyFallback);
      unsub();
    };
  }, [showToast]);

  // Conservative Firestore Cloud Sync (only on major milestones or >=90s intervals while active)
  const lastCloudSyncAtRef = useRef<number>(0);
  const lastCloudMilestoneRef = useRef<string>('');
  useEffect(() => {
    if (!onlineUser || !onlineUser.emailVerified || !gameState.started) return;
    const milestoneSig = `${gameState.level}|${gameState.day}|${gameState.ownedItems.length}|${gameState.umesh.officeLevel ?? 1}|${roomCode}`;
    const now = Date.now();
    const milestoneChanged = milestoneSig !== lastCloudMilestoneRef.current;
    if (!milestoneChanged && now - lastCloudSyncAtRef.current < 90000) return;

    lastCloudMilestoneRef.current = milestoneSig;
    lastCloudSyncAtRef.current = now;
    void syncCloudProfileAndSave(onlineUser, gameState, {
      displayName: playerAlias,
      onlineRoom: roomCode,
      isPublic: true,
    })
      .then(() => {
        setLastCloudSyncAt(Date.now());
      })
      .catch(() => {
        // stay silent on background sync failure (offline / transient)
      });
  }, [
    onlineUser,
    gameState,
    playerAlias,
    roomCode,
  ]);

  // Day/Night Clock & Umesh Automatic Office Salary Loop
  useEffect(() => {
    if (
      !gameState.started ||
      showTitleScreen ||
      loadingOverlay.visible ||
      activeModal !== null ||
      activeMiniGame !== null ||
      chatTarget !== null ||
      customizingHud
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setGameState((prev) => {
        const step = prev.settings.daySpeed; // 1x = 1 in-game min per 1s
        let nextMins = prev.timeMinutes + step;
        let nextDay = prev.day;
        let completedToday = prev.completedTasksToday;
        let dirtSpots = prev.dirtSpotsRemaining;
        let dirtyDishes = prev.dirtyDishesCount;
        let cooked = prev.cookedMeals;
        const umesh = { ...prev.umesh };
        const finances = { ...prev.finances };
        let money = prev.money;
        let pets = prev.pets;

        // Umesh full automatic 24-hour routine & salary accumulation + evening handover
        const carBonus = prev.ownedItems.includes('car') ? 20 : 0;
        const tiffinBonus = umesh.packedTiffin ? 15 : 0;
        const careerBonus = getUmeshCareerInfo(umesh.officeLevel ?? 1).dailySalaryBonus;
        const levelRate = HOUSE_LEVELS[prev.level - 1].dailySalaryBase;
        const targetDaily = levelRate + carBonus + tiffinBonus + careerBonus;
        finances.dailySalaryRate = targetDaily;

        if (nextMins >= 360 && nextMins < 390) {
          umesh.location = 'home';
          umesh.currentActivity = 'Waking up in bedroom';
        } else if (nextMins >= 390 && nextMins < 440) {
          umesh.location = 'home';
          umesh.currentActivity = 'Getting ready for office';
        } else if (nextMins >= 440 && nextMins < 490) {
          umesh.location = 'home';
          umesh.currentActivity = 'Eating breakfast';
        } else if (nextMins >= 490 && nextMins < 535) {
          umesh.location = 'home';
          umesh.currentActivity = umesh.packedTiffin
            ? 'Taking lunchbox & briefcase'
            : 'Grabbing briefcase for office';
        } else if (nextMins >= 535 && nextMins < 560) {
          umesh.location = 'driving_to_office';
          umesh.currentActivity = 'Driving to office';
        } else if (nextMins >= 560 && nextMins < 1080) {
          umesh.location = 'office';
          umesh.currentActivity = 'Working at office';

          const prevBucket = Math.floor((Math.max(560, prev.timeMinutes) - 560) / 60);
          const nextBucket = Math.floor((nextMins - 560) / 60);
          if (nextBucket > prevBucket && umesh.salaryToday < targetDaily) {
            const remaining = targetDaily - umesh.salaryToday;
            const chunk = Math.min(remaining, Math.max(1, Math.round(targetDaily / 8)));
            umesh.salaryToday += chunk;
            umesh.pendingSalary += chunk;
            umesh.tasksCompletedToday += 1;
            umesh.officeProgress = Math.min(
              100,
              Math.round((umesh.salaryToday / targetDaily) * 100)
            );
          }
          if (nextMins >= 1065 && umesh.salaryToday < targetDaily && !umesh.gaveMoneyToday) {
            const topUp = targetDaily - umesh.salaryToday;
            umesh.salaryToday += topUp;
            umesh.pendingSalary += topUp;
            umesh.officeProgress = 100;
          }
        } else if (nextMins >= 1080 && nextMins < 1140) {
          umesh.location = nextMins < 1096 ? 'driving_home' : 'home';
          umesh.currentActivity = 'Returning home from office';
          if (umesh.salaryToday < targetDaily && !umesh.gaveMoneyToday) {
            const topUp = targetDaily - umesh.salaryToday;
            umesh.salaryToday += topUp;
            umesh.pendingSalary += topUp;
            umesh.officeProgress = 100;
          }
        } else if (nextMins >= 1140 && nextMins < 1200) {
          umesh.location = 'home';
          umesh.currentActivity = 'Eating dinner';
        } else if (nextMins >= 1200 && nextMins < 1280) {
          umesh.location = 'home';
          umesh.currentActivity = 'Watching TV';
        } else if (nextMins >= 1280 && nextMins < 1320) {
          umesh.location = 'home';
          if (nextMins >= 1300 && !umesh.gaveMoneyToday) {
            const payout =
              umesh.pendingSalary > 0
                ? umesh.pendingSalary
                : Math.max(0, targetDaily - umesh.salaryToday);
            if (payout > 0) {
              money += payout;
              umesh.salaryToday = Math.max(umesh.salaryToday, payout);
              finances.salaryEarned += payout;
              finances.totalEarned += payout;
              finances.savings = money;
            }
            umesh.pendingSalary = 0;
            umesh.gaveMoneyToday = true;
          }
          umesh.currentActivity = umesh.gaveMoneyToday
            ? 'Doing own work at home'
            : 'Giving money to Purnima';
        } else {
          umesh.location = 'home';
          if (nextMins >= 1320 && !umesh.gaveMoneyToday && umesh.pendingSalary > 0) {
            const payout = umesh.pendingSalary;
            money += payout;
            finances.salaryEarned += payout;
            finances.totalEarned += payout;
            finances.savings = money;
            umesh.pendingSalary = 0;
            umesh.gaveMoneyToday = true;
          }
          umesh.currentActivity = 'Sleeping in bedroom';
        }

        // Pet gradual hunger/cleanliness decay over the day
        if (Math.floor(nextMins) % 120 === 0 && Math.floor(prev.timeMinutes) % 120 !== 0) {
          pets = {
            fish: {
              ...prev.pets.fish,
              hunger: Math.max(20, prev.pets.fish.hunger - 6),
              cleanliness: Math.max(25, prev.pets.fish.cleanliness - 5),
            },
            cat: {
              ...prev.pets.cat,
              hunger: Math.max(20, prev.pets.cat.hunger - 7),
              happiness: Math.max(30, prev.pets.cat.happiness - 4),
            },
            dog: {
              ...prev.pets.dog,
              hunger: Math.max(20, prev.pets.dog.hunger - 8),
              happiness: Math.max(30, prev.pets.dog.happiness - 5),
            },
          };
        }

        const tickWeather = computeWeatherFromState(prev.timeMinutes, prev.weatherMode, prev.day);
        const curGarden = prev.garden ?? createInitialGardenState();
        let nextGarden = curGarden;

        // Wrap midnight -> next morning 6:00 AM if player stays up past midnight
        if (nextMins >= 1440) {
          const overnightDays = Math.max(
            (1440 - Math.min(1440, prev.timeMinutes) + 360) / 1440,
            0.55
          );
          nextGarden = advanceGardenGrowth(curGarden, overnightDays, prev.day, tickWeather).garden;
          nextMins = 360;
          nextDay += 1;
          completedToday = [];
          dirtSpots = 6;
          dirtyDishes = 3;
          cooked = { breakfast: false, lunch: false, dinner: false };
          umesh.salaryToday = 0;
          umesh.pendingSalary = 0;
          umesh.gaveMoneyToday = false;
          umesh.tasksCompletedToday = 0;
          umesh.officeProgress = 0;
          umesh.packedTiffin = false;
          umesh.location = 'home';
          umesh.currentActivity = 'Waking up in bedroom';
        } else {
          nextGarden = advanceGardenGrowth(curGarden, step / 1440, prev.day, tickWeather).garden;
        }

        return {
          ...prev,
          money,
          day: nextDay,
          timeMinutes: nextMins,
          completedTasksToday: completedToday,
          dirtSpotsRemaining: dirtSpots,
          dirtyDishesCount: dirtyDishes,
          cookedMeals: cooked,
          umesh,
          finances,
          pets,
          garden: nextGarden,
        };
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [gameState.started, showTitleScreen, loadingOverlay.visible, activeModal, activeMiniGame, chatTarget, customizingHud]);

  // Available daily tasks filtered by owned pets
  const visibleTasks = useMemo(() => {
    return DAILY_TASKS.filter((t) => {
      if (t.requiresItem && !gameState.ownedItems.includes(t.requiresItem)) {
        return false;
      }
      return true;
    });
  }, [gameState.ownedItems]);

  const activeSequentialTask = useMemo(() => {
    return visibleTasks.find((t) => !gameState.completedTasksToday.includes(t.id)) ?? null;
  }, [visibleTasks, gameState.completedTasksToday]);

  const nextRecommendedTask = useMemo(() => {
    return activeSequentialTask ?? visibleTasks[visibleTasks.length - 1];
  }, [activeSequentialTask, visibleTasks]);

  const getRoomForStation = useCallback((stationId: StationId): RoomId => {
    if (stationId === 'bathroom_sink' || stationId === 'bathroom_exit') return 'bathroom';
    if (stationId === 'kitchen_stove' || stationId === 'kitchen_sink' || stationId === 'kitchen_exit') {
      return 'kitchen';
    }
    if (
      stationId === 'bedroom_bed' ||
      stationId === 'bedroom_wardrobe' ||
      stationId === 'bedroom_exit'
    ) {
      return 'bedroom';
    }
    if (
      stationId === 'shop_gate' ||
      stationId === 'garden_gate' ||
      stationId === 'garden_bed' ||
      stationId === 'dog_spot' ||
      stationId === 'office_portal' ||
      stationId === 'festival_stage'
    ) {
      return 'outdoor';
    }
    return 'living';
  }, []);

  // Only open Dream Mart Shop when Purnima is standing at the Shop entrance; otherwise guide her there!
  const handleRequestShop = useCallback(() => {
    sound.playTap();
    if (nearStation?.id === 'shop_gate') {
      setShowTitleScreen(false);
      setActiveModal('shop');
      return;
    }
    setActiveModal(null);
    setShowTitleScreen(false);
    autoWalkTargetRef.current = { x: -15.6, z: 8.4, targetRoom: 'outdoor' };
    setHighlightStationId('shop_gate');
    showToast('Go to Dream Mart Shop to open it! Guiding Purnima...');
  }, [nearStation, showToast]);

  // Trigger task or station interaction
  const launchStation = useCallback(
    (station: InteractiveStation) => {
      sound.playTap();
      if (station.id === 'bathroom_door') {
        roomCommandRef.current = { type: 'open_and_enter', room: 'bathroom' };
        showToast('Entered Bathroom');
        return;
      }
      if (station.id === 'bathroom_exit') {
        roomCommandRef.current = { type: 'exit_room', room: 'bathroom' };
        showToast('Closed Bathroom Door');
        return;
      }
      if (station.id === 'kitchen_door') {
        roomCommandRef.current = { type: 'open_and_enter', room: 'kitchen' };
        showToast('Entered Kitchen');
        return;
      }
      if (station.id === 'kitchen_exit') {
        roomCommandRef.current = { type: 'exit_room', room: 'kitchen' };
        showToast('Closed Kitchen Door');
        return;
      }
      if (station.id === 'bedroom_door') {
        roomCommandRef.current = { type: 'open_and_enter', room: 'bedroom' };
        showToast('Entered Bedroom');
        return;
      }
      if (station.id === 'bedroom_wardrobe') {
        setActiveModal('wardrobe');
        return;
      }
      if (station.id === 'bedroom_exit') {
        roomCommandRef.current = { type: 'exit_room', room: 'bedroom' };
        showToast('Closed Bedroom Door');
        return;
      }
      if (station.id === 'garden_gate') {
        roomCommandRef.current = { type: 'toggle_garden_gate' };
        showToast(doorsOpen.garden ? 'Closed Garden Gate' : 'Opened Garden Gate');
        return;
      }
      if (station.id === 'shop_gate') {
        setActiveModal('shop');
        return;
      }
      if (station.id === 'mandir_bell') {
        roomCommandRef.current = { type: 'ring_mandir_bell' };
        sound.playTempleBell();
        setGameState((prev) => ({
          ...prev,
          happiness: Math.min(100, prev.happiness + 4),
          xp: prev.xp + 10,
        }));
        showToast('Om Namah Shivaya! Mandir Ghanta Bajyo (+4 Happiness)');
        return;
      }
      if (station.id === 'office_portal') {
        setActiveMiniGame('umesh_office');
        return;
      }
      if (station.id === 'garden_bed') {
        setActiveModal('garden');
        return;
      }
      if (station.id === 'festival_stage') {
        setActiveMiniGame('festival');
        return;
      }
      if (station.id === 'talk_umesh') {
        sound.unlockAudio();
        setChatTarget(UMESH_CHAT_TARGET);
        return;
      }
      if (station.id.startsWith('talk_')) {
        const nid = station.id.replace('talk_', '');
        const found = ALL_CHAT_TARGETS.find((t) => t.id === nid);
        if (found) {
          sound.unlockAudio();
          setChatTarget(found);
          return;
        }
      }

      if (station.id === 'sofa_tv') {
        setActiveMiniGame('watch_tv');
        return;
      }

      const matchingTasks = visibleTasks.filter((t) => t.stationId === station.id);
      if (matchingTasks.length === 0) return;

      if (!activeSequentialTask) {
        showToast('All daily tasks completed for today!');
        return;
      }

      if (activeSequentialTask.stationId === station.id) {
        setActiveMiniGame(activeSequentialTask.id);
        return;
      }

      showToast(`Complete "${activeSequentialTask.title}" first!`);
    },
    [visibleTasks, activeSequentialTask, doorsOpen.garden, showToast]
  );

  const handleInteractPress = useCallback(() => {
    if (drivingInfo.drivingKind) {
      vehicleCommandRef.current = { type: 'exit' };
      return;
    }
    if (drivingInfo.nearbyVehicle) {
      vehicleCommandRef.current = { type: 'enter_nearest' };
      return;
    }
    if (nearStation) {
      launchStation(nearStation);
    } else if (nextRecommendedTask) {
      // Guide Purnima toward the next task if player taps quick-guide
      const targetRoom = getRoomForStation(nextRecommendedTask.stationId);
      const stations = getInteractiveStations(
        gameState.level,
        gameState.ownedItems,
        gameState.umesh.location === 'office',
        targetRoom,
        doorsOpen
      );
      const target = stations.find((s) => s.id === nextRecommendedTask.stationId);
      if (target) {
        autoWalkTargetRef.current = { x: target.x, z: target.z, targetRoom };
        setHighlightStationId(target.id);
        showToast(`Walking to ${target.label}...`);
      }
    }
  }, [
    drivingInfo.drivingKind,
    drivingInfo.nearbyVehicle,
    nearStation,
    launchStation,
    nextRecommendedTask,
    getRoomForStation,
    gameState.level,
    gameState.ownedItems,
    gameState.umesh.location,
    doorsOpen,
    showToast,
  ]);

  // Handle completing a mini-game
  const handleCompleteMiniGame = useCallback(
    (
      id: MiniGameId,
      bonusCoins = 0,
      bonusFollowers = 0,
      bonusLikes = 0,
      festivalResult?: FestivalResultPayload
    ) => {
      setActiveMiniGame(null);

      // Brief 3D character animation pose for modal-based chores
      const poseMap: Partial<Record<MiniGameId, PurnimaAction>> = {
        sleep: 'sleep',
      };
      const pose = poseMap[id] ?? 'idle';
      if (pose !== 'idle') {
        setActiveAction(pose);
        window.setTimeout(() => setActiveAction('idle'), 1600);
      }

      setGameState((prev) => {
        if (id === 'festival') {
          if (!festivalResult) return prev;
          const prevFest = prev.festival ?? {
            eventsPlayed: 0,
            weeksCelebrated: [],
            bestDanceScore: 0,
            bestStallScore: 0,
            totalNeighborsServed: 0,
            lastPlayedDay: 0,
          };
          const weeksCelebrated = prevFest.weeksCelebrated.includes(festivalResult.weekNumber)
            ? prevFest.weeksCelebrated
            : [...prevFest.weeksCelebrated, festivalResult.weekNumber];

          let nextMoney = prev.money + festivalResult.totalCoins;
          const nextAchievements = prev.achievements.map((a) => {
            if (a.id === 'ach_festival_duo' && !a.unlocked) {
              nextMoney += a.rewardCoins;
              return { ...a, unlocked: true };
            }
            if (
              a.id === 'ach_viral_creator' &&
              prev.followers + festivalResult.followersGain >= 1000 &&
              !a.unlocked
            ) {
              nextMoney += a.rewardCoins;
              return { ...a, unlocked: true };
            }
            return a;
          });

          const nextChallenges = prev.weeklyChallenges.map((c) =>
            c.id === 'wc_festival_1' ? { ...c, progress: c.progress + 1 } : c
          );

          sound.playLevelUp();
          showToast(
            `Festival complete! +$${festivalResult.totalCoins} · +${festivalResult.totalXp} XP · +${festivalResult.followersGain} Fans`
          );

          return {
            ...prev,
            money: nextMoney,
            happiness: Math.min(100, prev.happiness + festivalResult.happinessGain),
            xp: prev.xp + festivalResult.totalXp,
            followers: prev.followers + festivalResult.followersGain,
            likes: prev.likes + festivalResult.likesGain,
            festival: {
              eventsPlayed: prevFest.eventsPlayed + 1,
              weeksCelebrated,
              bestDanceScore: Math.max(prevFest.bestDanceScore, festivalResult.danceScore),
              bestStallScore: Math.max(prevFest.bestStallScore, festivalResult.stallRevenue),
              totalNeighborsServed:
                prevFest.totalNeighborsServed + festivalResult.neighborsServed,
              lastPlayedDay: prev.day,
            },
            finances: {
              ...prev.finances,
              totalEarned: prev.finances.totalEarned + festivalResult.totalCoins,
              savings: nextMoney,
            },
            weeklyChallenges: nextChallenges,
            achievements: nextAchievements,
          };
        }

        if (id === 'umesh_office') {
          const curLvl = Math.max(1, prev.umesh.officeLevel ?? 1);
          const curTier = getUmeshCareerInfo(curLvl);
          const pay = curTier.sessionBasePay + bonusCoins;
          const xpGainOffice = 32 + Math.min(36, Math.round(bonusCoins * 0.55));
          let nextOfficeXp = Math.max(0, prev.umesh.officeXp ?? 0) + xpGainOffice;
          let nextOfficeLvl = curLvl;
          while (nextOfficeXp >= getUmeshCareerInfo(nextOfficeLvl).xpForNextLevel) {
            nextOfficeXp -= getUmeshCareerInfo(nextOfficeLvl).xpForNextLevel;
            nextOfficeLvl += 1;
          }
          const promoted = nextOfficeLvl > curLvl;
          const nextTier = getUmeshCareerInfo(nextOfficeLvl);
          const carBonus = prev.ownedItems.includes('car') ? 20 : 0;
          const tiffinBonus = prev.umesh.packedTiffin ? 15 : 0;
          const updatedDailyRate =
            HOUSE_LEVELS[prev.level - 1].dailySalaryBase +
            carBonus +
            tiffinBonus +
            nextTier.dailySalaryBonus;

          const nextMoney = prev.money + pay;
          const nextChallenges = prev.weeklyChallenges.map((c) =>
            c.id === 'wc_office_3' ? { ...c, progress: c.progress + 1 } : c
          );
          const partnerName = resolveCharacterPair(
            prev.playerCharacterId,
            prev.partnerCharacterId
          ).partner.name;
          if (promoted) {
            sound.playLevelUp();
            showToast(
              `PROMOTION! ${partnerName} Lv.${nextOfficeLvl} (${nextTier.title})! Daily Salary $${updatedDailyRate}/day · +$${pay}`
            );
          } else {
            sound.playCoin();
            showToast(
              `${partnerName} (Lv.${curLvl}) earned +$${pay} & +${xpGainOffice} Office XP!`
            );
          }
          return {
            ...prev,
            money: nextMoney,
            xp: prev.xp + 30 + (promoted ? 25 : 0),
            umesh: {
              ...prev.umesh,
              officeLevel: nextOfficeLvl,
              officeXp: nextOfficeXp,
              tasksCompletedToday: prev.umesh.tasksCompletedToday + 1,
              salaryToday: prev.umesh.salaryToday + pay,
            },
            finances: {
              ...prev.finances,
              dailySalaryRate: updatedDailyRate,
              salaryEarned: prev.finances.salaryEarned + pay,
              totalEarned: prev.finances.totalEarned + pay,
              savings: nextMoney,
            },
            weeklyChallenges: nextChallenges,
          };
        }

        const taskDef = DAILY_TASKS.find((t) => t.id === id);
        if (!taskDef) return prev;

        const alreadyDone = prev.completedTasksToday.includes(id);
        const coins = (alreadyDone ? Math.round(taskDef.rewardCoins * 0.4) : taskDef.rewardCoins) + bonusCoins;
        const xpGain = alreadyDone ? 8 : taskDef.rewardXp;
        const happyGain = alreadyDone ? 2 : taskDef.rewardHappiness;

        let nextMoney = prev.money + coins;
        let nextTime = prev.timeMinutes + 18;
        let nextDay = prev.day;
        let completedToday = alreadyDone
          ? prev.completedTasksToday
          : [...prev.completedTasksToday, id];
        let dirtSpots = id === 'vacuum_clean' ? 0 : prev.dirtSpotsRemaining;
        let dirtyDishes = id === 'wash_dishes' ? 0 : prev.dirtyDishesCount;
        const groceries = { ...prev.groceries };
        const cookedMeals = { ...prev.cookedMeals };
        const umesh = { ...prev.umesh };
        const pets = {
          fish: { ...prev.pets.fish },
          cat: { ...prev.pets.cat },
          dog: { ...prev.pets.dog },
        };

        if (taskDef.requiresGrocery) {
          taskDef.requiresGrocery.forEach((g: GroceryId) => {
            groceries[g] = Math.max(0, (groceries[g] ?? 0) - 1);
          });
        }

        if (id === 'cook_breakfast') cookedMeals.breakfast = true;
        if (id === 'prepare_lunch') cookedMeals.lunch = true;
        if (id === 'cook_dinner') cookedMeals.dinner = true;
        if (id === 'pack_tiffin') umesh.packedTiffin = true;

        if (id === 'feed_fish') {
          pets.fish.hunger = 100;
          pets.fish.happiness = 100;
          pets.fish.cleanliness = 100;
        }
        if (id === 'feed_cat') {
          pets.cat.hunger = 100;
          pets.cat.happiness = 100;
          pets.cat.cleanliness = 100;
        }
        if (id === 'feed_dog') {
          pets.dog.hunger = 100;
          pets.dog.happiness = 100;
          pets.dog.cleanliness = 100;
        }

        // Sleep advances cleanly to 6:00 AM sunrise next day & settles any uncollected Umesh salary
        let sleepSalaryBonus = 0;
        if (id === 'sleep') {
          nextDay += 1;
          nextTime = 360;
          completedToday = [];
          dirtSpots = 6;
          dirtyDishes = 3;
          cookedMeals.breakfast = false;
          cookedMeals.lunch = false;
          cookedMeals.dinner = false;

          const carBonus = prev.ownedItems.includes('car') ? 20 : 0;
          const tiffinBonus = umesh.packedTiffin ? 15 : 0;
          const careerBonus = getUmeshCareerInfo(umesh.officeLevel ?? 1).dailySalaryBonus;
          const baseRate = HOUSE_LEVELS[prev.level - 1].dailySalaryBase + carBonus + tiffinBonus + careerBonus;
          if (!umesh.gaveMoneyToday) {
            const uncreditedWork = Math.max(0, baseRate - umesh.salaryToday);
            sleepSalaryBonus = umesh.pendingSalary + uncreditedWork;
            if (sleepSalaryBonus > 0) {
              nextMoney += sleepSalaryBonus;
            }
          }
          umesh.salaryToday = 0;
          umesh.pendingSalary = 0;
          umesh.gaveMoneyToday = false;
          umesh.tasksCompletedToday = 0;
          umesh.officeProgress = 0;
          umesh.packedTiffin = false;
          umesh.location = 'home';
          umesh.currentActivity = 'Waking up in bedroom';
        }

        const nextChallenges = prev.weeklyChallenges.map((c) => {
          if (c.id === 'wc_tasks_10' && !alreadyDone) {
            return { ...c, progress: c.progress + 1 };
          }
          if (c.id === 'wc_tiktok_3' && id === 'tiktok_video') {
            return { ...c, progress: c.progress + 1 };
          }
          return c;
        });

        const nextFollowers = prev.followers + bonusFollowers;
        const nextAchievements = prev.achievements.map((a) => {
          if (a.id === 'ach_first_chore' && !a.unlocked) {
            nextMoney += a.rewardCoins;
            return { ...a, unlocked: true };
          }
          if (a.id === 'ach_tiffin_love' && id === 'pack_tiffin' && !a.unlocked) {
            nextMoney += a.rewardCoins;
            return { ...a, unlocked: true };
          }
          if (a.id === 'ach_viral_creator' && nextFollowers >= 1000 && !a.unlocked) {
            nextMoney += a.rewardCoins;
            return { ...a, unlocked: true };
          }
          return a;
        });

        const nextTutorial =
          prev.tutorialStep === 1 ? 2 : prev.tutorialStep;

        const curGarden = prev.garden ?? createInitialGardenState();
        const taskWeather = computeWeatherFromState(prev.timeMinutes, prev.weatherMode, prev.day);
        let nextGarden = curGarden;
        let newlyRipeGarden: string[] = [];
        if (id === 'water_garden') {
          nextGarden = waterAllPlots(curGarden, prev.day).garden;
        } else if (id === 'sleep') {
          const overnightDays = Math.max(
            (1440 - Math.min(1440, prev.timeMinutes) + 360) / 1440,
            0.55
          );
          const growthRes = advanceGardenGrowth(curGarden, overnightDays, prev.day, taskWeather);
          nextGarden = growthRes.garden;
          newlyRipeGarden = growthRes.newlyMatureNames;
        }

        sound.playCoin();
        const nextDayIsFestival = id === 'sleep' && getFestivalSchedule(nextDay).isGrandFestivalDay;
        const gardenWakeNote = newlyRipeGarden.length > 0 ? ' · Garden harvest ready!' : '';
        showToast(
          id === 'sleep'
            ? nextDayIsFestival
              ? `Happy Day ${nextDay}! Weekly Grand Festival Day is live (2x Rewards)!${gardenWakeNote}`
              : sleepSalaryBonus > 0
                ? `Good morning Day ${nextDay}! +$${coins} sleep & +$${sleepSalaryBonus} Umesh salary${gardenWakeNote}`
                : `Good morning Day ${nextDay}! Fresh sunrise at 6:00 AM (+$${coins})${gardenWakeNote}`
            : `${taskDef.title} complete! +$${coins} · +${xpGain} XP`
        );

        return {
          ...prev,
          money: nextMoney,
          day: nextDay,
          timeMinutes: nextTime >= 1440 ? 360 : nextTime,
          happiness: Math.min(100, prev.happiness + happyGain),
          xp: prev.xp + xpGain,
          followers: nextFollowers,
          likes: prev.likes + bonusLikes,
          videosMade: id === 'tiktok_video' ? prev.videosMade + 1 : prev.videosMade,
          groceries,
          cookedMeals,
          completedTasksToday: completedToday,
          dirtSpotsRemaining: dirtSpots,
          dirtyDishesCount: dirtyDishes,
          umesh,
          pets,
          garden: nextGarden,
          finances: {
            ...prev.finances,
            salaryEarned: prev.finances.salaryEarned + sleepSalaryBonus,
            totalEarned: prev.finances.totalEarned + coins + sleepSalaryBonus,
            creatorEarnings:
              id === 'tiktok_video'
                ? prev.finances.creatorEarnings + coins
                : prev.finances.creatorEarnings,
            savings: nextMoney,
          },
          weeklyChallenges: nextChallenges,
          achievements: nextAchievements,
          tutorialStep: nextTutorial,
        };
      });
    },
    [showToast]
  );

  const handlePlantGardenCrop = useCallback(
    (plotIndex: number, cropId: GardenCropId) => {
      const crop = getGardenCrop(cropId);
      if (!crop) return;
      const cur = gameStateRef.current;
      if (cur.money < crop.seedCost) {
        showToast(`Need $${crop.seedCost} for ${crop.name} seeds.`);
        return;
      }
      sound.playTap();
      showToast(`Sowed ${crop.name} seeds in Bed #${plotIndex + 1}! Water today so seeds germinate & sprout.`);
      setGameState((prev) => {
        if (prev.money < crop.seedCost) return prev;
        const garden = prev.garden ?? createInitialGardenState();
        const nextPlots = garden.plots.map((p) =>
          p.plotIndex === plotIndex
            ? {
                plotIndex,
                cropId,
                plantedDay: prev.day,
                growthDays: 0,
                lastWateredDay: 0,
                fertilized: false,
              }
            : p
        );
        const nextMoney = prev.money - crop.seedCost;
        return {
          ...prev,
          money: nextMoney,
          garden: { ...garden, plots: nextPlots },
          finances: {
            ...prev.finances,
            groceryExpenses: prev.finances.groceryExpenses + crop.seedCost,
            savings: nextMoney,
          },
        };
      });
    },
    [showToast]
  );

  const handleWaterGardenPlot = useCallback(
    (plotIndex: number) => {
      sound.playWaterPour();
      setGameState((prev) => {
        const garden = prev.garden ?? createInitialGardenState();
        const target = garden.plots[plotIndex];
        if (!target) return prev;
        const res = waterSinglePlot(target, prev.day);
        if (!res.didWater) return prev;
        const crop = getGardenCrop(res.plot.cropId);
        const nextPlots = garden.plots.map((p) =>
          p.plotIndex === plotIndex ? res.plot : p
        );

        let completedToday = prev.completedTasksToday;
        let nextMoney = prev.money;
        let nextXp = prev.xp + 4;
        let nextHappy = Math.min(100, prev.happiness + 1);
        let nextChallenges = prev.weeklyChallenges;
        let nextAchievements = prev.achievements;
        let choreBonusMsg = '';

        const waterTask = DAILY_TASKS.find((t) => t.id === 'water_garden');
        const nextUndone = visibleTasks.find((t) => !prev.completedTasksToday.includes(t.id));
        if (waterTask && nextUndone?.id === 'water_garden') {
          completedToday = [...prev.completedTasksToday, 'water_garden'];
          nextMoney += waterTask.rewardCoins;
          nextXp += waterTask.rewardXp;
          nextHappy = Math.min(100, prev.happiness + waterTask.rewardHappiness);
          nextChallenges = prev.weeklyChallenges.map((c) =>
            c.id === 'wc_tasks_10' ? { ...c, progress: c.progress + 1 } : c
          );
          nextAchievements = prev.achievements.map((a) => {
            if (a.id === 'ach_first_chore' && !a.unlocked) {
              nextMoney += a.rewardCoins;
              return { ...a, unlocked: true };
            }
            return a;
          });
          choreBonusMsg = ` · Water Garden Task Done (+$${waterTask.rewardCoins})!`;
        }

        const remainStr = formatRemainingGrowthTime(res.plot);
        showToast(
          `Watered ${crop?.name ?? 'bed'}! Soil moist — ${remainStr}${choreBonusMsg}`
        );

        return {
          ...prev,
          money: nextMoney,
          xp: nextXp,
          happiness: nextHappy,
          completedTasksToday: completedToday,
          garden: { ...garden, plots: nextPlots },
          weeklyChallenges: nextChallenges,
          achievements: nextAchievements,
          finances: {
            ...prev.finances,
            totalEarned: prev.finances.totalEarned + (nextMoney - prev.money),
            savings: nextMoney,
          },
        };
      });
    },
    [visibleTasks, showToast]
  );

  const handleWaterAllGardenPlots = useCallback(() => {
    sound.playWaterPour();
    setGameState((prev) => {
      const garden = prev.garden ?? createInitialGardenState();
      const { garden: nextGarden, wateredCount } = waterAllPlots(garden, prev.day);
      if (wateredCount === 0) return prev;

      let completedToday = prev.completedTasksToday;
      let nextMoney = prev.money;
      let nextXp = prev.xp + wateredCount * 4;
      let nextHappy = Math.min(100, prev.happiness + wateredCount);
      let nextChallenges = prev.weeklyChallenges;
      let nextAchievements = prev.achievements;
      let choreBonusMsg = '';

      const waterTask = DAILY_TASKS.find((t) => t.id === 'water_garden');
      const nextUndone = visibleTasks.find((t) => !prev.completedTasksToday.includes(t.id));
      if (waterTask && nextUndone?.id === 'water_garden') {
        completedToday = [...prev.completedTasksToday, 'water_garden'];
        nextMoney += waterTask.rewardCoins;
        nextXp += waterTask.rewardXp;
        nextHappy = Math.min(100, prev.happiness + waterTask.rewardHappiness);
        nextChallenges = prev.weeklyChallenges.map((c) =>
          c.id === 'wc_tasks_10' ? { ...c, progress: c.progress + 1 } : c
        );
        nextAchievements = prev.achievements.map((a) => {
          if (a.id === 'ach_first_chore' && !a.unlocked) {
            nextMoney += a.rewardCoins;
            return { ...a, unlocked: true };
          }
          return a;
        });
        choreBonusMsg = ` + Daily Task (+$${waterTask.rewardCoins})`;
      }

      showToast(`Watered ${wateredCount} garden ${wateredCount === 1 ? 'bed' : 'beds'} — growing steadily today!${choreBonusMsg}`);
      return {
        ...prev,
        money: nextMoney,
        xp: nextXp,
        happiness: nextHappy,
        completedTasksToday: completedToday,
        garden: nextGarden,
        weeklyChallenges: nextChallenges,
        achievements: nextAchievements,
        finances: {
          ...prev.finances,
          totalEarned: prev.finances.totalEarned + (nextMoney - prev.money),
          savings: nextMoney,
        },
      };
    });
  }, [visibleTasks, showToast]);

  const handleFertilizeGardenPlot = useCallback(
    (plotIndex: number) => {
      const cur = gameStateRef.current;
      const curGarden = cur.garden ?? createInitialGardenState();
      const targetPlot = curGarden.plots[plotIndex];
      if (!targetPlot || !targetPlot.cropId || targetPlot.fertilized) return;
      if (cur.money < COMPOST_COST) {
        showToast(`Need $${COMPOST_COST} for Organic Compost.`);
        return;
      }

      sound.playSuccess();
      setGameState((prev) => {
        if (prev.money < COMPOST_COST) return prev;
        const garden = prev.garden ?? createInitialGardenState();
        const target = garden.plots[plotIndex];
        if (!target) return prev;
        const res = fertilizeSinglePlot(target);
        if (!res.didFertilize) return prev;
        const crop = getGardenCrop(res.plot.cropId);
        const nextPlots = garden.plots.map((p) =>
          p.plotIndex === plotIndex ? res.plot : p
        );
        const nextMoney = prev.money - COMPOST_COST;
        const remainStr = formatRemainingGrowthTime(res.plot);
        showToast(
          `Added Organic Compost to ${crop?.name ?? 'bed'}! +40% faster growth & bonus yield (${remainStr}).`
        );
        return {
          ...prev,
          money: nextMoney,
          xp: prev.xp + 6,
          garden: { ...garden, plots: nextPlots },
          finances: {
            ...prev.finances,
            groceryExpenses: prev.finances.groceryExpenses + COMPOST_COST,
            savings: nextMoney,
          },
        };
      });
    },
    [showToast]
  );

  const handleHarvestGardenPlots = useCallback(
    (plotIndices: number[]) => {
      setGameState((prev) => {
        const garden = prev.garden ?? createInitialGardenState();
        let veggiesGain = 0;
        let fruitsGain = 0;
        let coinsGain = 0;
        let xpGain = 0;
        let happyGain = 0;
        let harvestedCount = 0;
        let flowersCount = 0;

        const nextPlots = garden.plots.map((plot) => {
          if (!plotIndices.includes(plot.plotIndex)) return plot;
          const crop = getGardenCrop(plot.cropId);
          if (!crop || !isPlotMature(plot)) return plot;
          const yieldInfo = getPlotHarvestYield(plot);
          harvestedCount += 1;
          if (crop.yieldGroceryId === 'vegetables') veggiesGain += yieldInfo.groceryAmount;
          if (crop.yieldGroceryId === 'fruits') fruitsGain += yieldInfo.groceryAmount;
          if (crop.kind === 'flower') flowersCount += 1;
          coinsGain += yieldInfo.coins;
          xpGain += yieldInfo.xp;
          happyGain += yieldInfo.happiness;
          return {
            plotIndex: plot.plotIndex,
            cropId: null,
            plantedDay: 0,
            growthDays: 0,
            lastWateredDay: 0,
            fertilized: false,
          };
        });

        if (harvestedCount === 0) return prev;

        const totalHarvested = garden.totalHarvested + harvestedCount;
        let nextMoney = prev.money + coinsGain;
        const nextAchievements = prev.achievements.map((a) => {
          if (a.id === 'ach_green_thumb' && totalHarvested >= 3 && !a.unlocked) {
            nextMoney += a.rewardCoins;
            return { ...a, unlocked: true };
          }
          return a;
        });
        const nextChallenges = prev.weeklyChallenges.map((c) =>
          c.id === 'wc_garden_harvest' ? { ...c, progress: c.progress + harvestedCount } : c
        );

        const parts: string[] = [];
        if (veggiesGain > 0) parts.push(`+${veggiesGain} Vegetables`);
        if (fruitsGain > 0) parts.push(`+${fruitsGain} Fruits`);
        if (coinsGain > 0) parts.push(`+$${coinsGain}`);
        sound.playCoin();
        showToast(`Harvested ${parts.join(' · ')} into pantry & wallet!`);

        return {
          ...prev,
          money: nextMoney,
          xp: prev.xp + xpGain,
          happiness: Math.min(100, prev.happiness + happyGain),
          groceries: {
            ...prev.groceries,
            vegetables: (prev.groceries.vegetables ?? 0) + veggiesGain,
            fruits: (prev.groceries.fruits ?? 0) + fruitsGain,
          },
          garden: {
            plots: nextPlots,
            totalHarvested,
            flowersBloomed: garden.flowersBloomed + flowersCount,
          },
          finances: {
            ...prev.finances,
            totalEarned: prev.finances.totalEarned + (nextMoney - prev.money),
            savings: nextMoney,
          },
          weeklyChallenges: nextChallenges,
          achievements: nextAchievements,
        };
      });
    },
    [showToast]
  );

  const handleClearGardenPlot = useCallback((plotIndex: number) => {
    setGameState((prev) => {
      const garden = prev.garden ?? createInitialGardenState();
      return {
        ...prev,
        garden: {
          ...garden,
          plots: garden.plots.map((p) =>
            p.plotIndex === plotIndex
              ? {
                  plotIndex,
                  cropId: null,
                  plantedDay: 0,
                  growthDays: 0,
                  lastWateredDay: 0,
                  fertilized: false,
                }
              : p
          ),
        },
      };
    });
  }, []);

  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;

  // Shopping handler (supports both game cash '$' and premium 'Diamonds')
  const handleBuyItem = useCallback(
    (item: ShopItemDef) => {
      const cur = gameStateRef.current;
      const diamondCost = item.diamondPrice ?? 0;
      const isDiamondItem = diamondCost > 0;
      const curDiamonds = Math.max(0, Math.floor(cur.diamonds ?? 0));

      if (isDiamondItem) {
        if (curDiamonds < diamondCost) return;
      } else {
        if (cur.money < item.price) return;
      }
      if (!item.consumable && cur.ownedItems.includes(item.id)) return;

      if (isDiamondItem) {
        sound.playLevelUp();
      } else {
        sound.playCoin();
      }
      const isWearable =
        item.category === 'dresses' ||
        item.category === 'shoes' ||
        item.category === 'sunglasses';
      showToast(
        item.consumable
          ? `Restocked ${item.name} (+3 in kitchen pantry)`
          : isWearable
            ? isDiamondItem
              ? `Unlocked Royal ${item.name}! Placed inside your Bedroom Daraz.`
              : `Purchased ${item.name}! Placed inside your Bedroom Daraz.`
            : `Purchased ${item.name}! Placed in ${item.roomLabel}.`
      );

      setGameState((prev) => {
        const prevDiamonds = Math.max(0, Math.floor(prev.diamonds ?? 0));
        if (isDiamondItem) {
          if (prevDiamonds < diamondCost) return prev;
        } else if (prev.money < item.price) {
          return prev;
        }
        if (!item.consumable && prev.ownedItems.includes(item.id)) return prev;

        const nextMoney = isDiamondItem ? prev.money : prev.money - item.price;
        const nextDiamonds = isDiamondItem ? prevDiamonds - diamondCost : prevDiamonds;
        const groceries = { ...prev.groceries };
        const ownedItems = item.consumable ? prev.ownedItems : [...prev.ownedItems, item.id];
        const pets = {
          fish: { ...prev.pets.fish },
          cat: { ...prev.pets.cat },
          dog: { ...prev.pets.dog },
        };

        if (item.consumable) {
          const gId = item.id as GroceryId;
          groceries[gId] = (groceries[gId] ?? 0) + 3;
        }
        if (item.id === 'aquarium_fish' || item.id === 'aquarium_reef_royal') {
          pets.fish.owned = true;
          if (item.id === 'aquarium_reef_royal') pets.fish.name = 'Royal Reef Koi';
        }
        if (item.id === 'cat' || item.id === 'cat_persian_white') {
          pets.cat.owned = true;
          if (item.id === 'cat_persian_white' && !prev.ownedItems.includes('cat')) {
            pets.cat.name = 'Snowy (Persian)';
          }
        }
        if (item.id === 'dog' || item.id === 'dog_fluffy_pom') {
          pets.dog.owned = true;
          if (item.id === 'dog_fluffy_pom' && !prev.ownedItems.includes('dog')) {
            pets.dog.name = 'Cloud (Pomeranian)';
          }
        }

        const isPetItem = item.category === 'pets';
        const isGrocery = item.category === 'groceries';

        let unlockedBonus = 0;
        const nextAchievements = prev.achievements.map((a) => {
          if (a.id === 'ach_pet_parent' && isPetItem && !a.unlocked) {
            unlockedBonus += a.rewardCoins;
            return { ...a, unlocked: true };
          }
          return a;
        });

        const nextChallenges = prev.weeklyChallenges.map((c) =>
          c.id === 'wc_shop_5' ? { ...c, progress: c.progress + 1 } : c
        );

        return {
          ...prev,
          money: nextMoney + unlockedBonus,
          diamonds: nextDiamonds,
          groceries,
          ownedItems,
          pets,
          equippedOutfit: prev.equippedOutfit,
          finances: {
            ...prev.finances,
            groceryExpenses: isGrocery && !isDiamondItem
              ? prev.finances.groceryExpenses + item.price
              : prev.finances.groceryExpenses,
            petExpenses: isPetItem && !isDiamondItem
              ? prev.finances.petExpenses + item.price
              : prev.finances.petExpenses,
            shoppingExpenses:
              !isGrocery && !isPetItem && !isDiamondItem
                ? prev.finances.shoppingExpenses + item.price
                : prev.finances.shoppingExpenses,
            savings: nextMoney + unlockedBonus,
          },
          achievements: nextAchievements,
          weeklyChallenges: nextChallenges,
          tutorialStep: prev.tutorialStep === 2 ? 3 : prev.tutorialStep,
        };
      });
    },
    [showToast]
  );

  // House upgrade handler
  const handleUpgradeHouse = useCallback(
    (targetLevel: HouseLevel) => {
      const lvlDef = HOUSE_LEVELS[targetLevel - 1];
      if (!lvlDef) return;
      setGameState((prev) => {
        if (prev.level + 1 !== targetLevel || prev.money < lvlDef.upgradeCost) return prev;
        sound.playLevelUp();
        let nextMoney = prev.money - lvlDef.upgradeCost;

        const nextAchievements = prev.achievements.map((a) => {
          if (a.id === 'ach_level2' && targetLevel >= 2 && !a.unlocked) {
            nextMoney += a.rewardCoins;
            return { ...a, unlocked: true };
          }
          if (a.id === 'ach_millionaire' && targetLevel === 5 && !a.unlocked) {
            nextMoney += a.rewardCoins;
            return { ...a, unlocked: true };
          }
          return a;
        });

        showToast(`Congratulations! Welcome to Level ${targetLevel}: ${lvlDef.name}!`);
        return {
          ...prev,
          level: targetLevel,
          money: nextMoney,
          xp: prev.xp + 200,
          happiness: 100,
          finances: {
            ...prev.finances,
            dailySalaryRate:
              lvlDef.dailySalaryBase +
              (prev.ownedItems.includes('car') ? 20 : 0) +
              (prev.umesh.packedTiffin ? 15 : 0) +
              getUmeshCareerInfo(prev.umesh.officeLevel ?? 1).dailySalaryBonus,
            upgradeCosts: prev.finances.upgradeCosts + lvlDef.upgradeCost,
            savings: nextMoney,
          },
          achievements: nextAchievements,
          tutorialStep: 5,
        };
      });
      setActiveModal(null);
    },
    [showToast]
  );

  const handleCarePet = useCallback(
    (petKey: PetType, action: 'feed' | 'play' | 'clean') => {
      setGameState((prev) => {
        if (action === 'feed' && prev.money < 5) {
          showToast('Need $5 for pet treats!');
          return prev;
        }
        if (petKey === 'cat') sound.playMeow();
        else if (petKey === 'dog') sound.playBark();
        else sound.playSplash();

        const pet = prev.pets[petKey];
        const updated = {
          ...pet,
          hunger: action === 'feed' ? 100 : pet.hunger,
          happiness: action === 'play' ? 100 : Math.min(100, pet.happiness + 10),
          cleanliness: action === 'clean' ? 100 : pet.cleanliness,
        };
        const cost = action === 'feed' ? 5 : 0;
        return {
          ...prev,
          money: prev.money - cost,
          happiness: Math.min(100, prev.happiness + 4),
          xp: prev.xp + 10,
          pets: { ...prev.pets, [petKey]: updated },
          finances: {
            ...prev.finances,
            petExpenses: prev.finances.petExpenses + cost,
            savings: prev.money - cost,
          },
        };
      });
    },
    [showToast]
  );

  const handleClaimChallenge = useCallback(
    (challengeId: string) => {
      setGameState((prev) => {
        const ch = prev.weeklyChallenges.find((c) => c.id === challengeId);
        if (!ch || ch.claimed || ch.progress < ch.target) return prev;
        sound.playLevelUp();
        showToast(`Challenge Claimed! +$${ch.rewardCoins} & +${ch.rewardXp} XP`);
        return {
          ...prev,
          money: prev.money + ch.rewardCoins,
          xp: prev.xp + ch.rewardXp,
          finances: {
            ...prev.finances,
            totalEarned: prev.finances.totalEarned + ch.rewardCoins,
            savings: prev.money + ch.rewardCoins,
          },
          weeklyChallenges: prev.weeklyChallenges.map((c) =>
            c.id === challengeId ? { ...c, claimed: true } : c
          ),
        };
      });
    },
    [showToast]
  );

  const handleGuideToTask = (taskId: TaskId) => {
    const task = DAILY_TASKS.find((t) => t.id === taskId);
    if (!task) return;
    const isAnytimeTv = taskId === 'watch_tv';
    if (!isAnytimeTv && gameState.completedTasksToday.includes(taskId)) {
      sound.playTap();
      showToast(`"${task.title}" is already completed today!`);
      return;
    }
    if (!isAnytimeTv && activeSequentialTask && taskId !== activeSequentialTask.id) {
      sound.playTap();
      showToast(`Locked! Complete "${activeSequentialTask.title}" first.`);
      return;
    }
    const targetRoom = getRoomForStation(task.stationId);
    const stations = getInteractiveStations(
      gameState.level,
      gameState.ownedItems,
      gameState.umesh.location === 'office',
      targetRoom,
      doorsOpen
    );
    const st = stations.find((s) => s.id === task.stationId);
    if (st) {
      sound.playTap();
      autoWalkTargetRef.current = { x: st.x, z: st.z, targetRoom };
      setHighlightStationId(st.id);
      if (gameState.tutorialStep === 0) {
        setGameState((p) => ({ ...p, tutorialStep: 1 }));
      }
      showToast(`Guiding Purnima to ${st.label}`);
    }
  };

  const handleRoomChange = useCallback((room: RoomId, doors: RoomDoorsState) => {
    setCurrentRoom(room);
    setDoorsOpen(doors);
  }, []);

  const currentWeather = computeWeatherFromState(
    gameState.timeMinutes,
    gameState.weatherMode,
    gameState.day
  );

  // Natural rainwater automatically hydrates growing outdoor garden beds each rainy day
  useEffect(() => {
    if (!gameState.started || currentWeather !== 'rainy') return;
    const garden = gameState.garden ?? createInitialGardenState();
    const needsRainHydration = garden.plots.some(
      (p) => p.cropId !== null && !isPlotMature(p) && p.lastWateredDay < gameState.day
    );
    if (!needsRainHydration) return;
    setGameState((prev) => {
      const prevGarden = prev.garden ?? createInitialGardenState();
      const { garden: hydratedGarden, wateredCount } = waterAllPlots(prevGarden, prev.day);
      if (wateredCount === 0) return prev;
      return { ...prev, garden: hydratedGarden };
    });
  }, [gameState.started, gameState.day, gameState.garden, currentWeather]);

  const currentLevelDef = HOUSE_LEVELS[gameState.level - 1];
  const savedHudLayout = useMemo(
    () => buildHudLayoutFromSettings(gameState.settings),
    [gameState.settings]
  );
  const activeHudLayout = customizingHud && hudDraft ? hudDraft : savedHudLayout;
  const joystickColor = customizingHud
    ? joyExtraDraft.joystickColor
    : gameState.settings.joystickColor ?? 'amber';
  const joystickSensitivity = customizingHud
    ? joyExtraDraft.joystickSensitivity
    : gameState.settings.joystickSensitivity ?? 1;

  const handleOpenHudCustomizer = useCallback(() => {
    const base = cloneHudLayout(buildHudLayoutFromSettings(gameState.settings));
    if (!base.camera.freePos && cameraSlotRef.current) {
      const rect = cameraSlotRef.current.getBoundingClientRect();
      if (rect.width > 0 && window.innerWidth > 0 && window.innerHeight > 0) {
        base.camera.xPct = snapPct(((rect.left + rect.width / 2) / window.innerWidth) * 100, 6, 94);
        base.camera.yPct = snapPct(((rect.top + rect.height / 2) / window.innerHeight) * 100, 8, 94);
      }
    }
    returnToTitleAfterHudRef.current = showTitleScreen;
    setHudDraft(base);
    setJoyExtraDraft({
      joystickSensitivity: gameState.settings.joystickSensitivity ?? 1,
      joystickColor: gameState.settings.joystickColor ?? 'amber',
    });
    setSelectedHudBtn('joystick');
    setEditorDockTop(true);
    setEditorCollapsed(false);
    setActiveModal(null);
    setShowTitleScreen(false);
    setWorldMounted(true);
    setCustomizingHud(true);
  }, [gameState.settings, showTitleScreen]);

  const handleSaveHudCustomizer = useCallback(() => {
    if (hudDraft) {
      setGameState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          joystickScale: hudDraft.joystick.scale,
          joystickOpacity: hudDraft.joystick.opacity,
          joystickSide: hudDraft.joystick.xPct > 50 ? 'right' : 'left',
          joystickSensitivity: joyExtraDraft.joystickSensitivity,
          joystickColor: joyExtraDraft.joystickColor,
          joystickCustomized: true,
          actionButtonsScale: hudDraft.interact.scale,
          actionButtonsOpacity: hudDraft.interact.opacity,
          shortcutsVisible: hudDraft.shortcuts.visible,
          shortcutsScale: hudDraft.shortcuts.scale,
          drivePedalsScale: hudDraft.gas.scale,
          hudLayout: cloneHudLayout(hudDraft),
        },
      }));
      showToast('All HUD button positions & sizes saved!');
    }
    setCustomizingHud(false);
    setHudDraft(null);
    if (returnToTitleAfterHudRef.current && !gameState.started) {
      setWorldMounted(false);
      setShowTitleScreen(true);
    }
  }, [hudDraft, joyExtraDraft, gameState.started, showToast]);

  const handleCancelHudCustomizer = useCallback(() => {
    setCustomizingHud(false);
    setHudDraft(null);
    if (returnToTitleAfterHudRef.current && !gameState.started) {
      setWorldMounted(false);
      setShowTitleScreen(true);
    }
  }, [gameState.started]);

  const getHudDragHandlers = (id: HudButtonId) => {
    if (!customizingHud) return {};
    return {
      onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
        e.stopPropagation();
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        setSelectedHudBtn(id);
        const cur = hudDraft?.[id] ?? activeHudLayout[id];
        hudDragRef.current = {
          id,
          pointerId: e.pointerId,
          startClientX: e.clientX,
          startClientY: e.clientY,
          origXPct: cur.xPct,
          origYPct: cur.yPct,
        };
      },
      onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
        const drag = hudDragRef.current;
        if (!drag || drag.id !== id || drag.pointerId !== e.pointerId) return;
        e.stopPropagation();
        const vw = Math.max(320, window.innerWidth);
        const vh = Math.max(320, window.innerHeight);
        const dxPct = ((e.clientX - drag.startClientX) / vw) * 100;
        const dyPct = ((e.clientY - drag.startClientY) / vh) * 100;
        const minX = id === 'shortcuts' ? 16 : 6;
        const maxX = id === 'shortcuts' ? 84 : 94;
        const nextX = snapPct(drag.origXPct + dxPct, minX, maxX);
        const nextY = snapPct(drag.origYPct + dyPct, 8, 94);
        setHudDraft((prev) =>
          prev
            ? {
                ...prev,
                [id]: { ...prev[id], xPct: nextX, yPct: nextY, freePos: true },
              }
            : prev
        );
      },
      onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => {
        const drag = hudDragRef.current;
        if (!drag || drag.id !== id || drag.pointerId !== e.pointerId) return;
        e.stopPropagation();
        hudDragRef.current = null;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      },
      onPointerCancel: () => {
        hudDragRef.current = null;
      },
    };
  };

  const getEditHighlightCls = (id: HudButtonId, cfg: HudButtonConfig, pill = false) => {
    if (!customizingHud) return '';
    const isSel = selectedHudBtn === id;
    const shape = pill ? 'rounded-full' : 'rounded-2xl';
    const hiddenCls = cfg.visible === false ? 'opacity-40' : '';
    return `${shape} ${hiddenCls} cursor-grab active:cursor-grabbing touch-none select-none ${
      isSel
        ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-slate-950/70 shadow-[0_0_18px_rgba(251,191,36,0.55)]'
        : 'ring-1 ring-dashed ring-white/65 hover:ring-amber-300'
    }`;
  };

  const nearStationLocked = Boolean(
    nearStation?.taskId &&
      nearStation.id !== 'sofa_tv' &&
      nearStation.id !== 'garden_bed' &&
      activeSequentialTask &&
      activeSequentialTask.stationId !== nearStation.id
  );

  const effectiveSettings = useMemo(
    () =>
      customizingHud
        ? {
            ...gameState.settings,
            joystickSensitivity: joyExtraDraft.joystickSensitivity,
            joystickColor: joyExtraDraft.joystickColor,
          }
        : gameState.settings,
    [customizingHud, gameState.settings, joyExtraDraft]
  );

  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden bg-slate-950 select-none">
      {/* 3D Interactive World (mounted only after Play/New Game so Title Screen opens immediately without blocking) */}
      {(worldMounted || customizingHud) && (
        <GameScene
          key={sceneMountKey}
          gameState={
            customizingHud ? { ...gameState, settings: effectiveSettings } : gameState
          }
          joystickRef={joystickRef}
          jumpTriggerRef={jumpTriggerRef}
          autoWalkTargetRef={autoWalkTargetRef}
          roomCommandRef={roomCommandRef}
          vehicleCommandRef={vehicleCommandRef}
          vehicleControlInputRef={vehicleControlInputRef}
          brushBurstRef={brushBurstRef}
          pasteProgressRef={pasteProgressRef}
          liveStepCountRef={liveStepCountRef}
          liveChoreKindRef={liveChoreKindRef}
          cameraZoomCmdRef={cameraZoomCmdRef}
          capturePhotoTriggerRef={capturePhotoTriggerRef}
          remoteBubbleRef={remoteBubbleRef}
          activeAction={activeAction}
          highlightStationId={highlightStationId}
          wardrobeOpen={activeModal === 'wardrobe'}
          isPaused={
            showTitleScreen ||
            loadingOverlay.visible ||
            activeModal !== null ||
            activeMiniGame !== null ||
            chatTarget !== null ||
            largeMapOpen ||
            customizingHud
          }
          onNearStationChange={setNearStation}
          onRoomChange={handleRoomChange}
          onInteractKey={handleInteractPress}
          minimapChannel={minimapChannel}
          onDrivingChange={setDrivingInfo}
          onWorldToast={showToast}
          onUmeshDeliverSalary={handleUmeshDeliverSalary}
          onPoliceFine={(fineAmount) => {
            setGameState((prev) => ({
              ...prev,
              money: Math.max(0, prev.money - fineAmount),
              happiness: Math.max(0, prev.happiness - 6),
            }));
          }}
          onPhotoCaptured={handlePhotoCaptured}
          onLoadProgress={(progress, stage) => {
            setLoadingOverlay((prev) =>
              prev.visible
                ? { ...prev, progress: Math.max(prev.progress, progress), stage }
                : prev
            );
          }}
          onSceneReady={finishLoadingScreen}
        />
      )}

      {cameraFlash && (
        <div className="pointer-events-none fixed inset-0 z-[70] bg-white/75 transition-opacity duration-150" />
      )}

      {/* TOP HUD BAR (Left: Level/Clock/Weather | Right: Money/Happiness/XP) */}
      {!showTitleScreen && !loadingOverlay.visible && !photoCameraMode && activeMiniGame !== 'umesh_office' && (
      <div
        className={`pointer-events-none fixed top-0 inset-x-0 z-20 p-2 pt-[max(0.5rem,env(safe-area-inset-top))] sm:p-4 flex items-start justify-between gap-1.5 sm:gap-2 transition-opacity ${
          customizingHud ? 'opacity-35' : ''
        }`}
      >
        {/* Top-Left Status Card */}
        <div className={`flex flex-col gap-1.5 min-w-0 flex-1 max-w-[218px] sm:max-w-[300px] ${customizingHud ? 'pointer-events-none' : 'pointer-events-auto'}`}>
          <div className="relative rounded-xl sm:rounded-2xl bg-slate-900/85 border border-white/15 px-1.5 py-1.5 sm:px-3 sm:py-2 text-white shadow-lg flex flex-col gap-1 sm:gap-1.5">
            <div className="flex items-center gap-1 sm:gap-2 min-w-0 overflow-hidden">
              <button
                onClick={() => {
                  sound.playTap();
                  setActiveModal('main_menu');
                }}
                aria-label="Pause and Main Menu"
                className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-orange-500 hover:bg-orange-600 flex items-center justify-center text-white shrink-0 active:scale-95 transition"
              >
                <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <div className="min-w-0 flex-1 overflow-hidden">
                <div className="flex items-center gap-1 text-[10px] sm:text-xs font-display font-bold text-amber-300 whitespace-nowrap overflow-hidden">
                  <span className="shrink-0">Lv.{gameState.level}</span>
                  <span className="shrink-0">·</span>
                  <span className="truncate">{currentLevelDef.name}</span>
                </div>
                <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-mono-num text-slate-200 whitespace-nowrap overflow-hidden">
                  <span className="shrink-0">D{gameState.day}</span>
                  <span className="shrink-0">·</span>
                  <span className="truncate">{formatGameClock(gameState.timeMinutes)}</span>
                  <span className="shrink-0">·</span>
                  <button
                    onClick={() => {
                      sound.playTap();
                      setGameState((p) => ({
                        ...p,
                        weatherMode:
                          p.weatherMode === 'auto'
                            ? 'sunny'
                            : p.weatherMode === 'sunny'
                              ? 'rainy'
                              : p.weatherMode === 'rainy'
                                ? 'snowy'
                                : 'auto',
                      }));
                    }}
                    className={`inline-flex items-center gap-1 shrink-0 ${
                      currentWeather === 'snowy'
                        ? 'text-white hover:text-sky-100'
                        : 'text-sky-300 hover:text-sky-200'
                    }`}
                    title="Cycle Weather Mode (Auto / Sunny / Rainy / Snow)"
                  >
                    {currentWeather === 'snowy' ? (
                      <Snowflake className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white" />
                    ) : currentWeather === 'rainy' ? (
                      <CloudRain className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    ) : currentWeather === 'night' ? (
                      <Moon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    ) : currentWeather === 'sunset' ? (
                      <Sunrise className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-orange-300" />
                    ) : (
                      <Sun className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-yellow-300" />
                    )}
                    <span className="hidden sm:inline capitalize">{currentWeather === 'snowy' ? 'Snow' : currentWeather}</span>
                  </button>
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
                  setGameState((p) => ({
                    ...p,
                    settings: { ...p.settings, soundEnabled: nextSound },
                  }));
                }}
                aria-label={gameState.settings.soundEnabled ? 'Mute Sound' : 'Unmute Sound'}
                title={gameState.settings.soundEnabled ? 'Sound On' : 'Sound Off'}
                className="p-1 sm:p-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-sky-300 shrink-0 active:scale-95 transition"
              >
                {gameState.settings.soundEnabled ? (
                  <Volume2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                ) : (
                  <VolumeX className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400" />
                )}
              </button>
              <button
                onClick={() => {
                  const nextMusic = !(gameState.settings.musicEnabled ?? true);
                  sound.unlockAudio(true);
                  sound.syncMusicSettings(
                    gameState.settings.soundEnabled,
                    nextMusic,
                    gameState.settings.soundVolume ?? 0.9,
                    gameState.settings.musicVolume ?? 0.8
                  );
                  sound.playTap();
                  setGameState((p) => ({
                    ...p,
                    settings: { ...p.settings, musicEnabled: nextMusic },
                  }));
                }}
                aria-label={(gameState.settings.musicEnabled ?? true) ? 'Mute Background Music' : 'Enable Background Music'}
                title={(gameState.settings.musicEnabled ?? true) ? 'Music On' : 'Music Off'}
                className={`p-1 sm:p-1.5 rounded-lg border shrink-0 active:scale-95 transition ${
                  (gameState.settings.musicEnabled ?? true) && (gameState.settings.musicVolume ?? 0.8) > 0
                    ? 'bg-emerald-500/20 hover:bg-emerald-500/30 border-emerald-300/40 text-emerald-300'
                    : 'bg-white/10 hover:bg-white/20 border-white/15 text-slate-400'
                }`}
              >
                <Music className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>
              <button
                onClick={() => {
                  sound.playTap();
                  setGameState((p) => {
                    const nextSpeed: 1 | 2 | 4 =
                      p.settings.daySpeed === 1 ? 2 : p.settings.daySpeed === 2 ? 4 : 1;
                    return {
                      ...p,
                      settings: { ...p.settings, daySpeed: nextSpeed },
                    };
                  });
                }}
                aria-label="Cycle Time Speed"
                title="Cycle Day Speed (1x / 2x / 4x)"
                className="px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[10px] sm:text-[11px] font-mono-num font-bold text-amber-200 shrink-0 active:scale-95 transition"
              >
                {gameState.settings.daySpeed}x
              </button>
            </div>
            <div className="flex sm:hidden items-center justify-between gap-1.5 px-0.5 pt-0.5 text-[10px] font-mono-num text-slate-200 min-w-0 overflow-hidden">
              <div className="flex items-center gap-1 min-w-0 whitespace-nowrap">
                <span className="shrink-0 font-semibold text-slate-100">D{gameState.day}</span>
                <span className="shrink-0 text-white/30">·</span>
                <span className="truncate">{formatGameClock(gameState.timeMinutes)}</span>
              </div>
              <button
                onClick={() => {
                  sound.playTap();
                  setGameState((p) => ({
                    ...p,
                    weatherMode:
                      p.weatherMode === 'auto'
                        ? 'sunny'
                        : p.weatherMode === 'sunny'
                          ? 'rainy'
                          : p.weatherMode === 'rainy'
                            ? 'snowy'
                            : 'auto',
                  }));
                }}
                className={`inline-flex items-center gap-1 shrink-0 whitespace-nowrap ${
                  currentWeather === 'snowy'
                    ? 'text-white hover:text-sky-100'
                    : 'text-sky-300 hover:text-sky-200'
                }`}
                title="Cycle Weather Mode (Auto / Sunny / Rainy / Snow)"
              >
                {currentWeather === 'snowy' ? (
                  <Snowflake className="w-3 h-3 text-white" />
                ) : currentWeather === 'rainy' ? (
                  <CloudRain className="w-3 h-3" />
                ) : currentWeather === 'night' ? (
                  <Moon className="w-3 h-3" />
                ) : currentWeather === 'sunset' ? (
                  <Sunrise className="w-3 h-3 text-orange-300" />
                ) : (
                  <Sun className="w-3 h-3 text-yellow-300" />
                )}
                <span className="capitalize">{currentWeather === 'snowy' ? 'Snow' : currentWeather}</span>
              </button>
            </div>
            <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-white/10 text-[10px] sm:text-[11px] min-w-0">
              <span className="text-sky-300 truncate">
                {activePair.partner.name} Lv.{gameState.umesh.officeLevel ?? 1}:{' '}
                <span className="text-slate-100">{gameState.umesh.currentActivity}</span>
              </span>
              <div className="flex items-center gap-1 shrink-0">
                {gameState.umesh.pendingSalary > 0 && (
                  <span className="font-mono-num font-bold text-emerald-300">
                    +${gameState.umesh.pendingSalary}
                  </span>
                )}
                <button
                  onClick={() => {
                    sound.unlockAudio();
                    sound.playTap();
                    setChatTarget({
                      ...UMESH_CHAT_TARGET,
                      speakerName: activePair.partner.name,
                      shortLabel: `${activePair.partner.name} (${activePair.partner.gender === 'girl' ? 'Office Partner' : 'Husband'})`,
                    });
                  }}
                  aria-label={`Talk with ${activePair.partner.name}`}
                  title={`Talk with ${activePair.partner.name} (AI Voice)`}
                  className="px-1.5 py-0.5 rounded-md bg-sky-500/25 hover:bg-sky-500/40 border border-sky-400/40 text-sky-200 font-bold inline-flex items-center gap-1 active:scale-95 transition"
                >
                  <MessageCircle className="w-3 h-3" />
                  <span>Talk</span>
                </button>
              </div>
            </div>
            <WeatherForecastWidget
              currentDay={gameState.day}
              currentWeather={currentWeather}
              weatherMode={gameState.weatherMode}
              onWeatherModeChange={(mode) => {
                setGameState((p) => ({ ...p, weatherMode: mode }));
                showToast(
                  mode === 'auto'
                    ? 'Weather set to Auto forecast cycle'
                    : mode === 'snowy'
                      ? 'Weather locked to Full White Snowfall!'
                      : mode === 'rainy'
                        ? 'Weather locked to Rainy'
                        : 'Weather locked to Sunny'
                );
              }}
            />
          </div>

          {/* Left Collapsible Daily Task List */}
          <div className="w-full sm:w-64 rounded-xl sm:rounded-2xl bg-slate-900/85 border border-white/15 text-white shadow-lg overflow-hidden">
            <button
              onClick={() => {
                sound.playTap();
                setTasksExpanded((e) => !e);
              }}
              className="w-full px-2 sm:px-3 py-1.5 sm:py-2 flex items-center justify-between text-[11px] sm:text-xs font-bold hover:bg-white/5 min-h-[32px] sm:min-h-[40px]"
            >
              <span className="flex items-center gap-1.5 min-w-0">
                <ListChecks className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" />
                <span className="truncate">
                  Tasks ({gameState.completedTasksToday.length}/{visibleTasks.length})
                </span>
              </span>
              {tasksExpanded ? (
                <ChevronUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-300 shrink-0" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-300 shrink-0" />
              )}
            </button>

            {!tasksExpanded && nextRecommendedTask && (
              <button
                onClick={() => handleGuideToTask(nextRecommendedTask.id)}
                className="w-full px-2 sm:px-3 py-1.5 sm:py-2 border-t border-white/10 text-left hover:bg-white/10 flex items-center justify-between gap-1.5 text-[10px] sm:text-[11px]"
              >
                <div className="truncate min-w-0">
                  <span className="text-amber-300 font-semibold">
                    {nextRecommendedTask.timeLabel}
                  </span>{' '}
                  <span className="text-slate-100">{nextRecommendedTask.title}</span>
                </div>
                <Compass className="w-3.5 h-3.5 text-sky-300 shrink-0" />
              </button>
            )}

            {tasksExpanded && (
              <div className="max-h-40 sm:max-h-52 overflow-y-auto game-scroll border-t border-white/10 divide-y divide-white/10">
                {visibleTasks.map((task) => {
                  const done = gameState.completedTasksToday.includes(task.id);
                  const isAnytime = task.id === 'watch_tv';
                  const isActive = (!done && activeSequentialTask?.id === task.id) || isAnytime;
                  const isLocked = !done && !isActive;
                  return (
                    <button
                      key={task.id}
                      onClick={() => handleGuideToTask(task.id)}
                      className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-left text-[10px] sm:text-[11px] flex items-center justify-between gap-2 ${
                        done && !isAnytime
                          ? 'opacity-55 line-through'
                          : isActive
                            ? 'bg-amber-500/20 hover:bg-amber-500/30'
                            : 'opacity-50 hover:bg-white/5'
                      }`}
                    >
                      <span className="truncate flex items-center gap-1 min-w-0">
                        {done && <Check className="w-3 h-3 text-emerald-400 shrink-0" />}
                        {isLocked && <Lock className="w-3 h-3 text-slate-400 shrink-0" />}
                        {isActive && !done && <Compass className="w-3 h-3 text-amber-300 shrink-0" />}
                        <span className="truncate">
                          <strong className="text-amber-300">
                            {isAnytime ? 'Anytime' : task.timeLabel}
                          </strong>{' '}
                          · {task.title}
                        </span>
                      </span>
                      <span className="font-mono-num text-emerald-300 shrink-0">
                        +${task.rewardCoins}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Top-Right Stats & Minimap */}
        <div className={`flex flex-col items-end gap-1.5 sm:gap-2 shrink-0 ${customizingHud ? 'pointer-events-none' : 'pointer-events-auto'}`}>
          <div className="flex items-center gap-1 sm:gap-3 rounded-xl sm:rounded-2xl bg-slate-900/85 border border-white/15 px-2 py-1 sm:px-3 sm:py-2 text-white shadow-lg">
            <button
              onClick={() => setActiveModal('finances')}
              className="flex items-center gap-1 font-mono-num text-[10px] sm:text-sm font-bold text-emerald-400 whitespace-nowrap"
            >
              <Coins className="w-3 h-3 sm:w-4 sm:h-4" />
              <span>${gameState.money.toLocaleString()}</span>
            </button>
            <span className="text-white/25 text-[10px]">|</span>
            <button
              onClick={() => {
                sound.playTap();
                setRequestedShopTab({ tab: 'diamonds', nonce: Date.now() });
                setActiveModal('shop');
              }}
              title="Diamonds — View Full Details & Top Up"
              className="flex items-center gap-0.5 sm:gap-1 font-mono-num text-[10px] sm:text-sm font-bold text-fuchsia-300 hover:text-fuchsia-200 whitespace-nowrap active:scale-95 transition"
            >
              <RealDiamondIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" sparkle />
              <span>{Math.max(0, Math.floor(gameState.diamonds ?? 0)).toLocaleString()}</span>
            </button>
            <span className="text-white/25 text-[10px]">|</span>
            <div className="flex items-center gap-0.5 sm:gap-1 font-mono-num text-[10px] sm:text-xs font-bold text-rose-400 whitespace-nowrap">
              <Heart className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span>{gameState.happiness}%</span>
            </div>
            <span className="hidden sm:inline text-white/25">|</span>
            <div className="hidden sm:flex items-center gap-1 font-mono-num text-xs font-bold text-amber-300 whitespace-nowrap">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{gameState.xp} XP</span>
            </div>
            <span className="text-white/25 text-[10px]">|</span>
            <button
              type="button"
              onClick={() => {
                sound.playTap();
                setActiveModal('online');
              }}
              title="Open Online Valley Hub, Chat & Leaderboard"
              className="relative flex items-center gap-1 font-display text-[10px] sm:text-xs font-bold text-emerald-300 hover:text-emerald-200 whitespace-nowrap active:scale-95 transition"
            >
              <Globe className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span>{wsStatus === 'connected' ? `${onlineCount}` : 'Online'}</span>
              {unclaimedGiftsCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-rose-500 ring-1 ring-white" />
              )}
            </button>
          </div>

          <div className="flex flex-col items-end gap-1.5 sm:gap-2">
            {(gameState.settings.showMinimap ?? true) && (
              <Minimap
                level={gameState.level}
                channel={minimapChannel}
                onToggleExpanded={() => {
                  sound.playTap();
                  setLargeMapOpen(true);
                }}
              />
            )}
            {!activeHudLayout.camera.freePos && !customizingHud && activeHudLayout.camera.visible && (
              <div
                ref={cameraSlotRef}
                className={`flex items-center gap-1 rounded-xl bg-slate-900/85 border border-white/15 p-1 shadow-lg origin-top-right ${getHudScaleClass(activeHudLayout.camera.scale)} ${getHudOpacityClass(activeHudLayout.camera.opacity)}`}
              >
                <button
                  onClick={() => {
                    sound.playTap();
                    cameraZoomCmdRef.current = { delta: 0.78 };
                  }}
                  aria-label="Zoom In"
                  title="Zoom In"
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center active:scale-90 transition"
                >
                  <ZoomIn className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-300" />
                </button>
                <button
                  onClick={() => {
                    sound.playTap();
                    cameraZoomCmdRef.current = { delta: 1.28 };
                  }}
                  aria-label="Zoom Out"
                  title="Zoom Out"
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center active:scale-90 transition"
                >
                  <ZoomOut className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-300" />
                </button>
                <button
                  onClick={() => {
                    sound.playTap();
                    cameraZoomCmdRef.current = { reset: true };
                  }}
                  aria-label="Reset 360 Camera"
                  title="Reset Camera View"
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center active:scale-90 transition"
                >
                  <RotateCcw className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-300" />
                </button>
                <button
                  onClick={() => handleRequestCapture(false)}
                  aria-label="Take Photo Memory"
                  title="Snap Photo to Album"
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-amber-500/25 hover:bg-amber-500/40 text-amber-300 flex items-center justify-center active:scale-90 transition"
                >
                  <Camera className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
                <button
                  onClick={() => {
                    sound.playTap();
                    setActiveModal('settings');
                  }}
                  aria-label="Open Settings and HUD Customization"
                  title="Settings & Customize HUD"
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center active:scale-90 transition"
                >
                  <Settings className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-200" />
                </button>
              </div>
            )}
            {(currentRoom === 'bathroom' ||
              currentRoom === 'kitchen' ||
              currentRoom === 'bedroom') &&
              !activeMiniGame &&
              !activeModal && (
                <button
                  onClick={() => {
                    sound.playTap();
                    roomCommandRef.current = { type: 'exit_room', room: currentRoom };
                    showToast(`Exited ${currentRoom}`);
                  }}
                  className="px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl bg-rose-600 hover:bg-rose-700 border border-white/25 text-white text-[11px] sm:text-xs font-bold shadow-lg flex items-center gap-1 sm:gap-1.5 whitespace-nowrap active:scale-95 transition"
                >
                  <LogOut className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  <span className="capitalize">Exit {currentRoom}</span>
                </button>
              )}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  sound.playTap();
                  setQuickChatOpen((v) => !v);
                }}
                aria-label="Quick Online Chat and Emotes"
                title="Quick Online Chat & Emotes"
                className="px-2.5 py-1.5 rounded-xl bg-slate-900/85 hover:bg-slate-800 border border-emerald-400/35 text-emerald-200 text-[11px] font-bold shadow-lg flex items-center gap-1.5 active:scale-95 transition"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-300" />
                <span>Chat</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* Quick In-World Online Chat & Emotes Bar */}
      {!showTitleScreen &&
        !loadingOverlay.visible &&
        !photoCameraMode &&
        !activeModal &&
        !activeMiniGame &&
        quickChatOpen && (
          <div className="pointer-events-auto fixed top-24 right-3 sm:right-5 z-30 w-64 sm:w-72 rounded-2xl bg-slate-950/92 border border-emerald-400/40 p-2.5 text-white shadow-2xl space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-emerald-300">
              <span>Quick Valley Chat ({onlineCount} Live)</span>
              <button
                type="button"
                onClick={() => setQuickChatOpen(false)}
                className="text-slate-400 hover:text-white px-1"
              >
                ✕
              </button>
            </div>
            <div className="flex items-center gap-1 flex-wrap">
              {(
                [
                  ['namaste', '🙏 Namaste'],
                  ['wave', '👋 Hi'],
                  ['heart', '❤️ Love'],
                  ['dance', '💃 Dance'],
                ] as const
              ).map(([em, label]) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    if (multiplayerClient.sendEmote(em)) {
                      showToast(`Sent ${label} emote!`);
                    } else {
                      showToast('Reconnecting to valley server...');
                    }
                  }}
                  className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-semibold"
                >
                  {label}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const text = quickChatText.trim();
                if (!text) return;
                if (multiplayerClient.sendChat(text)) {
                  setQuickChatText('');
                  showToast(`You: ${text}`);
                } else {
                  showToast('Connecting to online room...');
                }
              }}
              className="flex items-center gap-1.5"
            >
              <input
                type="text"
                value={quickChatText}
                onChange={(e) => setQuickChatText(e.target.value)}
                placeholder="Say hi to valley..."
                maxLength={140}
                className="flex-1 min-w-0 rounded-lg bg-slate-900 border border-white/15 px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-400"
              />
              <button
                type="submit"
                className="px-2.5 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-bold"
              >
                Send
              </button>
            </form>
          </div>
        )}

      {/* Playable Tutorial Banner */}
      {!showTitleScreen && !customizingHud && !photoCameraMode && gameState.started && gameState.tutorialStep < TUTORIAL_STEPS.length && !activeModal && !activeMiniGame && (
        <div className="pointer-events-auto fixed top-24 left-1/2 -translate-x-1/2 z-20 w-[92vw] max-w-md rounded-2xl bg-amber-50 border-2 border-amber-400 px-4 py-3 shadow-xl flex items-start justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold text-orange-600">
              Tutorial Step {gameState.tutorialStep + 1} of {TUTORIAL_STEPS.length}
            </div>
            <div className="font-display font-bold text-sm text-slate-900">
              {TUTORIAL_STEPS[gameState.tutorialStep].title}
            </div>
            <p className="text-xs text-slate-700 mt-0.5">
              {TUTORIAL_STEPS[gameState.tutorialStep].body}
            </p>
          </div>
          <div className="flex flex-col gap-1 shrink-0">
            <button
              onClick={() =>
                setGameState((p) => ({ ...p, tutorialStep: p.tutorialStep + 1 }))
              }
              className="px-2.5 py-1.5 rounded-lg bg-orange-500 text-white text-[11px] font-bold"
            >
              Next
            </button>
            <button
              onClick={() => setGameState((p) => ({ ...p, tutorialStep: 5 }))}
              className="px-2.5 py-1 rounded-lg text-slate-500 text-[10px] font-semibold"
            >
              Skip
            </button>
          </div>
        </div>
      )}

      {/* Unified Speedometer, Police Alert & Vehicle/Activity Text (unobstructed above road, clear of Top HUD & Bottom Controls) */}
      {!showTitleScreen && !loadingOverlay.visible && activeMiniGame !== 'umesh_office' && (
        <div className="pointer-events-none fixed top-[196px] md:top-4 [@media(max-height:520px)]:top-3 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-1.5 w-[90vw] sm:w-auto max-w-[440px]">
          {/* Driving / Flight Speedometer & Altitude Readout */}
          {!customizingHud && drivingInfo.drivingKind && (
            <div className="rounded-xl bg-slate-950/92 border border-amber-400/60 px-3 py-1.5 text-[11px] sm:text-xs font-mono-num text-amber-200 shadow-xl flex items-center gap-1.5 whitespace-nowrap max-w-full">
              {drivingInfo.drivingKind === 'plane' || drivingInfo.drivingKind === 'helicopter' ? (
                <Plane className="w-3.5 h-3.5 text-sky-300 shrink-0" />
              ) : drivingInfo.drivingKind === 'boat' ? (
                <Compass className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
              ) : drivingInfo.drivingKind === 'car' ? (
                <Car className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              ) : (
                <Bike className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              )}
              <span className="font-bold text-white shrink-0">{drivingInfo.speedKmh} km/h</span>
              {(drivingInfo.drivingKind === 'plane' || drivingInfo.drivingKind === 'helicopter') && (
                <span className="font-bold text-sky-300 shrink-0">
                  · ALT {drivingInfo.altitudeM ?? 0}m
                </span>
              )}
              {drivingInfo.drivingLabel && (
                <span className="text-slate-300 truncate">· {drivingInfo.drivingLabel}</span>
              )}
            </div>
          )}

          {/* Police Wanted Chase Alert Banner (solid high-contrast static badge) */}
          {!customizingHud && drivingInfo.policeChasing && (
            <div className="rounded-xl bg-slate-950/95 border-2 border-rose-500 px-3 py-1 text-[11px] font-bold text-white shadow-xl flex items-center gap-1.5 whitespace-nowrap">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <span className="text-rose-200">Police Chasing!</span>
              <span className="text-sky-300 font-mono-num">
                {drivingInfo.wantedSecondsLeft ?? 0}s
              </span>
            </div>
          )}

          {/* Reward / Vehicle Boarding / Activity Text */}
          {toastMessage && (
            <div className="px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-slate-950/92 border border-amber-400/60 text-white text-xs sm:text-sm font-semibold shadow-xl text-center leading-snug break-words max-w-full">
              {toastMessage}
            </div>
          )}
        </div>
      )}

      {/* Offline Banner */}
      {!isOnline && (
        <div className="pointer-events-none fixed bottom-2 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1 text-[11px] font-semibold text-white shadow">
          <WifiOff className="w-3.5 h-3.5" />
          <span>Offline Mode — Progress Saved Locally</span>
        </div>
      )}

      {/* Touch Flight Climb / Descend Controls when Flying the Airplane or Helicopter (separated cleanly above Exit & Shortcuts) */}
      {!showTitleScreen &&
        !customizingHud &&
        activeMiniGame !== 'umesh_office' &&
        (drivingInfo.drivingKind === 'plane' || drivingInfo.drivingKind === 'helicopter') && (
        <div className="fixed right-3 sm:right-6 top-[52%] sm:top-[56%] -translate-y-1/2 z-30 flex items-center gap-3 pointer-events-auto">
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              e.currentTarget.setPointerCapture(e.pointerId);
              vehicleControlInputRef.current.descend = true;
              setDescendActive(true);
            }}
            onPointerUp={(e) => {
              e.stopPropagation();
              vehicleControlInputRef.current.descend = false;
              setDescendActive(false);
            }}
            onPointerCancel={() => {
              vehicleControlInputRef.current.descend = false;
              setDescendActive(false);
            }}
            aria-label="Descend Aircraft"
            className={`min-w-[68px] h-14 px-3 rounded-2xl border-2 font-display font-extrabold text-xs shadow-xl select-none touch-none flex flex-col items-center justify-center transition-transform ${
              descendActive
                ? 'bg-indigo-400 border-white text-slate-950 scale-95'
                : 'bg-indigo-600/95 border-indigo-200 text-white'
            }`}
          >
            <span>DN ↓</span>
            <span className="text-[9px] font-normal opacity-90">Down</span>
          </button>
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              e.currentTarget.setPointerCapture(e.pointerId);
              vehicleControlInputRef.current.climb = true;
              setClimbActive(true);
            }}
            onPointerUp={(e) => {
              e.stopPropagation();
              vehicleControlInputRef.current.climb = false;
              setClimbActive(false);
            }}
            onPointerCancel={() => {
              vehicleControlInputRef.current.climb = false;
              setClimbActive(false);
            }}
            aria-label="Climb Aircraft"
            className={`min-w-[68px] h-14 px-3 rounded-2xl border-2 font-display font-extrabold text-xs shadow-xl select-none touch-none flex flex-col items-center justify-center transition-transform ${
              climbActive
                ? 'bg-sky-300 border-white text-slate-950 scale-95'
                : 'bg-sky-500/95 border-sky-200 text-white'
            }`}
          >
            <span>UP ↑</span>
            <span className="text-[9px] font-normal opacity-90">Fly Up</span>
          </button>
        </div>
      )}

      {/* ALL INDIVIDUALLY CUSTOMIZABLE HUD BUTTONS & JOYSTICK */}
      {!showTitleScreen && activeMiniGame !== 'umesh_office' && (
        <>
          {/* 1. Virtual Movement Joystick */}
          <div
            {...getHudDragHandlers('joystick')}
            className={`fixed z-30 pointer-events-auto ${getHudPosClasses(activeHudLayout.joystick)} ${getHudOpacityClass(activeHudLayout.joystick.opacity)} ${getEditHighlightCls('joystick', activeHudLayout.joystick, true)}`}
          >
            {customizingHud && (
              <span className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-slate-950/90 border border-white/25 text-[9px] font-bold text-amber-200 whitespace-nowrap">
                Joystick
              </span>
            )}
            <div className={customizingHud ? 'pointer-events-none' : ''}>
              <VirtualJoystick
                joystickRef={joystickRef}
                scale={activeHudLayout.joystick.scale}
                opacity={1}
                color={joystickColor}
                freePositioned={true}
                disabled={customizingHud}
              />
            </div>
          </div>

          {/* 2. Shortcuts Bar (Desktop labeled bar + Mobile compact icons) */}
          {(activeHudLayout.shortcuts.visible || customizingHud) && !photoCameraMode && (
            <div
              {...getHudDragHandlers('shortcuts')}
              className={`fixed z-30 pointer-events-auto ${getHudPosClasses(activeHudLayout.shortcuts)} ${getHudOpacityClass(activeHudLayout.shortcuts.opacity)} ${getEditHighlightCls('shortcuts', activeHudLayout.shortcuts)}`}
            >
              {customizingHud && (
                <span className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-slate-950/90 border border-white/25 text-[9px] font-bold text-amber-200 whitespace-nowrap">
                  Shortcuts{!activeHudLayout.shortcuts.visible ? ' (Hidden)' : ''}
                </span>
              )}
              <div
                className={`origin-center ${getHudScaleClass(activeHudLayout.shortcuts.scale)} ${
                  customizingHud ? 'pointer-events-none' : ''
                }`}
              >
                <div className="hidden sm:flex items-center gap-1.5 p-1.5 rounded-2xl bg-slate-900/85 border border-white/15 shadow-xl">
                  <button
                    onClick={handleRequestShop}
                    className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 min-h-[40px]"
                  >
                    <ShoppingBag className="w-4 h-4 text-orange-400" />
                    <span>Shop</span>
                  </button>
                  <button
                    onClick={() => {
                      sound.playTap();
                      setActiveModal('upgrades');
                    }}
                    className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 min-h-[40px]"
                  >
                    <Home className="w-4 h-4 text-rose-400" />
                    <span>Upgrade</span>
                  </button>
                  <button
                    onClick={() => {
                      sound.playTap();
                      setActiveMiniGame('umesh_office');
                    }}
                    className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 min-h-[40px] transition"
                  >
                    <Briefcase className="w-4 h-4 text-sky-400" />
                    <span>Office</span>
                  </button>
                  <button
                    onClick={() => {
                      sound.unlockAudio();
                      sound.playTap();
                      setChatTarget(UMESH_CHAT_TARGET);
                    }}
                    className="px-3 py-2 rounded-xl bg-sky-500/25 hover:bg-sky-500/40 border border-sky-400/35 text-sky-100 text-xs font-semibold flex items-center gap-1.5 min-h-[40px]"
                  >
                    <MessageCircle className="w-4 h-4 text-sky-300" />
                    <span>AI Talk</span>
                  </button>
                  <button
                    onClick={() => {
                      sound.playTap();
                      autoWalkTargetRef.current = { x: 0.0, z: 21.8, targetRoom: 'outdoor' };
                      showToast("Walking across the road to Anu & Bikram's House...");
                    }}
                    className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 min-h-[40px]"
                  >
                    <Users className="w-4 h-4 text-emerald-400" />
                    <span>Neighbors</span>
                  </button>
                  <button
                    onClick={() => {
                      sound.playTap();
                      setActiveModal('album');
                    }}
                    className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 min-h-[40px]"
                  >
                    <Images className="w-4 h-4 text-amber-300" />
                    <span>Album</span>
                  </button>
                  <button
                    onClick={() => {
                      sound.playTap();
                      setActiveMiniGame('festival');
                    }}
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 min-h-[40px] transition ${
                      getFestivalSchedule(gameState.day).isGrandFestivalDay
                        ? 'bg-amber-500/25 hover:bg-amber-500/40 border-amber-300/60 text-amber-100'
                        : 'bg-white/10 hover:bg-white/20 border-transparent text-white'
                    }`}
                  >
                    <PartyPopper className="w-4 h-4 text-rose-300" />
                    <span>Festival</span>
                  </button>
                  <button
                    onClick={() => {
                      sound.playTap();
                      setActiveModal('garden');
                    }}
                    className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 min-h-[40px]"
                  >
                    <Sprout className="w-4 h-4 text-emerald-300" />
                    <span>Garden</span>
                  </button>
                  <button
                    onClick={() => {
                      sound.playTap();
                      setActiveModal('main_menu');
                    }}
                    className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 min-h-[40px]"
                  >
                    <Menu className="w-4 h-4 text-amber-300" />
                    <span>Menu</span>
                  </button>
                </div>

                <div className="flex sm:hidden items-center gap-1.5">
                  <button
                    onClick={handleRequestShop}
                    aria-label="Walk to Shop"
                    className="w-10 h-10 rounded-xl bg-slate-900/85 border border-white/20 text-orange-400 flex items-center justify-center shadow-lg"
                  >
                    <ShoppingBag className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      sound.playTap();
                      setActiveModal('upgrades');
                    }}
                    aria-label="House Upgrades"
                    className="w-10 h-10 rounded-xl bg-slate-900/85 border border-white/20 text-rose-400 flex items-center justify-center shadow-lg"
                  >
                    <Home className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      sound.unlockAudio();
                      sound.playTap();
                      setChatTarget(UMESH_CHAT_TARGET);
                    }}
                    aria-label="Talk with Husband and Neighbors (AI Voice)"
                    className="w-10 h-10 rounded-xl bg-sky-600/90 border border-sky-300/60 text-white flex items-center justify-center shadow-lg"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      sound.playTap();
                      autoWalkTargetRef.current = { x: 0.0, z: 21.8, targetRoom: 'outdoor' };
                      showToast("Walking to Anu's House...");
                    }}
                    aria-label="Visit Neighbors"
                    className="w-9 h-9 rounded-xl bg-slate-900/85 border border-white/20 text-emerald-400 flex items-center justify-center shadow-lg"
                  >
                    <Users className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      sound.playTap();
                      setActiveModal('album');
                    }}
                    aria-label="Open Photo Album"
                    className="w-9 h-9 rounded-xl bg-slate-900/85 border border-white/20 text-amber-300 flex items-center justify-center shadow-lg"
                  >
                    <Images className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      sound.playTap();
                      setActiveMiniGame('umesh_office');
                    }}
                    aria-label="Umesh Office Work"
                    className="w-9 h-9 rounded-xl border bg-slate-900/85 border-white/20 text-sky-400 flex items-center justify-center shadow-lg transition"
                  >
                    <Briefcase className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 3. Driving Brake/Reverse Pedal (BREK) — Road Vehicles Only (Car, Bike, Scooter) */}
          {((drivingInfo.drivingKind === 'car' ||
            drivingInfo.drivingKind === 'motorbike' ||
            drivingInfo.drivingKind === 'scooter') ||
            customizingHud) && (
            <div
              {...getHudDragHandlers('brake')}
              className={`fixed z-30 pointer-events-auto ${getHudPosClasses(activeHudLayout.brake)} ${getHudOpacityClass(activeHudLayout.brake.opacity)} ${getEditHighlightCls('brake', activeHudLayout.brake)}`}
            >
              {customizingHud && (
                <span className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-slate-950/90 border border-white/25 text-[9px] font-bold text-amber-200 whitespace-nowrap">
                  BREK Pedal
                </span>
              )}
              <div
                className={`origin-center ${getHudScaleClass(activeHudLayout.brake.scale)} ${
                  customizingHud ? 'pointer-events-none' : ''
                }`}
              >
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    e.currentTarget.setPointerCapture(e.pointerId);
                    vehicleControlInputRef.current.brake = true;
                    setBrakeActive(true);
                  }}
                  onPointerUp={(e) => {
                    e.stopPropagation();
                    vehicleControlInputRef.current.brake = false;
                    setBrakeActive(false);
                  }}
                  onPointerCancel={() => {
                    vehicleControlInputRef.current.brake = false;
                    setBrakeActive(false);
                  }}
                  aria-label="Brake or Reverse"
                  className={`min-w-[66px] sm:min-w-[76px] h-14 sm:h-16 px-3 rounded-2xl border-2 font-display font-extrabold text-xs shadow-xl select-none touch-none flex flex-col items-center justify-center transition-transform ${
                    brakeActive
                      ? 'bg-rose-500 border-white text-white scale-95'
                      : 'bg-rose-600/90 border-rose-300 text-white'
                  }`}
                >
                  <span className="tracking-wider">BREK</span>
                  <span className="text-[9px] font-normal opacity-85">Stop / Rev</span>
                </button>
              </div>
            </div>
          )}

          {/* 4. Driving Accelerator Pedal (GAS) — Road Vehicles Only (Car, Bike, Scooter) */}
          {((drivingInfo.drivingKind === 'car' ||
            drivingInfo.drivingKind === 'motorbike' ||
            drivingInfo.drivingKind === 'scooter') ||
            customizingHud) && (
            <div
              {...getHudDragHandlers('gas')}
              className={`fixed z-30 pointer-events-auto ${getHudPosClasses(activeHudLayout.gas)} ${getHudOpacityClass(activeHudLayout.gas.opacity)} ${getEditHighlightCls('gas', activeHudLayout.gas)}`}
            >
              {customizingHud && (
                <span className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-slate-950/90 border border-white/25 text-[9px] font-bold text-amber-200 whitespace-nowrap">
                  GAS Pedal
                </span>
              )}
              <div
                className={`origin-center ${getHudScaleClass(activeHudLayout.gas.scale)} ${
                  customizingHud ? 'pointer-events-none' : ''
                }`}
              >
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    e.currentTarget.setPointerCapture(e.pointerId);
                    vehicleControlInputRef.current.gas = true;
                    setGasActive(true);
                  }}
                  onPointerUp={(e) => {
                    e.stopPropagation();
                    vehicleControlInputRef.current.gas = false;
                    setGasActive(false);
                  }}
                  onPointerCancel={() => {
                    vehicleControlInputRef.current.gas = false;
                    setGasActive(false);
                  }}
                  aria-label="Accelerator Speed Boost"
                  className={`min-w-[70px] sm:min-w-[82px] h-16 sm:h-20 px-3 rounded-2xl border-2 font-display font-extrabold text-xs sm:text-sm shadow-xl select-none touch-none flex flex-col items-center justify-center transition-transform ${
                    gasActive
                      ? 'bg-emerald-400 border-white text-slate-950 scale-95'
                      : 'bg-emerald-600/95 border-emerald-200 text-white'
                  }`}
                >
                  <span className="tracking-wider">GAS</span>
                  <span className="text-[9px] font-normal opacity-90">Speed+</span>
                </button>
              </div>
            </div>
          )}

          {/* 5. Jump / Horn Button */}
          {!photoCameraMode && (
          <div
            {...getHudDragHandlers('jump')}
            className={`fixed z-30 pointer-events-auto ${getHudPosClasses(activeHudLayout.jump)} ${getHudOpacityClass(activeHudLayout.jump.opacity)} ${getEditHighlightCls('jump', activeHudLayout.jump, true)}`}
          >
            {customizingHud && (
              <span className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-slate-950/90 border border-white/25 text-[9px] font-bold text-amber-200 whitespace-nowrap">
                Jump / Horn
              </span>
            )}
            <div
              className={`origin-center ${getHudScaleClass(activeHudLayout.jump.scale)} ${
                customizingHud ? 'pointer-events-none' : ''
              }`}
            >
              <button
                onClick={() => {
                  if (drivingInfo.drivingKind) {
                    vehicleCommandRef.current = { type: 'horn' };
                  } else {
                    sound.playJump();
                    jumpTriggerRef.current = true;
                  }
                }}
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full font-display font-bold text-[11px] sm:text-xs shadow-xl active:scale-90 transition border-2 ${
                  drivingInfo.drivingKind
                    ? 'bg-amber-500/90 border-amber-200 text-slate-950'
                    : 'bg-slate-900/80 border-white/30 text-white'
                }`}
              >
                {drivingInfo.drivingKind === 'plane' || drivingInfo.drivingKind === 'helicopter'
                  ? 'Chime'
                  : drivingInfo.drivingKind === 'boat'
                    ? 'Bell'
                    : drivingInfo.drivingKind
                      ? 'Horn'
                      : 'Jump'}
              </button>
            </div>
          </div>
          )}

          {/* 6. Action / Drive / Exit Button */}
          {!photoCameraMode && (
          <div
            {...getHudDragHandlers('interact')}
            className={`fixed z-30 pointer-events-auto ${getHudPosClasses(activeHudLayout.interact)} ${getHudOpacityClass(activeHudLayout.interact.opacity)} ${getEditHighlightCls('interact', activeHudLayout.interact)}`}
          >
            {customizingHud && (
              <span className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-slate-950/90 border border-white/25 text-[9px] font-bold text-amber-200 whitespace-nowrap">
                Action / Drive
              </span>
            )}
            <div
              className={`origin-center ${getHudScaleClass(activeHudLayout.interact.scale)} ${
                customizingHud ? 'pointer-events-none' : ''
              }`}
            >
              <button
                onClick={handleInteractPress}
                className={`min-w-[78px] sm:min-w-[84px] h-14 sm:h-16 px-3 sm:px-4 rounded-2xl font-display font-bold text-xs sm:text-sm shadow-xl border-2 active:scale-95 transition flex flex-col items-center justify-center ${
                  drivingInfo.drivingKind
                    ? 'bg-rose-600 border-rose-200 text-white'
                    : drivingInfo.nearbyVehicle
                      ? 'bg-emerald-600 border-emerald-200 text-white'
                      : nearStationLocked
                        ? 'bg-slate-800/95 border-slate-500 text-slate-300'
                        : nearStation
                          ? 'bg-orange-500 border-amber-200 text-white'
                          : 'bg-slate-800/90 border-white/25 text-slate-100'
                }`}
              >
                <span className="truncate max-w-[100px] sm:max-w-[110px] inline-flex items-center gap-1">
                  {drivingInfo.drivingKind ? (
                    <>
                      <LogOut className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {drivingInfo.drivingKind === 'plane'
                          ? 'Exit Plane'
                          : drivingInfo.drivingKind === 'helicopter'
                            ? 'Exit Heli'
                            : drivingInfo.drivingKind === 'boat'
                              ? 'Exit Boat'
                              : drivingInfo.drivingKind === 'car'
                                ? 'Exit Car'
                                : 'Get Off'}
                      </span>
                    </>
                  ) : drivingInfo.nearbyVehicle ? (
                    <>
                      {drivingInfo.nearbyVehicle.kind === 'plane' ||
                      drivingInfo.nearbyVehicle.kind === 'helicopter' ? (
                        <Plane className="w-3.5 h-3.5 shrink-0" />
                      ) : drivingInfo.nearbyVehicle.kind === 'boat' ? (
                        <Compass className="w-3.5 h-3.5 shrink-0" />
                      ) : drivingInfo.nearbyVehicle.kind === 'car' ? (
                        <Car className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Bike className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>
                        {drivingInfo.nearbyVehicle.kind === 'plane'
                          ? 'Fly Plane'
                          : drivingInfo.nearbyVehicle.kind === 'helicopter'
                            ? 'Fly Heli'
                            : drivingInfo.nearbyVehicle.kind === 'boat'
                              ? 'Sail Boat'
                              : drivingInfo.nearbyVehicle.kind === 'car'
                                ? 'Drive Car'
                                : drivingInfo.nearbyVehicle.kind === 'motorbike'
                                  ? 'Ride Bike'
                                  : 'Ride Scoot'}
                      </span>
                    </>
                  ) : (
                    <>
                      {nearStationLocked && <Lock className="w-3 h-3 shrink-0" />}
                      {nearStation?.id.startsWith('talk_') && (
                        <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>
                        {nearStationLocked
                          ? 'Locked'
                          : nearStation
                            ? nearStation.actionLabel
                            : 'Go Next'}
                      </span>
                    </>
                  )}
                </span>
                <span className="text-[9px] sm:text-[10px] font-normal opacity-80 truncate max-w-[105px]">
                  {drivingInfo.drivingKind
                    ? drivingInfo.drivingLabel ?? 'Driving'
                    : drivingInfo.nearbyVehicle
                      ? drivingInfo.nearbyVehicle.label
                      : nearStation
                        ? nearStation.label
                        : 'Auto-Guide'}
                </span>
              </button>
            </div>
          </div>
          )}

          {/* 7. Free-Positioned Camera Zoom & Settings Bar (always visible in Customizer or after dragging) */}
          {!photoCameraMode &&
            (activeHudLayout.camera.freePos || customizingHud) &&
            (activeHudLayout.camera.visible || customizingHud) && (
              <div
                {...getHudDragHandlers('camera')}
                className={`fixed z-30 pointer-events-auto ${getHudPosClasses(activeHudLayout.camera)} ${getHudOpacityClass(activeHudLayout.camera.opacity)} ${getEditHighlightCls('camera', activeHudLayout.camera)}`}
              >
                {customizingHud && (
                  <span className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-slate-950/90 border border-white/25 text-[9px] font-bold text-amber-200 whitespace-nowrap">
                    Camera{!activeHudLayout.camera.visible ? ' (Hidden)' : ''}
                  </span>
                )}
                <div
                  className={`origin-center ${getHudScaleClass(activeHudLayout.camera.scale)} ${
                    customizingHud ? 'pointer-events-none' : ''
                  }`}
                >
                  <div className="flex items-center gap-1 rounded-xl bg-slate-900/85 border border-white/15 p-1 shadow-lg">
                    <button
                      onClick={() => {
                        sound.playTap();
                        cameraZoomCmdRef.current = { delta: 0.78 };
                      }}
                      aria-label="Zoom In"
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center active:scale-90 transition"
                    >
                      <ZoomIn className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-300" />
                    </button>
                    <button
                      onClick={() => {
                        sound.playTap();
                        cameraZoomCmdRef.current = { delta: 1.28 };
                      }}
                      aria-label="Zoom Out"
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center active:scale-90 transition"
                    >
                      <ZoomOut className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-300" />
                    </button>
                    <button
                      onClick={() => {
                        sound.playTap();
                        cameraZoomCmdRef.current = { reset: true };
                      }}
                      aria-label="Reset 360 Camera"
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center active:scale-90 transition"
                    >
                      <RotateCcw className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-300" />
                    </button>
                    <button
                      onClick={() => handleRequestCapture(false)}
                      aria-label="Take Photo Memory"
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-amber-500/25 hover:bg-amber-500/40 text-amber-300 flex items-center justify-center active:scale-90 transition"
                    >
                      <Camera className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </button>
                    <button
                      onClick={() => {
                        sound.playTap();
                        setActiveModal('settings');
                      }}
                      aria-label="Open Settings"
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center active:scale-90 transition"
                    >
                      <Settings className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-200" />
                    </button>
                  </div>
                </div>
              </div>
            )}

          {/* 3D PHOTO CAMERA VIEWFINDER OVERLAY */}
          {photoCameraMode && (
            <>
              <div className="pointer-events-none fixed inset-6 sm:inset-10 z-20">
                <div className="absolute top-0 left-0 w-7 h-7 border-t-2 border-l-2 border-white/80 rounded-tl-lg" />
                <div className="absolute top-0 right-0 w-7 h-7 border-t-2 border-r-2 border-white/80 rounded-tr-lg" />
                <div className="absolute bottom-0 left-0 w-7 h-7 border-b-2 border-l-2 border-white/80 rounded-bl-lg" />
                <div className="absolute bottom-0 right-0 w-7 h-7 border-b-2 border-r-2 border-white/80 rounded-br-lg" />
              </div>

              <div className="pointer-events-none fixed top-4 inset-x-0 z-30 flex justify-center px-4">
                <div className="px-3.5 py-1.5 rounded-xl bg-slate-950/75 border border-white/15 text-xs font-medium text-white shadow-lg">
                  Frame your shot · Drag screen to rotate 360°
                </div>
              </div>

              <div className="pointer-events-auto fixed bottom-6 right-4 sm:right-8 z-30 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    setPhotoCameraMode(false);
                    setActiveModal('album');
                  }}
                  className="px-3.5 py-3 rounded-2xl bg-slate-950/85 hover:bg-slate-900 border border-white/20 text-white text-xs sm:text-sm font-semibold shadow-xl"
                >
                  Back to Album
                </button>
                <button
                  type="button"
                  onClick={() => handleRequestCapture(true)}
                  className="px-4 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 border-2 border-white text-slate-950 font-display font-bold text-xs sm:text-sm flex items-center gap-2 shadow-2xl active:scale-95 transition"
                >
                  <Camera className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>Click Photo</span>
                </button>
              </div>
            </>
          )}

          {/* LIVE ON-SCREEN HUD CUSTOMIZER FLOATING TOOLBAR */}
          {customizingHud && hudDraft && (
            <HudCustomizerToolbar
              layout={hudDraft}
              selectedId={selectedHudBtn}
              joystickSensitivity={joyExtraDraft.joystickSensitivity}
              joystickColor={joyExtraDraft.joystickColor}
              dockTop={editorDockTop}
              collapsed={editorCollapsed}
              onSelectId={setSelectedHudBtn}
              onUpdateButton={(id, patch) =>
                setHudDraft((prev) =>
                  prev ? { ...prev, [id]: { ...prev[id], ...patch } } : prev
                )
              }
              onUpdateJoystickExtra={(patch) =>
                setJoyExtraDraft((prev) => ({ ...prev, ...patch }))
              }
              onToggleDock={() => setEditorDockTop((v) => !v)}
              onToggleCollapsed={() => setEditorCollapsed((v) => !v)}
              onResetAll={() => {
                setHudDraft(cloneHudLayout(DEFAULT_HUD_LAYOUT));
                setJoyExtraDraft({ joystickSensitivity: 1, joystickColor: 'amber' });
              }}
              onCancel={handleCancelHudCustomizer}
              onSave={handleSaveHudCustomizer}
            />
          )}
        </>
      )}

      {/* Multi-Task Station Chooser */}
      {stationChooser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl border border-slate-200 space-y-3">
            <h3 className="font-display text-lg font-bold text-slate-900">
              {stationChooser.label}
            </h3>
            <p className="text-xs text-slate-500">Complete tasks in sequential order:</p>
            <div className="space-y-2">
              {visibleTasks
                .filter((t) => t.stationId === stationChooser.id)
                .map((t) => {
                  const done = gameState.completedTasksToday.includes(t.id);
                  const isAnytime = t.id === 'watch_tv';
                  const isActive = (!done && activeSequentialTask?.id === t.id) || isAnytime;
                  const isLocked = !done && !isActive;
                  return (
                    <button
                      key={t.id}
                      onClick={() => {
                        if (!isActive) {
                          if (activeSequentialTask) {
                            showToast(`Complete "${activeSequentialTask.title}" first!`);
                          }
                          return;
                        }
                        setStationChooser(null);
                        setActiveMiniGame(t.id);
                      }}
                      className={`w-full py-3 px-4 rounded-2xl border flex items-center justify-between text-left ${
                        isActive
                          ? 'bg-orange-50 hover:bg-orange-100 border-orange-300'
                          : 'bg-slate-100 border-slate-200 opacity-60'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-sm text-slate-900">{t.title}</div>
                        <div className="text-xs text-slate-500">
                          {t.timeLabel} · {done ? 'Completed today' : `+$${t.rewardCoins}`}
                        </div>
                      </div>
                      <span className="text-xs font-bold text-orange-600 inline-flex items-center gap-1">
                        {done ? 'Done' : isLocked ? <Lock className="w-3.5 h-3.5 text-slate-400" /> : 'Play'}
                      </span>
                    </button>
                  );
                })}
            </div>
            <button
              onClick={() => setStationChooser(null)}
              className="w-full py-2.5 text-xs font-semibold text-slate-500"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Mini-Game Activity Modal */}
      {activeMiniGame && (
        <MiniGamesModal
          miniGameId={activeMiniGame}
          gameState={gameState}
          onScrubTap={() => {
            brushBurstRef.current = 1.2;
          }}
          onStepProgress={(step) => {
            liveStepCountRef.current = step;
          }}
          onBrushPhaseChange={(phase, ratio) => {
            pasteProgressRef.current = ratio;
            setActiveAction(phase === 'paste' ? 'applyToothpaste' : 'brush');
          }}
          onComplete={handleCompleteMiniGame}
          onClose={() => setActiveMiniGame(null)}
        />
      )}

      {/* Gemini AI Voice Conversation Modal */}
      {chatTarget && (
        <AiChatModal
          target={chatTarget}
          allTargets={ALL_CHAT_TARGETS}
          onSelectTarget={setChatTarget}
          soundEnabled={gameState.settings.soundEnabled}
          onEnableSound={() => {
            sound.enabled = true;
            setGameState((p) => ({
              ...p,
              settings: { ...p.settings, soundEnabled: true },
            }));
          }}
          onToggleSound={() => {
            setGameState((p) => {
              const nextSound = !p.settings.soundEnabled;
              sound.enabled = nextSound;
              return {
                ...p,
                settings: { ...p.settings, soundEnabled: nextSound },
              };
            });
          }}
          worldContext={`Day ${gameState.day}, ${formatGameClock(gameState.timeMinutes)}, weather is ${currentWeather}, Umesh is ${gameState.umesh.currentActivity}, Purnima has $${gameState.money} and Lv.${gameState.level} ${currentLevelDef.name}`}
          onClose={() => setChatTarget(null)}
        />
      )}

      {/* House Wife Title Page (with Google Login / Guest Gate) */}
      {showTitleScreen && activeModal === null && (
        <TitleScreen
          gameState={gameState}
          hasSave={hasSave}
          isFullscreen={isFullscreen}
          onEnterFullscreen={() => {
            setWantsFullscreen(true);
            enterFullscreen(true);
          }}
          authReady={authReady}
          isAuthenticated={Boolean(onlineUser)}
          isGuest={guestMode}
          authBusy={authBusy}
          authError={authDiagnostic}
          onSignInGoogle={async () => {
            setAuthDiagnostic(null);
            setAuthBusy(true);
            try {
              const user = await signInWithGoogleOnline();
              if (user) {
                setGuestMode(false);
                try {
                  sessionStorage.removeItem('purnima_guest_mode');
                } catch {
                  // ignore
                }
                showToast(`Welcome, ${user.displayName || 'Player'}!`);
              }
            } catch (err) {
              const diag = classifyGoogleAuthError(err);
              setAuthDiagnostic(diag);
              showToast(diag.message);
            } finally {
              setAuthBusy(false);
            }
          }}
          onSignInGoogleRedirect={async () => {
            setAuthDiagnostic(null);
            setAuthBusy(true);
            try {
              await signInWithGoogleRedirectOnline();
            } catch (err) {
              const diag = classifyGoogleAuthError(err);
              setAuthDiagnostic(diag);
              showToast(diag.message);
              setAuthBusy(false);
            }
          }}
          onContinueAsGuest={() => {
            setAuthDiagnostic(null);
            setGuestMode(true);
            try {
              sessionStorage.setItem('purnima_guest_mode', 'true');
            } catch {
              // ignore
            }
            showToast('Guest mode ma welcome cha!');
          }}
          onSwitchAccount={async () => {
            setAuthDiagnostic(null);
            setGuestMode(false);
            try {
              sessionStorage.removeItem('purnima_guest_mode');
            } catch {
              // ignore
            }
            if (onlineUser) {
              await signOutOnline();
            }
            showToast('Signed out. Login or choose Guest to play.');
          }}
          onPlay={() => {
            if (!onlineUser && !guestMode) {
              showToast('Pahila Google login wa Guest choose garnu hos!');
              return;
            }
            setWantsFullscreen(true);
            enterFullscreen(true);
            setGameState((p) => ({ ...p, started: true }));
            launchWorldWithLoading(false);
          }}
          onNewGame={() => {
            if (!onlineUser && !guestMode) {
              showToast('Pahila Google login wa Guest choose garnu hos!');
              return;
            }
            setWantsFullscreen(true);
            enterFullscreen(true);
            const fresh = resetSavedGame();
            setHasSave(false);
            setGameState({ ...fresh, started: true });
            launchWorldWithLoading(true);
            showToast('Fresh life started on Day 1!');
          }}
          onOpenAlbum={() => {
            setActiveModal('album');
          }}
          onOpenSettings={() => {
            setActiveModal('settings');
          }}
          onlineUserName={onlineUser?.displayName?.trim() || onlineUser?.email?.split('@')[0] || null}
          onlineUserEmail={onlineUser?.email ?? null}
          onlineUserPhoto={onlineUser?.photoURL ?? null}
          liveOnlineCount={onlineCount}
          onOpenOnlineHub={() => {
            setActiveModal('online');
          }}
        />
      )}

      {/* Smooth 3D World Loading Screen (shown after tapping PLAY / NEW GAME) */}
      <LoadingScreen
        visible={loadingOverlay.visible}
        exiting={loadingOverlay.exiting}
        progress={loadingOverlay.progress}
        stage={loadingOverlay.stage}
        day={gameState.day}
        houseName={currentLevelDef.name}
      />

      {/* Interactive Family Garden Modal (Plant, Water Daily & Harvest Vegetables / Flowers) */}
      {activeModal === 'garden' && (
        <GardenModal
          gameState={gameState}
          weather={currentWeather}
          isWaterTaskNext={activeSequentialTask?.id === 'water_garden'}
          onPlantCrop={handlePlantGardenCrop}
          onWaterPlot={handleWaterGardenPlot}
          onWaterAll={handleWaterAllGardenPlots}
          onFertilizePlot={handleFertilizeGardenPlot}
          onHarvestPlot={(plotIdx) => handleHarvestGardenPlots([plotIdx])}
          onHarvestAll={() =>
            handleHarvestGardenPlots(
              (gameState.garden?.plots ?? []).map((p) => p.plotIndex)
            )
          }
          onClearPlot={handleClearGardenPlot}
          onStart3DWaterChore={() => {
            setActiveModal(null);
            setActiveMiniGame('water_garden');
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {/* Menus, Mall, Daraz Wardrobe, Upgrades, Finances, Pets, Missions, Settings */}
      <GameModals
        activeModal={activeModal}
        gameState={gameState}
        hasSave={hasSave}
        onClose={() => setActiveModal(null)}
        onStartNewGame={() => {
          if (!onlineUser && !guestMode) {
            setActiveModal(null);
            setShowTitleScreen(true);
            showToast('Pahila Google login wa Guest choose garnu hos!');
            return;
          }
          setWantsFullscreen(true);
          enterFullscreen(true);
          const fresh = { ...createInitialGameState(), started: true };
          setGameState(fresh);
          setActiveModal(null);
          launchWorldWithLoading(true);
        }}
        onContinueGame={() => {
          if (!onlineUser && !guestMode) {
            setActiveModal(null);
            setShowTitleScreen(true);
            showToast('Pahila Google login wa Guest choose garnu hos!');
            return;
          }
          setWantsFullscreen(true);
          enterFullscreen(true);
          setGameState((p) => ({ ...p, started: true }));
          setActiveModal(null);
          if (!worldMounted) {
            launchWorldWithLoading(false);
          } else {
            setShowTitleScreen(false);
          }
        }}
        onOpenModal={(m) => setActiveModal(m)}
        onOpenShop={handleRequestShop}
        requestedShopTab={requestedShopTab}
        onSelectCharacterPair={(playerId, partnerId) => {
          const nextPair = resolveCharacterPair(playerId, partnerId);
          setGameState((p) => ({
            ...p,
            playerCharacterId: nextPair.player.id,
            partnerCharacterId: nextPair.partner.id,
            equippedOutfit:
              p.playerCharacterId !== nextPair.player.id ? 'simple' : p.equippedOutfit,
          }));
          showToast(
            `Playing as ${nextPair.player.name}! ${nextPair.partner.name} goes to office.`
          );
        }}
        onBackToTitle={() => {
          clearLoadingTimers();
          setLoadingOverlay({
            visible: false,
            exiting: false,
            progress: 0,
            stage: 'Preparing 3D neighborhood...',
          });
          setActiveModal(null);
          setWorldMounted(false);
          setShowTitleScreen(true);
        }}
        onBuyItem={handleBuyItem}
        onUpgradeHouse={handleUpgradeHouse}
        onEquipOutfit={(outfit) => {
          sound.playTap();
          setGameState((p) => ({ ...p, equippedOutfit: outfit }));
          showToast(`${activePair.player.name} changed into a new outfit!`);
        }}
        onEquipShoes={(shoes) => {
          sound.playTap();
          setGameState((p) => ({ ...p, equippedShoes: shoes }));
          showToast('Purnima put on her new shoes!');
        }}
        onEquipSunglasses={(shades) => {
          sound.playTap();
          setGameState((p) => ({ ...p, equippedSunglasses: shades }));
          showToast(
            shades === 'none'
              ? 'Purnima took off her sunglasses.'
              : 'Purnima put on stylish sunglasses!'
          );
        }}
        onCarePet={handleCarePet}
        onClaimChallenge={handleClaimChallenge}
        onUpdateSettings={(patch) =>
          setGameState((p) => {
            const nextSettings = { ...p.settings, ...patch };
            if (!('hudLayout' in patch)) {
              const curLayout = cloneHudLayout(buildHudLayoutFromSettings(p.settings));
              if (typeof patch.joystickScale === 'number') curLayout.joystick.scale = patch.joystickScale;
              if (typeof patch.joystickOpacity === 'number') curLayout.joystick.opacity = patch.joystickOpacity;
              if (patch.joystickSide) {
                curLayout.joystick.xPct = patch.joystickSide === 'right' ? 84 : 16;
              }
              if (typeof patch.actionButtonsScale === 'number') {
                curLayout.interact.scale = patch.actionButtonsScale;
                curLayout.jump.scale = patch.actionButtonsScale;
              }
              if (typeof patch.actionButtonsOpacity === 'number') {
                curLayout.interact.opacity = patch.actionButtonsOpacity;
                curLayout.jump.opacity = patch.actionButtonsOpacity;
              }
              if (typeof patch.drivePedalsScale === 'number') {
                curLayout.gas.scale = patch.drivePedalsScale;
                curLayout.brake.scale = patch.drivePedalsScale;
              }
              if (typeof patch.shortcutsVisible === 'boolean') {
                curLayout.shortcuts.visible = patch.shortcutsVisible;
              }
              if (typeof patch.shortcutsScale === 'number') {
                curLayout.shortcuts.scale = patch.shortcutsScale;
              }
              nextSettings.hudLayout = curLayout;
            }
            return { ...p, settings: nextSettings };
          })
        }
        onWeatherChange={(mode) =>
          setGameState((p) => ({ ...p, weatherMode: mode }))
        }
        onOpenHudCustomizer={handleOpenHudCustomizer}
        onOpenFestival={() => {
          setActiveModal(null);
          setShowTitleScreen(false);
          setActiveMiniGame('festival');
        }}
        capturedPhotos={capturedPhotos}
        canCaptureFromWorld={worldMounted && !showTitleScreen}
        pendingPhotoDraft={pendingPhotoDraft}
        onStartCameraMode={handleStartCameraMode}
        onSaveDraftPhoto={handleSaveDraftPhoto}
        onClearPhotoDraft={() => setPendingPhotoDraft(null)}
        onSetPendingPhotoDraft={setPendingPhotoDraft}
        onMovePhotoCategory={handleMovePhotoCategory}
        onDeletePhoto={handleDeletePhoto}
        onUpdatePhotoCaption={handleUpdatePhotoCaption}
        isFullscreen={isFullscreen || wantsFullscreen}
        onToggleFullscreen={() => {
          if (isFullscreen || wantsFullscreen) {
            setWantsFullscreen(false);
            void exitFullscreen();
          } else {
            setWantsFullscreen(true);
            enterFullscreen(true);
          }
        }}
        onResetSave={() => {
          setWantsFullscreen(true);
          enterFullscreen(true);
          const fresh = resetSavedGame();
          setHasSave(false);
          setGameState({ ...fresh, started: true });
          setActiveModal(null);
          launchWorldWithLoading(true);
          showToast('Fresh life started on Day 1!');
        }}
        onlineUserName={onlineUser?.displayName?.trim() || onlineUser?.email?.split('@')[0] || null}
        onlineUserEmail={onlineUser?.email ?? null}
        onlineUserPhoto={onlineUser?.photoURL ?? null}
        playerAlias={playerAlias}
        onChangePlayerAlias={(nextName) => {
          const clean = nextName.trim().slice(0, 28);
          if (!clean) return;
          setPlayerAlias(clean);
          try {
            localStorage.setItem('purnima_online_alias', clean);
            localStorage.setItem('purnima_custom_alias_set', '1');
          } catch {
            // ignore
          }
          showToast(`Name updated to "${clean}"!`);
        }}
        menuTitle={menuTitle}
        onChangeMenuTitle={(nextTitle) => {
          const clean = nextTitle.trim().slice(0, 32);
          if (!clean) return;
          setMenuTitle(clean);
          try {
            localStorage.setItem('purnima_custom_menu_title', clean);
          } catch {
            // ignore
          }
          showToast(`Menu title updated to "${clean}"!`);
        }}
        isAuthenticated={Boolean(onlineUser)}
        isGuest={guestMode}
        authBusy={authBusy}
        authError={authDiagnostic}
        onClearAuthError={() => setAuthDiagnostic(null)}
        onSignInGoogle={async () => {
          setAuthDiagnostic(null);
          setAuthBusy(true);
          try {
            const user = await signInWithGoogleOnline();
            if (user) {
              setGuestMode(false);
              try {
                sessionStorage.removeItem('purnima_guest_mode');
              } catch {
                // ignore
              }
              showToast(`Welcome, ${user.displayName || user.email?.split('@')[0] || 'Player'}!`);
            }
          } catch (err) {
            const diag = classifyGoogleAuthError(err);
            setAuthDiagnostic(diag);
            showToast(diag.message);
          } finally {
            setAuthBusy(false);
          }
        }}
        onSignInGoogleRedirect={async () => {
          setAuthDiagnostic(null);
          setAuthBusy(true);
          try {
            await signInWithGoogleRedirectOnline();
          } catch (err) {
            const diag = classifyGoogleAuthError(err);
            setAuthDiagnostic(diag);
            showToast(diag.message);
            setAuthBusy(false);
          }
        }}
        onSwitchAccount={async () => {
          setAuthDiagnostic(null);
          setGuestMode(false);
          try {
            sessionStorage.removeItem('purnima_guest_mode');
          } catch {
            // ignore
          }
          if (onlineUser) {
            await signOutOnline();
          }
          setActiveModal(null);
          setWorldMounted(false);
          setShowTitleScreen(true);
          showToast('Signed out. Login or choose Guest to play.');
        }}
      />

      {/* Online Multiplayer Hub, Cloud Sync, Leaderboard & Gifts */}
      {activeModal === 'online' && (
        <OnlineModal
          gameState={gameState}
          user={onlineUser}
          authReady={authReady}
          playerAlias={playerAlias}
          onChangePlayerAlias={(name) => {
            const clean = name.trim().slice(0, 28);
            if (!clean) return;
            setPlayerAlias(clean);
            try {
              localStorage.setItem('purnima_online_alias', clean);
              localStorage.setItem('purnima_custom_alias_set', '1');
            } catch {
              // ignore
            }
          }}
          roomCode={roomCode}
          onChangeRoomCode={(nextRoom) => {
            const clean = normalizeRoomCode(nextRoom);
            setRoomCode(clean);
            try {
              localStorage.setItem('purnima_online_room', clean);
            } catch {
              // ignore
            }
          }}
          wsStatus={wsStatus}
          onlineCount={onlineCount}
          remotePlayers={remotePlayers}
          chatMessages={chatMessages}
          purnimaPos={{
            x: minimapChannel.getSnapshot().purnimaX,
            z: minimapChannel.getSnapshot().purnimaZ,
          }}
          lastCloudSyncAt={lastCloudSyncAt}
          pendingCloudSave={pendingCloudSave}
          isSyncingCloud={isSyncingCloud}
          onSendChat={(text) => {
            if (!multiplayerClient.sendChat(text)) {
              showToast('Connecting to multiplayer server...');
            }
          }}
          onSendEmote={(emote) => {
            if (multiplayerClient.sendEmote(emote)) {
              showToast(`Broadcasted ${emote} emote!`);
            } else {
              showToast('Connecting to multiplayer server...');
            }
          }}
          authDiagnostic={authDiagnostic}
          onClearAuthDiagnostic={() => setAuthDiagnostic(null)}
          onSignInGoogle={async () => {
            setAuthDiagnostic(null);
            try {
              const user = await signInWithGoogleOnline();
              if (user) {
                showToast(`Signed in as ${user.displayName || 'Player'}!`);
              }
            } catch (err) {
              const diag = classifyGoogleAuthError(err);
              setAuthDiagnostic(diag);
              showToast(diag.message);
            }
          }}
          onSignInGoogleRedirect={async () => {
            setAuthDiagnostic(null);
            try {
              await signInWithGoogleRedirectOnline();
            } catch (err) {
              const diag = classifyGoogleAuthError(err);
              setAuthDiagnostic(diag);
              showToast(diag.message);
            }
          }}
          onSignOutGoogle={async () => {
            setAuthDiagnostic(null);
            setGuestMode(false);
            try {
              sessionStorage.removeItem('purnima_guest_mode');
            } catch {
              // ignore
            }
            await signOutOnline();
            setWorldMounted(false);
            setActiveModal(null);
            setShowTitleScreen(true);
            showToast('Signed out from cloud account.');
          }}
          onManualSyncCloud={async () => {
            if (!onlineUser) return;
            setIsSyncingCloud(true);
            try {
              await syncCloudProfileAndSave(onlineUser, gameState, {
                displayName: playerAlias,
                onlineRoom: roomCode,
                isPublic: true,
              });
              setLastCloudSyncAt(Date.now());
              showToast('Cloud profile & house save synced!');
            } catch {
              showToast('Cloud sync failed. Check internet connection.');
            } finally {
              setIsSyncingCloud(false);
            }
          }}
          onDeleteCloudAccount={async () => {
            try {
              await deleteCloudProfileAndSave();
              setPendingCloudSave(null);
              setLastCloudSyncAt(null);
              setUnclaimedGiftsCount(0);
              showToast('Cloud profile and save permanently deleted.');
            } catch {
              showToast('Could not delete cloud data right now. Try signing in again.');
            }
          }}
          mutedSenderIds={mutedSenderIds}
          onToggleMuteSender={(senderId, senderName) => {
            setMutedSenderIds((prev) => {
              const exists = prev.includes(senderId);
              const next = exists ? prev.filter((id) => id !== senderId) : [...prev, senderId];
              showToast(exists ? `Unmuted ${senderName}` : `Muted chat from ${senderName}`);
              return next;
            });
          }}
          onRestoreCloudSave={(save) => {
            const hydrated = { ...save.saveData, started: true };
            saveGameState(hydrated);
            setGameState(hydrated);
            setHasSave(true);
            setPendingCloudSave(null);
            showToast(`Restored Cloud Save (Day ${save.day} · Lv.${save.level})!`);
          }}
          onClaimGiftReward={(gift: OnlineGift) => {
            sound.playCoin();
            const coinBonus = gift.kind === 'coins' ? gift.amount : 10;
            const happyBonus = gift.kind === 'coins' ? 4 : 8;
            setGameState((prev) => ({
              ...prev,
              money: prev.money + coinBonus,
              happiness: Math.min(100, prev.happiness + happyBonus),
              likes: prev.likes + (gift.kind === 'like' ? gift.amount : 5),
              finances: {
                ...prev.finances,
                totalEarned: prev.finances.totalEarned + coinBonus,
                savings: prev.money + coinBonus,
              },
            }));
            showToast(
              `Claimed gift from ${gift.fromName}: +$${coinBonus} & +${happyBonus} Happiness!`
            );
          }}
          onSpendGiftCoins={(amount, recipientName) => {
            sound.playCoin();
            setGameState((prev) => ({
              ...prev,
              money: Math.max(0, prev.money - amount),
              finances: {
                ...prev.finances,
                savings: Math.max(0, prev.money - amount),
              },
            }));
            showToast(`Sent $${amount} gift to ${recipientName}!`);
          }}
          onToast={showToast}
          onGiftsLoaded={(count) => setUnclaimedGiftsCount(count)}
          onClose={() => setActiveModal(null)}
        />
      )}

      {/* Expandable Large Neighborhood Valley Map (Tap to Walk Anywhere) */}
      {largeMapOpen && (
        <Minimap
          level={gameState.level}
          channel={minimapChannel}
          expanded={true}
          onToggleExpanded={() => {
            sound.playTap();
            setLargeMapOpen(false);
          }}
          onSelectMapPoint={(wx, wz, targetRoom) => {
            sound.playTap();
            autoWalkTargetRef.current = { x: wx, z: wz, targetRoom };
            setLargeMapOpen(false);
            showToast('Guiding Purnima to selected map spot!');
          }}
        />
      )}
    </div>
  );
}
