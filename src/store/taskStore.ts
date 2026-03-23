import { create } from 'zustand';
import type { Task } from '../types';
import { getItem, setItem, KEYS } from './storage';
import { getReputationForComplete } from '../utils/reputationCalculator';
import { userStore } from './userStore';
import { syncWidgetTasks } from '../native/widgetBridge';

type AddTaskInput = Pick<
  Task,
  'title' | 'deadline' | 'priority' | 'category' | 'isRepeating' | 'repeatPattern'
>;

interface TaskStore {
  tasks: Task[];
  hydrated: boolean;
  hydrate: () => Promise<void>;
  addTask: (task: AddTaskInput) => void;
  removeTask: (id: string) => void;
  completeTask: (id: string) => void;
  checkOverdueTasks: () => void;
  // Backward-compatible alias for existing calls.
  checkOverdue: () => void;
  getTasksForToday: () => Task[];
  getUpcomingTasks: () => Task[];
  getOverdueTasks: () => Task[];
  getArchiveTasks: () => Task[];
  refresh: () => Promise<void>;
}

function migrateTask(rawTask: Task): Task {
  const baseReputation = Math.abs(Number(rawTask.reputationValue) || 0);
  const status = rawTask.status as Task['status'];
  const wasOverdue =
    typeof rawTask.wasOverdue === 'boolean'
      ? rawTask.wasOverdue
      : status === 'overdue' || status === 'overdue_completed';

  let finalReputation =
    typeof rawTask.finalReputation === 'number' ? rawTask.finalReputation : 0;

  if (typeof rawTask.finalReputation !== 'number') {
    if (status === 'completed') finalReputation = baseReputation;
    else if (status === 'overdue' || status === 'overdue_completed') {
      finalReputation = -baseReputation;
    }
  }

  return {
    ...rawTask,
    reputationValue: baseReputation,
    deadline: new Date(rawTask.deadline),
    createdAt: new Date(rawTask.createdAt),
    completedAt: rawTask.completedAt ? new Date(rawTask.completedAt) : undefined,
    wasOverdue,
    finalReputation,
  };
}

function persistTasksAndWidget(tasks: Task[]): void {
  setItem(KEYS.TASKS, tasks);
  syncWidgetTasks(tasks);
}

const DEMO_TASKS: Task[] = [
  {
    id: '1',
    title: 'Утренняя зарядка',
    deadline: (() => {
      const d = new Date();
      d.setDate(d.getDate());
      d.setHours(8, 0, 0, 0);
      return d;
    })(),
    priority: 'medium',
    category: 'sport',
    status: 'active',
    reputationValue: 15,
    createdAt: new Date(),
    wasOverdue: false,
    finalReputation: 0,
  },
  {
    id: '2',
    title: 'Проверить почту',
    deadline: (() => {
      const d = new Date();
      d.setDate(d.getDate());
      d.setHours(10, 30, 0, 0);
      return d;
    })(),
    priority: 'low',
    category: 'work',
    status: 'active',
    reputationValue: 5,
    createdAt: new Date(),
    wasOverdue: false,
    finalReputation: 0,
  },
  {
    id: '3',
    title: 'Изучить React Native',
    deadline: (() => {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      d.setHours(18, 0, 0, 0);
      return d;
    })(),
    priority: 'high',
    category: 'study',
    status: 'active',
    reputationValue: 30,
    createdAt: new Date(),
    wasOverdue: false,
    finalReputation: 0,
  },
  {
    id: '4',
    title: 'Просроченная задача',
    deadline: (() => {
      const d = new Date();
      d.setDate(d.getDate() - 1);
      d.setHours(12, 0, 0, 0);
      return d;
    })(),
    priority: 'medium',
    category: 'home',
    status: 'overdue',
    reputationValue: 15,
    createdAt: new Date(),
    wasOverdue: true,
    finalReputation: -15,
  },
];

