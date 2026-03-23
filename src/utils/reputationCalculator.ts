import type { TaskPriority } from '../types';

export const REPUTATION_BY_PRIORITY: Record<TaskPriority, number> = {
  low: 5,
  medium: 15,
  high: 30,
};

export const PENALTY_OVERDUE = 15;

export function getReputationForComplete(priority: TaskPriority): number {
  return REPUTATION_BY_PRIORITY[priority];
}

export function getPenaltyForOverdue(): number {
  return PENALTY_OVERDUE;
}
