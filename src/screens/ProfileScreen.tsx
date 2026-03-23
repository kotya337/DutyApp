import React from 'react';
import { View, StyleSheet, ScrollView, Pressable } from 'react-native';
import { Text, Surface } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { userStore } from '../store/userStore';
import { rankingStore } from '../store/rankingStore';
import { getCurrentRank, getProgressToNextRank } from '../utils/rankCalculator';
import { getNextCrown } from '../constants/crowns';
import { ProgressBar } from '../components/ProgressBar';
import { RankBadge } from '../components/RankBadge';
import { CrownIcon } from '../components/CrownIcon';
import { COLORS } from '../constants/colors';

export function ProfileScreen() {
  const navigation = useNavigation();
  const user = userStore((s) => s.user);
  const getWeeklyPercent = userStore((s) => s.getWeeklyCompletionPercent);
  const weekRank = rankingStore((s) => s.getCurrentUserRank('week'));

  if (!user) {
    return (
      <View style={styles.center}>
        <Text variant="bodyLarge" style={styles.secondary}>
          Загрузка...
        </Text>
      </View>
    );
  }

  const rank = getCurrentRank(user.reputation);
  const progressRank = getProgressToNextRank(user.reputation);
  const nextCrown = getNextCrown(user.totalLifetimeReputation);
  const crownProgress = nextCrown
    ? (user.totalLifetimeReputation / nextCrown.required) * 100
    : 100;
  const weeklyPercent = getWeeklyPercent();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Surface style={styles.header}>
        <View style={styles.avatarWrap}>
          <Text style={styles.avatar}>👤</Text>
        </View>
        <Text variant="headlineSmall" style={styles.name}>
          {user.name}
        </Text>
        <View style={styles.crownRow}>
          <CrownIcon
            prestigeLevel={user.prestigeLevel}
            totalLifetimeReputation={user.totalLifetimeReputation}
          />
        </View>
      </Surface>

      <Surface style={styles.block}>
        <Text variant="titleMedium" style={styles.blockTitle}>
          ТЕКУЩАЯ РЕПУТАЦИЯ
        </Text>
        <Text variant="headlineMedium" style={styles.rp}>
          ⚡ {user.reputation.toLocaleString('ru-RU')} RP
        </Text>
        <View style={styles.rankRow}>
          <RankBadge rank={rank} />
        </View>
        <Text variant="bodySmall" style={styles.secondary}>
          Место в рейтинге недели: #{weekRank || '—'}
        </Text>
      </Surface>

      <Surface style={styles.block}>
        <Text variant="titleMedium" style={styles.blockTitle}>
          ИСТОРИЧЕСКИЙ МАКСИМУМ
        </Text>
        <Text variant="bodyLarge" style={styles.text}>
          🏆 Лучший ранг: {user.historicalMaxRank}
        </Text>
      </Surface>

      <Surface style={styles.block}>
        <Text variant="titleMedium" style={styles.blockTitle}>
          ПРОГРЕСС
        </Text>
        <Text variant="bodySmall" style={styles.secondary}>
          До следующего ранга: {progressRank.current} / {progressRank.needed} RP
        </Text>
        <ProgressBar progress={progressRank.percent} />
        {nextCrown && (
          <>
            <Text variant="bodySmall" style={[styles.secondary, styles.mt]}>
              До следующей короны: {user.totalLifetimeReputation.toLocaleString('ru-RU')} / {nextCrown.required.toLocaleString('ru-RU')} RP
            </Text>
            <ProgressBar progress={crownProgress} gradient={COLORS.gradients.primary} />
          </>
        )}
      </Surface>

      <Surface style={styles.block}>
        <Text variant="titleMedium" style={styles.blockTitle}>
          СТАТИСТИКА
        </Text>
        <Text variant="bodyMedium" style={styles.text}>
          ✓ Всего выполнено: {user.totalTasksCompleted} задач
        </Text>
        <Text variant="bodyMedium" style={styles.text}>
          🔥 Текущая серия: {user.currentStreak} дней
        </Text>
        <Text variant="bodyMedium" style={styles.text}>
          🏅 Лучшая серия: {user.bestStreak} дней
        </Text>
        <Text variant="bodyMedium" style={styles.text}>
          📊 Выполнено за неделю: {weeklyPercent}%
        </Text>
      </Surface>

      <Pressable onPress={() => navigation.navigate('CreateTask' as never)} style={styles.createBtnWrap}>
        <LinearGradient
          colors={COLORS.gradients.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.createBtn, COLORS.glow]}
        >
          <Text style={styles.createBtnText}>Создать задачу</Text>
        </LinearGradient>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 32 },
  header: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 20, alignItems: 'center', marginBottom: 16 },
  avatarWrap: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  avatar: { fontSize: 48 },
  name: { color: COLORS.text.primary, fontWeight: '600' },
  crownRow: { marginTop: 8, borderColor: COLORS.primaryLight },
  block: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 16, marginBottom: 16 },
  blockTitle: { color: COLORS.text.secondary, marginBottom: 12, letterSpacing: 0.5 },
  rp: { color: COLORS.primary, fontWeight: '700' },
  rankRow: { marginTop: 8, marginBottom: 8 },
  secondary: { color: COLORS.text.secondary },
  text: { color: COLORS.text.primary, marginVertical: 4 },
  mt: { marginTop: 12 },
  progress: { marginTop: 8 },
  createBtnWrap: { marginTop: 8, marginBottom: 24 },
  createBtn: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createBtnText: { color: COLORS.text.primary, fontWeight: '700' },
});
