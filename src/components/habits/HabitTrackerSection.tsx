import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  ScrollView,
  Platform,
  Switch,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useApp } from '../../context/AppContext';
import { useBackNavigation } from '../../context/BackNavigationContext';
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
  Plus,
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

const PRESET_COLORS = ['#D4823A', '#B96620', '#2EA87E', '#5EB6D9', '#9F86E0', '#F06A7E'];

export const HabitTrackerSection: React.FC = React.memo(() => {
  const isFocused = useIsFocused();
  const { registerBackHandler } = useBackNavigation();
  const { theme, settings, habits, toggleHabit, addHabit, updateHabit, deleteHabit } = useApp();
  const isTamil = settings.displayLanguage === 'ta';

  const [selectedCategory, setSelectedCategory] = useState<HabitCategory | 'All'>('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  const [selectedHistoryHabit, setSelectedHistoryHabit] = useState<Habit | null>(null);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  useEffect(() => {
    if (!isFocused) return;
    return registerBackHandler(() => {
      if (showHistoryModal) {
        setShowHistoryModal(false);
        return true;
      }
      if (showAddModal) {
        setShowAddModal(false);
        setEditingHabit(null);
        return true;
      }
      if (selectedCategory !== 'All') {
        setSelectedCategory('All');
        return true;
      }
      return false;
    });
  }, [isFocused, registerBackHandler, showHistoryModal, showAddModal, selectedCategory]);

  const [habitTitle, setHabitTitle] = useState('');
  const [habitTitleTa, setHabitTitleTa] = useState('');
  const [habitCategory, setHabitCategory] = useState<HabitCategory>('Spiritual');
  const [habitColor, setHabitColor] = useState('#D4823A');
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
    setHabitColor('#D4823A');
    setHabitIsPrivate(false);
    setShowAddModal(true);
  };

  const handleOpenEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setHabitTitle(habit.title);
    setHabitTitleTa(habit.titleTa || '');
    setHabitCategory(habit.category);
    setHabitColor(habit.color || '#D4823A');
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
      {/* Compact 7-Day Strip with Pill Today */}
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

      {/* Compact Smoked Glass Habit Rows with Small Tick Circle */}
      <View style={styles.habitsList}>
        {filteredHabits.map((habit) => {
          const isDoneToday = habit.completedDates?.includes(todayStr);
          return (
            <GlassCard
              key={habit.id}
              radius={16}
              onPress={() => handleOpenHistory(habit)}
              activeOpacity={0.82}
              contentStyle={styles.habitRowContent}
            >
              <View style={{ flex: 1, paddingRight: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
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
                  {habit.isPrivate && <Lock size={10} color={theme.primary} />}
                </View>

                <Text style={[styles.habitSubMeta, { color: theme.textMuted }]}>
                  {habit.category} · {habit.currentStreak || 0}d {isTamil ? 'தொடர்' : 'streak'}
                </Text>
              </View>

              <View style={styles.rightControls}>
                <TouchableOpacity
                  onPress={() => handleOpenEdit(habit)}
                  hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                  style={styles.subtleIconBtn}
                >
                  <Edit2 size={12} color={theme.textMuted} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleDeleteHabitPrompt(habit.id, habit.title)}
                  hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                  style={styles.subtleIconBtn}
                >
                  <Trash2 size={12} color={theme.textMuted} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.smallTickCircle,
                    {
                      borderColor: theme.primary,
                      backgroundColor: isDoneToday ? theme.primary : 'transparent',
                    },
                  ]}
                  onPress={() => toggleHabit(habit.id)}
                  activeOpacity={0.75}
                >
                  {isDoneToday && <Check size={12} strokeWidth={3} color="#090A0E" />}
                </TouchableOpacity>
              </View>
            </GlassCard>
          );
        })}

        {filteredHabits.length === 0 && (
          <GlassCard radius={16} contentStyle={{ padding: spacing.lg, alignItems: 'center', gap: 6 }}>
            <Zap size={24} color={theme.primary} />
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

      {/* Compact Bronze Pill CTA */}
      <TouchableOpacity
        style={[styles.addHabitPillBtn, { backgroundColor: theme.primary }]}
        onPress={handleOpenAdd}
        activeOpacity={0.85}
      >
        <Plus size={15} color="#090A0E" />
        <Text style={styles.addHabitPillText}>
          {isTamil ? 'புதிய பழக்கம் சேர்க்க' : 'Add habit'}
        </Text>
      </TouchableOpacity>

      {/* Modern Add / Edit Habit Bottom Sheet */}
      <Modal visible={showAddModal} animationType="slide" transparent onRequestClose={() => setShowAddModal(false)}>
        <View style={[styles.modalBackdrop, { backgroundColor: theme.modalBackdrop }]}>
          <TouchableOpacity
            style={StyleSheet.absoluteFillObject}
            activeOpacity={1}
            onPress={() => setShowAddModal(false)}
          />
          <View
            style={[
              styles.modalCard,
              { backgroundColor: theme.glassSurfaceStrong, borderColor: theme.glassBorder },
            ]}
          >
            <View style={styles.sheetHandleBar}>
              <View style={[styles.sheetHandle, { backgroundColor: theme.textMuted + '40' }]} />
            </View>

            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={[styles.modalIconBadge, { backgroundColor: theme.primary + '24' }]}>
                  <Zap size={15} color={theme.primary} />
                </View>
                <Text style={[styles.modalTitle, { color: theme.text }]}>
                  {editingHabit
                    ? isTamil
                      ? 'பழக்கத்தைத் திருத்த'
                      : 'Edit Habit'
                    : isTamil
                    ? 'புதிய பழக்கம்'
                    : 'New Habit'}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowAddModal(false)}
                style={[styles.modalClosePill, { backgroundColor: theme.glassInner }]}
              >
                <X size={15} color={theme.textLight} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.inputGroupLabel, { color: theme.textMuted }]}>
              {isTamil ? 'பழக்கத்தின் பெயர்' : 'Habit Name'}
            </Text>
            <TextInput
              style={[
                styles.modalInput,
                { backgroundColor: theme.glassInner, borderColor: theme.glassBorder, color: theme.text },
              ]}
              placeholder="e.g. Morning prayer, Bible reading"
              placeholderTextColor={theme.textMuted}
              value={habitTitle}
              onChangeText={setHabitTitle}
              autoFocus
            />

            <Text style={[styles.inputGroupLabel, { color: theme.textMuted }]}>
              {isTamil ? 'தமிழ் பெயர் (விருப்பம்)' : 'Tamil Title (Optional)'}
            </Text>
            <TextInput
              style={[
                styles.modalInput,
                { backgroundColor: theme.glassInner, borderColor: theme.glassBorder, color: theme.text },
              ]}
              placeholder="எ.கா. காலை ஜெபம்"
              placeholderTextColor={theme.textMuted}
              value={habitTitleTa}
              onChangeText={setHabitTitleTa}
            />

            <Text style={[styles.inputGroupLabel, { color: theme.textMuted }]}>
              {isTamil ? 'பிரிவு' : 'Category'}
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catPickerRow}>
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
            </ScrollView>

            <Text style={[styles.inputGroupLabel, { color: theme.textMuted }]}>
              {isTamil ? 'நிறம்' : 'Accent Color'}
            </Text>
            <View style={styles.colorPaletteRow}>
              {PRESET_COLORS.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[
                    styles.colorCircle,
                    { backgroundColor: c },
                    habitColor === c && { borderWidth: 2.5, borderColor: '#FFF' },
                  ]}
                  onPress={() => setHabitColor(c)}
                />
              ))}
            </View>

            <View
              style={[
                styles.privacyRowCard,
                { backgroundColor: theme.glassInner, borderColor: theme.glassBorder },
              ]}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                <Lock size={14} color={habitIsPrivate ? theme.primary : theme.textMuted} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.privacyToggleTitle, { color: theme.text }]}>
                    {isTamil ? 'தனிப்பட்ட பழக்கம்' : 'Private Habit'}
                  </Text>
                  <Text style={{ fontSize: 10.5, color: theme.textMuted }}>
                    {isTamil ? 'முகப்புத் திரையில் மறைக்கப்படும்' : 'Hide from Home dashboard'}
                  </Text>
                </View>
              </View>
              <Switch
                value={habitIsPrivate}
                onValueChange={setHabitIsPrivate}
                trackColor={{ false: theme.glassSurface, true: theme.primary + '70' }}
                thumbColor={habitIsPrivate ? theme.primary : theme.textMuted}
              />
            </View>

            <TouchableOpacity
              style={[
                styles.saveModalBtn,
                { backgroundColor: theme.primary, opacity: habitTitle.trim() ? 1 : 0.45 },
              ]}
              disabled={!habitTitle.trim()}
              onPress={handleSaveHabit}
            >
              <Check size={15} color="#090A0E" />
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
});

