import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  FlatList,
  TextInput,
  SafeAreaView,
  Platform,
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { ReadingPlan } from '../../types/spiritual';
import { GlassBackdrop } from '../common/GlassBackdrop';
import { SwipeBackView } from '../common/SwipeBackView';
import { X, Check, Search, BookOpen, Calendar } from 'lucide-react-native';
import { spacing, borderRadius } from '../../theme/spacing';

interface PlanDetailsModalProps {
  visible: boolean;
  planId: string | null;
  onClose: () => void;
}

const PlanDayRow = React.memo<{
  day: number;
  passage: string;
  isDone: boolean;
  isNextUnread: boolean;
  theme: any;
  isTamil: boolean;
  onToggle: (day: number) => void;
}>(({ day, passage, isDone, isNextUnread, theme, isTamil, onToggle }) => (
  <TouchableOpacity
    style={[
      styles.dayRow,
      {
        backgroundColor: theme.glassSurface,
        borderColor: isNextUnread ? theme.primary : isDone ? theme.primary + '45' : theme.glassBorder,
      },
    ]}
    onPress={() => onToggle(day)}
    activeOpacity={0.8}
  >
    <View
      style={[
        styles.dayBadge,
        {
          backgroundColor: isDone ? theme.primary : theme.glassInner,
          borderColor: isDone || isNextUnread ? theme.primary : theme.glassBorder,
        },
      ]}
    >
      <Text style={[styles.dayBadgeNum, { color: isDone ? '#090A0E' : theme.text }]}>
        {day}
      </Text>
    </View>

    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Text style={[styles.dayTag, { color: theme.textMuted }]}>
          {isTamil ? `நாள் ${day}` : `Day ${day}`}
        </Text>
        {isNextUnread && (
          <View style={[styles.nextPill, { backgroundColor: theme.primary + '25' }]}>
            <Text style={[styles.nextPillText, { color: theme.primary }]}>
              {isTamil ? 'அடுத்தது' : 'Up Next'}
            </Text>
          </View>
        )}
      </View>
      <Text
        style={[
          styles.passageText,
          {
            color: isDone ? theme.textMuted : theme.text,
            textDecorationLine: isDone ? 'line-through' : 'none',
          },
        ]}
      >
        {passage}
      </Text>
    </View>

    <View
      style={[
        styles.tickCircle,
        {
          borderColor: theme.primary,
          backgroundColor: isDone ? theme.primary : 'transparent',
        },
      ]}
    >
      {isDone && <Check size={12} strokeWidth={3} color="#090A0E" />}
    </View>
  </TouchableOpacity>
));

export const PlanDetailsModal: React.FC<PlanDetailsModalProps> = ({ visible, planId, onClose }) => {
  if (!visible || !planId) return null;
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SwipeBackView onSwipeBack={onClose}>
        <PlanDetailsContent planId={planId} onClose={onClose} />
      </SwipeBackView>
    </Modal>
  );
};

