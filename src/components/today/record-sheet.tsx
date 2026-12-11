import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { softStyles, todayColors as c } from '@/theme/today';

import { Sheet } from './sheet';

const feelings = ['有点冷', '刚刚好', '有点热'] as const;
export type OutfitDraft = { feeling: typeof feelings[number]; note: string };
type Props = { visible: boolean; onClose: () => void; onSave: (draft: OutfitDraft) => void; draft: OutfitDraft | null; initialFeeling?: OutfitDraft['feeling'] };

export function RecordSheet({ visible, onClose, onSave, draft, initialFeeling }: Props) {
  const [feeling, setFeeling] = useState<OutfitDraft['feeling']>(initialFeeling ?? draft?.feeling ?? '刚刚好');
  const [note, setNote] = useState(draft?.note ?? '');
  return (
    <Sheet visible={visible} onClose={onClose}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>记录今日穿搭</Text>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="关闭穿搭记录" style={({ pressed }) => [styles.close, pressed && styles.pressed]}><Feather name="x" size={22} color={c.text} /></Pressable>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <Text style={styles.description}>记下今天的穿搭和体感，找到自己的舒适温度。</Text>
        <View style={styles.outfit}><Feather name="check-circle" size={20} color={c.primary} /><Text style={styles.outfitText}>卫衣 + 防风外套 + 长裤</Text></View>
        <Text style={styles.label}>今天穿着感觉如何？</Text>
        <View style={styles.feelings}>
          {feelings.map((value) => (
            <Pressable key={value} onPress={() => setFeeling(value)} accessibilityRole="radio" accessibilityState={{ checked: value === feeling }} aria-checked={value === feeling}
              style={({ pressed }) => [styles.feeling, value === feeling && styles.selected, pressed && styles.pressed]}>
              <Text style={[styles.feelingText, value === feeling && styles.selectedText]}>{value}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.label}>补充一点小感受</Text>
        <TextInput value={note} onChangeText={setNote} multiline maxLength={200} textAlignVertical="top"
          accessibilityLabel="穿搭感受，选填" placeholder="比如：早上出门加件外套，正合适。" placeholderTextColor={c.muted} style={styles.note} />
        <Text style={styles.hint}>记录功能预览：内容仅在本次页面停留期间暂存。</Text>
        <Pressable onPress={() => { onSave({ feeling, note: note.trim() }); onClose(); }} accessibilityRole="button"
          style={({ pressed }) => [styles.save, pressed && styles.pressed]}><Text style={styles.saveText}>暂存今日记录</Text></Pressable>
      </ScrollView>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: c.text, fontSize: 23, fontWeight: '600' },
  close: { minWidth: 44, minHeight: 44, alignItems: 'flex-end', justifyContent: 'center' },
  content: { paddingTop: 8, paddingBottom: 8 },
  description: { color: c.secondary, fontSize: 14, lineHeight: 23 },
  outfit: { marginTop: 22, padding: 16, gap: 10, flexDirection: 'row', alignItems: 'center', borderRadius: 16, backgroundColor: c.recommendation },
  outfitText: { flex: 1, color: c.primary, fontSize: 16, fontWeight: '500' },
  label: { color: c.text, fontSize: 16, fontWeight: '500', marginTop: 24, marginBottom: 12 },
  feelings: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  feeling: { flexGrow: 1, alignItems: 'center', minHeight: 48, justifyContent: 'center', padding: 12, borderRadius: 24, ...softStyles.raised },
  selected: { ...softStyles.inset },
  feelingText: { fontSize: 15, color: c.secondary },
  selectedText: { color: c.primary, fontWeight: '600' },
  note: { minHeight: 110, borderRadius: 16, ...softStyles.inset, padding: 16, fontSize: 15, lineHeight: 24, color: c.text },
  hint: { color: c.secondary, fontSize: 12, lineHeight: 19, marginVertical: 16 },
  save: { padding: 18, minHeight: 56, alignItems: 'center', justifyContent: 'center', backgroundColor: c.primary, borderRadius: 18 },
  saveText: { color: c.onPrimary, fontSize: 17, fontWeight: '600' },
  pressed: { opacity: 0.65 },
});
