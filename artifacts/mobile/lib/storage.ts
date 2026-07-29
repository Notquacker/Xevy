import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppSettings, Exercise, Routine, WeekPlan, WorkoutSession } from './types';

const KEYS = {
  WEEK_PLAN: 'iron_log_week_plan',
  HISTORY: 'iron_log_history',
  ACTIVE_WORKOUT: 'iron_log_active_workout',
  ROUTINES: 'iron_log_routines',
  EXERCISES: 'iron_log_exercises',
  SETTINGS: 'iron_log_settings',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  restDurationSeconds: 120,
  notificationsEnabled: true,
  hapticsEnabled: true,
};

export async function loadWeekPlan(): Promise<WeekPlan | null> {
  try {
    const data = await AsyncStorage.getItem(KEYS.WEEK_PLAN);
    return data ? JSON.parse(data) : null;
  } catch { return null; }
}

export async function saveWeekPlan(plan: WeekPlan): Promise<void> {
  try { await AsyncStorage.setItem(KEYS.WEEK_PLAN, JSON.stringify(plan)); } catch {}
}

export async function loadHistory(): Promise<WorkoutSession[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.HISTORY);
    return data ? JSON.parse(data) : [];
  } catch { return []; }
}

export async function saveHistory(history: WorkoutSession[]): Promise<void> {
  try { await AsyncStorage.setItem(KEYS.HISTORY, JSON.stringify(history)); } catch {}
}

export async function loadActiveWorkout(): Promise<WorkoutSession | null> {
  try {
    const data = await AsyncStorage.getItem(KEYS.ACTIVE_WORKOUT);
    return data ? JSON.parse(data) : null;
  } catch { return null; }
}

export async function saveActiveWorkout(workout: WorkoutSession): Promise<void> {
  try { await AsyncStorage.setItem(KEYS.ACTIVE_WORKOUT, JSON.stringify(workout)); } catch {}
}

export async function clearActiveWorkout(): Promise<void> {
  try { await AsyncStorage.removeItem(KEYS.ACTIVE_WORKOUT); } catch {}
}

export async function loadRoutines(): Promise<Routine[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.ROUTINES);
    return data ? JSON.parse(data) : [];
  } catch { return []; }
}

export async function saveRoutines(routines: Routine[]): Promise<void> {
  try { await AsyncStorage.setItem(KEYS.ROUTINES, JSON.stringify(routines)); } catch {}
}

export async function loadExercises(): Promise<Exercise[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.EXERCISES);
    return data ? JSON.parse(data) : [];
  } catch { return []; }
}

export async function saveExercises(exercises: Exercise[]): Promise<void> {
  try { await AsyncStorage.setItem(KEYS.EXERCISES, JSON.stringify(exercises)); } catch {}
}

export async function loadSettings(): Promise<AppSettings | null> {
  try {
    const data = await AsyncStorage.getItem(KEYS.SETTINGS);
    return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : null;
  } catch { return null; }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  try { await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings)); } catch {}
}

export async function exportAllData(weekPlan: WeekPlan, history: WorkoutSession[]): Promise<string> {
  return JSON.stringify({ weekPlan, history, exportedAt: new Date().toISOString() }, null, 2);
}

export function parseImportData(json: string): { weekPlan: WeekPlan; history: WorkoutSession[] } | null {
  try {
    const parsed = JSON.parse(json);
    if (parsed.weekPlan && parsed.history) {
      return { weekPlan: parsed.weekPlan, history: parsed.history };
    }
    return null;
  } catch { return null; }
}
