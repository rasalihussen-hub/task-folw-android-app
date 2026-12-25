import React, { useMemo } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RADIUS, SPACING } from '../constants/theme';
import { useApp } from '../context/AppContext';
import {
  formatDisplayHeaderDate,
  getTodayISO,
  isTaskToday,
  isTaskUpcoming,
} from '../utils/dateUtils';
import { formatEthiopianDate } from '../utils/ethiopianCalendar';
import EmptyState from '../components/EmptyState';
import ProgressBar from '../components/ProgressBar';
import TaskCard from '../components/TaskCard';

function getStreakColors(streak, isDark) {
  if (streak >= 100) {
    return {
      color: '#E11D48',
      bg: isDark ? '#4C0519' : '#FFE4E6',
      border: '#E11D4866',
    };
  }
  if (streak >= 50) {
    return {
      color: '#8B5CF6',
      bg: isDark ? '#2E1065' : '#EDE9FE',
      border: '#8B5CF666',
    };
  }
  if (streak >= 10) {
    return {
      color: '#0EA5E9',
      bg: isDark ? '#0C4A6E' : '#E0F2FE',
      border: '#0EA5E966',
    };
  }
  return {
    color: '#F59E0B',
    bg: isDark ? '#451A03' : '#FEF3C7',
    border: '#F59E0B66',
  };
}

