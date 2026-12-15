import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  FlatList,
  TextInput,
  Share,
  Platform,
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { DAILY_VERSES, getVerseIndexForDate } from '../../data/dailyVerses';
import { VerseOfTheDay } from '../../types/spiritual';
import { ColorPalette } from '../../theme/colors';
import { SwipeBackView } from '../common/SwipeBackView';
import { X, Search, Share2, Calendar } from 'lucide-react-native';
import { spacing, borderRadius } from '../../theme/spacing';
import { typography } from '../../theme/typography';

interface PreviousVersesModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectVerse: (index: number) => void;
}

interface ArchiveEntry {
  key: string;
  offsetDays: number;
  originalIndex: number;
  dateString: string;
  searchDate: string;
  verse: VerseOfTheDay;
}

const ARCHIVE_DAYS = 365;

const ArchiveVerseCard = React.memo<{
  entry: ArchiveEntry;
  isTamil: boolean;
  theme: ColorPalette;
  onSelect: (index: number) => void;
  onShare: (verse: VerseOfTheDay) => void;
}>(({ entry, isTamil, theme, onSelect, onShare }) => {
  const { verse } = entry;
  return (
    <TouchableOpacity
      style={[
        styles.verseItemCard,
        {
          backgroundColor: theme.cardAlt,
          borderColor: entry.offsetDays === 0 ? theme.primary : theme.cardBorder,
        },
      ]}
      onPress={() => onSelect(entry.originalIndex)}
      activeOpacity={0.82}
    >
      <View style={styles.verseCardTop}>
        <View style={[styles.dateBadge, { backgroundColor: theme.primary + '20' }]}>
          <Calendar size={11} color={theme.primary} />
          <Text style={[styles.dateBadgeText, { color: theme.primary }]}>
            {entry.dateString}
          </Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 }}>
          <View style={[styles.themeBadge, { backgroundColor: theme.card }]}>
            <Text style={[styles.themeBadgeText, { color: theme.textMuted }]} numberOfLines={1}>
              {isTamil ? verse.themeTa : verse.theme}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => onShare(verse)}
            style={styles.shareBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Share2 size={13} color={theme.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Primary Verse */}
      <Text
        style={[
          styles.verseTextPrimary,
          {
            color: theme.text,
            fontFamily: isTamil ? typography.tamilFont : typography.fontFamily,
          },
        ]}
      >
        {isTamil ? verse.textTa : verse.textEn}
      </Text>
      <Text
        style={[
          styles.verseRefPrimary,
          {
            color: theme.primary,
            fontFamily: isTamil ? typography.tamilFont : typography.fontFamily,
          },
        ]}
      >
        {isTamil ? `${verse.referenceTa} (TAOVBSI)` : `${verse.referenceEn} (NIV)`}
      </Text>

      {/* Parallel Verse */}
      <View style={[styles.divider, { borderColor: theme.cardBorder }]}>
        <Text
          style={[
            styles.verseTextSecondary,
            {
              color: theme.textLight,
              fontFamily: !isTamil ? typography.tamilFont : typography.fontFamily,
            },
          ]}
        >
          {isTamil ? verse.textEn : verse.textTa}
        </Text>
        <Text style={[styles.verseRefSecondary, { color: theme.primaryLight }]}>
          {isTamil ? `${verse.referenceEn} (NIV)` : `${verse.referenceTa} (TAOVBSI)`}
        </Text>
      </View>

      {/* Insight */}
      <View style={[styles.devotionalBox, { backgroundColor: theme.card }]}>
        <Text style={[styles.devotionalLabel, { color: theme.primary }]}>
          {isTamil ? 'தியானம்:' : 'Insight:'}
        </Text>
        <Text style={[styles.devotionalText, { color: theme.textMuted }]}>
          {isTamil ? verse.reflectionTa : verse.reflectionEn}
        </Text>
      </View>
    </TouchableOpacity>
  );
});

export const PreviousVersesModal: React.FC<PreviousVersesModalProps> = ({
  visible,
  onClose,
  onSelectVerse,
}) => {
  if (!visible) return null;
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <SwipeBackView onSwipeBack={onClose}>
        <PreviousVersesContent onClose={onClose} onSelectVerse={onSelectVerse} />
      </SwipeBackView>
    </Modal>
  );
};

