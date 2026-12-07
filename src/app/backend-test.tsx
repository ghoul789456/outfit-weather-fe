import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
  StyleSheet,
  TextInput,
  Keyboard,
} from "react-native";

import { getWeather } from "@/services/weather-api";
import { City, searchCities } from "@/services/cities";

const DEFAULT_CITY: City = {
  id: 1815286, name: "成都", latitude: 30.57, longitude: 104.07,
  country: "中国", admin1: "四川", admin2: "成都市", admin3: null,
};

function cityLabel(city: City) {
  return [...new Set([city.name, city.admin3, city.admin2, city.admin1, city.country].filter(Boolean))].join(" · ");
}

export default function Index() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [city, setCity] = useState(DEFAULT_CITY);
  const [resultCity, setResultCity] = useState<City | null>(null);
  const [keyword, setKeyword] = useState("");
  const [cities, setCities] = useState<City[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  async function search() {
    if (searching) return;
    Keyboard.dismiss();
    setSearching(true);
    setSearchError(null);
    setCities(null);
    try {
      setCities(await searchCities(keyword));
    } catch (error) {
      setSearchError(error instanceof Error ? error.message : "搜索失败，请重试。");
    } finally {
      setSearching(false);
    }
  }

  async function loadWeather(targetCity = city) {
    if (loading) return;
    Keyboard.dismiss();
    setCity(targetCity);
    setLoading(true);
    // 刷新期间保留上次成功的数据，只有请求成功才替换。
    setError(null);
    try {
      const current = await getWeather(targetCity.latitude, targetCity.longitude);
      setResultCity(targetCity);
      setResult(
        `实际温度：${current.temperature}°C\n体感温度：${current.apparentTemperature}°C\n天气代码：${current.weatherCode}\n更新时间：${current.time.replace("T", " ")}`,
      );
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "请求失败，请稍后重试。",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
      <Text style={styles.title}>微候</Text>
      <View style={styles.card}>
        <Text style={styles.label}>搜索城市</Text>
        <TextInput
          accessibilityLabel="城市名称"
          placeholder="输入城市名，例如成都"
          placeholderTextColor="#637381"
          value={keyword}
          onChangeText={(value) => { setKeyword(value); setCities(null); setSearchError(null); }}
          editable={!searching}
          maxLength={100}
          returnKeyType="search"
          onSubmitEditing={search}
          style={styles.input}
        />
        <Pressable accessibilityRole="button" disabled={searching} onPress={search}
          style={({ pressed }) => [styles.button, (pressed || searching) && styles.buttonDimmed]}>
          <Text style={styles.buttonText}>{searching ? "正在搜索城市…" : searchError ? "重试搜索" : "搜索"}</Text>
        </Pressable>
        <View accessibilityLiveRegion="polite">
          {searchError && <Text style={styles.error}>{searchError}</Text>}
          {cities?.length === 0 && <Text style={styles.description}>未找到城市，请换个关键词。</Text>}
        </View>
        {cities?.map((item) => (
          <Pressable key={item.id} accessibilityRole="button" disabled={loading}
            onPress={() => { setCities(null); void loadWeather(item); }}
            style={({ pressed }) => [styles.cityRow, (pressed || loading) && styles.buttonDimmed]}>
            <Text style={styles.cityName}>{cityLabel(item)}</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.card}>
        <Text style={styles.cityName}>{cityLabel(city)}</Text>
        <Text style={styles.label}>
          {city.latitude}, {city.longitude}
        </Text>
        <View accessibilityLiveRegion="polite">
          {loading && (
            <View style={styles.loading}>
              <ActivityIndicator color="#2064C8" />
              <Text style={styles.description}>
                {result && resultCity?.id === city.id ? "正在刷新天气…" : "正在获取天气…"}
              </Text>
            </View>
          )}
          {result && (
            <View>
              <Text style={styles.label}>天气所属城市：{resultCity ? cityLabel(resultCity) : ""}</Text>
              <Text selectable style={styles.success}>{result}</Text>
            </View>
          )}
          {error && (
            <Text selectable style={styles.error}>
              {result
                ? `${resultCity?.id === city.id ? "刷新失败" : "切换城市失败"}：${error}\n当前保留的是${resultCity?.name}上次获取的天气。`
                : error}
            </Text>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: loading, busy: loading }}
          disabled={loading}
          onPress={() => loadWeather()}
          style={({ pressed }) => [
            styles.button,
            (pressed || loading) && styles.buttonDimmed,
          ]}
        >
          <Text style={styles.buttonText}>
            {loading
              ? "请稍候…"
              : error
                ? "重试"
                : result
                  ? "刷新天气"
                  : "获取天气"}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    backgroundColor: "#F5F7FA",
    gap: 16,
  },
  title: { fontSize: 32, fontWeight: "700", color: "#172B3A" },
  description: { fontSize: 16, color: "#526575" },
  card: { padding: 20, borderRadius: 16, backgroundColor: "#fff", gap: 16 },
  label: { fontSize: 14, color: "#526575" },
  input: { minHeight: 48, borderWidth: 1, borderColor: "#B7C5D0", borderRadius: 10, padding: 12, color: "#172B3A", fontSize: 16 },
  cityRow: { minHeight: 48, justifyContent: "center", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#E6EDF2" },
  cityName: { fontSize: 17, fontWeight: "600", color: "#172B3A" },
  loading: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  button: {
    minHeight: 48,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#2064C8",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  buttonDimmed: { opacity: 0.6 },
  buttonText: { fontSize: 16, fontWeight: "600", color: "#fff" },
  success: { fontSize: 16, lineHeight: 25, color: "#187044" },
  error: { fontSize: 15, lineHeight: 24, color: "#B42318" },
});
