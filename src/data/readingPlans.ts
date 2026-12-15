import { ReadingPlan } from '../types/spiritual';
import { ALL_BIBLE_BOOKS } from './bibleBooks';

interface ChapterSlot {
  bookEn: string;
  bookTa: string;
  ch: number;
}

const ALL_CHAPTER_SLOTS: ChapterSlot[] = (() => {
  const slots: ChapterSlot[] = [];
  for (const book of ALL_BIBLE_BOOKS) {
    for (let ch = 1; ch <= book.totalChapters; ch++) {
      slots.push({ bookEn: book.nameEn, bookTa: book.nameTa, ch });
    }
  }
  return slots;
})();

const formatChapterSpan = (slice: ChapterSlot[], useTamil: boolean): string => {
  if (slice.length === 0) return '';
  const groups: { book: string; start: number; end: number }[] = [];

  for (const item of slice) {
    const book = useTamil ? item.bookTa : item.bookEn;
    const last = groups[groups.length - 1];
    if (last && last.book === book && item.ch === last.end + 1) {
      last.end = item.ch;
    } else {
      groups.push({ book, start: item.ch, end: item.ch });
    }
  }

  return groups
    .map((g) => (g.start === g.end ? `${g.book} ${g.start}` : `${g.book} ${g.start}-${g.end}`))
    .join(' · ');
};

/**
 * Evenly distributes all 1,189 Bible chapters (Genesis 1 to Revelation 22)
 * across `totalDays` (e.g. 365 days for 1 Year, 180 days for 6 Months).
 */
const buildFullBibleReadings = (totalDays: number) => {
  const totalChapters = ALL_CHAPTER_SLOTS.length; // 1189
  return Array.from({ length: totalDays }, (_, idx) => {
    const day = idx + 1;
    const startIdx = Math.floor((idx * totalChapters) / totalDays);
    const endIdx = Math.floor(((idx + 1) * totalChapters) / totalDays);
    const slice = ALL_CHAPTER_SLOTS.slice(startIdx, endIdx);
    const first = slice[0];

    return {
      day,
      passageEn: formatChapterSpan(slice, false),
      passageTa: formatChapterSpan(slice, true),
      focusVerseEn: first ? `${first.bookEn} ${first.ch}:1` : undefined,
      focusVerseTa: first ? `${first.bookTa} ${first.ch}:1` : undefined,
    };
  });
};

