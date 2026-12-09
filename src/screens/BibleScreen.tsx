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
import { BibleReaderModal } from '../components/modals/BibleReaderModal';
import { BibleBook, VerseNote } from '../types/spiritual';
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
} from 'lucide-react-native';
import { spacing, borderRadius } from '../theme/spacing';

export const BibleScreen: React.FC = React.memo(() => {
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
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [expandedBookId, setExpandedBookId] = useState<string>('GEN');

  const [selectedBook, setSelectedBook] = useState<BibleBook | null>(null);
  const [readerVisible, setReaderVisible] = useState(false);
  const [readerInitialChapter, setReaderInitialChapter] = useState(1);

  const [showGlobalNoteModal, setShowGlobalNoteModal] = useState(false);
  const [editingNote, setEditingNote] = useState<VerseNote | null>(null);
  const [manualReferenceInput, setManualReferenceInput] = useState('Genesis 1:1');
  const [manualVerseText, setManualVerseText] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [noteHighlightColor, setNoteHighlightColor] = useState('#F5A623');

  const handleOpenEditNote = (note: VerseNote) => {
    setEditingNote(note);
    setManualReferenceInput(note.verseRefEn || note.verseRefTa || 'Genesis 1:1');
    setManualVerseText(note.verseText || '');
    setNoteBody(note.noteText || '');
    setNoteHighlightColor(note.colorHighlight || '#F5A623');
    setShowGlobalNoteModal(true);
  };

  const handleOpenNewNote = () => {
    setEditingNote(null);
    setManualReferenceInput('Genesis 1:1');
    setManualVerseText('');
    setNoteBody('');
    setNoteHighlightColor('#F5A623');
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

  const openBookReader = (book: BibleBook, chapter: number = 1) => {
    setSelectedBook(book);
    setReaderInitialChapter(chapter);
    setTimeout(() => {
      setReaderVisible(true);
    }, 60);
  };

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
    ? `${bibleProgress?.readChaptersCount || 0} / ${bibleProgress?.totalChapters || 1189} அதிகாரங்கள். பழைய ${bibleProgress?.otPercentage || 0}%, புதிய ${bibleProgress?.ntPercentage || 0}%.`
    : `${bibleProgress?.readChaptersCount || 0} of ${bibleProgress?.totalChapters || 1189} chapters read. Old ${bibleProgress?.otPercentage || 0}%, New ${bibleProgress?.ntPercentage || 0}%.`;

  return (
    <GlassBackdrop>
      <Header title={isTamil ? 'வேதாகமம்' : 'Bible'} subtitle={subtitleText} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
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
                  onPress={() => {
                    setActiveTab(t.key);
                    if (t.key === 'OT') setExpandedBookId('GEN');
                    if (t.key === 'NT') setExpandedBookId('MAT');
                  }}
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

        {/* BIBLE BOOKS (OT / NT) WITH INLINE EXPANDABLE CHAPTER GRID (Screenshot 1) */}
        {(activeTab === 'OT' || activeTab === 'NT') && (
          <View style={styles.booksStack}>
            {filteredBooks.map((book) => {
              const readCount = book.readChapters?.length || 0;
              const isExpanded = expandedBookId === book.id || Boolean(searchQuery.trim());
              const isAllRead = readCount === book.totalChapters && book.totalChapters > 0;

              if (isExpanded) {
                return (
                  <GlassCard
                    key={book.id}
                    elevated
                    radius={22}
                    style={{ marginBottom: 2 }}
                    contentStyle={{ padding: spacing.lg }}
                  >
                    <TouchableOpacity
                      style={styles.expandedBookHeader}
                      onPress={() => setExpandedBookId(expandedBookId === book.id ? '' : book.id)}
                      activeOpacity={0.8}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.expandedBookTamil, { color: theme.text }]}>
                          {book.nameTa}
                        </Text>
                        <Text style={[styles.expandedBookMeta, { color: theme.textMuted }]}>
                          {book.nameEn}, {readCount} of {book.totalChapters} {isTamil ? 'அதிகாரங்கள்' : 'chapters'}
                        </Text>
                      </View>

                      <View style={styles.expandedQuickActions}>
                        <TouchableOpacity
                          style={[
                            styles.miniActionPill,
                            { backgroundColor: theme.glassInner, borderColor: theme.glassBorder },
                          ]}
                          onPress={() => markAllChaptersRead(book.id, !isAllRead)}
                        >
                          <CheckCheck size={12} color={isAllRead ? theme.primary : theme.textLight} />
                          <Text style={[styles.miniActionText, { color: theme.textLight }]}>
                            {isAllRead ? (isTamil ? 'அழி' : 'Reset') : isTamil ? 'அனைத்து' : 'All'}
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[
                            styles.miniActionPill,
                            { backgroundColor: theme.glassInner, borderColor: theme.glassBorder },
                          ]}
                          onPress={() => openBookReader(book, 1)}
                        >
                          <BookOpen size={12} color={theme.primary} />
                          <Text style={[styles.miniActionText, { color: theme.primary }]}>
                            {isTamil ? 'குறிப்பு' : 'Notes'}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </TouchableOpacity>

                    {/* 10-Column Chapter Tiles Grid (Screenshot 1) */}
                    <View style={styles.chapterGrid}>
                      {Array.from({ length: book.totalChapters }, (_, i) => i + 1).map((ch) => {
                        const isRead = book.readChapters?.includes(ch);
                        return (
                          <TouchableOpacity
                            key={ch}
                            activeOpacity={0.75}
                            style={[
                              styles.chapterTile,
                              {
                                backgroundColor: isRead ? theme.primary : theme.glassInner,
                              },
                            ]}
                            onPress={() => toggleChapterRead(book.id, ch)}
                            onLongPress={() => openBookReader(book, ch)}
                          >
                            <Text
                              style={[
                                styles.chapterTileText,
                                { color: isRead ? '#090C12' : theme.textLight },
                              ]}
                            >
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
                  key={book.id}
                  radius={20}
                  onPress={() => setExpandedBookId(book.id)}
                  activeOpacity={0.78}
                  contentStyle={styles.collapsedBookContent}
                >
                  <View style={{ flex: 1, paddingRight: 12 }}>
                    <Text style={[styles.collapsedBookTamil, { color: theme.text }]}>
                      {book.nameTa}
                    </Text>
                    <Text style={[styles.collapsedBookEn, { color: theme.textMuted }]}>
                      {book.nameEn}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.collapsedBookCount,
                      { color: isAllRead ? theme.primary : theme.textMuted },
                    ]}
                  >
                    {readCount} of {book.totalChapters}
                  </Text>
                </GlassCard>
              );
            })}
          </View>
        )}

        {/* GUIDED READING PLANS */}
        {activeTab === 'Plans' && (
          <View style={styles.plansContainer}>
            {readingPlans.map((plan) => {
              const completedCount = plan.completedDays?.length || 0;
              const planPercent = Math.round((completedCount / plan.daysTotal) * 100);

              return (
                <GlassCard key={plan.id} radius={22} contentStyle={{ padding: spacing.lg }}>
                  <View style={styles.planHeader}>
                    <View style={{ flex: 1, paddingRight: 12 }}>
                      <Text style={[styles.planTitle, { color: theme.text }]}>
                        {isTamil ? plan.titleTa : plan.titleEn}
                      </Text>
                      <Text style={[styles.planDesc, { color: theme.textMuted }]}>
                        {isTamil ? plan.descriptionTa : plan.descriptionEn}
                      </Text>
                    </View>
                    <Text style={[styles.planPercentBig, { color: theme.primary }]}>{planPercent}%</Text>
                  </View>

                  <View style={styles.planReadingsList}>
                    {plan.dailyReadings.slice(0, 6).map((reading) => {
                      const isDone = plan.completedDays?.includes(reading.day);
                      return (
                        <TouchableOpacity
                          key={reading.day}
                          style={[
                            styles.planDayRow,
                            {
                              backgroundColor: theme.glassInner,
                              borderColor: isDone ? theme.primary + '55' : 'transparent',
                            },
                          ]}
                          onPress={() => togglePlanDay(plan.id, reading.day)}
                        >
                          <View
                            style={[
                              styles.planDayCircle,
                              {
                                backgroundColor: isDone ? theme.primary : 'transparent',
                                borderColor: isDone ? theme.primary : theme.glassBorder,
                              },
                            ]}
                          >
                            <Text style={[styles.planDayNumber, { color: isDone ? '#090C12' : theme.text }]}>
                              {reading.day}
                            </Text>
                          </View>

                          <Text
                            style={[
                              styles.planPassageText,
                              {
                                flex: 1,
                                color: isDone ? theme.textMuted : theme.text,
                                textDecorationLine: isDone ? 'line-through' : 'none',
                              },
                            ]}
                          >
                            {isTamil ? reading.passageTa : reading.passageEn}
                          </Text>

                          <View
                            style={[
                              styles.circleCheck,
                              {
                                borderColor: theme.primary,
                                backgroundColor: isDone ? theme.primary : 'transparent',
                              },
                            ]}
                          >
                            {isDone && <Check size={12} strokeWidth={3} color="#090C12" />}
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </GlassCard>
              );
            })}
          </View>
        )}

        {/* VERSE NOTES ARCHIVE */}
        {activeTab === 'Notes' && (
          <View style={styles.notesContainer}>
            <TouchableOpacity
              style={[styles.amberPillCta, { backgroundColor: theme.primary }]}
              onPress={handleOpenNewNote}
              activeOpacity={0.85}
            >
              <Plus size={16} color="#090C12" />
              <Text style={styles.amberPillCtaText}>
                {isTamil ? 'வசனக் குறிப்பு எழுதுக' : 'Add scripture note'}
              </Text>
            </TouchableOpacity>

            {filteredNotes.length > 0 ? (
              filteredNotes.map((note) => {
                const targetBook = bibleBooks.find((b) => b.id === note.bookId);
                return (
                  <GlassCard
                    key={note.id}
                    radius={20}
                    accentColor={note.colorHighlight || theme.primary}
                    contentStyle={{ padding: spacing.lg }}
                  >
                    <View style={styles.noteCardHeader}>
                      <TouchableOpacity
                        onPress={() => {
                          if (targetBook) openBookReader(targetBook, note.chapter);
                        }}
                      >
                        <Text style={[styles.noteRefText, { color: theme.primary }]}>
                          {note.verseRefEn || note.verseRefTa}
                        </Text>
                      </TouchableOpacity>

                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                        <TouchableOpacity onPress={() => handleOpenEditNote(note)}>
                          <Edit3 size={15} color={theme.textLight} />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => deleteVerseNote(note.id)}>
                          <Trash2 size={14} color={theme.textMuted} />
                        </TouchableOpacity>
                      </View>
                    </View>

                    {note.verseText ? (
                      <Text style={[styles.noteVerseQuote, { color: theme.text }]}>
                        {note.verseText}
                      </Text>
                    ) : null}

                    {note.noteText ? (
                      <Text style={[styles.noteBodyText, { color: theme.textMuted }]}>
                        {note.noteText}
                      </Text>
                    ) : null}
                  </GlassCard>
                );
              })
            ) : (
              <GlassCard radius={20} contentStyle={{ padding: spacing.xl, alignItems: 'center', gap: 8 }}>
                <StickyNote size={28} color={theme.primary} />
                <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                  {isTamil
                    ? 'குறிப்புகள் எதுவும் இல்லை.'
                    : 'No verse notes yet. Tap above to add your first study reflection.'}
                </Text>
              </GlassCard>
            )}
          </View>
        )}
      </ScrollView>

      {/* GLOBAL ADD/EDIT VERSE NOTE MODAL */}
      <Modal
        visible={showGlobalNoteModal}
        animationType="slide"
        transparent
        onRequestClose={() => {
          setShowGlobalNoteModal(false);
          setEditingNote(null);
        }}
      >
        <View style={[styles.chapterModalBackdrop, { backgroundColor: theme.modalBackdrop }]}>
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

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: '85%' }}>
              <Text style={[styles.pickerLabel, { color: theme.textMuted }]}>
                {isTamil ? 'வேத வசனக் குறிப்பு:' : 'Scripture Reference:'}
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
                autoFocus={!editingNote}
              />

              <Text style={[styles.pickerLabel, { color: theme.textMuted }]}>
                {isTamil ? 'வேத வசனம் (விருப்பமானது):' : 'Scripture Verse Text (Optional):'}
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
                {isTamil ? 'வண்ணக் குறிப்பான்:' : 'Highlight Color:'}
              </Text>
              <View style={styles.colorPickerRow}>
                {['#F5A623', '#10B981', '#38BDF8', '#A78BFA', '#FB7185'].map((c) => (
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
                numberOfLines={4}
                value={noteBody}
                onChangeText={setNoteBody}
              />

              <TouchableOpacity
                style={[styles.amberPillCta, { backgroundColor: theme.primary, marginTop: 4 }]}
                onPress={handleGlobalNoteSubmit}
              >
                <Check size={16} color="#090C12" />
                <Text style={styles.amberPillCtaText}>
                  {editingNote ? (isTamil ? 'மாற்றங்களைச் சேமிக்க' : 'Update Note') : isTamil ? 'சேமிக்க' : 'Save Note'}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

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
  scrollContent: {
    paddingHorizontal: spacing.lg + 2,
    paddingTop: spacing.xs,
    paddingBottom: 112,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.md,
  },
  pillsRow: {
    gap: 8,
    alignItems: 'center',
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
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
  booksStack: {
    gap: 10,
  },
  expandedBookHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    gap: 10,
  },
  expandedBookTamil: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  expandedBookMeta: {
    fontSize: 13,
    marginTop: 2,
  },
  expandedQuickActions: {
    flexDirection: 'row',
    gap: 6,
  },
  miniActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
  },
  miniActionText: {
    fontSize: 11,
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
    aspectRatio: 1.05,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chapterTileText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  collapsedBookContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: 15,
  },
  collapsedBookTamil: {
    fontSize: 16.5,
    fontWeight: '700',
  },
  collapsedBookEn: {
    fontSize: 12.5,
    marginTop: 2,
  },
  collapsedBookCount: {
    fontSize: 13,
    fontWeight: '500',
  },
  plansContainer: {
    gap: 12,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  planTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  planDesc: {
    fontSize: 12.5,
    marginTop: 2,
  },
  planPercentBig: {
    fontSize: 22,
    fontWeight: '800',
  },
  planReadingsList: {
    gap: 8,
  },
  planDayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  planDayCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planDayNumber: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  planPassageText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  circleCheck: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notesContainer: {
    gap: 12,
  },
  amberPillCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 52,
    borderRadius: borderRadius.pill,
  },
  amberPillCtaText: {
    color: '#090C12',
    fontSize: 14.5,
    fontWeight: '800',
  },
  noteCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  noteRefText: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  noteVerseQuote: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 6,
  },
  noteBodyText: {
    fontSize: 13,
    lineHeight: 19,
  },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  chapterModalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  chapterModalCard: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    padding: spacing.lg + 2,
    maxHeight: '85%',
  },
  chapterModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  chapterModalBookName: {
    fontSize: 18,
    fontWeight: '800',
  },
  pickerLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    marginBottom: 6,
    marginTop: 6,
  },
  referenceTextInput: {
    borderWidth: 1,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    fontSize: 13.5,
    marginBottom: 6,
  },
  verseTextInputArea: {
    borderWidth: 1,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    fontSize: 13.5,
    minHeight: 56,
    textAlignVertical: 'top',
    marginBottom: 6,
  },
  colorPickerRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
  },
  colorDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
  },
  colorDotSelected: {
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
  },
  globalNoteArea: {
    borderWidth: 1,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    fontSize: 13.5,
    minHeight: 88,
    textAlignVertical: 'top',
    marginBottom: spacing.md,
  },
});
