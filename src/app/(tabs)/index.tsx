import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { CitySearchSheet } from '@/components/today/city-search-sheet';
import { OutfitRecommendation } from '@/components/today/outfit-recommendation';
import { RecordSheet, type OutfitDraft } from '@/components/today/record-sheet';
import { TemperatureChart } from '@/components/today/temperature-chart';
import { TemperatureNotice } from '@/components/today/temperature-notice';
import { WeatherHero } from '@/components/today/weather-hero';
import { useTodayWeather } from '@/hooks/use-today-weather';
import { todayColors as c } from '@/theme/today';

export default function TodayScreen() {
  const { city, weather, loading, error, selectCity, refresh } = useTodayWeather();
  const [searchVisible, setSearchVisible] = useState(false);
  const [recordVisible, setRecordVisible] = useState(false);
  const [draft, setDraft] = useState<OutfitDraft | null>(null);
  const recordLabel = draft ? '查看今日穿搭记录' : '记录今日穿搭';

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={loading && !!weather} onRefresh={refresh} tintColor={c.primary} colors={[c.primary]} />
        }
      >
        <WeatherHero
          city={city}
          weather={weather}
          loading={loading}
          onOpenCitySearch={() => setSearchVisible(true)}
          onOpenSettings={() => router.navigate('/(tabs)/profile')}
        />

        <View style={styles.body}>
          {error && (
            <View accessibilityRole="alert" style={styles.error}>
              <Text style={styles.errorText}>{weather ? `${weather.city.id === city.id ? '刷新失败' : `切换到${city.name}失败`}：${error}\n当前保留的是${weather.city.name}上次获取的天气。` : error}</Text>
              <Pressable onPress={refresh} disabled={loading} accessibilityRole="button" style={styles.retry}>
                <Text style={styles.retryText}>重试</Text>
              </Pressable>
            </View>
          )}

          <OutfitRecommendation />
          <TemperatureNotice temperatureRange={weather ? weather.high - weather.low : undefined} />

          <View style={styles.hourly}>
            <Text accessibilityRole="header" style={styles.hourlyTitle}>逐小时天气</Text>
            <TemperatureChart hourly={weather?.hourly} />
          </View>

          <Pressable
            onPress={() => setRecordVisible(true)}
            accessibilityRole="button"
            accessibilityLabel={recordLabel}
            style={({ pressed }) => [styles.recordButton, pressed && styles.recordPressed]}
          >
            <Feather name={draft ? 'check-circle' : 'camera'} size={22} color={c.surface} />
            <Text style={styles.recordText}>{recordLabel}</Text>
          </Pressable>
          {draft && (
            <Text accessibilityLiveRegion="polite" style={styles.savedNote}>今日记录已暂存 · 体感{draft.feeling}</Text>
          )}
          <Text style={styles.demoNote}>天气数据来自 Open-Meteo · 穿搭建议为示例</Text>
        </View>
      </ScrollView>
      {searchVisible && (
        <CitySearchSheet visible currentCity={city} onClose={() => setSearchVisible(false)} onSelect={selectCity} />
      )}
      {recordVisible && (
        <RecordSheet visible onClose={() => setRecordVisible(false)} onSave={setDraft} draft={draft} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.background },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: Platform.OS === 'ios' ? 100 : 28 },
  body: { paddingHorizontal: 10, paddingTop: 14, width: '100%', maxWidth: 600, alignSelf: 'center' },
  hourly: { marginTop: 18, marginBottom: 10 },
  hourlyTitle: { color: c.text, fontSize: 21, fontWeight: '600', lineHeight: 30 },
  recordButton: { minHeight: 60, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: c.primary, borderRadius: 21 },
  recordPressed: { backgroundColor: c.primaryPressed },
  recordText: { color: c.surface, fontSize: 20, fontWeight: '600', lineHeight: 28, flexShrink: 1 },
  demoNote: { color: c.secondary, fontSize: 11, lineHeight: 18, textAlign: 'center', marginTop: 14 },
  savedNote: { color: c.primary, fontSize: 13, lineHeight: 22, textAlign: 'center', marginTop: 12 },
  error: { padding: 14, borderRadius: 14, backgroundColor: c.notice, flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 10 },
  errorText: { flex: 1, color: c.danger, fontSize: 13, lineHeight: 20 },
  retry: { minWidth: 44, minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  retryText: { color: c.primary, fontSize: 14, fontWeight: '600' },
});
