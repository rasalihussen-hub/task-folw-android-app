export const lightTheme = {
  mode: 'light',
  colors: {
    primary: '#4F46E5',
    primaryLight: '#EEF2FF',
    primaryDark: '#3730A3',
    accent: '#06B6D4',
    background: '#F8FAFC',
    surface: '#FFFFFF',
    surfaceSecondary: '#F1F5F9',
    text: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#94A3B8',
    border: '#E2E8F0',
    success: '#10B981',
    successLight: '#D1FAE5',
    warning: '#F59E0B',
    warningLight: '#FEF3C7',
    danger: '#EF4444',
    dangerLight: '#FEE2E2',
    cardShadow: 'rgba(15, 23, 42, 0.06)',
    overlay: 'rgba(15, 23, 42, 0.45)',
    tabBar: '#FFFFFF',
    tabBarBorder: '#E2E8F0',
  },
};

export const darkTheme = {
  mode: 'dark',
  colors: {
    primary: '#6366F1',
    primaryLight: '#1E1B4B',
    primaryDark: '#818CF8',
    accent: '#22D3EE',
    background: '#0B1120',
    surface: '#151E32',
    surfaceSecondary: '#1E293B',
    text: '#F8FAFC',
    textSecondary: '#CBD5E1',
    textMuted: '#64748B',
    border: '#1E293B',
    success: '#34D399',
    successLight: '#064E3B',
    warning: '#FBBF24',
    warningLight: '#451A03',
    danger: '#F87171',
    dangerLight: '#450A0A',
    cardShadow: 'rgba(0, 0, 0, 0.35)',
    overlay: 'rgba(0, 0, 0, 0.7)',
    tabBar: '#151E32',
    tabBarBorder: '#1E293B',
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
};

export const PRIORITIES = {
  Low: {
    label: 'Low',
    color: '#10B981',
    bgLight: '#D1FAE5',
    bgDark: '#064E3B',
    weight: 1,
    icon: 'flag-outline',
  },
  Medium: {
    label: 'Medium',
    color: '#F59E0B',
    bgLight: '#FEF3C7',
    bgDark: '#451A03',
    weight: 2,
    icon: 'flag',
  },
  High: {
    label: 'High',
    color: '#EF4444',
    bgLight: '#FEE2E2',
    bgDark: '#450A0A',
    weight: 3,
    icon: 'alert-circle',
  },
};

export const DEFAULT_CATEGORIES = [
  { name: 'Personal', icon: 'person-outline', color: '#6366F1', isCustom: 0 },
  { name: 'Education', icon: 'school-outline', color: '#0EA5E9', isCustom: 0 },
  { name: 'Work', icon: 'briefcase-outline', color: '#F59E0B', isCustom: 0 },
  { name: 'Shopping', icon: 'cart-outline', color: '#EC4899', isCustom: 0 },
  { name: 'Health', icon: 'heart-outline', color: '#10B981', isCustom: 0 },
  { name: 'Other', icon: 'apps-outline', color: '#8B5CF6', isCustom: 0 },
];

export const REMINDER_OPTIONS = [
  { label: 'At due time', minutes: 0 },
  { label: '5 min before', minutes: 5 },
  { label: '15 min before', minutes: 15 },
  { label: '30 min before', minutes: 30 },
  { label: '1 hour before', minutes: 60 },
  { label: '1 day before', minutes: 1440 },
];

export const RECURRING_OPTIONS = [
  { label: 'None', value: 'none' },
  { label: 'Daily', value: 'daily' },
  { label: 'Weekly', value: 'weekly' },
  { label: 'Monthly', value: 'monthly' },
];

export const CATEGORY_ICONS = [
  'bookmark-outline',
  'star-outline',
  'fitness-outline',
  'home-outline',
  'cash-outline',
  'airplane-outline',
  'book-outline',
  'musical-notes-outline',
  'code-slash-outline',
  'cafe-outline',
  'car-outline',
  'game-controller-outline',
];

export const CATEGORY_COLORS = [
  '#6366F1',
  '#0EA5E9',
  '#10B981',
  '#F59E0B',
  '#EF4444',
  '#EC4899',
  '#8B5CF6',
  '#14B8A6',
];
