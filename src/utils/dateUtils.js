/**
 * Date & time utility functions for TaskFlow.
 * Dates are stored in SQLite as 'YYYY-MM-DD' and times as 'HH:MM' (24-hour).
 */

export function formatDateISO(date) {
  const d = date instanceof Date ? date : new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatTime24(date) {
  const d = date instanceof Date ? date : new Date(date);
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function getTodayISO() {
  return formatDateISO(new Date());
}

export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export function formatDisplayHeaderDate(date = new Date()) {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(dateISO) {
  if (!dateISO) return '';
  const today = getTodayISO();
  if (dateISO === today) return 'Today';

  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  if (dateISO === formatDateISO(tomorrowDate)) return 'Tomorrow';

  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  if (dateISO === formatDateISO(yesterdayDate)) return 'Yesterday';

  const [y, m, d] = dateISO.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatDisplayTime(time24) {
  if (!time24) return '';
  const [hStr, mStr] = time24.split(':');
  let h = parseInt(hStr, 10);
  const m = mStr || '00';
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${m} ${ampm}`;
}

export function combineDateAndTime(dateISO, time24 = '09:00') {
  if (!dateISO) return null;
  const [y, m, d] = dateISO.split('-').map(Number);
  const [hh, mm] = (time24 || '09:00').split(':').map(Number);
  return new Date(y, m - 1, d, hh, mm, 0, 0);
}

export function isTaskOverdue(task) {
  if (!task || task.isCompleted || !task.dueDate) return false;
  const today = getTodayISO();
  if (task.dueDate < today) return true;
  if (task.dueDate === today && task.dueTime) {
    const due = combineDateAndTime(task.dueDate, task.dueTime);
    return due && due.getTime() < Date.now();
  }
  return false;
}

export function isTaskToday(task) {
  if (!task || !task.dueDate) return false;
  const today = getTodayISO();
  if (task.dueDate === today) return true;
  // Carry over unfinished tasks from previous days into today
  return task.dueDate < today && !task.isCompleted && task.status !== 'done';
}

export function isTaskUpcoming(task) {
  if (!task || task.isCompleted || !task.dueDate) return false;
  return task.dueDate > getTodayISO();
}

export function getNextRecurringDate(dateISO, recurring) {
  const base = dateISO ? combineDateAndTime(dateISO, '12:00') : new Date();
  const next = new Date(base.getTime());
  if (recurring === 'daily') {
    next.setDate(next.getDate() + 1);
  } else if (recurring === 'weekly') {
    next.setDate(next.getDate() + 7);
  } else if (recurring === 'monthly') {
    next.setMonth(next.getMonth() + 1);
  }
  return formatDateISO(next);
}

export function getLast7Days() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push({
      dateISO: formatDateISO(d),
      label: d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2),
    });
  }
  return days;
}

export function getCalendarMonthDays(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1);
  const lastDay = new Date(year, monthIndex + 1, 0);
  const startWeekday = firstDay.getDay(); // 0 (Sun) - 6 (Sat)
  const totalDays = lastDay.getDate();

  const cells = [];
  for (let i = 0; i < startWeekday; i++) {
    cells.push(null);
  }
  for (let day = 1; day <= totalDays; day++) {
    const d = new Date(year, monthIndex, day);
    cells.push({
      day,
      dateISO: formatDateISO(d),
    });
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return cells;
}
