import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  Platform,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { usePrayerTimer } from '../context/PrayerTimerContext';
import { useBackNavigation } from '../context/BackNavigationContext';
import { Header } from '../components/common/Header';
import { AbideLogo } from '../components/common/AbideLogo';
import { GlassBackdrop } from '../components/common/GlassBackdrop';
import { GlassCard } from '../components/common/GlassCard';
import { PreviousVersesModal } from '../components/modals/PreviousVersesModal';
import { AddTransactionModal } from '../components/modals/AddTransactionModal';
import { AddPrayerModal } from '../components/modals/AddPrayerModal';
import { AddTodoModal } from '../components/modals/AddTodoModal';
import { PrayerTimerModal } from '../components/modals/PrayerTimerModal';
import { HabitHistoryModal } from '../components/modals/HabitHistoryModal';
import { Habit } from '../types/habit';
import { TransactionType } from '../types/finance';
import {
  Check,
  ChevronRight,
  Clock,
  Share2,
  Plus,
  BookOpen,
  Zap,
  CheckSquare,
  Heart,
} from 'lucide-react-native';
import { spacing, borderRadius } from '../theme/spacing';
import { typography } from '../theme/typography';
import { getLocalDateString } from '../utils/dateUtils';

export const HomeScreen: React.FC<{ navigation: any }> = React.memo(({ navigation }) => {
  const isFocused = useIsFocused();
  const { registerBackHandler } = useBackNavigation();
  const {
    theme,
    settings,
    dailyVerse,
    setDailyVerseIndex,
    bibleProgress,
    financialSummary,
    todos,
    toggleTodo,
    dailyTaskStats,
    activeFast,
    habits,
    toggleHabit,
    habitStats,
  } = useApp();
  const {
    prayerTimer,
    showPrayerTimerModal,
    setShowPrayerTimerModal,
  } = usePrayerTimer();

  const isTamil = settings.displayLanguage === 'ta';
  const currencySym = settings.currency.symbol;

  const [showPreviousVersesModal, setShowPreviousVersesModal] = useState(false);
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [transactionModalType, setTransactionModalType] = useState<TransactionType>('expense');
  const [showPrayerModal, setShowPrayerModal] = useState(false);
  const [showTodoModal, setShowTodoModal] = useState(false);

  const [selectedHabitForHistory, setSelectedHabitForHistory] = useState<Habit | null>(null);
  const [showHabitHistoryModal, setShowHabitHistoryModal] = useState(false);

  useEffect(() => {
    if (!isFocused) return;
    return registerBackHandler(() => {
      if (showPrayerTimerModal) {
        setShowPrayerTimerModal(false);
        return true;
      }
      if (showHabitHistoryModal) {
        setShowHabitHistoryModal(false);
        return true;
      }
      if (showTodoModal) {
        setShowTodoModal(false);
        return true;
      }
      if (showPrayerModal) {
        setShowPrayerModal(false);
        return true;
      }
      if (showTransactionModal) {
        setShowTransactionModal(false);
        return true;
      }
      if (showPreviousVersesModal) {
        setShowPreviousVersesModal(false);
        return true;
      }
      return false;
    });
  }, [
    isFocused,
    registerBackHandler,
    showPrayerTimerModal,
    setShowPrayerTimerModal,
    showHabitHistoryModal,
    showTodoModal,
    showPrayerModal,
    showTransactionModal,
    showPreviousVersesModal,
  ]);

  const publicHabits = useMemo(() => habits.filter((h) => !h.isPrivate), [habits]);

  const todayFormatted = useMemo(
    () =>
      new Date().toLocaleDateString(isTamil ? 'ta-IN' : 'en-US', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }),
    [isTamil]
  );

  const todayStr = getLocalDateString();
  const todayTodos = useMemo(
    () => todos.filter((t) => !t.dueDate || t.dueDate === todayStr || t.isDailyRoutine),
    [todos, todayStr]
  );

  const openFinanceModal = (tType: TransactionType) => {
    setTransactionModalType(tType);
    setShowTransactionModal(true);
  };

  const handleShareVerse = async () => {
    try {
      const ref = isTamil ? dailyVerse?.referenceTa : dailyVerse?.referenceEn;
      const text = isTamil ? dailyVerse?.textTa : dailyVerse?.textEn;
      const trans = isTamil ? 'TAOVBSI' : 'NIV';
      await Share.share({
        message: `✨ Verse of the Day (${ref || 'Holy Bible'} - ${trans})\n\n"${text || ''}"\n\nShared via Abide+ App`,
      });
    } catch (e) {
      console.error(e);
    }
  };

  const fastStartDate = activeFast?.startTime
    ? new Date(activeFast.startTime).toLocaleDateString(isTamil ? 'ta-IN' : 'en-US', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })
    : '';

  const titheProgress =
    financialSummary.expectedTithe > 0
      ? Math.min(100, Math.round((financialSummary.monthlyTithes / financialSummary.expectedTithe) * 100))
      : 0;

  return (
    <GlassBackdrop>
      <Header
        compactUtilityOnly
        leftSlot={
          <Text style={[styles.topDateText, { color: theme.textLight }]} numberOfLines={1}>
            {todayFormatted}
          </Text>
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollBody}
        removeClippedSubviews={Platform.OS === 'android'}
      >
        {(prayerTimer.isRunning ||
          (prayerTimer.secondsLeft < prayerTimer.totalSeconds && prayerTimer.secondsLeft > 0)) && (
            <GlassCard
              onPress={() => setShowPrayerTimerModal(true)}
              accentColor={theme.primary}
              radius={16}
              style={{ marginBottom: spacing.sm }}
              contentStyle={styles.bannerContent}
            >
              <Clock size={14} color={theme.primary} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.bannerTitle, { color: theme.text }]}>
                  {prayerTimer.isRunning
                    ? isTamil
                      ? 'தனி ஜெப நேரம் செயலில் உள்ளது'
                      : 'Quiet Time Prayer Active'
                    : isTamil
                      ? 'ஜெப நேரம் இடைநிறுத்தப்பட்டது'
                      : 'Prayer Sanctuary Paused'}
                </Text>
                <Text style={[styles.bannerSub, { color: theme.textMuted }]}>
                  {Math.floor(prayerTimer.secondsLeft / 60)
                    .toString()
                    .padStart(2, '0')}
                  :{(prayerTimer.secondsLeft % 60).toString().padStart(2, '0')}{' '}
                  {isTamil ? 'மீதமுள்ளது' : 'remaining'}
                </Text>
              </View>
              <ChevronRight size={15} color={theme.textMuted} />
            </GlassCard>
          )}

        {activeFast && (
          <GlassCard
            onPress={() => navigation.navigate('More')}
            accentColor={theme.primary}
            radius={16}
            style={{ marginBottom: spacing.sm }}
            contentStyle={styles.bannerContent}
          >
            <Clock size={14} color={theme.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.bannerTitle, { color: theme.primary }]}>
                {isTamil ? 'செயலில் உள்ள உபவாசம்' : 'Active Fasting Session'}
              </Text>
              <Text style={[styles.bannerSub, { color: theme.textMuted }]}>
                {fastStartDate} · {activeFast.targetHours}h
              </Text>
            </View>
            <ChevronRight size={15} color={theme.primary} />
          </GlassCard>
        )}

        {/* COMPACT HERO VERSE GLASS CARD */}
        <GlassCard
          elevated
          accentColor={theme.primary}
          radius={20}
          onPress={() => setShowPreviousVersesModal(true)}
          activeOpacity={0.88}
          style={{ marginBottom: spacing.md }}
          contentStyle={{ padding: spacing.md + 2 }}
        >
          <View style={styles.vodHeaderRow}>
            <AbideLogo fontSize={19} />
            <TouchableOpacity
              onPress={handleShareVerse}
              style={[styles.shareIconBtn, { backgroundColor: theme.glassInner }]}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Share2 size={13} color={theme.textMuted} />
            </TouchableOpacity>
          </View>

          <Text
            style={[
              styles.heroVerseText,
              {
                color: theme.text,
                fontFamily: isTamil ? typography.tamilFont : typography.fontFamily,
              },
            ]}
          >
            {isTamil ? dailyVerse?.textTa || '' : dailyVerse?.textEn || ''}
          </Text>

          <Text
            style={[
              styles.parallelVerseText,
              {
                color: theme.textMuted,
                fontFamily: !isTamil ? typography.tamilFont : typography.fontFamily,
              },
            ]}
            numberOfLines={2}
          >
            {isTamil ? dailyVerse?.textEn || '' : dailyVerse?.textTa || ''}
          </Text>

          <View style={styles.vodFooterRow}>
            <Text style={[styles.referenceText, { color: theme.primary }]}>
              {isTamil
                ? `${dailyVerse?.referenceTa || 'பரிசுத்த வேதாகமம்'} (TAOVBSI)`
                : `${dailyVerse?.referenceEn || 'Holy Bible'} (NIV)`}
            </Text>
            <Text style={[styles.archiveHint, { color: theme.textMuted }]}>
              {isTamil ? 'முந்தையவை ›' : 'Archive ›'}
            </Text>
          </View>
        </GlassCard>

        {/* HABIT-TRACKER STYLE 2x2 TRACKER GRID (Bible, Habits, Tasks, Tithe) */}
        <View style={styles.trackerGrid}>
          <View style={styles.trackerRow}>
            <View style={{ flex: 1 }}>
              <GlassCard
                radius={16}
                onPress={() => navigation.navigate('Bible')}
                contentStyle={styles.trackerTile}
              >
                <View style={styles.trackerTop}>
                  <View style={[styles.trackerIconBox, { backgroundColor: theme.primary + '22' }]}>
                    <BookOpen size={13} color={theme.primary} />
                  </View>
                  <Text style={[styles.trackerMetric, { color: theme.text }]}>
                    {bibleProgress.totalPercentage}%
                  </Text>
                </View>
                <Text style={[styles.trackerLabel, { color: theme.textMuted }]}>
                  {isTamil ? 'வேதாகமம்' : 'Bible'} · {bibleProgress.readChaptersCount} chs
                </Text>
                <View style={[styles.progressTrack, { backgroundColor: theme.glassInner }]}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${bibleProgress.totalPercentage}%`, backgroundColor: theme.primary },
                    ]}
                  />
                </View>
              </GlassCard>
            </View>

            <View style={{ flex: 1 }}>
              <GlassCard
                radius={16}
                onPress={() => navigation.navigate('Habits')}
                contentStyle={styles.trackerTile}
              >
                <View style={styles.trackerTop}>
                  <View style={[styles.trackerIconBox, { backgroundColor: theme.primary + '22' }]}>
                    <Zap size={13} color={theme.primary} />
                  </View>
                  <Text style={[styles.trackerMetric, { color: theme.text }]}>
                    {habitStats.completedToday}/{habitStats.totalHabits}
                  </Text>
                </View>
                <Text style={[styles.trackerLabel, { color: theme.textMuted }]}>
                  {isTamil ? 'பழக்கங்கள்' : 'Habits'} · {habitStats.overallBestStreak}d best
                </Text>
                <View style={[styles.progressTrack, { backgroundColor: theme.glassInner }]}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${habitStats.completionRatio}%`, backgroundColor: theme.primary },
                    ]}
                  />
                </View>
              </GlassCard>
            </View>
          </View>

          <View style={styles.trackerRow}>
            <View style={{ flex: 1 }}>
              <GlassCard
                radius={16}
                onPress={() => navigation.navigate('More')}
                contentStyle={styles.trackerTile}
              >
                <View style={styles.trackerTop}>
                  <View style={[styles.trackerIconBox, { backgroundColor: theme.primary + '22' }]}>
                    <CheckSquare size={13} color={theme.primary} />
                  </View>
                  <Text style={[styles.trackerMetric, { color: theme.text }]}>
                    {dailyTaskStats.completedToday}/{dailyTaskStats.totalToday}
                  </Text>
                </View>
                <Text style={[styles.trackerLabel, { color: theme.textMuted }]}>
                  {isTamil ? 'பணிகள்' : 'Tasks'} · {dailyTaskStats.completionRatio}%
                </Text>
                <View style={[styles.progressTrack, { backgroundColor: theme.glassInner }]}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${dailyTaskStats.completionRatio}%`, backgroundColor: theme.primary },
                    ]}
                  />
                </View>
              </GlassCard>
            </View>

            <View style={{ flex: 1 }}>
              <GlassCard
                radius={16}
                onPress={() => navigation.navigate('Finance')}
                contentStyle={styles.trackerTile}
              >
                <View style={styles.trackerTop}>
                  <View style={[styles.trackerIconBox, { backgroundColor: theme.primary + '22' }]}>
                    <Heart size={13} color={theme.primary} />
                  </View>
                  <Text style={[styles.trackerMetric, { color: theme.text }]} numberOfLines={1}>
                    {currencySym}
                    {financialSummary.monthlyTithes.toLocaleString()}
                  </Text>
                </View>
                <Text style={[styles.trackerLabel, { color: theme.textMuted }]}>
                  {isTamil ? 'தசமபாகம்' : 'Tithe'} · {titheProgress}%
                </Text>
                <View style={[styles.progressTrack, { backgroundColor: theme.glassInner }]}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${titheProgress}%`, backgroundColor: theme.primary },
                    ]}
                  />
                </View>
              </GlassCard>
            </View>
          </View>
        </View>

        {/* TODAY TASKS */}
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            {isTamil ? 'இன்று' : 'Today'}
          </Text>
          <TouchableOpacity
            onPress={() => setShowTodoModal(true)}
            style={[styles.miniAddPill, { backgroundColor: theme.glassSurface, borderColor: theme.glassBorder }]}
          >
            <Plus size={12} color={theme.primary} />
            <Text style={[styles.miniAddText, { color: theme.textLight }]}>{isTamil ? 'சேர்' : 'Add'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.cardsStack}>
          {todayTodos.length > 0 ? (
            todayTodos.map((todo) => (
              <GlassCard
                key={todo.id}
                radius={15}
                onPress={() => toggleTodo(todo.id)}
                activeOpacity={0.8}
                contentStyle={styles.circleRowContent}
              >
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text
                    style={[
                      styles.rowTitle,
                      {
                        color: todo.isCompleted ? theme.textMuted : theme.text,
                        textDecorationLine: todo.isCompleted ? 'line-through' : 'none',
                      },
                    ]}
                  >
                    {isTamil && todo.title === 'Read Bible Today'
                      ? 'இன்றைய வேதாகம வாசிப்பு'
                      : isTamil && todo.title === 'Prayer Today'
                        ? 'இன்றைய ஜெபம்'
                        : todo.title}
                  </Text>
                  <Text style={[styles.rowSubtitle, { color: theme.textMuted }]}>
                    {isTamil && todo.category === 'Spiritual' ? 'ஆவிக்குரியவை' : todo.category}
                    {todo.priority ? `, ${todo.priority}` : ''}
                  </Text>
                </View>

                <View
                  style={[
                    styles.smallTickCircle,
                    {
                      borderColor: theme.primary,
                      backgroundColor: todo.isCompleted ? theme.primary : 'transparent',
                    },
                  ]}
                >
                  {todo.isCompleted && <Check size={12} strokeWidth={3} color="#090A0E" />}
                </View>
              </GlassCard>
            ))
          ) : (
            <GlassCard radius={15} contentStyle={{ paddingVertical: spacing.md, alignItems: 'center' }}>
              <Text style={{ fontSize: 12, color: theme.textMuted }}>
                {isTamil ? 'இன்றைய பணிகள் எதுவும் இல்லை' : 'No tasks scheduled for today.'}
              </Text>
            </GlassCard>
          )}
        </View>

        {/* HABITS QUICK CHECK-IN */}
        {publicHabits.length > 0 && (
          <>
            <View style={[styles.sectionHeaderRow, { marginTop: spacing.md + 4 }]}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                {isTamil ? 'பழக்கங்கள்' : 'Habits'}
              </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Habits')}>
                <Text style={[styles.seeAllText, { color: theme.textMuted }]}>
                  {habitStats.completedToday}/{publicHabits.length} ›
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.cardsStack}>
              {publicHabits.slice(0, 4).map((h) => {
                const isDone = h.completedDates?.includes(todayStr);
                return (
                  <GlassCard
                    key={h.id}
                    radius={15}
                    onPress={() => {
                      setSelectedHabitForHistory(h);
                      setShowHabitHistoryModal(true);
                    }}
                    contentStyle={styles.circleRowContent}
                  >
                    <View style={{ flex: 1, paddingRight: 10 }}>
                      <Text
                        style={[
                          styles.rowTitle,
                          {
                            color: isDone ? theme.textMuted : theme.text,
                            textDecorationLine: isDone ? 'line-through' : 'none',
                          },
                        ]}
                      >
                        {isTamil && h.titleTa ? h.titleTa : h.title}
                      </Text>
                      <Text style={[styles.rowSubtitle, { color: theme.textMuted }]}>
                        {h.category}, {h.currentStreak || 0} {isTamil ? 'நாள் தொடர்' : 'day streak'}
                      </Text>
                    </View>

                    <TouchableOpacity
                      onPress={() => toggleHabit(h.id)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      style={[
                        styles.smallTickCircle,
                        {
                          borderColor: theme.primary,
                          backgroundColor: isDone ? theme.primary : 'transparent',
                        },
                      ]}
                    >
                      {isDone && <Check size={12} strokeWidth={3} color="#090A0E" />}
                    </TouchableOpacity>
                  </GlassCard>
                );
              })}
            </View>
          </>
        )}

        {/* QUICK LOG PILLS */}
        <View style={[styles.sectionHeaderRow, { marginTop: spacing.md + 4 }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            {isTamil ? 'கணக்கு பதிவு' : 'Quick Log'}
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Finance')}>
            <Text style={[styles.seeAllText, { color: theme.textMuted }]}>
              {currencySym}
              {financialSummary.netBalance.toLocaleString()} ›
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.quickPillsRow}>
          {(
            [
              { key: 'income', en: 'Income', ta: 'வரவு' },
              { key: 'expense', en: 'Expense', ta: 'செலவு' },
              { key: 'tithe', en: 'Tithe', ta: 'தசமபாகம்' },
              { key: 'savings', en: 'Savings', ta: 'சேமிப்பு' },
            ] as const
          ).map((item) => (
            <TouchableOpacity
              key={item.key}
              style={[
                styles.quickPill,
                { backgroundColor: theme.glassSurface, borderColor: theme.glassBorder },
              ]}
              onPress={() => openFinanceModal(item.key)}
              activeOpacity={0.8}
            >
              <Text style={[styles.quickPillText, { color: theme.text }]}>
                {isTamil ? item.ta : item.en}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <PreviousVersesModal
        visible={showPreviousVersesModal}
        onClose={() => setShowPreviousVersesModal(false)}
        onSelectVerse={(idx) => setDailyVerseIndex(idx)}
      />
      <AddTransactionModal
        visible={showTransactionModal}
        onClose={() => setShowTransactionModal(false)}
        defaultType={transactionModalType}
      />
      <AddPrayerModal visible={showPrayerModal} onClose={() => setShowPrayerModal(false)} />
      <AddTodoModal visible={showTodoModal} onClose={() => setShowTodoModal(false)} />
      <PrayerTimerModal visible={showPrayerTimerModal} onClose={() => setShowPrayerTimerModal(false)} />
      <HabitHistoryModal
        visible={showHabitHistoryModal}
        habit={selectedHabitForHistory}
        onClose={() => setShowHabitHistoryModal(false)}
      />
    </GlassBackdrop>
  );
});

const styles = StyleSheet.create({
  scrollBody: {
    paddingHorizontal: spacing.lg,
    paddingTop: 4,
    paddingBottom: 28,
  },
  topDateText: {
    fontSize: 12,
    fontWeight: '600',
  },
  bannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 11,
  },
  bannerTitle: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  bannerSub: {
    fontSize: 11,
    marginTop: 1,
  },
  vodHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  shareIconBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroVerseText: {
    fontSize: 16.5,
    fontWeight: '500',
    lineHeight: 23,
    letterSpacing: -0.2,
  },
  parallelVerseText: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 8,
  },
  vodFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  referenceText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  archiveHint: {
    fontSize: 11,
    fontWeight: '600',
  },
  trackerGrid: {
    gap: 8,
    marginBottom: spacing.md + 2,
  },
  trackerRow: {
    flexDirection: 'row',
    gap: 8,
  },
  trackerTile: {
    padding: 11,
  },
  trackerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  trackerIconBox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trackerMetric: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  trackerLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 6,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: '600',
  },
  miniAddPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
  },
  miniAddText: {
    fontSize: 11,
    fontWeight: '600',
  },
  cardsStack: {
    gap: 8,
  },
  circleRowContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  rowTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    letterSpacing: -0.1,
  },
  rowSubtitle: {
    fontSize: 11,
    marginTop: 2,
  },
  smallTickCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickPillsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  quickPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
  },
  quickPillText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
});
