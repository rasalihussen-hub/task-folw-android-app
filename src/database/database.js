import * as SQLite from 'expo-sqlite';
import { DEFAULT_CATEGORIES } from '../constants/theme';
import { formatDateISO, getLast7Days, getTodayISO } from '../utils/dateUtils';

let dbInstance = null;

export async function getDatabase() {
  if (!dbInstance) {
    dbInstance = await SQLite.openDatabaseAsync('taskflow.db');
  }
  return dbInstance;
}

export async function initDatabase() {
  const db = await getDatabase();

  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      category TEXT NOT NULL DEFAULT 'Personal',
      priority TEXT NOT NULL DEFAULT 'Medium',
      createdAt TEXT NOT NULL,
      dueDate TEXT,
      dueTime TEXT,
      isCompleted INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'none',
      completedAt TEXT,
      reminderEnabled INTEGER NOT NULL DEFAULT 0,
      reminderMinutesBefore INTEGER NOT NULL DEFAULT 15,
      notificationId TEXT,
      recurring TEXT NOT NULL DEFAULT 'none'
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      icon TEXT NOT NULL DEFAULT 'bookmark-outline',
      color TEXT NOT NULL DEFAULT '#6366F1',
      isCustom INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS completion_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      dateISO TEXT NOT NULL,
      taskId INTEGER
    );
  `);

  // Migrate existing databases to include `status` column
  try {
    await db.execAsync(
      "ALTER TABLE tasks ADD COLUMN status TEXT NOT NULL DEFAULT 'none';"
    );
    await db.execAsync(
      "UPDATE tasks SET status = 'done' WHERE isCompleted = 1;"
    );
  } catch (_err) {
    // Column already exists
  }

  // Seed default categories if empty
  const catCount = await db.getFirstAsync('SELECT COUNT(*) as count FROM categories');
  if (!catCount || catCount.count === 0) {
    for (const cat of DEFAULT_CATEGORIES) {
      await db.runAsync(
        'INSERT OR IGNORE INTO categories (name, icon, color, isCustom) VALUES (?, ?, ?, ?)',
        [cat.name, cat.icon, cat.color, cat.isCustom]
      );
    }
  }

  // Seed default settings if missing
  const defaults = {
    themeMode: 'light',
    notificationsEnabled: 'true',
    defaultPriority: 'Medium',
    userName: 'Alex',
    language: 'en',
    calendarType: 'ethiopian',
  };
  for (const [key, value] of Object.entries(defaults)) {
    await db.runAsync(
      'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)',
      [key, value]
    );
  }

  return db;
}

function mapTaskRow(row) {
  const status = row.status || (row.isCompleted ? 'done' : 'none');
  return {
    ...row,
    status,
    isCompleted: status === 'done' || Boolean(row.isCompleted),
    reminderEnabled: Boolean(row.reminderEnabled),
  };
}

export async function getAllTasks() {
  const db = await getDatabase();
  const rows = await db.getAllAsync(
    'SELECT * FROM tasks ORDER BY isCompleted ASC, dueDate ASC, dueTime ASC, id DESC'
  );
  return rows.map(mapTaskRow);
}

export async function createTask(task) {
  const db = await getDatabase();
  const createdAt = task.createdAt || new Date().toISOString();
  const status = task.status || (task.isCompleted ? 'done' : 'none');
  const isCompleted = status === 'done' ? 1 : 0;
  const result = await db.runAsync(
    `INSERT INTO tasks (
      title, description, category, priority, createdAt,
      dueDate, dueTime, isCompleted, status, completedAt,
      reminderEnabled, reminderMinutesBefore, notificationId, recurring
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      task.title.trim(),
      (task.description || '').trim(),
      task.category || 'Personal',
      task.priority || 'Medium',
      createdAt,
      task.dueDate || null,
      task.dueTime || null,
      isCompleted,
      status,
      task.completedAt || null,
      task.reminderEnabled ? 1 : 0,
      task.reminderMinutesBefore ?? 0,
      task.notificationId || null,
      task.recurring || 'none',
    ]
  );
  const created = await db.getFirstAsync('SELECT * FROM tasks WHERE id = ?', [
    result.lastInsertRowId,
  ]);
  return mapTaskRow(created);
}

