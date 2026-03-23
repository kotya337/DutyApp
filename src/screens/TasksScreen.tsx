import React, { useState, useCallback, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, Pressable } from 'react-native';
import { Text, Button } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { taskStore } from '../store/taskStore';
import { TaskCard } from '../components/TaskCard';
import { COLORS } from '../constants/colors';

type Tab = 'today' | 'upcoming' | 'overdue' | 'archive';
type ArchiveFilter = 'all' | 'onTime' | 'late';

interface TasksScreenProps {
  onAddTask: () => void;
}

export function TasksScreen({ onAddTask }: TasksScreenProps) {
  const [tab, setTab] = useState<Tab>('today');
  const [refreshing, setRefreshing] = useState(false);
  const [archiveFilter, setArchiveFilter] = useState<ArchiveFilter>('all');

  const getToday = taskStore((s) => s.getTasksForToday);
  const getUpcoming = taskStore((s) => s.getUpcomingTasks);
  const getOverdue = taskStore((s) => s.getOverdueTasks);
  const getArchive = taskStore((s) => s.getArchiveTasks);
  const completeTask = taskStore((s) => s.completeTask);
  const checkOverdueTasks = taskStore((s) => s.checkOverdueTasks);
  const refresh = taskStore((s) => s.refresh);

  useEffect(() => {
    checkOverdueTasks();
    const interval = setInterval(checkOverdueTasks, 60 * 1000);
    return () => clearInterval(interval);
  }, [checkOverdueTasks]);

  const onTabPress = useCallback(
    (key: Tab) => {
      setTab(key);
      checkOverdueTasks();
    },
    [checkOverdueTasks]
  );

  const rawList =
    tab === 'today'
      ? getToday()
      : tab === 'upcoming'
        ? getUpcoming()
        : tab === 'overdue'
          ? getOverdue()
          : getArchive();

  const list =
    tab !== 'archive'
      ? rawList
      : rawList.filter((task) => {
          if (archiveFilter === 'all') return true;
          if (archiveFilter === 'onTime') return task.status === 'completed';
          return task.status === 'overdue_completed';
        });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    checkOverdueTasks();
    await refresh();
    setRefreshing(false);
  }, [checkOverdueTasks, refresh]);

  return (
    <View style={styles.container}>
      <View style={styles.tabs}>
        {(
          [
            { key: 'today' as Tab, label: 'Сегодня' },
            { key: 'upcoming' as Tab, label: 'Предстоящее' },
            { key: 'overdue' as Tab, label: 'Просрочено' },
            { key: 'archive' as Tab, label: 'Архив' },
          ] as const
        ).map(({ key, label }) => (
          <Pressable key={key} onPress={() => onTabPress(key)} style={styles.tabWrap}>
            <Text style={[styles.tab, tab === key && styles.tabActive]}>
              {label}
            </Text>
            {tab === key && (
              <LinearGradient
                colors={COLORS.gradients.primary}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.tabIndicator}
              />
            )}
          </Pressable>
        ))}
      </View>
      {tab === 'archive' && (
        <View style={styles.archiveFilters}>
          <Button
            compact
            mode={archiveFilter === 'all' ? 'contained' : 'outlined'}
            onPress={() => setArchiveFilter('all')}
          >
            Все
          </Button>
          <Button
            compact
            mode={archiveFilter === 'onTime' ? 'contained' : 'outlined'}
            onPress={() => setArchiveFilter('onTime')}
          >
            Выполненные вовремя
          </Button>
          <Button
            compact
            mode={archiveFilter === 'late' ? 'contained' : 'outlined'}
            onPress={() => setArchiveFilter('late')}
          >
            С опозданием
          </Button>
        </View>
      )}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
          />
        }
      >
        {list.length === 0 ? (
          <Text variant="bodyLarge" style={styles.empty}>
            {tab === 'today' && 'Нет задач на сегодня'}
            {tab === 'upcoming' && 'Нет предстоящих задач'}
            {tab === 'overdue' && 'Нет просроченных задач'}
            {tab === 'archive' && 'Архив пока пуст'}
          </Text>
        ) : (
          list.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggle={() => {
                if (task.status === 'active' || task.status === 'overdue') {
                  completeTask(task.id);
                }
              }}
            />
          ))
        )}
      </ScrollView>
      <Pressable onPress={onAddTask} style={styles.fabPressable}>
        <LinearGradient
          colors={COLORS.gradients.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.fab, COLORS.glow]}
        >
          <Text style={styles.fabText}>＋</Text>
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surface,
  },
  tabWrap: {
    paddingBottom: 6,
    paddingHorizontal: 8,
  },
  archiveFilters: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  tab: {
    color: COLORS.text.secondary,
    fontSize: 15,
  },
  tabActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  tabIndicator: {
    height: 3,
    borderRadius: 999,
    marginTop: 4,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: 8,
    paddingBottom: 88,
  },
  empty: {
    color: COLORS.text.secondary,
    textAlign: 'center',
    marginTop: 32,
  },
  fabPressable: {
    position: 'absolute',
    right: 16,
    bottom: 24,
  },
  fab: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabText: {
    color: COLORS.text.primary,
    fontSize: 30,
    lineHeight: 30,
  },
});
