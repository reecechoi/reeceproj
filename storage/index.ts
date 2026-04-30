import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserState, DayRecord, Goal, CategoryScores } from '../types';

const KEYS = {
  USER: '@riseup_user',
  TODAY: '@riseup_today',
};

export async function getUser(): Promise<UserState | null> {
  const json = await AsyncStorage.getItem(KEYS.USER);
  return json ? JSON.parse(json) : null;
}

export async function saveUser(user: UserState): Promise<void> {
  await AsyncStorage.setItem(KEYS.USER, JSON.stringify(user));
}

export function getTodayKey(): string {
  return new Date().toISOString().split('T')[0];
}

export async function getTodayRecord(): Promise<DayRecord | null> {
  const json = await AsyncStorage.getItem(KEYS.TODAY);
  if (!json) return null;
  const record: DayRecord = JSON.parse(json);
  if (record.date !== getTodayKey()) return null;
  return record;
}

export async function saveTodayRecord(record: DayRecord): Promise<void> {
  await AsyncStorage.setItem(KEYS.TODAY, JSON.stringify(record));
}

export function calculateStepChange(goals: Goal[]): number {
  let steps = 0;
  for (const goal of goals) {
    if (goal.completed) {
      steps += goal.isPriority ? 2 : 1;
    } else {
      steps += goal.isPriority ? -4 : -2;
    }
  }
  return steps;
}

export function calculateCategoryGains(goals: Goal[]): CategoryScores {
  const gains: CategoryScores = { work: 0, physical: 0, productivity: 0 };
  for (const goal of goals) {
    if (goal.completed) {
      gains[goal.category] += goal.isPriority ? 2 : 1;
    }
  }
  return gains;
}

export function isBalanced(scores: CategoryScores): boolean {
  const vals = [scores.work, scores.physical, scores.productivity];
  const max = Math.max(...vals);
  const min = Math.min(...vals);
  if (max === 0) return false;
  return (max - min) / max <= 0.3;
}
