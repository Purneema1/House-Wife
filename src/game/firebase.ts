import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  User,
  browserLocalPersistence,
  deleteUser,
  getAuth,
  getRedirectResult,
  indexedDBLocalPersistence,
  onAuthStateChanged,
  setPersistence,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { createInitialGameState } from './catalog';
import { normalizeGardenState } from './garden';
import { buildHudLayoutFromSettings } from './hudLayout';
import { GameState } from './types';

const app = initializeApp(firebaseConfig);
export const db = getFirestoreWithDbId();
export const auth = getAuth(app);

import { getFirestore } from 'firebase/firestore';

function getFirestoreWithDbId() {
  return getFirestore(app, firebaseConfig.firestoreDatabaseId);
}

// Configure explicit persistence at startup (fire-and-forget so click handlers
// keep synchronous user-gesture activation required by mobile browsers for popups).
void setPersistence(auth, browserLocalPersistence).catch(() =>
  setPersistence(auth, indexedDBLocalPersistence).catch(() => {})
);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

const REDIRECT_PENDING_KEY = 'purnima_google_redirect_pending';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export interface OnlinePlayerProfile {
  uid: string;
  displayName: string;
  photoURL: string;
  isPublic: boolean;
  houseLevel: number;
  money: number;
  xp: number;
  followers: number;
  likes: number;
  day: number;
  equippedOutfit: string;
  onlineRoom: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface OnlineGift {
  id: string;
  fromUid: string;
  fromName: string;
  toUid: string;
  kind: 'marigold' | 'sweets' | 'coins' | 'like';
  amount: number;
  message: string;
  claimed: boolean;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface CloudSavePayload {
  ownerId: string;
  version: number;
  day: number;
  money: number;
  level: number;
  saveData: GameState;
  updatedAtMs: number;
}

const knownProfiles = new Set<string>();
const knownCloudSaves = new Set<string>();

function sanitizeValueForFirestore(value: unknown): unknown {
  if (value === undefined) return null;
  if (value === null || typeof value === 'boolean' || typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValueForFirestore(item));
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = sanitizeValueForFirestore(v);
      }
    }
    return out;
  }
  return null;
}

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const n = Math.round(Number(val));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function sanitizeDisplayName(raw: string | null | undefined): string {
  const cleaned = (raw ?? 'Purnima Player')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40);
  return cleaned || 'Purnima Player';
}

function sanitizePhotoUrl(raw: string | null | undefined): string {
  return (raw ?? '').trim().slice(0, 300);
}

function sanitizeRoomCode(raw: string | undefined): string {
  const cleaned = (raw ?? 'global-valley')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 32);
  return cleaned || 'global-valley';
}

export interface GoogleAuthDiagnostic {
  code: string;
  message: string;
  canTryRedirect: boolean;
  shouldOpenNewTab: boolean;
  host: string;
}

export function isRunningInIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function classifyGoogleAuthError(error: unknown): GoogleAuthDiagnostic {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';
  const rawMessage = error instanceof Error ? error.message : String(error ?? '');
  const host = typeof window !== 'undefined' ? window.location.hostname : '';
  const inIframe = isRunningInIframe();

  if (code === 'auth/unauthorized-domain') {
    return {
      code,
      message: `Domain "${host || 'current host'}" is not allowlisted in Firebase Auth. Add it in Firebase Console → Authentication → Settings → Authorized domains.`,
      canTryRedirect: false,
      shouldOpenNewTab: false,
      host,
    };
  }
  if (code === 'auth/popup-blocked') {
    return {
      code,
      message: inIframe
        ? 'Popup was blocked inside the preview frame. Open the game in a full browser tab to sign in with Google.'
        : 'Browser blocked the Google Sign-In popup. Allow popups or use Redirect Sign-In below.',
      canTryRedirect: !inIframe,
      shouldOpenNewTab: inIframe,
      host,
    };
  }
  if (code === 'auth/operation-not-supported-in-this-environment') {
    return {
      code,
      message: inIframe
        ? 'Google popup sign-in is blocked in this embedded view. Open the game in a new browser tab to sign in.'
        : 'Popup sign-in is not supported in this browser mode. Use Redirect Sign-In below.',
      canTryRedirect: !inIframe,
      shouldOpenNewTab: inIframe,
      host,
    };
  }
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return {
      code,
      message: inIframe
        ? 'Google Sign-In popup closed before completing (embedded frames sometimes block login popups). Try opening the game in a full tab.'
        : 'Google Sign-In popup was closed before completing.',
      canTryRedirect: !inIframe,
      shouldOpenNewTab: inIframe,
      host,
    };
  }
  if (code === 'auth/operation-not-allowed') {
    return {
      code,
      message:
        'Google Sign-In provider is not enabled yet in Firebase Console → Authentication → Sign-in method.',
      canTryRedirect: false,
      shouldOpenNewTab: false,
      host,
    };
  }
  if (code === 'auth/web-storage-unsupported') {
    return {
      code,
      message:
        'Browser storage/cookies are blocked. Enable cookies or open this game in Chrome/Safari to sign in with Google.',
      canTryRedirect: false,
      shouldOpenNewTab: inIframe,
      host,
    };
  }
  if (code === 'auth/user-disabled') {
    return {
      code,
      message: 'This Google account has been disabled in Firebase Authentication.',
      canTryRedirect: false,
      shouldOpenNewTab: false,
      host,
    };
  }
  if (code === 'auth/internal-error') {
    return {
      code,
      message: inIframe
        ? 'Embedded view blocked the Google Sign-In response. Open the game in a full browser tab and try again.'
        : 'Google Sign-In hit a browser error. Check that popups & third-party cookies are allowed and try again.',
      canTryRedirect: !inIframe,
      shouldOpenNewTab: inIframe,
      host,
    };
  }
  if (code === 'auth/redirect-dropped') {
    return {
      code,
      message:
        'Google redirect finished without keeping your session (browser blocked cross-site cookies/storage). Try regular Google Login popup in Chrome/Safari or open in a full browser tab.',
      canTryRedirect: false,
      shouldOpenNewTab: inIframe,
      host,
    };
  }
  if (code === 'auth/network-request-failed') {
    return {
      code,
      message: 'Network error while connecting to Google Auth. Check your internet connection.',
      canTryRedirect: false,
      shouldOpenNewTab: false,
      host,
    };
  }
  return {
    code: code || 'auth/unknown',
    message: rawMessage || 'Could not complete Google Sign-In.',
    canTryRedirect: !inIframe,
    shouldOpenNewTab: inIframe,
    host,
  };
}

