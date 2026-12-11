import Feather from '@expo/vector-icons/Feather';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SoftButton } from '@/components/ui/soft-button';
import { softStyles, todayColors as c } from '@/theme/today';
import type { City, TodayWeather } from '@/types/weather';

const weatherIcons: Record<TodayWeather['condition'], ComponentProps<typeof Ionicons>['name']> = {
  sunny: 'sunny-outline', cloudy: 'partly-sunny-outline', overcast: 'cloudy-outline',
  fog: 'cloud-outline', rainy: 'rainy-outline', snow: 'snow-outline',
  thunderstorm: 'thunderstorm-outline', unknown: 'help-circle-outline',
};

function formatDate(date: string) {
  const [year, month, day] = date.split('-').map(Number);
  const weekday = ['日', '一', '二', '三', '四', '五', '六'][new Date(year, month - 1, day).getDay()];
  return `${month}月${day}日 · 星期${weekday}`;
}

function WeatherSummary({ weather }: { weather: TodayWeather }) {
  const difference = Math.round((weather.high - weather.low) * 10) / 10;
  return (
    <>
      <View style={styles.weatherMain}>
        <View style={styles.temperatureBlock}>
          <View style={styles.temperatureRow}>
            <Text accessibilityLabel={`当前气温${weather.temperature}摄氏度`} maxFontSizeMultiplier={1} numberOfLines={1} adjustsFontSizeToFit style={styles.temperature}>{weather.temperature}°</Text>
            <Text style={styles.condition}>{weather.conditionLabel}</Text>
          </View>
          <Text style={styles.range}>体感 {weather.feelsLike}° · 今日 {weather.low}° / {weather.high}°</Text>
        </View>
        <View style={[softStyles.inset, styles.weatherSymbol]}>
          <Ionicons name={weatherIcons[weather.condition]} size={31} color={c.primary} accessibilityLabel={weather.conditionLabel} />
        </View>
      </View>
      <View style={[softStyles.inset, styles.notice]}>
        <Feather name="thermometer" size={15} color={c.noticeText} />
        <Text style={styles.noticeText}>昼夜温差 {difference}°C · {difference >= 10 ? '早晚注意添衣' : '按体感适时增减'}</Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.metrics}>
        <WeatherMetric value={`${weather.humidity}%`} label="空气湿度" />
        <WeatherMetric value={`${weather.windSpeed}`} unit="km/h" label="风速" />
        <WeatherMetric value={`${weather.precipitationProbability}%`} label="降水概率" />
      </View>
    </>
  );
}

function WeatherMetric({ value, unit, label }: { value: string; unit?: string; label: string }) {
  return (
    <View style={styles.metric} accessible accessibilityLabel={`${label}，${value}${unit ?? ''}`}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}{unit && <Text style={styles.unit}> {unit}</Text>}</Text>
    </View>
  );
}

type WeatherHeroProps = {
  city: City; weather: TodayWeather | null; loading: boolean; locating: boolean;
  onOpenCitySearch: () => void;
};

export function WeatherHero({ city, weather, loading, locating, onOpenCitySearch }: WeatherHeroProps) {
  const shownCity = weather?.city ?? city;
  const locationLabel = locating && !weather ? '正在定位…' : shownCity.name;
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.heroContent}>
      <View style={styles.topRow}>
        <SoftButton onPress={onOpenCitySearch} accessibilityLabel={`${locationLabel}，点击切换城市`} style={styles.location}>
          <Feather name="map-pin" size={17} color={c.primary} />
          <Text numberOfLines={1} style={styles.city}>{locationLabel}</Text>
          <Feather name="chevron-down" size={16} color={c.secondary} />
        </SoftButton>
        <View style={styles.headerRight}>
          {weather && <View style={[softStyles.raised, styles.weatherChip]}><Text numberOfLines={1} style={styles.weatherChipText}>{weather.conditionLabel}</Text></View>}
          <SoftButton onPress={onOpenCitySearch} accessibilityLabel="搜索城市" style={styles.search}>
            <Feather name="search" size={22} color={c.text} />
          </SoftButton>
        </View>
      </View>
      <Text style={styles.date}>{weather ? `${formatDate(weather.date)} · ${weather.updatedAt.slice(11, 16)} 更新` : '今天，也要穿得舒服'}</Text>
      <View style={[softStyles.raised, styles.card]}>
        {weather ? <WeatherSummary weather={weather} /> : (
          <View style={styles.loading}>
            {loading ? <><ActivityIndicator color={c.primary} /><Text style={styles.loadingText}>正在获取天气…</Text></> : <Text style={styles.loadingText}>暂时无法获取天气</Text>}
          </View>
        )}
        {loading && !!weather && weather.city.id !== city.id && <View accessibilityLiveRegion="polite" style={styles.updating}><ActivityIndicator size="small" color={c.primary} /><Text style={styles.loadingText}>正在更新{city.name}天气</Text></View>}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  heroContent: { width: '100%', maxWidth: 600, alignSelf: 'center', paddingHorizontal: 22 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingTop: 18 },
  location: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 46, borderRadius: 26, paddingHorizontal: 16, flexShrink: 1 },
  city: { fontSize: 17, fontWeight: '600', color: c.text, flexShrink: 1 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  weatherChip: { borderRadius: 22, paddingHorizontal: 13, paddingVertical: 9, maxWidth: 88 },
  weatherChipText: { fontSize: 14, color: c.primary },
  search: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 25 },
  date: { color: c.secondary, fontSize: 12, lineHeight: 20, marginTop: 16, marginBottom: 20, marginLeft: 4 },
  card: { borderRadius: 28, padding: 22, minHeight: 260 },
  weatherMain: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  temperatureBlock: { flex: 1, minWidth: 0 },
  temperatureRow: { flexDirection: 'row', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' },
  temperature: { fontSize: 62, lineHeight: 76, fontWeight: '600', letterSpacing: -3, color: c.text, fontVariant: ['tabular-nums'] },
  condition: { color: c.secondary, fontSize: 19, fontWeight: '600' },
  range: { color: c.secondary, fontSize: 14, lineHeight: 23, marginTop: 2 },
  weatherSymbol: { width: 60, height: 60, borderRadius: 32, alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start', marginTop: 5 },
  notice: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 9, marginTop: 20, alignSelf: 'flex-start' },
  noticeText: { color: c.noticeText, fontSize: 12, lineHeight: 18, flexShrink: 1 },
  divider: { height: 1, backgroundColor: c.border, marginVertical: 20, opacity: 0.6 },
  metrics: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  metric: { flex: 1, gap: 6 },
  metricValue: { fontSize: 21, lineHeight: 30, color: c.text, fontWeight: '600', fontVariant: ['tabular-nums'] },
  metricLabel: { fontSize: 12, color: c.secondary, lineHeight: 20 },
  unit: { fontSize: 11, fontWeight: '400' },
  loading: { minHeight: 220, alignItems: 'center', justifyContent: 'center', gap: 16 },
  loadingText: { fontSize: 13, color: c.secondary },
  updating: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', marginTop: 14 },
});