const PreviousVersesContent: React.FC<Omit<PreviousVersesModalProps, 'visible'>> = ({
  onClose,
  onSelectVerse,
}) => {
  const { theme, settings } = useApp();
  const isTamil = settings.displayLanguage === 'ta';
  const [searchQuery, setSearchQuery] = useState('');

  // Full 365-day (1 year) deterministic archive aligned 100% with HomeScreen's Today verse
  const allArchiveEntries = useMemo<ArchiveEntry[]>(() => {
    const base = new Date();
    const list: ArchiveEntry[] = [];
    const locale = isTamil ? 'ta-IN' : 'en-US';

    for (let offset = 0; offset < ARCHIVE_DAYS; offset++) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() - offset);
      const originalIndex = getVerseIndexForDate(d);
      const verse = DAILY_VERSES[originalIndex] || DAILY_VERSES[0];
      const formatted = d.toLocaleDateString(locale, {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
      const dateString =
        offset === 0
          ? isTamil
            ? `இன்று · ${formatted}`
            : `Today · ${formatted}`
          : offset === 1
            ? isTamil
              ? `நேற்று · ${formatted}`
              : `Yesterday · ${formatted}`
            : formatted;

      list.push({
        key: `arch-${offset}-${verse.id}`,
        offsetDays: offset,
        originalIndex,
        dateString,
        searchDate: formatted.toLowerCase(),
        verse,
      });
    }
    return list;
  }, [isTamil]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allArchiveEntries;
    return allArchiveEntries.filter(({ verse, dateString, searchDate }) => {
      return (
        verse.referenceEn.toLowerCase().includes(q) ||
        verse.referenceTa.toLowerCase().includes(q) ||
        verse.textEn.toLowerCase().includes(q) ||
        verse.textTa.toLowerCase().includes(q) ||
        verse.theme.toLowerCase().includes(q) ||
        verse.themeTa.toLowerCase().includes(q) ||
        dateString.toLowerCase().includes(q) ||
        searchDate.includes(q)
      );
    });
  }, [allArchiveEntries, searchQuery]);

  const handleShare = useCallback(async (verse: VerseOfTheDay) => {
    try {
      const shareText = `Scripture Verse (Abide+ App):\n\n"${verse.textEn}"\n${verse.referenceEn} (NIV)\n\n"${verse.textTa}"\n${verse.referenceTa} (TAOVBSI)\n\nInsight: ${verse.reflectionEn}`;
      await Share.share({ message: shareText });
    } catch (e) {
      console.error(e);
    }
  }, []);

  const handleSelect = useCallback(
    (idx: number) => {
      onSelectVerse(idx);
      onClose();
    },
    [onSelectVerse, onClose]
  );

  const renderItem = useCallback(
    ({ item }: { item: ArchiveEntry }) => (
      <ArchiveVerseCard
        entry={item}
        isTamil={isTamil}
        theme={theme}
        onSelect={handleSelect}
        onShare={handleShare}
      />
    ),
    [isTamil, theme, handleSelect, handleShare]
  );

  return (
    <View style={[styles.backdrop, { backgroundColor: theme.modalBackdrop }]}>
      <View
        style={[
          styles.modalCard,
          { backgroundColor: theme.glassSurfaceStrong, borderColor: theme.glassBorder },
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={[styles.headerTitle, { color: theme.text }]}>
              {isTamil ? '1 வருட வேத வசனத் தொகுப்பு' : '365-Day Scripture Archive'}
            </Text>
            <Text style={[styles.headerSub, { color: theme.primary }]}>
              {isTamil
                ? `${ARCHIVE_DAYS} நாட்கள் · தேதி வாரியான தியானம்`
                : `Full 1-year daily archive (${ARCHIVE_DAYS} days)`}
            </Text>
          </View>

          <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: theme.cardAlt }]}>
            <X size={16} color={theme.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={[styles.searchBar, { backgroundColor: theme.cardAlt, borderColor: theme.cardBorder }]}>
          <Search size={14} color={theme.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder={
              isTamil ? 'தேதி, வசனம் அல்லது கருத்தைத் தேடுக...' : 'Search by date, reference, theme...'
            }
            placeholderTextColor={theme.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <X size={13} color={theme.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {/* Virtualized 365-Day Verses List */}
        <FlatList
          data={filteredEntries}
          keyExtractor={(item) => item.key}
          renderItem={renderItem}
          contentContainerStyle={styles.versesList}
          showsVerticalScrollIndicator={false}
          initialNumToRender={8}
          maxToRenderPerBatch={10}
          windowSize={6}
          removeClippedSubviews={Platform.OS === 'android'}
          ListEmptyComponent={
            <View style={{ paddingVertical: 32, alignItems: 'center' }}>
              <Text style={{ color: theme.textMuted, fontSize: 13 }}>
                {isTamil ? 'பொருத்தமான வசனங்கள் இல்லை.' : 'No verses found matching your search.'}
              </Text>
            </View>
          }
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 0,
    maxHeight: '90%',
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  headerSub: {
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    marginBottom: spacing.md,
  },
  searchInput: {
    flex: 1,
    fontSize: 12.5,
    padding: 0,
  },
  versesList: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  verseItemCard: {
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: 8,
  },
  verseCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  dateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  dateBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  themeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    maxWidth: 150,
  },
  themeBadgeText: {
    fontSize: 9.5,
    fontWeight: '700',
  },
  shareBtn: {
    padding: 4,
  },
  verseTextPrimary: {
    fontSize: 13.5,
    fontWeight: '700',
    lineHeight: 21,
  },
  verseRefPrimary: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  divider: {
    borderTopWidth: 1,
    paddingTop: 6,
    marginTop: 2,
  },
  verseTextSecondary: {
    fontSize: 12,
    lineHeight: 18,
  },
  verseRefSecondary: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
  devotionalBox: {
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    marginTop: 2,
  },
  devotionalLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    marginBottom: 2,
  },
  devotionalText: {
    fontSize: 11.5,
    lineHeight: 16,
  },
});
