import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import * as Haptics from 'expo-haptics';
import { darkTheme, lightTheme } from '../constants/theme';
import { translate } from '../constants/translations';
import {
  addCustomCategory,
  autoMarkPastUnmarkedTasks,
  createTask,
  deleteCustomCategory,
  deleteTaskById,
  findTaskByTitleAndDate,
  getAllCategories,
  getAllSettings,
  getAllTasks,
  getCompletionStreak,
  getWeeklyCompletionStats,
  initDatabase,
  logTaskCompletion,
  updateSetting,
  updateTask,
} from '../database/database';
import {
  cancelAllReminders,
  cancelTaskReminder,
  configureNotifications,
  scheduleTaskReminder,
} from '../services/notificationService';
import { getNextRecurringDate, getTodayISO } from '../utils/dateUtils';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [isReady, setIsReady] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [weeklyStats, setWeeklyStats] = useState([]);
  const [streak, setStreak] = useState(0);
  const [settings, setSettings] = useState({
    themeMode: 'light',
    notificationsEnabled: true,
    defaultPriority: 'Medium',
    userName: 'Alex',
    language: 'en',
    calendarType: 'ethiopian',
  });

  const refreshData = useCallback(async () => {
    await autoMarkPastUnmarkedTasks(getTodayISO());
    const [loadedTasks, loadedCategories, loadedSettings, stats, currentStreak] =
      await Promise.all([
        getAllTasks(),
        getAllCategories(),
        getAllSettings(),
        getWeeklyCompletionStats(),
        getCompletionStreak(),
      ]);
    setTasks(loadedTasks);
    setCategories(loadedCategories);
    setSettings(loadedSettings);
    setWeeklyStats(stats);
    setStreak(currentStreak);
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        await initDatabase();
        if (mounted) {
          await refreshData();
          setIsReady(true);
        }
        // Configure notifications without blocking app startup
        configureNotifications().catch((notifErr) => {
          console.warn('Notification setup skipped:', notifErr);
        });
      } catch (err) {
        console.error('Initialization failed:', err);
        if (mounted) setIsReady(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [refreshData]);

  const theme = useMemo(
    () => (settings.themeMode === 'dark' ? darkTheme : lightTheme),
    [settings.themeMode]
  );

  const addTask = useCallback(
    async (taskInput) => {
      const created = await createTask(taskInput);
      if (created.reminderEnabled && settings.notificationsEnabled) {
        const notificationId = await scheduleTaskReminder(
          created,
          settings.notificationsEnabled
        );
        if (notificationId) {
          await updateTask(created.id, { notificationId });
        }
      }
      await refreshData();
      return created;
    },
    [refreshData, settings.notificationsEnabled]
  );

  const editTask = useCallback(
    async (id, updates) => {
      const updated = await updateTask(id, updates);
      if (updated) {
        const notificationId = await scheduleTaskReminder(
          updated,
          settings.notificationsEnabled
        );
        if (notificationId !== updated.notificationId) {
          await updateTask(id, { notificationId });
        }
      }
      await refreshData();
      return updated;
    },
    [refreshData, settings.notificationsEnabled]
  );

  const setTaskStatus = useCallback(
    async (task, targetStatus) => {
      const nextStatus = task.status === targetStatus ? 'none' : targetStatus;
      const nextCompleted = nextStatus === 'done';

      try {
        await Haptics.impactAsync(
          nextStatus !== 'none'
            ? Haptics.ImpactFeedbackStyle.Medium
            : Haptics.ImpactFeedbackStyle.Light
        );
      } catch (_err) {
        // Ignore haptics error on unsupported devices
      }

      if (nextCompleted && task.notificationId) {
        await cancelTaskReminder(task.notificationId);
      }

      const updated = await updateTask(task.id, {
        status: nextStatus,
        isCompleted: nextCompleted,
        completedAt: nextCompleted ? new Date().toISOString() : null,
        notificationId: nextCompleted ? null : task.notificationId,
      });

      if (nextCompleted) {
        await logTaskCompletion(task.id, getTodayISO());
      }

      // Generate the next recurring task into Upcoming for BOTH 'done' and 'not_done'
      if (
        (nextStatus === 'done' || nextStatus === 'not_done') &&
        task.recurring &&
        task.recurring !== 'none'
      ) {
        const nextDueDate = getNextRecurringDate(
          task.dueDate || getTodayISO(),
          task.recurring
        );
        const existingNext = await findTaskByTitleAndDate(
          task.title,
          nextDueDate
        );
        if (!existingNext) {
          const nextTask = await createTask({
            title: task.title,
            description: task.description,
            category: task.category,
            priority: task.priority,
            dueDate: nextDueDate,
            dueTime: task.dueTime,
            isCompleted: false,
            status: 'none',
            reminderEnabled: task.reminderEnabled,
            reminderMinutesBefore: task.reminderMinutesBefore,
            recurring: task.recurring,
          });
          if (nextTask.reminderEnabled && settings.notificationsEnabled) {
            const notifId = await scheduleTaskReminder(
              nextTask,
              settings.notificationsEnabled
            );
            if (notifId) {
              await updateTask(nextTask.id, { notificationId: notifId });
            }
          }
        }
      }

      if (
        !nextCompleted &&
        updated &&
        updated.reminderEnabled &&
        settings.notificationsEnabled
      ) {
        const notifId = await scheduleTaskReminder(
          updated,
          settings.notificationsEnabled
        );
        if (notifId) {
          await updateTask(updated.id, { notificationId: notifId });
        }
      }

      await refreshData();
    },
    [refreshData, settings.notificationsEnabled]
  );

  const toggleTaskCompletion = useCallback(
    async (task) => {
      await setTaskStatus(task, 'done');
    },
    [setTaskStatus]
  );

  const removeTask = useCallback(
    async (task) => {
      if (task.notificationId) {
        await cancelTaskReminder(task.notificationId);
      }
      await deleteTaskById(task.id);
      await refreshData();
    },
    [refreshData]
  );

  const createCategory = useCallback(
    async (catInput) => {
      const created = await addCustomCategory(catInput);
      await refreshData();
      return created;
    },
    [refreshData]
  );

  const removeCategory = useCallback(
    async (id) => {
      await deleteCustomCategory(id);
      await refreshData();
    },
    [refreshData]
  );

  const changeSetting = useCallback(
    async (key, value) => {
      await updateSetting(key, value);
      if (key === 'notificationsEnabled' && value === false) {
        await cancelAllReminders();
      }
      await refreshData();
    },
    [refreshData]
  );

  const t = useCallback(
    (key, params) => translate(settings.language || 'en', key, params),
    [settings.language]
  );

  const value = useMemo(
    () => ({
      isReady,
      tasks,
      categories,
      weeklyStats,
      streak,
      settings,
      theme,
      t,
      refreshData,
      addTask,
      editTask,
      setTaskStatus,
      toggleTaskCompletion,
      removeTask,
      createCategory,
      removeCategory,
      changeSetting,
    }),
    [
      isReady,
      tasks,
      categories,
      weeklyStats,
      streak,
      settings,
      theme,
      t,
      refreshData,
      addTask,
      editTask,
      setTaskStatus,
      toggleTaskCompletion,
      removeTask,
      createCategory,
      removeCategory,
      changeSetting,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
