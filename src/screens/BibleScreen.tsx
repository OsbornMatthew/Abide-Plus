import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  TextInput,
  Modal,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { useBackNavigation } from '../context/BackNavigationContext';
import { Header } from '../components/common/Header';
import { GlassBackdrop } from '../components/common/GlassBackdrop';
import { GlassCard } from '../components/common/GlassCard';
import { BibleReaderModal } from '../components/modals/BibleReaderModal';
import { PlanDetailsModal } from '../components/modals/PlanDetailsModal';
import { BibleBook, VerseNote } from '../types/spiritual';
import { ColorPalette } from '../theme/colors';
import {
  BookOpen,
  Search,
  X,
  Check,
  CheckCheck,
  StickyNote,
  Trash2,
  Plus,
  Edit3,
  ChevronDown,
  ChevronRight,
} from 'lucide-react-native';
import { spacing, borderRadius } from '../theme/spacing';

interface BibleBookRowProps {
  book: BibleBook;
  isExpanded: boolean;
  isTamil: boolean;
  theme: ColorPalette;
  onToggleExpand: (bookId: string) => void;
  onToggleChapter: (bookId: string, ch: number) => void;
  onMarkAll: (bookId: string, markRead: boolean) => void;
  onOpenReader: (book: BibleBook, ch: number) => void;
}

