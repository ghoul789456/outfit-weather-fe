import { StyleSheet } from 'react-native';

export const todayColors = {
  background: '#e8edf2',
  surface: '#e8edf2',
  text: '#252d38',
  secondary: '#53616c',
  muted: '#63717d',
  primary: '#155c47',
  primaryPressed: '#104a39',
  onPrimary: '#ffffff',
  hero: '#e8edf2',
  weatherText: '#252d38',
  weatherSecondary: '#53616c',
  recommendation: '#e8edf2',
  border: '#d1d9e1',
  chart: '#34755e',
  chartFill: '#dce5e2',
  notice: '#e8edf2',
  noticeText: '#9b482d',
  danger: '#a34137',
  scrim: 'rgba(37, 45, 56, 0.32)',
} as const;

/** One upper-left light source, shared by every ceramic surface. */
export const softStyles = StyleSheet.create({
  raised: {
    backgroundColor: todayColors.surface,
    boxShadow: '-6px -6px 14px rgba(255,255,255,0.9), 6px 6px 14px rgba(166,180,195,0.42)',
  },
  inset: {
    backgroundColor: todayColors.surface,
    boxShadow: 'inset 4px 4px 8px rgba(166,180,195,0.42), inset -4px -4px 8px rgba(255,255,255,0.9)',
  },
});
