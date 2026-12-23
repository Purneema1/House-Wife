import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CreditCard,
  Crown,
  ExternalLink,
  HelpCircle,
  Lock,
  ShieldCheck,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { SHOP_CATALOG } from '../game/catalog';
import {
  APPROX_NPR_PER_USD,
  DiamondPackDef,
  estimateDiamondRealValue,
} from '../game/payments';
import { sound } from '../game/sound';
import { ShopCategory, ShopItemDef, ShopItemId } from '../game/types';
import { RealDiamondCluster, RealDiamondIcon } from './RealDiamondIcon';
import { ShopItemPhoto } from './ShopItemPhoto';

type DiamondSubTab = 'packs' | 'catalog' | 'guide';
type CatalogFilter = 'all' | 'owned' | 'locked';

const CATEGORY_META: Array<{ id: Exclude<ShopCategory, 'groceries' | 'diamonds'>; label: string }> = [
  { id: 'dresses', label: 'Dresses & Sarees' },
  { id: 'shoes', label: 'Shoes & Heels' },
  { id: 'sunglasses', label: 'Sunglasses' },
  { id: 'appliances', label: '4K TV & Appliances' },
  { id: 'furniture', label: 'Royal Furniture' },
  { id: 'pets', label: 'Cute Pets & Reef' },
  { id: 'other', label: 'Creator & Lifestyle' },
];

interface DiamondDetailsPanelProps {
  diamondBalance: number;
  ownedItems: ShopItemId[];
  playerLevel: number;
  diamondPacks: DiamondPackDef[];
  stripeConfigured: boolean | null;
  paymentLoadingPack: string | null;
  paymentError: string | null;
  readyCheckoutUrl: { packName: string; url: string } | null;
  onStartPurchase: (pack: DiamondPackDef) => void;
  onBuyItem: (item: ShopItemDef) => void;
  onJumpCategory: (cat: ShopCategory) => void;
}

