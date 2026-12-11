import Feather from '@expo/vector-icons/Feather';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import type { LocationStatus } from '@/services/device-location';
import { weatherService } from '@/services/weather';
import { softStyles, todayColors as c } from '@/theme/today';
import type { City } from '@/types/weather';

import { Sheet } from './sheet';

type Props = {
  visible: boolean;
  currentCity: City;
  locationStatus: LocationStatus;
  onUseLocation: () => void;
  onOpenLocationSettings: () => void;
  onClose: () => void;
  onSelect: (city: City) => void;
};

const locationHelp: Partial<Record<LocationStatus, string>> = {
  denied: '未授权定位，也可以手动搜索城市。',
  blocked: Platform.OS === 'web' ? '请在浏览器的网站权限中开启定位。' : '定位权限已关闭，可在系统设置中开启。',
  disabled: '设备定位服务已关闭，开启后可重试。',
  unavailable: '暂时无法定位，可以重试或手动选城市。',
};

export function CitySearchSheet({
  visible, currentCity, locationStatus, onUseLocation, onOpenLocationSettings, onClose, onSelect,
}: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<City[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const locating = locationStatus === 'locating';
  const openSettings = locationStatus === 'blocked' && Platform.OS !== 'web';
  const locationLabel = locating ? '正在获取位置…' : openSettings ? '去系统设置开启定位' : '使用当前位置';
  const locationMessage = locationHelp[locationStatus];

  useEffect(() => {
    if (!visible) return;
    if (query.trim().length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      weatherService.searchCities(query, controller.signal)
        .then((cities) => { if (!controller.signal.aborted) setResults(cities); })
        .catch((error: unknown) => { if (!controller.signal.aborted) setError(error instanceof Error ? error.message : '暂时无法搜索城市'); })
        .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    }, 250);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [visible, query, retry]);

  function updateQuery(value: string) {
    if (value === query) return;
    setLoading(value.trim().length >= 2);
    setError(null);
    setResults([]);
    setQuery(value);
  }

  return (
    <Sheet visible={visible} onClose={onClose}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>切换城市</Text>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="关闭城市搜索" style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
          <Feather name="x" size={22} color={c.text} />
        </Pressable>
      </View>
      <Pressable
        onPress={openSettings ? onOpenLocationSettings : onUseLocation}
        disabled={locating}
        accessibilityRole="button"
        accessibilityLabel={locationLabel}
        accessibilityState={{ disabled: locating, busy: locating }}
        style={({ pressed }) => [styles.locationAction, pressed && styles.pressed]}
      >
        {locating ? <ActivityIndicator size="small" color={c.primary} /> :
          <Feather name="navigation" size={18} color={c.primary} />}
        <Text style={styles.locationLabel}>{locationLabel}</Text>
      </Pressable>
      {locationMessage && <Text accessibilityLiveRegion="polite" style={styles.locationHelp}>{locationMessage}</Text>}
      <View style={styles.search}>
        <Feather name="search" size={20} color={c.secondary} />
        <TextInput
          accessibilityLabel="搜索城市" placeholder="搜索城市名称或拼音" placeholderTextColor={c.muted}
          value={query} onChangeText={updateQuery} autoCorrect={false} autoCapitalize="none"
          returnKeyType="search" style={styles.input} clearButtonMode="never" maxLength={100}
        />
        {!!query && <Pressable onPress={() => updateQuery('')} accessibilityRole="button" accessibilityLabel="清空搜索" style={styles.clear}><Feather name="x-circle" size={18} color={c.secondary} /></Pressable>}
      </View>
      <Text style={styles.caption}>搜索结果</Text>
      <FlatList
        data={loading ? [] : results} keyExtractor={(item) => item.id} keyboardShouldPersistTaps="handled"
        style={styles.list} contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button" accessibilityLabel={`选择${item.region}${item.name}`}
            accessibilityState={{ selected: currentCity.id === item.id }}
            onPress={() => { onSelect(item); onClose(); }}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <Feather name="map-pin" size={18} color={c.secondary} />
            <View style={styles.cityText}><Text style={styles.city}>{item.name}</Text><Text style={styles.region}>{item.region}</Text></View>
            {currentCity.id === item.id && <Feather name="check" size={20} color={c.primary} />}
          </Pressable>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            {loading ? <ActivityIndicator color={c.primary} accessibilityLabel="正在搜索城市" /> : error ? (
              <><Text style={styles.emptyText}>{error}</Text><Pressable onPress={() => { setLoading(true); setError(null); setRetry((value) => value + 1); }} accessibilityRole="button" style={styles.retry}><Text style={styles.retryText}>重试</Text></Pressable></>
            ) : <><Feather name="search" size={28} color={c.muted} /><Text style={styles.emptyText}>{query.trim().length < 2 ? '请输入至少 2 个字符搜索城市' : '没有找到这个城市，换个关键词试试'}</Text></>}
          </View>
        }
      />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title: { fontSize: 23, fontWeight: '600', color: c.text },
  close: { minWidth: 44, minHeight: 44, alignItems: 'flex-end', justifyContent: 'center' },
  locationAction: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 4 },
  locationLabel: { flexShrink: 1, fontSize: 16, fontWeight: '600', color: c.primary },
  locationHelp: { color: c.secondary, fontSize: 13, lineHeight: 19, marginBottom: 8, paddingHorizontal: 4 },
  search: { flexDirection: 'row', alignItems: 'center', ...softStyles.inset, borderRadius: 22, paddingLeft: 16, minHeight: 52 },
  input: { flex: 1, padding: 12, fontSize: 16, color: c.text, minWidth: 0 },
  clear: { width: 44, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  caption: { fontSize: 13, color: c.secondary, marginTop: 22, marginBottom: 8 },
  list: { flexGrow: 0, flexShrink: 1, minHeight: 70, maxHeight: 390 },
  listContent: { paddingBottom: 8 },
  row: { minHeight: 66, flexDirection: 'row', alignItems: 'center', gap: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.border, paddingHorizontal: 4 },
  pressed: { opacity: 0.55 },
  cityText: { flex: 1, paddingVertical: 10 },
  city: { fontSize: 17, color: c.text, fontWeight: '500' },
  region: { fontSize: 12, color: c.secondary, marginTop: 4 },
  empty: { minHeight: 180, justifyContent: 'center', alignItems: 'center', gap: 16 },
  emptyText: { fontSize: 14, color: c.secondary, textAlign: 'center' },
  retry: { padding: 14 },
  retryText: { color: c.primary, fontWeight: '600' },
});
