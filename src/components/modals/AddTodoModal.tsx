import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { TaskCategory, TaskPriority, SubTask, TodoTask } from '../../types/todo';
import { SwipeBackView } from '../common/SwipeBackView';
import { X, Check, Plus, Trash2, CheckSquare, Sparkles } from 'lucide-react-native';
import { spacing, borderRadius } from '../../theme/spacing';

interface AddTodoModalProps {
  visible: boolean;
  onClose: () => void;
  editingTodo?: TodoTask | null;
}

const TODO_CATEGORIES: { key: TaskCategory; labelEn: string; labelTa: string }[] = [
  { key: 'Spiritual', labelEn: 'Spiritual Life', labelTa: 'ஆவிக்குரிய வாழ்வு' },
  { key: 'Prayer Target', labelEn: 'Prayer Focus', labelTa: 'ஜெப இலக்கு' },
  { key: 'Bible Reading', labelEn: 'Bible Reading', labelTa: 'வேத வாசிப்பு' },
  { key: 'Ministry', labelEn: 'Ministry & Church', labelTa: 'ஊழியம் & சபை' },
  { key: 'Tithe & Giving', labelEn: 'Tithe & Stewardship', labelTa: 'தசமபாகம் & காரியஸ்தம்' },
  { key: 'Personal', labelEn: 'Personal & Life', labelTa: 'தனிப்பட்டவை' },
  { key: 'Work', labelEn: 'Work & Career', labelTa: 'வேலை & தொழில்' },
  { key: 'Family', labelEn: 'Family & Home', labelTa: 'குடும்பம் & இல்லம்' },
];

export const AddTodoModal: React.FC<AddTodoModalProps> = ({ visible, onClose, editingTodo }) => {
  if (!visible) return null;
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <SwipeBackView onSwipeBack={onClose}>
        <AddTodoModalContent onClose={onClose} editingTodo={editingTodo} />
      </SwipeBackView>
    </Modal>
  );
};

