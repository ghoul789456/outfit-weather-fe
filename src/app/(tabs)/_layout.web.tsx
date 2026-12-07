import Feather from '@expo/vector-icons/Feather';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';

import { todayColors as c } from '@/theme/today';

/** NativeTabs' web fallback renders a top menu; keep the preview's navigation mobile-first. */
export default function WebTabLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: c.primary, tabBarInactiveTintColor: c.muted,
      tabBarStyle: { backgroundColor: c.background, borderTopColor: c.border, height: 68, paddingTop: 7, paddingBottom: 8 },
      tabBarLabelStyle: { fontSize: 12, marginTop: 2 }, sceneStyle: { backgroundColor: c.background } }}>
      <Tabs.Screen name="index" options={{ title: '今日', tabBarIcon: ({ color, size }) => <Ionicons name="partly-sunny-outline" color={typeof color === 'string' ? color : c.primary} size={size} /> }} />
      <Tabs.Screen name="home" options={{ title: '记录', tabBarIcon: ({ color, size }) => <Feather name="calendar" color={typeof color === 'string' ? color : c.primary} size={size} /> }} />
      <Tabs.Screen name="profile" options={{ title: '我的', tabBarIcon: ({ color, size }) => <Feather name="user" color={typeof color === 'string' ? color : c.primary} size={size} /> }} />
    </Tabs>
  );
}
