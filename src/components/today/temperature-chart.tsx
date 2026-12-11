import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';

import { todayColors as c } from '@/theme/today';
import type { HourlyWeather } from '@/types/weather';

type Point = { x: number; y: number };

const hourSpacing = 56;
const edgePadding = 28;
const chartHeight = 200;
const plotTop = 32;
const plotBottom = chartHeight - 40;
const plotHeight = plotBottom - plotTop;
const baseline = chartHeight - 28;
const timeLabelY = chartHeight - 8;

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

export function TemperatureChart({ hourly }: { hourly: HourlyWeather[] }) {
  const temperatures = hourly.flatMap(({ temperature }) => temperature === null ? [] : [temperature]);
  if (temperatures.length === 0) return <Text style={styles.empty}>暂无逐小时预报</Text>;

  const low = Math.min(...temperatures);
  const high = Math.max(...temperatures);
  const width = edgePadding * 2 + hourSpacing * (hourly.length - 1);
  const hours = hourly.map(({ time, temperature }, index) => ({
    time,
    label: time.slice(11, 13),
    temperature,
    x: edgePadding + index * hourSpacing,
    y: temperature === null || high === low
      ? plotTop + plotHeight / 2
      : plotBottom - ((temperature - low) / (high - low)) * plotHeight,
  }));
  const segments: Point[][] = [];
  let segment: Point[] = [];
  for (const hour of hours) {
    if (hour.temperature === null) {
      segment = [];
      continue;
    }
    if (segment.length === 0) segments.push(segment);
    segment.push(hour);
  }
  const lines = segments.filter((points) => points.length > 1).map((points) => ({
    path: curve(points),
    start: points[0].x,
    end: points[points.length - 1].x,
  }));
  const summary = hours.map(({ label, temperature }) =>
    `${label}时，${temperature === null ? '无数据' : `${temperature}度`}`).join('；');

  return (
    <View style={styles.container}>
      <Text style={styles.hint}>左右滑动查看全天气温</Text>
      <ScrollView horizontal directionalLockEnabled nestedScrollEnabled showsHorizontalScrollIndicator={false}>
        <View accessible accessibilityLabel={`逐小时气温：${summary}`}>
          <Svg width={width} height={chartHeight} viewBox={`0 0 ${width} ${chartHeight}`} aria-hidden>
            {lines.map(({ path, start, end }) => (
              <Path
                key={`area-${start}`}
                d={`${path} L ${end},${baseline} L ${start},${baseline} Z`}
                fill={c.chartFill}
              />
            ))}
            {lines.map(({ path, start }) => (
              <Path key={`line-${start}`} d={path} fill="none" stroke={c.chart} strokeWidth={2.5} strokeLinecap="round" />
            ))}
            {hours.map(({ time, temperature, x, y }) => temperature !== null && (
              <Circle key={`dot-${time}`} cx={x} cy={y} r={3.7} fill={c.chart} />
            ))}
            {hours.map(({ time, temperature, x, y }) => temperature !== null && (
              <SvgText key={`temperature-${time}`} x={x} y={y - 12} textAnchor="middle" fill={c.primary} fontSize={12} fontWeight="500">
                {temperature}°
              </SvgText>
            ))}
            {hours.map(({ time, label, x }) => (
              <SvgText key={time} x={x} y={timeLabelY} textAnchor="middle" fill={c.muted} fontSize={11}>{label}时</SvgText>
            ))}
          </Svg>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  hint: { color: c.secondary, fontSize: 11, lineHeight: 18, paddingHorizontal: 12 },
  empty: { paddingVertical: 36, color: c.secondary, textAlign: 'center' },
});
