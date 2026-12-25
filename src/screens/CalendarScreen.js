import React, { useMemo, useState } from 'react';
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
  formatShortDate,
  getCalendarMonthDays,
  getTodayISO,
  isTaskUpcoming,
} from '../utils/dateUtils';
import {
  ETHIOPIAN_MONTHS_AM,
  ETHIOPIAN_MONTHS_EN,
  WEEKDAYS_AM,
  WEEKDAYS_EN,
  formatEthiopianDate,
  getEthiopianCalendarMonthCells,
  gregorianISOToEthiopian,
} from '../utils/ethiopianCalendar';
import EmptyState from '../components/EmptyState';
import TaskCard from '../components/TaskCard';

export default function CalendarScreen({ onOpenNewTask, onEditTask }) {
  const { theme, tasks, settings, t, changeSetting } = useApp();
  const todayISO = getTodayISO();
  const now = new Date();
  const todayEth = gregorianISOToEthiopian(todayISO);

  const isEthiopian = settings.calendarType === 'ethiopian';
  const lang = settings.language || 'en';
  const weekdays = lang === 'am' ? WEEKDAYS_AM : WEEKDAYS_EN;

  // Gregorian view state
  const [gregYear, setGregYear] = useState(now.getFullYear());
  const [gregMonth, setGregMonth] = useState(now.getMonth());

  // Ethiopian view state
  const [ethYear, setEthYear] = useState(todayEth.year);
  const [ethMonth, setEthMonth] = useState(todayEth.month);

  const [selectedDate, setSelectedDate] = useState(todayISO);

  const monthTitle = useMemo(() => {
    if (isEthiopian) {
      const names = lang === 'am' ? ETHIOPIAN_MONTHS_AM : ETHIOPIAN_MONTHS_EN;
      return `${names[ethMonth - 1]} ${ethYear}`;
    }
    const d = new Date(gregYear, gregMonth, 1);
    return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }, [isEthiopian, lang, ethMonth, ethYear, gregYear, gregMonth]);

  const cells = useMemo(() => {
    if (isEthiopian) {
      return getEthiopianCalendarMonthCells(ethYear, ethMonth);
    }
    return getCalendarMonthDays(gregYear, gregMonth);
  }, [isEthiopian, ethYear, ethMonth, gregYear, gregMonth]);

  const tasksByDate = useMemo(() => {
    const map = {};
    for (const item of tasks) {
      if (!item.dueDate) continue;
      if (!map[item.dueDate]) map[item.dueDate] = [];
      map[item.dueDate].push(item);
    }
    return map;
  }, [tasks]);

  const selectedTasks = useMemo(
    () => tasksByDate[selectedDate] || [],
    [tasksByDate, selectedDate]
  );

  const upcomingDeadlines = useMemo(
    () => tasks.filter((item) => isTaskUpcoming(item)).slice(0, 5),
    [tasks]
  );

  const goPrevMonth = () => {
    if (isEthiopian) {
      if (ethMonth === 1) {
        setEthYear((y) => y - 1);
        setEthMonth(13);
      } else {
        setEthMonth((m) => m - 1);
      }
      return;
    }
    if (gregMonth === 0) {
      setGregYear((y) => y - 1);
      setGregMonth(11);
    } else {
      setGregMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (isEthiopian) {
      if (ethMonth === 13) {
        setEthYear((y) => y + 1);
        setEthMonth(1);
      } else {
        setEthMonth((m) => m + 1);
      }
      return;
    }
    if (gregMonth === 11) {
      setGregYear((y) => y + 1);
      setGregMonth(0);
    } else {
      setGregMonth((m) => m + 1);
    }
  };

  const jumpToToday = () => {
    const d = new Date();
    const tIso = getTodayISO();
    const tEth = gregorianISOToEthiopian(tIso);
    setGregYear(d.getFullYear());
    setGregMonth(d.getMonth());
    setEthYear(tEth.year);
    setEthMonth(tEth.month);
    setSelectedDate(tIso);
  };

  const formatSelectedLabel = (iso) => {
    if (iso === todayISO) return t('today');
    if (isEthiopian) {
      return formatEthiopianDate(iso, lang);
    }
    return formatShortDate(iso);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Calendar Card */}
      <View
        style={[
          styles.calendarCard,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          },
        ]}
      >
        {/* Calendar Type Switcher (Ethiopian / Gregorian) */}
        <View
          style={[
            styles.modeSwitch,
            { backgroundColor: theme.colors.surfaceSecondary },
          ]}
        >
          <TouchableOpacity
            onPress={() => changeSetting('calendarType', 'ethiopian')}
            style={[
              styles.modeBtn,
              isEthiopian && { backgroundColor: theme.colors.primary },
            ]}
          >
            <Text
              style={[
                styles.modeBtnText,
                {
                  color: isEthiopian ? '#FFFFFF' : theme.colors.textSecondary,
                },
              ]}
            >
              {t('ethiopian')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => changeSetting('calendarType', 'gregorian')}
            style={[
              styles.modeBtn,
              !isEthiopian && { backgroundColor: theme.colors.primary },
            ]}
          >
            <Text
              style={[
                styles.modeBtnText,
                {
                  color: !isEthiopian ? '#FFFFFF' : theme.colors.textSecondary,
                },
              ]}
            >
              {t('gregorian')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Month Navigation */}
        <View style={styles.monthHeader}>
          <TouchableOpacity onPress={goPrevMonth} style={styles.navBtn}>
            <Ionicons
              name="chevron-back"
              size={20}
              color={theme.colors.text}
            />
          </TouchableOpacity>
          <View style={styles.monthCenter}>
            <Text style={[styles.monthTitle, { color: theme.colors.text }]}>
              {monthTitle}
            </Text>
            <TouchableOpacity
              onPress={jumpToToday}
              style={[
                styles.todayBtn,
                { backgroundColor: theme.colors.primaryLight },
              ]}
            >
              <Text
                style={[styles.todayBtnText, { color: theme.colors.primary }]}
              >
                {t('today')}
              </Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity onPress={goNextMonth} style={styles.navBtn}>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={theme.colors.text}
            />
          </TouchableOpacity>
        </View>

        {/* Weekday Headers */}
        <View style={styles.weekRow}>
          {weekdays.map((day) => (
            <Text
              key={day}
              numberOfLines={1}
              style={[styles.weekdayText, { color: theme.colors.textMuted }]}
            >
              {day}
            </Text>
          ))}
        </View>

        {/* Days Grid with Tick / X indicators */}
        <View style={styles.grid}>
          {cells.map((cell, index) => {
            if (!cell) {
              return <View key={`empty-${index}`} style={styles.dayCell} />;
            }

            const isSelected = cell.dateISO === selectedDate;
            const isToday = cell.dateISO === todayISO;
            const dayTasks = tasksByDate[cell.dateISO] || [];

            return (
              <TouchableOpacity
                key={cell.dateISO}
                onPress={() => setSelectedDate(cell.dateISO)}
                style={[
                  styles.dayCell,
                  isSelected && {
                    backgroundColor: theme.colors.primary,
                    borderRadius: RADIUS.md,
                  },
                  !isSelected &&
                    isToday && {
                      borderWidth: 1.5,
                      borderColor: theme.colors.primary,
                      borderRadius: RADIUS.md,
                    },
                ]}
              >
                <Text
                  style={[
                    styles.dayNumber,
                    {
                      color: isSelected
                        ? '#FFFFFF'
                        : isToday
                        ? theme.colors.primary
                        : theme.colors.text,
                      fontWeight: isSelected || isToday ? '700' : '500',
                    },
                  ]}
                >
                  {cell.day}
                </Text>

                {/* Individual tick for every task on this day */}
                {dayTasks.length > 0 ? (
                  <View style={styles.tickRow}>
                    {dayTasks.map((item) => {
                      const isDone =
                        item.status === 'done' || item.isCompleted;
                      const isNotDone = item.status === 'not_done';
                      if (isDone) {
                        return (
                          <Ionicons
                            key={item.id}
                            name="checkmark-circle"
                            size={10}
                            color={
                              isSelected ? '#A7F3D0' : theme.colors.success
                            }
                          />
                        );
                      }
                      if (isNotDone) {
                        return (
                          <Ionicons
                            key={item.id}
                            name="close-circle"
                            size={10}
                            color={isSelected ? '#FECACA' : theme.colors.danger}
                          />
                        );
                      }
                      return (
                        <View
                          key={item.id}
                          style={[
                            styles.pendingDot,
                            {
                              backgroundColor: isSelected
                                ? '#FFFFFF'
                                : theme.colors.primary,
                            },
                          ]}
                        />
                      );
                    })}
                  </View>
                ) : (
                  <View style={styles.tickRow} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Selected Date Tasks */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          {t('tasksForDate', { date: formatSelectedLabel(selectedDate) })}
        </Text>
        <TouchableOpacity
          onPress={() => onOpenNewTask(selectedDate)}
          style={[
            styles.addDateBtn,
            { backgroundColor: theme.colors.primaryLight },
          ]}
        >
          <Ionicons name="add" size={16} color={theme.colors.primary} />
          <Text style={[styles.addDateText, { color: theme.colors.primary }]}>
            {t('addTask')}
          </Text>
        </TouchableOpacity>
      </View>

      {selectedTasks.length > 0 ? (
        <Text style={[styles.tickHint, { color: theme.colors.textMuted }]}>
          {t('tapToTickHint')}
        </Text>
      ) : null}

      {selectedTasks.length === 0 ? (
        <EmptyState
          icon="calendar-outline"
          title={t('noTasksDateTitle')}
          message={t('noTasksDateMsg', {
            date: formatSelectedLabel(selectedDate),
          })}
          actionLabel={t('addTaskForDate')}
          onAction={() => onOpenNewTask(selectedDate)}
        />
      ) : (
        selectedTasks.map((task) => (
          <TaskCard key={task.id} task={task} onEdit={onEditTask} />
        ))
      )}

      {/* Upcoming Deadlines */}
      <Text
        style={[
          styles.sectionTitle,
          {
            color: theme.colors.text,
            marginTop: SPACING.lg,
            marginBottom: SPACING.md,
          },
        ]}
      >
        {t('upcomingDeadlines')}
      </Text>
      {upcomingDeadlines.length === 0 ? (
        <EmptyState
          icon="time-outline"
          title={t('noUpcomingTitle')}
          message={t('noUpcomingMsg')}
        />
      ) : (
        upcomingDeadlines.map((task) => (
          <TaskCard key={`up-${task.id}`} task={task} onEdit={onEditTask} />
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
  calendarCard: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.md,
    marginBottom: SPACING.xl,
  },
  modeSwitch: {
    flexDirection: 'row',
    borderRadius: RADIUS.md,
    padding: 3,
    marginBottom: SPACING.md,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: RADIUS.sm + 2,
    alignItems: 'center',
  },
  modeBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  navBtn: {
    padding: SPACING.sm,
  },
  monthCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  monthTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  todayBtn: {
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  todayBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: SPACING.xs,
  },
  weekdayText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.285%',
    minHeight: 54,
    paddingVertical: 4,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  dayNumber: {
    fontSize: 14,
  },
  tickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 2,
    marginTop: 2,
    minHeight: 12,
    maxWidth: 44,
  },
  pendingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    flex: 1,
    paddingRight: SPACING.sm,
  },
  tickHint: {
    fontSize: 12,
    marginBottom: SPACING.md,
  },
  addDateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  addDateText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
