import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useApp } from '../../context/AppContext';
import { useBackNavigation } from '../../context/BackNavigationContext';
import { GlassCard } from '../common/GlassCard';
import { ProgressRing } from '../common/ProgressRing';
import { AddTodoModal } from '../modals/AddTodoModal';
import { TodoTask, TaskCategory } from '../../types/todo';
import {
  CheckSquare,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Check,
  Search,
  Edit2,
  ListPlus,
  X,
} from 'lucide-react-native';
import { spacing, borderRadius } from '../../theme/spacing';

export const TodoSection: React.FC = React.memo(() => {
  const isFocused = useIsFocused();
  const { registerBackHandler } = useBackNavigation();
  const {
    theme,
    settings,
    todos,
    addTodo,
    updateTodo,
    toggleTodo,
    deleteTodo,
    toggleSubtask,
    dailyTaskStats,
  } = useApp();

  const isTamil = settings.displayLanguage === 'ta';

  const [activeFilter, setActiveFilter] = useState<'All' | 'Spiritual' | 'Ministry' | 'Personal'>('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTodo, setEditingTodo] = useState<TodoTask | null>(null);
  const [expandedTodoIds, setExpandedTodoIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [quickTaskTitle, setQuickTaskTitle] = useState('');
  const [inlineStepDrafts, setInlineStepDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isFocused) return;
    return registerBackHandler(() => {
      if (showAddModal) {
        setShowAddModal(false);
        setEditingTodo(null);
        return true;
      }
      if (showSearch || searchQuery.trim()) {
        setShowSearch(false);
        setSearchQuery('');
        return true;
      }
      if (activeFilter !== 'All') {
        setActiveFilter('All');
        return true;
      }
      return false;
    });
  }, [isFocused, registerBackHandler, showAddModal, showSearch, searchQuery, activeFilter]);

  const toggleExpand = (id: string) => {
    setExpandedTodoIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleQuickAddTask = async () => {
    const clean = quickTaskTitle.trim();
    if (!clean) return;
    const category: TaskCategory =
      activeFilter === 'Ministry'
        ? 'Ministry'
        : activeFilter === 'Personal'
          ? 'Personal'
          : 'Spiritual';

    await addTodo({
      title: clean,
      category,
      priority: 'medium',
      dueDate: new Date().toISOString().split('T')[0],
      isCompleted: false,
      isDailyRoutine: false,
      subTasks: [],
    });
    setQuickTaskTitle('');
  };

  const handleAddInlineStep = async (todo: TodoTask) => {
    const draft = (inlineStepDrafts[todo.id] || '').trim();
    if (!draft) return;
    const existing = todo.subTasks || [];
    const nextSubs = [
      ...existing,
      { id: `sub-${Date.now()}-${existing.length}`, title: draft, isDone: false },
    ];
    await updateTodo(todo.id, { subTasks: nextSubs, isCompleted: false });
    setInlineStepDrafts((prev) => ({ ...prev, [todo.id]: '' }));
  };

  const handleRemoveInlineStep = async (todo: TodoTask, subtaskId: string) => {
    const nextSubs = (todo.subTasks || []).filter((s) => s.id !== subtaskId);
    await updateTodo(todo.id, { subTasks: nextSubs });
  };

  const handleClearCompleted = () => {
    for (const t of completedTodos) {
      if (!t.isDailyRoutine && t.id !== 'todo-daily-bible' && t.id !== 'todo-daily-prayer') {
        deleteTodo(t.id);
      }
    }
  };

  const filteredTodos = useMemo(() => {
    return todos.filter((t) => {
      if (activeFilter === 'Spiritual' && !(t.category === 'Spiritual' || t.category === 'Bible Reading' || t.category === 'Prayer Target')) return false;
      if (activeFilter === 'Ministry' && !(t.category === 'Ministry' || t.category === 'Tithe & Giving')) return false;
      if (activeFilter === 'Personal' && !(t.category === 'Personal' || t.category === 'Work' || t.category === 'Family' || t.category === 'Health')) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        t.title.toLowerCase().includes(q) ||
        (t.description && t.description.toLowerCase().includes(q)) ||
        (t.subTasks || []).some((s) => s.title.toLowerCase().includes(q))
      );
    });
  }, [todos, activeFilter, searchQuery]);

  const pendingTodos = useMemo(() => filteredTodos.filter((t) => !t.isCompleted), [filteredTodos]);
  const completedTodos = useMemo(() => filteredTodos.filter((t) => t.isCompleted), [filteredTodos]);

  return (
    <View style={styles.container}>
      {/* Today's Tasks Completion Summary */}
      <GlassCard elevated accentColor={theme.primary} style={{ marginBottom: spacing.sm + 4 }} contentStyle={{ flexDirection: 'row', alignItems: 'center', padding: 13 }}>
        <View style={styles.heroLeft}>
          <Text style={[styles.heroHeading, { color: theme.text }]}>
            {isTamil ? 'இன்றைய பணிகள்' : 'Today’s Tasks'}
          </Text>
          <Text style={[styles.heroSub, { color: theme.textMuted }]}>
            {dailyTaskStats.completedToday} / {dailyTaskStats.totalToday} {isTamil ? 'முடிக்கப்பட்டன' : 'completed today'}
          </Text>
          <Text style={[styles.scriptureQuote, { color: theme.primary }]}>
            {isTamil
              ? 'ஒவ்வொரு பணியிலும் பல படிகளைச் சேர்த்து எளிதாக நிர்வகிக்கலாம்.'
              : 'Tap any task to add checklist steps inside it without clutter.'}
          </Text>
        </View>

        <ProgressRing
          size={58}
          strokeWidth={5}
          progress={dailyTaskStats.completionRatio}
          color={theme.primary}
          bgColor={theme.ringBg}
        />
      </GlassCard>

      {/* 1-Tap Quick-Add Bar + Full List Builder Button */}
      <View style={styles.quickAddRow}>
        <View style={[styles.quickInputBox, { backgroundColor: theme.glassSurface, borderColor: theme.glassBorder }]}>
          <TextInput
            style={[styles.quickInputText, { color: theme.text }]}
            placeholder={isTamil ? 'விரைவுப் பணி சேர்க்க...' : 'Quick add a task...'}
            placeholderTextColor={theme.textMuted}
            value={quickTaskTitle}
            onChangeText={setQuickTaskTitle}
            onSubmitEditing={handleQuickAddTask}
            returnKeyType="done"
          />
          <TouchableOpacity
            style={[
              styles.quickPlusBtn,
              {
                backgroundColor: quickTaskTitle.trim() ? theme.primary : theme.glassInner,
              },
            ]}
            onPress={handleQuickAddTask}
            disabled={!quickTaskTitle.trim()}
          >
            <Plus size={15} color={quickTaskTitle.trim() ? '#090A0E' : theme.textMuted} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.fullModalBtn, { backgroundColor: theme.primary }]}
          onPress={() => {
            setEditingTodo(null);
            setShowAddModal(true);
          }}
          activeOpacity={0.85}
        >
          <ListPlus size={17} color="#090A0E" />
        </TouchableOpacity>
      </View>

      {/* Category Filter Tabs + Search Toggle */}
      <View style={styles.filterHeaderRow}>
        <View style={[styles.filterBar, { flex: 1, backgroundColor: theme.glassSurface, borderColor: theme.glassBorder, borderWidth: 1, borderRadius: borderRadius.pill }]}>
          {[
            { key: 'All', labelEn: 'All', labelTa: 'அனைத்தும்' },
            { key: 'Spiritual', labelEn: 'Spiritual', labelTa: 'ஆவிக்குரிய' },
            { key: 'Ministry', labelEn: 'Ministry', labelTa: 'ஊழியம்' },
            { key: 'Personal', labelEn: 'Life', labelTa: 'வாழ்வு' },
          ].map((tab) => {
            const isSelected = activeFilter === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.filterTab, { borderRadius: borderRadius.pill }, isSelected && { backgroundColor: theme.pillActiveBg }]}
                onPress={() => setActiveFilter(tab.key as any)}
              >
                <Text
                  style={[
                    styles.filterTabText,
                    { color: isSelected ? theme.pillActiveText : theme.textMuted },
                  ]}
                  numberOfLines={1}
                >
                  {isTamil ? tab.labelTa : tab.labelEn}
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
            setShowSearch((prev) => !prev);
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
        <View style={[styles.searchBar, { backgroundColor: theme.glassSurface, borderColor: theme.glassBorder }]}>
          <Search size={14} color={theme.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder={isTamil ? 'பணிகள் & படிகளைத் தேடுக...' : 'Search tasks & checklist items...'}
            placeholderTextColor={theme.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <X size={13} color={theme.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* PENDING TASKS SECTION */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          {isTamil ? 'செய்ய வேண்டியவை' : 'Pending'} ({pendingTodos.length})
        </Text>
      </View>

      <View style={styles.tasksList}>
        {pendingTodos.length > 0 ? (
          pendingTodos.map((todo) => renderTodoCard(todo, false))
        ) : (
          <View style={styles.emptyCard}>
            <CheckSquare size={28} color={theme.textMuted} />
            <Text style={[styles.emptyText, { color: theme.textMuted }]}>
              {isTamil ? 'நிலுவையில் உள்ள பணிகள் இல்லை!' : 'All caught up! Add a task above.'}
            </Text>
          </View>
        )}
      </View>

      {/* COMPLETED TASKS SECTION */}
      {completedTodos.length > 0 && (
        <>
          <View style={[styles.sectionHeader, { marginTop: spacing.lg }]}>
            <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>
              {isTamil ? 'முடிக்கப்பட்டவை' : 'Completed'} ({completedTodos.length})
            </Text>
            {completedTodos.some((t) => !t.isDailyRoutine && t.id !== 'todo-daily-bible' && t.id !== 'todo-daily-prayer') && (
              <TouchableOpacity onPress={handleClearCompleted}>
                <Text style={{ fontSize: 11.5, fontWeight: '700', color: theme.primary }}>
                  {isTamil ? 'நீக்கு' : 'Clear done'}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.tasksList}>
            {completedTodos.map((todo) => renderTodoCard(todo, true))}
          </View>
        </>
      )}

      {/* Add/Edit Todo Modal */}
      <AddTodoModal
        visible={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setEditingTodo(null);
        }}
        editingTodo={editingTodo}
      />
    </View>
  );

  function renderTodoCard(todo: TodoTask, isDone: boolean) {
    const isExpanded = expandedTodoIds.has(todo.id);
    const subtasks = todo.subTasks || [];
    const completedSubs = subtasks.filter((s) => s.isDone).length;
    const subRatio = subtasks.length > 0 ? Math.round((completedSubs / subtasks.length) * 100) : 0;

    const priorityColor =
      todo.priority === 'urgent'
        ? theme.danger
        : todo.priority === 'high'
          ? theme.warning
          : todo.priority === 'medium'
            ? theme.primary
            : theme.accentSage;

    return (
      <GlassCard
        key={todo.id}
        radius={16}
        accentColor={isExpanded ? theme.primary : undefined}
        style={{ opacity: isDone ? 0.72 : 1 }}
        contentStyle={{ paddingHorizontal: 14, paddingVertical: 11 }}
      >
        <View style={styles.todoMainRow}>
          {/* Compact 24px Tick Circle */}
          <TouchableOpacity
            style={[
              styles.todoCheckbox,
              {
                width: 24,
                height: 24,
                borderRadius: 12,
                borderWidth: 1.8,
                borderColor: theme.primary,
                backgroundColor: isDone ? theme.primary : 'transparent',
              },
            ]}
            onPress={() => toggleTodo(todo.id)}
          >
            {isDone && <Check size={12} strokeWidth={3} color="#090A0E" />}
          </TouchableOpacity>

          {/* Details (Tap to expand checklist & inline add-step) */}
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={0.75} onPress={() => toggleExpand(todo.id)}>
            <Text
              style={[
                styles.todoTitle,
                {
                  color: isDone ? theme.textMuted : theme.text,
                  textDecorationLine: isDone ? 'line-through' : 'none',
                },
              ]}
            >
              {isTamil && todo.title === 'Read Bible Today'
                ? 'இன்றைய வேதாகம வாசிப்பு'
                : isTamil && todo.title === 'Prayer Today'
                  ? 'இன்றைய ஜெபம்'
                  : todo.title}
            </Text>

            {todo.description ? (
              <Text style={[styles.todoDesc, { color: theme.textMuted }]} numberOfLines={isExpanded ? 4 : 1}>
                {isTamil && todo.id === 'todo-daily-bible'
                  ? 'தினசரி வேதாகம அதிகாரங்களை வாசித்து தியானிக்கவும்.'
                  : isTamil && todo.id === 'todo-daily-prayer'
                    ? 'A.C.T.S மாதிரியில் தேவ சமூகத்தில் ஜெபிக்கவும்.'
                    : todo.description}
              </Text>
            ) : null}

            <View style={styles.todoBadgeRow}>
              <View style={[styles.categoryBadge, { backgroundColor: theme.cardAlt }]}>
                <Text style={[styles.categoryBadgeText, { color: theme.primary }]}>
                  {isTamil && todo.category === 'Spiritual' ? 'ஆவிக்குரியவை' : todo.category}
                </Text>
              </View>

              {todo.priority && todo.priority !== 'low' && (
                <View style={[styles.priorityBadge, { backgroundColor: priorityColor + '25', borderColor: priorityColor }]}>
                  <Text style={[styles.priorityBadgeText, { color: priorityColor }]}>
                    {todo.priority.toUpperCase()}
                  </Text>
                </View>
              )}

              {todo.isDailyRoutine && (
                <View style={[styles.routineBadge, { backgroundColor: theme.primary + '20' }]}>
                  <Sparkles size={10} color={theme.primary} />
                  <Text style={[styles.routineBadgeText, { color: theme.primary }]}>Daily</Text>
                </View>
              )}

              <View style={styles.subtaskCounter}>
                <Text style={[styles.subtaskCounterText, { color: subtasks.length > 0 ? theme.accentSage : theme.textMuted }]}>
                  {subtasks.length > 0
                    ? `${completedSubs}/${subtasks.length} ${isTamil ? 'படிகள்' : 'steps'}`
                    : isTamil ? '+ படிகள்' : '+ Steps'}
                </Text>
                {isExpanded ? (
                  <ChevronUp size={13} color={theme.primary} />
                ) : (
                  <ChevronDown size={13} color={theme.textMuted} />
                )}
              </View>
            </View>

            {subtasks.length > 0 && (
              <View style={[styles.miniChecklistTrack, { backgroundColor: theme.glassInner }]}>
                <View style={[styles.miniChecklistFill, { width: `${subRatio}%`, backgroundColor: theme.primary }]} />
              </View>
            )}
          </TouchableOpacity>

          {/* Edit & Delete Actions */}
          <View style={styles.cardActionsCol}>
            <TouchableOpacity
              onPress={() => {
                setEditingTodo(todo);
                setShowAddModal(true);
              }}
              style={styles.deleteBtn}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <Edit2 size={13} color={theme.textLight} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => deleteTodo(todo.id)}
              style={styles.deleteBtn}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <Trash2 size={13} color={theme.textMuted} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Expandable Inline Checklist + Direct Add Step Input */}
        {isExpanded && (
          <View style={[styles.subtasksContainer, { borderTopColor: theme.glassBorder }]}>
            {subtasks.map((st) => (
              <View key={st.id} style={styles.subtaskRow}>
                <TouchableOpacity
                  style={styles.subtaskCheckWrap}
                  onPress={() => toggleSubtask(todo.id, st.id)}
                >
                  <View
                    style={[
                      styles.subCheckbox,
                      {
                        borderColor: st.isDone ? theme.primary : theme.textMuted,
                        backgroundColor: st.isDone ? theme.primary : 'transparent',
                      },
                    ]}
                  >
                    {st.isDone && <Check size={9} strokeWidth={3} color="#090A0E" />}
                  </View>
                  <Text
                    style={[
                      styles.subtaskText,
                      {
                        color: st.isDone ? theme.textMuted : theme.text,
                        textDecorationLine: st.isDone ? 'line-through' : 'none',
                      },
                    ]}
                  >
                    {st.title}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => handleRemoveInlineStep(todo, st.id)}
                  hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                >
                  <X size={12} color={theme.textMuted} />
                </TouchableOpacity>
              </View>
            ))}

            {/* Inline Add Step Input directly inside this To-Do card */}
            <View style={[styles.inlineStepRow, { backgroundColor: theme.glassInner, borderColor: theme.glassBorder }]}>
              <TextInput
                style={[styles.inlineStepInput, { color: theme.text }]}
                placeholder={isTamil ? 'இந்தப் பணியில் புதிய படி சேர்க்க...' : 'Add item to this list...'}
                placeholderTextColor={theme.textMuted}
                value={inlineStepDrafts[todo.id] || ''}
                onChangeText={(txt) => setInlineStepDrafts((prev) => ({ ...prev, [todo.id]: txt }))}
                onSubmitEditing={() => handleAddInlineStep(todo)}
                returnKeyType="done"
              />
              <TouchableOpacity
                onPress={() => handleAddInlineStep(todo)}
                style={[styles.inlineStepBtn, { backgroundColor: theme.primary }]}
              >
                <Plus size={13} color="#090A0E" />
              </TouchableOpacity>
            </View>
          </View>
        )}
      </GlassCard>
    );
  }
});

