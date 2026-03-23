export const RANKS = [
  { name: 'Новичок', min: 0, max: 199, color: '#9CA3AF', icon: '🌱' },
  { name: 'Бронза', min: 200, max: 499, color: '#CD7F32', icon: '🥉' },
  { name: 'Серебро', min: 500, max: 999, color: '#C0C0C0', icon: '🥈' },
  { name: 'Золото', min: 1000, max: 1999, color: '#FFD700', icon: '🥇' },
  { name: 'Платина', min: 2000, max: 4999, color: '#E5E4E2', icon: '💎' },
] as const;

const TIER_NAMES = ['I', 'II', 'III', 'IV', 'V'] as const;
const TIERS_PER_RANK = 5;

export interface RankInfo {
  name: string;
  tierLabel: string; // e.g. "Бронза III"
  min: number;
  max: number;
  color: string;
  icon: string;
  tier: number; // 1-5
  rankIndex: number;
}

export function getCurrentRank(reputation: number): RankInfo {
  const clamped = Math.max(0, reputation);
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (clamped >= RANKS[i].min) {
      const rank = RANKS[i];
      const rangeSize = rank.max - rank.min + 1;
      const tierSize = rangeSize / TIERS_PER_RANK;
      const posInRank = clamped - rank.min;
      const tierIndex = Math.min(
        Math.floor(posInRank / tierSize),
        TIERS_PER_RANK - 1
      );
      const tier = tierIndex + 1;
      const tierMin = rank.min + tierSize * tierIndex;
      const tierMax = rank.min + tierSize * (tierIndex + 1) - 1;
      return {
        name: rank.name,
        tierLabel: `${rank.name} ${TIER_NAMES[tierIndex]}`,
        min: tierMin,
        max: tierMax,
        color: rank.color,
        icon: rank.icon,
        tier,
        rankIndex: i,
      };
    }
  }
  const r = RANKS[0];
  return {
    name: r.name,
    tierLabel: `${r.name} ${TIER_NAMES[0]}`,
    min: r.min,
    max: r.max,
    color: r.color,
    icon: r.icon,
    tier: 1,
    rankIndex: 0,
  };
}