const PlanDetailsContent: React.FC<{ planId: string; onClose: () => void }> = ({ planId, onClose }) => {
  const { theme, settings, readingPlans, togglePlanDay } = useApp();
  const isTamil = settings.displayLanguage === 'ta';
  const [filter, setFilter] = useState<'all' | 'pending' | 'done'>('all');
  const [query, setQuery] = useState('');

  const plan: ReadingPlan | undefined = useMemo(
    () => readingPlans.find((p) => p.id === planId),
    [readingPlans, planId]
  );

  const completedSet = useMemo(() => new Set(plan?.completedDays || []), [plan?.completedDays]);

  const nextUnreadDay = useMemo(() => {
    if (!plan) return 1;
    const found = plan.dailyReadings.find((r) => !completedSet.has(r.day));
    return found ? found.day : plan.daysTotal;
  }, [plan, completedSet]);

  const filteredReadings = useMemo(() => {
    if (!plan) return [];
    const q = query.trim().toLowerCase();
    return plan.dailyReadings.filter((r) => {
      const done = completedSet.has(r.day);
      if (filter === 'pending' && done) return false;
      if (filter === 'done' && !done) return false;
      if (!q) return true;
      return (
        `day ${r.day}`.includes(q) ||
        String(r.day) === q ||
        r.passageEn.toLowerCase().includes(q) ||
        r.passageTa.toLowerCase().includes(q)
      );
    });
  }, [plan, completedSet, filter, query]);

  const handleToggleDay = useCallback(
    (day: number) => {
      if (plan) togglePlanDay(plan.id, day);
    },
    [plan, togglePlanDay]
  );

  if (!plan) return null;

  const doneCount = plan.completedDays?.length || 0;
  const pct = plan.daysTotal > 0 ? Math.round((doneCount / plan.daysTotal) * 100) : 0;

  return (
    <GlassBackdrop>
      <SafeAreaView style={styles.safeArea}>
        {/* Top Bar */}
        <View style={[styles.topBar, { borderBottomColor: theme.glassBorder }]}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
              {isTamil ? plan.titleTa : plan.titleEn}
            </Text>
            <Text style={[styles.sub, { color: theme.primary }]}>
              {doneCount} / {plan.daysTotal} {isTamil ? 'நாட்கள் முடிந்தது' : 'days completed'} ({pct}%)
            </Text>
          </View>
          <TouchableOpacity
            onPress={onClose}
            style={[styles.closeBtn, { backgroundColor: theme.glassSurface, borderColor: theme.glassBorder }]}
          >
            <X size={17} color={theme.text} />
          </TouchableOpacity>
        </View>

        {/* Progress Track + Filter Controls */}
        <View style={styles.controlsWrap}>
          <View style={[styles.progressTrack, { backgroundColor: theme.glassInner }]}>
            <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: theme.primary }]} />
          </View>

          <View style={styles.filterRow}>
            {(
              [
                { key: 'all', en: `All (${plan.daysTotal})`, ta: `அனைத்தும் (${plan.daysTotal})` },
                { key: 'pending', en: `Pending (${plan.daysTotal - doneCount})`, ta: `மீதி (${plan.daysTotal - doneCount})` },
                { key: 'done', en: `Done (${doneCount})`, ta: `முடிந்தது (${doneCount})` },
              ] as const
            ).map((f) => {
              const sel = filter === f.key;
              return (
                <TouchableOpacity
                  key={f.key}
                  style={[
                    styles.filterPill,
                    {
                      backgroundColor: sel ? theme.pillActiveBg : theme.glassSurface,
                      borderColor: sel ? theme.pillActiveBg : theme.glassBorder,
                    },
                  ]}
                  onPress={() => setFilter(f.key)}
                >
                  <Text style={[styles.filterText, { color: sel ? theme.pillActiveText : theme.textLight }]}>
                    {isTamil ? f.ta : f.en}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={[styles.searchBox, { backgroundColor: theme.glassSurface, borderColor: theme.glassBorder }]}>
            <Search size={14} color={theme.textMuted} />
            <TextInput
              style={[styles.searchInput, { color: theme.text }]}
              placeholder={isTamil ? 'நாள் அல்லது புத்தகம் தேடுக (எ.கா. 15, சங்கீதம்)...' : 'Search day or book (e.g. 120, Psalms)...'}
              placeholderTextColor={theme.textMuted}
              value={query}
              onChangeText={setQuery}
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery('')}>
                <X size={13} color={theme.textMuted} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Virtualized Schedule */}
        <FlatList
          data={filteredReadings}
          keyExtractor={(item) => String(item.day)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          initialNumToRender={14}
          maxToRenderPerBatch={14}
          windowSize={6}
          removeClippedSubviews={Platform.OS === 'android'}
          renderItem={({ item }) => (
            <PlanDayRow
              day={item.day}
              passage={isTamil ? item.passageTa : item.passageEn}
              isDone={completedSet.has(item.day)}
              isNextUnread={item.day === nextUnreadDay}
              theme={theme}
              isTamil={isTamil}
              onToggle={handleToggleDay}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <BookOpen size={24} color={theme.primary} />
              <Text style={{ color: theme.textMuted, fontSize: 13 }}>
                {isTamil ? 'திட்ட நாட்கள் இல்லை.' : 'No matching reading days.'}
              </Text>
            </View>
          }
        />
      </SafeAreaView>
    </GlassBackdrop>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: Platform.OS === 'android' ? 36 : spacing.md,
    paddingBottom: spacing.sm + 4,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
  },
  sub: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlsWrap: {
    paddingHorizontal: spacing.lg,
    paddingTop: 12,
    gap: 10,
  },
  progressTrack: {
    height: 5,
    borderRadius: 2.5,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2.5,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 6,
  },
  filterPill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 11,
    fontWeight: '700',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 4,
  },
  searchInput: {
    flex: 1,
    fontSize: 12.5,
    padding: 0,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: 8,
    paddingBottom: 28,
    gap: 8,
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 15,
    borderWidth: 1,
  },
  dayBadge: {
    minWidth: 36,
    height: 32,
    paddingHorizontal: 6,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayBadgeNum: {
    fontSize: 12,
    fontWeight: '800',
  },
  dayTag: {
    fontSize: 10,
    fontWeight: '600',
  },
  nextPill: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 5,
  },
  nextPillText: {
    fontSize: 9.5,
    fontWeight: '800',
  },
  passageText: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 1,
  },
  tickCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 8,
  },
});
