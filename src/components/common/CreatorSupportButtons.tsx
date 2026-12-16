import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { useApp } from '../../context/AppContext';
import { BuyCoffeeModal } from '../modals/BuyCoffeeModal';
import { Instagram, Coffee, ChevronRight } from 'lucide-react-native';

interface CreatorSupportButtonsProps {
  variant?: 'modal' | 'settings';
}

const CREATOR_INSTAGRAM_URL = 'https://www.instagram.com/osbornmatthewai';

export const CreatorSupportButtons: React.FC<CreatorSupportButtonsProps> = ({
  variant = 'modal',
}) => {
  const { theme, settings } = useApp();
  const isTamil = settings.displayLanguage === 'ta';
  const [showCoffeeModal, setShowCoffeeModal] = useState(false);

  const rowBg = variant === 'modal' ? theme.cardAlt : theme.glassInner;
  const rowBorder = variant === 'modal' ? theme.cardBorder : theme.glassBorder;

  return (
    <View style={styles.container}>
      {/* Creator Instagram Account */}
      <TouchableOpacity
        style={[
          styles.rowBtn,
          {
            backgroundColor: rowBg,
            borderColor: rowBorder,
          },
        ]}
        onPress={() => Linking.openURL(CREATOR_INSTAGRAM_URL)}
        activeOpacity={0.8}
      >
        <View style={styles.leftGroup}>
          <Instagram size={16} color={theme.primary} />
          <Text style={[styles.rowText, { color: theme.text }]}>@osbornmatthewai</Text>
        </View>
        <ChevronRight size={14} color={theme.textMuted} />
      </TouchableOpacity>

      {/* Buy Creator a Coffee */}
      <TouchableOpacity
        style={[
          styles.rowBtn,
          {
            backgroundColor: rowBg,
            borderColor: rowBorder,
          },
        ]}
        onPress={() => setShowCoffeeModal(true)}
        activeOpacity={0.8}
      >
        <View style={styles.leftGroup}>
          <Coffee size={16} color={theme.primary} />
          <Text style={[styles.rowText, { color: theme.text }]}>
            {isTamil ? 'உருவாக்குநருக்கு ஒரு காபி வாங்க' : 'Buy Creator a Coffee'}
          </Text>
        </View>
        <ChevronRight size={14} color={theme.textMuted} />
      </TouchableOpacity>

      <BuyCoffeeModal
        visible={showCoffeeModal}
        onClose={() => setShowCoffeeModal(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  rowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  rowText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
