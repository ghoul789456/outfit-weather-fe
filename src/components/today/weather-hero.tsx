import Feather from '@expo/vector-icons/Feather';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { todayColors as c } from '@/theme/today';
import type { City, TodayWeather } from '@/types/weather';

function formatDate(date: string) {
  const [year, month, day] = date.split('-').map(Number);
  const weekday = ['日', '一', '二', '三', '四', '五', '六'][new Date(year, month - 1, day).getDay()];
  return `${month}月${day}日 · 星期${weekday}`;
}

function WeatherSummary({ weather }: { weather: TodayWeather }) {
  return (
    <>
      <View style={styles.weatherMain}>
        <View style={styles.temperatureBlock}>
          <Text accessibilityLabel={`当前气温${weather.temperature}摄氏度`} maxFontSizeMultiplier={1} style={styles.temperature}>{weather.temperature}°</Text>
          <Text style={styles.condition}>{weather.conditionLabel} · 体感 {weather.feelsLike}°</Text>
          <Text style={styles.range}>最高 {weather.high}° | 最低 {weather.low}°</Text>
        </View>
        {weather.condition === 'cloudy' ? (
          <Image source={require('../../../assets/images/weather/partly-cloudy.png')} style={styles.weatherImage} contentFit="contain" accessibilityLabel="多云，太阳从云后露出" />
        ) : <Ionicons name={weather.condition === 'rainy' ? 'rainy-outline' : 'sunny-outline'} size={118} color={c.weatherSecondary} style={styles.weatherSymbol} />}
      </View>
      <View style={styles.metrics}>
        <WeatherMetric icon="droplet" value={`${weather.humidity}%`} label="湿度" />
        <WeatherMetric icon="wind" value={`${weather.windSpeed} km/h`} label="风速" />
        <WeatherMetric icon="umbrella" value={`${weather.precipitationProbability}%`} label="降水概率" />
      </View>
    </>
  );
}

function WeatherMetric({ icon, value, label }: { icon: React.ComponentProps<typeof Feather>['name']; value: string; label: string }) {
  return (
    <View style={styles.metric} accessible accessibilityLabel={`${label}，${value}`}>
      <Feather name={icon} size={19} color={c.weatherSecondary} />
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

type WeatherHeroProps = {
  city: City;
  weather: TodayWeather | null;
  loading: boolean;
  onOpenCitySearch: () => void;
  onOpenSettings: () => void;
};

export function WeatherHero({
  city,
  weather,
  loading,
  onOpenCitySearch,
  onOpenSettings,
}: WeatherHeroProps) {
  const shownCity = weather?.city ?? city;

  return (
    <View style={styles.hero}>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.heroContent}>
        <View style={styles.topRow}>
          <View style={styles.locationBlock}>
            <Pressable onPress={onOpenCitySearch} accessibilityRole="button" accessibilityLabel={`当前城市${shownCity.name}，点击切换城市`}
              style={({ pressed }) => [styles.location, pressed && styles.pressed]}>
              <Feather name="map-pin" size={19} color={c.weatherSecondary} />
              <Text numberOfLines={1} style={styles.city}>{shownCity.name}</Text>
              <Feather name="chevron-down" size={17} color={c.weatherSecondary} />
            </Pressable>
            <Text style={styles.date}>{weather ? formatDate(weather.date) : '今天，也要穿得舒服'}</Text>
          </View>
          <Pressable onPress={onOpenSettings} accessibilityRole="button" accessibilityLabel="打开我的设置"
            style={({ pressed }) => [styles.settings, pressed && styles.pressed]}><Feather name="settings" size={23} color={c.weatherSecondary} /></Pressable>
        </View>
        {weather ? <WeatherSummary weather={weather} /> : (
          <View style={styles.loading}>
            {loading ? <><ActivityIndicator color={c.primary} /><Text style={styles.loadingText}>正在看看今天的天气…</Text></> : <Text style={styles.loadingText}>暂时无法获取天气</Text>}
          </View>
        )}
        {loading && !!weather && <View accessibilityLiveRegion="polite" style={styles.updating}><ActivityIndicator size="small" color={c.primary} /><Text style={styles.updatingText}>正在更新{city.name}天气</Text></View>}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: c.hero },
  heroContent: { width: '100%', maxWidth: 600, alignSelf: 'center', paddingHorizontal: 16, paddingBottom: 18 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingTop: 12 },
  locationBlock: { flex: 1 },
  location: { flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 44, alignSelf: 'flex-start', maxWidth: '100%' },
  city: { fontSize: 22, fontWeight: '600', color: c.weatherText, flexShrink: 1 },
  date: { color: c.weatherSecondary, fontSize: 14, lineHeight: 22, marginTop: 1 },
  settings: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  weatherMain: { flexDirection: 'row', alignItems: 'center', marginTop: 16, marginBottom: 16, minHeight: 164 },
  temperatureBlock: { flex: 1, zIndex: 1 },
  temperature: { fontSize: 98, lineHeight: 112, fontWeight: '300', letterSpacing: -7, color: c.weatherText, fontVariant: ['tabular-nums'] },
  condition: { color: c.weatherSecondary, fontSize: 16, lineHeight: 26, fontWeight: '500', marginLeft: 5 },
  range: { color: c.weatherSecondary, fontSize: 15, lineHeight: 24, marginTop: 3, marginLeft: 5 },
  weatherImage: { width: '53%', aspectRatio: 1.08, marginRight: -2, marginTop: -18 },
  weatherSymbol: { marginHorizontal: 14 },
  metrics: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  metric: { alignItems: 'center', gap: 6, flexShrink: 1 },
  metricValue: { fontSize: 17, lineHeight: 24, color: c.weatherText, fontWeight: '500', textAlign: 'center' },
  metricLabel: { fontSize: 14, color: c.weatherSecondary, lineHeight: 22 },
  loading: { minHeight: 275, alignItems: 'center', justifyContent: 'center', gap: 16 },
  loadingText: { fontSize: 15, color: c.weatherSecondary },
  updating: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', marginTop: 14 },
  updatingText: { color: c.weatherSecondary, fontSize: 12 },
  pressed: { opacity: 0.6 },
});
