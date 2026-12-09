import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, RadialGradient, Stop, Ellipse } from 'react-native-svg';
import { useApp } from '../../context/AppContext';

interface GlassBackdropProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

/**
 * Deep obsidian/pearl atmospheric canvas with a warm amber-gold top-center
 * sunrise glow that refracts smoothly through smoked glass surfaces.
 */
export const GlassBackdrop: React.FC<GlassBackdropProps> = ({ children, style }) => {
  const { theme } = useApp();

  return (
    <View style={[styles.root, { backgroundColor: theme.background }, style]}>
      <LinearGradient
        colors={theme.backgroundGradient}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.55 }}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Warm golden top-center radial aura */}
      <View pointerEvents="none" style={StyleSheet.absoluteFillObject}>
        <Svg width="100%" height="100%" style={StyleSheet.absoluteFillObject}>
          <Defs>
            <RadialGradient id="topAmberAura" cx="50%" cy="0%" rx="65%" ry="38%">
              <Stop
                offset="0%"
                stopColor={theme.primary}
                stopOpacity={theme.isDark ? 0.52 : 0.36}
              />
              <Stop
                offset="45%"
                stopColor={theme.primaryDark}
                stopOpacity={theme.isDark ? 0.18 : 0.12}
              />
              <Stop offset="100%" stopColor={theme.background} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Ellipse cx="50%" cy="2%" rx="78%" ry="34%" fill="url(#topAmberAura)" />
        </Svg>
      </View>

      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
