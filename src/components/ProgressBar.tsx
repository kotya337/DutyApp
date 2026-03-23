import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../constants/colors';

interface ProgressBarProps {
  progress: number; // 0..1 or 0..100
  height?: number;
  color?: string;
  gradient?: readonly [string, string, ...string[]];
  backgroundColor?: string;
}

export function ProgressBar({
  progress,
  height = 8,
  color = COLORS.primary,
  gradient = COLORS.gradients.primary,
  backgroundColor = COLORS.surface,
}: ProgressBarProps) {
  const percent = progress <= 1 ? progress * 100 : Math.min(100, progress);

  return (
    <View style={[styles.track, { height, backgroundColor }]}>
      <LinearGradient
        colors={gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[
          styles.fill,
          {
            width: `${percent}%`,
            height,
            backgroundColor: color,
          },
          COLORS.glow,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    borderRadius: 999,
    overflow: 'hidden',
    width: '100%',
  },
  fill: {
    borderRadius: 999,
  },
});
