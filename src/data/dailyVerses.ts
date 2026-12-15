import { VerseOfTheDay } from '../types/spiritual';
import { YOUTH_MOTIVATIONAL_VERSES } from './youthVerses';

const BASE_VERSES: VerseOfTheDay[] = [
  {
    id: 'vod-1',
    referenceEn: 'Jeremiah 29:11',
    referenceTa: 'எரேமியா 29:11',
    textEn: '"For I know the plans I have for you," declares the LORD, "plans to prosper you and not to harm you, plans to give you hope and a future."',
    textTa: '"நீங்கள் எதிர்பார்த்திருக்கும் முடிவை உங்களுக்குக் கொடுக்கும்படிக்கு நான் உங்கள்பேரில் நினைத்திருக்கிற நினைவுகளை அறிவேன்; அவைகள் தீமைக்கல்ல, சமாதானத்துக்கேதுவான நினைவுகளே என்று கர்த்தர் சொல்லுகிறார்."',
    reflectionEn: 'God’s heart toward you is full of good purpose and enduring hope. Even when your path feels uncertain, rest in the promise that His sovereign blueprint for your life is peace, provision, and divine destiny.',
    reflectionTa: 'தேவன் உங்கள் வாழ்க்கையைக்குறித்து வைத்திருக்கும் திட்டங்கள் சமாதானமும் நம்பிக்கையும் நிறைந்தவை. சூழ்நிலைகள் மாறினாலும், அவருடைய மாறாத வாக்குத்தத்தத்தில் உங்கள் நம்பிக்கையை வையுங்கள்.',
    theme: 'Hope & Divine Destiny',
    themeTa: 'நம்பிக்கையும் தெய்வீக திட்டமும்',
    category: 'Faith',
  },
  {
    id: 'vod-2',
    referenceEn: 'Philippians 4:6-7',
    referenceTa: 'பிலிப்பியர் 4:6-7',
    textEn: 'Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God. And the peace of God, which transcends all understanding, will guard your hearts and your minds in Christ Jesus.',
    textTa: 'நீங்கள் ஒன்றுக்குங் கவலைப்படாமல், எல்லாவற்றையுங்குறித்து உங்கள் விண்ணப்பங்களை ஸ்தோத்திரத்தோடே கூடிய ஜெபத்தினாலும் வேண்டுதலினாலும் தேவனுக்குத் தெரியப்படுத்துங்கள். அப்பொழுது, எல்லாப் புத்திக்கும் மேலான தேவ சமாதானம் உங்கள் இருதயங்களையும் உங்கள் சிந்தைகளையும் கிறிஸ்து இயேசுவுக்குள்ளாகக் காத்துக்கொள்ளும்.',
    reflectionEn: 'Trade your anxiety for prayer and gratitude. When you hand your burdens to God, His supernatural peace becomes an unbreakable shield over your emotions and thoughts today.',
    reflectionTa: 'கவலைப்படுவதை விட்டுவிட்டு, ஸ்தோத்திரத்துடன் உங்கள் வேண்டுதலை தேவனிடம் அறிவியுங்கள். எல்லா அறிவிற்கும் மேலான தேவ சமாதானம் உங்கள் இருதயத்தை ஆளுகை செய்யும்.',
    theme: 'Peace Beyond Measure',
    themeTa: 'அளவற்ற தேவ சமாதானம்',
    category: 'Peace',
  },
  {
    id: 'vod-3',
    referenceEn: 'Proverbs 3:5-6',
    referenceTa: 'நீதிமொழிகள் 3:5-6',
    textEn: 'Trust in the LORD with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight.',
    textTa: 'உன் சுயபுத்தியின்மேல் சாயாமல், உன் முழு இருதயத்தோடும் கர்த்தரில் நம்பிக்கையாயிருந்து; உன் வழிகளிலெல்லாம் அவரை நினைத்துக்கொள்; அப்பொழுது அவர் உன் பாதைகளைச் செவ்வைப்படுத்துவார்.',
    reflectionEn: 'Total surrender brings total guidance. When you invite God into your finances, career, family, and daily decisions, He removes obstacles and aligns your steps in righteousness.',
    reflectionTa: 'உங்கள் சுய அறிவை நம்பாமல், முழு இருதயத்தோடும் கர்த்தரை நம்புங்கள். உங்கள் எல்லாக் காரியங்களிலும் அவருக்கு முதலிடம் கொடுங்கள், அவர் உங்கள் வழிகளை நேராக்குவார்.',
    theme: 'Unwavering Trust',
    themeTa: 'அசைக்க முடியாத நம்பிக்கை',
    category: 'Wisdom',
  },
  {
    id: 'vod-4',
    referenceEn: 'Malachi 3:10',
    referenceTa: 'மல்கியா 3:10',
    textEn: '"Bring the whole tithe into the storehouse, that there may be food in my house. Test me in this," says the LORD Almighty, "and see if I will not throw open the floodgates of heaven and pour out so much blessing that there will not be room enough to store it."',
    textTa: '"என் ஆலயத்தில் ஆகாரம் உண்டாயிருக்கும்படி, தசமபாகங்களையெல்லாம் பண்டசாலையிலே கொண்டுவாருங்கள்; அப்பொழுது நான் வானத்தின் பலகணிகளைத் திறந்து, இடங்கொள்ளாமற்போகுமட்டும் உங்கள்மேல் ஆசீர்வாதத்தைப் பொழிகிறேனோ இல்லையோவென்று இதினால் என்னைச் சோதித்துப் பாருங்கள் என்று சேனைகளின் கர்த்தர் சொல்லுகிறார்."',
    reflectionEn: 'Faithful stewardship is an act of worship and covenant. Honoring God with your firstfruits and tithes unlocks divine protection over your household and opens heaven’s abundance.',
    reflectionTa: 'தசமபாகம் செலுத்துவது கீழ்ப்படிதலின் அடையாளம். உங்கள் வருமானத்தில் தேவனுக்குரியதை நேர்மையோடு கொடுக்கும்போது, வானத்தின் பலகணிகள் உங்கள் மேல் திறக்கப்படும்.',
    theme: 'Faithful Stewardship & Blessing',
    themeTa: 'உண்மையுள்ள காரியஸ்தமும் ஆசீர்வாதமும்',
    category: 'Provision',
  },
  {
    id: 'vod-5',
    referenceEn: 'Isaiah 40:31',
    referenceTa: 'ஏசாயா 40:31',
    textEn: 'But those who hope in the LORD will renew their strength. They will soar on wings like eagles; they will run and not grow weary, they will walk and not be faint.',
    textTa: 'கர்த்தருக்குக் காத்திருக்கிறவர்களோ புதுப்பெலன் அடைந்து, கழுகுகளைப்போலச் செட்டைகளை அடித்து எழும்புவார்கள்; அவர்கள் ஓடினாலும் இளைப்படையார்கள், நடந்தாலும் சோர்ந்துபோகார்கள்.',
    reflectionEn: 'Waiting on the Lord is not passive time wasted; it is active strength being infused into your spirit. Rise above your exhaustion in His sovereign presence today.',
    reflectionTa: 'கர்த்தருடைய பாதத்தில் காத்திருக்கும்போது உங்கள் ஆத்துமா புதுப்பிக்கப்படும். சோர்ந்துபோகாமல் கழுகைப்போல உயர எழும்ப தேவ பெலன் உங்களுக்கு அருளப்படும்.',
    theme: 'Supernatural Strength',
    themeTa: 'தெய்வீக புதுப்பெலன்',
    category: 'Strength',
  },
  {
    id: 'vod-6',
    referenceEn: 'Psalm 23:1-3',
    referenceTa: 'சங்கீதம் 23:1-3',
    textEn: 'The LORD is my shepherd, I lack nothing. He makes me lie down in green pastures, he leads me beside quiet waters, he refreshes my soul.',
    textTa: 'கர்த்தர் என் மேய்ப்பராயிருக்கிறார்; நான் தாழ்ச்சியடையேன். அவர் என்னைப் பசும்புல்லுள்ள இடங்களில் படுக்கப்பண்ணி, அமர்ந்த தண்ணீர்கள் அண்டையில் என்னைக் கொண்டுபோய் விடுகிறார். அவர் என் ஆத்துமாவைத் தேற்றி, தம்முடைய நாமத்தினிமித்தம் என்னை நீதியின் பாதைகளில் நடத்துகிறார்.',
    reflectionEn: 'The Good Shepherd knows your needs before you ask. Rest in His tender care, knowing you lack no good thing as you walk closely with Him today.',
    reflectionTa: 'தேவனே உங்கள் நல்ல மேய்ப்பர். அவர் உங்கள் தேவைகள் யாவற்றையும் சந்தித்து, உங்கள் ஆத்துமாவை இளைப்பாறுதலுக்குள்ளும் சமாதானத்திற்குள்ளும் நடத்துவார்.',
    theme: 'The Good Shepherd’s Care',
    themeTa: 'நல்ல மேய்ப்பரின் பராமரிப்பு',
    category: 'Peace',
  },
  {
    id: 'vod-7',
    referenceEn: 'Matthew 6:33',
    referenceTa: 'மத்தேயு 6:33',
    textEn: 'But seek first his kingdom and his righteousness, and all these things will be given to you as well.',
    textTa: 'முதலாவது தேவனுடைய ராஜ்யத்தையும் அவருடைய நீதியையும் தேடுங்கள்; அப்பொழுது இவைகளெல்லாம் உங்களுக்குக்கூடக் கொடுக்கப்படும்.',
    reflectionEn: 'When God’s Kingdom and righteousness are your highest priority, anxiety melts away because your Heavenly Father guarantees to supply all your earthly needs.',
    reflectionTa: 'உங்கள் வாழ்க்கையில் தேவனுடைய விருப்பத்திற்கும் அவருடைய ராஜ்யத்திற்கும் முதலிடம் கொடுங்கள். உங்கள் அன்றாட தேவைகள் யாவற்றையும் அவர் பொறுப்பெடுத்துக்கொள்வார்.',
    theme: 'Kingdom Priority',
    themeTa: 'ராஜ்யத்திற்கு முதலிடம்',
    category: 'Wisdom',
  },
];

export const DAILY_VERSES: VerseOfTheDay[] = [...BASE_VERSES, ...YOUTH_MOTIVATIONAL_VERSES];

/**
 * Deterministic calendar-day index shared across HomeScreen, the 365-day
 * Archive modal, and daily notifications so "Today" always shows the exact same verse.
 */
export const getVerseIndexForDate = (date: Date = new Date()): number => {
  const utcMidnight = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const dayNumber = Math.floor(utcMidnight / 86400000);
  const len = DAILY_VERSES.length;
  return ((dayNumber % len) + len) % len;
};

export const getVerseForDate = (date: Date = new Date()): VerseOfTheDay => {
  return DAILY_VERSES[getVerseIndexForDate(date)] || DAILY_VERSES[0];
};
