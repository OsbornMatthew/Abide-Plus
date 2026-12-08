import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, RadialGradient, Stop, Circle } from 'react-native-svg';
import { useApp } from '../../context/AppContext';

interface GlassBackdropProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

/**
 * Full-screen atmospheric gradient + radial ambient glow mesh that gives
 * translucent glass cards authentic depth and refraction in Dark & Light UI.
 */
export const GlassBackdrop: React.FC<GlassBackdropProps> = ({ children, style }) => {
  const { theme } = useApp();

  return (
    <View style={[styles.root, { backgroundColor: theme.background }, style]}>
      <LinearGradient
        colors={theme.backgroundGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Ambient luminous orbs rendered with smooth SVG radial gradients */}
      <View pointerEvents="none" style={StyleSheet.absoluteFillObject}>
        <Svg width="100%" height="100%" style={StyleSheet.absoluteFillObject}>
          <Defs>
            <RadialGradient id="orbGold" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor={theme.primary} stopOpacity={theme.isDark ? 0.22 : 0.20} />
              <Stop offset="55%" stopColor={theme.primary} stopOpacity={theme.isDark ? 0.06 : 0.05} />
              <Stop offset="100%" stopColor={theme.primary} stopOpacity={0} />
            </RadialGradient>
            <RadialGradient id="orbPurple" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor={theme.accentPurple} stopOpacity={theme.isDark ? 0.22 : 0.14} />
              <Stop offset="55%" stopColor={theme.accentPurple} stopOpacity={theme.isDark ? 0.06 : 0.04} />
              <Stop offset="100%" stopColor={theme.accentPurple} stopOpacity={0} />
            </RadialGradient>
            <RadialGradient id="orbCyan" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor={theme.accentCyan} stopOpacity={theme.isDark ? 0.16 : 0.14} />
              <Stop offset="55%" stopColor={theme.accentCyan} stopOpacity={theme.isDark ? 0.04 : 0.04} />
              <Stop offset="100%" stopColor={theme.accentCyan} stopOpacity={0} />
            </RadialGradient>
          </Defs>

          <Circle cx="12%" cy="10%" r="220" fill="url(#orbGold)" />
          <Circle cx="90%" cy="28%" r="240" fill="url(#orbPurple)" />
          <Circle cx="22%" cy="84%" r="250" fill="url(#orbCyan)" />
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
