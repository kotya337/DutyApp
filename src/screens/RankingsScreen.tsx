import React, { useState } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { Text, List } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { rankingStore } from '../store/rankingStore';
import { userStore } from '../store/userStore';
import { COLORS } from '../constants/colors';

type Period = 'week' | 'month' | 'all';

const PERIODS: { key: Period; label: string }[] = [
  { key: 'week', label: 'Неделя' },
  { key: 'month', label: 'Месяц' },
  { key: 'all', label: 'За всё время' },
];

export function RankingsScreen() {
  const [period, setPeriod] = useState<Period>('week');
  const list = rankingStore((s) => s.getRanking(period));
  const currentUserId = userStore((s) => s.user?.id);

  const renderItem = ({ item }: { item: (typeof list)[0] }) => {
    const isCurrentUser = item.id === currentUserId;
    if (isCurrentUser) {
      return (
        <LinearGradient colors={COLORS.gradients.primary} style={styles.rowHighlightGradient}>
          <List.Item
            title={item.name}
            description={`${item.reputation.toLocaleString('ru-RU')} RP`}
            left={(props) => (
              <Text {...props} style={[styles.rank, styles.rankHighlight]}>
                #{item.rank}
              </Text>
            )}
            style={[styles.row, styles.rowHighlight]}
            titleStyle={styles.titleHighlight}
          />
        </LinearGradient>
      );
    }
    return (
      <List.Item
        title={item.name}
        description={`${item.reputation.toLocaleString('ru-RU')} RP`}
        left={(props) => (
          <Text {...props} style={[styles.rank, isCurrentUser && styles.rankHighlight]}>
            #{item.rank}
          </Text>
        )}
        style={styles.row}
      />
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.tabs}>
        {PERIODS.map(({ key, label }) => (
          <Text
            key={key}
            onPress={() => setPeriod(key)}
            style={[styles.tab, period === key && styles.tabActive]}
          >
            {label}
          </Text>
        ))}
      </View>
      <FlatList
        data={list}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
      />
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
    gap: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surface,
  },
  tab: {
    color: COLORS.text.secondary,
    fontSize: 15,
  },
  tabActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  list: {
    paddingBottom: 24,
  },
  row: {
    backgroundColor: COLORS.surface,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
  },
  rowHighlightGradient: {
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
    padding: 1.5,
    ...COLORS.glow,
  },
  rowHighlight: {
    marginHorizontal: 0,
    marginVertical: 0,
  },
  rank: {
    color: COLORS.text.secondary,
    fontSize: 16,
    marginRight: 12,
    minWidth: 36,
    textAlign: 'right',
  },
  rankHighlight: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  titleHighlight: {
    color: COLORS.primary,
    fontWeight: '600',
  },
});
