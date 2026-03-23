import { create } from 'zustand';
import type { User } from '../types';
import { getItem, setItem, KEYS } from './storage';
import { getCurrentRank } from '../constants/ranks';
import { getCurrentCrown } from '../constants/crowns';
import { toDateString, getDaysBetween } from '../utils/dateUtils';

interface UserStore {
  user: User | null;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  addReputation: (delta: number, taskCompleted: boolean) => void;
  setHistoricalMaxRank: (rankLabel: string) => void;
  getWeeklyCompletionPercent: () => number;
}

const DEMO_USER: User = {
  id: 'user_1',
  name: 'Пользователь',
  reputation: 1250,
  totalTasksCompleted: 347,
  currentStreak: 12,
  bestStreak: 45,
  historicalMaxRank: 'Серебро V',
  prestigeLevel: 3,
  totalLifetimeReputation: 40000,
  createdAt: new Date(),
  lastCompletedDate: toDateString(new Date()),
};

function parseUser(u: User): User {
  return {
    ...u,
    createdAt: new Date(u.createdAt),
  };
}

export const userStore = create<UserStore>((set, get) => ({
  user: null,
  hydrated: false,

  hydrate: async () => {
    const initialized = await getItem<boolean>(KEYS.INITIALIZED);
    const raw = await getItem<User>(KEYS.USER);
    const user = raw ? parseUser(raw) : initialized ? null : DEMO_USER;
    if (!initialized && user) {
      await setItem(KEYS.USER, user);
    }
    set({ user, hydrated: true });
  },

  addReputation: (delta, taskCompleted) => {
    const u = get().user;
    if (!u) return;

    let currentStreak = u.currentStreak;
    let bestStreak = u.bestStreak;
    const today = toDateString(new Date());

    if (taskCompleted) {
      const last = u.lastCompletedDate;
      if (last) {
        const daysBetween = getDaysBetween(new Date(last), new Date());
        if (daysBetween === 0) {
          // already completed today, no streak change
        } else if (daysBetween === 1) {
          currentStreak = u.currentStreak + 1;
          bestStreak = Math.max(bestStreak, currentStreak);
        } else {
          currentStreak = 1;
        }
      } else {
        currentStreak = 1;
      }
    }

    const reputation = Math.max(0, u.reputation + delta);
    const totalLifetimeReputation = u.totalLifetimeReputation + Math.max(0, delta);
    const totalTasksCompleted = u.totalTasksCompleted + (taskCompleted ? 1 : 0);

    const newUser: User = {
      ...u,
      reputation,
      totalTasksCompleted,
      currentStreak,
      bestStreak,
      totalLifetimeReputation,
      lastCompletedDate: taskCompleted ? today : u.lastCompletedDate,
    };

    const rank = getCurrentRank(reputation);
    if (rank.tierLabel.localeCompare(u.historicalMaxRank, undefined, { sensitivity: 'base' }) > 0) {
      newUser.historicalMaxRank = rank.tierLabel;
    }
    const crown = getCurrentCrown(totalLifetimeReputation);
    newUser.prestigeLevel = crown.level;

    set({ user: newUser });
    setItem(KEYS.USER, newUser);
  },

  setHistoricalMaxRank: (rankLabel) => {
    const u = get().user;
    if (!u) return;
    const next = { ...u, historicalMaxRank: rankLabel };
    set({ user: next });
    setItem(KEYS.USER, next);
  },

  getWeeklyCompletionPercent: () => {
    // Mock: assume 87% if we have tasks completed
    const u = get().user;
    if (!u || u.totalTasksCompleted === 0) return 0;
    return 87;
  },
}));
