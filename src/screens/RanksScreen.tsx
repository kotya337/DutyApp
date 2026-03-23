import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Surface } from 'react-native-paper';
import { RANKS } from '../constants/ranks';
import { CROWNS } from '../constants/crowns';
import { COLORS } from '../constants/colors';
import { userStore } from '../store/userStore';
import { getCurrentRank } from '../utils/rankCalculator';

export function RanksScreen() {
  const reputation = userStore((s) => s.user?.reputation ?? 0);
  const currentRank = getCurrentRank(reputation);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text variant="titleLarge" style={styles.sectionTitle}>
        Лестница рангов
      </Text>
      {RANKS.map((rank) => {
        const isCurrent = rank.name === currentRank.name;
        return (
        <Surface
          key={rank.name}
          style={[
            styles.rankRow,
            { borderLeftColor: rank.color },
            isCurrent && styles.rankRowCurrent,
          ]}
        >
          <Text style={styles.rankIcon}>{rank.icon}</Text>
          <View style={styles.rankInfo}>
            <Text
              variant="titleMedium"
              style={[
                styles.rankName,
                { color: rank.color },
                isCurrent && styles.rankNameCurrent,
              ]}
            >
              {rank.name}
            </Text>
            <Text variant="bodySmall" style={styles.secondary}>
              {rank.min} – {rank.max} RP
            </Text>
          </View>
        </Surface>
      )})}

      <Text variant="titleLarge" style={[styles.sectionTitle, styles.mt]}>
        Короны (престиж)
      </Text>
      {CROWNS.map((c) => (
        <Surface key={c.level} style={styles.crownRow}>
          <Text style={styles.crownIcon}>{c.icon}</Text>
          <View style={styles.crownInfo}>
            <Text variant="titleMedium" style={styles.crownName}>
              {c.name}
            </Text>
            <Text variant="bodySmall" style={styles.secondary}>
              от {c.required.toLocaleString('ru-RU')} RP (всего за всё время)
            </Text>
          </View>
        </Surface>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 32 },
  sectionTitle: { color: COLORS.text.primary, marginBottom: 16 },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderLeftWidth: 4,
  },
  rankIcon: { fontSize: 28, marginRight: 12 },
  rankInfo: { flex: 1 },
  rankName: { fontWeight: '600' },
  rankRowCurrent: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  rankNameCurrent: {
    textShadowColor: COLORS.primary,
    textShadowRadius: 8,
  },
  crownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  crownIcon: { fontSize: 28, marginRight: 12 },
  crownInfo: { flex: 1 },
  crownName: { color: COLORS.text.primary, fontWeight: '600' },
  secondary: { color: COLORS.text.secondary, marginTop: 2 },
  mt: { marginTop: 24 },
});
