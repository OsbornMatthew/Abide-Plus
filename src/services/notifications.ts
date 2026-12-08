import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { DAILY_VERSES } from '../data/dailyVerses';
import { VerseOfTheDay } from '../types/spiritual';

export const DAILY_QUIET_TIME_CHANNEL_ID = 'daily-quiet-time';

// Configure foreground presentation on Android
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

export const configureAndroidNotificationChannel = async (): Promise<void> => {
  if (Platform.OS !== 'android') return;

  await Notifications.setNotificationChannelAsync(DAILY_QUIET_TIME_CHANNEL_ID, {
    name: 'Daily Verse & Quiet Time',
    description: 'Morning Daily Scripture & Quiet Time reminder from Abide+',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 220, 120, 220],
    lightColor: '#F59E0B',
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

const buildReminderCopy = (language: 'en' | 'ta', verse: VerseOfTheDay) => {
  if (language === 'ta') {
    return {
      title: `✨ Abide+ • இன்றைய வசனம் (${verse.referenceTa})`,
      body: `"${verse.textTa}"\n🙏 உங்களின் தனி ஜெபம் மற்றும் வேத தியான நேரம் அழைக்கிறது.`,
    };
  }
  return {
    title: `✨ Abide+ • Daily Verse & Quiet Time (${verse.referenceEn})`,
    body: `"${verse.textEn}"\n🙏 Pause for your Quiet Time and prayer with God today.`,
  };
};

/**
 * Synchronizes the Android daily repeating local notification for
 * Verse of the Day & Quiet Time at the user's configured HH:mm time.
 */
export const syncDailyQuietTimeNotification = async ({
  enabled,
  time,
  language,
  askPermissionIfNeeded = false,
}: {
  enabled: boolean;
  time: string;
  language: 'en' | 'ta';
  askPermissionIfNeeded?: boolean;
}): Promise<{ scheduled: boolean; permissionGranted: boolean }> => {
  if (Platform.OS !== 'android') {
    return { scheduled: false, permissionGranted: false };
  }

  try {
    await configureAndroidNotificationChannel();

    // Always clear previous schedules so time/language edits never create duplicates
    await Notifications.cancelAllScheduledNotificationsAsync();

    if (!enabled) {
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

    // Compute the verse for the next trigger occurrence (today if before reminder time, else tomorrow)
    const now = new Date();
    const nextTriggerDate = new Date(now);
    nextTriggerDate.setHours(hour, minute, 0, 0);
    if (nextTriggerDate.getTime() <= now.getTime()) {
      nextTriggerDate.setDate(nextTriggerDate.getDate() + 1);
    }

    const verse = getVerseForDate(nextTriggerDate);
    const { title, body } = buildReminderCopy(language, verse);

    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: 'default',
        data: {
          screen: 'Home',
          type: 'daily_quiet_time',
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        channelId: DAILY_QUIET_TIME_CHANNEL_ID,
        hour,
        minute,
      },
    });

    return { scheduled: true, permissionGranted: true };
  } catch (err) {
    console.warn('Failed to schedule daily notification:', err);
    return { scheduled: false, permissionGranted: false };
  }
};

/**
 * Triggers a local preview notification in 2 seconds on Android.
 */
export const sendTestQuietTimeNotification = async (language: 'en' | 'ta'): Promise<boolean> => {
  if (Platform.OS !== 'android') return false;

  try {
    const granted = await requestAndroidNotificationPermission();
    if (!granted) return false;

    const verse = getVerseForDate(new Date());
    const { title, body } = buildReminderCopy(language, verse);

    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: 'default',
        data: {
          screen: 'Home',
          type: 'daily_quiet_time_test',
        },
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
