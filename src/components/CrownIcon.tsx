import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import { getCurrentCrown } from '../constants/crowns';
import { COLORS } from '../constants/colors';

interface CrownIconProps {
  prestigeLevel: number;
  totalLifetimeReputation: number;
  showName?: boolean;
}

export function CrownIcon({
  prestigeLevel,
  totalLifetimeReputation,
  showName = true,
}: CrownIconProps) {
  const crown = getCurrentCrown(totalLifetimeReputation);

  return (
    <View style={styles.wrap}>
      <Text style={styles.icon}>{crown.icon}</Text>
      {showName && (
        <Text variant="labelMedium" style={styles.name}>
          {crown.name} ({prestigeLevel} ур.)
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  icon: {
    fontSize: 24,
  },
  name: {
    color: COLORS.primaryLight,
    textShadowColor: COLORS.primary,
    textShadowRadius: 6,
  },
});
