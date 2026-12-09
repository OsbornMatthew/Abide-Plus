import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../../context/AppContext';

interface GlassBackdropProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

/**
 * Seamless single-gradient burnished bronze backdrop fading smoothly into obsidian / warm alabaster.
 */
export const GlassBackdrop: React.FC<GlassBackdropProps> = React.memo(({ children, style }) => {
  const { theme } = useApp();

  return (
    <View style={[styles.root, { backgroundColor: theme.background }, style]}>
      <LinearGradient
        colors={theme.backgroundGradient}
        locations={[0, 0.16, 0.36, 0.65]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />
      {children}
    </View>
  );
});

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
