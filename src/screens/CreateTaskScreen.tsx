import React, { useState, useMemo } from 'react';
import { View, StyleSheet, ScrollView, Platform, Pressable } from 'react-native';
import { Text, TextInput, Button, SegmentedButtons } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { LinearGradient } from 'expo-linear-gradient';
import { taskStore } from '../store/taskStore';
import { getReputationForComplete } from '../utils/reputationCalculator';
import type { TaskPriority, TaskCategory } from '../types';
import { COLORS } from '../constants/colors';

const PRIORITIES: { value: TaskPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

const CATEGORIES: { value: TaskCategory; label: string }[] = [
  { value: 'work', label: 'Работа' },
  { value: 'sport', label: 'Спорт' },
  { value: 'study', label: 'Учёба' },
  { value: 'home', label: 'Дом' },
  { value: 'other', label: 'Другое' },
];

function formatDateTime(d: Date): string {
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${day}.${month}.${year} ${hours}:${minutes}`;
}

export function CreateTaskScreen() {
  const navigation = useNavigation();
  const [title, setTitle] = useState('');
  const [deadline, setDeadline] = useState(() => {
    const d = new Date();
    d.setHours(d.getHours() + 1, 0, 0, 0);
    return d;
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [category, setCategory] = useState<TaskCategory>('work');
  const [isRepeating, setIsRepeating] = useState(false);
  const [repeatPattern, setRepeatPattern] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  const addTask = taskStore((s) => s.addTask);

  const isPastDeadline = useMemo(() => deadline.getTime() <= Date.now(), [deadline]);
  const canSubmit = title.trim().length > 0 && !isPastDeadline;

  const handleSubmit = () => {
    const t = title.trim();
    if (!t || !canSubmit) return;

    addTask({
      title: t,
      deadline: new Date(deadline),
      priority,
      category,
      isRepeating: isRepeating || undefined,
      repeatPattern: isRepeating ? repeatPattern : undefined,
    });
    navigation.goBack();
  };

  const onDateChange = (_: unknown, date?: Date) => {
    if (Platform.OS === 'android') setShowDatePicker(false);
    if (date) {
      setDeadline((prev) => {
        const next = new Date(prev);
        next.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
        return next;
      });
    }
  };

  const onTimeChange = (_: unknown, date?: Date) => {
    if (Platform.OS === 'android') setShowTimePicker(false);
    if (date) {
      setDeadline((prev) => {
        const next = new Date(prev);
        next.setHours(date.getHours(), date.getMinutes(), 0, 0);
        return next;
      });
    }
  };

  const rp = getReputationForComplete(priority);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text variant="titleLarge" style={styles.title}>
        Новая задача
      </Text>

      <TextInput
        label="Название *"
        value={title}
        onChangeText={setTitle}
        mode="outlined"
        style={styles.input}
        outlineColor={COLORS.surface}
        activeOutlineColor={COLORS.primary}
      />

      <Text variant="labelMedium" style={styles.label}>
        Дата и время *
      </Text>
      <Text variant="bodyMedium" style={styles.dateDisplay}>
        {formatDateTime(deadline)}
      </Text>
      <View style={styles.pickerRow}>
        <Button mode="outlined" onPress={() => setShowDatePicker(true)} style={styles.pickerBtn}>
          Выбрать дату
        </Button>
        <Button mode="outlined" onPress={() => setShowTimePicker(true)} style={styles.pickerBtn}>
          Выбрать время
        </Button>
      </View>
      {isPastDeadline && (
        <Text variant="bodySmall" style={styles.errorText}>
          Нельзя создать задачу на прошедшее время
        </Text>
      )}

      {showDatePicker && (
        <DateTimePicker
          value={deadline}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onDateChange}
          minimumDate={new Date()}
        />
      )}
      {showTimePicker && (
        <DateTimePicker
          value={deadline}
          mode="time"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onTimeChange}
        />
      )}

      <Text variant="labelMedium" style={styles.label}>
        Приоритет
      </Text>
      <SegmentedButtons
        buttons={PRIORITIES.map((p) => ({
          value: p.value,
          label: p.label,
        }))}
        value={priority}
        onValueChange={(v) => setPriority(v as TaskPriority)}
        style={styles.segmented}
        theme={{ colors: { primary: COLORS.primary } }}
      />
      <Text variant="bodySmall" style={styles.rpHint}>
        +{rp} RP при выполнении
      </Text>

      <Text variant="labelMedium" style={styles.label}>
        Категория
      </Text>
      <View style={styles.chips}>
        {CATEGORIES.map((c) => (
          <Button
            key={c.value}
            mode={category === c.value ? 'contained' : 'outlined'}
            onPress={() => setCategory(c.value)}
            compact
            style={styles.chip}
          >
            {c.label}
          </Button>
        ))}
      </View>

      <Button
        mode={isRepeating ? 'contained' : 'outlined'}
        onPress={() => setIsRepeating(!isRepeating)}
        style={styles.repeatBtn}
      >
        {isRepeating ? 'Повторяющаяся задача' : 'Добавить повторение'}
      </Button>

      {isRepeating && (
        <SegmentedButtons
          buttons={[
            { value: 'daily', label: 'Ежедневно' },
            { value: 'weekly', label: 'Еженедельно' },
            { value: 'monthly', label: 'Ежемесячно' },
          ]}
          value={repeatPattern}
          onValueChange={(v) => setRepeatPattern(v as 'daily' | 'weekly' | 'monthly')}
          style={styles.segmented}
        />
      )}

      <Pressable onPress={handleSubmit} disabled={!canSubmit} style={styles.submitWrap}>
        <LinearGradient
          colors={COLORS.gradients.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.submit, COLORS.glow, !canSubmit && styles.submitDisabled]}
        >
          <Text style={styles.submitText}>Создать задачу</Text>
        </LinearGradient>
      </Pressable>
      <Button mode="text" onPress={() => navigation.goBack()} style={styles.cancel}>
        Отмена
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 32 },
  title: { color: COLORS.text.primary, marginBottom: 24 },
  label: { color: COLORS.text.secondary, marginTop: 12, marginBottom: 8 },
  input: { backgroundColor: COLORS.surface, marginBottom: 8 },
  dateDisplay: { color: COLORS.text.primary, marginBottom: 8 },
  pickerRow: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  pickerBtn: { flex: 1 },
  errorText: { color: COLORS.danger, marginBottom: 8 },
  segmented: { marginBottom: 8 },
  rpHint: { color: COLORS.success, marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: { marginRight: 4, marginBottom: 4 },
  repeatBtn: { marginBottom: 12 },
  submitWrap: { marginTop: 24 },
  submit: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  submitText: { color: COLORS.text.primary, fontWeight: '700' },
  submitDisabled: { opacity: 0.4 },
  cancel: { marginTop: 8 },
});
