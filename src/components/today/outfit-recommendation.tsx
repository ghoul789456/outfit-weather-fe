import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { todayColors as c } from '@/theme/today';

const clothes = [
  { label: '卫衣', image: require('../../../assets/images/outfits/sweatshirt.png') },
  { label: '外套', image: require('../../../assets/images/outfits/windbreaker.png') },
  { label: '长裤', image: require('../../../assets/images/outfits/jeans.png') },
];

export function OutfitRecommendation() {
  return (
    <>
      <View style={styles.sectionHeading}>
        <Text accessibilityRole="header" style={styles.heading}>今天穿什么？</Text>
        <Ionicons name="sparkles-outline" size={22} color={c.chart} />
      </View>

      <View style={styles.recommendation}>
        <Text style={styles.eyebrow}>根据今天的天气推荐</Text>
        <Text style={styles.outfitTitle}>卫衣 + 防风外套</Text>
        <View style={styles.clothes}>
          {clothes.map((item) => (
            <View key={item.label} style={styles.clothing}>
              <Image source={item.image} style={styles.clothingImage} contentFit="cover" accessibilityLabel={item.label} />
              <Text style={styles.clothingLabel}>{item.label}</Text>
            </View>
          ))}
        </View>
        <View style={styles.divider} />
        <Text style={styles.recommendationNote}>舒适打底，轻盈防风，从容应对早晚凉意。</Text>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  heading: { color: c.text, fontSize: 22, fontWeight: '600', lineHeight: 30 },
  recommendation: { backgroundColor: c.recommendation, padding: 14, borderRadius: 22 },
  eyebrow: { color: c.secondary, fontSize: 14, lineHeight: 22 },
  outfitTitle: { color: c.text, fontSize: 22, fontWeight: '600', lineHeight: 30, marginTop: 10, marginBottom: 14 },
  clothes: { flexDirection: 'row', gap: 10 },
  clothing: { flex: 1, minWidth: 0, alignItems: 'center' },
  clothingImage: { width: '100%', aspectRatio: 1, borderRadius: 19, backgroundColor: c.surface },
  clothingLabel: { color: c.secondary, fontSize: 15, marginTop: 8, lineHeight: 24 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: c.border, marginTop: 16, marginBottom: 14 },
  recommendationNote: { color: c.secondary, fontSize: 15, lineHeight: 22 },
});
