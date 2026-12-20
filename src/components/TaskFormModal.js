import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import {
  RADIUS,
  RECURRING_OPTIONS,
  REMINDER_OPTIONS,
  SPACING,
} from '../constants/theme';
import { useApp } from '../context/AppContext';
import {
  combineDateAndTime,
  formatDateISO,
  formatDisplayTime,
  formatShortDate,
  formatTime24,
  getTodayISO,
} from '../utils/dateUtils';
import { formatEthiopianDate } from '../utils/ethiopianCalendar';

const REMINDER_KEY_MAP = {
  0: 'remAtTime',
  5: 'rem5m',
  15: 'rem15m',
  30: 'rem30m',
  60: 'rem1h',
  1440: 'rem1d',
};

const REPEAT_KEY_MAP = {
  none: 'repeatNone',
  daily: 'repeatDaily',
  weekly: 'repeatWeekly',
  monthly: 'repeatMonthly',
};

export default function TaskFormModal({
  visible,
  onClose,
  editingTask = null,
  initialDate = null,
}) {
  const { theme, settings, t, addTask, editTask } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(null);
  const [dueTime, setDueTime] = useState(null);
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderMinutesBefore, setReminderMinutesBefore] = useState(15);
  const [recurring, setRecurring] = useState('none');

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    if (editingTask) {
      setTitle(editingTask.title || '');
      setDescription(editingTask.description || '');
      setDueDate(editingTask.dueDate || null);
      setDueTime(editingTask.dueTime || null);
      setReminderEnabled(Boolean(editingTask.reminderEnabled));
      setReminderMinutesBefore(editingTask.reminderMinutesBefore ?? 15);
      setRecurring(editingTask.recurring || 'none');
    } else {
      setTitle('');
      setDescription('');
      setDueDate(initialDate || getTodayISO());
      setDueTime(null);
      setReminderEnabled(false);
      setReminderMinutesBefore(15);
      setRecurring('none');
    }
  }, [visible, editingTask, initialDate]);

  const handleDateChange = (event, selected) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (event?.type === 'dismissed') return;
    if (selected) {
      setDueDate(formatDateISO(selected));
    }
  };

  const handleTimeChange = (event, selected) => {
    if (Platform.OS === 'android') {
      setShowTimePicker(false);
    }
    if (event?.type === 'dismissed') return;
    if (selected) {
      setDueTime(formatTime24(selected));
      if (!dueDate) {
        setDueDate(getTodayISO());
      }
    }
  };

  const handleToggleReminder = (val) => {
    if (val && !dueDate) {
      setDueDate(getTodayISO());
    }
    if (val && !dueTime) {
      const nextHour = new Date();
      nextHour.setHours(nextHour.getHours() + 1, 0, 0, 0);
      setDueTime(formatTime24(nextHour));
    }
    setReminderEnabled(val);
  };

  const handleSave = async () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      Alert.alert(t('missingTitle'), t('missingTitleMsg'));
      return;
    }

    if (reminderEnabled && !dueDate) {
      Alert.alert(t('dueDateReq'), t('dueDateReqMsg'));
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: trimmedTitle,
        description: description.trim(),
        category: editingTask?.category || 'Personal',
        priority: editingTask?.priority || 'Medium',
        dueDate,
        dueTime,
        reminderEnabled,
        reminderMinutesBefore,
        recurring,
      };

      if (editingTask) {
        await editTask(editingTask.id, payload);
      } else {
        await addTask(payload);
      }
      onClose();
    } catch (err) {
      Alert.alert(t('saveFailed'), err.message || 'Could not save task.');
    } finally {
      setSaving(false);
    }
  };

  const pickerDateValue = dueDate
    ? combineDateAndTime(dueDate, dueTime || '09:00')
    : new Date();

  const displayDateLabel = (iso) => {
    if (!iso) return t('setDate');
    if (iso === getTodayISO()) return t('today');
    if (settings.calendarType === 'ethiopian') {
      return formatEthiopianDate(iso, settings.language);
    }
    return formatShortDate(iso);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.overlay, { backgroundColor: theme.colors.overlay }]}
      >
        <View style={[styles.sheet, { backgroundColor: theme.colors.surface }]}>
          <View
            style={[styles.header, { borderBottomColor: theme.colors.border }]}
          >
            <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
              {editingTask ? t('editTask') : t('newTask')}
            </Text>
            <TouchableOpacity onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={24} color={theme.colors.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollBody}
          >
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
              {t('titleLabel')}
            </Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder={t('titlePlaceholder')}
              placeholderTextColor={theme.colors.textMuted}
              maxLength={120}
              style={[
                styles.input,
                {
                  backgroundColor: theme.colors.surfaceSecondary,
                  color: theme.colors.text,
                  borderColor: theme.colors.border,
                },
              ]}
            />

            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
              {t('descLabel')}
            </Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder={t('descPlaceholder')}
              placeholderTextColor={theme.colors.textMuted}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              style={[
                styles.input,
                styles.textArea,
                {
                  backgroundColor: theme.colors.surfaceSecondary,
                  color: theme.colors.text,
                  borderColor: theme.colors.border,
                },
              ]}
            />

            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
              {t('dueDateTime')}
            </Text>
            <View style={styles.rowGap}>
              <TouchableOpacity
                onPress={() => setShowDatePicker(true)}
                style={[
                  styles.pickerBtn,
                  {
                    backgroundColor: theme.colors.surfaceSecondary,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="calendar-outline"
                  size={18}
                  color={theme.colors.primary}
                />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.pickerText,
                    {
                      color: dueDate
                        ? theme.colors.text
                        : theme.colors.textMuted,
                    },
                  ]}
                >
                  {displayDateLabel(dueDate)}
                </Text>
                {dueDate ? (
                  <TouchableOpacity
                    onPress={() => {
                      setDueDate(null);
                      setDueTime(null);
                      setReminderEnabled(false);
                    }}
                    hitSlop={8}
                  >
                    <Ionicons
                      name="close-circle"
                      size={16}
                      color={theme.colors.textMuted}
                    />
                  </TouchableOpacity>
                ) : null}
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setShowTimePicker(true)}
                style={[
                  styles.pickerBtn,
                  {
                    backgroundColor: theme.colors.surfaceSecondary,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="time-outline"
                  size={18}
                  color={theme.colors.primary}
                />
                <Text
                  style={[
                    styles.pickerText,
                    {
                      color: dueTime
                        ? theme.colors.text
                        : theme.colors.textMuted,
                    },
                  ]}
                >
                  {dueTime ? formatDisplayTime(dueTime) : t('setTime')}
                </Text>
                {dueTime ? (
                  <TouchableOpacity
                    onPress={() => setDueTime(null)}
                    hitSlop={8}
                  >
                    <Ionicons
                      name="close-circle"
                      size={16}
                      color={theme.colors.textMuted}
                    />
                  </TouchableOpacity>
                ) : null}
              </TouchableOpacity>
            </View>

            {showDatePicker ? (
              <DateTimePicker
                value={pickerDateValue}
                mode="date"
                display="default"
                onChange={handleDateChange}
              />
            ) : null}

            {showTimePicker ? (
              <DateTimePicker
                value={pickerDateValue}
                mode="time"
                display="default"
                onChange={handleTimeChange}
              />
            ) : null}

            <View
              style={[
                styles.switchCard,
                {
                  backgroundColor: theme.colors.surfaceSecondary,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <View style={styles.switchLeft}>
                <Ionicons
                  name="notifications-outline"
                  size={20}
                  color={theme.colors.primary}
                />
                <View>
                  <Text style={[styles.switchTitle, { color: theme.colors.text }]}>
                    {t('reminderTitle')}
                  </Text>
                  <Text
                    style={[
                      styles.switchSub,
                      { color: theme.colors.textMuted },
                    ]}
                  >
                    {t('reminderSub')}
                  </Text>
                </View>
              </View>
              <Switch
                value={reminderEnabled}
                onValueChange={handleToggleReminder}
                trackColor={{
                  false: theme.colors.border,
                  true: theme.colors.primary + '88',
                }}
                thumbColor={
                  reminderEnabled ? theme.colors.primary : '#F4F4F5'
                }
              />
            </View>

            {reminderEnabled ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipScroll}
              >
                {REMINDER_OPTIONS.map((opt) => {
                  const active = reminderMinutesBefore === opt.minutes;
                  return (
                    <TouchableOpacity
                      key={opt.minutes}
                      onPress={() => setReminderMinutesBefore(opt.minutes)}
                      style={[
                        styles.smallChip,
                        {
                          backgroundColor: active
                            ? theme.colors.primaryLight
                            : theme.colors.surfaceSecondary,
                          borderColor: active
                            ? theme.colors.primary
                            : theme.colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.smallChipText,
                          {
                            color: active
                              ? theme.colors.primary
                              : theme.colors.textSecondary,
                          },
                        ]}
                      >
                        {t(REMINDER_KEY_MAP[opt.minutes])}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            ) : null}

            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
              {t('repeatLabel')}
            </Text>
            <View style={styles.rowGap}>
              {RECURRING_OPTIONS.map((opt) => {
                const active = recurring === opt.value;
                return (
                  <TouchableOpacity
                    key={opt.value}
                    onPress={() => setRecurring(opt.value)}
                    style={[
                      styles.smallChip,
                      {
                        flex: 1,
                        alignItems: 'center',
                        backgroundColor: active
                          ? theme.colors.primaryLight
                          : theme.colors.surfaceSecondary,
                        borderColor: active
                          ? theme.colors.primary
                          : theme.colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.smallChipText,
                        {
                          color: active
                            ? theme.colors.primary
                            : theme.colors.textSecondary,
                        },
                      ]}
                    >
                      {t(REPEAT_KEY_MAP[opt.value])}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>

          <View
            style={[styles.footer, { borderTopColor: theme.colors.border }]}
          >
            <TouchableOpacity
              onPress={onClose}
              style={[
                styles.footerBtn,
                { backgroundColor: theme.colors.surfaceSecondary },
              ]}
            >
              <Text style={[styles.footerBtnText, { color: theme.colors.text }]}>
                {t('cancel')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              disabled={saving}
              style={[
                styles.footerBtn,
                styles.saveBtn,
                { backgroundColor: theme.colors.primary },
              ]}
            >
              <Text style={[styles.footerBtnText, { color: '#FFFFFF' }]}>
                {saving
                  ? t('saving')
                  : editingTask
                  ? t('saveChanges')
                  : t('createTask')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: RADIUS.xl + 4,
    borderTopRightRadius: RADIUS.xl + 4,
    maxHeight: '88%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.lg,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  scrollBody: {
    padding: SPACING.xl,
    paddingBottom: SPACING.xxl,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: SPACING.xs + 2,
    marginTop: SPACING.md,
  },
  input: {
    borderRadius: RADIUS.md,
    borderWidth: 1,
    paddingHorizontal: SPACING.md + 2,
    paddingVertical: SPACING.md,
    fontSize: 15,
  },
  textArea: {
    minHeight: 78,
  },
  rowGap: {
    flexDirection: 'row',
    gap: SPACING.sm + 2,
  },
  chipScroll: {
    gap: SPACING.sm,
    paddingVertical: 2,
  },
  pickerBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  pickerText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  switchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  switchLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    flex: 1,
  },
  switchTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  switchSub: {
    fontSize: 12,
    marginTop: 2,
  },
  smallChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  smallChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    gap: SPACING.md,
    padding: SPACING.lg,
    borderTopWidth: 1,
  },
  footerBtn: {
    flex: 1,
    paddingVertical: SPACING.md + 2,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  saveBtn: {
    flex: 1.6,
  },
  footerBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