let redirectCheckedOnce = false;

export function subscribeAuthState(
  callback: (user: User | null, authReady: boolean) => void,
  onRedirectError?: (diag: GoogleAuthDiagnostic) => void
): () => void {
  if (!redirectCheckedOnce) {
    redirectCheckedOnce = true;
    let wasRedirectPending = false;
    try {
      wasRedirectPending = sessionStorage.getItem(REDIRECT_PENDING_KEY) === '1';
      if (wasRedirectPending) sessionStorage.removeItem(REDIRECT_PENDING_KEY);
    } catch {
      wasRedirectPending = false;
    }
    void getRedirectResult(auth)
      .then((res) => {
        if (wasRedirectPending && !res?.user && !auth.currentUser) {
          onRedirectError?.(
            classifyGoogleAuthError({
              code: 'auth/redirect-dropped',
              message: 'Redirect sign-in returned without a user session.',
            })
          );
        }
      })
      .catch((err) => {
        onRedirectError?.(classifyGoogleAuthError(err));
      });
  }
  void auth.authStateReady?.().then(() => {
    callback(auth.currentUser, true);
  });
  return onAuthStateChanged(auth, (user) => {
    callback(user, true);
  });
}

export async function signInWithGoogleOnline(): Promise<User | null> {
  try {
    sessionStorage.removeItem(REDIRECT_PENDING_KEY);
  } catch {
    // ignore storage restrictions
  }
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signInWithGoogleRedirectOnline(): Promise<void> {
  try {
    sessionStorage.setItem(REDIRECT_PENDING_KEY, '1');
  } catch {
    // ignore storage restrictions
  }
  await signInWithRedirect(auth, googleProvider);
}

export async function signOutOnline(): Promise<void> {
  await signOut(auth);
}

export function hydrateCloudGameState(raw: Partial<GameState>): GameState {
  const base = createInitialGameState();
  const mergedSettings = {
    ...base.settings,
    ...(raw.settings ?? {}),
    musicEnabled: raw.settings?.musicEnabled ?? base.settings.musicEnabled ?? true,
    musicVolume: raw.settings?.musicVolume ?? base.settings.musicVolume ?? 0.8,
  };
  mergedSettings.hudLayout = buildHudLayoutFromSettings(mergedSettings);
  return {
    ...base,
    ...raw,
    started: raw.started ?? true,
    diamonds: Math.max(0, Math.floor(Number(raw.diamonds ?? base.diamonds ?? 0))),
    claimedPaymentSessions: Array.isArray(raw.claimedPaymentSessions)
      ? raw.claimedPaymentSessions.filter((s): s is string => typeof s === 'string')
      : [],
    equippedOutfit: raw.equippedOutfit ?? base.equippedOutfit,
    equippedShoes: raw.equippedShoes ?? base.equippedShoes,
    equippedSunglasses: raw.equippedSunglasses ?? base.equippedSunglasses,
    groceries: { ...base.groceries, ...(raw.groceries ?? {}) },
    pets: {
      fish: { ...base.pets.fish, ...(raw.pets?.fish ?? {}) },
      cat: { ...base.pets.cat, ...(raw.pets?.cat ?? {}) },
      dog: { ...base.pets.dog, ...(raw.pets?.dog ?? {}) },
    },
    cookedMeals: { ...base.cookedMeals, ...(raw.cookedMeals ?? {}) },
    umesh: {
      ...base.umesh,
      ...(raw.umesh ?? {}),
      officeLevel: Math.max(1, Math.floor(Number(raw.umesh?.officeLevel ?? base.umesh.officeLevel))),
      officeXp: Math.max(0, Math.floor(Number(raw.umesh?.officeXp ?? base.umesh.officeXp))),
    },
    finances: { ...base.finances, ...(raw.finances ?? {}) },
    settings: mergedSettings,
    ownedItems: Array.isArray(raw.ownedItems) ? raw.ownedItems : base.ownedItems,
    completedTasksToday: Array.isArray(raw.completedTasksToday)
      ? raw.completedTasksToday
      : base.completedTasksToday,
    weeklyChallenges: Array.isArray(raw.weeklyChallenges)
      ? [
          ...raw.weeklyChallenges,
          ...base.weeklyChallenges.filter(
            (bc) => !raw.weeklyChallenges?.some((pc) => pc.id === bc.id)
          ),
        ]
      : base.weeklyChallenges,
    achievements: Array.isArray(raw.achievements)
      ? [
          ...raw.achievements,
          ...base.achievements.filter(
            (ba) => !raw.achievements?.some((pa) => pa.id === ba.id)
          ),
        ]
      : base.achievements,
    festival: {
      eventsPlayed: raw.festival?.eventsPlayed ?? base.festival?.eventsPlayed ?? 0,
      weeksCelebrated: Array.isArray(raw.festival?.weeksCelebrated)
        ? raw.festival!.weeksCelebrated
        : [],
      bestDanceScore: raw.festival?.bestDanceScore ?? 0,
      bestStallScore: raw.festival?.bestStallScore ?? 0,
      totalNeighborsServed: raw.festival?.totalNeighborsServed ?? 0,
      lastPlayedDay: raw.festival?.lastPlayedDay ?? 0,
    },
    garden: normalizeGardenState(raw.garden),
  };
}

export async function loadCloudProfileAndSave(uid: string): Promise<{
  profile: OnlinePlayerProfile | null;
  cloudSave: CloudSavePayload | null;
}> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) {
    return { profile: null, cloudSave: null };
  }

  const profilePath = `playerProfiles/${uid}`;
  const savePath = `playerProfiles/${uid}/saves/cloud`;

  let profile: OnlinePlayerProfile | null = null;
  let cloudSave: CloudSavePayload | null = null;

  try {
    const profSnap = await getDoc(doc(db, 'playerProfiles', uid));
    if (profSnap.exists()) {
      knownProfiles.add(uid);
      profile = profSnap.data() as OnlinePlayerProfile;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, profilePath);
  }

  try {
    const saveSnap = await getDoc(doc(db, 'playerProfiles', uid, 'saves', 'cloud'));
    if (saveSnap.exists()) {
      knownCloudSaves.add(uid);
      const data = saveSnap.data() as {
        ownerId: string;
        version: number;
        day: number;
        money: number;
        level: number;
        saveData: Partial<GameState>;
        updatedAt?: Timestamp;
      };
      cloudSave = {
        ownerId: data.ownerId,
        version: data.version ?? 1,
        day: data.day ?? 1,
        money: data.money ?? 0,
        level: data.level ?? 1,
        saveData: hydrateCloudGameState(data.saveData ?? {}),
        updatedAtMs: data.updatedAt?.toMillis?.() ?? data.saveData?.lastSavedAt ?? 0,
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, savePath);
  }

  return { profile, cloudSave };
}

