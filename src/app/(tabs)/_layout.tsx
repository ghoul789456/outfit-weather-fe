import { Tabs } from 'expo-router';

import { SoftTabBar } from '@/components/navigation/soft-tab-bar';
import { todayColors as c } from '@/theme/today';

export default function TabLayout() {
  return (
    <Tabs tabBar={(props) => <SoftTabBar {...props} />} screenOptions={{ headerShown: false, animation: 'none', sceneStyle: { backgroundColor: c.background } }}>
      <Tabs.Screen name="index" options={{ title: '今日' }} />
      <Tabs.Screen name="home" options={{ title: '记录' }} />
      <Tabs.Screen name="profile" options={{ title: '我的' }} />
    </Tabs>
  );
}
