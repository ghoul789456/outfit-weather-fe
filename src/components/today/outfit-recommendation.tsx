import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { SoftButton } from '@/components/ui/soft-button';
import { softStyles, todayColors as c } from '@/theme/today';

import type { OutfitDraft } from './record-sheet';

type Props = { feeling?: OutfitDraft['feeling']; onRecordFeeling: (feeling: OutfitDraft['feeling']) => void };
const feelings = [
  { label: '偏冷', value: '有点冷' }, { label: '舒适', value: '刚刚好' }, { label: '偏热', value: '有点热' },
] as const;

export function OutfitRecommendation({ feeling, onRecordFeeling }: Props) {
  return (
    <View style={[softStyles.raised, styles.card]}>
      <View style={styles.headingRow}>
        <Ionicons name="shirt-outline" size={21} color={c.primary} />
        <Text accessibilityRole="header" style={styles.heading}>今日穿衣建议</Text>
        <View style={[softStyles.inset, styles.badge]}><Text style={styles.badgeText}>搭配示例</Text></View>
      </View>
      <View style={styles.outfit}>
        <View style={[softStyles.inset, styles.imageFrame]}>
          <Image source={require('../../../assets/images/outfits/sweatshirt.png')} style={styles.image} contentFit="cover" accessibilityLabel="米白色卫衣搭配示例" />
        </View>
        <View style={styles.details}>
          <Text style={styles.title}>卫衣 + 防风外套</Text>
          <Text style={styles.description}>柔软打底，搭配长裤。早晚外加一件防风外套，从容应对凉意。</Text>
        </View>
      </View>
      <View style={styles.divider} />
      <View style={styles.feedback}>
        <Text style={styles.feedbackLabel}>今日体感</Text>
        <View style={styles.feelings}>
          {feelings.map((item) => (
            <SoftButton key={item.value} onPress={() => onRecordFeeling(item.value)} selected={feeling === item.value}
              accessibilityLabel={`记录今日体感：${item.label}`} style={styles.feeling}>
              <Text style={[styles.feelingText, feeling === item.value && styles.selected]}>{item.label}</Text>
            </SoftButton>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 28, padding: 18 },
  headingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  heading: { color: c.text, fontSize: 19, fontWeight: '600', lineHeight: 28, flex: 1 },
  badge: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 18 },
  badgeText: { color: c.primary, fontSize: 11 },
  outfit: { flexDirection: 'row', alignItems: 'center', gap: 15, marginTop: 20 },
  imageFrame: { width: 86, height: 103, borderRadius: 18, padding: 5 },
  image: { width: '100%', height: '100%', borderRadius: 13 },
  details: { flex: 1, minWidth: 0 },
  title: { color: c.text, fontSize: 19, fontWeight: '600', lineHeight: 28 },
  description: { color: c.secondary, fontSize: 13, lineHeight: 22, marginTop: 6 },
  divider: { height: 1, backgroundColor: c.border, opacity: 0.65, marginVertical: 20 },
  feedback: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
  feedbackLabel: { color: c.secondary, fontSize: 13, lineHeight: 22 },
  feelings: { flexDirection: 'row', gap: 10 },
  feeling: { borderRadius: 24, paddingHorizontal: 14, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  feelingText: { color: c.text, fontSize: 13 },
  selected: { color: c.primary, fontWeight: '600' },
});
