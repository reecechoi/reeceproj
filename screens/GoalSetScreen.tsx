import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity,
  ScrollView, TextInput, Alert,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, Goal, Category } from '../types';
import { saveTodayRecord, getTodayKey } from '../storage';
import { CATEGORY_COLORS, CATEGORY_LABELS } from '../constants';

type Props = { navigation: NativeStackNavigationProp<RootStackParamList, 'GoalSet'> };

const CATEGORIES: Category[] = ['work', 'physical', 'productivity'];

type DraftGoal = { title: string; category: Category; isPriority: boolean };

function emptyGoal(): DraftGoal {
  return { title: '', category: 'work', isPriority: false };
}

export default function GoalSetScreen({ navigation }: Props) {
  const [goals, setGoals] = useState<DraftGoal[]>(Array.from({ length: 5 }, emptyGoal));

  const priorityCount = goals.filter(g => g.isPriority).length;

  function updateGoal(index: number, patch: Partial<DraftGoal>) {
    setGoals(prev => prev.map((g, i) => i === index ? { ...g, ...patch } : g));
  }

  function togglePriority(index: number) {
    const goal = goals[index];
    if (!goal.isPriority && priorityCount >= 2) {
      Alert.alert('Max 2 Priorities', 'You can only mark 2 goals as priority.');
      return;
    }
    updateGoal(index, { isPriority: !goal.isPriority });
  }

  async function handleSave() {
    const filled = goals.filter(g => g.title.trim().length > 0);
    if (filled.length < 5) {
      Alert.alert('Fill All 5 Goals', 'You need to set all 5 goals before saving.');
      return;
    }
    const fullGoals: Goal[] = goals.map((g, i) => ({
      id: String(i),
      title: g.title.trim(),
      category: g.category,
      isPriority: g.isPriority,
      completed: false,
    }));
    await saveTodayRecord({ date: getTodayKey(), goals: fullGoals, submitted: false, stepsChange: 0 });
    navigation.goBack();
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.heading}>Set Tonight's Goals</Text>
        <Text style={styles.sub}>5 goals · mark your top 2 as priority ⭐</Text>

        {goals.map((goal, i) => (
          <View key={i} style={styles.goalCard}>
            <View style={styles.goalHeader}>
              <Text style={styles.goalNumber}>#{i + 1}</Text>
              <TouchableOpacity onPress={() => togglePriority(i)} style={styles.priorityBtn}>
                <Text style={[styles.priorityIcon, goal.isPriority && styles.priorityActive]}>
                  {goal.isPriority ? '⭐' : '☆'}
                </Text>
                <Text style={[styles.priorityLabel, goal.isPriority && { color: '#FFD700' }]}>
                  {goal.isPriority ? 'Priority' : 'Normal'}
                </Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="What do you want to achieve?"
              placeholderTextColor="#555577"
              value={goal.title}
              onChangeText={text => updateGoal(i, { title: text })}
            />

            <View style={styles.categoryRow}>
              {CATEGORIES.map(cat => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.catBtn,
                    goal.category === cat && { backgroundColor: CATEGORY_COLORS[cat] + '33', borderColor: CATEGORY_COLORS[cat] },
                  ]}
                  onPress={() => updateGoal(i, { category: cat })}
                >
                  <Text style={[styles.catText, goal.category === cat && { color: CATEGORY_COLORS[cat] }]}>
                    {CATEGORY_LABELS[cat]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        <View style={styles.prioritySummary}>
          <Text style={styles.prioritySummaryText}>
            {priorityCount}/2 priorities selected
          </Text>
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveText}>Save Goals</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D1A' },
  scroll: { padding: 20, paddingBottom: 48 },
  heading: { fontSize: 24, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 6 },
  sub: { fontSize: 13, color: '#888AAA', marginBottom: 24 },
  goalCard: { backgroundColor: '#1A1A2E', borderRadius: 16, padding: 16, marginBottom: 14 },
  goalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  goalNumber: { color: '#555577', fontSize: 13, fontWeight: 'bold' },
  priorityBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  priorityIcon: { fontSize: 18, color: '#555577' },
  priorityActive: { color: '#FFD700' },
  priorityLabel: { fontSize: 12, color: '#555577' },
  input: {
    backgroundColor: '#0D0D1A',
    borderRadius: 10,
    padding: 12,
    color: '#FFFFFF',
    fontSize: 15,
    marginBottom: 12,
  },
  categoryRow: { flexDirection: 'row', gap: 8 },
  catBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#2A2A3E',
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
  },
  catText: { fontSize: 11, color: '#555577', fontWeight: '600' },
  prioritySummary: { alignItems: 'center', marginBottom: 16 },
  prioritySummaryText: { color: '#888AAA', fontSize: 13 },
  saveButton: { backgroundColor: '#7B61FF', borderRadius: 16, paddingVertical: 18, alignItems: 'center' },
  saveText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
