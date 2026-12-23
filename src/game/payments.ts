export interface DiamondPackDef {
  id: 'pack_starter' | 'pack_popular' | 'pack_royal' | 'pack_maharani';
  name: string;
  diamonds: number;
  bonusDiamonds: number;
  priceUsdCents: number;
  displayPrice: string;
  badge?: string;
  tagline: string;
}

export const FALLBACK_DIAMOND_PACKS: DiamondPackDef[] = [
  {
    id: 'pack_starter',
    name: 'Starter Sparkle',
    diamonds: 50,
    bonusDiamonds: 0,
    priceUsdCents: 99,
    displayPrice: '$0.99',
    tagline: 'Great for your first luxury shades or royal jutti',
  },
  {
    id: 'pack_popular',
    name: 'Popular Pouch',
    diamonds: 160,
    bonusDiamonds: 30,
    priceUsdCents: 249,
    displayPrice: '$2.49',
    badge: 'POPULAR',
    tagline: '130 + 30 bonus diamonds for a complete royal outfit',
  },
  {
    id: 'pack_royal',
    name: 'Royal Vault',
    diamonds: 400,
    bonusDiamonds: 100,
    priceUsdCents: 499,
    displayPrice: '$4.99',
    badge: 'BEST VALUE',
    tagline: '300 + 100 bonus diamonds for bridal & luxury sets',
  },
  {
    id: 'pack_maharani',
    name: 'Maharani Treasure',
    diamonds: 950,
    bonusDiamonds: 250,
    priceUsdCents: 999,
    displayPrice: '$9.99',
    badge: 'MAX BONUS',
    tagline: '700 + 250 bonus diamonds to unlock every premium look',
  },
];

export const APPROX_NPR_PER_USD = 135;

export interface DiamondRealValueEstimate {
  minUsd: number;
  maxUsd: number;
  bestUsd: number;
  bestNpr: number;
  minNpr: number;
  maxNpr: number;
  rangeUsdText: string;
  rangeNprText: string;
}

export function estimateDiamondRealValue(
  diamonds: number,
  packs: DiamondPackDef[] = FALLBACK_DIAMOND_PACKS
): DiamondRealValueEstimate {
  const safeCount = Math.max(0, diamonds);
  const rates = packs
    .filter((p) => p.diamonds > 0)
    .map((p) => p.priceUsdCents / 100 / p.diamonds);
  const minRate = rates.length > 0 ? Math.min(...rates) : 0.0105;
  const maxRate = rates.length > 0 ? Math.max(...rates) : 0.0198;

  const minUsd = safeCount * minRate;
  const maxUsd = safeCount * maxRate;
  const minNpr = Math.round(minUsd * APPROX_NPR_PER_USD);
  const maxNpr = Math.round(maxUsd * APPROX_NPR_PER_USD);

  const fmtUsd = (n: number) => (n < 1 ? `$${n.toFixed(2)}` : `$${n.toFixed(2)}`);
  const rangeUsdText =
    safeCount === 0
      ? '$0.00'
      : Math.abs(maxUsd - minUsd) < 0.02
        ? fmtUsd(minUsd)
        : `${fmtUsd(minUsd)}–${fmtUsd(maxUsd)}`;
  const rangeNprText =
    safeCount === 0
      ? 'Rs. 0'
      : minNpr === maxNpr
        ? `Rs. ${minNpr}`
        : `Rs. ${minNpr}–${maxNpr}`;

  return {
    minUsd,
    maxUsd,
    bestUsd: minUsd,
    bestNpr: minNpr,
    minNpr,
    maxNpr,
    rangeUsdText,
    rangeNprText,
  };
}

export interface PaymentConfigResponse {
  stripeConfigured: boolean;
  currency: 'usd';
  packs: DiamondPackDef[];
}

export interface CreateCheckoutResponse {
  url: string;
  sessionId: string;
}

export interface VerifySessionResponse {
  ok: boolean;
  diamonds: number;
  packId: DiamondPackDef['id'];
  packName: string;
  sessionId: string;
}

export function isAllowedCheckoutUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && parsed.hostname === 'checkout.stripe.com';
  } catch {
    return false;
  }
}

export function isRunningInIframe(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export async function fetchPaymentConfig(): Promise<PaymentConfigResponse> {
  const res = await fetch('/api/payments/config', { cache: 'no-store' });
  if (!res.ok) {
    throw new Error('Could not load diamond store configuration.');
  }
  return (await res.json()) as PaymentConfigResponse;
}

export async function createDiamondCheckoutSession(
  packId: DiamondPackDef['id']
): Promise<CreateCheckoutResponse> {
  const res = await fetch('/api/payments/create-checkout-session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ packId }),
  });
  const data = (await res.json().catch(() => ({}))) as {
    url?: string;
    sessionId?: string;
    error?: string;
  };
  if (!res.ok || !data.url || !data.sessionId) {
    throw new Error(data.error || 'Could not start Stripe Checkout.');
  }
  if (!isAllowedCheckoutUrl(data.url)) {
    throw new Error('Unexpected checkout destination URL.');
  }
  return { url: data.url, sessionId: data.sessionId };
}

export async function verifyDiamondCheckoutSession(
  sessionId: string
): Promise<VerifySessionResponse> {
  const res = await fetch('/api/payments/verify-session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId }),
  });
  const data = (await res.json().catch(() => ({}))) as Partial<VerifySessionResponse> & {
    error?: string;
  };
  if (!res.ok || !data.ok || typeof data.diamonds !== 'number' || !data.sessionId) {
    throw new Error(data.error || 'Payment verification failed.');
  }
  return data as VerifySessionResponse;
}
