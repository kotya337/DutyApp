import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import type { RankInfo } from '../constants/ranks';

interface RankBadgeProps {
  rank: RankInfo;
  size?: 'small' | 'medium';
}

export function RankBadge({ rank, size = 'medium' }: RankBadgeProps) {
  return (
    <View style={[styles.badge, { backgroundColor: rank.color + '30' }, size === 'small' && styles.small]}>
      <Text style={styles.icon}>{rank.icon}</Text>
      <Text
        variant={size === 'small' ? 'labelSmall' : 'labelMedium'}
        style={[styles.label, { color: rank.color }]}
      >
        {rank.tierLabel}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  small: {
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  icon: {
    fontSize: 14,
  },
  label: {
    fontWeight: '600',
  },
});
