import * as N from 'expo-notifications';
import { Platform } from 'react-native';
import { NAMES, ampm, clock, reminders } from './times';

export const supported = Platform.OS !== 'web';
const { DATE, TIME_INTERVAL } = N.SchedulableTriggerInputTypes;
const channelId = 'prayer';

if (supported) {
  N.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }) });
}

export async function allowed(ask) {
  if (!supported) return false;
  if (Platform.OS === 'android') await N.setNotificationChannelAsync(channelId, { name: 'Prayer reminders', importance: N.AndroidImportance.HIGH });
  let p = await N.getPermissionsAsync();
  if (!p.granted && ask && p.canAskAgain) p = await N.requestPermissionsAsync();
  return p.granted;
}

/* Replace every waiting reminder with a fresh set. Runs whenever the app opens or the settings change.
   One at a time: two runs at once would each cancel, then both add, and everyone would be reminded twice. */
let queue = Promise.resolve();
export const schedule = (table, { on, before }) => (queue = queue.catch(() => {}).then(async () => {
  if (!supported) return 0;
  const waiting = await N.getAllScheduledNotificationsAsync();
  await Promise.all(waiting.filter(n => n.content.data?.prayer).map(n => N.cancelScheduledNotificationAsync(n.identifier)));
  if (!on.some(Boolean) || !(await allowed(false))) return 0;
  const list = reminders(table, new Date(), on, before);
  for (const { i, t, when } of list) {
    await N.scheduleNotificationAsync({
      content: { title: `${NAMES[i]} jama\u2018ah ${before ? `in ${before} minutes` : 'now'}`, body: `${clock(t)} ${ampm(t)} at Masjid-e-Salaam`, sound: true, data: { prayer: true } },
      trigger: { type: DATE, date: when, channelId },
    });
  }
  return list.length;
}));

// Shows the committee what a message from the masjid looks like on a phone.
export async function sample() {
  if (!(await allowed(true))) return false;
  await N.scheduleNotificationAsync({
    content: { title: 'Masjid-e-Salaam', body: 'This is how an announcement from the masjid will look.', sound: true },
    trigger: { type: TIME_INTERVAL, seconds: 5, channelId },
  });
  return true;
}
