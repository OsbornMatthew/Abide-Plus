import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { useApp } from '../../context/AppContext';
import { useBackNavigation } from '../../context/BackNavigationContext';
import { AuthScreen } from '../../screens/AuthScreen';
import { AccountDetailsModal } from '../modals/AccountDetailsModal';
import { Moon, Sun, User } from 'lucide-react-native';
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
  const { registerBackHandler } = useBackNavigation();
  const insets = useSafeAreaInsets();
  const isTamil = settings.displayLanguage === 'ta';
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const profilePhotoUri = user ? user.photoURL : settings.profilePhotoUri;

  useEffect(() => {
    if (!showAuthModal && !showAccountModal) return;
    return registerBackHandler(() => {
      if (showAuthModal) {
        setShowAuthModal(false);
        return true;
      }
      if (showAccountModal) {
        setShowAccountModal(false);
        return true;
      }
      return false;
    });
  }, [registerBackHandler, showAuthModal, showAccountModal]);

  const renderLangChip = (label: string, active: boolean) => (
    <View style={styles.langSegmentChip} collapsable={false}>
      {active && (
        <Svg
          width={24}
          height={24}
          style={StyleSheet.absoluteFillObject}
          pointerEvents="none"
        >
          <Circle cx={12} cy={12} r={12} fill={theme.primary} />
        </Svg>
      )}
      <Text
        style={[
          styles.langSegmentText,
          { color: active ? '#090A0E' : theme.textMuted },
        ]}
      >
        {label}
      </Text>
    </View>
  );

  const utilityControls = (
    <View style={styles.rightActions}>
      {showLanguageToggle && (
        <TouchableOpacity
          style={[
            styles.langSegmented,
            {
              backgroundColor: theme.glassSurface,
              borderColor: theme.glassBorder,
            },
          ]}
          onPress={toggleLanguage}
          activeOpacity={0.8}
        >
          {renderLangChip('E', !isTamil)}
          {renderLangChip('த', isTamil)}
        </TouchableOpacity>
      )}

      <TouchableOpacity
        style={[
          styles.themePill,
          {
            backgroundColor: theme.glassSurface,
            borderColor: theme.glassBorder,
          },
        ]}
        onPress={toggleTheme}
        activeOpacity={0.8}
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
            backgroundColor: profilePhotoUri ? 'transparent' : user?.avatarColor || theme.primary,
            borderColor: profilePhotoUri ? theme.primary : theme.glassBorder,
          },
        ]}
        onPress={() => (user ? setShowAccountModal(true) : setShowAuthModal(true))}
        activeOpacity={0.8}
      >
        {profilePhotoUri ? (
          <Image source={{ uri: profilePhotoUri }} style={styles.avatarImage} />
        ) : user ? (
          <Text style={styles.userInitial}>{user.displayName.charAt(0).toUpperCase()}</Text>
        ) : (
          <User size={12} color="#090A0E" />
        )}
      </TouchableOpacity>
    </View>
  );

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: Math.max(insets.top, 10) + 6,
          paddingBottom: compactUtilityOnly ? 4 : 8,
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

      <AccountDetailsModal
        visible={showAccountModal}
        onClose={() => setShowAccountModal(false)}
        onOpenSwitchAccount={() => setShowAuthModal(true)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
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
    minWidth: 0,
  },
  editorialTitle: {
    fontSize: 25,
    fontWeight: '800',
    fontStyle: 'italic',
    letterSpacing: -0.6,
    lineHeight: 30,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '400',
    marginTop: 2,
    lineHeight: 17,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  langSegmented: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
    gap: 2,
    borderRadius: 15,
    borderWidth: 1,
    height: 30,
    flexShrink: 0,
  },
  langSegmentChip: {
    width: 24,
    height: 24,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  langSegmentText: {
    fontSize: 10.5,
    fontWeight: '800',
    lineHeight: 13,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  themePill: {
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
    color: '#090A0E',
    fontSize: 11,
    fontWeight: '900',
  },
});
