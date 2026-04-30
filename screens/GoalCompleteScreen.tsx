import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, Goal } from '../types';
import { getUser, getTodayRecord, saveTodayRecord, saveUser, calculateStepChange, calculateCategoryGains, isBalanced } from '../storage';
import { CATEGORY_COLORS, CATEGORY_LABELS } from '../constants';

type Props = { navigation: NativeStackNavigationProp<RootStackParamList, 'GoalComplete'> };

export default function GoalCompleteScreen({ navigation }: Props) {
  const [goals, setGoals] = useState<Goal[]>([]);

  useEffect(() => {
    getTodayRecord().then(record => {
      if (record) setGoals(record.goals);
    });
  }, []);

  function toggleGoal(id: string) {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, completed: !g.completed } : g));
  }

  function previewSteps(): number {
    return calculateStepChange(goals);
  }

  async function handleSubmit() {
    const user = await getUser();
    const record = await getTodayRecord();
    if (!user || !record) return;

    const stepChange = calculateStepChange(goals);
    const categoryGains = calculateCategoryGains(goals);
    const balanced = isBalanced(user.categoryScores);
    const finalStepChange = balanced && stepChange > 0 ? Math.round(stepChange * 1.5) : stepChange;

    const newSteps = user.steps + finalStepChange;
    const newScores = {
      work: user.categoryScores.work + categoryGains.work,
      physical: user.categoryScores.physical + categoryGains.physical,
      productivity: user.categoryScores.productivity + categoryGains.productivity,
    };

    await Promise.all([
      saveUser({ ...user, steps: newSteps, categoryScores: newScores, totalDays: user.totalDays + 1 }),
      saveTodayRecord({ ...record, goals, submitted: true, stepsChange: finalStepChange }),
    ]);

    const msg = finalStepChange > stepChange
      ? `+${finalStepChange} steps (balance boost applied!)`
      : finalStepChange >= 0
        ? `+${finalStepChange} steps`
        : `${finalStepChange} steps`;

    Alert.alert('Day Complete!', msg, [{ text: 'OK', onPress: () => navigation.navigate('Home') }]);
  }

  const preview = previewSteps();
  const completedCount = goals.filter(g => g.completed).length;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.heading}>How'd You Do?</Text>
        <Text style={styles.sub}>Tap each goal you completed today</Text>

        {goals.map(goal => (
          <TouchableOpacity
            key={goal.id}
            style={[styles.goalRow, goal.completed && styles.goalRowDone]}
            onPress={() => toggleGoal(goal.id)}
            activeOpacity={0.8}
          >
            <View style={[styles.checkbox, goal.completed && styles.checkboxDone]}>
              {goal.completed && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <View style={styles.goalInfo}>
              <Text style={[styles.goalTitle, goal.completed && styles.goalTitleDone]}>{goal.title}</Text>
              <View style={styles.goalMeta}>
                <Text style={[styles.metaTag, { color: CATEGORY_COLORS[goal.category] }]}>
                  {CATEGORY_LABELS[goal.category]}
                </Text>
                {goal.isPriority && <Text style={styles.priorityTag}>⭐ Priority</Text>}
              </View>
            </View>
            <Text style={[styles.stepHint, { color: goal.completed ? '#00C9A7' : '#FF4466' }]}>
              {goal.completed
                ? (goal.isPriority ? '+2' : '+1')
                : (goal.isPriority ? '-4' : '-2')}
            </Text>
          </TouchableOpacity>
        ))}

        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Completed</Text>
          <Text style={styles.summaryValue}>{completedCount} / {goals.length}</Text>
          <View style={styles.divider} />
          <Text style={styles.summaryLabel}>Step Change</Text>
          <Text style={[styles.summaryBig, { color: preview >= 0 ? '#00C9A7' : '#FF4466' }]}>
            {preview >= 0 ? '+' + preview : String(preview)}
          </Text>
          <Text style={styles.summaryHint}>
            {preview >= 0 ? 'Moving up!' : 'You are falling down...'}
          </Text>
        </View>

        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <Text style={styles.submitText}>Submit Day</Text>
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
  goalRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A2E', borderRadius: 14, padding: 14, marginBottom: 10, gap: 12 },
  goalRowDone: { backgroundColor: '#0D2E22' },
  checkbox: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: '#555577', alignItems: 'center', justifyContent: 'center' },
  checkboxDone: { backgroundColor: '#00C9A7', borderColor: '#00C9A7' },
  checkmark: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  goalInfo: { flex: 1 },
  goalTitle: { color: '#FFFFFF', fontSize: 15, marginBottom: 4 },
  goalTitleDone: { color: '#00C9A7' },
  goalMeta: { flexDirection: 'row', gap: 8 },
  metaTag: { fontSize: 11, fontWeight: '600' },
  priorityTag: { fontSize: 11, color: '#FFD700' },
  stepHint: { fontSize: 16, fontWeight: 'bold', minWidth: 28, textAlign: 'right' },
  summaryCard: { backgroundColor: '#1A1A2E', borderRadius: 16, padding: 20, marginVertical: 20, alignItems: 'center' },
  summaryLabel: { color: '#888AAA', fontSize: 12, letterSpacing: 2, marginBottom: 4 },
  summaryValue: { color: '#FFFFFF', fontSize: 20, fontWeight: 'bold', marginBottom: 12 },
  divider: { width: '100%', height: 1, backgroundColor: '#2A2A3E', marginBottom: 12 },
  summaryBig: { fontSize: 48, fontWeight: 'bold', lineHeight: 52 },
  summaryHint: { color: '#888AAA', fontSize: 13, marginTop: 4 },
  submitButton: { backgroundColor: '#7B61FF', borderRadius: 16, paddingVertical: 18, alignItems: 'center' },
  submitText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
