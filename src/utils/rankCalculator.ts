import { getCurrentRank } from '../constants/ranks';

export { getCurrentRank } from '../constants/ranks';

export function getProgressToNextRank(reputation: number): {
  current: number;
  needed: number;
  percent: number;
  rankLabel: string;
} {
  const rank = getCurrentRank(reputation);
  const rangeSize = rank.max - rank.min + 1;
  const currentInTier = reputation - rank.min;
  return {
    current: currentInTier,
    needed: rangeSize,
    percent: Math.min(100, (currentInTier / rangeSize) * 100),
    rankLabel: rank.tierLabel,
  };
}