export async function syncCloudProfileAndSave(
  user: User,
  state: GameState,
  options?: { displayName?: string; onlineRoom?: string; isPublic?: boolean }
): Promise<void> {
  if (!user.emailVerified) return;
  const uid = user.uid;
  const profileRef = doc(db, 'playerProfiles', uid);
  const saveRef = doc(db, 'playerProfiles', uid, 'saves', 'cloud');
  const batchPath = `playerProfiles/${uid}/saves/cloud`;

  if (!knownProfiles.has(uid) || !knownCloudSaves.has(uid)) {
    try {
      const [pSnap, sSnap] = await Promise.all([getDoc(profileRef), getDoc(saveRef)]);
      if (pSnap.exists()) knownProfiles.add(uid);
      if (sSnap.exists()) knownCloudSaves.add(uid);
    } catch {
      // Fall through to write error handling
    }
  }

  const profileFields = {
    uid,
    displayName: sanitizeDisplayName(options?.displayName ?? user.displayName),
    photoURL: sanitizePhotoUrl(user.photoURL),
    isPublic: options?.isPublic ?? true,
    houseLevel: clampInt(state.level, 1, 5, 1),
    money: clampInt(state.money, 0, 999999999, 0),
    xp: clampInt(state.xp, 0, 999999999, 0),
    followers: clampInt(state.followers, 0, 999999999, 0),
    likes: clampInt(state.likes, 0, 999999999, 0),
    day: clampInt(state.day, 1, 99999, 1),
    equippedOutfit: (state.equippedOutfit || 'simple').slice(0, 32),
    onlineRoom: sanitizeRoomCode(options?.onlineRoom),
    updatedAt: serverTimestamp(),
  };

  const cleanSaveMap = sanitizeValueForFirestore({
    ...state,
    lastSavedAt: Date.now(),
  }) as Record<string, unknown>;

  const saveFields = {
    ownerId: uid,
    version: 1,
    day: clampInt(state.day, 1, 99999, 1),
    money: clampInt(state.money, 0, 999999999, 0),
    level: clampInt(state.level, 1, 5, 1),
    saveData: cleanSaveMap,
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    if (knownProfiles.has(uid)) {
      const { uid: _ignoreUid, ...updateProfile } = profileFields;
      batch.update(profileRef, updateProfile);
    } else {
      batch.set(profileRef, {
        ...profileFields,
        createdAt: serverTimestamp(),
      });
    }

    if (knownCloudSaves.has(uid)) {
      const { ownerId: _ignoreOwner, ...updateSave } = saveFields;
      batch.update(saveRef, updateSave);
    } else {
      batch.set(saveRef, {
        ...saveFields,
        createdAt: serverTimestamp(),
      });
    }

    await batch.commit();
    knownProfiles.add(uid);
    knownCloudSaves.add(uid);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, batchPath);
  }
}

