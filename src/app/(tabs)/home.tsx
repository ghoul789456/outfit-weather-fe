import { router } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { SecondaryPage } from '@/components/ui/secondary-page';
import { SoftButton } from '@/components/ui/soft-button';
import { todayColors as c } from '@/theme/today';

export default function RecordsScreen() {
  return (
    <SecondaryPage title="穿搭记录" subtitle="把每一天的温度，和穿着的感受一起记下。" icon="calendar"
      heading="慢慢找到，属于你的舒适" description={'在「今日」页面记录穿搭与体感。\n目前记录仅在今日页面暂存，历史记录功能正在准备中。'}>
      <SoftButton onPress={() => router.navigate('/(tabs)')} style={styles.button}>
        <Text style={styles.buttonText}>去今日记录</Text>
      </SoftButton>
    </SecondaryPage>
  );
}

const styles = StyleSheet.create({
  button: { borderRadius: 26, minHeight: 48, paddingHorizontal: 30, alignItems: 'center', justifyContent: 'center', marginTop: 28 },
  buttonText: { color: c.primary, fontSize: 15, fontWeight: '600' },
});
