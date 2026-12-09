import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AuthScreen } from '../../screens/AuthScreen';
import { Moon, Sun, Globe, User } from 'lucide-react-native';
import { spacing, borderRadius } from '../../theme/spacing';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  showLanguageToggle?: boolean;
  compactUtilityOnly?: boolean;
  leftSlot?: React.ReactNode;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  showLanguageToggle = true,
  compactUtilityOnly = false,
  leftSlot,
}) => {
  const { theme, settings, toggleTheme, toggleLanguage, user } = useApp();
  const insets = useSafeAreaInsets();
  const isTamil = settings.displayLanguage === 'ta';
  const [showAuthModal, setShowAuthModal] = useState(false);

  const utilityControls = (
    <View style={styles.rightActions}>
      {showLanguageToggle && (
        <TouchableOpacity
          style={[
            styles.utilPill,
            {
              backgroundColor: theme.glassSurface,
              borderColor: theme.glassBorder,
            },
          ]}
          onPress={toggleLanguage}
          activeOpacity={0.75}
        >
          <Globe size={12} color={theme.textMuted} />
          <Text style={[styles.utilText, { color: theme.textLight }]}>
            {isTamil ? 'தமிழ்' : 'EN'}
          </Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity
        style={[
          styles.utilIconBtn,
          {
            backgroundColor: theme.glassSurface,
            borderColor: theme.glassBorder,
          },
        ]}
        onPress={toggleTheme}
        activeOpacity={0.75}
      >
        {settings.isDarkMode ? (
          <Sun size={13} color={theme.primary} />
        ) : (
          <Moon size={13} color={theme.primary} />
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.avatarBtn,
          {
            backgroundColor: user?.avatarColor || theme.primary,
            borderColor: theme.glassBorder,
          },
        ]}
        onPress={() => setShowAuthModal(true)}
        activeOpacity={0.75}
      >
        {user?.photoURL ? (
          <Image source={{ uri: user.photoURL }} style={styles.avatarImage} />
        ) : user ? (
          <Text style={styles.userInitial}>{user.displayName.charAt(0).toUpperCase()}</Text>
        ) : (
          <User size={12} color="#090C12" />
        )}
      </TouchableOpacity>
    </View>
  );

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: Math.max(insets.top, 12) + 8,
          paddingBottom: compactUtilityOnly ? spacing.xs : spacing.sm,
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.leftCol}>
          {leftSlot ? (
            leftSlot
          ) : title ? (
            <Text style={[styles.editorialTitle, { color: theme.text }]} numberOfLines={1}>
              {title}
            </Text>
          ) : null}
        </View>
        {utilityControls}
      </View>

      {subtitle ? (
        <Text style={[styles.subtitle, { color: theme.textMuted }]}>{subtitle}</Text>
      ) : null}

      <Modal visible={showAuthModal} animationType="slide" onRequestClose={() => setShowAuthModal(false)}>
        <AuthScreen onClose={() => setShowAuthModal(false)} />
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg + 2,
    zIndex: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  leftCol: {
    flex: 1,
  },
  editorialTitle: {
    fontSize: 33,
    fontWeight: '800',
    fontStyle: 'italic',
    letterSpacing: -0.9,
    lineHeight: 38,
  },
  subtitle: {
    fontSize: 13.5,
    fontWeight: '400',
    marginTop: 4,
    lineHeight: 19,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  utilPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    height: 28,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
  },
  utilText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  utilIconBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  avatarBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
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
    color: '#090C12',
    fontSize: 11.5,
    fontWeight: '900',
  },
});
