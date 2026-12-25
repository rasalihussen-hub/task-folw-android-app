import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { combineDateAndTime } from '../utils/dateUtils';

const REMINDER_CHANNEL_ID = 'task-reminders';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function configureNotifications() {
  if (Platform.OS === 'web') return false;

  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
        name: 'Task Reminders',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#4F46E5',
        enableVibrate: true,
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        bypassDnd: true,
      });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    return finalStatus === 'granted';
  } catch (err) {
    console.warn('Notifications unavailable in this environment:', err?.message || err);
    return false;
  }
}

export async function cancelTaskReminder(notificationId) {
  if (!notificationId || Platform.OS === 'web') return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (_err) {
    // Notification may already have fired or been canceled
  }
}

export async function cancelAllReminders() {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (_err) {
    // Ignore errors on unsupported platforms
  }
}

export async function sendTestNotification(title = "Ali's Routine", body = 'Task reminder notifications are working!') {
  if (Platform.OS === 'web') return false;
  try {
    const granted = await configureNotifications();
    if (!granted) return false;

    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 2,
        channelId: REMINDER_CHANNEL_ID,
      },
    });
    return true;
  } catch (err) {
    console.warn('Test notification failed:', err?.message || err);
    return false;
  }
}

export async function scheduleTaskReminder(task, notificationsEnabled = true) {
  if (Platform.OS === 'web') return null;

  if (task.notificationId) {
    await cancelTaskReminder(task.notificationId);
  }

  if (
    !notificationsEnabled ||
    !task.reminderEnabled ||
    task.isCompleted ||
    task.status === 'done' ||
    !task.dueDate
  ) {
    return null;
  }

  const dueDateObj = combineDateAndTime(task.dueDate, task.dueTime || '09:00');
  if (!dueDateObj) return null;

  const offsetMs = (task.reminderMinutesBefore ?? 0) * 60 * 1000;
  let triggerDate = new Date(dueDateObj.getTime() - offsetMs);

  // If the offset puts the reminder in the past but the due time is still in the future,
  // schedule at the exact due time (or 2 seconds from now if it's right now).
  if (triggerDate.getTime() <= Date.now()) {
    if (dueDateObj.getTime() > Date.now()) {
      triggerDate = new Date(Math.max(Date.now() + 2000, dueDateObj.getTime()));
    } else {
      return null;
    }
  }

  try {
    const granted = await configureNotifications();
    if (!granted) return null;

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: `Reminder: ${task.title}`,
        body: task.description
          ? task.description
          : `Due ${task.dueTime ? `at ${task.dueTime}` : 'today'}`,
        data: { taskId: task.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate.getTime(),
        channelId: REMINDER_CHANNEL_ID,
        delivery: 'alarmClock',
      },
    });

    return id;
  } catch (err) {
    console.warn('Could not schedule notification:', err?.message || err);
    return null;
  }
}
