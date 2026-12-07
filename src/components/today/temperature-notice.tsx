import Feather from '@expo/vector-icons/Feather';
import { StyleSheet, Text, View } from 'react-native';

import { todayColors as c } from '@/theme/today';

export function TemperatureNotice({ temperatureRange }: { temperatureRange?: number }) {
  return (
    <View style={styles.notice}>
      <Feather name="thermometer" size={23} color={c.noticeText} />
      <View style={styles.noticeCopy}>
        <Text style={styles.noticeTitle}>{temperatureRange !== undefined ? `今日温差 ${Number(temperatureRange.toFixed(1))}°C` : '留意早晚温差'}</Text>
        <Text style={styles.noticeDescription}>早晚偏冷，建议多层穿搭。</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  notice: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 17, backgroundColor: c.notice, paddingHorizontal: 16, paddingVertical: 10, marginTop: 14 },
  noticeCopy: { flex: 1 },
  noticeTitle: { color: c.noticeText, fontSize: 16, fontWeight: '600', lineHeight: 22 },
  noticeDescription: { color: c.noticeText, fontSize: 14, lineHeight: 21, marginTop: 2 },
});
