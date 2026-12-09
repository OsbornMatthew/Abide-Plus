import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  ScrollView,
  Platform,
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { GlassCard } from '../common/GlassCard';
import { Habit, HabitCategory } from '../../types/habit';
import { HabitHistoryModal } from '../modals/HabitHistoryModal';
import {
  Check,
  Trash2,
  Edit2,
  X,
  Zap,
  Lock,
  Eye,
} from 'lucide-react-native';
import { spacing, borderRadius } from '../../theme/spacing';
import { getLocalDateString, getPastNDays } from '../../utils/dateUtils';

const CATEGORIES: { label: string; labelTa: string; key: HabitCategory | 'All' }[] = [
  { label: 'All', labelTa: 'அனைத்தும்', key: 'All' },
  { label: 'Spiritual', labelTa: 'ஆவிக்குரியவை', key: 'Spiritual' },
  { label: 'Health', labelTa: 'உடல்நலம்', key: 'Health' },
  { label: 'Stewardship', labelTa: 'காரியஸ்தம்', key: 'Stewardship' },
  { label: 'Mindset', labelTa: 'மனப்பக்குவம்', key: 'Mindset' },
  { label: 'Relationships', labelTa: 'உறவுகள்', key: 'Relationships' },
];

const PRESET_COLORS = ['#F5A623', '#10B981', '#38BDF8', '#A78BFA', '#FB7185', '#06B6D4', '#EAB308'];