export async function fetchLeaderboardProfiles(maxRows = 30): Promise<OnlinePlayerProfile[]> {
  if (!auth.currentUser) return [];
  const listPath = 'playerProfiles';
  try {
    const q = query(
      collection(db, listPath),
      where('isPublic', '==', true),
      limit(Math.max(1, Math.min(50, maxRows)))
    );
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => d.data() as OnlinePlayerProfile);
    rows.sort((a, b) => {
      if (b.houseLevel !== a.houseLevel) return b.houseLevel - a.houseLevel;
      if (b.money !== a.money) return b.money - a.money;
      return b.xp - a.xp;
    });
    return rows;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, listPath);
  }
}

export async function fetchMyGifts(): Promise<OnlineGift[]> {
  const uid = auth.currentUser?.uid;
  if (!uid) return [];
  const path = 'giftInbox';
  try {
    const q = query(collection(db, path), where('toUid', '==', uid), limit(25));
    const snap = await getDocs(q);
    const gifts = snap.docs.map((d) => d.data() as OnlineGift);
    gifts.sort((a, b) => {
      if (a.claimed !== b.claimed) return a.claimed ? 1 : -1;
      const am = a.createdAt?.toMillis?.() ?? 0;
      const bm = b.createdAt?.toMillis?.() ?? 0;
      return bm - am;
    });
    return gifts;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function sendOnlineGift(
  toUid: string,
  kind: 'marigold' | 'sweets' | 'coins' | 'like',
  amount: number,
  message: string,
  senderName?: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('Sign in with a verified Google account to send gifts.');
  }
  if (!toUid || toUid === user.uid) {
    throw new Error('Invalid gift recipient.');
  }
  const giftId = `gift_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  const path = `giftInbox/${giftId}`;
  try {
    await setDoc(doc(db, 'giftInbox', giftId), {
      id: giftId,
      fromUid: user.uid,
      fromName: sanitizeDisplayName(senderName ?? user.displayName),
      toUid,
      kind,
      amount: clampInt(amount, 1, 500, 25),
      message: message.trim().slice(0, 120),
      claimed: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function claimOnlineGift(giftId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('Please sign in to claim gifts.');
  }
  const path = `giftInbox/${giftId}`;
  try {
    await updateDoc(doc(db, 'giftInbox', giftId), {
      claimed: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudProfileAndSave(): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('Please sign in with a verified Google account first.');
  }
  const uid = user.uid;
  const profileRef = doc(db, 'playerProfiles', uid);
  const saveRef = doc(db, 'playerProfiles', uid, 'saves', 'cloud');
  const path = `playerProfiles/${uid}`;

  try {
    const batch = writeBatch(db);
    batch.delete(saveRef);
    batch.delete(profileRef);
    await batch.commit();
    knownCloudSaves.delete(uid);
    knownProfiles.delete(uid);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }

  try {
    await deleteUser(user);
  } catch {
    await signOut(auth);
  }
}

