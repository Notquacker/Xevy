import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { buildDefaultExercises, buildDefaultRoutines, DEFAULT_WEEK_PLAN } from '@/constants/workoutPlan';
import { convertHevyCsvToSessions } from '@/lib/csvImport';
import {
  clearActiveWorkout,
  DEFAULT_SETTINGS,
  loadActiveWorkout,
  loadExercises,
  loadHistory,
  loadRoutines,
  loadSettings,
  loadWeekPlan,
  saveActiveWorkout,
  saveExercises,
  saveHistory,
  saveRoutines,
  saveSettings,
  saveWeekPlan,
} from '@/lib/storage';
import {
  AppSettings,
  CompletedSet,
  DayOfWeek,
  DayPlan,
  Exercise,
  ExerciseRecords,
  LastSetInfo,
  MuscleGroup,
  PlannedExercise,
  Routine,
  WeekPlan,
  WorkoutExercise,
  WorkoutSession,
} from '@/lib/types';

function uid() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

interface WorkoutContextType {
  weekPlan: WeekPlan;
  updateDayPlan: (day: DayOfWeek, plan: DayPlan) => void;
  history: WorkoutSession[];
  addToHistory: (session: WorkoutSession) => void;
  replaceHistory: (sessions: WorkoutSession[]) => void;
  replaceWeekPlan: (plan: WeekPlan) => void;
  activeWorkout: WorkoutSession | null;
  startWorkout: (dayName: string, exercises: PlannedExercise[]) => void;
  updateActiveWorkout: (updater: (w: WorkoutSession) => WorkoutSession) => void;
  finishWorkout: () => WorkoutSession | null;
  cancelWorkout: () => void;
  getLastSetInfo: (exerciseName: string) => LastSetInfo | null;
  getExerciseChartData: (exerciseName: string) => Array<{ date: string; value: number }>;
  getExerciseRecords: (exerciseName: string) => ExerciseRecords;
  getAllExerciseNames: () => string[];
  isLoaded: boolean;
  routines: Routine[];
  addRoutine: (routine: Routine) => void;
  updateRoutine: (routine: Routine) => void;
  deleteRoutine: (id: string) => void;
  exercises: Exercise[];
  addExercise: (name: string, muscleGroup: MuscleGroup) => boolean;
  deleteExercise: (id: string) => void;
  importHistoryFromCsv: (csvText: string) => { imported: number; skipped: number; newExercises: number };
  settings: AppSettings;
  updateSettings: (updates: Partial<AppSettings>) => void;
}

const WorkoutContext = createContext<WorkoutContextType | null>(null);