export const HabitTrackerSection: React.FC = () => {
  const { theme, settings, habits, toggleHabit, addHabit, updateHabit, deleteHabit } = useApp();
  const isTamil = settings.displayLanguage === 'ta';

  const [selectedCategory, setSelectedCategory] = useState<HabitCategory | 'All'>('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  const [selectedHistoryHabit, setSelectedHistoryHabit] = useState<Habit | null>(null);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  const [habitTitle, setHabitTitle] = useState('');
  const [habitTitleTa, setHabitTitleTa] = useState('');
  const [habitCategory, setHabitCategory] = useState<HabitCategory>('Spiritual');
  const [habitColor, setHabitColor] = useState('#F5A623');
  const [habitIsPrivate, setHabitIsPrivate] = useState(false);

  const todayStr = getLocalDateString();
  const past7Days = getPastNDays(7, isTamil ? 'ta-IN' : 'en-US');

  const filteredHabits = habits.filter((h) => {
    if (selectedCategory === 'All') return true;
    return h.category === selectedCategory;
  });

  const handleOpenAdd = () => {
    setEditingHabit(null);
    setHabitTitle('');
    setHabitTitleTa('');
    setHabitCategory('Spiritual');
    setHabitColor('#F5A623');
    setHabitIsPrivate(false);
    setShowAddModal(true);
  };

  const handleOpenEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setHabitTitle(habit.title);
    setHabitTitleTa(habit.titleTa || '');
    setHabitCategory(habit.category);
    setHabitColor(habit.color || '#F5A623');
    setHabitIsPrivate(habit.isPrivate || false);
    setShowAddModal(true);
  };

  const handleOpenHistory = (habit: Habit) => {
    setSelectedHistoryHabit(habit);
    setShowHistoryModal(true);
  };

  const handleSaveHabit = async () => {
    if (!habitTitle.trim()) return;
    if (editingHabit) {
      await updateHabit(editingHabit.id, {
        title: habitTitle.trim(),
        titleTa: habitTitleTa.trim() || habitTitle.trim(),
        category: habitCategory,
        color: habitColor,
        isPrivate: habitIsPrivate,
      });
    } else {
      await addHabit({
        title: habitTitle.trim(),
        titleTa: habitTitleTa.trim() || habitTitle.trim(),
        category: habitCategory,
        frequency: 'daily',
        targetDaysPerWeek: 7,
        icon: 'Flame',
        color: habitColor,
        isPrivate: habitIsPrivate,
      });
    }
    setShowAddModal(false);
  };

  const handleDeleteHabitPrompt = async (id: string, title: string) => {
    const msg = isTamil ? `"${title}" பழக்கத்தை நீக்கவா?` : `Delete habit "${title}"?`;
    if (Platform.OS === 'web') {
      if (window.confirm(msg)) {
        await deleteHabit(id);
      }
      return;
    }
    await deleteHabit(id);
  };

  return (
    <View style={styles.container}>
      {/* Clean 7-Day Strip with White Pill Today (Screenshot 3) */}
      <View style={styles.daysRow}>
        {past7Days.map((d) => (
          <View
            key={d.dateStr}
            style={[
              styles.dayPill,
              d.isToday && { backgroundColor: theme.pillActiveBg },
            ]}
          >
            <Text
              style={[
                styles.dayPillName,
                { color: d.isToday ? theme.pillActiveText : theme.textMuted },
              ]}
            >
              {d.dayName}
            </Text>
            <Text
              style={[
                styles.dayPillNum,
                { color: d.isToday ? theme.pillActiveText : theme.text },
              ]}
            >
              {d.dayNum}
            </Text>
          </View>
        ))}
      </View>

      {/* Subtle Category Pills */}
      {habits.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.key;
            return (
              <TouchableOpacity
                key={cat.key}
                style={[
                  styles.categoryChip,
                  {
                    backgroundColor: isSelected ? theme.pillActiveBg : theme.glassSurface,
                    borderColor: isSelected ? theme.pillActiveBg : theme.glassBorder,
                  },
                ]}
                onPress={() => setSelectedCategory(cat.key)}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    { color: isSelected ? theme.pillActiveText : theme.textLight },
                  ]}
                >
                  {isTamil ? cat.labelTa : cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      {/* Clean Smoked Glass Habit Rows (Screenshot 3) */}
      <View style={styles.habitsList}>
        {filteredHabits.map((habit) => {
          const isDoneToday = habit.completedDates?.includes(todayStr);
          return (
            <GlassCard
              key={habit.id}
              radius={20}
              onPress={() => handleOpenHistory(habit)}
              activeOpacity={0.82}
              contentStyle={styles.habitRowContent}
            >
              <View style={{ flex: 1, paddingRight: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text
                    style={[
                      styles.habitTitle,
                      {
                        color: isDoneToday ? theme.textMuted : theme.text,
                        textDecorationLine: isDoneToday ? 'line-through' : 'none',
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {isTamil && habit.titleTa ? habit.titleTa : habit.title}
                  </Text>
                  {habit.isPrivate && <Lock size={11} color={theme.primary} />}
                </View>

                <Text style={[styles.habitSubMeta, { color: theme.textMuted }]}>
                  {habit.category}, {habit.currentStreak || 0} {isTamil ? 'நாள் தொடர்' : 'day streak'}
                </Text>
              </View>

              <View style={styles.rightControls}>
                <TouchableOpacity
                  onPress={() => handleOpenEdit(habit)}
                  hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                  style={styles.subtleIconBtn}
                >
                  <Edit2 size={13} color={theme.textMuted} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleDeleteHabitPrompt(habit.id, habit.title)}
                  hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                  style={styles.subtleIconBtn}
                >
                  <Trash2 size={13} color={theme.textMuted} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.amberRingCircle,
                    {
                      borderColor: theme.primary,
                      backgroundColor: isDoneToday ? theme.primary : 'transparent',
                    },
                  ]}
                  onPress={() => toggleHabit(habit.id)}
                  activeOpacity={0.75}
                >
                  {isDoneToday && <Check size={16} strokeWidth={3} color="#090C12" />}
                </TouchableOpacity>
              </View>
            </GlassCard>
          );
        })}

        {filteredHabits.length === 0 && (
          <GlassCard radius={20} contentStyle={{ padding: spacing.xl, alignItems: 'center', gap: 8 }}>
            <Zap size={28} color={theme.primary} />
            <Text style={[styles.emptyHabitsTitle, { color: theme.text }]}>
              {isTamil ? 'பழக்கங்கள் எதுவும் இல்லை' : 'No habits added yet'}
            </Text>
            <Text style={[styles.emptyHabitsDesc, { color: theme.textMuted }]}>
              {isTamil
                ? 'ஜெபம், வேத வாசிப்பு மற்றும் அன்றாட ஒழுக்கங்களைத் தொடங்குங்கள்.'
                : 'Start tracking your daily spiritual disciplines and consistency.'}
            </Text>
          </GlassCard>
        )}
      </View>

      {/* Big Full-Width Solid Amber Pill CTA (Screenshot 3) */}
      <TouchableOpacity
        style={[styles.addHabitPillBtn, { backgroundColor: theme.primary }]}
        onPress={handleOpenAdd}
        activeOpacity={0.85}
      >
        <Text style={styles.addHabitPillText}>
          {isTamil ? 'புதிய பழக்கம் சேர்க்க' : 'Add habit'}
        </Text>
      </TouchableOpacity>

      {/* Add / Edit Habit Modal */}
      <Modal visible={showAddModal} animationType="slide" transparent onRequestClose={() => setShowAddModal(false)}>
        <View style={[styles.modalBackdrop, { backgroundColor: theme.modalBackdrop }]}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: theme.glassSurfaceStrong, borderColor: theme.glassBorder },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                {editingHabit
                  ? isTamil
                    ? 'பழக்கத்தைத் திருத்த'
                    : 'Edit Habit'
                  : isTamil
                  ? 'புதிய பழக்கம்'
                  : 'New Habit'}
              </Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <X size={18} color={theme.textMuted} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={[
                styles.modalInput,
                { backgroundColor: theme.glassInner, borderColor: theme.glassBorder, color: theme.text },
              ]}
              placeholder="Habit Title (e.g. Morning prayer)"
              placeholderTextColor={theme.textMuted}
              value={habitTitle}
              onChangeText={setHabitTitle}
            />

            <TextInput
              style={[
                styles.modalInput,
                { backgroundColor: theme.glassInner, borderColor: theme.glassBorder, color: theme.text },
              ]}
              placeholder="தமிழ் தலைப்பு (விருப்பமானது)"
              placeholderTextColor={theme.textMuted}
              value={habitTitleTa}
              onChangeText={setHabitTitleTa}
            />

            <Text style={[styles.inputGroupLabel, { color: theme.textMuted }]}>
              {isTamil ? 'பிரிவு' : 'Category'}
            </Text>
            <View style={styles.catPickerRow}>
              {(['Spiritual', 'Health', 'Stewardship', 'Mindset', 'Relationships'] as HabitCategory[]).map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.catPickerChip,
                    {
                      backgroundColor: habitCategory === cat ? theme.pillActiveBg : theme.glassInner,
                      borderColor: habitCategory === cat ? theme.pillActiveBg : theme.glassBorder,
                    },
                  ]}
                  onPress={() => setHabitCategory(cat)}
                >
                  <Text
                    style={[
                      styles.catPickerChipText,
                      { color: habitCategory === cat ? theme.pillActiveText : theme.text },
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.inputGroupLabel, { color: theme.textMuted }]}>
              {isTamil ? 'வண்ணம்' : 'Accent'}
            </Text>
            <View style={styles.colorPaletteRow}>
              {PRESET_COLORS.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[
                    styles.colorCircle,
                    { backgroundColor: c },
                    habitColor === c && { borderWidth: 3, borderColor: '#FFF' },
                  ]}
                  onPress={() => setHabitColor(c)}
                />
              ))}
            </View>

            <TouchableOpacity
              style={[
                styles.privacyToggleBtn,
                {
                  backgroundColor: habitIsPrivate ? theme.primary + '18' : theme.glassInner,
                  borderColor: habitIsPrivate ? theme.primary : theme.glassBorder,
                },
              ]}
              onPress={() => setHabitIsPrivate(!habitIsPrivate)}
              activeOpacity={0.8}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                {habitIsPrivate ? <Lock size={15} color={theme.primary} /> : <Eye size={15} color={theme.textMuted} />}
                <View>
                  <Text style={[styles.privacyToggleTitle, { color: habitIsPrivate ? theme.primary : theme.text }]}>
                    {habitIsPrivate
                      ? isTamil
                        ? 'தனிப்பட்ட பழக்கம் (முகப்பில் மறைக்கப்படும்)'
                        : 'Private Habit (Hidden from Home)'
                      : isTamil
                      ? 'பொது பழக்கம் (முகப்பில் காண்பிக்கப்படும்)'
                      : 'Public Habit (Shown on Home)'}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.saveModalBtn, { backgroundColor: theme.primary }]}
              onPress={handleSaveHabit}
            >
              <Text style={styles.saveModalBtnText}>
                {editingHabit ? (isTamil ? 'புதுப்பிக்க' : 'Update Habit') : isTamil ? 'சேர்க்க' : 'Save Habit'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <HabitHistoryModal
        visible={showHistoryModal}
        habit={selectedHistoryHabit}
        onClose={() => setShowHistoryModal(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: spacing.lg,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
    paddingHorizontal: 2,
  },
  dayPill: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 18,
    minWidth: 44,
  },
  dayPillName: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  dayPillNum: {
    fontSize: 14,
    fontWeight: '800',
    marginTop: 2,
  },
  categoryScroll: {
    gap: 8,
    marginBottom: spacing.md,
  },
  categoryChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  habitsList: {
    gap: 10,
  },
  habitRowContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: 15,
  },
  habitTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  habitSubMeta: {
    fontSize: 12.5,
    marginTop: 3,
  },
  rightControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  subtleIconBtn: {
    padding: 4,
    opacity: 0.75,
  },
  amberRingCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addHabitPillBtn: {
    marginTop: spacing.lg,
    height: 54,
    borderRadius: borderRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addHabitPillText: {
    color: '#090C12',
    fontSize: 15.5,
    fontWeight: '700',
  },
  emptyHabitsTitle: {
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
  },
  emptyHabitsDesc: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalCard: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    padding: spacing.lg + 2,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  modalInput: {
    borderWidth: 1,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    fontSize: 13.5,
    marginBottom: spacing.sm,
  },
  inputGroupLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    marginBottom: 6,
    marginTop: 4,
  },
  catPickerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: spacing.sm,
  },
  catPickerChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
  },
  catPickerChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  colorPaletteRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: spacing.md,
    marginTop: 4,
  },
  colorCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  privacyToggleBtn: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    marginBottom: spacing.md,
  },
  privacyToggleTitle: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  saveModalBtn: {
    height: 50,
    borderRadius: borderRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  saveModalBtnText: {
    color: '#090C12',
    fontSize: 14.5,
    fontWeight: '800',
  },
});
