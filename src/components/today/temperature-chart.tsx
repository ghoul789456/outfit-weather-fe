import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';

import { todayColors as c } from '@/theme/today';
import type { HourlyWeather } from '@/types/weather';

type Point = { x: number; y: number };

/** Monotone interpolation keeps the curve inside the temperature range. */
function curve(points: Point[]) {
  if (points.length < 2) return '';
  const slopes = points.slice(1).map((point, index) => (point.y - points[index].y) / (point.x - points[index].x));
  const tangents = points.map((_, index) => {
    if (index === 0) return slopes[0];
    if (index === points.length - 1) return slopes[slopes.length - 1];
    return slopes[index - 1] * slopes[index] <= 0 ? 0 : 2 / (1 / slopes[index - 1] + 1 / slopes[index]);
  });
  return points.slice(1).reduce((path, point, index) => {
    const previous = points[index];
    const dx = (point.x - previous.x) / 3;
    return `${path} C ${previous.x + dx},${previous.y + tangents[index] * dx} ${point.x - dx},${point.y - tangents[index + 1] * dx} ${point.x},${point.y}`;
  }, `M ${points[0].x},${points[0].y}`);
}

export function TemperatureChart({ hourly }: { hourly?: HourlyWeather[] }) {
  const [width, setWidth] = useState(340);
  if (!hourly || hourly.length < 2) return <Text style={styles.empty}>暂无逐小时预报</Text>;
  const low = Math.min(...hourly.map((hour) => hour.temperature));
  const high = Math.max(...hourly.map((hour) => hour.temperature));
  const range = Math.max(high - low, 1);
  const points = hourly.map((hour, index) => ({ x: 16 + index * (width - 32) / (hourly.length - 1), y: 88 - (hour.temperature - low) / range * 58 }));
  const line = curve(points);
  const summary = hourly.map((hour) => `${hour.time}，${hour.temperature}度`).join('；');
  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} accessible accessibilityLabel={`逐小时气温：${summary}`} style={styles.container}>
      <Svg width="100%" height={124} viewBox={`0 0 ${width} 124`}>
        <Path d={`${line} L ${points[points.length - 1].x},99 L ${points[0].x},99 Z`} fill={c.chartFill} />
        <Path d={line} fill="none" stroke={c.chart} strokeWidth={2.5} strokeLinecap="round" />
        {points.map((point, index) => (
          <Circle key={`dot-${index}`} cx={point.x} cy={point.y} r={3.7} fill={c.chart} />
        ))}
        {points.map((point, index) => (
          <SvgText key={`temperature-${index}`} x={point.x} y={point.y - 12} textAnchor="middle" fill={c.primary} fontSize={12} fontWeight="500">{hourly[index].temperature}°</SvgText>
        ))}
        {points.map((point, index) => (
          <SvgText key={`time-${index}`} x={point.x} y={120} textAnchor="middle" fill={c.muted} fontSize={11}>{hourly[index].time.slice(0, 2)}时</SvgText>
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 6 },
  empty: { paddingVertical: 36, color: c.secondary, textAlign: 'center' },
});
