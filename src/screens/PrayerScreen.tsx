import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
} from 'react-native';
import { useApp } from '../context/AppContext';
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
} from 'lucide-react-native';
import { spacing, borderRadius } from '../theme/spacing';

export const PrayerScreen: React.FC = React.memo(() => {
  const {
    theme,
    settings,
    prayers,
    deletePrayer,
    markPrayerAnswered,
    prayerTimer,
    showPrayerTimerModal,
    setShowPrayerTimerModal,
  } = useApp();
  const isTamil = settings.displayLanguage === 'ta';

  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'answered'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showThousandPraisesModal, setShowThousandPraisesModal] = useState(false);
  const [editingPrayer, setEditingPrayer] = useState<PrayerItem | null>(null);

  const [answeringPrayerId, setAnsweringPrayerId] = useState<string | null>(null);
  const [testimonyText, setTestimonyText] = useState('');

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
    ? `${activeCount} செயல் ஜெபங்கள். ${answeredCount} பதில்கள்.`
    : `${activeCount} active requests. ${answeredCount} answered.`;

  return (
    <GlassBackdrop>
      <Header title={isTamil ? 'ஜெபம்' : 'Prayers'} subtitle={subtitleText} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Quick Top Action Cards: Quiet Time Timer & 1000 Praises */}
        <View style={styles.topCardsRow}>
          <View style={{ flex: 1 }}>
            <GlassCard
              radius={20}
              accentColor={prayerTimer.isRunning ? theme.primary : undefined}
              onPress={() => setShowPrayerTimerModal(true)}
              contentStyle={styles.quickFeatureCard}
            >
              <View style={styles.quickFeatureTop}>
                <Timer size={16} color={theme.primary} />
                <ChevronRight size={14} color={theme.textMuted} />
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
                {isTamil ? 'அமைதி நேரம்' : 'Secret place'}
              </Text>
            </GlassCard>
          </View>

          <View style={{ flex: 1 }}>
            <GlassCard
              radius={20}
              onPress={() => setShowThousandPraisesModal(true)}
              contentStyle={styles.quickFeatureCard}
            >
              <View style={styles.quickFeatureTop}>
                <Sparkles size={16} color={theme.primary} />
                <ChevronRight size={14} color={theme.textMuted} />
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
                  onPress={() => setActiveTab(tabKey)}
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
              <X size={15} color={theme.pillActiveText} />
            ) : (
              <Search size={15} color={theme.textLight} />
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
            <Search size={15} color={theme.textMuted} />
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

        {/* Prayers Stack */}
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
                  radius={20}
                  accentColor={isAnswered ? theme.primary : undefined}
                  contentStyle={styles.prayerCardContent}
                >
                  <View style={styles.prayerTopRow}>
                    <View style={{ flex: 1, paddingRight: 10 }}>
                      <Text
                        style={[
                          styles.prayerTitle,
                          { color: theme.text },
                        ]}
                      >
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
                        <Edit2 size={13} color={theme.textMuted} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => deletePrayer(prayer.id)}
                        hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                      >
                        <Trash2 size={13} color={theme.textMuted} />
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[
                          styles.amberRingCircle,
                          {
                            borderColor: theme.primary,
                            backgroundColor: isAnswered ? theme.primary : 'transparent',
                          },
                        ]}
                        onPress={() => !isAnswered && handleOpenAnswerModal(prayer.id)}
                        disabled={isAnswered}
                      >
                        {isAnswered && <Check size={16} strokeWidth={3} color="#090C12" />}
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
                    <View style={[styles.testimonyBox, { backgroundColor: theme.glassInner, borderColor: theme.glassBorder }]}>
                      <Text style={[styles.testimonyText, { color: theme.textLight }]}>
                        {prayer.testimony || (isTamil ? 'தேவன் இந்த ஜெபத்திற்கு பதில் அளித்தார்.' : 'Answered prayer.')}
                      </Text>
                    </View>
                  )}
                </GlassCard>
              );
            })
          ) : (
            <GlassCard radius={20} contentStyle={styles.emptyCard}>
              <Heart size={28} color={theme.primary} />
              <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                {isTamil ? 'ஜெப விண்ணப்பங்கள் எதுவும் இல்லை' : 'No prayer requests yet.'}
              </Text>
            </GlassCard>
          )}
        </View>

        {/* Big Amber Pill CTA (Screenshot 3 style) */}
        <TouchableOpacity
          style={[styles.addPrayerPillBtn, { backgroundColor: theme.primary }]}
          onPress={() => {
            setEditingPrayer(null);
            setShowAddModal(true);
          }}
          activeOpacity={0.85}
        >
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
    paddingHorizontal: spacing.lg + 2,
    paddingTop: spacing.xs,
    paddingBottom: 112,
  },
  topCardsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: spacing.md,
  },
  quickFeatureCard: {
    padding: spacing.md + 2,
  },
  quickFeatureTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  quickFeatureTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  quickFeatureSub: {
    fontSize: 12,
    marginTop: 2,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: spacing.md,
  },
  pillsGroup: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
  },
  filterPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
  },
  filterPillText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  searchToggleBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
    gap: 8,
    marginBottom: spacing.md,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
  },
  prayersList: {
    gap: 10,
  },
  prayerCardContent: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 15,
  },
  prayerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  prayerTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  prayerMeta: {
    fontSize: 12.5,
    marginTop: 3,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  amberRingCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prayerDetails: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 8,
  },
  linkedVerse: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 6,
  },
  testimonyBox: {
    marginTop: 10,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  testimonyText: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  emptyCard: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: {
    fontSize: 13,
  },
  addPrayerPillBtn: {
    marginTop: spacing.lg,
    height: 54,
    borderRadius: borderRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPrayerPillText: {
    color: '#090C12',
    fontSize: 15.5,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalBox: {
    padding: spacing.lg,
    borderRadius: 24,
    borderWidth: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  modalTextArea: {
    borderWidth: 1,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    fontSize: 13.5,
    minHeight: 88,
    textAlignVertical: 'top',
    marginBottom: spacing.md,
  },
  saveTestimonyBtn: {
    height: 48,
    borderRadius: borderRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveTestimonyBtnText: {
    color: '#090C12',
    fontSize: 14.5,
    fontWeight: '800',
  },
});