export function WorkoutProvider({ children }: { children: React.ReactNode }) {
  const [weekPlan, setWeekPlan] = useState<WeekPlan>(DEFAULT_WEEK_PLAN);
  const [history, setHistory] = useState<WorkoutSession[]>([]);
  const [activeWorkout, setActiveWorkout] = useState<WorkoutSession | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const activeWorkoutRef = useRef<WorkoutSession | null>(null);

  useEffect(() => {
    async function init() {
      const [plan, hist, active, routs, exs, sett] = await Promise.all([
        loadWeekPlan(),
        loadHistory(),
        loadActiveWorkout(),
        loadRoutines(),
        loadExercises(),
        loadSettings(),
      ]);
      if (plan) setWeekPlan(plan);
      if (hist) setHistory(hist);
      if (sett) setSettings(sett);
      if (active) {
        setActiveWorkout(active);
        activeWorkoutRef.current = active;
      }
      if (routs && routs.length > 0) {
        setRoutines(routs);
      } else {
        const seeded = buildDefaultRoutines();
        setRoutines(seeded);
        saveRoutines(seeded);
      }
      if (exs && exs.length > 0) {
        setExercises(exs.map(ex => ex.muscleGroup ? ex : { ...ex, muscleGroup: 'other' as MuscleGroup }));
      } else {
        const seeded = buildDefaultExercises();
        setExercises(seeded);
        saveExercises(seeded);
      }
      setIsLoaded(true);
    }
    init();
  }, []);

  const updateSettings = useCallback((updates: Partial<AppSettings>) => {
    setSettings(prev => {
      const next = { ...prev, ...updates };
      saveSettings(next);
      return next;
    });
  }, []);

  const updateDayPlan = useCallback((day: DayOfWeek, plan: DayPlan) => {
    setWeekPlan(prev => {
      const next = { ...prev, [day]: plan };
      saveWeekPlan(next);
      return next;
    });
  }, []);

  const replaceWeekPlan = useCallback((plan: WeekPlan) => {
    setWeekPlan(plan);
    saveWeekPlan(plan);
  }, []);

  const addToHistory = useCallback((session: WorkoutSession) => {
    setHistory(prev => {
      const next = [session, ...prev];
      saveHistory(next);
      return next;
    });
  }, []);

  const replaceHistory = useCallback((sessions: WorkoutSession[]) => {
    setHistory(sessions);
    saveHistory(sessions);
  }, []);

  const startWorkout = useCallback((dayName: string, exercises: PlannedExercise[]) => {
    const workout: WorkoutSession = {
      id: uid(),
      name: dayName,
      date: new Date().toISOString().split('T')[0],
      startTime: Date.now(),
      endTime: 0,
      exercises: exercises.map(ex => ({
        id: uid(),
        name: ex.name,
        targetSets: ex.targetSets,
        targetReps: ex.targetReps,
        sets: Array.from({ length: ex.targetSets }, () => ({
          id: uid(),
          weight: ex.targetWeight ?? null,
          reps: 0,
          completed: false,
        })),
        notes: '',
      })),
      totalVolume: 0,
      totalSets: 0,
      durationMinutes: 0,
    };
    setActiveWorkout(workout);
    activeWorkoutRef.current = workout;
    saveActiveWorkout(workout);
  }, []);

  const updateActiveWorkout = useCallback((updater: (w: WorkoutSession) => WorkoutSession) => {
    setActiveWorkout(prev => {
      if (!prev) return prev;
      const next = updater(prev);
      activeWorkoutRef.current = next;
      saveActiveWorkout(next);
      return next;
    });
  }, []);

  const finishWorkout = useCallback((): WorkoutSession | null => {
    const workout = activeWorkoutRef.current;
    if (!workout) return null;
    const completedSets = workout.exercises.flatMap(ex => ex.sets.filter(s => s.completed));
    const totalVolume = completedSets.reduce((sum, s) => sum + (s.weight ?? 0) * s.reps, 0);
    const session: WorkoutSession = {
      ...workout,
      endTime: Date.now(),
      totalSets: completedSets.length,
      totalVolume: Math.round(totalVolume),
      durationMinutes: Math.round((Date.now() - workout.startTime) / 60000),
    };
    setHistory(prev => {
      const next = [session, ...prev];
      saveHistory(next);
      return next;
    });
    setActiveWorkout(null);
    activeWorkoutRef.current = null;
    clearActiveWorkout();
    return session;
  }, []);

  const cancelWorkout = useCallback(() => {
    setActiveWorkout(null);
    activeWorkoutRef.current = null;
    clearActiveWorkout();
  }, []);

  const getLastSetInfo = useCallback((exerciseName: string): LastSetInfo | null => {
    for (const session of history) {
      const exercise = session.exercises.find(
        e => e.name.toLowerCase() === exerciseName.toLowerCase()
      );
      if (exercise) {
        const completedSets = exercise.sets.filter(s => s.completed && s.reps > 0);
        if (completedSets.length > 0) {
          const topSet = completedSets.reduce((best, s) =>
            (s.weight ?? 0) * s.reps > (best.weight ?? 0) * best.reps ? s : best
          );
          return { weight: topSet.weight, reps: topSet.reps, date: session.date };
        }
      }
    }
    return null;
  }, [history]);

  const getExerciseChartData = useCallback((exerciseName: string) => {
    const data: Array<{ date: string; value: number }> = [];
    const sorted = [...history].sort((a, b) => a.date.localeCompare(b.date));
    for (const session of sorted) {
      const exercise = session.exercises.find(
        e => e.name.toLowerCase() === exerciseName.toLowerCase()
      );
      if (exercise) {
        const completedSets = exercise.sets.filter(s => s.completed && s.reps > 0 && (s.weight ?? 0) > 0);
        if (completedSets.length > 0) {
          const topWeight = Math.max(...completedSets.map(s => s.weight ?? 0));
          data.push({ date: session.date, value: topWeight });
        }
      }
    }
    return data;
  }, [history]);

  const getExerciseRecords = useCallback((exerciseName: string): ExerciseRecords => {
    let heaviestWeight: number | null = null;
    let bestOneRepMax: number | null = null;
    let bestSetVolume: { weight: number; reps: number } | null = null;
    let bestSessionVolume: number | null = null;
    const bestByReps = new Map<number, number>();

    for (const session of history) {
      const exercise = session.exercises.find(
        e => e.name.toLowerCase() === exerciseName.toLowerCase()
      );
      if (!exercise) continue;

      const completedSets = exercise.sets.filter(s => s.completed && s.reps > 0 && (s.weight ?? 0) > 0);
      if (completedSets.length === 0) continue;

      let sessionVolume = 0;
      for (const set of completedSets) {
        const weight = set.weight ?? 0;
        sessionVolume += weight * set.reps;

        if (heaviestWeight === null || weight > heaviestWeight) heaviestWeight = weight;

        const oneRepMax = weight * (1 + set.reps / 30);
        if (bestOneRepMax === null || oneRepMax > bestOneRepMax) bestOneRepMax = oneRepMax;

        const setVolume = weight * set.reps;
        if (bestSetVolume === null || setVolume > bestSetVolume.weight * bestSetVolume.reps) {
          bestSetVolume = { weight, reps: set.reps };
        }

        const bestForReps = bestByReps.get(set.reps);
        if (bestForReps === undefined || weight > bestForReps) bestByReps.set(set.reps, weight);
      }

      if (bestSessionVolume === null || sessionVolume > bestSessionVolume) bestSessionVolume = sessionVolume;
    }

    const setRecords = Array.from(bestByReps.entries())
      .map(([reps, weight]) => ({ reps, weight }))
      .sort((a, b) => a.reps - b.reps);

    return { heaviestWeight, bestOneRepMax, bestSetVolume, bestSessionVolume, setRecords };
  }, [history]);

  const getAllExerciseNames = useCallback((): string[] => {
    const names = new Set<string>();
    for (const session of history) {
      for (const ex of session.exercises) {
        names.add(ex.name);
      }
    }
    for (const day of Object.values(weekPlan)) {
      for (const ex of day.exercises) {
        names.add(ex.name);
      }
    }
    for (const routine of routines) {
      for (const ex of routine.exercises) {
        names.add(ex.name);
      }
    }
    for (const ex of exercises) {
      names.add(ex.name);
    }
    return Array.from(names).sort();
  }, [history, weekPlan, routines, exercises]);

  const addRoutine = useCallback((routine: Routine) => {
    setRoutines(prev => {
      const next = [...prev, routine];
      saveRoutines(next);
      return next;
    });
  }, []);

  const updateRoutine = useCallback((routine: Routine) => {
    setRoutines(prev => {
      const next = prev.map(r => r.id === routine.id ? routine : r);
      saveRoutines(next);
      return next;
    });
  }, []);

  const deleteRoutine = useCallback((id: string) => {
    setRoutines(prev => {
      const next = prev.filter(r => r.id !== id);
      saveRoutines(next);
      return next;
    });
  }, []);

  const addExercise = useCallback((name: string, muscleGroup: MuscleGroup): boolean => {
    const trimmed = name.trim();
    if (!trimmed) return false;
    let added = true;
    setExercises(prev => {
      if (prev.some(e => e.name.toLowerCase() === trimmed.toLowerCase())) {
        added = false;
        return prev;
      }
      const next = [...prev, { id: uid(), name: trimmed, muscleGroup, createdAt: Date.now() }];
      saveExercises(next);
      return next;
    });
    return added;
  }, []);

  const deleteExercise = useCallback((id: string) => {
    setExercises(prev => {
      const next = prev.filter(e => e.id !== id);
      saveExercises(next);
      return next;
    });
  }, []);

  const importHistoryFromCsv = useCallback((csvText: string) => {
    const existingNames = getAllExerciseNames();
    const { sessions: parsedSessions, newExerciseNames } = convertHevyCsvToSessions(csvText, existingNames);

    let imported = 0;
    let skipped = 0;

    setHistory(prev => {
      const existingKeys = new Set(prev.map(s => `${s.name}__${s.startTime}`));
      const toAdd: WorkoutSession[] = [];
      for (const session of parsedSessions) {
        const key = `${session.name}__${session.startTime}`;
        if (existingKeys.has(key)) { skipped++; continue; }
        existingKeys.add(key);
        toAdd.push(session);
        imported++;
      }
      if (toAdd.length === 0) return prev;
      const next = [...toAdd, ...prev].sort((a, b) => b.startTime - a.startTime);
      saveHistory(next);
      return next;
    });

    if (newExerciseNames.length > 0) {
      setExercises(prev => {
        const next = [...prev];
        for (const name of newExerciseNames) {
          if (!next.some(e => e.name.toLowerCase() === name.toLowerCase())) {
            next.push({ id: uid(), name, muscleGroup: 'other', createdAt: Date.now() });
          }
        }
        saveExercises(next);
        return next;
      });
    }

    return { imported, skipped, newExercises: newExerciseNames.length };
  }, [getAllExerciseNames]);

  return (
    <WorkoutContext.Provider value={{
      weekPlan, updateDayPlan, replaceWeekPlan,
      history, addToHistory, replaceHistory,
      activeWorkout, startWorkout, updateActiveWorkout, finishWorkout, cancelWorkout,
      getLastSetInfo, getExerciseChartData, getExerciseRecords, getAllExerciseNames,
      isLoaded,
      routines, addRoutine, updateRoutine, deleteRoutine,
      exercises, addExercise, deleteExercise, importHistoryFromCsv,
      settings, updateSettings,
    }}>
      {children}
    </WorkoutContext.Provider>
  );
}

export function useWorkout() {
  const ctx = useContext(WorkoutContext);
  if (!ctx) throw new Error('useWorkout must be used within WorkoutProvider');
  return ctx;
}