const styles = StyleSheet.create({
  container: {
    paddingBottom: spacing.hero,
  },
  heroLeft: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  heroHeading: {
    fontSize: 15,
    fontWeight: '800',
  },
  heroSub: {
    fontSize: 11,
    marginTop: 2,
  },
  scriptureQuote: {
    fontSize: 10.5,
    marginTop: 5,
    lineHeight: 14,
  },
  quickAddRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  quickInputBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
    paddingLeft: 14,
    paddingRight: 5,
    gap: 6,
  },
  quickInputText: {
    flex: 1,
    fontSize: 13,
    padding: 0,
  },
  quickPlusBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullModalBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.sm,
  },
  filterBar: {
    flexDirection: 'row',
    borderRadius: borderRadius.md,
    padding: 3,
  },
  filterTab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
    borderRadius: borderRadius.sm,
  },
  filterTabText: {
    fontSize: 11,
    fontWeight: '700',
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
    gap: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 12.5,
    padding: 0,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  tasksList: {
    gap: spacing.sm,
  },
  todoMainRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  todoCheckbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  todoTitle: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  todoDesc: {
    fontSize: 11,
    marginTop: 2,
    lineHeight: 15,
  },
  todoBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 6,
  },
  categoryBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  categoryBadgeText: {
    fontSize: 9.5,
    fontWeight: '700',
  },
  priorityBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    borderWidth: 1,
  },
  priorityBadgeText: {
    fontSize: 8.5,
    fontWeight: '900',
  },
  routineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  routineBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
  },
  subtaskCounter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  subtaskCounterText: {
    fontSize: 10,
    fontWeight: '800',
  },
  miniChecklistTrack: {
    height: 3,
    borderRadius: 1.5,
    overflow: 'hidden',
    marginTop: 6,
  },
  miniChecklistFill: {
    height: '100%',
    borderRadius: 1.5,
  },
  cardActionsCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 2,
  },
  deleteBtn: {
    padding: 4,
  },
  subtasksContainer: {
    marginTop: spacing.sm,
    paddingTop: spacing.xs + 2,
    borderTopWidth: 1,
    gap: 6,
  },
  subtaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingVertical: 2,
  },
  subtaskCheckWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  subCheckbox: {
    width: 17,
    height: 17,
    borderRadius: 5,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtaskText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
  },
  inlineStepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    paddingLeft: 10,
    paddingRight: 4,
    height: 34,
    marginTop: 4,
    gap: 6,
  },
  inlineStepInput: {
    flex: 1,
    fontSize: 12,
    padding: 0,
  },
  inlineStepBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.xs,
  },
  emptyText: {
    fontSize: 12.5,
  },
});
