import React, { useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from 'react-native-paper';
import { taskStore } from '../store/taskStore';
import { userStore } from '../store/userStore';
import { rankingStore } from '../store/rankingStore';
import { TasksScreen } from '../screens/TasksScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { RankingsScreen } from '../screens/RankingsScreen';
import { RanksScreen } from '../screens/RanksScreen';
import { CreateTaskScreen } from '../screens/CreateTaskScreen';
import { COLORS } from '../constants/colors';

export type RootStackParamList = {
  MainTabs: undefined;
  CreateTask: undefined;
};

export type MainTabParamList = {
  Tasks: undefined;
  Profile: undefined;
  Rankings: undefined;
  Ranks: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createStackNavigator<RootStackParamList>();

function TabIcon({ icon, focused }: { icon: string; focused: boolean }) {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', paddingTop: 2 }}>
      {focused ? (
        <LinearGradient
          colors={COLORS.gradients.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{ width: 24, height: 3, borderRadius: 999, marginBottom: 4 }}
        />
      ) : (
        <View style={{ width: 24, height: 3, marginBottom: 4 }} />
      )}
      <Text style={{ color: focused ? COLORS.primary : COLORS.text.secondary }}>{icon}</Text>
    </View>
  );
}

function MainTabs() {
  const theme = useTheme();

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      edges={['left', 'right', 'bottom']}
    >
      <Tab.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.background },
          headerTintColor: COLORS.text.primary,
          tabBarStyle: {
            backgroundColor: COLORS.surface,
            borderTopColor: '#2a2a2a',
            height: 66,
            paddingBottom: 6,
            paddingTop: 4,
          },
          tabBarActiveTintColor: COLORS.primary,
          tabBarInactiveTintColor: COLORS.text.secondary,
          tabBarLabelStyle: { fontWeight: '600' },
        }}
      >
        <Tab.Screen
          name="Tasks"
          options={{
            title: 'Задачи',
            tabBarIcon: ({ focused }) => <TabIcon icon="✅" focused={focused} />,
          }}
        >
          {({ navigation }) => (
            <TasksScreen onAddTask={() => navigation.getParent()?.navigate('CreateTask')} />
          )}
        </Tab.Screen>
        <Tab.Screen
          name="Profile"
          component={ProfileScreen}
          options={{
            title: 'Профиль',
            tabBarIcon: ({ focused }) => <TabIcon icon="👤" focused={focused} />,
          }}
        />
        <Tab.Screen
          name="Rankings"
          component={RankingsScreen}
          options={{
            title: 'Рейтинг',
            tabBarIcon: ({ focused }) => <TabIcon icon="📊" focused={focused} />,
          }}
        />
        <Tab.Screen
          name="Ranks"
          component={RanksScreen}
          options={{
            title: 'Ранги',
            tabBarIcon: ({ focused }) => <TabIcon icon="🏆" focused={focused} />,
          }}
        />
      </Tab.Navigator>
    </SafeAreaView>
  );
}

export default function AppNavigator() {
  useEffect(() => {
    (async () => {
      await userStore.getState().hydrate();
      await taskStore.getState().hydrate();
      await rankingStore.getState().hydrate();
      taskStore.getState().checkOverdue();
    })();
  }, []);

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.background },
        headerTintColor: COLORS.text.primary,
      }}
    >
      <Stack.Screen
        name="MainTabs"
        component={MainTabs}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CreateTask"
        component={CreateTaskScreen}
        options={{
          title: 'Новая задача',
          presentation: 'modal',
        }}
      />
    </Stack.Navigator>
  );
}