const AddTodoModalContent: React.FC<Omit<AddTodoModalProps, 'visible'>> = ({ onClose, editingTodo }) => {
  const { theme, settings, addTodo, updateTodo } = useApp();
  const isTamil = settings.displayLanguage === 'ta';

  const [title, setTitle] = useState(editingTodo?.title || '');
  const [description, setDescription] = useState(editingTodo?.description || '');
  const [category, setCategory] = useState<TaskCategory>(editingTodo?.category || 'Spiritual');
  const [priority, setPriority] = useState<TaskPriority>(editingTodo?.priority || 'medium');
  const [isDailyRoutine, setIsDailyRoutine] = useState(Boolean(editingTodo?.isDailyRoutine));
  const [subtasks, setSubtasks] = useState<SubTask[]>(editingTodo?.subTasks || []);
  const [currentSubtask, setCurrentSubtask] = useState('');

  useEffect(() => {
    setTitle(editingTodo?.title || '');
    setDescription(editingTodo?.description || '');
    setCategory(editingTodo?.category || 'Spiritual');
    setPriority(editingTodo?.priority || 'medium');
    setIsDailyRoutine(Boolean(editingTodo?.isDailyRoutine));
    setSubtasks(editingTodo?.subTasks || []);
    setCurrentSubtask('');
  }, [editingTodo]);

  const addSubtaskItem = () => {
    if (currentSubtask.trim()) {
      setSubtasks((prev) => [
        ...prev,
        { id: `sub-${Date.now()}-${prev.length}`, title: currentSubtask.trim(), isDone: false },
      ]);
      setCurrentSubtask('');
    }
  };

  const removeSubtaskItem = (index: number) => {
    setSubtasks((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!title.trim()) return;

    const pendingTyped = currentSubtask.trim();
    const finalSubtasks = pendingTyped
      ? [...subtasks, { id: `sub-${Date.now()}-${subtasks.length}`, title: pendingTyped, isDone: false }]
      : subtasks;

    if (editingTodo) {
      await updateTodo(editingTodo.id, {
        title: title.trim(),
        description: description.trim() || undefined,
        category,
        priority,
        isDailyRoutine,
        subTasks: finalSubtasks,
      });
    } else {
      await addTodo({
        title: title.trim(),
        description: description.trim() || undefined,
        category,
        priority,
        dueDate: new Date().toISOString().split('T')[0],
        isCompleted: false,
        isDailyRoutine,
        subTasks: finalSubtasks,
      });
    }

    onClose();
  };

  return (
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.backdrop, { backgroundColor: theme.modalBackdrop }]}
      >
        <TouchableOpacity style={styles.backdropDismiss} activeOpacity={1} onPress={onClose} />
        <View style={[styles.modalCard, { backgroundColor: theme.glassSurfaceStrong, borderColor: theme.glassBorder }, theme.cardShadow]}>
          {/* Sheet Handle */}
          <View style={styles.sheetHandleBar}>
            <View style={[styles.sheetHandle, { backgroundColor: theme.textMuted + '35' }]} />
          </View>

          {/* Header */}
          <View style={styles.modalHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <CheckSquare size={20} color={theme.primary} />
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                {editingTodo
                  ? isTamil ? 'பணியைத் திருத்துக' : 'Edit Task'
                  : isTamil ? 'புதிய பணி / காரியம் சேர்த்தல்' : 'New Task / Checklist'}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: theme.cardAlt }]}>
              <X size={18} color={theme.text} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            {/* Title */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.textMuted }]}>
                {isTamil ? 'பணியின் தலைப்பு' : 'Task Title'} *
              </Text>
              <TextInput
                style={[styles.textInput, { backgroundColor: theme.cardAlt, borderColor: theme.cardBorder, color: theme.text }]}
                placeholder={isTamil ? 'எ.கா. சங்கீதம் 23 வாசித்தல், தசமபாகம் செலுத்துதல்' : 'e.g., Read John 1, Send church tithe, Visit brother'}
                placeholderTextColor={theme.textMuted}
                value={title}
                onChangeText={setTitle}
                autoFocus
              />
            </View>

            {/* Category selection */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.textMuted }]}>
                {isTamil ? 'பிரிவு' : 'Category'}
              </Text>
              <View style={styles.categoryGrid}>
                {TODO_CATEGORIES.map((cat) => {
                  const isSelected = category === cat.key;
                  return (
                    <TouchableOpacity
                      key={cat.key}
                      style={[
                        styles.categoryChip,
                        {
                          borderRadius: borderRadius.pill,
                          backgroundColor: isSelected ? theme.pillActiveBg : theme.glassInner,
                          borderColor: isSelected ? theme.pillActiveBg : theme.glassBorder,
                        },
                      ]}
                      onPress={() => setCategory(cat.key)}
                    >
                      <Text
                        style={[
                          styles.categoryChipText,
                          { color: isSelected ? theme.pillActiveText : theme.textLight },
                        ]}
                      >
                        {isTamil ? cat.labelTa : cat.labelEn}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Priority selection */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.textMuted }]}>
                {isTamil ? 'முன்னுரிமை' : 'Priority'}
              </Text>
              <View style={styles.priorityRow}>
                {(['low', 'medium', 'high', 'urgent'] as TaskPriority[]).map((p) => {
                  const isSelected = priority === p;
                  return (
                    <TouchableOpacity
                      key={p}
                      style={[
                        styles.priorityChip,
                        {
                          borderRadius: borderRadius.pill,
                          backgroundColor: isSelected ? theme.primary : theme.glassInner,
                          borderColor: isSelected ? theme.primary : theme.glassBorder,
                        },
                      ]}
                      onPress={() => setPriority(p)}
                    >
                      <Text
                        style={[
                          styles.priorityChipText,
                          { color: isSelected ? '#090A0E' : theme.textLight },
                        ]}
                      >
                        {p.toUpperCase()}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Description */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.textMuted }]}>
                {isTamil ? 'விவரம் (விருப்பம்)' : 'Notes / Description'}
              </Text>
              <TextInput
                style={[styles.textInput, { backgroundColor: theme.cardAlt, borderColor: theme.cardBorder, color: theme.text }]}
                placeholder={isTamil ? 'கூடுதல் குறிப்புகள்...' : 'Additional context or reminders...'}
                placeholderTextColor={theme.textMuted}
                value={description}
                onChangeText={setDescription}
              />
            </View>

            {/* Subtasks */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.textMuted }]}>
                {isTamil ? 'துணைப் பணிகள் (Checklist)' : 'Checklist Steps / Subtasks'}
              </Text>
              <View style={styles.subtaskInputRow}>
                <TextInput
                  style={[styles.subtaskTextInput, { backgroundColor: theme.cardAlt, borderColor: theme.cardBorder, color: theme.text }]}
                  placeholder={isTamil ? 'துணைப் பணியைச் சேர்க்கவும்...' : 'Add a step...'}
                  placeholderTextColor={theme.textMuted}
                  value={currentSubtask}
                  onChangeText={setCurrentSubtask}
                  onSubmitEditing={addSubtaskItem}
                />
                <TouchableOpacity
                  style={[styles.addSubtaskBtn, { backgroundColor: theme.primary }]}
                  onPress={addSubtaskItem}
                >
                  <Plus size={18} color="#000" />
                </TouchableOpacity>
              </View>

              {subtasks.map((st, idx) => (
                <View key={st.id || idx} style={[styles.subtaskItem, { backgroundColor: theme.cardAlt }]}>
                  <Text style={[styles.subtaskItemText, { color: theme.text }]}>• {st.title}</Text>
                  <TouchableOpacity onPress={() => removeSubtaskItem(idx)}>
                    <Trash2 size={14} color={theme.danger} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>

            {/* Daily Routine Toggle */}
            <TouchableOpacity
              style={[styles.routineToggleRow, { backgroundColor: theme.glassInner, borderColor: theme.glassBorder }]}
              onPress={() => setIsDailyRoutine(!isDailyRoutine)}
            >
              <Sparkles size={16} color={isDailyRoutine ? theme.primary : theme.textMuted} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.routineTitle, { color: theme.text }]}>
                  {isTamil ? 'அன்றாட ஆவிக்குரிய வழக்கம்' : 'Daily Spiritual Habit / Routine'}
                </Text>
                <Text style={[styles.routineSubtitle, { color: theme.textMuted }]}>
                  {isTamil ? 'ஒவ்வொரு நாளும் தானாக தோன்றும்' : 'Repeats every single day automatically'}
                </Text>
              </View>
              <View
                style={[
                  styles.checkbox,
                  {
                    width: 22,
                    height: 22,
                    borderRadius: 11,
                    borderColor: theme.primary,
                    backgroundColor: isDailyRoutine ? theme.primary : 'transparent',
                  },
                ]}
              >
                {isDailyRoutine && <Check size={12} strokeWidth={3} color="#090A0E" />}
              </View>
            </TouchableOpacity>

            {/* Submit */}
            <TouchableOpacity
              style={[
                styles.submitBtn,
                { backgroundColor: theme.primary, borderRadius: borderRadius.pill, height: 46, opacity: title.trim() ? 1 : 0.45 },
              ]}
              disabled={!title.trim()}
              onPress={handleSubmit}
            >
              <Check size={16} color="#090A0E" />
              <Text style={[styles.submitBtnText, { color: '#090A0E' }]}>
                {editingTodo
                  ? isTamil ? 'மாற்றங்களைச் சேமிக்க' : 'Update Task'
                  : isTamil ? 'பணியைச் சேமிக்கவும்' : 'Save Task'}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.42)', // Soft, non-disturbing subtle fade
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  backdropDismiss: {
    ...StyleSheet.absoluteFillObject,
  },
  modalCard: {
    width: '100%',
    maxWidth: 540,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderBottomWidth: 0,
    maxHeight: '88%',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: Platform.OS === 'ios' ? 36 : spacing.lg,
  },
  sheetHandleBar: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  sheetHandle: {
    width: 44,
    height: 5,
    borderRadius: 3,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    paddingBottom: spacing.xs,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  inputGroup: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    fontSize: 14,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: borderRadius.md,
    borderWidth: 1,
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 6,
  },
  priorityChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: borderRadius.md,
    borderWidth: 1,
  },
  priorityChipText: {
    fontSize: 11,
    fontWeight: '800',
  },
  subtaskInputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  subtaskTextInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    fontSize: 13,
  },
  addSubtaskBtn: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtaskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: borderRadius.sm,
    marginTop: 6,
  },
  subtaskItemText: {
    fontSize: 13,
    flex: 1,
  },
  routineToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    marginBottom: spacing.md,
  },
  routineTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  routineSubtitle: {
    fontSize: 11,
    marginTop: 1,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: borderRadius.md,
    marginTop: spacing.sm,
    gap: 8,
  },
  submitBtnText: {
    color: '#000',
    fontSize: 15,
    fontWeight: '800',
  },
});
