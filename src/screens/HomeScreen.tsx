import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  Platform,
} from 'react-native';
import { useApp } from '../context/AppContext';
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
} from 'lucide-react-native';
import { spacing, borderRadius } from '../theme/spacing';
import { typography } from '../theme/typography';
import { getLocalDateString } from '../utils/dateUtils';

export const HomeScreen: React.FC<{ navigation: any }> = React.memo(({ navigation }) => {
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
    prayerTimer,
    showPrayerTimerModal,
    setShowPrayerTimerModal,
  } = useApp();

  const isTamil = settings.displayLanguage === 'ta';
  const currencySym = settings.currency.symbol;

  const [showPreviousVersesModal, setShowPreviousVersesModal] = useState(false);
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [transactionModalType, setTransactionModalType] = useState<TransactionType>('expense');
  const [showPrayerModal, setShowPrayerModal] = useState(false);
  const [showTodoModal, setShowTodoModal] = useState(false);

  const [selectedHabitForHistory, setSelectedHabitForHistory] = useState<Habit | null>(null);
  const [showHabitHistoryModal, setShowHabitHistoryModal] = useState(false);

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

  return (
    <GlassBackdrop>
      <Header
        compactUtilityOnly
        leftSlot={
          <Text style={[styles.topDateText, { color: theme.textMuted }]} numberOfLines={1}>
            {todayFormatted}
          </Text>
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollBody}
        removeClippedSubviews={Platform.OS === 'android'}
      >
        {/* ACTIVE LIVE PRAYER TIMER BANNER */}
        {(prayerTimer.isRunning ||
          (prayerTimer.secondsLeft < prayerTimer.totalSeconds && prayerTimer.secondsLeft > 0)) && (
          <GlassCard
            onPress={() => setShowPrayerTimerModal(true)}
            accentColor={theme.primary}
            radius={20}
            style={{ marginBottom: spacing.md }}
            contentStyle={styles.bannerContent}
          >
            <Clock size={16} color={theme.primary} />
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
            <ChevronRight size={16} color={theme.textMuted} />
          </GlassCard>
        )}

        {/* ACTIVE FASTING BANNER */}
        {activeFast && (
          <GlassCard
            onPress={() => navigation.navigate('More')}
            accentColor={theme.primary}
            radius={20}
            style={{ marginBottom: spacing.md }}
            contentStyle={styles.bannerContent}
          >
            <Clock size={16} color={theme.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.bannerTitle, { color: theme.primary }]}>
                {isTamil ? 'செயலில் உள்ள உபவாசம்' : 'Active Fasting Session'}
              </Text>
              <Text style={[styles.bannerSub, { color: theme.textMuted }]}>
                {fastStartDate} • {activeFast.targetHours}h
              </Text>
            </View>
            <ChevronRight size={16} color={theme.primary} />
          </GlassCard>
        )}

        {/* HERO GLASS VERSE OF THE DAY CARD (Screenshot 2) */}
        <GlassCard
          elevated
          accentColor={theme.primary}
          radius={26}
          onPress={() => setShowPreviousVersesModal(true)}
          activeOpacity={0.88}
          style={{ marginBottom: spacing.xl }}
          contentStyle={{ padding: spacing.xl }}
        >
          <View style={styles.vodHeaderRow}>
            <AbideLogo fontSize={23} />
            <TouchableOpacity
              onPress={handleShareVerse}
              style={[styles.shareIconBtn, { backgroundColor: theme.glassInner }]}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Share2 size={14} color={theme.textMuted} />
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

        {/* 4 CLEAN BARE KPI METRICS (Screenshot 2) */}
        <View style={styles.kpiRow}>
          <TouchableOpacity style={styles.kpiCol} onPress={() => navigation.navigate('Bible')} activeOpacity={0.7}>
            <Text style={[styles.kpiValue, { color: theme.text }]}>{bibleProgress.totalPercentage}%</Text>
            <Text style={[styles.kpiLabel, { color: theme.textMuted }]}>{isTamil ? 'வேதம்' : 'Bible'}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.kpiCol} onPress={() => navigation.navigate('Habits')} activeOpacity={0.7}>
            <Text style={[styles.kpiValue, { color: theme.text }]}>
              {habitStats.completedToday}/{habitStats.totalHabits}
            </Text>
            <Text style={[styles.kpiLabel, { color: theme.textMuted }]}>{isTamil ? 'பழக்கம்' : 'Habits'}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.kpiCol} onPress={() => navigation.navigate('More')} activeOpacity={0.7}>
            <Text style={[styles.kpiValue, { color: theme.text }]}>
              {dailyTaskStats.completedToday}/{dailyTaskStats.totalToday}
            </Text>
            <Text style={[styles.kpiLabel, { color: theme.textMuted }]}>{isTamil ? 'பணிகள்' : 'Tasks'}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.kpiCol} onPress={() => navigation.navigate('Finance')} activeOpacity={0.7}>
            <Text style={[styles.kpiValue, { color: theme.text }]} numberOfLines={1}>
              {currencySym}
              {financialSummary.monthlyTithes.toLocaleString()}
            </Text>
            <Text style={[styles.kpiLabel, { color: theme.textMuted }]}>{isTamil ? 'தசமபாகம்' : 'Tithe'}</Text>
          </TouchableOpacity>
        </View>

        {/* TODAY SECTION (Screenshot 2) */}
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            {isTamil ? 'இன்று' : 'Today'}
          </Text>
          <TouchableOpacity
            onPress={() => setShowTodoModal(true)}
            style={[styles.miniAddPill, { backgroundColor: theme.glassSurface, borderColor: theme.glassBorder }]}
          >
            <Plus size={13} color={theme.primary} />
            <Text style={[styles.miniAddText, { color: theme.textLight }]}>{isTamil ? 'சேர்' : 'Add'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.cardsStack}>
          {todayTodos.length > 0 ? (
            todayTodos.map((todo) => (
              <GlassCard
                key={todo.id}
                radius={20}
                onPress={() => toggleTodo(todo.id)}
                activeOpacity={0.8}
                contentStyle={styles.circleRowContent}
              >
                <View style={{ flex: 1, paddingRight: 12 }}>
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
                    styles.amberRingCircle,
                    {
                      borderColor: todo.isCompleted ? theme.primary : theme.primary,
                      backgroundColor: todo.isCompleted ? theme.primary : 'transparent',
                    },
                  ]}
                >
                  {todo.isCompleted && <Check size={16} strokeWidth={3} color="#090C12" />}
                </View>
              </GlassCard>
            ))
          ) : (
            <GlassCard radius={20} contentStyle={{ paddingVertical: spacing.lg, alignItems: 'center' }}>
              <Text style={{ fontSize: 13, color: theme.textMuted }}>
                {isTamil ? 'இன்றைய பணிகள் எதுவும் இல்லை' : 'No tasks scheduled for today.'}
              </Text>
            </GlassCard>
          )}
        </View>

        {/* HABITS QUICK CHECK-IN */}
        {publicHabits.length > 0 && (
          <>
            <View style={[styles.sectionHeaderRow, { marginTop: spacing.xl }]}>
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
                    radius={20}
                    onPress={() => {
                      setSelectedHabitForHistory(h);
                      setShowHabitHistoryModal(true);
                    }}
                    contentStyle={styles.circleRowContent}
                  >
                    <View style={{ flex: 1, paddingRight: 12 }}>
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
                        styles.amberRingCircle,
                        {
                          borderColor: theme.primary,
                          backgroundColor: isDone ? theme.primary : 'transparent',
                        },
                      ]}
                    >
                      {isDone && <Check size={16} strokeWidth={3} color="#090C12" />}
                    </TouchableOpacity>
                  </GlassCard>
                );
              })}
            </View>
          </>
        )}

        {/* QUICK EXPENSE / STEWARDSHIP PILLS */}
        <View style={[styles.sectionHeaderRow, { marginTop: spacing.xl }]}>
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
    paddingHorizontal: spacing.lg + 2,
    paddingTop: spacing.xs,
    paddingBottom: 112,
  },
  topDateText: {
    fontSize: 13,
    fontWeight: '500',
  },
  bannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: spacing.md,
  },
  bannerTitle: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  bannerSub: {
    fontSize: 11.5,
    marginTop: 1,
  },
  vodHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md + 2,
  },
  shareIconBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroVerseText: {
    fontSize: 21,
    fontWeight: '500',
    lineHeight: 30,
    letterSpacing: -0.3,
  },
  parallelVerseText: {
    fontSize: 13.5,
    lineHeight: 19,
    marginTop: 14,
  },
  vodFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  referenceText: {
    fontSize: 13,
    fontWeight: '700',
  },
  archiveHint: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  kpiRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginBottom: spacing.xl + 2,
  },
  kpiCol: {
    alignItems: 'flex-start',
  },
  kpiValue: {
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  kpiLabel: {
    fontSize: 12.5,
    fontWeight: '500',
    marginTop: 2,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm + 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '600',
  },
  miniAddPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
  },
  miniAddText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  cardsStack: {
    gap: 10,
  },
  circleRowContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: 15,
  },
  rowTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  rowSubtitle: {
    fontSize: 12.5,
    marginTop: 3,
  },
  amberRingCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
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
    paddingVertical: 11,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
  },
  quickPillText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
});