export const taskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  hydrated: false,

  hydrate: async () => {
    const raw = await getItem<Task[]>(KEYS.TASKS);
    const initialized = await getItem<boolean>(KEYS.INITIALIZED);
    let tasks: Task[];
    if (raw && raw.length > 0) {
      tasks = raw.map(migrateTask);
    } else if (initialized) {
      tasks = [];
    } else {
      tasks = DEMO_TASKS;
      await setItem(KEYS.TASKS, tasks);
      await setItem(KEYS.INITIALIZED, true);
    }
    set({ tasks, hydrated: true });
    persistTasksAndWidget(tasks);
  },

  addTask: (input) => {
    const rep = getReputationForComplete(input.priority);
    const task: Task = {
      ...input,
      id: `task_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      createdAt: new Date(),
      status: 'active',
      reputationValue: rep,
      wasOverdue: false,
      finalReputation: 0,
    };
    set((s) => ({ tasks: [...s.tasks, task] }));
    persistTasksAndWidget(get().tasks);
  },

  removeTask: (id) => {
    set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) }));
    persistTasksAndWidget(get().tasks);
  },

  completeTask: (id) => {
    const task = get().tasks.find((t) => t.id === id);
    if (!task || task.status === 'completed' || task.status === 'overdue_completed') return;

    const now = new Date();
    if (task.status === 'active') {
      userStore.getState().addReputation(task.reputationValue, true);
      set((s) => ({
        tasks: s.tasks.map((t) =>
          t.id === id
            ? {
                ...t,
                status: 'completed' as const,
                completedAt: now,
                wasOverdue: false,
                finalReputation: t.reputationValue,
              }
            : t
        ),
      }));
      persistTasksAndWidget(get().tasks);
      return;
    }

    // overdue -> overdue_completed (no extra RP: penalty already applied)
    if (task.status === 'overdue') {
      userStore.getState().addReputation(0, true);
      set((s) => ({
        tasks: s.tasks.map((t) =>
          t.id === id
            ? {
                ...t,
                status: 'overdue_completed' as const,
                completedAt: now,
                wasOverdue: true,
                finalReputation: -Math.abs(t.reputationValue),
              }
            : t
        ),
      }));
      persistTasksAndWidget(get().tasks);
    }
  },

  checkOverdueTasks: () => {
    const now = new Date();
    const tasks = get().tasks;
    let updated = false;
    const updatedTasks = tasks.map((task) => {
      if (task.status === 'active' && new Date(task.deadline).getTime() < now.getTime()) {
        updated = true;
        const penalty = -Math.abs(task.reputationValue);
        userStore.getState().addReputation(penalty, false);
        return {
          ...task,
          status: 'overdue' as const,
          wasOverdue: true,
          finalReputation: penalty,
        };
      }
      return task;
    });
    if (updated) {
      set({ tasks: updatedTasks });
      persistTasksAndWidget(updatedTasks);
    }
  },

  checkOverdue: () => {
    get().checkOverdueTasks();
  },

  getTasksForToday: () => {
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    return get()
      .tasks.filter(
        (t) =>
          t.status === 'active' &&
          t.deadline.getTime() <= endOfToday.getTime()
      )
      .sort((a, b) => a.deadline.getTime() - b.deadline.getTime());
  },

  getUpcomingTasks: () => {
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    return get()
      .tasks.filter((t) => t.status === 'active' && t.deadline.getTime() > endOfToday.getTime())
      .sort((a, b) => a.deadline.getTime() - b.deadline.getTime());
  },

  getOverdueTasks: () => {
    return get()
      .tasks.filter((t) => t.status === 'overdue')
      .sort((a, b) => a.deadline.getTime() - b.deadline.getTime());
  },

  getArchiveTasks: () => {
    return get()
      .tasks.filter((t) => t.status === 'completed' || t.status === 'overdue_completed')
      .sort((a, b) => {
        const aTime = a.completedAt ? a.completedAt.getTime() : a.createdAt.getTime();
        const bTime = b.completedAt ? b.completedAt.getTime() : b.createdAt.getTime();
        return bTime - aTime;
      });
  },

  refresh: async () => {
    get().checkOverdueTasks();
    await get().hydrate();
  },
}));
