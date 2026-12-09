import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { DAILY_VERSES } from '../data/dailyVerses';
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
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  const idx = Math.abs(dayOfYear) % DAILY_VERSES.length;
  return DAILY_VERSES[idx] || DAILY_VERSES[0];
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

const shiftHourMinute = (hour: number, minute: number, offsetMinutes: number) => {
  const total = ((hour * 60 + minute + offsetMinutes) % 1440 + 1440) % 1440;
  return {
    hour: Math.floor(total / 60),
    minute: total % 60,
  };
};

export const configureAndroidNotificationChannel = async (): Promise<void> => {
  if (Platform.OS !== 'android') return;

  await Notifications.setNotificationChannelAsync(DAILY_QUIET_TIME_CHANNEL_ID, {
    name: 'Abide+ Morning Reminders',
    description: 'Daily Verse, Bible Reading, and Morning Tasks reminders from Abide+',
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
    title: `Abide+ • Verse of the Day (${verse.referenceEn})`,
    body: `"${verse.textEn}"`,
  };
};

const buildBibleReadingCopy = (language: 'en' | 'ta') => {
  if (language === 'ta') {
    return {
      title: 'Abide+ • காலை வேதாகம வாசிப்பு',
      body: 'உங்கள் இன்றைய வேதாகம அதிகாரங்களை வாசித்து தேவ வார்த்தையில் நிலைத்திருங்கள்.',
    };
  }
  return {
    title: 'Abide+ • Daily Bible Reading',
    body: 'Take a quiet moment to read your daily Scripture chapters and meditate in God’s Word.',
  };
};

const buildTasksCopy = (language: 'en' | 'ta') => {
  if (language === 'ta') {
    return {
      title: 'Abide+ • இன்றைய பணிகள் & ஜெபம்',
      body: 'இன்றைய ஆவிக்குரிய பணிகள், ஜெபம் மற்றும் பழக்கங்களை நோக்கத்துடன் தொடங்குங்கள்.',
    };
  }
  return {
    title: 'Abide+ • Morning Tasks & Disciplines',
    body: 'Start your day with purpose — check your daily tasks, prayer focus, and habits.',
  };
};

/**
 * Schedules clean morning Android repeating local notifications:
 * 1. Daily Verse at HH:mm
 * 2. Bible Reading at HH:mm + 2 min
 * 3. Morning Tasks at HH:mm + 5 min
 */
export const syncDailyQuietTimeNotification = async ({
  enabled,
  time,
  language,
  verseEnabled = true,
  bibleEnabled = true,
  taskEnabled = true,
  askPermissionIfNeeded = false,
}: {
  enabled: boolean;
  time: string;
  language: 'en' | 'ta';
  verseEnabled?: boolean;
  bibleEnabled?: boolean;
  taskEnabled?: boolean;
  askPermissionIfNeeded?: boolean;
}): Promise<{ scheduled: boolean; permissionGranted: boolean }> => {
  if (Platform.OS !== 'android') {
    return { scheduled: false, permissionGranted: false };
  }

  try {
    await configureAndroidNotificationChannel();
    await Notifications.cancelAllScheduledNotificationsAsync();

    const anyEnabled = enabled && (verseEnabled || bibleEnabled || taskEnabled);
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
    const nextTriggerDate = new Date(now);
    nextTriggerDate.setHours(hour, minute, 0, 0);
    if (nextTriggerDate.getTime() <= now.getTime()) {
      nextTriggerDate.setDate(nextTriggerDate.getDate() + 1);
    }

    if (verseEnabled) {
      const verse = getVerseForDate(nextTriggerDate);
      const copy = buildVerseCopy(language, verse);
      await Notifications.scheduleNotificationAsync({
        content: {
          title: copy.title,
          body: copy.body,
          sound: 'default',
          data: { screen: 'Home', type: 'daily_verse' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          channelId: DAILY_QUIET_TIME_CHANNEL_ID,
          hour,
          minute,
        },
      });
    }

    if (bibleEnabled) {
      const bibleTime = shiftHourMinute(hour, minute, 2);
      const copy = buildBibleReadingCopy(language);
      await Notifications.scheduleNotificationAsync({
        content: {
          title: copy.title,
          body: copy.body,
          sound: 'default',
          data: { screen: 'Bible', type: 'daily_bible_reading' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          channelId: DAILY_QUIET_TIME_CHANNEL_ID,
          hour: bibleTime.hour,
          minute: bibleTime.minute,
        },
      });
    }

    if (taskEnabled) {
      const taskTime = shiftHourMinute(hour, minute, 5);
      const copy = buildTasksCopy(language);
      await Notifications.scheduleNotificationAsync({
        content: {
          title: copy.title,
          body: copy.body,
          sound: 'default',
          data: { screen: 'More', type: 'daily_tasks' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          channelId: DAILY_QUIET_TIME_CHANNEL_ID,
          hour: taskTime.hour,
          minute: taskTime.minute,
        },
      });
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
    console.warn('Failed to send test notification:', err);
    return false;
  }
};
