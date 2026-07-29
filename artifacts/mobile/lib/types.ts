export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

export const DAYS_OF_WEEK: DayOfWeek[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
export const DAY_LABELS: Record<DayOfWeek, string> = {
  monday: 'MON', tuesday: 'TUE', wednesday: 'WED', thursday: 'THU',
  friday: 'FRI', saturday: 'SAT', sunday: 'SUN',
};
export const DAY_FULL: Record<DayOfWeek, string> = {
  monday: 'MONDAY', tuesday: 'TUESDAY', wednesday: 'WEDNESDAY', thursday: 'THURSDAY',
  friday: 'FRIDAY', saturday: 'SATURDAY', sunday: 'SUNDAY',
};

export interface PlannedExercise {
  id: string;
  name: string;
  targetSets: number;
  targetReps: string;
  targetWeight?: number;
}

export interface DayPlan {
  name: string;
  isRest: boolean;
  exercises: PlannedExercise[];
}

export type WeekPlan = Record<DayOfWeek, DayPlan>;

export interface CompletedSet {
  id: string;
  weight: number | null;
  reps: number;
  rpe?: number;
  completed: boolean;
}

export interface WorkoutExercise {
  id: string;
  name: string;
  targetSets: number;
  targetReps: string;
  sets: CompletedSet[];
  notes: string;
}

export interface WorkoutSession {
  id: string;
  name: string;
  date: string;
  startTime: number;
  endTime: number;
  exercises: WorkoutExercise[];
  totalVolume: number;
  totalSets: number;
  durationMinutes: number;
}

export interface LastSetInfo {
  weight: number | null;
  reps: number;
  date: string;
}

export interface SetRecord {
  reps: number;
  weight: number;
}

export interface ExerciseRecords {
  heaviestWeight: number | null;
  bestOneRepMax: number | null;
  bestSetVolume: { weight: number; reps: number } | null;
  bestSessionVolume: number | null;
  setRecords: SetRecord[];
}

export interface Routine {
  id: string;
  name: string;
  exercises: PlannedExercise[];
  createdAt: number;
}

export type MuscleGroup = 'chest' | 'back' | 'shoulders' | 'arms' | 'legs' | 'core' | 'other';

export const MUSCLE_GROUPS: MuscleGroup[] = ['chest', 'back', 'shoulders', 'arms', 'legs', 'core', 'other'];
export const MUSCLE_GROUP_LABELS: Record<MuscleGroup, string> = {
  chest: 'CHEST', back: 'BACK', shoulders: 'SHOULDERS', arms: 'ARMS',
  legs: 'LEGS', core: 'CORE', other: 'OTHER',
};

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  createdAt: number;
}

export interface AppSettings {
  restDurationSeconds: number;
  notificationsEnabled: boolean;
  hapticsEnabled: boolean;
}