export const READING_PLANS: ReadingPlan[] = [
  {
    id: 'plan-1year-full',
    titleEn: '1 Year Full Bible Plan (365 Days)',
    titleTa: '1 வருட முழு வேதாகமத் திட்டம் (365 நாட்கள்)',
    descriptionEn: 'Read all 66 books & 1,189 chapters from Genesis to Revelation in 1 year (~3-4 chapters daily).',
    descriptionTa: 'ஆதியாகமம் முதல் வெளிப்படுத்தல் வரை 66 புத்தகங்களையும் (1,189 அதிகாரங்கள்) 1 வருடத்தில் முழுமையாக வாசிக்கும் திட்டம்.',
    daysTotal: 365,
    currentDay: 1,
    completedDays: [],
    category: 'Annual',
    dailyReadings: buildFullBibleReadings(365),
  },
  {
    id: 'plan-6month-full',
    titleEn: '6 Months Full Bible Plan (180 Days)',
    titleTa: '6 மாத முழு வேதாகமத் திட்டம் (180 நாட்கள்)',
    descriptionEn: 'Complete the entire 1,189 chapters of Scripture in 6 months (~6-7 chapters daily).',
    descriptionTa: 'முழு வேதாகமத்தின் 1,189 அதிகாரங்களையும் 6 மாதங்களில் (நாளொன்றுக்கு 6-7 அதிகாரங்கள்) வாசித்து முடிக்கும் தீவிர திட்டம்.',
    daysTotal: 180,
    currentDay: 1,
    completedDays: [],
    category: 'Annual',
    dailyReadings: buildFullBibleReadings(180),
  },
  {
    id: 'plan-john',
    titleEn: 'Gospel of John (21 Days)',
    titleTa: 'யோவான் நற்செய்தி (21 நாட்கள்)',
    descriptionEn: 'Discover the heart, miracles, and deity of Jesus Christ in the beloved Gospel of John.',
    descriptionTa: 'இயேசு கிறிஸ்துவின் அன்பையும், அற்புதங்களையும், தெய்வீகத்தையும் யோவான் நற்செய்தி வழியே அறிந்து கொள்ளுங்கள்.',
    daysTotal: 21,
    currentDay: 1,
    completedDays: [],
    category: 'Gospels',
    dailyReadings: [
      { day: 1, passageEn: 'John 1:1-51', passageTa: 'யோவான் 1:1-51', focusVerseEn: 'John 1:14', focusVerseTa: 'யோவான் 1:14' },
      { day: 2, passageEn: 'John 2:1-25', passageTa: 'யோவான் 2:1-25', focusVerseEn: 'John 2:11', focusVerseTa: 'யோவான் 2:11' },
      { day: 3, passageEn: 'John 3:1-36', passageTa: 'யோவான் 3:1-36', focusVerseEn: 'John 3:16', focusVerseTa: 'யோவான் 3:16' },
      { day: 4, passageEn: 'John 4:1-54', passageTa: 'யோவான் 4:1-54', focusVerseEn: 'John 4:24', focusVerseTa: 'யோவான் 4:24' },
      { day: 5, passageEn: 'John 5:1-47', passageTa: 'யோவான் 5:1-47', focusVerseEn: 'John 5:24', focusVerseTa: 'யோவான் 5:24' },
      { day: 6, passageEn: 'John 6:1-71', passageTa: 'யோவான் 6:1-71', focusVerseEn: 'John 6:35', focusVerseTa: 'யோவான் 6:35' },
      { day: 7, passageEn: 'John 7:1-53', passageTa: 'யோவான் 7:1-53', focusVerseEn: 'John 7:37-38', focusVerseTa: 'யோவான் 7:37-38' },
      { day: 8, passageEn: 'John 8:1-59', passageTa: 'யோவான் 8:1-59', focusVerseEn: 'John 8:12', focusVerseTa: 'யோவான் 8:12' },
      { day: 9, passageEn: 'John 9:1-41', passageTa: 'யோவான் 9:1-41', focusVerseEn: 'John 9:25', focusVerseTa: 'யோவான் 9:25' },
      { day: 10, passageEn: 'John 10:1-42', passageTa: 'யோவான் 10:1-42', focusVerseEn: 'John 10:10', focusVerseTa: 'யோவான் 10:10' },
      { day: 11, passageEn: 'John 11:1-57', passageTa: 'யோவான் 11:1-57', focusVerseEn: 'John 11:25', focusVerseTa: 'யோவான் 11:25' },
      { day: 12, passageEn: 'John 12:1-50', passageTa: 'யோவான் 12:1-50', focusVerseEn: 'John 12:26', focusVerseTa: 'யோவான் 12:26' },
      { day: 13, passageEn: 'John 13:1-38', passageTa: 'யோவான் 13:1-38', focusVerseEn: 'John 13:34-35', focusVerseTa: 'யோவான் 13:34-35' },
      { day: 14, passageEn: 'John 14:1-31', passageTa: 'யோவான் 14:1-31', focusVerseEn: 'John 14:6', focusVerseTa: 'யோவான் 14:6' },
      { day: 15, passageEn: 'John 15:1-27', passageTa: 'யோவான் 15:1-27', focusVerseEn: 'John 15:5', focusVerseTa: 'யோவான் 15:5' },
      { day: 16, passageEn: 'John 16:1-33', passageTa: 'யோவான் 16:1-33', focusVerseEn: 'John 16:33', focusVerseTa: 'யோவான் 16:33' },
      { day: 17, passageEn: 'John 17:1-26', passageTa: 'யோவான் 17:1-26', focusVerseEn: 'John 17:3', focusVerseTa: 'யோவான் 17:3' },
      { day: 18, passageEn: 'John 18:1-40', passageTa: 'யோவான் 18:1-40', focusVerseEn: 'John 18:37', focusVerseTa: 'யோவான் 18:37' },
      { day: 19, passageEn: 'John 19:1-42', passageTa: 'யோவான் 19:1-42', focusVerseEn: 'John 19:30', focusVerseTa: 'யோவான் 19:30' },
      { day: 20, passageEn: 'John 20:1-31', passageTa: 'யோவான் 20:1-31', focusVerseEn: 'John 20:29', focusVerseTa: 'யோவான் 20:29' },
      { day: 21, passageEn: 'John 21:1-25', passageTa: 'யோவான் 21:1-25', focusVerseEn: 'John 21:17', focusVerseTa: 'யோவான் 21:17' },
    ],
  },
  {
    id: 'plan-wisdom',
    titleEn: 'Proverbs of Wisdom (31 Days)',
    titleTa: 'நீதிமொழிகள் ஞானம் (31 நாட்கள்)',
    descriptionEn: 'One chapter of practical biblical wisdom each day for decisions, finance, speech, and righteousness.',
    descriptionTa: 'வாழ்க்கை, நிதி, நல்வாழ்வு, பேச்சு மற்றும் நேர்மைக்கான தெய்வீக ஞானத்தின் 31 நாட்கள் பயணம்.',
    daysTotal: 31,
    currentDay: 1,
    completedDays: [],
    category: 'Wisdom',
    dailyReadings: Array.from({ length: 31 }, (_, i) => ({
      day: i + 1,
      passageEn: `Proverbs ${i + 1}`,
      passageTa: `நீதிமொழிகள் ${i + 1}`,
    })),
  },
  {
    id: 'plan-stewardship',
    titleEn: 'Biblical Stewardship & Provision (7 Days)',
    titleTa: 'விவிலிய காரியஸ்தமும் பராமரிப்பும் (7 நாட்கள்)',
    descriptionEn: 'Understand God’s perspective on money, faithful tithing, generous giving, and abundance.',
    descriptionTa: 'பணம், உண்மையுள்ள தசமபாகம், தாராள மனப்பான்மை மற்றும் தேவ பராமரிப்பைக் குறித்த 7 நாள் வேதாகமப் படிப்பு.',
    daysTotal: 7,
    currentDay: 1,
    completedDays: [],
    category: 'DeepStudy',
    dailyReadings: [
      { day: 1, passageEn: 'Malachi 3:8-12', passageTa: 'மல்கியா 3:8-12', focusVerseEn: 'Malachi 3:10', focusVerseTa: 'மல்கியா 3:10' },
      { day: 2, passageEn: '2 Corinthians 9:6-15', passageTa: '2 கொரிந்தியர் 9:6-15', focusVerseEn: '2 Corinthians 9:7', focusVerseTa: '2 கொரிந்தியர் 9:7' },
      { day: 3, passageEn: 'Matthew 6:19-34', passageTa: 'மத்தேயு 6:19-34', focusVerseEn: 'Matthew 6:33', focusVerseTa: 'மத்தேயு 6:33' },
      { day: 4, passageEn: 'Proverbs 3:9-10 & 11:24-25', passageTa: 'நீதிமொழிகள் 3:9-10 & 11:24-25', focusVerseEn: 'Proverbs 3:9', focusVerseTa: 'நீதிமொழிகள் 3:9' },
      { day: 5, passageEn: 'Luke 6:37-38 & 12:15-21', passageTa: 'லூக்கா 6:37-38 & 12:15-21', focusVerseEn: 'Luke 6:38', focusVerseTa: 'லூக்கா 6:38' },
      { day: 6, passageEn: '1 Timothy 6:6-19', passageTa: '1 தீமோத்தேயு 6:6-19', focusVerseEn: '1 Timothy 6:6', focusVerseTa: '1 தீமோத்தேயு 6:6' },
      { day: 7, passageEn: 'Philippians 4:10-20', passageTa: 'பிலிப்பியர் 4:10-20', focusVerseEn: 'Philippians 4:19', focusVerseTa: 'பிலிப்பியர் 4:19' },
    ],
  },
];

export const getCleanReadingPlans = (): ReadingPlan[] => {
  return READING_PLANS.map((p) => ({
    ...p,
    completedDays: [],
  }));
};

/**
 * Ensures newly added plans (such as the 1-Year & 6-Month full Bible plans)
 * appear for existing users while preserving completed days on saved plans.
 */
export const mergeWithDefaultPlans = (savedPlans?: ReadingPlan[] | null): ReadingPlan[] => {
  if (!savedPlans || savedPlans.length === 0) {
    return getCleanReadingPlans();
  }
  const byId = new Map(savedPlans.map((p) => [p.id, p]));
  const merged = READING_PLANS.map((defPlan) => {
    const existing = byId.get(defPlan.id);
    if (!existing) return { ...defPlan, completedDays: [] };
    return {
      ...defPlan,
      completedDays: Array.isArray(existing.completedDays) ? existing.completedDays : [],
      currentDay: existing.currentDay || 1,
    };
  });
  for (const extra of savedPlans) {
    if (!READING_PLANS.some((d) => d.id === extra.id)) {
      merged.push(extra);
    }
  }
  return merged;
};