export async function updateTask(id, updates) {
  const db = await getDatabase();
  const existing = await db.getFirstAsync('SELECT * FROM tasks WHERE id = ?', [id]);
  if (!existing) return null;

  const merged = {
    ...mapTaskRow(existing),
    ...updates,
  };

  const nextStatus =
    merged.status || (merged.isCompleted ? 'done' : 'none');
  const nextIsCompleted = nextStatus === 'done' ? 1 : 0;

  await db.runAsync(
    `UPDATE tasks SET
      title = ?,
      description = ?,
      category = ?,
      priority = ?,
      dueDate = ?,
      dueTime = ?,
      isCompleted = ?,
      status = ?,
      completedAt = ?,
      reminderEnabled = ?,
      reminderMinutesBefore = ?,
      notificationId = ?,
      recurring = ?
    WHERE id = ?`,
    [
      merged.title.trim(),
      (merged.description || '').trim(),
      merged.category || 'Personal',
      merged.priority || 'Medium',
      merged.dueDate || null,
      merged.dueTime || null,
      nextIsCompleted,
      nextStatus,
      merged.completedAt || null,
      merged.reminderEnabled ? 1 : 0,
      merged.reminderMinutesBefore ?? 0,
      merged.notificationId || null,
      merged.recurring || 'none',
      id,
    ]
  );

  const updated = await db.getFirstAsync('SELECT * FROM tasks WHERE id = ?', [id]);
  return mapTaskRow(updated);
}

export async function autoMarkPastUnmarkedTasks(todayISO = getTodayISO()) {
  const db = await getDatabase();
  await db.runAsync(
    `UPDATE tasks
     SET status = 'not_done', isCompleted = 0
     WHERE dueDate IS NOT NULL
       AND dueDate < ?
       AND isCompleted = 0
       AND (status IS NULL OR status = 'none')`,
    [todayISO]
  );
}

export async function findTaskByTitleAndDate(title, dueDate) {
  const db = await getDatabase();
  return db.getFirstAsync(
    'SELECT * FROM tasks WHERE title = ? AND dueDate = ? LIMIT 1',
    [title.trim(), dueDate]
  );
}

export async function deleteTaskById(id) {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM tasks WHERE id = ?', [id]);
}

export async function logTaskCompletion(taskId, dateISO = getTodayISO()) {
  const db = await getDatabase();
  await db.runAsync(
    'INSERT INTO completion_logs (dateISO, taskId) VALUES (?, ?)',
    [dateISO, taskId]
  );
}

export async function getWeeklyCompletionStats() {
  const db = await getDatabase();
  const days = getLast7Days();
  const startDate = days[0].dateISO;

  const rows = await db.getAllAsync(
    'SELECT dateISO, COUNT(*) as count FROM completion_logs WHERE dateISO >= ? GROUP BY dateISO',
    [startDate]
  );
  const countMap = {};
  for (const r of rows) {
    countMap[r.dateISO] = r.count;
  }

  return days.map((d) => ({
    ...d,
    count: countMap[d.dateISO] || 0,
  }));
}

