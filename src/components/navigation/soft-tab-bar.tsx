import Feather from '@expo/vector-icons/Feather';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SoftButton } from '@/components/ui/soft-button';
import { softStyles, todayColors as c } from '@/theme/today';

type Props = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];
const labels: Record<string, string> = { index: '今日', home: '记录', profile: '我的' };

export function SoftTabBar({ state, emitter, navigateToTab, descriptors }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.safeArea, { paddingBottom: Math.max(insets.bottom, 14), paddingLeft: Math.max(insets.left, 22), paddingRight: Math.max(insets.right, 22) }]}>
      <View style={[softStyles.raised, styles.bar]}>
        {state.routes.map((route, index) => {
          const selected = state.index === index;
          const color = selected ? c.primary : c.secondary;
          return (
            <SoftButton key={route.key} selected={selected} flat={!selected} accessibilityRole="tab" accessibilityState={{ selected }}
              accessibilityLabel={descriptors[route.key].options.tabBarAccessibilityLabel ?? labels[route.name]}
              style={styles.tab}
              onPress={() => {
                const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!selected && !event.defaultPrevented) navigateToTab(route.key);
              }}
              onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}>
              {route.name === 'index' ? <Ionicons name="sunny-outline" size={23} color={color} /> :
                <Feather name={route.name === 'home' ? 'calendar' : 'user'} size={21} color={color} />}
              <Text style={[styles.label, { color }, selected && styles.selected]}>{labels[route.name] ?? route.name}</Text>
            </SoftButton>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: c.background, paddingTop: 14 },
  bar: { flexDirection: 'row', borderRadius: 34, padding: 6, maxWidth: 556, width: '100%', alignSelf: 'center' },
  tab: { flex: 1, minHeight: 58, borderRadius: 30, alignItems: 'center', justifyContent: 'center', gap: 4 },
  label: { fontSize: 12, lineHeight: 18 },
  selected: { fontWeight: '600' },
});