const styles = StyleSheet.create({
  container: {
    paddingBottom: spacing.sm,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
    marginBottom: 12,
    paddingHorizontal: 2,
  },
  dayPill: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 14,
    minWidth: 38,
  },
  dayPillName: {
    fontSize: 10.5,
    fontWeight: '500',
  },
  dayPillNum: {
    fontSize: 12.5,
    fontWeight: '800',
    marginTop: 1,
  },
  categoryScroll: {
    gap: 6,
    marginBottom: 10,
  },
  categoryChip: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
  },
  categoryChipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  habitsList: {
    gap: 8,
  },
  habitRowContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  habitTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    letterSpacing: -0.1,
  },
  habitSubMeta: {
    fontSize: 11,
    marginTop: 2,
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
  smallTickCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addHabitPillBtn: {
    marginTop: 14,
    height: 46,
    borderRadius: borderRadius.pill,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addHabitPillText: {
    color: '#090A0E',
    fontSize: 13.5,
    fontWeight: '800',
  },
  emptyHabitsTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    textAlign: 'center',
  },
  emptyHabitsDesc: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 17,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalCard: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    paddingTop: 10,
  },
  sheetHandleBar: {
    alignItems: 'center',
    marginBottom: 8,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  modalIconBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  modalClosePill: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputGroupLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 5,
    marginTop: 4,
  },
  modalInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    marginBottom: 8,
  },
  catPickerRow: {
    gap: 6,
    marginBottom: 10,
  },
  catPickerChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
  },
  catPickerChipText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  colorPaletteRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
    marginTop: 2,
  },
  colorCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  privacyRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
  },
  privacyToggleTitle: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  saveModalBtn: {
    height: 46,
    borderRadius: borderRadius.pill,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveModalBtnText: {
    color: '#090A0E',
    fontSize: 14,
    fontWeight: '800',
  },
});

export default HabitTrackerSection;
