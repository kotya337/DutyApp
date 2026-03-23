import { create } from 'zustand';
import { getItem, setItem, KEYS } from './storage';
import { userStore } from './userStore';

export interface RankingEntry {
  id: string;
  name: string;
  reputation: number;
  rank: number;
}

type Period = 'week' | 'month' | 'all';

interface RankingStore {
  week: RankingEntry[];
  month: RankingEntry[];
  all: RankingEntry[];
  hydrated: boolean;
  hydrate: () => Promise<void>;
  getRanking: (period: Period) => RankingEntry[];
  getCurrentUserRank: (period: Period) => number;
}

const MOCK_NAMES = [
  'Алексей', 'Мария', 'Дмитрий', 'Анна', 'Иван', 'Елена', 'Сергей', 'Ольга',
  'Андрей', 'Наталья', 'Михаил', 'Татьяна', 'Пользователь', 'Екатерина', 'Павел',
];

function generateMockRanking(count: number, includeCurrent: boolean): RankingEntry[] {
  const entries: RankingEntry[] = [];
  const currentUser = userStore.getState().user;
  const currentRep = currentUser?.reputation ?? 1250;
  const used = new Set<number>();

  if (includeCurrent && currentUser) {
    entries.push({
      id: currentUser.id,
      name: currentUser.name,
      reputation: currentUser.reputation,
      rank: 0,
    });
  }

  for (let i = 0; i < count - (includeCurrent ? 1 : 0); i++) {
    let rep = Math.floor(Math.random() * 3000) + 100;
    while (used.has(rep)) rep = Math.floor(Math.random() * 3000) + 100;
    used.add(rep);
    const name = MOCK_NAMES[i % MOCK_NAMES.length];
    if (name === 'Пользователь' && includeCurrent) continue;
    entries.push({
      id: `mock_${i}`,
      name,
      reputation: rep,
      rank: 0,
    });
  }

  entries.sort((a, b) => b.reputation - a.reputation);
  entries.forEach((e, i) => {
    e.rank = i + 1;
  });
  return entries;
}

export const rankingStore = create<RankingStore>((set, get) => ({
  week: [],
  month: [],
  all: [],
  hydrated: false,

  hydrate: async () => {
    const [week, month, all] = await Promise.all([
      getItem<RankingEntry[]>(KEYS.RANKING_WEEK),
      getItem<RankingEntry[]>(KEYS.RANKING_MONTH),
      getItem<RankingEntry[]>(KEYS.RANKING_ALL),
    ]);

    const w = week && week.length > 0 ? week : generateMockRanking(50, true);
    const m = month && month.length > 0 ? month : generateMockRanking(50, true);
    const a = all && all.length > 0 ? all : generateMockRanking(100, true);

    // Ensure current user is in list and update position
    const currentUser = userStore.getState().user;
    const injectUser = (list: RankingEntry[]): RankingEntry[] => {
      if (!currentUser) return list;
      const without = list.filter((e) => e.id !== currentUser.id);
      const withUser = [...without, { id: currentUser.id, name: currentUser.name, reputation: currentUser.reputation, rank: 0 }];
      withUser.sort((x, y) => y.reputation - x.reputation);
      return withUser.map((e, i) => ({ ...e, rank: i + 1 }));
    };

    const weekFinal = injectUser(w);
    const monthFinal = injectUser(m);
    const allFinal = injectUser(a);

    set({ week: weekFinal, month: monthFinal, all: allFinal, hydrated: true });

    if (!week || week.length === 0) {
      setItem(KEYS.RANKING_WEEK, weekFinal);
      setItem(KEYS.RANKING_MONTH, monthFinal);
      setItem(KEYS.RANKING_ALL, allFinal);
    }
  },

  getRanking: (period) => {
    switch (period) {
      case 'week':
        return get().week;
      case 'month':
        return get().month;
      case 'all':
        return get().all;
    }
  },

  getCurrentUserRank: (period) => {
    const list = get().getRanking(period);
    const userId = userStore.getState().user?.id;
    const entry = list.find((e) => e.id === userId);
    return entry?.rank ?? 0;
  },
}));
