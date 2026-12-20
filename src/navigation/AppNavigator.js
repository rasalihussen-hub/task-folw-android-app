import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import HomeScreen from '../screens/HomeScreen';
import TasksScreen from '../screens/TasksScreen';
import CalendarScreen from '../screens/CalendarScreen';
import SettingsScreen from '../screens/SettingsScreen';
import FloatingActionButton from '../components/FloatingActionButton';
import TaskFormModal from '../components/TaskFormModal';

const Tab = createBottomTabNavigator();

export default function AppNavigator() {
  const { isReady, theme, t } = useApp();
  const insets = useSafeAreaInsets();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [initialDate, setInitialDate] = useState(null);

  const openNewTask = (dateISO = null) => {
    setEditingTask(null);
    setInitialDate(dateISO);
    setModalVisible(true);
  };

  const openEditTask = (task) => {
    setEditingTask(task);
    setInitialDate(null);
    setModalVisible(true);
  };

  if (!isReady) {
    return (
      <View
        style={[
          styles.loading,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <View style={styles.root}>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerStyle: {
              backgroundColor: theme.colors.surface,
              elevation: 0,
              shadowOpacity: 0,
              borderBottomWidth: 1,
              borderBottomColor: theme.colors.border,
            },
            headerTitleStyle: {
              color: theme.colors.text,
              fontWeight: '700',
              fontSize: 19,
            },
            tabBarActiveTintColor: theme.colors.primary,
            tabBarInactiveTintColor: theme.colors.textMuted,
            tabBarStyle: {
              backgroundColor: theme.colors.tabBar,
              borderTopColor: theme.colors.tabBarBorder,
              borderTopWidth: 1,
              height: 62 + insets.bottom,
              paddingBottom: Math.max(8, insets.bottom),
              paddingTop: 6,
            },
            tabBarLabelStyle: {
              fontSize: 11,
              fontWeight: '600',
            },
            tabBarIcon: ({ focused, color, size }) => {
              let iconName = 'home-outline';
              if (route.name === 'Home') {
                iconName = focused ? 'home' : 'home-outline';
              } else if (route.name === 'Tasks') {
                iconName = focused ? 'checkbox' : 'checkbox-outline';
              } else if (route.name === 'Calendar') {
                iconName = focused ? 'calendar' : 'calendar-outline';
              } else if (route.name === 'Settings') {
                iconName = focused ? 'settings' : 'settings-outline';
              }
              return <Ionicons name={iconName} size={size} color={color} />;
            },
          })}
        >
          <Tab.Screen
            name="Home"
            options={{ title: t('headerHome'), tabBarLabel: t('tabHome') }}
          >
            {(props) => (
              <HomeScreen
                {...props}
                onOpenNewTask={openNewTask}
                onEditTask={openEditTask}
              />
            )}
          </Tab.Screen>
          <Tab.Screen
            name="Tasks"
            options={{ title: t('headerTasks'), tabBarLabel: t('tabTasks') }}
          >
            {(props) => (
              <TasksScreen
                {...props}
                onOpenNewTask={openNewTask}
                onEditTask={openEditTask}
              />
            )}
          </Tab.Screen>
          <Tab.Screen
            name="Calendar"
            options={{
              title: t('headerCalendar'),
              tabBarLabel: t('tabCalendar'),
            }}
          >
            {(props) => (
              <CalendarScreen
                {...props}
                onOpenNewTask={openNewTask}
                onEditTask={openEditTask}
              />
            )}
          </Tab.Screen>
          <Tab.Screen
            name="Settings"
            options={{
              title: t('headerSettings'),
              tabBarLabel: t('tabSettings'),
            }}
          >
            {(props) => <SettingsScreen {...props} />}
          </Tab.Screen>
        </Tab.Navigator>

        <FloatingActionButton onPress={() => openNewTask()} />

        <TaskFormModal
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
          editingTask={editingTask}
          initialDate={initialDate}
        />
      </View>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
