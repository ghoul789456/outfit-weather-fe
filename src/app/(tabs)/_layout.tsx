import { NativeTabs } from 'expo-router/native-tabs';

import { todayColors as c } from '@/theme/today';

export default function TabLayout() {
  return (
    <NativeTabs tintColor={c.primary} backgroundColor={c.background} iconColor={{ default: c.muted, selected: c.primary }}
      labelStyle={{ default: { color: c.muted }, selected: { color: c.primary } }} indicatorColor={c.recommendation} rippleColor="rgba(73, 111, 89, 0.12)">
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>今日</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'cloud.sun', selected: 'cloud.sun.fill' }}
          md="partly_cloudy_day"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="home">
        <NativeTabs.Trigger.Label>记录</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'doc.text', selected: 'doc.text.fill' }}
          md="edit_note"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Label>我的</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'person', selected: 'person.fill' }}
          md="person"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
