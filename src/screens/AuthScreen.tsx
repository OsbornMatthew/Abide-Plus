import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  Image,
  Animated,
  PanResponder,
  BackHandler,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { AbideLogo } from '../components/common/AbideLogo';
import { GlassBackdrop } from '../components/common/GlassBackdrop';
import { GlassCard } from '../components/common/GlassCard';
import { SwipeBackView } from '../components/common/SwipeBackView';
import { UserProfile } from '../types/auth';
import { pickProfilePhoto } from '../utils/profilePhoto';
import {
  Mail,
  Lock,
  LogIn,
  UserPlus,
  Users,
  Trash2,
  X,
  Check,
  ChevronsRight,
  ArrowLeft,
  Camera,
  User,
} from 'lucide-react-native';
import { spacing, borderRadius } from '../theme/spacing';

interface AuthScreenProps {
  onSuccess?: () => void;
  onClose?: () => void;
  isMandatory?: boolean;
}

const THUMB_SIZE = 48;
const TRACK_PADDING = 5;

export const AuthScreen: React.FC<AuthScreenProps> = ({ onSuccess, onClose, isMandatory }) => {
  const { theme, settings, loginUser, savedUsers, switchUser, removeSavedUser, updateProfilePhoto, user } = useApp();
  const insets = useSafeAreaInsets();
  const isTamil = settings.displayLanguage === 'ta';

  const [showAuthForm, setShowAuthForm] = useState(!isMandatory);
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);

  // Interactive Slide-to-Unlock ("Begin with Christ") state
  const slideX = useRef(new Animated.Value(0)).current;
  const maxTravelRef = useRef(210);
  const completedSlideRef = useRef(false);

  const completeSlide = () => {
    if (completedSlideRef.current) return;
    completedSlideRef.current = true;
    Animated.timing(slideX, {
      toValue: maxTravelRef.current,
      duration: 180,
      useNativeDriver: true,
    }).start(() => {
      setShowAuthForm(true);
      setTimeout(() => {
        slideX.setValue(0);
        completedSlideRef.current = false;
      }, 250);
    });
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 3,
        onPanResponderMove: (_, gesture) => {
          const clamped = Math.max(0, Math.min(maxTravelRef.current, gesture.dx));
          slideX.setValue(clamped);
        },
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dx >= maxTravelRef.current * 0.65) {
            completeSlide();
          } else if (Math.abs(gesture.dx) < 6) {
            // Single tap fallback animates smoothly to open
            completeSlide();
          } else {
            Animated.spring(slideX, {
              toValue: 0,
              bounciness: 6,
              useNativeDriver: true,
            }).start();
          }
        },
        onPanResponderTerminate: () => {
          Animated.spring(slideX, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        },
      }),
    []
  );

  const labelOpacity = slideX.interpolate({
    inputRange: [0, 110],
    outputRange: [1, 0.15],
    extrapolate: 'clamp',
  });

  const handleAuthSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Required', isTamil ? 'மின்னஞ்சல் மற்றும் கடவுச்சொல் தேவை' : 'Email and password are required.');
      return;
    }

    setLoading(true);
    try {
      await loginUser(email.trim(), password.trim(), displayName.trim(), isRegisterMode);
      if (onSuccess) onSuccess();
      if (onClose) onClose();
    } catch (e: any) {
      console.error('Auth error:', e);
      const msg = e?.message || '';
      const code = e?.code || '';

      if (
        code === 'auth/invalid-credential' ||
        msg.includes('invalid-credential') ||
        code === 'auth/wrong-password' ||
        msg.includes('wrong-password') ||
        code === 'auth/user-not-found' ||
        msg.includes('user-not-found')
      ) {
        Alert.alert(
          isTamil ? 'உள்நுழைவு தோல்வியடைந்தது' : 'Sign In Failed',
          isTamil
            ? 'தவறான மின்னஞ்சல் அல்லது கடவுச்சொல். புதிய கணக்கு உருவாக்க "கணக்கு உருவாக்கவும்" என்பதை கிளிக் செய்யவும்.'
            : 'Invalid email or password. If this is a new account, please tap "Create Account".'
        );
        return;
      } else if (code === 'auth/email-already-in-use' || msg.includes('email-already-in-use')) {
        Alert.alert(
          isTamil ? 'மின்னஞ்சல் ஏற்கனவே பயன்பாட்டில் உள்ளது' : 'Email Already in Use',
          isTamil
            ? 'இந்த மின்னஞ்சல் ஏற்கனவே பதிவு செய்யப்பட்டுள்ளது. உள்நுழைய கடவுச்சொல்லை உள்ளிடவும்.'
            : 'An account with this email already exists. Please sign in with your password.',
          [{ text: isTamil ? 'சரி' : 'OK', style: 'cancel' }]
        );
        setIsRegisterMode(false);
        return;
      } else if (code === 'auth/weak-password' || msg.includes('weak-password')) {
        Alert.alert(
          isTamil ? 'வலுவற்ற கடவுச்சொல்' : 'Weak Password',
          isTamil ? 'கடவுச்சொல் குறைந்தது 6 எழுத்துகள் இருக்க வேண்டும்.' : 'Password must be at least 6 characters.'
        );
        return;
      }

      Alert.alert(
        isTamil ? 'உள்நுழைவு பிழை' : 'Authentication Error',
        msg || (isTamil ? 'சரிபார்ப்பு தோல்வியடைந்தது.' : 'Authentication failed. Please check your credentials.')
      );
    } finally {
      setLoading(false);
    }
  };

  const handleQuickSwitch = async (target: UserProfile) => {
    await switchUser(target);
    if (onSuccess) onSuccess();
    if (onClose) onClose();
  };

  const handleRemoveSavedUser = async (targetId: string, name: string) => {
    const confirmMsg = isTamil
      ? `${name} கணக்கை சேமிக்கப்பட்ட பட்டியலிலிருந்து அகற்ற விரும்புகிறீர்களா?`
      : `Remove ${name} from saved accounts?`;

    if (Platform.OS === 'web') {
      if (window.confirm(confirmMsg)) {
        await removeSavedUser(targetId);
      }
      return;
    }

    Alert.alert(isTamil ? 'கணக்கை அகற்றவா?' : 'Remove Saved Account', confirmMsg, [
      { text: isTamil ? 'ரத்து' : 'Cancel', style: 'cancel' },
      {
        text: isTamil ? 'அகற்று' : 'Remove',
        style: 'destructive',
        onPress: async () => {
          await removeSavedUser(targetId);
        },
      },
    ]);
  };

  const handleDismiss = useCallback(() => {
    if (onClose) onClose();
    else if (onSuccess) onSuccess();
  }, [onClose, onSuccess]);

  const handleAuthBack = useCallback(() => {
    if (isMandatory && showAuthForm) {
      setShowAuthForm(false);
      return true;
    }
    if (!isMandatory && (onClose || onSuccess)) {
      handleDismiss();
      return true;
    }
    return false;
  }, [isMandatory, showAuthForm, onClose, onSuccess, handleDismiss]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', handleAuthBack);
    return () => sub.remove();
  }, [handleAuthBack]);

  if (isMandatory && !showAuthForm) {
    return (
      <GlassBackdrop>
        <View
          style={[
            styles.welcomeContainer,
            {
              paddingTop: Math.max(insets.top, 20) + 12,
              paddingBottom: Math.max(insets.bottom, 20) + 18,
            },
          ]}
        >
          <View style={styles.welcomeLogoWrap}>
            <AbideLogo fontSize={50} />
          </View>

          <View style={styles.welcomeBottomBlock}>
            <View style={styles.welcomeCopyWrap}>
              <View style={styles.welcomePillsRow}>
                {[
                  isTamil ? 'வேதம்' : 'Word',
                  isTamil ? 'ஜெபம்' : 'Prayer',
                  isTamil ? 'காரியஸ்தம்' : 'Stewardship',
                ].map((label) => (
                  <View
                    key={label}
                    style={[
                      styles.welcomePill,
                      { backgroundColor: theme.glassSurface, borderColor: theme.glassBorder },
                    ]}
                  >
                    <Text style={[styles.welcomePillText, { color: theme.textLight }]}>{label}</Text>
                  </View>
                ))}
              </View>

              <Text style={[styles.welcomeHeadlineLight, { color: theme.text }]}>
                {isTamil ? 'தேவனோடு உங்கள் நடை' : 'Your walk with\nGod'}
              </Text>
              <Text style={[styles.welcomeHeadlineBold, { color: theme.text }]}>
                {isTamil ? 'இங்கே தொடங்குகிறது' : 'starts here'}
              </Text>

              <Text style={[styles.welcomeSub, { color: theme.textMuted }]}>
                {isTamil
                  ? 'ஒரு நாளுக்கு ஒரு படியாக, நோக்கத்துடன் வாசியுங்கள், ஜெபியுங்கள், கொடுங்கள்.'
                  : 'Read, pray and give with purpose, one day at a time.'}
              </Text>
            </View>

            {/* Interactive Slide Track: "Begin with Christ" */}
            <View
              onLayout={(e) => {
                const w = e.nativeEvent.layout.width;
                maxTravelRef.current = Math.max(100, w - THUMB_SIZE - TRACK_PADDING * 2);
              }}
              style={[
                styles.slideTrack,
                {
                  backgroundColor: theme.glassSurface,
                  borderColor: theme.primary + '55',
                },
              ]}
            >
              <Animated.View style={[styles.slideLabelWrap, { opacity: labelOpacity }]}>
                <Text style={[styles.slideLabelText, { color: theme.text }]}>
                  {isTamil ? 'கிறிஸ்துவுடன் தொடங்குங்கள்' : 'Begin with Christ'}
                </Text>
              </Animated.View>

              <View pointerEvents="none" style={styles.slideChevronRight}>
                <ChevronsRight size={17} color={theme.primary} />
              </View>

              <Animated.View
                {...panResponder.panHandlers}
                style={[
                  styles.slideThumb,
                  {
                    backgroundColor: theme.pillActiveBg,
                    transform: [{ translateX: slideX }],
                  },
                ]}
              >
                <Check size={20} strokeWidth={2.6} color={theme.pillActiveText} />
              </Animated.View>
            </View>
          </View>
        </View>
      </GlassBackdrop>
    );
  }

  return (
    <SwipeBackView onSwipeBack={handleAuthBack} enabled={!isMandatory || showAuthForm}>
      <GlassBackdrop>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.container}
        >
          <View
            style={[
              styles.topCloseBar,
              {
                paddingTop: Math.max(insets.top, 14) + 6,
              },
            ]}
          >
            {isMandatory ? (
              <TouchableOpacity
                style={[styles.closePillBtn, { backgroundColor: theme.glassSurface, borderColor: theme.glassBorder }]}
                onPress={() => setShowAuthForm(false)}
                activeOpacity={0.75}
              >
                <ArrowLeft size={14} color={theme.text} />
                <Text style={[styles.closePillText, { color: theme.text }]}>
                  {isTamil ? 'பின்செல்' : 'Back'}
                </Text>
              </TouchableOpacity>
            ) : (
              <Text style={[styles.topBarTitle, { color: theme.textMuted }]}>
                {user ? (isTamil ? 'பயனர் கணக்கு' : 'Account') : isTamil ? 'உள்நுழைக' : 'Sign In'}
              </Text>
            )}

            {!isMandatory && (
              <TouchableOpacity
                style={[styles.closePillBtn, { backgroundColor: theme.glassSurface, borderColor: theme.glassBorder }]}
                onPress={handleDismiss}
                activeOpacity={0.75}
              >
                <X size={14} color={theme.text} />
                <Text style={[styles.closePillText, { color: theme.text }]}>
                  {isTamil ? 'மூடு' : 'Close'}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={styles.logoHeader}>
              <AbideLogo fontSize={34} />
              <Text style={[styles.tagline, { color: theme.textMuted }]}>
                {isTamil
                  ? 'கிறிஸ்தவ ஆவிக்குரிய & காரியஸ்த தோழன்'
                  : 'Read, pray and give with purpose, one day at a time.'}
              </Text>
            </View>

            {!isMandatory && !user && (
              <GlassCard radius={18} style={styles.authCard} contentStyle={{ padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View
                  style={[
                    styles.avatarCircle,
                    {
                      width: 40,
                      height: 40,
                      borderRadius: 20,
                      backgroundColor: settings.profilePhotoUri ? 'transparent' : theme.primary,
                      borderWidth: settings.profilePhotoUri ? 1.5 : 0,
                      borderColor: theme.primary,
                    },
                  ]}
                >
                  {settings.profilePhotoUri ? (
                    <Image source={{ uri: settings.profilePhotoUri }} style={{ width: 40, height: 40, borderRadius: 20 }} />
                  ) : (
                    <User size={18} color="#090A0E" />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.userDisplayName, { color: theme.text }]}>
                    {isTamil ? 'சுயவிவரப் படம்' : 'Profile Photo'}
                  </Text>
                  <Text style={[styles.userEmail, { color: theme.textMuted }]}>
                    {settings.profilePhotoUri
                      ? isTamil ? 'மேல் வலது மூலையில் காட்டப்படுகிறது' : 'Displayed in top corner'
                      : isTamil ? 'உள்நுழையாமல் படம் சேர்க்கலாம்' : 'Set your top-corner photo'}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={async () => {
                    const res = await pickProfilePhoto(isTamil);
                    if (res.uri) await updateProfilePhoto(res.uri);
                  }}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 5,
                    paddingHorizontal: 11,
                    paddingVertical: 7,
                    borderRadius: borderRadius.pill,
                    backgroundColor: theme.glassInner,
                    borderWidth: 1,
                    borderColor: theme.glassBorder,
                  }}
                >
                  <Camera size={12} color={theme.primary} />
                  <Text style={{ fontSize: 11.5, fontWeight: '700', color: theme.text }}>
                    {settings.profilePhotoUri ? (isTamil ? 'மாற்று' : 'Change') : (isTamil ? 'தேர்வு' : 'Choose')}
                  </Text>
                </TouchableOpacity>
              </GlassCard>
            )}

            <GlassCard
              elevated
              accentColor={theme.primary}
              radius={22}
              style={styles.authCard}
              contentStyle={{ padding: spacing.lg + 2 }}
            >
              <Text style={[styles.authTitle, { color: theme.text }]}>
                {isRegisterMode
                  ? isTamil
                    ? 'புதிய கணக்கை உருவாக்கவும்'
                    : 'Create Abide+ Account'
                  : isTamil
                    ? 'மின்னஞ்சல் மூலம் உள்நுழைக'
                    : 'Sign in to Abide+'}
              </Text>

              {isRegisterMode && (
                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: theme.textMuted }]}>
                    {isTamil ? 'பெயர்' : 'Your Name'}
                  </Text>
                  <TextInput
                    style={[
                      styles.inputField,
                      { backgroundColor: theme.glassInner, borderColor: theme.glassBorder, color: theme.text },
                    ]}
                    placeholder={isTamil ? 'எ.கா. டேவிட்' : 'e.g. David Solomon'}
                    placeholderTextColor={theme.textMuted}
                    value={displayName}
                    onChangeText={setDisplayName}
                  />
                </View>
              )}

              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: theme.textMuted }]}>
                  {isTamil ? 'மின்னஞ்சல் முகவரி' : 'Email Address'}
                </Text>
                <View
                  style={[
                    styles.inputFieldWithIcon,
                    { backgroundColor: theme.glassInner, borderColor: theme.glassBorder },
                  ]}
                >
                  <Mail size={15} color={theme.textMuted} />
                  <TextInput
                    style={[styles.inputInner, { color: theme.text }]}
                    placeholder="servant@abide.plus"
                    placeholderTextColor={theme.textMuted}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: theme.textMuted }]}>
                  {isTamil ? 'கடவுச்சொல்' : 'Password'}
                </Text>
                <View
                  style={[
                    styles.inputFieldWithIcon,
                    { backgroundColor: theme.glassInner, borderColor: theme.glassBorder },
                  ]}
                >
                  <Lock size={15} color={theme.textMuted} />
                  <TextInput
                    style={[styles.inputInner, { color: theme.text }]}
                    placeholder="••••••••"
                    placeholderTextColor={theme.textMuted}
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                  />
                </View>
              </View>

              <TouchableOpacity
                style={[styles.submitAuthBtn, { backgroundColor: theme.primary }]}
                onPress={handleAuthSubmit}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#090A0E" />
                ) : isRegisterMode ? (
                  <UserPlus size={15} color="#090A0E" />
                ) : (
                  <LogIn size={15} color="#090A0E" />
                )}
                <Text style={styles.submitAuthBtnText}>
                  {loading
                    ? isTamil
                      ? 'காத்திருக்கவும்...'
                      : 'Please wait...'
                    : isRegisterMode
                      ? isTamil
                        ? 'கணக்கு உருவாக்கவும்'
                        : 'Create Account'
                      : isTamil
                        ? 'உள்நுழைக'
                        : 'Sign In'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.switchModeRow} onPress={() => setIsRegisterMode(!isRegisterMode)}>
                <Text style={[styles.switchModeText, { color: theme.textMuted }]}>
                  {isRegisterMode
                    ? isTamil
                      ? 'ஏற்கனவே கணக்கு உள்ளதா? '
                      : 'Already have an account? '
                    : isTamil
                      ? 'புதிய பயனரா? '
                      : "Don't have an account? "}
                  <Text style={{ color: theme.primary, fontWeight: '700' }}>
                    {isRegisterMode
                      ? isTamil
                        ? 'உள்நுழைக'
                        : 'Sign In'
                      : isTamil
                        ? 'பதிவு செய்க'
                        : 'Create Account'}
                  </Text>
                </Text>
              </TouchableOpacity>
            </GlassCard>

            {savedUsers.length > 0 && (
              <View style={styles.savedUsersSection}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                  <Users size={13} color={theme.primary} />
                  <Text style={[styles.savedUsersTitle, { color: theme.text }]}>
                    {isTamil ? 'சேமிக்கப்பட்ட பயனர்கள்' : 'Saved Accounts'}
                  </Text>
                </View>

                <View style={styles.usersList}>
                  {savedUsers.map((u) => {
                    const isActive = user?.id === u.id;
                    return (
                      <GlassCard
                        key={u.id}
                        radius={16}
                        accentColor={isActive ? theme.primary : undefined}
                        contentStyle={styles.userCardRow}
                      >
                        <TouchableOpacity
                          style={{ flexDirection: 'row', alignItems: 'center', flex: 1, gap: 10 }}
                          onPress={() => handleQuickSwitch(u)}
                        >
                          <View
                            style={[
                              styles.avatarCircle,
                              { backgroundColor: u.avatarColor || theme.primary },
                            ]}
                          >
                            {u.photoURL ? (
                              <Image source={{ uri: u.photoURL }} style={styles.avatarImage} />
                            ) : (
                              <Text style={styles.avatarInitial}>{u.displayName.charAt(0).toUpperCase()}</Text>
                            )}
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={[styles.userDisplayName, { color: theme.text }]}>{u.displayName}</Text>
                            <Text style={[styles.userEmail, { color: theme.textMuted }]}>{u.email}</Text>
                          </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.removeUserBtn}
                          onPress={() => handleRemoveSavedUser(u.id, u.displayName)}
                        >
                          <Trash2 size={14} color={theme.textMuted} />
                        </TouchableOpacity>
                      </GlassCard>
                    );
                  })}
                </View>
              </View>
            )}

            <View style={styles.creditFooter}>
              <Text style={[styles.creditFooterText, { color: theme.textMuted }]}>
                {isTamil ? 'உருவாக்கியவர்' : 'Made by'}{' '}
                <Text style={{ fontWeight: '700', color: theme.text }}>Osborn Matthew | JoyfulTurn</Text>
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </GlassBackdrop>
    </SwipeBackView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  welcomeContainer: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    justifyContent: 'space-between',
  },
  welcomeLogoWrap: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  welcomeBottomBlock: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  welcomeCopyWrap: {
    marginBottom: 30,
  },
  welcomePillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  welcomePill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
  },
  welcomePillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  welcomeHeadlineLight: {
    fontSize: 34,
    fontWeight: '300',
    fontStyle: 'italic',
    lineHeight: 40,
    letterSpacing: -0.5,
  },
  welcomeHeadlineBold: {
    fontSize: 35,
    fontWeight: '800',
    fontStyle: 'italic',
    lineHeight: 42,
    letterSpacing: -0.7,
    marginBottom: 12,
  },
  welcomeSub: {
    fontSize: 15,
    lineHeight: 22,
  },
  slideTrack: {
    height: THUMB_SIZE + TRACK_PADDING * 2,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
    padding: TRACK_PADDING,
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  slideThumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },
  slideLabelWrap: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 52,
  },
  slideLabelText: {
    fontSize: 15.5,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  slideChevronRight: {
    position: 'absolute',
    right: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topCloseBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xs,
  },
  topBarTitle: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  closePillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
  },
  closePillText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    alignItems: 'center',
  },
  logoHeader: {
    alignItems: 'center',
    marginBottom: spacing.md,
    width: '100%',
    maxWidth: 420,
  },
  tagline: {
    fontSize: 12,
    marginTop: 6,
    textAlign: 'center',
  },
  authCard: {
    width: '100%',
    maxWidth: 420,
    marginBottom: spacing.md,
  },
  authTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  inputGroup: {
    marginBottom: spacing.sm + 4,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 5,
  },
  inputField: {
    borderWidth: 1,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
    fontSize: 13,
  },
  inputFieldWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    gap: 8,
  },
  inputInner: {
    flex: 1,
    paddingVertical: 9,
    fontSize: 13,
  },
  submitAuthBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: borderRadius.pill,
    marginTop: spacing.xs,
  },
  submitAuthBtnText: {
    color: '#090A0E',
    fontSize: 13.5,
    fontWeight: '800',
  },
  switchModeRow: {
    marginTop: spacing.md,
    alignItems: 'center',
  },
  switchModeText: {
    fontSize: 12,
  },
  savedUsersSection: {
    width: '100%',
    maxWidth: 420,
    marginTop: spacing.xs,
  },
  savedUsersTitle: {
    fontSize: 12,
    fontWeight: '700',
  },
  usersList: {
    gap: 8,
  },
  userCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
  },
  avatarCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  avatarInitial: {
    color: '#090A0E',
    fontSize: 13,
    fontWeight: '900',
  },
  userDisplayName: {
    fontSize: 13,
    fontWeight: '700',
  },
  userEmail: {
    fontSize: 11,
  },
  removeUserBtn: {
    padding: 6,
  },
  creditFooter: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
  },
  creditFooterText: {
    fontSize: 11,
  },
});
