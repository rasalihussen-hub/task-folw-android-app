# TaskFlow — Modern To-Do List Android Application

A modern, minimalist, offline-first To-Do List Android application built with **React Native**, **Expo (SDK 58)**, **React Navigation**, **SQLite (`expo-sqlite`)**, **Expo Notifications**, and **Expo Vector Icons**.

## Features

- **Dashboard (Home)**: Personalized greeting, current date, streak counter, overall completion progress bar, summary cards (Total, Completed, Pending, Today's Tasks), 7-day productivity chart, today's tasks, and upcoming deadlines.
- **Task Management**: Create, edit, delete (with confirmation), complete/undo tasks, set due dates & times, assign priorities (`Low`, `Medium`, `High`), assign or create custom categories, configure reminders, and set recurring schedules (`Daily`, `Weekly`, `Monthly`).
- **Swipe Gestures**: Swipe right on any task card to complete/undo, or swipe left to delete.
- **Task Organization & Search**: Search by title, description, or category; filter by `All`, `Today`, `Upcoming`, `Completed`, `Overdue`, or `Important`; filter by category; sort by due date, priority, or title.
- **Calendar**: Interactive monthly calendar with task indicator dots, date selection, direct task creation for the selected date, and upcoming deadlines.
- **Local Reminder Notifications**: Scheduled Android local notifications with custom reminder lead times (`At due time`, `5 min`, `15 min`, `30 min`, `1 hour`, `1 day` before).
- **Settings & Backup**: Light/Dark theme toggle, notification toggle, default priority, custom category management, JSON backup export & restore, and app version info.

## Project Structure

```
├── App.js
├── app.json
├── eas.json
├── package.json
└── src/
    ├── components/
    │   ├── CategoryModal.js
    │   ├── EmptyState.js
    │   ├── FloatingActionButton.js
    │   ├── ProgressBar.js
    │   ├── TaskCard.js
    │   ├── TaskFormModal.js
    │   └── WeeklyChart.js
    ├── constants/
    │   └── theme.js
    ├── context/
    │   └── AppContext.js
    ├── database/
    │   └── database.js
    ├── navigation/
    │   └── AppNavigator.js
    ├── screens/
    │   ├── CalendarScreen.js
    │   ├── HomeScreen.js
    │   ├── SettingsScreen.js
    │   └── TasksScreen.js
    ├── services/
    │   ├── backupService.js
    │   └── notificationService.js
    └── utils/
        └── dateUtils.js
```

## Installation & Running

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the Expo development server:
   ```bash
   npx expo start
   ```
3. Press `a` to open on a connected Android emulator/device, or scan the QR code with **Expo Go** (note: for full Android notification and native module behavior, a development build or APK is recommended).

## Building an Android APK (EAS Build)

`eas.json` is preconfigured with a `preview` profile that outputs an installable `.apk` file:

1. Install/run EAS CLI:
   ```bash
   npx eas-cli@latest login
   ```
2. Build the Android APK in the cloud:
   ```bash
   npx eas-cli@latest build -p android --profile preview
   ```
3. Once finished, download and install the generated `.apk` on your Android device.
