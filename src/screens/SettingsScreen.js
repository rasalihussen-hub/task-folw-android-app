import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { RADIUS, SPACING } from '../constants/theme';
import { useApp } from '../context/AppContext';
import {
  configureNotifications,
  sendTestNotification,
} from '../services/notificationService';
import {
  exportTasksBackup,
  importTasksBackup,
} from '../services/backupService';

export default function SettingsScreen() {
  const { theme, settings, t, changeSetting, refreshData } = useApp();

  const [nameInput, setNameInput] = useState(settings.userName || 'Alex');
  const [busyBackup, setBusyBackup] = useState(false);

  const isDark = settings.themeMode === 'dark';
  const appVersion = Constants.expoConfig?.version || '1.0.0';

  const handleToggleTheme = (val) => {
    changeSetting('themeMode', val ? 'dark' : 'light');
  };

  const handleToggleNotifications = async (val) => {
    if (val) {
      const granted = await configureNotifications();
      if (!granted) {
        Alert.alert(t('permRequired'), t('permRequiredMsg'));
        return;
      }
    }
    await changeSetting('notificationsEnabled', val);
  };

  const handleSaveName = async () => {
    const trimmed = nameInput.trim();
    if (!trimmed) {
      Alert.alert(t('invalidName'), t('invalidNameMsg'));
      return;
    }
    await changeSetting('userName', trimmed);
    Alert.alert(t('saved'), t('nameUpdated'));
  };

  const handleExport = async () => {
    setBusyBackup(true);
    try {
      const res = await exportTasksBackup();
      Alert.alert(
        t('saved'),
        `Exported ${res.taskCount} tasks to a JSON backup file.`
      );
    } catch (err) {
      Alert.alert('Export Failed', err.message || 'Could not export backup.');
    } finally {
      setBusyBackup(false);
    }
  };

  const handleImport = () => {
    Alert.alert(t('restoreConfirmTitle'), t('restoreConfirmMsg'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('restore'),
        onPress: async () => {
          setBusyBackup(true);
          try {
            const res = await importTasksBackup();
            if (!res.canceled) {
              await refreshData();
              Alert.alert(
                t('saved'),
                `Restored ${res.taskCount} tasks from backup.`
              );
            }
          } catch (err) {
            Alert.alert(
              'Restore Failed',
              err.message || 'Invalid backup file.'
            );
          } finally {
            setBusyBackup(false);
          }
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Profile */}
      <Text style={[styles.sectionLabel, { color: theme.colors.textMuted }]}>
        {t('profileSection')}
      </Text>
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          },
        ]}
      >
        <Text style={[styles.rowTitle, { color: theme.colors.text }]}>
          {t('displayName')}
        </Text>
        <View style={styles.nameRow}>
          <TextInput
            value={nameInput}
            onChangeText={setNameInput}
            placeholder={t('yourName')}
            placeholderTextColor={theme.colors.textMuted}
            style={[
              styles.nameInput,
              {
                backgroundColor: theme.colors.surfaceSecondary,
                color: theme.colors.text,
                borderColor: theme.colors.border,
              },
            ]}
          />
          <TouchableOpacity
            onPress={handleSaveName}
            style={[styles.saveBtn, { backgroundColor: theme.colors.primary }]}
          >
            <Text style={styles.saveBtnText}>{t('save')}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Preferences: Language, Calendar, Theme, Notifications */}
      <Text style={[styles.sectionLabel, { color: theme.colors.textMuted }]}>
        {t('preferencesSection')}
      </Text>
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          },
        ]}
      >
        {/* Language */}
        <Text
          style={[
            styles.rowTitle,
            { color: theme.colors.text, marginBottom: SPACING.sm },
          ]}
        >
          {t('languageLabel')}
        </Text>
        <View style={styles.segRow}>
          {[
            { key: 'en', label: 'English' },
            { key: 'am', label: 'አማርኛ (Amharic)' },
          ].map((opt) => {
            const active = settings.language === opt.key;
            return (
              <TouchableOpacity
                key={opt.key}
                onPress={() => changeSetting('language', opt.key)}
                style={[
                  styles.segChip,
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
                    styles.segText,
                    {
                      color: active
                        ? theme.colors.primary
                        : theme.colors.textSecondary,
                    },
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View
          style={[styles.divider, { backgroundColor: theme.colors.border }]}
        />

        {/* Calendar Type */}
        <Text
          style={[
            styles.rowTitle,
            { color: theme.colors.text, marginBottom: SPACING.sm },
          ]}
        >
          {t('calendarSystemLabel')}
        </Text>
        <View style={styles.segRow}>
          {[
            { key: 'ethiopian', label: t('ethiopian') },
            { key: 'gregorian', label: t('gregorian') },
          ].map((opt) => {
            const active = settings.calendarType === opt.key;
            return (
              <TouchableOpacity
                key={opt.key}
                onPress={() => changeSetting('calendarType', opt.key)}
                style={[
                  styles.segChip,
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
                    styles.segText,
                    {
                      color: active
                        ? theme.colors.primary
                        : theme.colors.textSecondary,
                    },
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View
          style={[styles.divider, { backgroundColor: theme.colors.border }]}
        />

        {/* Dark Mode */}
        <View style={styles.settingRow}>
          <View style={styles.rowLeft}>
            <Ionicons
              name={isDark ? 'moon' : 'sunny'}
              size={20}
              color={theme.colors.primary}
            />
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: theme.colors.text }]}>
                {t('darkMode')}
              </Text>
              <Text style={[styles.rowSub, { color: theme.colors.textMuted }]}>
                {t('darkModeSub')}
              </Text>
            </View>
          </View>
          <Switch
            value={isDark}
            onValueChange={handleToggleTheme}
            trackColor={{
              false: theme.colors.border,
              true: theme.colors.primary + '88',
            }}
            thumbColor={isDark ? theme.colors.primary : '#F4F4F5'}
          />
        </View>

        <View
          style={[styles.divider, { backgroundColor: theme.colors.border }]}
        />

        {/* Notifications */}
        <View style={styles.settingRow}>
          <View style={styles.rowLeft}>
            <Ionicons
              name="notifications-outline"
              size={20}
              color={theme.colors.primary}
            />
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: theme.colors.text }]}>
                {t('taskReminders')}
              </Text>
              <Text style={[styles.rowSub, { color: theme.colors.textMuted }]}>
                {t('taskRemindersSub')}
              </Text>
            </View>
          </View>
          <Switch
            value={settings.notificationsEnabled}
            onValueChange={handleToggleNotifications}
            trackColor={{
              false: theme.colors.border,
              true: theme.colors.primary + '88',
            }}
            thumbColor={
              settings.notificationsEnabled ? theme.colors.primary : '#F4F4F5'
            }
          />
        </View>

        <TouchableOpacity
          onPress={async () => {
            const ok = await sendTestNotification();
            if (!ok) {
              Alert.alert(t('permRequired'), t('permRequiredMsg'));
            }
          }}
          style={[
            styles.testNotifBtn,
            { backgroundColor: theme.colors.primaryLight },
          ]}
        >
          <Ionicons
            name="notifications"
            size={16}
            color={theme.colors.primary}
          />
          <Text
            style={[styles.testNotifText, { color: theme.colors.primary }]}
          >
            Test Notification (2s)
          </Text>
        </TouchableOpacity>
      </View>

      {/* Data Backup & Restore */}
      <Text style={[styles.sectionLabel, { color: theme.colors.textMuted }]}>
        {t('backupSection')}
      </Text>
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          },
        ]}
      >
        <TouchableOpacity
          onPress={handleExport}
          disabled={busyBackup}
          style={styles.actionRow}
        >
          <View style={styles.rowLeft}>
            <Ionicons
              name="cloud-upload-outline"
              size={20}
              color={theme.colors.primary}
            />
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: theme.colors.text }]}>
                {t('exportBackup')}
              </Text>
              <Text style={[styles.rowSub, { color: theme.colors.textMuted }]}>
                {t('exportBackupSub')}
              </Text>
            </View>
          </View>
          <Ionicons
            name="chevron-forward"
            size={18}
            color={theme.colors.textMuted}
          />
        </TouchableOpacity>

        <View
          style={[styles.divider, { backgroundColor: theme.colors.border }]}
        />

        <TouchableOpacity
          onPress={handleImport}
          disabled={busyBackup}
          style={styles.actionRow}
        >
          <View style={styles.rowLeft}>
            <Ionicons
              name="cloud-download-outline"
              size={20}
              color={theme.colors.success}
            />
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: theme.colors.text }]}>
                {t('restoreBackup')}
              </Text>
              <Text style={[styles.rowSub, { color: theme.colors.textMuted }]}>
                {t('restoreBackupSub')}
              </Text>
            </View>
          </View>
          <Ionicons
            name="chevron-forward"
            size={18}
            color={theme.colors.textMuted}
          />
        </TouchableOpacity>
      </View>

      {/* About */}
      <Text style={[styles.sectionLabel, { color: theme.colors.textMuted }]}>
        {t('aboutSection')}
      </Text>
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          },
        ]}
      >
        <Text style={[styles.aboutTitle, { color: theme.colors.text }]}>
          {t('aboutTitle')}
        </Text>
        <Text
          style={[styles.aboutDesc, { color: theme.colors.textSecondary }]}
        >
          {t('aboutDesc')}
        </Text>
        <View style={styles.versionRow}>
          <Text style={[styles.rowSub, { color: theme.colors.textMuted }]}>
            {t('appVersion')}
          </Text>
          <Text style={[styles.versionText, { color: theme.colors.primary }]}>
            v{appVersion}
          </Text>
        </View>
      </View>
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
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginBottom: SPACING.sm,
    marginTop: SPACING.sm,
    marginLeft: 4,
  },
  card: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  nameRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  nameInput: {
    flex: 1,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    fontSize: 15,
  },
  saveBtn: {
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  segRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  segChip: {
    flex: 1,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  segText: {
    fontSize: 13,
    fontWeight: '600',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    flex: 1,
    paddingRight: SPACING.sm,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  rowSub: {
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginVertical: SPACING.md,
  },
  aboutTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  aboutDesc: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: SPACING.md,
  },
  versionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  versionText: {
    fontSize: 14,
    fontWeight: '700',
  },
  testNotifBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.md,
  },
  testNotifText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
