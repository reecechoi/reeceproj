import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, UserState, DayRecord } from '../types';
import { getUser, getTodayRecord, isBalanced } from '../storage';
import { CHARACTERS, CATEGORY_COLORS, CATEGORY_LABELS, getWorld, getRank } from '../constants';

type Props = { navigation: NativeStackNavigationProp<RootStackParamList, 'Home'> };

export default function HomeScreen({ navigation }: Props) {
  const [user, setUser] = useState<UserState | null>(null);
  const [today, setToday] = useState<DayRecord | null>(null);

  useFocusEffect(useCallback(() => {
    async function load() {
      const [u, t] = await Promise.all([getUser(), getTodayRecord()]);
      setUser(u);
      setToday(t);
    }
    load();
  }, []));

  if (!user) return null;

  const character = CHARACTERS.find(c => c.id === user.characterId) ?? CHARACTERS[0];
  const world = getWorld(user.steps);
  const rank = getRank(user.steps, user.totalDays);
  const balanced = isBalanced(user.categoryScores);
  const worldMin = world.min === -Infinity ? user.steps - 10 : world.min;
  const worldMax = world.max === Infinity ? user.steps + 10 : world.max;
  const worldProgress = Math.max(0, Math.min(1, (user.steps - worldMin) / (worldMax - worldMin)));
  const scores = user.categoryScores;
  const maxScore = Math.max(scores.work, scores.physical, scores.productivity, 1);

  function getAction() {
    if (!today) return { label: "Set Tonight's Goals", screen: 'GoalSet' as const, color: '#7B61FF' };
    if (!today.submitted) return { label: "Complete Today's Goals", screen: 'GoalComplete' as const, color: '#00C9A7' };
    return null;
  }
  const action = getAction();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        <View style={[styles.worldBanner, { backgroundColor: world.color + '22', borderColor: world.color + '55' }]}>
          <Text style={styles.worldEmoji}>{world.emoji}</Text>
          <Text style={[styles.worldName, { color: world.color }]}>{world.name}</Text>
        </View>

        <View style={styles.characterSection}>
          <View style={[styles.characterCircle, { backgroundColor: character.color + '22', borderColor: character.color }]}>
            <Text style={styles.characterEmoji}>{character.emoji}</Text>
          </View>
          <Text style={[styles.characterName, { color: character.color }]}>{character.name}</Text>
          <Text style={styles.stepsCount}>{user.steps}</Text>
          <Text style={styles.stepsLabel}>STEPS</Text>
        </View>

        <View style={styles.progressSection}>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: (worldProgress * 100) + '%', backgroundColor: world.color }]} />
          </View>
          <Text style={styles.progressLabel}>Progress in {world.name}</Text>
        </View>

        <View style={[styles.rankBadge, { borderColor: rank.color + '66' }]}>
          <Text style={[styles.rankText, { color: rank.color }]}>{rank.label}</Text>
        </View>

        {balanced && (
          <View style={styles.boostBanner}>
            <Text style={styles.boostText}>Balanced — You are earning step boosts!</Text>
          </View>
        )}

        <View style={styles.scoresSection}>
          <Text style={styles.sectionTitle}>CATEGORY SCORES</Text>
          {(['work', 'physical', 'productivity'] as const).map(cat => (
            <View key={cat} style={styles.scoreRow}>
              <Text style={styles.scoreLabel}>{CATEGORY_LABELS[cat]}</Text>
              <View style={styles.scoreBarBg}>
                <View style={[styles.scoreBarFill, { width: ((scores[cat] / maxScore) * 100) + '%', backgroundColor: CATEGORY_COLORS[cat] }]} />
              </View>
              <Text style={[styles.scoreValue, { color: CATEGORY_COLORS[cat] }]}>{scores[cat]}</Text>
            </View>
          ))}
        </View>

        {today?.submitted ? (
          <View style={styles.completedBanner}>
            <Text style={styles.completedText}>
              Goals done today {today.stepsChange >= 0 ? '+' + today.stepsChange : String(today.stepsChange)} steps
            </Text>
          </View>
        ) : action ? (
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: action.color }]}
            onPress={() => navigation.navigate(action.screen)}
          >
            <Text style={styles.actionText}>{action.label}</Text>
          </TouchableOpacity>
        ) : null}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D1A' },
  scroll: { padding: 20, paddingBottom: 40 },
  worldBanner: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 24, gap: 10 },
  worldEmoji: { fontSize: 24 },
  worldName: { fontSize: 18, fontWeight: 'bold' },
  characterSection: { alignItems: 'center', marginBottom: 24 },
  characterCircle: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  characterEmoji: { fontSize: 48 },
  characterName: { fontSize: 16, fontWeight: 'bold', marginBottom: 12 },
  stepsCount: { fontSize: 56, fontWeight: 'bold', color: '#FFFFFF', lineHeight: 60 },
  stepsLabel: { fontSize: 12, color: '#888AAA', letterSpacing: 3 },
  progressSection: { marginBottom: 16 },
  progressBarBg: { height: 8, backgroundColor: '#2A2A3E', borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 4 },
  progressLabel: { fontSize: 11, color: '#888AAA', marginTop: 6, textAlign: 'center' },
  rankBadge: { borderWidth: 1, borderRadius: 20, paddingVertical: 6, paddingHorizontal: 16, alignSelf: 'center', marginBottom: 16 },
  rankText: { fontSize: 14, fontWeight: 'bold' },
  boostBanner: { backgroundColor: '#00C9A722', borderRadius: 10, padding: 10, marginBottom: 20, alignItems: 'center' },
  boostText: { color: '#00C9A7', fontSize: 13, fontWeight: '600' },
  scoresSection: { backgroundColor: '#1A1A2E', borderRadius: 16, padding: 16, marginBottom: 24 },
  sectionTitle: { color: '#888AAA', fontSize: 12, letterSpacing: 2, marginBottom: 14 },
  scoreRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  scoreLabel: { color: '#CCCCDD', fontSize: 13, width: 110 },
  scoreBarBg: { flex: 1, height: 6, backgroundColor: '#2A2A3E', borderRadius: 3, overflow: 'hidden', marginHorizontal: 10 },
  scoreBarFill: { height: '100%', borderRadius: 3 },
  scoreValue: { fontSize: 13, fontWeight: 'bold', width: 28, textAlign: 'right' },
  completedBanner: { backgroundColor: '#00C9A722', borderRadius: 12, padding: 16, alignItems: 'center' },
  completedText: { color: '#00C9A7', fontSize: 15, fontWeight: 'bold' },
  actionButton: { borderRadius: 16, paddingVertical: 18, alignItems: 'center' },
  actionText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
