import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Image,
  Platform,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useApp } from '../../context/AppContext';
import { SwipeBackView } from '../common/SwipeBackView';
import { Coffee, Copy, Check, Heart, X } from 'lucide-react-native';
import { borderRadius } from '../../theme/spacing';

interface BuyCoffeeModalProps {
  visible: boolean;
  onClose: () => void;
}

const CREATOR_UPI_ID = 'osborn.ai@superyes';

export const BuyCoffeeModal: React.FC<BuyCoffeeModalProps> = ({ visible, onClose }) => {
  if (!visible) return null;
  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <SwipeBackView onSwipeBack={onClose}>
        <BuyCoffeeContent onClose={onClose} />
      </SwipeBackView>
    </Modal>
  );
};

const BuyCoffeeContent: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { theme, settings } = useApp();
  const isTamil = settings.displayLanguage === 'ta';
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopyUpi = async () => {
    try {
      await Clipboard.setStringAsync(CREATOR_UPI_ID);
    } catch {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(CREATOR_UPI_ID).catch(() => {});
      }
    }
    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 2000);
  };

  const cardBg = settings.isDarkMode ? '#18120C' : theme.glassSurfaceStrong;
  const boxBg = settings.isDarkMode ? '#110D08' : theme.glassInner;

  return (
    <View style={styles.backdrop}>
      <TouchableOpacity style={StyleSheet.absoluteFillObject} activeOpacity={1} onPress={onClose} />

      <View
        style={[
          styles.card,
          {
            backgroundColor: cardBg,
            borderColor: settings.isDarkMode ? 'rgba(218, 134, 58, 0.28)' : theme.glassBorder,
          },
        ]}
      >
        {/* Top-Right Close Button */}
        <TouchableOpacity
          style={[
            styles.closeBtn,
            {
              backgroundColor: settings.isDarkMode ? 'rgba(255,255,255,0.06)' : theme.glassInner,
              borderColor: theme.glassBorder,
            },
          ]}
          onPress={onClose}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <X size={15} color={theme.textLight} />
        </TouchableOpacity>

        {/* Top Circular Coffee Emblem */}
        <View
          style={[
            styles.topIconCircle,
            {
              backgroundColor: theme.primary + '1C',
              borderColor: theme.primary + '44',
            },
          ]}
        >
          <Coffee size={20} color={theme.primary} />
        </View>

        <Text style={[styles.title, { color: theme.text }]}>
          {isTamil ? 'உருவாக்குநருக்கு ஒரு காபி ☕' : '☕ Buy Creator a Coffee'}
        </Text>
        <Text style={[styles.subtitle, { color: theme.textMuted }]}>
          {isTamil ? 'Abide+ வளர்ச்சியை ஆதரிக்கவும்.' : 'Help keep Abide+ growing.'}
        </Text>

        {/* White Rounded QR Container */}
        <View style={styles.qrFrame}>
          <Image
            source={require('../../../assets/creator-upi-qr.png')}
            style={styles.qrImage}
            resizeMode="contain"
          />
        </View>

        <Text style={[styles.scanHint, { color: theme.textMuted }]}>
          {isTamil
            ? 'எந்த UPI செயலியிலும் ஸ்கேன் செய்யலாம்.'
            : 'Scan with any UPI app. Choose your own amount.'}
        </Text>

        {/* UPI ID Box with Copy Button */}
        <View style={styles.upiBlock}>
          <Text style={[styles.upiLabel, { color: theme.textMuted }]}>UPI ID</Text>
          <View style={[styles.upiBox, { backgroundColor: boxBg, borderColor: theme.glassBorder }]}>
            <Text style={[styles.upiValue, { color: theme.text }]} selectable numberOfLines={1}>
              {CREATOR_UPI_ID}
            </Text>
            <TouchableOpacity
              onPress={handleCopyUpi}
              activeOpacity={0.8}
              style={[
                styles.copyBtn,
                {
                  backgroundColor: copied ? theme.success + '24' : theme.primary + '1C',
                  borderColor: copied ? theme.success : theme.primary + '55',
                },
              ]}
            >
              {copied ? (
                <Check size={12} color={theme.success} />
              ) : (
                <Copy size={12} color={theme.primary} />
              )}
              <Text
                style={[
                  styles.copyBtnText,
                  { color: copied ? theme.success : theme.primaryLight },
                ]}
              >
                {copied ? (isTamil ? 'நகலெடுக்கப்பட்டது' : 'Copied') : isTamil ? 'நகல்' : 'Copy'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footerRow}>
          <Text style={[styles.footerText, { color: theme.textMuted }]}>
            {isTamil ? 'Abide+ பயன்படுத்துவதற்கு நன்றி' : 'Thank you for using Abide+'}
          </Text>
          <Heart size={12} color="#EC4899" fill="#EC4899" />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  card: {
    width: '100%',
    maxWidth: 355,
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 20,
    alignItems: 'center',
    position: 'relative',
  },
  closeBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  topIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18.5,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 12,
    marginTop: 4,
    marginBottom: 16,
    textAlign: 'center',
  },
  qrFrame: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  qrImage: {
    width: 174,
    height: 174,
  },
  scanHint: {
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 16,
  },
  upiBlock: {
    width: '100%',
    marginBottom: 16,
  },
  upiLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
    marginBottom: 6,
  },
  upiBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    borderWidth: 1,
    paddingLeft: 12,
    paddingRight: 6,
    paddingVertical: 6,
    gap: 8,
  },
  upiValue: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  copyBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  footerText: {
    fontSize: 11.5,
    fontWeight: '500',
  },
});
