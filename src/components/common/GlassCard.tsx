import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  StyleProp,
  ViewStyle,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../../context/AppContext';
import { borderRadius } from '../../theme/spacing';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  onPress?: () => void;
  activeOpacity?: number;
  accentColor?: string;
  elevated?: boolean;
  radius?: number;
  noPadding?: boolean;
}

/**
 * Frosted glassmorphism container with translucent surface, diagonal specular sheen,
 * crisp luminous border, and web backdrop blur support.
 */
export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  contentStyle,
  onPress,
  activeOpacity = 0.82,
  accentColor,
  elevated = false,
  radius = borderRadius.xl,
  noPadding = false,
}) => {
  const { theme } = useApp();

  const webBlurStyle: any =
    Platform.OS === 'web'
      ? {
          backdropFilter: 'blur(18px)',
          WebkitBackdropFilter: 'blur(18px)',
        }
      : {};

  const surfaceColor = elevated ? theme.glassSurfaceStrong : theme.glassSurface;
  const borderColor = accentColor ? `${accentColor}48` : theme.glassBorder;

  const inner = (
    <View
      style={[
        styles.outer,
        {
          borderRadius: radius,
          backgroundColor: surfaceColor,
          borderColor,
        },
        theme.cardShadow,
        webBlurStyle,
        style,
      ]}
    >
      <LinearGradient
        pointerEvents="none"
        colors={[theme.glassSheenStart, theme.glassSheenEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[StyleSheet.absoluteFillObject, { borderRadius: radius }]}
      />
      {accentColor ? (
        <LinearGradient
          pointerEvents="none"
          colors={[`${accentColor}22`, 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0.7 }}
          style={[StyleSheet.absoluteFillObject, { borderRadius: radius }]}
        />
      ) : null}
      {/* Crisp top specular highlight line */}
      <View
        pointerEvents="none"
        style={[
          styles.topSpecular,
          {
            backgroundColor: accentColor ? `${accentColor}55` : theme.glassBorderTop,
            borderTopLeftRadius: radius,
            borderTopRightRadius: radius,
          },
        ]}
      />
      <View style={[!noPadding && styles.contentPadding, contentStyle]}>{children}</View>
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={activeOpacity}>
        {inner}
      </TouchableOpacity>
    );
  }

  return inner;
};

const styles = StyleSheet.create({
  outer: {
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  topSpecular: {
    position: 'absolute',
    top: 0,
    left: 16,
    right: 16,
    height: 1,
    opacity: 0.65,
  },
  contentPadding: {
    padding: 16,
  },
});
