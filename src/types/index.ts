export interface Task {
  id: string;
  title: string;
  deadline: Date;
  priority: 'low' | 'medium' | 'high';
  category: 'work' | 'sport' | 'study' | 'home' | 'other';
  status: 'active' | 'completed' | 'overdue' | 'overdue_completed';
  reputationValue: number;
  createdAt: Date;
  completedAt?: Date;
  timeSpent?: number; // minutes
  wasOverdue: boolean;
  finalReputation: number;
  isRepeating?: boolean;
  repeatPattern?: 'daily' | 'weekly' | 'monthly';
}

export interface User {
  id: string;
  name: string;
  avatar?: string;
  reputation: number;
  totalTasksCompleted: number;
  currentStreak: number;
  bestStreak: number;
  historicalMaxRank: string;
  prestigeLevel: number;
  totalLifetimeReputation: number;
  createdAt: Date;
  lastCompletedDate?: string; // YYYY-MM-DD for streak calculation
}

export interface Rank {
  name: string;
  tier: number;
  minReputation: number;
  maxReputation: number;
  icon: string;
  color: string;
}

export interface Crown {
  level: number;
  requiredReputation: number;
  icon: string;
  name: string;
}

export type TaskPriority = Task['priority'];
export type TaskCategory = Task['category'];
export type TaskStatus = Task['status'];