export async function getCompletionStreak() {
  const db = await getDatabase();
  const rows = await db.getAllAsync(
    'SELECT DISTINCT dateISO FROM completion_logs ORDER BY dateISO DESC'
  );
  if (!rows || rows.length === 0) return 0;

  const dateSet = new Set(rows.map((r) => r.dateISO));
  let streak = 0;
  const cursor = new Date();
  const todayISO = formatDateISO(cursor);

  // If no task completed today yet, allow streak to continue from yesterday
  if (!dateSet.has(todayISO)) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (true) {
    const iso = formatDateISO(cursor);
    if (dateSet.has(iso)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export async function getAllCategories() {
  const db = await getDatabase();
  return db.getAllAsync('SELECT * FROM categories ORDER BY isCustom ASC, id ASC');
}

export async function addCustomCategory({ name, icon, color }) {
  const db = await getDatabase();
  const trimmed = name.trim();
  const result = await db.runAsync(
    'INSERT INTO categories (name, icon, color, isCustom) VALUES (?, ?, ?, 1)',
    [trimmed, icon || 'bookmark-outline', color || '#6366F1']
  );
  return db.getFirstAsync('SELECT * FROM categories WHERE id = ?', [
    result.lastInsertRowId,
  ]);
}

export async function deleteCustomCategory(id) {
  const db = await getDatabase();
  const cat = await db.getFirstAsync('SELECT * FROM categories WHERE id = ?', [id]);
  if (cat && cat.isCustom === 1) {
    await db.runAsync('UPDATE tasks SET category = ? WHERE category = ?', [
      'Other',
      cat.name,
    ]);
    await db.runAsync('DELETE FROM categories WHERE id = ?', [id]);
  }
}

export async function getAllSettings() {
  const db = await getDatabase();
  const rows = await db.getAllAsync('SELECT * FROM settings');
  const map = {};
  for (const row of rows) {
    map[row.key] = row.value;
  }
  return {
    themeMode: map.themeMode || 'light',
    notificationsEnabled: map.notificationsEnabled !== 'false',
    defaultPriority: map.defaultPriority || 'Medium',
    userName: map.userName || 'Alex',
    language: map.language || 'en',
    calendarType: map.calendarType || 'ethiopian',
  };
}

export async function updateSetting(key, value) {
  const db = await getDatabase();
  await db.runAsync(
    'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
    [key, String(value)]
  );
}

export async function exportDatabasePayload() {
  const db = await getDatabase();
  const tasks = await db.getAllAsync('SELECT * FROM tasks');
  const categories = await db.getAllAsync('SELECT * FROM categories');
  const settings = await db.getAllAsync('SELECT * FROM settings');
  const completionLogs = await db.getAllAsync('SELECT * FROM completion_logs');

  return {
    app: 'TaskFlow',
    version: 1,
    exportedAt: new Date().toISOString(),
    tasks,
    categories,
    settings,
    completionLogs,
  };
}

export async function importDatabasePayload(payload) {
  if (!payload || !Array.isArray(payload.tasks)) {
    throw new Error('Invalid backup file format.');
  }
  const db = await getDatabase();

  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM tasks');
    await db.runAsync('DELETE FROM completion_logs');

    if (Array.isArray(payload.categories) && payload.categories.length > 0) {
      await db.runAsync('DELETE FROM categories');
      for (const cat of payload.categories) {
        await db.runAsync(
          'INSERT OR IGNORE INTO categories (name, icon, color, isCustom) VALUES (?, ?, ?, ?)',
          [cat.name, cat.icon || 'bookmark-outline', cat.color || '#6366F1', cat.isCustom ?? 1]
        );
      }
    }

    for (const t of payload.tasks) {
      await db.runAsync(
        `INSERT INTO tasks (
          title, description, category, priority, createdAt,
          dueDate, dueTime, isCompleted, completedAt,
          reminderEnabled, reminderMinutesBefore, notificationId, recurring
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          t.title || 'Untitled Task',
          t.description || '',
          t.category || 'Personal',
          t.priority || 'Medium',
          t.createdAt || new Date().toISOString(),
          t.dueDate || null,
          t.dueTime || null,
          t.isCompleted ? 1 : 0,
          t.completedAt || null,
          t.reminderEnabled ? 1 : 0,
          t.reminderMinutesBefore ?? 15,
          null,
          t.recurring || 'none',
        ]
      );
    }

    if (Array.isArray(payload.completionLogs)) {
      for (const log of payload.completionLogs) {
        await db.runAsync(
          'INSERT INTO completion_logs (dateISO, taskId) VALUES (?, ?)',
          [log.dateISO, log.taskId || null]
        );
      }
    }
  });
}
