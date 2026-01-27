import { PunishmentTier, IAPProductId, IAP_PRODUCTS } from '../types';

const TIER_CONFIG = {
  easy: {
    freeSnoozes: 2,
    doublingInterval: 2, // price doubles every 2 snoozes
    cap: 16,
  },
  medium: {
    freeSnoozes: 0,
    doublingInterval: 1,
    cap: 64,
  },
  hard: {
    freeSnoozes: 0,
    doublingInterval: 1,
    cap: 128,
  },
} as const;

export function getSnoozePrice(tier: PunishmentTier, snoozeCount: number): number {
  const config = TIER_CONFIG[tier];

  // Free snoozes
  if (snoozeCount < config.freeSnoozes) {
    return 0;
  }

  // Calculate paid snooze index
  const paidSnoozeIndex = snoozeCount - config.freeSnoozes;

  // Calculate price: $1 * 2^(index / doublingInterval)
  const doublings = Math.floor(paidSnoozeIndex / config.doublingInterval);
  const price = Math.pow(2, doublings);

  return Math.min(price, config.cap);
}

export function getIAPProductId(price: number): IAPProductId | null {
  if (price === 0) return null;

  const priceToProduct: Record<number, IAPProductId> = {
    1: IAP_PRODUCTS.SNOOZE_1,
    2: IAP_PRODUCTS.SNOOZE_2,
    4: IAP_PRODUCTS.SNOOZE_4,
    8: IAP_PRODUCTS.SNOOZE_8,
    16: IAP_PRODUCTS.SNOOZE_16,
    32: IAP_PRODUCTS.SNOOZE_32,
    64: IAP_PRODUCTS.SNOOZE_64,
    128: IAP_PRODUCTS.SNOOZE_128,
  };

  return priceToProduct[price] ?? null;
}

export function formatPrice(price: number): string {
  if (price === 0) return 'Free';
  return `$${price}`;
}

export function getTierDisplayName(tier: PunishmentTier): string {
  const names: Record<PunishmentTier, string> = {
    easy: "Don't hurt the bank",
    medium: "I need help",
    hard: "Punish me",
  };
  return names[tier];
}

export function getTierProgression(tier: PunishmentTier): string {
  const progressions: Record<PunishmentTier, string> = {
    easy: "Free → Free → $1 → $1 → $2 → $2 → ... → $16",
    medium: "$1 → $2 → $4 → $8 → ... → $64",
    hard: "$1 → $2 → $4 → $8 → ... → $128",
  };
  return progressions[tier];
}
