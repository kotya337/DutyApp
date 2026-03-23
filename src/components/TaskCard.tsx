import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Text } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import type { Task } from '../types';
import { COLORS } from '../constants/colors';

interface TaskCardProps {
  task: Task;
  onToggle: () => void;
  onPress?: () => void;
}

const categoryLabels: Record<Task['category'], string> = {
  work: 'Работа',
  sport: 'Спорт',
  study: 'Учёба',
  home: 'Дом',
  other: 'Другое',
};

function getCountdown(deadline: Date): { text: string; color: string } {
  const now = Date.now();
  const end = deadline.getTime();
  if (end <= now) {
    return { text: 'Просрочено', color: COLORS.danger };
  }
  const diffMs = end - now;
  const diffMin = Math.floor(diffMs / (60 * 1000));
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours >= 1) {
    return { text: `Осталось ${diffHours} ч`, color: COLORS.warning };
  }
  return { text: `Осталось ${diffMin} мин`, color: COLORS.warning };
}

const OVERDUE_PENALTY_RP = 15;

export function TaskCard({ task, onToggle, onPress }: TaskCardProps) {
  const isOverdue = task.status === 'overdue';
  const isCompleted = task.status === 'completed' || task.status === 'overdue_completed';
  const isOverdueCompleted = task.status === 'overdue_completed';
  const rpColor =
    isOverdue || isOverdueCompleted
      ? COLORS.danger
      : task.reputationValue >= 0
        ? COLORS.success
        : COLORS.danger;
  const rpText = isOverdue || isOverdueCompleted
    ? `-${Math.abs(task.reputationValue || OVERDUE_PENALTY_RP)} RP`
    : `${task.reputationValue >= 0 ? '+' : ''}${task.reputationValue} RP`;

  const [countdown, setCountdown] = useState(() => getCountdown(task.deadline));

  useEffect(() => {
    if (isCompleted || isOverdue) return;
    const update = () => setCountdown(getCountdown(task.deadline));
    update();
    const id = setInterval(update, 60 * 1000);
    return () => clearInterval(id);
  }, [task.deadline, isCompleted, isOverdue]);

  const deadlineStr = task.deadline.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
  const completedStr = task.completedAt
    ? task.completedAt.toLocaleString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.card,
        isOverdue && styles.cardOverdue,
        isCompleted && styles.cardCompleted,
        isOverdue && styles.cardOverdueGlow,
      ]}
    >
      {task.priority === 'high' && (
        <LinearGradient
          colors={COLORS.gradients.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.priorityStrip}
        />
      )}
      <View style={styles.row}>
        {isOverdueCompleted ? (
          <Text style={styles.overdueIcon}>⚠️</Text>
        ) : (
          <Pressable onPress={onToggle} disabled={isCompleted} style={styles.checkWrap}>
            <LinearGradient
              colors={COLORS.gradients.primary}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.checkGradient}
            >
              <View style={styles.checkInner}>
                <Text style={styles.checkSymbol}>{isCompleted ? '✓' : ''}</Text>
              </View>
            </LinearGradient>
          </Pressable>
        )}
        <View style={styles.content}>
          <Text
            variant="titleMedium"
            numberOfLines={2}
            style={[styles.title, isCompleted && styles.titleStrike]}
          >
            {task.title}
          </Text>
          <View style={styles.meta}>
            <Text variant="bodySmall" style={styles.secondary}>
              {categoryLabels[task.category]} • {deadlineStr}
            </Text>
            <Text variant="labelMedium" style={[styles.rp, { color: rpColor }]}>
              {isOverdueCompleted ? `${rpText} (списано)` : rpText}
            </Text>
          </View>
          {completedStr && (
            <Text variant="bodySmall" style={styles.secondary}>
              Выполнено: {completedStr}
            </Text>
          )}
          {task.status === 'completed' && typeof task.timeSpent === 'number' && (
            <Text variant="bodySmall" style={styles.secondary}>
              Время выполнения: {task.timeSpent} мин
            </Text>
          )}
          {!isCompleted && (
            <Text variant="labelSmall" style={[styles.countdown, { color: countdown.color }]}>
              {countdown.text}
            </Text>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    overflow: 'hidden',
  },
  cardOverdue: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
  },
  cardCompleted: {
    opacity: 0.8,
  },
  cardOverdueGlow: {
    shadowColor: COLORS.danger,
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
    elevation: 4,
  },
  priorityStrip: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkWrap: {
    marginRight: 4,
  },
  checkGradient: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    ...COLORS.glow,
  },
  checkInner: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkSymbol: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  content: {
    flex: 1,
    marginLeft: 8,
  },
  title: {
    color: COLORS.text.primary,
  },
  titleStrike: {
    textDecorationLine: 'line-through',
    color: COLORS.text.secondary,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  secondary: {
    color: COLORS.text.secondary,
  },
  rp: {
    fontWeight: '600',
  },
  countdown: {
    marginTop: 4,
    fontWeight: '600',
    color: COLORS.warning,
  },
  overdueIcon: {
    fontSize: 24,
    width: 24,
    textAlign: 'center',
  },
});