export default function HomeScreen({ navigation, onOpenNewTask, onEditTask }) {
  const { theme, tasks, settings, streak, t } = useApp();

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(
      (item) => item.status === 'done' || item.isCompleted
    ).length;
    const pending = total - completed;
    const todayTasks = tasks.filter((item) => isTaskToday(item));
    const todayTotal = todayTasks.length;
    const todayCompleted = todayTasks.filter(
      (item) => item.status === 'done' || item.isCompleted
    ).length;
    const upcoming = tasks.filter((item) => isTaskUpcoming(item)).slice(0, 4);
    const progress = todayTotal > 0 ? todayCompleted / todayTotal : 0;

    return {
      total,
      completed,
      pending,
      todayTasks,
      todayTotal,
      todayCompleted,
      upcoming,
      progress,
    };
  }, [tasks]);

  const streakColors = useMemo(
    () => getStreakColors(streak, theme.mode === 'dark'),
    [streak, theme.mode]
  );

  const greetingKey = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'goodMorning';
    if (hour < 17) return 'goodAfternoon';
    return 'goodEvening';
  }, []);

  const headerDateText = useMemo(() => {
    const todayISO = getTodayISO();
    if (settings.calendarType === 'ethiopian') {
      return formatEthiopianDate(todayISO, settings.language);
    }
    return formatDisplayHeaderDate();
  }, [settings.calendarType, settings.language]);

  const statCards = [
    {
      label: t('totalTasks'),
      value: stats.total,
      icon: 'layers-outline',
      color: theme.colors.primary,
      bg: theme.colors.primaryLight,
    },
    {
      label: t('completed'),
      value: stats.completed,
      icon: 'checkmark-circle-outline',
      color: theme.colors.success,
      bg: theme.colors.successLight,
    },
    {
      label: t('pending'),
      value: stats.pending,
      icon: 'close-circle-outline',
      color: theme.colors.danger,
      bg: theme.colors.dangerLight,
    },
    {
      label: t('todaysTasks'),
      value: stats.todayTasks.length,
      icon: 'today-outline',
      color: theme.colors.accent,
      bg: theme.colors.surfaceSecondary,
    },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header Greeting */}
      <View style={styles.headerRow}>
        <View style={styles.headerTextCol}>
          <Text style={[styles.dateText, { color: theme.colors.textMuted }]}>
            {headerDateText}
          </Text>
          <Text style={[styles.greeting, { color: theme.colors.text }]}>
            {t(greetingKey)}, {settings.userName || 'Alex'}
          </Text>
        </View>
        <View
          style={[
            styles.streakBadge,
            {
              backgroundColor: streakColors.bg,
              borderColor: streakColors.border,
            },
          ]}
        >
          <Ionicons name="flame" size={18} color={streakColors.color} />
          <Text style={[styles.streakText, { color: streakColors.color }]}>
            {t('streakDays', { count: streak })}
          </Text>
        </View>
      </View>

      {/* Completion Progress Card */}
      <View
        style={[
          styles.progressCard,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          },
        ]}
      >
        <View style={styles.progressHeader}>
          <View style={{ flex: 1, paddingRight: SPACING.sm }}>
            <Text style={[styles.progressTitle, { color: theme.colors.text }]}>
              {t('overallProgress')}
            </Text>
            <Text
              style={[
                styles.progressSub,
                { color: theme.colors.textSecondary },
              ]}
            >
              {t('completedOfTotal', {
                completed: stats.todayCompleted,
                total: stats.todayTotal,
              })}
            </Text>
          </View>
          <Text
            style={[styles.progressPercent, { color: theme.colors.primary }]}
          >
            {Math.round(stats.progress * 100)}%
          </Text>
        </View>
        <ProgressBar progress={stats.progress} height={10} />
      </View>

      {/* Summary Grid */}
      <View style={styles.grid}>
        {statCards.map((item) => (
          <View
            key={item.label}
            style={[
              styles.statCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <View
              style={[styles.statIconWrap, { backgroundColor: item.bg }]}
            >
              <Ionicons name={item.icon} size={20} color={item.color} />
            </View>
            <Text style={[styles.statValue, { color: theme.colors.text }]}>
              {item.value}
            </Text>
            <Text
              style={[styles.statLabel, { color: theme.colors.textSecondary }]}
            >
              {item.label}
            </Text>
          </View>
        ))}
      </View>

      {/* Today's Tasks */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          {t('todaysTasks')}
        </Text>
        <TouchableOpacity onPress={() => navigation.navigate('Tasks')}>
          <Text style={[styles.seeAll, { color: theme.colors.primary }]}>
            {t('seeAll')}
          </Text>
        </TouchableOpacity>
      </View>

      {stats.todayTasks.length === 0 ? (
        <EmptyState
          icon="sunny-outline"
          title={t('clearScheduleTitle')}
          message={t('clearScheduleMsg')}
          actionLabel={t('addTodaysTask')}
          onAction={() => onOpenNewTask(getTodayISO())}
        />
      ) : (
        stats.todayTasks.map((task) => (
          <TaskCard key={task.id} task={task} onEdit={onEditTask} />
        ))
      )}

      {/* Upcoming Deadlines */}
      <View style={[styles.sectionHeader, { marginTop: SPACING.md }]}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          {t('upcomingDeadlines')}
        </Text>
        <TouchableOpacity onPress={() => navigation.navigate('Calendar')}>
          <Text style={[styles.seeAll, { color: theme.colors.primary }]}>
            {t('calendarLink')}
          </Text>
        </TouchableOpacity>
      </View>

      {stats.upcoming.length === 0 ? (
        <EmptyState
          icon="calendar-clear-outline"
          title={t('noUpcomingTitle')}
          message={t('noUpcomingMsg')}
        />
      ) : (
        stats.upcoming.map((task) => (
          <TaskCard key={task.id} task={task} onEdit={onEditTask} />
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: SPACING.lg,
    paddingBottom: 110,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  headerTextCol: {
    flex: 1,
    paddingRight: SPACING.sm,
  },
  dateText: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  greeting: {
    fontSize: 23,
    fontWeight: '800',
    marginTop: 2,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 3,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  streakText: {
    fontSize: 13,
    fontWeight: '700',
  },
  progressCard: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  progressSub: {
    fontSize: 13,
    marginTop: 2,
  },
  progressPercent: {
    fontSize: 22,
    fontWeight: '800',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  statCard: {
    width: '47.8%',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.md + 2,
  },
  statIconWrap: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '600',
  },
});
