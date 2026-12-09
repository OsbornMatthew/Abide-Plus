import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../../context/AppContext';

interface GlassBackdropProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

/**
 * Rich burnished-bronze top gradient fading smoothly into deep obsidian (Dark UI)
 * or warm alabaster (Light UI), reliably rendered across Android & Web.
 */
export const GlassBackdrop: React.FC<GlassBackdropProps> = ({ children, style }) => {
  const { theme } = useApp();

  return (
    <View style={[styles.root, { backgroundColor: theme.background }, style]}>
      <LinearGradient
        colors={theme.backgroundGradient}
        locations={[0, 0.14, 0.32, 0.58]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />
      {/* Subtle lateral vignette for centered warm bronze spotlight feel */}
      <LinearGradient
        pointerEvents="none"
        colors={[
          theme.isDark ? 'rgba(8, 10, 15, 0.45)' : 'rgba(244, 243, 241, 0.25)',
          'transparent',
          theme.isDark ? 'rgba(8, 10, 15, 0.45)' : 'rgba(244, 243, 241, 0.25)',
        ]}
        start={{ x: 0, y: 0.1 }}
        end={{ x: 1, y: 0.1 }}
        style={styles.topVignette}
      />
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  topVignette: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 280,
  },
});
