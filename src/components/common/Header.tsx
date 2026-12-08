import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Image, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AbideLogo } from './AbideLogo';
import { AuthScreen } from '../../screens/AuthScreen';
import { Moon, Sun, Globe, User } from 'lucide-react-native';
import { spacing, borderRadius } from '../../theme/spacing';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  showLanguageToggle?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  showLanguageToggle = true,
}) => {
  const { theme, settings, toggleTheme, toggleLanguage, user } = useApp();
  const insets = useSafeAreaInsets();
  const isTamil = settings.displayLanguage === 'ta';
  const [showAuthModal, setShowAuthModal] = useState(false);

  const webBlurStyle: any =
    Platform.OS === 'web'
      ? {
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }
      : {};

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: Math.max(insets.top, 10) + 6,
          backgroundColor: theme.glassTabBar,
          borderBottomColor: theme.glassBorder,
        },
        webBlurStyle,
      ]}
    >
      <View style={styles.leftCol}>
        {title ? (
          <View style={styles.screenTitleRow}>
            <View style={[styles.accentDot, { backgroundColor: theme.primary }]} />
            <Text style={[styles.screenTitle, { color: theme.text }]} numberOfLines={1}>
              {title}
            </Text>
          </View>
        ) : (
          <AbideLogo fontSize={22} showIconImage={false} />
        )}
        <Text style={[styles.subtitle, { color: theme.textMuted }]} numberOfLines={1}>
          {subtitle
            ? subtitle
            : isTamil
            ? 'ஆவிக்குரிய & காரியஸ்த தோழன்'
            : 'Spiritual & Stewardship Companion'}
        </Text>
      </View>

      <View style={styles.rightActions}>
        {showLanguageToggle && (
          <TouchableOpacity
            style={[
              styles.actionBtn,
              {
                backgroundColor: theme.glassInner,
                borderColor: theme.glassBorder,
              },
            ]}
            onPress={toggleLanguage}
            activeOpacity={0.75}
          >
            <Globe size={13} color={theme.primary} />
            <Text style={[styles.btnText, { color: theme.primary }]}>
              {isTamil ? 'தமிழ்' : 'ENG'}
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[
            styles.themeBtn,
            {
              backgroundColor: theme.glassInner,
              borderColor: theme.glassBorder,
            },
          ]}
          onPress={toggleTheme}
          activeOpacity={0.75}
        >
          {settings.isDarkMode ? (
            <Sun size={15} color={theme.primaryLight} />
          ) : (
            <Moon size={15} color={theme.primaryDark} />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.avatarRing,
            {
              borderColor: theme.primary + '70',
              backgroundColor: theme.glassInner,
            },
          ]}
          onPress={() => setShowAuthModal(true)}
          activeOpacity={0.75}
        >
          <View
            style={[
              styles.userAvatarBtn,
              { backgroundColor: user?.avatarColor || theme.primary },
            ]}
          >
            {user?.photoURL ? (
              <Image source={{ uri: user.photoURL }} style={styles.avatarImage} />
            ) : user ? (
              <Text style={styles.userInitial}>{user.displayName.charAt(0).toUpperCase()}</Text>
            ) : (
              <User size={13} color="#000" />
            )}
          </View>
        </TouchableOpacity>
      </View>

      <Modal visible={showAuthModal} animationType="slide" onRequestClose={() => setShowAuthModal(false)}>
        <AuthScreen onClose={() => setShowAuthModal(false)} />
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm + 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    zIndex: 10,
  },
  leftCol: {
    flex: 1,
    paddingRight: 10,
  },
  screenTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  accentDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  screenTitle: {
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 10.5,
    fontWeight: '600',
    marginTop: 2,
    letterSpacing: 0.1,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
  },
  themeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  btnText: {
    fontSize: 11,
    fontWeight: '800',
  },
  avatarRing: {
    padding: 2,
    borderRadius: 18,
    borderWidth: 1.5,
  },
  userAvatarBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  userInitial: {
    color: '#000',
    fontSize: 12,
    fontWeight: '900',
  },
});