const BibleBookRow = React.memo<BibleBookRowProps>(({
  book,
  isExpanded,
  isTamil,
  theme,
  onToggleExpand,
  onToggleChapter,
  onMarkAll,
  onOpenReader,
}) => {
  const readCount = book.readChapters?.length || 0;
  const isAllRead = readCount === book.totalChapters && book.totalChapters > 0;
  const bookPct = book.totalChapters > 0 ? Math.round((readCount / book.totalChapters) * 100) : 0;

  if (isExpanded) {
    return (
      <GlassCard elevated radius={18} style={{ marginBottom: 8 }} contentStyle={{ padding: 14 }}>
        <TouchableOpacity
          style={styles.expandedBookHeader}
          onPress={() => onToggleExpand(book.id)}
          activeOpacity={0.8}
        >
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={[styles.expandedBookTamil, { color: theme.text }]}>{book.nameTa}</Text>
              <ChevronDown size={14} color={theme.textMuted} />
            </View>
            <Text style={[styles.expandedBookMeta, { color: theme.textMuted }]}>
              {book.nameEn} · {readCount}/{book.totalChapters} ({bookPct}%)
            </Text>
          </View>

          <View style={styles.expandedQuickActions}>
            <TouchableOpacity
              style={[styles.miniActionPill, { backgroundColor: theme.glassInner, borderColor: theme.glassBorder }]}
              onPress={() => onMarkAll(book.id, !isAllRead)}
            >
              <CheckCheck size={11} color={isAllRead ? theme.primary : theme.textLight} />
              <Text style={[styles.miniActionText, { color: theme.textLight }]}>
                {isAllRead ? (isTamil ? 'அழி' : 'Reset') : isTamil ? 'அனைத்து' : 'All'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.miniActionPill, { backgroundColor: theme.glassInner, borderColor: theme.glassBorder }]}
              onPress={() => onOpenReader(book, 1)}
            >
              <BookOpen size={11} color={theme.primary} />
              <Text style={[styles.miniActionText, { color: theme.primary }]}>
                {isTamil ? 'குறிப்பு' : 'Notes'}
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>

        <View style={styles.chapterGrid}>
          {Array.from({ length: book.totalChapters }, (_, i) => i + 1).map((ch) => {
            const isRead = book.readChapters?.includes(ch);
            return (
              <TouchableOpacity
                key={ch}
                activeOpacity={0.75}
                style={[styles.chapterTile, { backgroundColor: isRead ? theme.primary : theme.glassInner }]}
                onPress={() => onToggleChapter(book.id, ch)}
                onLongPress={() => onOpenReader(book, ch)}
              >
                <Text style={[styles.chapterTileText, { color: isRead ? '#090A0E' : theme.textLight }]}>
                  {ch}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </GlassCard>
    );
  }

  return (
    <GlassCard
      radius={16}
      style={{ marginBottom: 8 }}
      onPress={() => onToggleExpand(book.id)}
      activeOpacity={0.78}
      contentStyle={styles.collapsedBookContent}
    >
      <View style={{ flex: 1, paddingRight: 12 }}>
        <View style={styles.collapsedTopLine}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.collapsedBookTamil, { color: theme.text }]} numberOfLines={1}>
              {book.nameTa}
            </Text>
            <Text style={[styles.collapsedBookEn, { color: theme.textMuted }]}>{book.nameEn}</Text>
          </View>

          <View style={styles.collapsedRightMeta}>
            <View
              style={[
                styles.bookCountPill,
                { backgroundColor: isAllRead ? theme.primary + '25' : theme.glassInner },
              ]}
            >
              <Text
                style={[
                  styles.collapsedBookCount,
                  { color: isAllRead ? theme.primary : theme.textLight },
                ]}
              >
                {readCount}/{book.totalChapters}
              </Text>
            </View>
            <ChevronRight size={14} color={theme.textMuted} />
          </View>
        </View>

        <View style={[styles.miniBookTrack, { backgroundColor: theme.glassInner }]}>
          <View style={[styles.miniBookFill, { width: `${bookPct}%`, backgroundColor: theme.primary }]} />
        </View>
      </View>
    </GlassCard>
  );
});

export const BibleScreen: React.FC = React.memo(() => {
  const isFocused = useIsFocused();
  const { registerBackHandler } = useBackNavigation();
  const {
    theme,
    settings,
    bibleBooks,
    bibleProgress,
    readingPlans,
    togglePlanDay,
    toggleChapterRead,
    markAllChaptersRead,
    verseNotes,
    addVerseNote,
    updateVerseNote,
    deleteVerseNote,
  } = useApp();

  const isTamil = settings.displayLanguage === 'ta';

  const [activeTab, setActiveTab] = useState<'OT' | 'NT' | 'Plans' | 'Notes'>('OT');
  const tabHistoryRef = useRef<Array<'OT' | 'NT' | 'Plans' | 'Notes'>>(['OT']);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [expandedBookId, setExpandedBookId] = useState<string>('GEN');
  const [expandedPlanId, setExpandedPlanId] = useState<string>('');
  const [planDayRangeIdx, setPlanDayRangeIdx] = useState<number>(0);
  const [focusedPlanDay, setFocusedPlanDay] = useState<Record<string, number>>({});
  const [selectedPlanModalId, setSelectedPlanModalId] = useState<string | null>(null);

  const switchSubTab = useCallback((nextTab: 'OT' | 'NT' | 'Plans' | 'Notes') => {
    setActiveTab((prev) => {
      if (prev === nextTab) return prev;
      const hist = tabHistoryRef.current;
      if (hist[hist.length - 1] !== nextTab) {
        tabHistoryRef.current = [...hist.slice(-9), nextTab];
      }
      return nextTab;
    });
    if (nextTab === 'OT') setExpandedBookId('GEN');
    if (nextTab === 'NT') setExpandedBookId('MAT');
  }, []);

  const [selectedBook, setSelectedBook] = useState<BibleBook | null>(null);
  const [readerVisible, setReaderVisible] = useState(false);
  const [readerInitialChapter, setReaderInitialChapter] = useState(1);

  const [showGlobalNoteModal, setShowGlobalNoteModal] = useState(false);
  const [editingNote, setEditingNote] = useState<VerseNote | null>(null);
  const [manualReferenceInput, setManualReferenceInput] = useState('Genesis 1:1');
  const [manualVerseText, setManualVerseText] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [noteHighlightColor, setNoteHighlightColor] = useState('#D4823A');

  useEffect(() => {
    if (!isFocused) return;
    return registerBackHandler(() => {
      if (showGlobalNoteModal) {
        setShowGlobalNoteModal(false);
        setEditingNote(null);
        return true;
      }
      if (selectedPlanModalId) {
        setSelectedPlanModalId(null);
        return true;
      }
      if (readerVisible) {
        setReaderVisible(false);
        return true;
      }
      if (activeTab === 'Plans' && expandedPlanId) {
        setExpandedPlanId('');
        return true;
      }
      if (showSearch) {
        setShowSearch(false);
        setSearchQuery('');
        return true;
      }
      if (tabHistoryRef.current.length > 1) {
        const nextHist = tabHistoryRef.current.slice(0, -1);
        const prevTab = nextHist[nextHist.length - 1] || 'OT';
        tabHistoryRef.current = nextHist;
        setActiveTab(prevTab);
        if (prevTab === 'OT') setExpandedBookId('GEN');
        if (prevTab === 'NT') setExpandedBookId('MAT');
        return true;
      }
      return false;
    });
  }, [isFocused, registerBackHandler, showSearch, showGlobalNoteModal, selectedPlanModalId, readerVisible, activeTab, expandedPlanId]);

  const handleOpenEditNote = (note: VerseNote) => {
    setEditingNote(note);
    setManualReferenceInput(note.verseRefEn || note.verseRefTa || 'Genesis 1:1');
    setManualVerseText(note.verseText || '');
    setNoteBody(note.noteText || '');
    setNoteHighlightColor(note.colorHighlight || '#D4823A');
    setShowGlobalNoteModal(true);
  };

  const handleOpenNewNote = () => {
    setEditingNote(null);
    setManualReferenceInput('Genesis 1:1');
    setManualVerseText('');
    setNoteBody('');
    setNoteHighlightColor('#D4823A');
    setShowGlobalNoteModal(true);
  };

  const filteredBooks = useMemo(() => {
    return bibleBooks.filter((b) => {
      if (activeTab === 'OT' && b.testament !== 'OT') return false;
      if (activeTab === 'NT' && b.testament !== 'NT') return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        b.nameEn.toLowerCase().includes(q) ||
        b.nameTa.toLowerCase().includes(q) ||
        b.shortEn.toLowerCase().includes(q) ||
        b.shortTa.toLowerCase().includes(q)
      );
    });
  }, [bibleBooks, activeTab, searchQuery]);

  const filteredNotes = useMemo(() => {
    return verseNotes.filter((n) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        n.verseRefEn.toLowerCase().includes(q) ||
        (n.verseRefTa && n.verseRefTa.toLowerCase().includes(q)) ||
        (n.verseText && n.verseText.toLowerCase().includes(q)) ||
        n.noteText.toLowerCase().includes(q)
      );
    });
  }, [verseNotes, searchQuery]);

  const openBookReader = useCallback((book: BibleBook, chapter: number = 1) => {
    setSelectedBook(book);
    setReaderInitialChapter(chapter);
    setReaderVisible(true);
  }, []);

  const handleToggleExpand = useCallback((bookId: string) => {
    setExpandedBookId((prev) => (prev === bookId ? '' : bookId));
  }, []);

  const handleGlobalNoteSubmit = async () => {
    if (!noteBody.trim() && !manualVerseText.trim()) return;

    const refEn = manualReferenceInput.trim() || 'Scripture Note';
    let matchedBookId = 'GEN';
    let chapterNum = 1;
    const parts = refEn.split(' ');
    if (parts.length >= 2) {
      const bookName = parts.slice(0, parts.length - 1).join(' ').toLowerCase();
      const matched = bibleBooks.find(
        (b) => b.nameEn.toLowerCase() === bookName || b.shortEn.toLowerCase() === bookName
      );
      if (matched) matchedBookId = matched.id;
      const chVersePart = parts[parts.length - 1];
      const ch = parseInt(chVersePart.split(':')[0], 10);
      if (!isNaN(ch) && ch > 0) chapterNum = ch;
    }

    if (editingNote) {
      await updateVerseNote(editingNote.id, {
        bookId: matchedBookId,
        chapter: chapterNum,
        verseRefEn: refEn,
        verseRefTa: refEn,
        verseText: manualVerseText.trim(),
        noteText: noteBody.trim(),
        colorHighlight: noteHighlightColor,
      });
    } else {
      await addVerseNote({
        bookId: matchedBookId,
        chapter: chapterNum,
        verseRefEn: refEn,
        verseRefTa: refEn,
        verseText: manualVerseText.trim(),
        noteText: noteBody.trim(),
        colorHighlight: noteHighlightColor,
      });
    }

    setEditingNote(null);
    setManualVerseText('');
    setNoteBody('');
    setShowGlobalNoteModal(false);
  };

  const subtitleText = isTamil
    ? `${bibleProgress?.readChaptersCount || 0} / ${bibleProgress?.totalChapters || 1189} அதிகாரங்கள் வாசிப்பு`
    : `${bibleProgress?.readChaptersCount || 0} of ${bibleProgress?.totalChapters || 1189} chapters read`;

  return (
    <GlassBackdrop>
      <Header title={isTamil ? 'வேதாகமம்' : 'Bible'} subtitle={subtitleText} />

      <View style={styles.topStickySection}>
        {/* Modern Compact Reading Progress Overview */}
        <GlassCard elevated accentColor={theme.primary} radius={16} style={{ marginBottom: 10 }} contentStyle={styles.progressSummaryCard}>
          <View style={styles.progressSummaryTop}>
            <View>
              <Text style={[styles.progressPctBig, { color: theme.text }]}>
                {bibleProgress?.totalPercentage || 0}%
              </Text>
              <Text style={[styles.progressSubLabel, { color: theme.textMuted }]}>
                {isTamil ? 'முழு வேதாகம நிறைவு' : 'Overall Scripture'}
              </Text>
            </View>

            <View style={styles.otNtSplitRow}>
              <View style={[styles.testamentMiniBox, { backgroundColor: theme.glassInner }]}>
                <Text style={[styles.testamentMiniTitle, { color: theme.textMuted }]}>
                  {isTamil ? 'பழைய' : 'Old'}
                </Text>
                <Text style={[styles.testamentMiniPct, { color: theme.primary }]}>
                  {bibleProgress?.otPercentage || 0}%
                </Text>
              </View>
              <View style={[styles.testamentMiniBox, { backgroundColor: theme.glassInner }]}>
                <Text style={[styles.testamentMiniTitle, { color: theme.textMuted }]}>
                  {isTamil ? 'புதிய' : 'New'}
                </Text>
                <Text style={[styles.testamentMiniPct, { color: theme.primary }]}>
                  {bibleProgress?.ntPercentage || 0}%
                </Text>
              </View>
            </View>
          </View>

          <View style={[styles.overallTrack, { backgroundColor: theme.glassInner }]}>
            <View
              style={[
                styles.overallFill,
                { width: `${bibleProgress?.totalPercentage || 0}%`, backgroundColor: theme.primary },
              ]}
            />
          </View>
        </GlassCard>

        {/* Clean Pill Tabs + Search Toggle */}
        <View style={styles.filterRow}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillsRow}>
            {(
              [
                { key: 'OT', en: 'Old (39)', ta: 'பழைய (39)' },
                { key: 'NT', en: 'New (27)', ta: 'புதிய (27)' },
                { key: 'Plans', en: 'Plans', ta: 'திட்டம்' },
                { key: 'Notes', en: `Notes (${verseNotes.length})`, ta: `குறிப்புகள் (${verseNotes.length})` },
              ] as const
            ).map((t) => {
              const isSelected = activeTab === t.key;
              return (
                <TouchableOpacity
                  key={t.key}
                  style={[
                    styles.filterPill,
                    {
                      backgroundColor: isSelected ? theme.pillActiveBg : theme.glassSurface,
                      borderColor: isSelected ? theme.pillActiveBg : theme.glassBorder,
                    },
                  ]}
                  onPress={() => switchSubTab(t.key)}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      { color: isSelected ? theme.pillActiveText : theme.textLight },
                    ]}
                  >
                    {isTamil ? t.ta : t.en}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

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
              placeholder={
                activeTab === 'Notes'
                  ? isTamil
                    ? 'வசனக் குறிப்புகளைத் தேடுக...'
                    : 'Search verse notes...'
                  : isTamil
                    ? 'புத்தகத்தைத் தேடுக...'
                    : 'Search books...'
              }
              placeholderTextColor={theme.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
            />
          </View>
        )}
      </View>

      {/* VIRTUALIZED BIBLE BOOKS (OT / NT) */}
      {(activeTab === 'OT' || activeTab === 'NT') ? (
        <FlatList
          data={filteredBooks}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          initialNumToRender={10}
          maxToRenderPerBatch={8}
          windowSize={5}
          removeClippedSubviews={Platform.OS === 'android'}
          extraData={{ expandedBookId, searchQuery, theme, isTamil }}
          renderItem={({ item }) => (
            <BibleBookRow
              book={item}
              isExpanded={expandedBookId === item.id || Boolean(searchQuery.trim())}
              isTamil={isTamil}
              theme={theme}
              onToggleExpand={handleToggleExpand}
              onToggleChapter={toggleChapterRead}
              onMarkAll={markAllChaptersRead}
              onOpenReader={openBookReader}
            />
          )}
        />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

          {/* GUIDED READING PLANS (CHAPTER-BOX STYLE EXPANDABLE 365 / 180 DAYS WITH CHECKMARKS) */}
          {activeTab === 'Plans' && (
            <View style={styles.plansContainer}>
              {readingPlans.map((plan) => {
                const completedArr = plan.completedDays || [];
                const completedSet = new Set(completedArr);
                const completedCount = completedArr.length;
                const planPercent = Math.round((completedCount / plan.daysTotal) * 100);
                const isExpanded = expandedPlanId === plan.id;

                if (!isExpanded) {
                  const nextUnread = plan.dailyReadings.find((r) => !completedSet.has(r.day)) || plan.dailyReadings[0];
                  return (
                    <GlassCard
                      key={plan.id}
                      radius={16}
                      accentColor={plan.daysTotal >= 180 ? theme.primary : undefined}
                      onPress={() => {
                        setExpandedPlanId(plan.id);
                        setPlanDayRangeIdx(0);
                      }}
                      activeOpacity={0.8}
                      contentStyle={styles.collapsedBookContent}
                    >
                      <View style={{ flex: 1 }}>
                        <View style={styles.collapsedTopLine}>
                          <View style={{ flex: 1, paddingRight: 10 }}>
                            <Text style={[styles.collapsedBookTamil, { color: theme.text }]} numberOfLines={1}>
                              {isTamil ? plan.titleTa : plan.titleEn}
                            </Text>
                            <Text style={[styles.collapsedBookEn, { color: theme.textMuted }]} numberOfLines={1}>
                              {nextUnread
                                ? `${isTamil ? 'நாள்' : 'Day'} ${nextUnread.day} · ${isTamil ? nextUnread.passageTa : nextUnread.passageEn}`
                                : isTamil ? plan.descriptionTa : plan.descriptionEn}
                            </Text>
                          </View>

                          <View style={styles.collapsedRightMeta}>
                            <View
                              style={[
                                styles.bookCountPill,
                                {
                                  backgroundColor:
                                    completedCount === plan.daysTotal && plan.daysTotal > 0
                                      ? theme.primary + '25'
                                      : theme.glassInner,
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.collapsedBookCount,
                                  {
                                    color:
                                      completedCount === plan.daysTotal && plan.daysTotal > 0
                                        ? theme.primary
                                        : theme.textLight,
                                  },
                                ]}
                              >
                                {completedCount}/{plan.daysTotal}
                              </Text>
                            </View>
                            <ChevronRight size={14} color={theme.textMuted} />
                          </View>
                        </View>

                        <View style={[styles.miniBookTrack, { backgroundColor: theme.glassInner }]}>
                          <View style={[styles.miniBookFill, { width: `${planPercent}%`, backgroundColor: theme.primary }]} />
                        </View>
                      </View>
                    </GlassCard>
                  );
                }

                const dayRanges =
                  plan.daysTotal === 365
                    ? [
                        { labelEn: 'All (365)', labelTa: 'அனைத்து (365)', min: 1, max: 365 },
                        { labelEn: '1-90', labelTa: '1-90', min: 1, max: 90 },
                        { labelEn: '91-180', labelTa: '91-180', min: 91, max: 180 },
                        { labelEn: '181-270', labelTa: '181-270', min: 181, max: 270 },
                        { labelEn: '271-365', labelTa: '271-365', min: 271, max: 365 },
                      ]
                    : plan.daysTotal === 180
                      ? [
                          { labelEn: 'All (180)', labelTa: 'அனைத்து (180)', min: 1, max: 180 },
                          { labelEn: '1-60', labelTa: '1-60', min: 1, max: 60 },
                          { labelEn: '61-120', labelTa: '61-120', min: 61, max: 120 },
                          { labelEn: '121-180', labelTa: '121-180', min: 121, max: 180 },
                        ]
                      : null;

                const activeRange = dayRanges ? dayRanges[planDayRangeIdx] || dayRanges[0] : null;
                const visibleDays = activeRange
                  ? plan.dailyReadings.filter((r) => r.day >= activeRange.min && r.day <= activeRange.max)
                  : plan.dailyReadings;

                const defaultNextDay =
                  plan.dailyReadings.find((r) => !completedSet.has(r.day))?.day || plan.daysTotal;
                const activeDayNum = focusedPlanDay[plan.id] || defaultNextDay;
                const activeReading =
                  plan.dailyReadings.find((r) => r.day === activeDayNum) || plan.dailyReadings[0];
                const isActiveDayDone = activeReading ? completedSet.has(activeReading.day) : false;

                return (
                  <GlassCard key={plan.id} elevated accentColor={theme.primary} radius={18} contentStyle={{ padding: 14 }}>
                    <TouchableOpacity
                      style={styles.expandedBookHeader}
                      onPress={() => setExpandedPlanId('')}
                      activeOpacity={0.8}
                    >
                      <View style={{ flex: 1, paddingRight: 8 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          <Text style={[styles.expandedBookTamil, { color: theme.text }]} numberOfLines={1}>
                            {isTamil ? plan.titleTa : plan.titleEn}
                          </Text>
                          <ChevronDown size={14} color={theme.textMuted} />
                        </View>
                        <Text style={[styles.expandedBookMeta, { color: theme.textMuted }]}>
                          {completedCount}/{plan.daysTotal} {isTamil ? 'நாட்கள்' : 'days'} ({planPercent}%)
                        </Text>
                      </View>

                      <TouchableOpacity
                        style={[styles.miniActionPill, { backgroundColor: theme.glassInner, borderColor: theme.glassBorder }]}
                        onPress={() => setSelectedPlanModalId(plan.id)}
                      >
                        <BookOpen size={11} color={theme.primary} />
                        <Text style={[styles.miniActionText, { color: theme.primary }]}>
                          {isTamil ? 'பட்டியல்' : 'List'}
                        </Text>
                      </TouchableOpacity>
                    </TouchableOpacity>

                    {/* Active / Selected Day Reading Banner with Checkmark */}
                    {activeReading && (
                      <TouchableOpacity
                        style={[
                          styles.planActiveBanner,
                          {
                            backgroundColor: theme.glassInner,
                            borderColor: isActiveDayDone ? theme.primary : theme.glassBorder,
                          },
                        ]}
                        onPress={() => togglePlanDay(plan.id, activeReading.day)}
                        activeOpacity={0.8}
                      >
                        <View style={{ flex: 1, paddingRight: 8 }}>
                          <Text style={{ fontSize: 10.5, fontWeight: '800', color: theme.primary }}>
                            {isTamil ? `நாள் ${activeReading.day} வாசிப்பு` : `Day ${activeReading.day} Reading`}
                          </Text>
                          <Text style={{ fontSize: 13, fontWeight: '700', color: theme.text, marginTop: 1 }}>
                            {isTamil ? activeReading.passageTa : activeReading.passageEn}
                          </Text>
                        </View>

                        <View
                          style={[
                            styles.smallTickCircle,
                            {
                              borderColor: theme.primary,
                              backgroundColor: isActiveDayDone ? theme.primary : 'transparent',
                            },
                          ]}
                        >
                          {isActiveDayDone && <Check size={12} strokeWidth={3} color="#090A0E" />}
                        </View>
                      </TouchableOpacity>
                    )}

                    {/* Optional Range Pills for 365 / 180 Day Plans */}
                    {dayRanges && (
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.planRangeRow}
                      >
                        {dayRanges.map((rng, idx) => {
                          const sel = planDayRangeIdx === idx;
                          return (
                            <TouchableOpacity
                              key={rng.labelEn}
                              style={[
                                styles.planRangePill,
                                {
                                  backgroundColor: sel ? theme.pillActiveBg : theme.glassInner,
                                  borderColor: sel ? theme.pillActiveBg : theme.glassBorder,
                                },
                              ]}
                              onPress={() => setPlanDayRangeIdx(idx)}
                            >
                              <Text
                                style={[
                                  styles.planRangePillText,
                                  { color: sel ? theme.pillActiveText : theme.textMuted },
                                ]}
                              >
                                {isTamil ? rng.labelTa : rng.labelEn}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </ScrollView>
                    )}

                    {/* Numbered Day Tiles Grid with Check Marks (like Bible chapters) */}
                    <View style={styles.planDayGrid}>
                      {visibleDays.map((reading) => {
                        const isDone = completedSet.has(reading.day);
                        const isFocusedDay = activeDayNum === reading.day;
                        return (
                          <TouchableOpacity
                            key={reading.day}
                            activeOpacity={0.75}
                            style={[
                              styles.planDayTile,
                              {
                                backgroundColor: isDone ? theme.primary : theme.glassInner,
                                borderColor: isFocusedDay && !isDone ? theme.primary : 'transparent',
                                borderWidth: isFocusedDay && !isDone ? 1.5 : 0,
                              },
                            ]}
                            onPress={() => {
                              setFocusedPlanDay((prev) => ({ ...prev, [plan.id]: reading.day }));
                              togglePlanDay(plan.id, reading.day);
                            }}
                          >
                            <Text
                              style={[
                                styles.planDayTileText,
                                { color: isDone ? '#090A0E' : theme.textLight },
                              ]}
                              numberOfLines={1}
                            >
                              {reading.day}
                            </Text>
                            {isDone && (
                              <Check size={8.5} strokeWidth={3.2} color="#090A0E" />
                            )}
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </GlassCard>
                );
              })}
            </View>
          )}

          {/* MODERN STRUCTURED NOTES TABLE UI */}
          {activeTab === 'Notes' && (
            <View style={styles.notesContainer}>
              <TouchableOpacity
                style={[styles.amberPillCta, { backgroundColor: theme.primary }]}
                onPress={handleOpenNewNote}
                activeOpacity={0.85}
              >
                <Plus size={15} color="#090A0E" />
                <Text style={styles.amberPillCtaText}>
                  {isTamil ? 'வசனக் குறிப்பு எழுதுக' : 'Add scripture note'}
                </Text>
              </TouchableOpacity>

              {filteredNotes.length > 0 ? (
                <GlassCard radius={18} noPadding>
                  {/* Table Header */}
                  <View style={[styles.notesTableHeader, { borderBottomColor: theme.glassBorder, backgroundColor: theme.glassInner }]}>
                    <Text style={[styles.tableColHead, { flex: 1.1, color: theme.textMuted }]}>
                      {isTamil ? 'வசனம்' : 'VERSE'}
                    </Text>
                    <Text style={[styles.tableColHead, { flex: 2.1, color: theme.textMuted }]}>
                      {isTamil ? 'குறிப்பு' : 'REFLECTION'}
                    </Text>
                    <Text style={[styles.tableColHead, { width: 48, textAlign: 'right', color: theme.textMuted }]}>
                      {isTamil ? 'செயல்' : 'ACT'}
                    </Text>
                  </View>

                  {filteredNotes.map((note, index) => {
                    const targetBook = bibleBooks.find((b) => b.id === note.bookId);
                    const isLast = index === filteredNotes.length - 1;
                    return (
                      <View
                        key={note.id}
                        style={[
                          styles.notesTableRow,
                          !isLast && { borderBottomWidth: 1, borderBottomColor: theme.glassBorder },
                        ]}
                      >
                        <TouchableOpacity
                          style={styles.tableRefCol}
                          onPress={() => {
                            if (targetBook) openBookReader(targetBook, note.chapter);
                          }}
                        >
                          <View
                            style={[
                              styles.tableAccentDot,
                              { backgroundColor: note.colorHighlight || theme.primary },
                            ]}
                          />
                          <Text style={[styles.tableRefText, { color: theme.primary }]} numberOfLines={2}>
                            {note.verseRefEn || note.verseRefTa}
                          </Text>
                        </TouchableOpacity>

                        <View style={styles.tableContentCol}>
                          {note.verseText ? (
                            <Text style={[styles.tableVerseSnippet, { color: theme.text }]} numberOfLines={2}>
                              "{note.verseText}"
                            </Text>
                          ) : null}
                          {note.noteText ? (
                            <Text style={[styles.tableNoteText, { color: theme.textMuted }]} numberOfLines={3}>
                              {note.noteText}
                            </Text>
                          ) : null}
                        </View>

                        <View style={styles.tableActionsCol}>
                          <TouchableOpacity
                            onPress={() => handleOpenEditNote(note)}
                            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                          >
                            <Edit3 size={13} color={theme.textLight} />
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => deleteVerseNote(note.id)}
                            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                          >
                            <Trash2 size={13} color={theme.textMuted} />
                          </TouchableOpacity>
                        </View>
                      </View>
                    );
                  })}
                </GlassCard>
              ) : (
                <GlassCard radius={18} contentStyle={{ padding: spacing.lg, alignItems: 'center', gap: 8 }}>
                  <StickyNote size={24} color={theme.primary} />
                  <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                    {isTamil
                      ? 'குறிப்புகள் எதுவும் இல்லை.'
                      : 'No verse notes yet. Tap above to add your first study note.'}
                  </Text>
                </GlassCard>
              )}
            </View>
          )}
        </ScrollView>
      )}

      {/* GLOBAL ADD/EDIT VERSE NOTE MODAL (ALL FIELDS + SAVE FIT TOGETHER WITHOUT SCROLLING) */}
      <Modal
        visible={showGlobalNoteModal}
        animationType="slide"
        transparent
        onRequestClose={() => {
          setShowGlobalNoteModal(false);
          setEditingNote(null);
        }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={[styles.chapterModalBackdrop, { backgroundColor: theme.modalBackdrop }]}
        >
          <View
            style={[
              styles.chapterModalCard,
              { backgroundColor: theme.glassSurfaceStrong, borderColor: theme.glassBorder },
            ]}
          >
            <View style={styles.chapterModalHeader}>
              <Text style={[styles.chapterModalBookName, { color: theme.text }]}>
                {editingNote
                  ? isTamil
                    ? 'குறிப்பைத் திருத்துக'
                    : 'Edit Scripture Note'
                  : isTamil
                    ? 'வசனக் குறிப்பு எழுதுக'
                    : 'Add Scripture Note'}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setShowGlobalNoteModal(false);
                  setEditingNote(null);
                }}
              >
                <X size={18} color={theme.textMuted} />
              </TouchableOpacity>
            </View>

            <View style={styles.noteCompactForm}>
              <View style={styles.refColorInlineRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.pickerLabel, { color: theme.textMuted }]}>
                    {isTamil ? 'வேத வசனம்:' : 'Reference:'}
                  </Text>
                  <TextInput
                    style={[
                      styles.referenceTextInput,
                      { backgroundColor: theme.glassInner, borderColor: theme.glassBorder, color: theme.text },
                    ]}
                    value={manualReferenceInput}
                    onChangeText={setManualReferenceInput}
                    placeholder="e.g. Genesis 1:1"
                    placeholderTextColor={theme.textMuted}
                  />
                </View>

                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={[styles.pickerLabel, { color: theme.textMuted }]}>
                    {isTamil ? 'நிறம்:' : 'Tag:'}
                  </Text>
                  <View style={styles.colorPickerRow}>
                    {['#D4823A', '#2EA87E', '#5EB6D9', '#9F86E0', '#F06A7E'].map((c) => (
                      <TouchableOpacity
                        key={c}
                        style={[
                          styles.colorDot,
                          { backgroundColor: c },
                          noteHighlightColor === c && styles.colorDotSelected,
                        ]}
                        onPress={() => setNoteHighlightColor(c)}
                      />
                    ))}
                  </View>
                </View>
              </View>

              <Text style={[styles.pickerLabel, { color: theme.textMuted }]}>
                {isTamil ? 'வசனம் (விருப்பமானது):' : 'Verse Text (Optional):'}
              </Text>
              <TextInput
                style={[
                  styles.verseTextInputArea,
                  { backgroundColor: theme.glassInner, borderColor: theme.glassBorder, color: theme.text },
                ]}
                placeholder={isTamil ? 'வசனத்தை தட்டச்சு செய்க...' : 'Type scripture verse text...'}
                placeholderTextColor={theme.textMuted}
                multiline
                numberOfLines={2}
                value={manualVerseText}
                onChangeText={setManualVerseText}
              />

              <Text style={[styles.pickerLabel, { color: theme.textMuted }]}>
                {isTamil ? 'தியானக் குறிப்பு:' : 'Study Note / Reflection:'}
              </Text>
              <TextInput
                style={[
                  styles.globalNoteArea,
                  { backgroundColor: theme.glassInner, borderColor: theme.glassBorder, color: theme.text },
                ]}
                placeholder={isTamil ? 'தியானக் குறிப்பை எழுதவும்...' : 'Type your personal notes...'}
                placeholderTextColor={theme.textMuted}
                multiline
                numberOfLines={3}
                value={noteBody}
                onChangeText={setNoteBody}
              />

              <TouchableOpacity
                style={[styles.amberPillCta, { backgroundColor: theme.primary }]}
                onPress={handleGlobalNoteSubmit}
              >
                <Check size={15} color="#090A0E" />
                <Text style={styles.amberPillCtaText}>
                  {editingNote ? (isTamil ? 'மாற்றங்களைச் சேமிக்க' : 'Update Note') : isTamil ? 'சேமிக்க' : 'Save Note'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <PlanDetailsModal
        visible={!!selectedPlanModalId}
        planId={selectedPlanModalId}
        onClose={() => setSelectedPlanModalId(null)}
      />

      <BibleReaderModal
        visible={readerVisible}
        onClose={() => setReaderVisible(false)}
        book={selectedBook}
        initialChapter={readerInitialChapter}
      />
    </GlassBackdrop>
  );
});

const styles = StyleSheet.create({
  topStickySection: {
    paddingHorizontal: spacing.lg,
    paddingTop: 4,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: 2,
    paddingBottom: 28,
  },
  progressSummaryCard: {
    padding: 13,
  },
  progressSummaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  progressPctBig: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  progressSubLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  otNtSplitRow: {
    flexDirection: 'row',
    gap: 8,
  },
  testamentMiniBox: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    alignItems: 'center',
  },
  testamentMiniTitle: {
    fontSize: 10,
    fontWeight: '600',
  },
  testamentMiniPct: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  overallTrack: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  overallFill: {
    height: '100%',
    borderRadius: 2,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  pillsRow: {
    gap: 6,
    alignItems: 'center',
  },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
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
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
  },
  booksStack: {
    gap: 8,
  },
  expandedBookHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8,
  },
  expandedBookTamil: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  expandedBookMeta: {
    fontSize: 11.5,
    marginTop: 2,
  },
  expandedQuickActions: {
    flexDirection: 'row',
    gap: 5,
  },
  miniActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
  },
  miniActionText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  chapterGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
  },
  chapterTile: {
    width: '9.0%',
    minWidth: 26,
    height: 29,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chapterTileText: {
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 14,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  collapsedBookContent: {
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  collapsedTopLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 7,
  },
  collapsedBookTamil: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  collapsedBookEn: {
    fontSize: 11.5,
    marginTop: 1,
  },
  collapsedRightMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bookCountPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  collapsedBookCount: {
    fontSize: 11,
    fontWeight: '700',
  },
  miniBookTrack: {
    height: 3,
    borderRadius: 1.5,
    overflow: 'hidden',
  },
  miniBookFill: {
    height: '100%',
    borderRadius: 1.5,
  },
  plansContainer: {
    gap: 10,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  planTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  planDesc: {
    fontSize: 11.5,
    marginTop: 2,
  },
  planPercentBig: {
    fontSize: 18,
    fontWeight: '800',
  },
  planReadingsList: {
    gap: 6,
  },
  planActiveBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  planRangeRow: {
    gap: 6,
    marginBottom: 10,
  },
  planRangePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
  },
  planRangePillText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  planDayGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
  },
  planDayTile: {
    width: '12.9%',
    minWidth: 36,
    height: 29,
    borderRadius: 7,
    flexDirection: 'row',
    gap: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planDayTileText: {
    fontSize: 10.5,
    fontWeight: '700',
    lineHeight: 13,
    textAlign: 'center',
    includeFontPadding: false,
  },
  planDayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 9,
    borderRadius: 12,
    borderWidth: 1,
  },
  planDayCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planDayNumber: {
    fontSize: 11,
    fontWeight: '700',
  },
  planPassageText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  smallTickCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notesContainer: {
    gap: 10,
  },
  amberPillCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 46,
    borderRadius: borderRadius.pill,
  },
  amberPillCtaText: {
    color: '#090A0E',
    fontSize: 13.5,
    fontWeight: '800',
  },
  notesTableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderBottomWidth: 1,
  },
  tableColHead: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  notesTableRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 10,
  },
  tableRefCol: {
    flex: 1.1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  tableAccentDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    marginTop: 4,
  },
  tableRefText: {
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
  tableContentCol: {
    flex: 2.1,
    gap: 2,
  },
  tableVerseSnippet: {
    fontSize: 12,
    fontStyle: 'italic',
    lineHeight: 16,
  },
  tableNoteText: {
    fontSize: 11.5,
    lineHeight: 16,
  },
  tableActionsCol: {
    width: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
    paddingTop: 2,
  },
  emptyText: {
    fontSize: 12.5,
    textAlign: 'center',
    lineHeight: 18,
  },
  chapterModalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  chapterModalCard: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  chapterModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  chapterModalBookName: {
    fontSize: 15.5,
    fontWeight: '800',
  },
  noteCompactForm: {
    gap: 6,
  },
  refColorInlineRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
  },
  pickerLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    marginBottom: 3,
  },
  referenceTextInput: {
    borderWidth: 1,
    borderRadius: borderRadius.md,
    paddingHorizontal: 11,
    paddingVertical: 7,
    fontSize: 12.5,
  },
  verseTextInputArea: {
    borderWidth: 1,
    borderRadius: borderRadius.md,
    paddingHorizontal: 11,
    paddingVertical: 7,
    fontSize: 12.5,
    minHeight: 44,
    maxHeight: 62,
    textAlignVertical: 'top',
  },
  colorPickerRow: {
    flexDirection: 'row',
    gap: 7,
    paddingVertical: 6,
  },
  colorDot: {
    width: 21,
    height: 21,
    borderRadius: 10.5,
  },
  colorDotSelected: {
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
  },
  globalNoteArea: {
    borderWidth: 1,
    borderRadius: borderRadius.md,
    paddingHorizontal: 11,
    paddingVertical: 7,
    fontSize: 12.5,
    minHeight: 62,
    maxHeight: 84,
    textAlignVertical: 'top',
    marginBottom: 4,
  },
});
