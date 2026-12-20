import React, { useRef } from 'react';
import {
  Alert,
  Animated,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RADIUS, SPACING } from '../constants/theme';
import { useApp } from '../context/AppContext';
import {
  formatDisplayTime,
  formatShortDate,
  getTodayISO,
} from '../utils/dateUtils';
import { formatEthiopianDate } from '../utils/ethiopianCalendar';

export default function TaskCard({ task, onEdit }) {
  const { theme, settings, t, setTaskStatus, removeTask } = useApp();
  const translateX = useRef(new Animated.Value(0)).current;

  const status = task.status || (task.isCompleted ? 'done' : 'none');
  const isDone = status === 'done';
  const isNotDone = status === 'not_done';

  // When Done -> whole card/button is green; when Not Done (X) -> whole card/button is red; when None -> neutral
  const cardBg = isDone
    ? theme.colors.success
    : isNotDone
    ? theme.colors.danger
    : theme.colors.surface;
  const cardBorder = isDone
    ? theme.colors.success
    : isNotDone
    ? theme.colors.danger
    : theme.colors.border;
  const titleColor = isDone || isNotDone ? '#FFFFFF' : theme.colors.text;
  const subColor =
    isDone || isNotDone ? 'rgba(255,255,255,0.88)' : theme.colors.textSecondary;
  const iconColor = isDone || isNotDone ? '#FFFFFF' : theme.colors.textMuted;

  const formatCardDate = (dateISO) => {
    if (!dateISO) return '';
    if (dateISO === getTodayISO()) return t('today');
    if (settings.calendarType === 'ethiopian') {
      return formatEthiopianDate(dateISO, settings.language);
    }
    return formatShortDate(dateISO);
  };

  const confirmDelete = () => {
    Alert.alert(
      t('deleteTaskTitle'),
      t('deleteTaskConfirm', { title: task.title }),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('delete'),
          style: 'destructive',
          onPress: () => removeTask(task),
        },
      ]
    );
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_evt, gesture) =>
        Math.abs(gesture.dx) > 16 && Math.abs(gesture.dy) < 16,
      onPanResponderMove: (_evt, gesture) => {
        const clamped = Math.max(-110, Math.min(110, gesture.dx));
        translateX.setValue(clamped);
      },
      onPanResponderRelease: (_evt, gesture) => {
        if (gesture.dx > 75) {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
          }).start(() => setTaskStatus(task, 'done'));
        } else if (gesture.dx < -75) {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
          }).start(() => confirmDelete());
        } else {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  return (
    <View style={styles.wrapper}>
      {/* Swipe background hints */}
      <View style={styles.swipeBg}>
        <View
          style={[
            styles.swipeActionLeft,
            { backgroundColor: theme.colors.success },
          ]}
        >
          <Ionicons
            name={isDone ? 'arrow-undo' : 'checkmark-done'}
            size={20}
            color="#FFFFFF"
          />
          <Text style={styles.swipeText}>
            {isDone ? t('swipePending') : t('swipeComplete')}
          </Text>
        </View>
        <View
          style={[
            styles.swipeActionRight,
            { backgroundColor: theme.colors.danger },
          ]}
        >
          <Text style={styles.swipeText}>{t('swipeDelete')}</Text>
          <Ionicons name="trash-outline" size={20} color="#FFFFFF" />
        </View>
      </View>

      <Animated.View
        {...panResponder.panHandlers}
        style={[
          styles.card,
          {
            backgroundColor: cardBg,
            borderColor: cardBorder,
            transform: [{ translateX }],
          },
        ]}
      >
        <TouchableOpacity
          style={styles.cardBody}
          onPress={() => onEdit && onEdit(task)}
          activeOpacity={0.82}
        >
          {/* Top Row: Status Badge + Title + Delete */}
          <View style={styles.topRow}>
            <View
              style={[
                styles.statusCircle,
                {
                  borderColor:
                    isDone || isNotDone
                      ? '#FFFFFF'
                      : theme.colors.textMuted,
                  backgroundColor:
                    isDone || isNotDone
                      ? 'rgba(255,255,255,0.22)'
                      : 'transparent',
                },
              ]}
            >
              {isDone ? (
                <Ionicons name="checkmark" size={16} color="#FFFFFF" />
              ) : isNotDone ? (
                <Ionicons name="close" size={16} color="#FFFFFF" />
              ) : null}
            </View>

            <View style={styles.content}>
              <View style={styles.titleRow}>
                <Text
                  numberOfLines={1}
                  style={[
                    styles.title,
                    {
                      color: titleColor,
                      textDecorationLine: isDone ? 'line-through' : 'none',
                    },
                  ]}
                >
                  {task.title}
                </Text>
                <TouchableOpacity
                  onPress={confirmDelete}
                  hitSlop={10}
                  style={styles.deleteBtn}
                >
                  <Ionicons
                    name="trash-outline"
                    size={17}
                    color={isDone || isNotDone ? '#FFFFFF' : theme.colors.danger}
                  />
                </TouchableOpacity>
              </View>

              {task.description ? (
                <Text
                  numberOfLines={2}
                  style={[styles.description, { color: subColor }]}
                >
                  {task.description}
                </Text>
              ) : null}

              {/* Date, Time, Reminder, Repeat */}
              {(task.dueDate ||
                task.reminderEnabled ||
                (task.recurring && task.recurring !== 'none')) && (
                <View style={styles.metaRow}>
                  {task.dueDate ? (
                    <View
                      style={[
                        styles.chip,
                        {
                          backgroundColor:
                            isDone || isNotDone
                              ? 'rgba(255,255,255,0.2)'
                              : theme.colors.surfaceSecondary,
                        },
                      ]}
                    >
                      <Ionicons
                        name="calendar-outline"
                        size={12}
                        color={subColor}
                      />
                      <Text style={[styles.chipText, { color: subColor }]}>
                        {formatCardDate(task.dueDate)}
                        {task.dueTime
                          ? ` • ${formatDisplayTime(task.dueTime)}`
                          : ''}
                      </Text>
                    </View>
                  ) : null}

                  {task.reminderEnabled ? (
                    <Ionicons
                      name="notifications-outline"
                      size={14}
                      color={iconColor}
                    />
                  ) : null}

                  {task.recurring && task.recurring !== 'none' ? (
                    <Ionicons
                      name="repeat-outline"
                      size={14}
                      color={iconColor}
                    />
                  ) : null}
                </View>
              )}
            </View>
          </View>

          {/* Bottom Tick Buttons: User manually picks ✓ (Done -> Green) or ✗ (Not Done -> Red) */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              onPress={() => setTaskStatus(task, 'done')}
              activeOpacity={0.85}
              style={[
                styles.tickBtn,
                {
                  backgroundColor: isDone
                    ? 'rgba(255,255,255,0.26)'
                    : isNotDone
                    ? 'rgba(255,255,255,0.14)'
                    : theme.colors.successLight,
                  borderColor: isDone
                    ? '#FFFFFF'
                    : isNotDone
                    ? 'rgba(255,255,255,0.4)'
                    : theme.colors.success + '66',
                },
              ]}
            >
              <Ionicons
                name="checkmark-circle"
                size={16}
                color={isDone || isNotDone ? '#FFFFFF' : theme.colors.success}
              />
              <Text
                style={[
                  styles.tickBtnText,
                  {
                    color:
                      isDone || isNotDone ? '#FFFFFF' : theme.colors.success,
                  },
                ]}
              >
                {t('doneLabel')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setTaskStatus(task, 'not_done')}
              activeOpacity={0.85}
              style={[
                styles.tickBtn,
                {
                  backgroundColor: isNotDone
                    ? 'rgba(255,255,255,0.26)'
                    : isDone
                    ? 'rgba(255,255,255,0.14)'
                    : theme.colors.dangerLight,
                  borderColor: isNotDone
                    ? '#FFFFFF'
                    : isDone
                    ? 'rgba(255,255,255,0.4)'
                    : theme.colors.danger + '66',
                },
              ]}
            >
              <Ionicons
                name="close-circle"
                size={16}
                color={isDone || isNotDone ? '#FFFFFF' : theme.colors.danger}
              />
              <Text
                style={[
                  styles.tickBtnText,
                  {
                    color:
                      isDone || isNotDone ? '#FFFFFF' : theme.colors.danger,
                  },
                ]}
              >
                {t('notDoneLabel')}
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: SPACING.md,
    position: 'relative',
  },
  swipeBg: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },
  swipeActionLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: SPACING.lg,
    gap: 6,
  },
  swipeActionRight: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingRight: SPACING.lg,
    gap: 6,
  },
  swipeText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  card: {
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    overflow: 'hidden',
    elevation: 2,
  },
  cardBody: {
    padding: SPACING.md + 2,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },
  statusCircle: {
    width: 24,
    height: 24,
    borderRadius: RADIUS.full,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  content: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
  },
  deleteBtn: {
    padding: 2,
  },
  description: {
    fontSize: 13,
    marginTop: 4,
    lineHeight: 18,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: SPACING.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  tickBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  tickBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
