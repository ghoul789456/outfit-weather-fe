import Feather from '@expo/vector-icons/Feather';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { CitySearchSheet } from '@/components/today/city-search-sheet';
import { OutfitRecommendation } from '@/components/today/outfit-recommendation';
import { RecordSheet, type OutfitDraft } from '@/components/today/record-sheet';
import { TemperatureChart } from '@/components/today/temperature-chart';
import { WeatherHero } from '@/components/today/weather-hero';
import { useTodayWeather } from '@/hooks/use-today-weather';
import { SoftButton } from '@/components/ui/soft-button';
import { softStyles, todayColors as c } from '@/theme/today';

export default function TodayScreen() {
  const {
    city, weather, loading, error, hourly, hourlyLoading, hourlyError, locationStatus,
    selectCity, requestLocation, openLocationSettings, refresh,
  } = useTodayWeather();
  const refreshing = loading || hourlyLoading;
  const [searchVisible, setSearchVisible] = useState(false);
  const [recordVisible, setRecordVisible] = useState(false);
  const [draft, setDraft] = useState<OutfitDraft | null>(null);
  const [initialFeeling, setInitialFeeling] = useState<OutfitDraft['feeling']>();
  const recordLabel = draft ? '查看今日穿搭记录' : '记录今日穿搭';

  async function useCurrentLocation() {
    if (await requestLocation()) setSearchVisible(false);
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing && !!weather} onRefresh={refresh} tintColor={c.primary} colors={[c.primary]} />
        }
      >
        <WeatherHero
          city={city}
          weather={weather}
          loading={loading}
          locating={locationStatus === 'locating'}
          onOpenCitySearch={() => setSearchVisible(true)}
        />

        <View style={styles.body}>
          {error && (
            <View accessibilityRole="alert" style={styles.error}>
              <Text style={styles.errorText}>{weather ? `${weather.city.id === city.id ? '刷新失败' : `切换到${city.name}失败`}：${error}\n当前保留的是${weather.city.name}上次获取的天气。` : error}</Text>
              <Pressable onPress={refresh} disabled={refreshing} accessibilityRole="button" style={styles.retry}>
                <Text style={styles.retryText}>重试</Text>
              </Pressable>
            </View>
          )}

          <SoftButton onPress={() => { setInitialFeeling(undefined); setRecordVisible(true); }}
            accessibilityLabel={recordLabel} style={styles.recordButton}>
            <View style={styles.recordIcon}><Feather name={draft ? 'check' : 'edit-3'} size={23} color={c.onPrimary} /></View>
            <View style={styles.recordCopy}>
              <Text style={styles.recordText}>{recordLabel}</Text>
              <Text style={styles.recordDescription}>{draft ? `已暂存 · 体感${draft.feeling}` : '记下今日穿着，找到自己的舒适温度'}</Text>
            </View>
            <View style={[softStyles.inset, styles.recordArrow]}><Feather name="chevron-right" size={20} color={c.primary} /></View>
          </SoftButton>

          <OutfitRecommendation feeling={draft?.feeling} onRecordFeeling={(feeling) => { setInitialFeeling(feeling); setRecordVisible(true); }} />

          <View style={styles.hourly}>
            <View style={styles.hourlyHeading}>
              <Text accessibilityRole="header" style={styles.hourlyTitle}>
                {weather && weather.city.id !== city.id ? `${city.name}气温预报` : '温度曲线与预报'}
              </Text>
              <View style={[softStyles.inset, styles.hourlyBadge]}><Text style={styles.hourlyBadgeText}>24 小时</Text></View>
            </View>
            <View style={[softStyles.raised, styles.chartCard]}>
              {hourlyError && (
                <View accessibilityRole="alert" style={[styles.error, styles.hourlyError]}>
                  <Text style={styles.errorText}>
                    逐小时天气更新失败。{hourly.length > 0 ? '当前显示上次获取的气温。' : hourlyError}
                  </Text>
                  <Pressable onPress={refresh} disabled={refreshing} accessibilityRole="button" style={styles.retry}>
                    <Text style={styles.retryText}>重试</Text>
                  </Pressable>
                </View>
              )}
              {hourlyLoading && hourly.length === 0 ? (
                <ActivityIndicator color={c.primary} accessibilityLabel="正在加载逐小时天气" style={styles.hourlyLoading} />
              ) : (hourly.length > 0 || !hourlyError) && (
                <TemperatureChart key={city.id} hourly={hourly} />
              )}
            </View>
          </View>

          <Text style={styles.demoNote}>天气数据来自 Open-Meteo · 穿搭建议为示例</Text>
        </View>
      </ScrollView>
      {searchVisible && (
        <CitySearchSheet
          visible
          currentCity={city}
          locationStatus={locationStatus}
          onUseLocation={useCurrentLocation}
          onOpenLocationSettings={openLocationSettings}
          onClose={() => setSearchVisible(false)}
          onSelect={selectCity}
        />
      )}
      {recordVisible && (
        <RecordSheet visible onClose={() => setRecordVisible(false)} onSave={setDraft} draft={draft} initialFeeling={initialFeeling} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.background },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 24 },
  body: { paddingHorizontal: 22, paddingTop: 26, width: '100%', maxWidth: 600, alignSelf: 'center', gap: 26 },
  hourly: { gap: 18 },
  hourlyHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' },
  hourlyTitle: { color: c.text, fontSize: 19, fontWeight: '600', lineHeight: 28, flexShrink: 1 },
  hourlyBadge: { borderRadius: 22, paddingHorizontal: 18, paddingVertical: 10 },
  hourlyBadgeText: { color: c.primary, fontSize: 13, fontWeight: '500' },
  chartCard: { borderRadius: 28, paddingVertical: 16, paddingHorizontal: 10, overflow: 'hidden' },
  hourlyLoading: { paddingVertical: 72 },
  hourlyError: { margin: 8 },
  recordButton: { minHeight: 94, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 26 },
  recordIcon: { width: 46, height: 46, borderRadius: 25, alignItems: 'center', justifyContent: 'center', backgroundColor: c.primary },
  recordCopy: { flex: 1 },
  recordText: { color: c.text, fontSize: 17, fontWeight: '600', lineHeight: 26 },
  recordDescription: { color: c.secondary, fontSize: 12, lineHeight: 19, marginTop: 3 },
  recordArrow: { width: 32, height: 32, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  demoNote: { color: c.secondary, fontSize: 11, lineHeight: 18, textAlign: 'center', marginTop: -8 },
  error: { padding: 14, borderRadius: 18, flexDirection: 'row', alignItems: 'center', gap: 10, ...softStyles.inset },
  errorText: { flex: 1, color: c.danger, fontSize: 13, lineHeight: 20 },
  retry: { minWidth: 44, minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  retryText: { color: c.primary, fontSize: 14, fontWeight: '600' },
});
