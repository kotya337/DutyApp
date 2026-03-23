export const CROWNS = [
  { level: 1, required: 5000, icon: '🥉', name: 'Бронзовая корона' },
  { level: 2, required: 10000, icon: '🥈', name: 'Серебряная корона' },
  { level: 3, required: 20000, icon: '🥇', name: 'Золотая корона' },
  { level: 4, required: 40000, icon: '👑', name: 'Платиновая корона' },
  { level: 5, required: 80000, icon: '👑👑', name: 'Двойная корона' },
] as const;

type CrownItem = (typeof CROWNS)[number];

export function getCurrentCrown(totalLifetimeReputation: number) {
  let current: CrownItem = CROWNS[0];
  for (const c of CROWNS) {
    if (totalLifetimeReputation >= c.required) current = c;
  }
  return current;
}

export function getNextCrown(totalLifetimeReputation: number) {
  for (const c of CROWNS) {
    if (totalLifetimeReputation < c.required) return c;
  }
  return null;
}
