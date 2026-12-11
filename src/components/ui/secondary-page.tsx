import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps, ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { softStyles, todayColors as c } from '@/theme/today';

type Props = { title: string; subtitle: string; icon: ComponentProps<typeof Feather>['name']; heading: string; description: string; children?: ReactNode };

export function SecondaryPage({ title, subtitle, icon, heading, description, children }: Props) {
  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
        <View style={[softStyles.raised, styles.card]}>
          <View style={[softStyles.inset, styles.icon]}><Feather name={icon} size={30} color={c.primary} /></View>
          <Text style={styles.heading}>{heading}</Text>
          <Text style={styles.description}>{description}</Text>
          {children}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.background },
  content: { padding: 26, paddingTop: 32, maxWidth: 600, width: '100%', alignSelf: 'center' },
  title: { color: c.text, fontSize: 28, fontWeight: '600', lineHeight: 40 },
  subtitle: { color: c.secondary, fontSize: 14, lineHeight: 24, marginTop: 8 },
  card: { padding: 28, marginTop: 32, borderRadius: 28, alignItems: 'center' },
  icon: { width: 76, height: 76, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 26 },
  heading: { color: c.text, fontSize: 21, lineHeight: 30, fontWeight: '600', textAlign: 'center' },
  description: { color: c.secondary, fontSize: 14, lineHeight: 25, marginTop: 12, textAlign: 'center' },
});
