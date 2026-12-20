import React, { useMemo, useState } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RADIUS, SPACING } from '../constants/theme';
import { useApp } from '../context/AppContext';
import {
  isTaskOverdue,
  isTaskToday,
  isTaskUpcoming,
} from '../utils/dateUtils';
import EmptyState from '../components/EmptyState';
import TaskCard from '../components/TaskCard';

const FILTER_TABS = [
  { key: 'All', labelKey: 'filterAll' },
  { key: 'Today', labelKey: 'filterToday' },
  { key: 'Upcoming', labelKey: 'filterUpcoming' },
  { key: 'Completed', labelKey: 'filterCompleted' },
  { key: 'Overdue', labelKey: 'filterOverdue' },
];

export default function TasksScreen({ onOpenNewTask, onEditTask }) {
  const { theme, tasks, t } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = tasks.filter((task) => {
      if (q) {
        const matchesTitle = task.title.toLowerCase().includes(q);
        const matchesDesc = (task.description || '').toLowerCase().includes(q);
        if (!matchesTitle && !matchesDesc) return false;
      }

      switch (activeFilter) {
        case 'Today':
          return isTaskToday(task);
        case 'Upcoming':
          return isTaskUpcoming(task);
        case 'Completed':
          return task.isCompleted;
        case 'Overdue':
          return isTaskOverdue(task);
        default:
          return true;
      }
    });

    return [...list].sort((a, b) => {
      if (a.isCompleted !== b.isCompleted) {
        return a.isCompleted ? 1 : -1;
      }
      const da = a.dueDate || '9999-12-31';
      const db = b.dueDate || '9999-12-31';
      if (da !== db) return da.localeCompare(db);
      return (a.dueTime || '99:99').localeCompare(b.dueTime || '99:99');
    });
  }, [tasks, searchQuery, activeFilter]);

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <View style={styles.topSection}>
        {/* Search Bar */}
        <View
          style={[
            styles.searchBox,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Ionicons
            name="search-outline"
            size={20}
            color={theme.colors.textMuted}
          />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={t('searchPlaceholder')}
            placeholderTextColor={theme.colors.textMuted}
            style={[styles.searchInput, { color: theme.colors.text }]}
          />
          {searchQuery.length > 0 ? (
            <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={8}>
              <Ionicons
                name="close-circle"
                size={18}
                color={theme.colors.textMuted}
              />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Simple Filter Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTER_TABS.map((tab) => {
            const active = activeFilter === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                onPress={() => setActiveFilter(tab.key)}
                style={[
                  styles.filterTab,
                  {
                    backgroundColor: active
                      ? theme.colors.primary
                      : theme.colors.surface,
                    borderColor: active
                      ? theme.colors.primary
                      : theme.colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterTabText,
                    {
                      color: active ? '#FFFFFF' : theme.colors.textSecondary,
                    },
                  ]}
                >
                  {t(tab.labelKey)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <Text style={[styles.countText, { color: theme.colors.textMuted }]}>
          {filteredTasks.length === 1
            ? t('taskCountOne')
            : t('taskCountMany', { count: filteredTasks.length })}
        </Text>
      </View>

      {/* Task List */}
      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TaskCard task={item} onEdit={onEditTask} />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="clipboard-outline"
            title={
              searchQuery ? t('noMatchingTitle') : t('noTasksFilterTitle')
            }
            message={
              searchQuery ? t('noMatchingMsg') : t('noTasksFilterMsg')
            }
            actionLabel={t('createTask')}
            onAction={() => onOpenNewTask()}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topSection: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 2,
  },
  filterRow: {
    gap: SPACING.sm,
    paddingBottom: SPACING.sm,
  },
  filterTab: {
    paddingHorizontal: SPACING.md + 2,
    paddingVertical: SPACING.xs + 3,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: '600',
  },
  countText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: SPACING.xs,
  },
  listContent: {
    padding: SPACING.lg,
    paddingBottom: 110,
  },
});
