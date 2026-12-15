import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { usePrayerTimer } from '../context/PrayerTimerContext';
import { useBackNavigation } from '../context/BackNavigationContext';
import { Header } from '../components/common/Header';
import { GlassBackdrop } from '../components/common/GlassBackdrop';
import { GlassCard } from '../components/common/GlassCard';
import { AddPrayerModal } from '../components/modals/AddPrayerModal';
import { PrayerTimerModal } from '../components/modals/PrayerTimerModal';
import { ThousandPraisesModal } from '../components/modals/ThousandPraisesModal';
import { PrayerItem } from '../types/spiritual';
import {
  Heart,
  Trash2,
  Sparkles,
  Search,
  Timer,
  Check,
  X,
  Edit2,
  ChevronRight,
  Plus,
} from 'lucide-react-native';
import { spacing, borderRadius } from '../theme/spacing';

export const PrayerScreen: React.FC = React.memo(() => {
  const isFocused = useIsFocused();
  const { registerBackHandler } = useBackNavigation();
  const {
    theme,
    settings,
    prayers,
    deletePrayer,
    markPrayerAnswered,
  } = useApp();
  const {
    prayerTimer,
    showPrayerTimerModal,
    setShowPrayerTimerModal,
  } = usePrayerTimer();
  const isTamil = settings.displayLanguage === 'ta';

  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'answered'>('all');
  const tabHistoryRef = useRef<Array<'all' | 'active' | 'answered'>>(['all']);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showThousandPraisesModal, setShowThousandPraisesModal] = useState(false);
  const [editingPrayer, setEditingPrayer] = useState<PrayerItem | null>(null);

  const [answeringPrayerId, setAnsweringPrayerId] = useState<string | null>(null);
  const [testimonyText, setTestimonyText] = useState('');

  const switchPrayerTab = useCallback((nextTab: 'all' | 'active' | 'answered') => {
    setActiveTab((prev) => {
      if (prev === nextTab) return prev;
      const hist = tabHistoryRef.current;
      if (hist[hist.length - 1] !== nextTab) {
        tabHistoryRef.current = [...hist.slice(-9), nextTab];
      }
      return nextTab;
    });
  }, []);

  useEffect(() => {
    if (!isFocused) return;
    return registerBackHandler(() => {
      if (answeringPrayerId) {
        setAnsweringPrayerId(null);
        return true;
      }
      if (showAddModal) {
        setShowAddModal(false);
        setEditingPrayer(null);
        return true;
      }
      if (showThousandPraisesModal) {
        setShowThousandPraisesModal(false);
        return true;
      }
      if (showPrayerTimerModal) {
        setShowPrayerTimerModal(false);
        return true;
      }
      if (showSearch) {
        setShowSearch(false);
        setSearchQuery('');
        return true;
      }
      if (tabHistoryRef.current.length > 1) {
        const nextHist = tabHistoryRef.current.slice(0, -1);
        const prevTab = nextHist[nextHist.length - 1] || 'all';
        tabHistoryRef.current = nextHist;
        setActiveTab(prevTab);
        return true;
      }
      return false;
    });
  }, [
    isFocused,
    registerBackHandler,
    answeringPrayerId,
    showAddModal,
    showThousandPraisesModal,
    showPrayerTimerModal,
    setShowPrayerTimerModal,
    showSearch,
  ]);

  const activeCount = useMemo(() => prayers.filter((p) => p.status !== 'answered').length, [prayers]);
  const answeredCount = useMemo(() => prayers.filter((p) => p.status === 'answered').length, [prayers]);

  const filteredPrayers = useMemo(() => {
    return prayers.filter((p) => {
      if (activeTab !== 'all' && p.status !== activeTab) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.details?.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [prayers, activeTab, searchQuery]);

  const handleOpenAnswerModal = (prayerId: string) => {
    setAnsweringPrayerId(prayerId);
    setTestimonyText('');
  };

  const handleConfirmAnswered = async () => {
    if (answeringPrayerId) {
      await markPrayerAnswered(answeringPrayerId, testimonyText.trim());
      setAnsweringPrayerId(null);
      setTestimonyText('');
    }
  };

  const subtitleText = isTamil
    ? `${activeCount} செயல் ஜெபங்கள் · ${answeredCount} பதில்கள்`
    : `${activeCount} active · ${answeredCount} answered`;

  return (
    <GlassBackdrop>
      <Header title={isTamil ? 'ஜெபம்' : 'Prayers'} subtitle={subtitleText} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Modern Compact Quick Feature Cards */}
        <View style={styles.topCardsRow}>
          <View style={{ flex: 1 }}>
            <GlassCard
              radius={16}
              accentColor={prayerTimer.isRunning ? theme.primary : undefined}
              onPress={() => setShowPrayerTimerModal(true)}
              contentStyle={styles.quickFeatureCard}
            >
              <View style={styles.quickFeatureTop}>
                <View style={[styles.featureIconPill, { backgroundColor: theme.primary + '22' }]}>
                  <Timer size={14} color={theme.primary} />
                </View>
                <ChevronRight size={13} color={theme.textMuted} />
              </View>
              <Text style={[styles.quickFeatureTitle, { color: theme.text }]}>
                {prayerTimer.isRunning
                  ? `${Math.floor(prayerTimer.secondsLeft / 60)}:${(prayerTimer.secondsLeft % 60)
                    .toString()
                    .padStart(2, '0')}`
                  : isTamil
                    ? 'ஜெப நேரம்'
                    : 'Prayer timer'}
              </Text>
              <Text style={[styles.quickFeatureSub, { color: theme.textMuted }]}>
                {isTamil ? 'அமைதி நேரம்' : 'Quiet sanctuary'}
              </Text>
            </GlassCard>
          </View>

          <View style={{ flex: 1 }}>
            <GlassCard
              radius={16}
              onPress={() => setShowThousandPraisesModal(true)}
              contentStyle={styles.quickFeatureCard}
            >
              <View style={styles.quickFeatureTop}>
                <View style={[styles.featureIconPill, { backgroundColor: theme.primary + '22' }]}>
                  <Sparkles size={14} color={theme.primary} />
                </View>
                <ChevronRight size={13} color={theme.textMuted} />
              </View>
              <Text style={[styles.quickFeatureTitle, { color: theme.text }]}>
                {isTamil ? '1000 ஸ்தோத்திரம்' : '1000 Praises'}
              </Text>
              <Text style={[styles.quickFeatureSub, { color: theme.textMuted }]}>
                {isTamil ? 'தமிழ் துதிகள்' : 'Tamil devotion'}
              </Text>
            </GlassCard>
          </View>
        </View>

        {/* Filter Pills + Search Toggle */}
        <View style={styles.filterRow}>
          <View style={styles.pillsGroup}>
            {(['all', 'active', 'answered'] as const).map((tabKey) => {
              const isSelected = activeTab === tabKey;
              return (
                <TouchableOpacity
                  key={tabKey}
                  style={[
                    styles.filterPill,
                    {
                      backgroundColor: isSelected ? theme.pillActiveBg : theme.glassSurface,
                      borderColor: isSelected ? theme.pillActiveBg : theme.glassBorder,
                    },
                  ]}
                  onPress={() => switchPrayerTab(tabKey)}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      { color: isSelected ? theme.pillActiveText : theme.textLight },
                    ]}
                  >
                    {tabKey === 'all'
                      ? isTamil
                        ? 'அனைத்தும்'
                        : 'All'
                      : tabKey === 'active'
                        ? isTamil
                          ? 'செயலில்'
                          : 'Active'
                        : isTamil
                          ? 'பதில்'
                          : 'Answered'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={[
              styles.searchToggleBtn,
              {
                backgroundColor: showSearch ? theme.pillActiveBg : theme.glassSurface,
                borderColor: showSearch ? theme.pillActiveBg : theme.glassBorder,
              },
            ]}
            onPress={() => {
              setShowSearch(!showSearch);
              if (showSearch) setSearchQuery('');
            }}
          >
            {showSearch ? (
              <X size={14} color={theme.pillActiveText} />
            ) : (
              <Search size={14} color={theme.textLight} />
            )}
          </TouchableOpacity>
        </View>

        {showSearch && (
          <View
            style={[
              styles.searchBar,
              { backgroundColor: theme.glassSurface, borderColor: theme.glassBorder },
            ]}
          >
            <Search size={14} color={theme.textMuted} />
            <TextInput
              style={[styles.searchInput, { color: theme.text }]}
              placeholder={isTamil ? 'ஜெபங்களைத் தேடுக...' : 'Search prayers...'}
              placeholderTextColor={theme.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
            />
          </View>
        )}

        {/* Compact Prayers Stack */}
        <View style={styles.prayersList}>
          {filteredPrayers.length > 0 ? (
            filteredPrayers.map((prayer) => {
              const isAnswered = prayer.status === 'answered';
              const formattedDate = new Date(prayer.createdAt).toLocaleDateString(
                isTamil ? 'ta-IN' : 'en-US',
                { day: 'numeric', month: 'short' }
              );

              return (
                <GlassCard
                  key={prayer.id}
                  radius={16}
                  accentColor={isAnswered ? theme.primary : undefined}
                  contentStyle={styles.prayerCardContent}
                >
                  <View style={styles.prayerTopRow}>
                    <View style={{ flex: 1, paddingRight: 10 }}>
                      <Text style={[styles.prayerTitle, { color: theme.text }]}>
                        {prayer.title}
                      </Text>
                      <Text style={[styles.prayerMeta, { color: theme.textMuted }]}>
                        {prayer.category} · {formattedDate}
                        {prayer.priority && prayer.priority !== 'Normal' ? ` · ${prayer.priority}` : ''}
                      </Text>
                    </View>

                    <View style={styles.rightActions}>
                      <TouchableOpacity
                        onPress={() => {
                          setEditingPrayer(prayer);
                          setShowAddModal(true);
                        }}
                        hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                      >
                        <Edit2 size={12} color={theme.textMuted} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => deletePrayer(prayer.id)}
                        hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                      >
                        <Trash2 size={12} color={theme.textMuted} />
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[
                          styles.smallTickCircle,
                          {
                            borderColor: theme.primary,
                            backgroundColor: isAnswered ? theme.primary : 'transparent',
                          },
                        ]}
                        onPress={() => !isAnswered && handleOpenAnswerModal(prayer.id)}
                        disabled={isAnswered}
                      >
                        {isAnswered && <Check size={12} strokeWidth={3} color="#090A0E" />}
                      </TouchableOpacity>
                    </View>
                  </View>

                  {prayer.details ? (
                    <Text style={[styles.prayerDetails, { color: theme.textMuted }]}>
                      {prayer.details}
                    </Text>
                  ) : null}

                  {prayer.linkedVerse ? (
                    <Text style={[styles.linkedVerse, { color: theme.primary }]}>
                      {prayer.linkedVerse}
                    </Text>
                  ) : null}

                  {isAnswered && (
                    <View
                      style={[
                        styles.testimonyBox,
                        { backgroundColor: theme.glassInner, borderColor: theme.glassBorder },
                      ]}
                    >
                      <Text style={[styles.testimonyText, { color: theme.textLight }]}>
                        {prayer.testimony ||
                          (isTamil ? 'தேவன் இந்த ஜெபத்திற்கு பதில் அளித்தார்.' : 'Answered prayer.')}
                      </Text>
                    </View>
                  )}
                </GlassCard>
              );
            })
          ) : (
            <GlassCard radius={16} contentStyle={styles.emptyCard}>
              <Heart size={24} color={theme.primary} />
              <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                {isTamil ? 'ஜெப விண்ணப்பங்கள் எதுவும் இல்லை' : 'No prayer requests yet.'}
              </Text>
            </GlassCard>
          )}
        </View>

        <TouchableOpacity
          style={[styles.addPrayerPillBtn, { backgroundColor: theme.primary }]}
          onPress={() => {
            setEditingPrayer(null);
            setShowAddModal(true);
          }}
          activeOpacity={0.85}
        >
          <Plus size={15} color="#090A0E" />
          <Text style={styles.addPrayerPillText}>
            {isTamil ? 'புதிய ஜெபம் சேர்க்க' : 'Add prayer'}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Testimony Modal */}
      <Modal
        visible={!!answeringPrayerId}
        animationType="fade"
        transparent
        onRequestClose={() => setAnsweringPrayerId(null)}
      >
        <View style={[styles.modalBackdrop, { backgroundColor: theme.modalBackdrop }]}>
          <View
            style={[
              styles.modalBox,
              { backgroundColor: theme.glassSurfaceStrong, borderColor: theme.glassBorder },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                {isTamil ? 'தேவனின் சாட்சி பதிவு' : 'Record Testimony'}
              </Text>
              <TouchableOpacity onPress={() => setAnsweringPrayerId(null)}>
                <X size={16} color={theme.textMuted} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={[
                styles.modalTextArea,
                { backgroundColor: theme.glassInner, borderColor: theme.glassBorder, color: theme.text },
              ]}
              placeholder={isTamil ? 'சாட்சியை எழுதவும்...' : 'Describe how God answered...'}
              placeholderTextColor={theme.textMuted}
              multiline
              numberOfLines={4}
              value={testimonyText}
              onChangeText={setTestimonyText}
            />

            <TouchableOpacity
              style={[styles.saveTestimonyBtn, { backgroundColor: theme.primary }]}
              onPress={handleConfirmAnswered}
            >
              <Text style={styles.saveTestimonyBtnText}>
                {isTamil ? 'சாட்சியைச் சேமிக்க' : 'Save Testimony'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <AddPrayerModal
        visible={showAddModal}
        initialPrayer={editingPrayer}
        onClose={() => {
          setShowAddModal(false);
          setEditingPrayer(null);
        }}
      />
      <PrayerTimerModal visible={showPrayerTimerModal} onClose={() => setShowPrayerTimerModal(false)} />
      <ThousandPraisesModal visible={showThousandPraisesModal} onClose={() => setShowThousandPraisesModal(false)} />
    </GlassBackdrop>
  );
});

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: 4,
    paddingBottom: 28,
  },
  topCardsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  quickFeatureCard: {
    padding: 12,
  },
  quickFeatureTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  featureIconPill: {
    width: 26,
    height: 26,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickFeatureTitle: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  quickFeatureSub: {
    fontSize: 11,
    marginTop: 1,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 10,
  },
  pillsGroup: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
  },
  filterPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 7,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
  },
  filterPillText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  searchToggleBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
    gap: 8,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
  },
  prayersList: {
    gap: 8,
  },
  prayerCardContent: {
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  prayerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  prayerTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    letterSpacing: -0.1,
  },
  prayerMeta: {
    fontSize: 11,
    marginTop: 2,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  smallTickCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prayerDetails: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 6,
  },
  linkedVerse: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 5,
  },
  testimonyBox: {
    marginTop: 8,
    padding: 9,
    borderRadius: 10,
    borderWidth: 1,
  },
  testimonyText: {
    fontSize: 11.5,
    lineHeight: 16,
  },
  emptyCard: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
    gap: 6,
  },
  emptyText: {
    fontSize: 12,
  },
  addPrayerPillBtn: {
    marginTop: 14,
    height: 46,
    borderRadius: borderRadius.pill,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPrayerPillText: {
    color: '#090A0E',
    fontSize: 13.5,
    fontWeight: '800',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalBox: {
    padding: spacing.lg,
    borderRadius: 20,
    borderWidth: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  modalTextArea: {
    borderWidth: 1,
    borderRadius: 12,
    padding: spacing.md,
    fontSize: 13,
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: spacing.md,
  },
  saveTestimonyBtn: {
    height: 44,
    borderRadius: borderRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveTestimonyBtnText: {
    color: '#090A0E',
    fontSize: 13.5,
    fontWeight: '800',
  },
});
