import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { getVerseForDate as getSharedVerseForDate } from '../data/dailyVerses';
import { VerseOfTheDay } from '../types/spiritual';

export const DAILY_QUIET_TIME_CHANNEL_ID = 'daily-quiet-time';

if (Platform.OS === 'android') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export const getVerseForDate = (date: Date = new Date()): VerseOfTheDay => {
  return getSharedVerseForDate(date);
};

export const parseReminderTime = (timeStr?: string): { hour: number; minute: number } => {
  if (!timeStr || !timeStr.includes(':')) {
    return { hour: 6, minute: 30 };
  }
  const [hRaw, mRaw] = timeStr.split(':');
  const hour = Math.min(23, Math.max(0, parseInt(hRaw, 10) || 0));
  const minute = Math.min(59, Math.max(0, parseInt(mRaw, 10) || 0));
  return { hour, minute };
};

export const formatReminderTime12h = (timeStr?: string): string => {
  const { hour, minute } = parseReminderTime(timeStr);
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${String(minute).padStart(2, '0')} ${period}`;
};

const dateAtOffsetMinutes = (baseDay: Date, hour: number, minute: number, offsetMinutes: number): Date => {
  const d = new Date(baseDay.getFullYear(), baseDay.getMonth(), baseDay.getDate(), hour, minute, 0, 0);
  d.setMinutes(d.getMinutes() + offsetMinutes);
  return d;
};

export const configureAndroidNotificationChannel = async (): Promise<void> => {
  if (Platform.OS !== 'android') return;

  await Notifications.setNotificationChannelAsync(DAILY_QUIET_TIME_CHANNEL_ID, {
    name: 'Abide+ Daily Reminders',
    description: 'Daily Verse, Bible Reading, Today’s Tasks, and Bible Reading Journey reminders from Abide+',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 220, 120, 220],
    lightColor: '#D4823A',
    sound: 'default',
    enableVibrate: true,
    showBadge: false,
  });
};

export const getAndroidNotificationPermissionStatus = async (): Promise<
  'granted' | 'denied' | 'undetermined' | 'unsupported'
> => {
  if (Platform.OS !== 'android') return 'unsupported';
  try {
    const existing = await Notifications.getPermissionsAsync();
    if (existing.granted) return 'granted';
    return existing.canAskAgain ? 'undetermined' : 'denied';
  } catch {
    return 'denied';
  }
};

export const requestAndroidNotificationPermission = async (): Promise<boolean> => {
  if (Platform.OS !== 'android') return false;
  try {
    await configureAndroidNotificationChannel();
    const existing = await Notifications.getPermissionsAsync();
    if (existing.granted) return true;
    const requested = await Notifications.requestPermissionsAsync();
    return Boolean(requested.granted);
  } catch (err) {
    console.warn('Notification permission error:', err);
    return false;
  }
};

const buildVerseCopy = (language: 'en' | 'ta', verse: VerseOfTheDay) => {
  if (language === 'ta') {
    return {
      title: `Abide+ • இன்றைய வசனம் (${verse.referenceTa})`,
      body: `"${verse.textTa}"`,
    };
  }
  return {
    title: `Abide+ • Daily Bible Verse (${verse.referenceEn})`,
    body: `"${verse.textEn}"`,
  };
};

const buildBibleReadingCopy = (language: 'en' | 'ta', pct: number, readCount: number, total: number) => {
  if (language === 'ta') {
    return {
      title: 'Abide+ • வேதாகம வாசிப்பு நேரம்',
      body: `இன்றைய வேதாகம அதிகாரங்களை வாசியுங்கள் (${pct}% · ${readCount}/${total} அதிகாரங்கள்).`,
    };
  }
  return {
    title: 'Abide+ • Time to Read the Bible',
    body: `Spend a quiet moment in Scripture today (${pct}% · ${readCount}/${total} chapters read).`,
  };
};

const buildTodaysTasksCopy = (language: 'en' | 'ta', pendingCount: number) => {
  if (language === 'ta') {
    return {
      title: 'Abide+ • இன்றைய பணிகள்',
      body:
        pendingCount > 0
          ? `இன்று உங்களுக்கு ${pendingCount} நிலுவைப் பணிகள் உள்ளன. ஜெபத்தோடு ஒவ்வொன்றாய் முடியுங்கள்.`
          : 'இன்றைய ஆவிக்குரிய பணிகள் மற்றும் பழக்கங்களைச் சரிபார்க்கவும்.',
    };
  }
  return {
    title: 'Abide+ • Today’s Tasks',
    body:
      pendingCount > 0
        ? `You have ${pendingCount} task${pendingCount === 1 ? '' : 's'} lined up for today. Step forward with purpose!`
        : 'Check today’s tasks, habits, and prayer focus to stay grounded today.',
  };
};

const buildJourneyNudgeCopy = (
  language: 'en' | 'ta',
  pct: number,
  readCount: number,
  pendingCount: number
) => {
  if (language === 'ta') {
    return {
      title: 'Abide+ • வேதாகம வாசிப்பு பயணம் & இன்றைய பணிகள்',
      body: `நீங்கள் இன்று இன்னும் Abide+ திறக்கவில்லை. உங்கள் வேதாகம வாசிப்பு பயணம் (${pct}% · ${readCount} அதிகாரங்கள்) மற்றும் ${pendingCount} இன்றைய பணிகள் காத்திருக்கின்றன.`,
    };
  }
  return {
    title: 'Abide+ • Bible Reading Journey & Today’s Tasks',
    body: `Check in on your Bible reading journey (${pct}% · ${readCount} chapters) and ${pendingCount > 0 ? `${pendingCount} today’s tasks` : 'today’s tasks'} when you have a moment.`,
  };
};

/**
 * Schedules a smart, multi-stage Android notification flow:
 * 1. Morning Daily Bible Verse at HH:mm (exact verse for each calendar day over 7 days)
 * 2. Morning Bible Reading prompt at HH:mm + 15m
 * 3. Later morning Today's Tasks reminder at HH:mm + 45m
 * 4. Smart Bible Reading Journey & Today's Tasks 3-hour reminders:
 *    - When the user comes into the app today, TODAY's 3-hour nudges are cleared ("came to the app = ok").
 *    - Future unvisited days schedule 3-hour reminders (+3h, +6h, +9h, +12h before 21:30)
 *      about their Bible Reading Journey & Today's Tasks, automatically cleared once they open the app that day.
 */
export const syncDailyQuietTimeNotification = async ({
  enabled,
  time,
  language,
  verseEnabled = true,
  bibleEnabled = true,
  taskEnabled = true,
  journeyEnabled = true,
  biblePercentage = 0,
  readChaptersCount = 0,
  totalChapters = 1189,
  pendingTasksCount = 0,
  askPermissionIfNeeded = false,
}: {
  enabled: boolean;
  time: string;
  language: 'en' | 'ta';
  verseEnabled?: boolean;
  bibleEnabled?: boolean;
  taskEnabled?: boolean;
  journeyEnabled?: boolean;
  biblePercentage?: number;
  readChaptersCount?: number;
  totalChapters?: number;
  pendingTasksCount?: number;
  askPermissionIfNeeded?: boolean;
}): Promise<{ scheduled: boolean; permissionGranted: boolean }> => {
  if (Platform.OS !== 'android') {
    return { scheduled: false, permissionGranted: false };
  }

  try {
    await configureAndroidNotificationChannel();
    // Always cancel previous schedule so Today's 3-hour nudges clear the moment the user visits the app
    await Notifications.cancelAllScheduledNotificationsAsync();

    const anyEnabled = enabled && (verseEnabled || bibleEnabled || taskEnabled || journeyEnabled);
    if (!anyEnabled) {
      const status = await getAndroidNotificationPermissionStatus();
      return { scheduled: false, permissionGranted: status === 'granted' };
    }

    const existing = await Notifications.getPermissionsAsync();
    let granted = Boolean(existing.granted);

    if (!granted && askPermissionIfNeeded) {
      const requested = await Notifications.requestPermissionsAsync();
      granted = Boolean(requested.granted);
    }

    if (!granted) {
      return { scheduled: false, permissionGranted: false };
    }

    const { hour, minute } = parseReminderTime(time);
    const now = new Date();
    const nowMs = now.getTime();

    const scheduleAtDate = async (
      date: Date,
      title: string,
      body: string,
      data: Record<string, string>
    ) => {
      if (date.getTime() <= nowMs + 5000) return;
      await Notifications.scheduleNotificationAsync({
        content: { title, body, sound: 'default', data },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          channelId: DAILY_QUIET_TIME_CHANNEL_ID,
          date,
        },
      });
    };

    // Schedule exact daily morning flow across upcoming 7 days (Day 0 = today, Days 1..6 = upcoming days)
    for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
      const targetDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset);

      if (verseEnabled) {
        const verseDate = dateAtOffsetMinutes(targetDay, hour, minute, 0);
        const verse = getVerseForDate(targetDay);
        const copy = buildVerseCopy(language, verse);
        await scheduleAtDate(verseDate, copy.title, copy.body, { screen: 'Home', type: 'daily_verse' });
      }

      if (bibleEnabled) {
        const bibleDate = dateAtOffsetMinutes(targetDay, hour, minute, 15);
        const copy = buildBibleReadingCopy(language, biblePercentage, readChaptersCount, totalChapters);
        await scheduleAtDate(bibleDate, copy.title, copy.body, { screen: 'Bible', type: 'daily_bible_reading' });
      }

      if (taskEnabled) {
        const taskDate = dateAtOffsetMinutes(targetDay, hour, minute, 45);
        const copy = buildTodaysTasksCopy(language, pendingTasksCount);
        await scheduleAtDate(taskDate, copy.title, copy.body, { screen: 'More', type: 'todays_tasks' });
      }

      // Smart 3-hour Bible Reading Journey & Today's Tasks reminders ONLY on future unvisited days (dayOffset >= 1).
      // Since the user has already entered the app today (dayOffset === 0), we skip today's 3-hour follow-ups.
      if (journeyEnabled && dayOffset >= 1 && dayOffset <= 2) {
        const nudgeCopy = buildJourneyNudgeCopy(
          language,
          biblePercentage,
          readChaptersCount,
          pendingTasksCount
        );
        for (const offsetHours of [3, 6, 9, 12]) {
          const nudgeDate = dateAtOffsetMinutes(targetDay, hour, minute, offsetHours * 60);
          // Stay within same calendar day before 21:30
          if (
            nudgeDate.getDate() === targetDay.getDate() &&
            (nudgeDate.getHours() < 21 || (nudgeDate.getHours() === 21 && nudgeDate.getMinutes() <= 30))
          ) {
            await scheduleAtDate(nudgeDate, nudgeCopy.title, nudgeCopy.body, {
              screen: 'Bible',
              type: 'journey_3h_nudge',
            });
          }
        }
      }
    }

    return { scheduled: true, permissionGranted: true };
  } catch (err) {
    console.warn('Failed to schedule daily notifications:', err);
    return { scheduled: false, permissionGranted: false };
  }
};

export const sendTestQuietTimeNotification = async (language: 'en' | 'ta'): Promise<boolean> => {
  if (Platform.OS !== 'android') return false;

  try {
    const granted = await requestAndroidNotificationPermission();
    if (!granted) return false;

    const verse = getVerseForDate(new Date());
    const copy = buildVerseCopy(language, verse);

    await Notifications.scheduleNotificationAsync({
      content: {
        title: copy.title,
        body: copy.body,
        sound: 'default',
        data: { screen: 'Home', type: 'daily_quiet_time_test' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        channelId: DAILY_QUIET_TIME_CHANNEL_ID,
        seconds: 2,
        repeats: false,
      },
    });

    return true;
  } catch (err) {
    console.warn('Failed to schedule test notification:', err);
    return false;
  }
};