export const DiamondDetailsPanel: React.FC<DiamondDetailsPanelProps> = ({
  diamondBalance,
  ownedItems,
  playerLevel,
  diamondPacks,
  stripeConfigured,
  paymentLoadingPack,
  paymentError,
  readyCheckoutUrl,
  onStartPurchase,
  onBuyItem,
  onJumpCategory,
}) => {
  const [subTab, setSubTab] = useState<DiamondSubTab>('packs');
  const [catalogFilter, setCatalogFilter] = useState<CatalogFilter>('all');

  const allDiamondItems = useMemo(
    () =>
      SHOP_CATALOG.filter((item) => (item.diamondPrice ?? 0) > 0).sort(
        (a, b) => (a.diamondPrice ?? 0) - (b.diamondPrice ?? 0)
      ),
    []
  );

  const stats = useMemo(() => {
    const ownedSet = new Set(ownedItems);
    let totalValue = 0;
    let unlockedValue = 0;
    let ownedCount = 0;
    for (const item of allDiamondItems) {
      const cost = item.diamondPrice ?? 0;
      totalValue += cost;
      if (ownedSet.has(item.id)) {
        unlockedValue += cost;
        ownedCount += 1;
      }
    }
    const remainingValue = Math.max(0, totalValue - unlockedValue);
    const deficitAfterBalance = Math.max(0, remainingValue - diamondBalance);
    const progressPct = totalValue > 0 ? Math.min(100, Math.round((unlockedValue / totalValue) * 100)) : 0;
    return {
      totalItems: allDiamondItems.length,
      ownedCount,
      lockedCount: allDiamondItems.length - ownedCount,
      totalValue,
      unlockedValue,
      remainingValue,
      deficitAfterBalance,
      progressPct,
    };
  }, [allDiamondItems, ownedItems, diamondBalance]);

  const starterUnitCents = useMemo(() => {
    const starter = diamondPacks[0];
    if (!starter || starter.diamonds <= 0) return 1.98;
    return starter.priceUsdCents / starter.diamonds;
  }, [diamondPacks]);

  const groupedCatalog = useMemo(() => {
    const ownedSet = new Set(ownedItems);
    return CATEGORY_META.map((cat) => {
      const itemsInCat = allDiamondItems.filter((item) => item.category === cat.id);
      const ownedInCat = itemsInCat.filter((item) => ownedSet.has(item.id)).length;
      const subtotal = itemsInCat.reduce((sum, item) => sum + (item.diamondPrice ?? 0), 0);
      const filteredItems = itemsInCat.filter((item) => {
        const isOwned = ownedSet.has(item.id);
        if (catalogFilter === 'owned') return isOwned;
        if (catalogFilter === 'locked') return !isOwned;
        return true;
      });
      return {
        ...cat,
        totalCount: itemsInCat.length,
        ownedCount: ownedInCat,
        subtotal,
        items: filteredItems,
      };
    }).filter((group) => group.totalCount > 0);
  }, [allDiamondItems, ownedItems, catalogFilter]);

  const getPackExampleUnlock = (packDiamonds: number): string => {
    const affordable = allDiamondItems.filter((item) => (item.diamondPrice ?? 0) <= packDiamonds);
    if (affordable.length === 0) return 'Save up toward royal items';
    if (packDiamonds >= 900) return 'Unlocks nearly the entire 20-item luxury collection!';
    if (packDiamonds >= 350) return 'Can buy 4K TV + Canopy Bed + Cute Pets together';
    if (packDiamonds >= 140) return 'Can buy 4K OLED TV + Bridal Shoes, or 2 Cute Pets';
    return 'Can buy Royal Gold Jutti, Emerald Shades, or Espresso Bar';
  };

  return (
    <div className="space-y-4">
      {/* Hero Summary Card */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-violet-950 to-fuchsia-950 text-white p-4 border border-violet-400/30">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-sky-200 text-[11px] font-bold uppercase tracking-wider">
              <RealDiamondIcon className="w-4 h-4" sparkle />
              <span>Diamond Vault &amp; Full Details</span>
            </div>
            <h3 className="font-display text-lg font-bold mt-1 leading-tight">
              Premium Currency Overview
            </h3>
            <p className="text-xs text-slate-200/85 mt-1 leading-relaxed">
              Every diamond shown across the shop maps directly to real pack pricing ({stats.totalItems} exclusive items across Fashion, 85&quot; 4K OLED TV, Royal Furniture, Cute Pets &amp; Studio).
            </p>
          </div>
          <div className="px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-right shrink-0">
            <div className="text-[10px] text-sky-200 font-semibold uppercase tracking-wide">
              Available Balance
            </div>
            <div className="font-mono-num text-2xl font-extrabold text-white inline-flex items-center gap-1.5 mt-0.5">
              <RealDiamondIcon className="w-5 h-5" sparkle />
              <span>{diamondBalance.toLocaleString()}</span>
            </div>
            <div className="text-[10px] text-slate-200/80 font-mono-num mt-0.5">
              ≈ {estimateDiamondRealValue(diamondBalance, diamondPacks).rangeUsdText} USD
            </div>
          </div>
        </div>

        {/* Stat Strip */}
        <div className="grid grid-cols-3 gap-2 mt-3.5">
          <div className="rounded-xl bg-white/10 border border-white/10 px-2.5 py-2">
            <div className="text-[10px] text-slate-300 font-medium">Unlocked</div>
            <div className="font-mono-num text-sm font-bold text-white mt-0.5">
              {stats.ownedCount} / {stats.totalItems}
            </div>
            <div className="text-[9px] text-slate-300/80 font-mono-num mt-0.5">
              {stats.progressPct}% complete
            </div>
          </div>
          <div className="rounded-xl bg-white/10 border border-white/10 px-2.5 py-2">
            <div className="text-[10px] text-slate-300 font-medium">Total Value</div>
            <div className="font-mono-num text-sm font-bold text-amber-200 mt-0.5 inline-flex items-center gap-1">
              <RealDiamondIcon className="w-3.5 h-3.5" />
              <span>{stats.totalValue.toLocaleString()}</span>
            </div>
            <div className="text-[9px] text-amber-100/80 font-mono-num mt-0.5">
              ≈ {estimateDiamondRealValue(stats.totalValue, diamondPacks).rangeUsdText}
            </div>
          </div>
          <div className="rounded-xl bg-white/10 border border-white/10 px-2.5 py-2">
            <div className="text-[10px] text-slate-300 font-medium">Need to Max</div>
            <div className="font-mono-num text-sm font-bold text-sky-200 mt-0.5 inline-flex items-center gap-1">
              <RealDiamondIcon className="w-3.5 h-3.5" />
              <span>{stats.deficitAfterBalance.toLocaleString()}</span>
            </div>
            <div className="text-[9px] text-sky-100/80 font-mono-num mt-0.5">
              ≈ {estimateDiamondRealValue(stats.deficitAfterBalance, diamondPacks).rangeUsdText}
            </div>
          </div>
        </div>

        {/* Collection Progress Bar */}
        <div className="mt-3">
          <div className="flex items-center justify-between text-[11px] text-slate-200/90 mb-1">
            <span className="inline-flex items-center gap-1 flex-wrap">
              <span>Royal Collection Progress ({stats.unlockedValue.toLocaleString()} / {stats.totalValue.toLocaleString()}</span>
              <RealDiamondIcon className="w-3 h-3" />
              <span>)</span>
            </span>
            <span className="font-mono-num font-bold text-amber-200">{stats.progressPct}%</span>
          </div>
          <div className="h-2 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-300 via-fuchsia-400 to-amber-300 transition-all duration-300"
              style={{ width: `${stats.progressPct}%` }}
            />
          </div>
        </div>

        {/* Gateway Status Line */}
        <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between gap-2 flex-wrap text-[11px]">
          <div className="flex items-center gap-1.5 text-emerald-200">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Server-verified Stripe Checkout · No card data stored</span>
          </div>
          <span
            className={`px-2 py-0.5 rounded font-bold text-[10px] uppercase tracking-wide ${
              stripeConfigured === true
                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30'
                : stripeConfigured === false
                  ? 'bg-amber-500/20 text-amber-200 border border-amber-400/30'
                  : 'bg-white/10 text-slate-200 border border-white/20'
            }`}
          >
            {stripeConfigured === true
              ? 'Live Ready'
              : stripeConfigured === false
                ? 'Merchant Pending'
                : 'Checking...'}
          </span>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
        {(
          [
            { id: 'packs', label: 'Packs & Price', icon: CreditCard },
            { id: 'catalog', label: `Items (${stats.totalItems})`, icon: Crown },
            { id: 'guide', label: 'Rules & Info', icon: HelpCircle },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                sound.playTap();
                setSubTab(tab.id);
              }}
              className={`px-2 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition whitespace-nowrap ${
                active
                  ? 'bg-white text-violet-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* PACKS & PRICING TAB */}
      {subTab === 'packs' && (
        <div className="space-y-4">
          {stripeConfigured === false && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-amber-900 text-xs leading-relaxed space-y-1">
              <div className="font-bold text-amber-950">
                Merchant Account Not Connected Yet
              </div>
              <div>
                All Diamond pack prices, bonuses, and the full {stats.totalItems}-item luxury catalog are ready to view below. Real payments are currently paused until a merchant account is connected.
              </div>
              <div className="text-[11px] text-amber-800">
                Later, add <span className="font-mono font-semibold">STRIPE_SECRET_KEY</span> in{' '}
                <span className="font-semibold">Settings → Secrets</span> to turn on live checkout immediately.
              </div>
            </div>
          )}

          {paymentError && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-3 text-rose-700 text-xs font-medium">
              {paymentError}
            </div>
          )}

          {readyCheckoutUrl && (
            <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-emerald-900">
                <div className="font-bold">Secure checkout ready for {readyCheckoutUrl.packName}</div>
                <div>Open Stripe Checkout in a new tab to complete your payment safely.</div>
              </div>
              <a
                href={readyCheckoutUrl.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Stripe Checkout</span>
              </a>
            </div>
          )}

          {/* Detailed Pack Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {diamondPacks.map((pack, idx) => {
              const isLoading = paymentLoadingPack === pack.id;
              const isFeatured = Boolean(pack.badge);
              const tier = (Math.min(4, idx + 1) as 1 | 2 | 3 | 4);
              const baseDiamonds = Math.max(0, pack.diamonds - pack.bonusDiamonds);
              const bonusPct =
                baseDiamonds > 0 && pack.bonusDiamonds > 0
                  ? Math.round((pack.bonusDiamonds / baseDiamonds) * 100)
                  : 0;
              const usdVal = pack.priceUsdCents / 100;
              const perDiamondUsd = pack.diamonds > 0 ? usdVal / pack.diamonds : 0;
              const unitCents = pack.diamonds > 0 ? pack.priceUsdCents / pack.diamonds : starterUnitCents;
              const savePct =
                starterUnitCents > 0
                  ? Math.max(0, Math.round((1 - unitCents / starterUnitCents) * 100))
                  : 0;
              const approxNpr = Math.round(usdVal * APPROX_NPR_PER_USD);

              return (
                <div
                  key={pack.id}
                  className={`relative p-4 rounded-2xl border flex flex-col justify-between gap-3 ${
                    isFeatured
                      ? 'border-violet-300 bg-gradient-to-br from-violet-50/90 to-fuchsia-50/70 shadow-sm'
                      : 'border-slate-200 bg-slate-50/90'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <RealDiamondCluster tier={tier} className="w-12 h-12" />
                        <div className="min-w-0">
                          <h4 className="font-display font-bold text-slate-900 text-sm leading-tight truncate">
                            {pack.name}
                          </h4>
                          <div className="font-mono-num text-sm sm:text-base font-extrabold text-violet-700 inline-flex items-center gap-1 whitespace-nowrap">
                            <RealDiamondIcon className="w-4 h-4" />
                            <span>{pack.diamonds} Diamonds</span>
                          </div>
                        </div>
                      </div>
                      {pack.badge && (
                        <span className="text-[10px] font-bold uppercase tracking-wide text-amber-800 bg-amber-100 border border-amber-300 px-1.5 py-0.5 rounded shrink-0">
                          {pack.badge}
                        </span>
                      )}
                    </div>

                    {/* Exact Breakdown Pills */}
                    <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-[11px]">
                      <div className="rounded-lg bg-white/80 border border-slate-200/80 px-2 py-1.5">
                        <div className="text-[10px] text-slate-500 font-medium">Breakdown</div>
                        <div className="font-mono-num font-bold text-slate-800">
                          {baseDiamonds}
                          {pack.bonusDiamonds > 0 ? ` + ${pack.bonusDiamonds} bonus` : ' base'}
                        </div>
                      </div>
                      <div className="rounded-lg bg-white/80 border border-slate-200/80 px-2 py-1.5">
                        <div className="text-[10px] text-slate-500 font-medium">Rate / Diamond</div>
                        <div className="font-mono-num font-bold text-violet-700">
                          ${perDiamondUsd.toFixed(4)}
                        </div>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-[11px]">
                      <span className="text-slate-600 font-medium">
                        {pack.displayPrice} USD{' '}
                        <span className="text-slate-400">(≈ Rs. {approxNpr} est.)</span>
                      </span>
                      {savePct > 0 ? (
                        <span className="font-bold text-emerald-700">
                          Save {savePct}%{bonusPct > 0 ? ` · +${bonusPct}%` : ''}
                        </span>
                      ) : (
                        <span className="text-slate-500 font-medium">Standard rate</span>
                      )}
                    </div>

                    <p className="text-xs text-slate-600 mt-1.5 leading-snug">{pack.tagline}</p>
                    <div className="text-[11px] font-medium text-fuchsia-700 mt-1 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 shrink-0" />
                      <span>{getPackExampleUnlock(pack.diamonds)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isLoading || stripeConfigured === false}
                    onClick={() => onStartPurchase(pack)}
                    className={`w-full py-2.5 px-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition min-h-[42px] text-center leading-tight ${
                      stripeConfigured === false
                        ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        : isLoading
                          ? 'bg-violet-400 text-white cursor-wait'
                          : 'bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white active:scale-95'
                    }`}
                  >
                    <RealDiamondIcon className="w-4 h-4 shrink-0" />
                    <span className="truncate">
                      {isLoading
                        ? 'Starting Checkout...'
                        : stripeConfigured === false
                          ? `${pack.displayPrice} USD · Coming Soon`
                          : `Buy for ${pack.displayPrice} USD`}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Full Pack Comparison Table */}
          <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white">
            <div className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
              <h4 className="font-display text-xs font-bold text-slate-900 uppercase tracking-wide">
                Pack Value Comparison Table
              </h4>
              <span className="text-[10px] text-slate-500 font-medium">
                Billed in USD · NPR ≈ {APPROX_NPR_PER_USD}/$
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[11px] min-w-[440px]">
                <thead className="bg-slate-50/60 text-slate-500 border-b border-slate-100">
                  <tr>
                    <th className="py-2 px-3 font-semibold">Pack</th>
                    <th className="py-2 px-2 font-semibold text-right">Base</th>
                    <th className="py-2 px-2 font-semibold text-right">Bonus</th>
                    <th className="py-2 px-2 font-semibold text-right">Total</th>
                    <th className="py-2 px-2 font-semibold text-right">Price</th>
                    <th className="py-2 px-3 font-semibold text-right">Per Gem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {diamondPacks.map((pack) => {
                    const base = Math.max(0, pack.diamonds - pack.bonusDiamonds);
                    const perDia = (pack.priceUsdCents / 100) / Math.max(1, pack.diamonds);
                    return (
                      <tr key={pack.id} className={pack.badge ? 'bg-violet-50/40' : ''}>
                        <td className="py-2 px-3 font-semibold text-slate-900">
                          {pack.name}
                        </td>
                        <td className="py-2 px-2 text-right font-mono-num text-slate-600">
                          {base}
                        </td>
                        <td className="py-2 px-2 text-right font-mono-num text-emerald-700 font-semibold">
                          {pack.bonusDiamonds > 0 ? `+${pack.bonusDiamonds}` : '—'}
                        </td>
                        <td className="py-2 px-2 text-right font-mono-num font-bold text-violet-700">
                          {pack.diamonds}
                        </td>
                        <td className="py-2 px-2 text-right font-mono-num font-semibold text-slate-900">
                          {pack.displayPrice}
                        </td>
                        <td className="py-2 px-3 text-right font-mono-num text-slate-600">
                          ${perDia.toFixed(4)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* FULL DIAMOND ITEMS CATALOG TAB */}
      {subTab === 'catalog' && (
        <div className="space-y-3.5">
          {/* Filter Strip */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100">
              {(
                [
                  { id: 'all', label: `All (${stats.totalItems})` },
                  { id: 'owned', label: `Owned (${stats.ownedCount})` },
                  { id: 'locked', label: `Locked (${stats.lockedCount})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    setCatalogFilter(f.id);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition ${
                    catalogFilter === f.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="text-[11px] font-semibold text-violet-700 font-mono-num inline-flex items-center gap-1">
              <span>Remaining:</span>
              <RealDiamondIcon className="w-3.5 h-3.5" />
              <span>{stats.remainingValue.toLocaleString()}</span>
              <span className="text-slate-500 font-normal">
                (≈ {estimateDiamondRealValue(stats.remainingValue, diamondPacks).rangeUsdText})
              </span>
            </div>
          </div>

          {/* Grouped Category Price Chart */}
          <div className="space-y-3">
            {groupedCatalog.map((group) => {
              if (group.items.length === 0) return null;
              return (
                <div
                  key={group.id}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
                >
                  <div className="px-3.5 py-2.5 bg-gradient-to-r from-slate-50 to-violet-50/60 border-b border-slate-200 flex items-center justify-between gap-2">
                    <div>
                      <h4 className="font-display font-bold text-slate-900 text-xs sm:text-sm">
                        {group.label}
                      </h4>
                      <div className="text-[10px] text-slate-500 font-medium">
                        {group.ownedCount} of {group.totalCount} owned · Category total{' '}
                        <span className="font-mono-num font-bold text-violet-700 inline-flex items-center gap-0.5 align-middle">
                          <RealDiamondIcon className="w-3 h-3" />
                          <span>{group.subtotal}</span>
                          <span className="font-normal text-slate-500">
                            (≈ {estimateDiamondRealValue(group.subtotal, diamondPacks).rangeUsdText})
                          </span>
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playTap();
                        onJumpCategory(group.id);
                      }}
                      className="text-[11px] font-bold text-violet-700 hover:text-violet-900 inline-flex items-center gap-0.5 shrink-0"
                    >
                      <span>Shop Tab</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {group.items.map((item) => {
                      const cost = item.diamondPrice ?? 0;
                      const isOwned = ownedItems.includes(item.id);
                      const levelLocked = item.minLevel ? playerLevel < item.minLevel : false;
                      const shortage = Math.max(0, cost - diamondBalance);
                      const canBuy = !isOwned && !levelLocked && shortage === 0;

                      return (
                        <div
                          key={item.id}
                          className="p-3 flex items-center gap-3 hover:bg-slate-50/70 transition"
                        >
                          <ShopItemPhoto itemId={item.id} className="w-12 h-12 shrink-0" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h5 className="font-display font-bold text-slate-900 text-xs sm:text-sm leading-tight truncate">
                                {item.name}
                              </h5>
                            </div>
                            <div className="text-[10px] font-medium text-violet-600 mt-0.5">
                              {item.roomLabel}
                            </div>
                            <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                              {item.description}
                            </p>
                          </div>

                          <div className="shrink-0 flex flex-col items-end gap-1">
                            <span className="font-mono-num text-xs font-extrabold text-violet-700 inline-flex items-center gap-1">
                              <RealDiamondIcon className="w-3.5 h-3.5" />
                              {cost}
                            </span>
                            <span className="text-[9px] font-mono-num text-slate-500 leading-none">
                              ≈ {estimateDiamondRealValue(cost, diamondPacks).rangeUsdText}
                            </span>

                            {isOwned ? (
                              <span className="px-2 py-1 rounded-lg bg-emerald-100 text-emerald-700 text-[10px] font-bold inline-flex items-center gap-1">
                                <Check className="w-3 h-3" />
                                Owned
                              </span>
                            ) : levelLocked ? (
                              <span className="px-2 py-1 rounded-lg bg-slate-100 text-slate-500 text-[10px] font-bold inline-flex items-center gap-1">
                                <Lock className="w-3 h-3" />
                                Lv.{item.minLevel}
                              </span>
                            ) : canBuy ? (
                              <button
                                type="button"
                                onClick={() => onBuyItem(item)}
                                className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-amber-500 to-fuchsia-600 hover:from-amber-600 hover:to-fuchsia-700 text-white text-[10px] font-bold active:scale-95 transition whitespace-nowrap"
                              >
                                Buy Now
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  sound.playTap();
                                  setSubTab('packs');
                                }}
                                className="px-2 py-1 rounded-lg bg-violet-100 hover:bg-violet-200 text-violet-700 text-[10px] font-bold whitespace-nowrap transition"
                              >
                                +{shortage} needed
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* RULES & PAYMENT GUIDE TAB */}
      {subTab === 'guide' && (
        <div className="space-y-3">
          {/* Dual Currency Explained */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5">
              <div className="flex items-center gap-2 text-emerald-800 font-display font-bold text-sm">
                <Wallet className="w-4 h-4" />
                <span>Game Cash ($)</span>
              </div>
              <ul className="mt-2 space-y-1 text-xs text-emerald-950/85 list-disc list-inside leading-relaxed">
                <li>Earned from chores, Umesh&apos;s job, garden &amp; festivals.</li>
                <li>Buys groceries, basic dresses, shoes, shades, classic furniture &amp; pets.</li>
                <li>Unlocks all House Upgrades (Level 1 to Level 5).</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 to-fuchsia-50/70 p-3.5">
              <div className="flex items-center gap-2 text-violet-800 font-display font-bold text-sm">
                <RealDiamondIcon className="w-4 h-4" sparkle />
                <span>Luxury Diamonds</span>
              </div>
              <ul className="mt-2 space-y-1 text-xs text-violet-950/85 list-disc list-inside leading-relaxed">
                <li>Purchased securely via real payment (Stripe Checkout).</li>
                <li>Unlocks 85&quot; 4K OLED TV, Canopy Bed, Royal Sofa &amp; Chandelier.</li>
                <li>Includes Snowy Persian Cat, Pomeranian Pup, Reef Aquarium &amp; Bridal Wear.</li>
              </ul>
            </div>
          </div>

          {/* 4-Step How To Buy */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
            <h4 className="font-display font-bold text-slate-900 text-sm mb-2.5">
              How Real-Money Diamond Top-Up Works
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                {
                  step: '1',
                  title: 'Choose a Diamond Pack',
                  desc: 'Pick Starter (50 Diamonds), Popular (160), Royal (400), or Maharani (950).',
                },
                {
                  step: '2',
                  title: 'Pay Safely via Stripe',
                  desc: 'Complete checkout on Stripe (card details never touch this app).',
                },
                {
                  step: '3',
                  title: 'Server Verification',
                  desc: 'Our server checks payment status directly with Stripe before adding Diamonds.',
                },
                {
                  step: '4',
                  title: 'Instant Credit & Sync',
                  desc: 'Diamonds appear in your balance and save automatically to your account.',
                },
              ].map((s) => (
                <div
                  key={s.step}
                  className="rounded-xl bg-white border border-slate-200 p-2.5 flex items-start gap-2.5"
                >
                  <div className="w-6 h-6 rounded-full bg-violet-600 text-white font-mono-num text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {s.step}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900">{s.title}</div>
                    <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Currency & Safety Notes */}
          <div className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-2 text-xs text-slate-600 leading-relaxed">
            <div className="font-bold text-slate-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Important Notes</span>
            </div>
            <p>
              • Approximate NPR prices shown on packs use <strong>1 USD ≈ Rs. {APPROX_NPR_PER_USD}</strong> for reference only; your bank/card is billed in <strong>USD</strong> by Stripe.
            </p>
            <p>
              • <strong>Merchant Status:</strong> Real-money checkout is safely disabled while no merchant account is connected. No payment is taken or simulated. Once you connect a Stripe merchant account (or integrate eSewa/Khalti merchant credentials later), buying Diamonds will go live right away.
            </p>
            <p>
              • Purchased Diamonds and unlocked royal items stay saved permanently on your Google-linked cloud profile (sign in with Google so you don&apos;t lose them when switching devices).
            </p>
            <p>
              • Duplicate verification is blocked server-side, so every paid Stripe session credits your balance once safely.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
