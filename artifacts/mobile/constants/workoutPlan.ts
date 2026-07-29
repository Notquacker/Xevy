import { DayOfWeek, Exercise, MuscleGroup, Routine, WeekPlan } from '@/lib/types';

function uid() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export const DEFAULT_WEEK_PLAN: WeekPlan = {
  monday: {
    name: 'Upper A (Push)',
    isRest: false,
    exercises: [
      { id: uid(), name: 'Incline DB Press', targetSets: 3, targetReps: '6-8', targetWeight: 22 },
      { id: uid(), name: 'Shoulder Press DB', targetSets: 3, targetReps: '6-8', targetWeight: 20 },
      { id: uid(), name: 'Single Arm Lat Pulldown', targetSets: 3, targetReps: '8', targetWeight: 25 },
      { id: uid(), name: 'Seated Cable Row V-Grip', targetSets: 3, targetReps: '8', targetWeight: 59 },
      { id: uid(), name: 'Cable Lateral Raise', targetSets: 3, targetReps: '12', targetWeight: 11 },
      { id: uid(), name: 'Seated Dip Machine', targetSets: 3, targetReps: '8', targetWeight: 58 },
      { id: uid(), name: 'Preacher Curl Machine', targetSets: 2, targetReps: '8', targetWeight: 32 },
    ],
  },
  tuesday: {
    name: 'Lower A (Quad)',
    isRest: false,
    exercises: [
      { id: uid(), name: 'Hack Squat Machine', targetSets: 3, targetReps: '6-8', targetWeight: 40 },
      { id: uid(), name: 'Leg Press', targetSets: 3, targetReps: '10', targetWeight: 59 },
      { id: uid(), name: 'Leg Extension', targetSets: 3, targetReps: '12', targetWeight: 59 },
      { id: uid(), name: 'Standing Calf Raise', targetSets: 4, targetReps: '10', targetWeight: 80 },
      { id: uid(), name: 'Hanging Leg Raise', targetSets: 3, targetReps: '12' },
    ],
  },
  wednesday: {
    name: 'Rest',
    isRest: true,
    exercises: [],
  },
  thursday: {
    name: 'Rest / Soccer',
    isRest: true,
    exercises: [],
  },
  friday: {
    name: 'Upper B (Pull)',
    isRest: false,
    exercises: [
      { id: uid(), name: 'Lat Pulldown', targetSets: 3, targetReps: '8', targetWeight: 50 },
      { id: uid(), name: 'Incline DB Press', targetSets: 3, targetReps: '8-10', targetWeight: 18 },
      { id: uid(), name: 'Cable Row Neutral', targetSets: 3, targetReps: '8', targetWeight: 55 },
      { id: uid(), name: 'Cable Fly Crossovers', targetSets: 3, targetReps: '10', targetWeight: 23 },
      { id: uid(), name: 'Face-Away Cable Curl', targetSets: 3, targetReps: '8', targetWeight: 41 },
      { id: uid(), name: 'Triceps Pushdown', targetSets: 3, targetReps: '10', targetWeight: 45 },
      { id: uid(), name: 'Hammer Curl Cable', targetSets: 2, targetReps: '10', targetWeight: 38 },
    ],
  },
  saturday: {
    name: 'Lower B (Hinge)',
    isRest: false,
    exercises: [
      { id: uid(), name: 'Romanian Deadlift', targetSets: 3, targetReps: '8', targetWeight: 50 },
      { id: uid(), name: 'Lying Leg Curl', targetSets: 3, targetReps: '10', targetWeight: 36 },
      { id: uid(), name: 'Hip Thrust', targetSets: 3, targetReps: '10', targetWeight: 50 },
      { id: uid(), name: 'Walking Lunge', targetSets: 2, targetReps: '12', targetWeight: 10 },
      { id: uid(), name: 'Seated Calf Raise', targetSets: 3, targetReps: '15', targetWeight: 30 },
    ],
  },
  sunday: {
    name: 'Rest',
    isRest: true,
    exercises: [],
  },
};

const ROUTINE_SOURCE_DAYS: DayOfWeek[] = ['monday', 'tuesday', 'friday', 'saturday'];

export function buildDefaultRoutines(): Routine[] {
  return ROUTINE_SOURCE_DAYS.map(day => {
    const plan = DEFAULT_WEEK_PLAN[day];
    return {
      id: uid(),
      name: plan.name,
      exercises: plan.exercises.map(ex => ({ ...ex, id: uid() })),
      createdAt: Date.now(),
    };
  });
}

const DEFAULT_MUSCLE_GROUPS: Record<string, MuscleGroup> = {
  'Incline DB Press': 'chest',
  'Seated Dip Machine': 'chest',
  'Cable Fly Crossovers': 'chest',
  'Shoulder Press DB': 'shoulders',
  'Cable Lateral Raise': 'shoulders',
  'Single Arm Lat Pulldown': 'back',
  'Seated Cable Row V-Grip': 'back',
  'Lat Pulldown': 'back',
  'Cable Row Neutral': 'back',
  'Preacher Curl Machine': 'arms',
  'Face-Away Cable Curl': 'arms',
  'Triceps Pushdown': 'arms',
  'Hammer Curl Cable': 'arms',
  'Hack Squat Machine': 'legs',
  'Leg Press': 'legs',
  'Leg Extension': 'legs',
  'Standing Calf Raise': 'legs',
  'Romanian Deadlift': 'legs',
  'Lying Leg Curl': 'legs',
  'Hip Thrust': 'legs',
  'Walking Lunge': 'legs',
  'Seated Calf Raise': 'legs',
  'Hanging Leg Raise': 'core',
};

export function buildDefaultExercises(): Exercise[] {
  const names = new Set<string>();
  for (const day of Object.values(DEFAULT_WEEK_PLAN)) {
    for (const ex of day.exercises) names.add(ex.name);
  }
  return Array.from(names).sort().map(name => ({
    id: uid(),
    name,
    muscleGroup: DEFAULT_MUSCLE_GROUPS[name] ?? 'other',
    createdAt: Date.now(),
  }));
}
