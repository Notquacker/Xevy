import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { ExercisePicker } from '@/components/ExercisePicker';
import { ExerciseRow } from '@/components/ExerciseRow';
import { RestTimer } from '@/components/RestTimer';
import { useWorkout } from '@/context/WorkoutContext';
import { useColors } from '@/hooks/useColors';
import { CompletedSet, WorkoutExercise } from '@/lib/types';

function uid() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

function getNextSetLabel(exercises: WorkoutExercise[], exerciseId: string, setId: string): string {
  const exIndex = exercises.findIndex(e => e.id === exerciseId);
  if (exIndex === -1) return 'Workout complete';
  const ex = exercises[exIndex];
  const setIndex = ex.sets.findIndex(s => s.id === setId);

  const nextInSameEx = ex.sets.slice(setIndex + 1).find(s => !s.completed);
  if (nextInSameEx) {
    const setNum = ex.sets.indexOf(nextInSameEx) + 1;
    return `${ex.name.toUpperCase()} — Set ${setNum}/${ex.sets.length}`;
  }

  for (let i = exIndex + 1; i < exercises.length; i++) {
    const nextEx = exercises[i];
    const firstIncomplete = nextEx.sets.findIndex(s => !s.completed);
    if (firstIncomplete !== -1) {
      return `${nextEx.name.toUpperCase()} — Set ${firstIncomplete + 1}/${nextEx.sets.length}`;
    }
  }
  return 'Workout complete';
}

function formatElapsed(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function WorkoutScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { activeWorkout, updateActiveWorkout, finishWorkout, cancelWorkout, getLastSetInfo, getAllExerciseNames, settings } = useWorkout();

  const [elapsed, setElapsed] = useState(0);
  const [showRestTimer, setShowRestTimer] = useState(false);
  const [nextSetLabel, setNextSetLabel] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [showAddExercise, setShowAddExercise] = useState(false);
  const [replacingExerciseId, setReplacingExerciseId] = useState<string | null>(null);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [finishMessage, setFinishMessage] = useState('');
  const [showFinishConfirm, setShowFinishConfirm] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!activeWorkout) return;
    const startTime = activeWorkout.startTime;
    const updateElapsed = () => setElapsed(Math.floor((Date.now() - startTime) / 1000));
    updateElapsed();
    intervalRef.current = setInterval(updateElapsed, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [activeWorkout?.startTime]);

  const handleUpdateSet = useCallback((exerciseId: string, setId: string, updates: Partial<CompletedSet>) => {
    updateActiveWorkout(w => ({
      ...w,
      exercises: w.exercises.map(ex =>
        ex.id === exerciseId
          ? { ...ex, sets: ex.sets.map(s => s.id === setId ? { ...s, ...updates } : s) }
          : ex
      ),
    }));
  }, [updateActiveWorkout]);

  const handleSetCompleted = useCallback(async (exerciseId: string, setId: string) => {
    if (Platform.OS !== 'web' && settings.hapticsEnabled) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    const updatedExercises = activeWorkout
      ? activeWorkout.exercises.map(ex =>
          ex.id === exerciseId
            ? { ...ex, sets: ex.sets.map(s => s.id === setId ? { ...s, completed: true } : s) }
            : ex
        )
      : [];
    updateActiveWorkout(w => ({ ...w, exercises: updatedExercises }));
    setNextSetLabel(getNextSetLabel(updatedExercises, exerciseId, setId));
    setShowRestTimer(true);
  }, [updateActiveWorkout, activeWorkout, settings.hapticsEnabled]);

  const handleAddSet = useCallback((exerciseId: string) => {
    updateActiveWorkout(w => ({
      ...w,
      exercises: w.exercises.map(ex => {
        if (ex.id !== exerciseId) return ex;
        const lastSet = ex.sets[ex.sets.length - 1];
        return {
          ...ex,
          sets: [...ex.sets, {
            id: uid(),
            weight: lastSet?.weight ?? null,
            reps: lastSet?.reps ?? 0,
            completed: false,
          }],
        };
      }),
    }));
  }, [updateActiveWorkout]);

  const handleRemoveLastSet = useCallback((exerciseId: string) => {
    updateActiveWorkout(w => ({
      ...w,
      exercises: w.exercises.map(ex => {
        if (ex.id !== exerciseId || ex.sets.length <= 1) return ex;
        return { ...ex, sets: ex.sets.slice(0, -1) };
      }),
    }));
  }, [updateActiveWorkout]);

  const handleUpdateNotes = useCallback((exerciseId: string, notes: string) => {
    updateActiveWorkout(w => ({
      ...w,
      exercises: w.exercises.map(ex => ex.id === exerciseId ? { ...ex, notes } : ex),
    }));
  }, [updateActiveWorkout]);

  const handleMoveExercise = useCallback((index: number, dir: 'up' | 'down') => {
    updateActiveWorkout(w => {
      const exs = [...w.exercises];
      const target = dir === 'up' ? index - 1 : index + 1;
      if (target < 0 || target >= exs.length) return w;
      [exs[index], exs[target]] = [exs[target], exs[index]];
      return { ...w, exercises: exs };
    });
  }, [updateActiveWorkout]);

  const handleDeleteExercise = useCallback((exerciseId: string) => {
    updateActiveWorkout(w => ({
      ...w,
      exercises: w.exercises.filter(ex => ex.id !== exerciseId),
    }));
  }, [updateActiveWorkout]);

  const handleAddExercise = useCallback((name: string) => {
    if (!name.trim()) return;
    const newEx: WorkoutExercise = {
      id: uid(),
      name: name.trim(),
      targetSets: 3,
      targetReps: '8-10',
      sets: Array.from({ length: 3 }, () => ({
        id: uid(),
        weight: null,
        reps: 0,
        completed: false,
      })),
      notes: '',
    };
    updateActiveWorkout(w => ({ ...w, exercises: [...w.exercises, newEx] }));
    setShowAddExercise(false);
  }, [updateActiveWorkout]);

  const handleReplaceExercise = useCallback((name: string) => {
    if (!replacingExerciseId || !name.trim()) return;
    const trimmed = name.trim();
    updateActiveWorkout(w => ({
      ...w,
      exercises: w.exercises.map(ex => ex.id === replacingExerciseId ? {
        ...ex,
        name: trimmed,
        notes: '',
        sets: ex.sets.map(s => ({ ...s, weight: null, reps: 0, rpe: undefined, completed: false })),
      } : ex),
    }));
    setReplacingExerciseId(null);
  }, [updateActiveWorkout, replacingExerciseId]);

  const handleFinish = () => {
    const completedSets = activeWorkout?.exercises.flatMap(ex => ex.sets.filter(s => s.completed)).length ?? 0;
    setFinishMessage(`${completedSets} set${completedSets !== 1 ? 's' : ''} completed in ${formatElapsed(elapsed)}. Save this session?`);
    setShowFinishConfirm(true);
  };

  const confirmFinish = () => {
    setShowFinishConfirm(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    finishWorkout();
    router.back();
  };

  const handleCancel = () => setShowCancelConfirm(true);

  const confirmCancel = () => {
    setShowCancelConfirm(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    cancelWorkout();
    router.back();
  };

  if (!activeWorkout) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.noWorkout, { color: colors.mutedForeground, fontFamily: 'BebasNeue_400Regular' }]}>
          NO ACTIVE WORKOUT
        </Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={[styles.backText, { color: colors.primary, fontFamily: 'JetBrainsMono_400Regular' }]}>GO BACK</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const exerciseNames = getAllExerciseNames();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, {
        borderBottomColor: colors.border,
        paddingTop: Platform.OS === 'web' ? insets.top + 67 : insets.top + 16,
      }]}>
        <TouchableOpacity onPress={handleCancel} style={styles.headerBtn}>
          <Feather name="x" size={20} color={colors.mutedForeground} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.workoutName, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular' }]} numberOfLines={1}>
            {activeWorkout.name.toUpperCase()}
          </Text>
          <Text style={[styles.elapsed, { color: colors.primary, fontFamily: 'JetBrainsMono_400Regular' }]}>
            {formatElapsed(elapsed)}
          </Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity onPress={() => setEditMode(v => !v)} style={[styles.headerBtn, { marginRight: 4 }]}>
            <Feather name="edit" size={16} color={editMode ? colors.primary : colors.mutedForeground} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.finishBtn, { backgroundColor: colors.primary }]}
            onPress={handleFinish}
            activeOpacity={0.8}
          >
            <Text style={[styles.finishBtnText, { color: colors.primaryForeground, fontFamily: 'BebasNeue_400Regular' }]}>
              FINISH
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Exercise list */}
      <FlatList
        data={activeWorkout.exercises}
        keyExtractor={item => item.id}
        renderItem={({ item, index }) => (
          <ExerciseRow
            exercise={item}
            lastInfo={getLastSetInfo(item.name)}
            editMode={editMode}
            isFirst={index === 0}
            isLast={index === activeWorkout.exercises.length - 1}
            onUpdateSet={(setId, updates) => handleUpdateSet(item.id, setId, updates)}
            onSetCompleted={setId => handleSetCompleted(item.id, setId)}
            onAddSet={() => handleAddSet(item.id)}
            onRemoveLastSet={() => handleRemoveLastSet(item.id)}
            onUpdateNotes={notes => handleUpdateNotes(item.id, notes)}
            onMoveUp={() => handleMoveExercise(index, 'up')}
            onMoveDown={() => handleMoveExercise(index, 'down')}
            onDelete={() => handleDeleteExercise(item.id)}
            onReplace={() => setReplacingExerciseId(item.id)}
          />
        )}
        contentContainerStyle={styles.exerciseList}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={
          <TouchableOpacity
            style={[styles.addExBtn, { borderColor: colors.border }]}
            onPress={() => setShowAddExercise(true)}
          >
            <Feather name="plus" size={16} color={colors.mutedForeground} />
            <Text style={[styles.addExBtnText, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
              ADD EXERCISE
            </Text>
          </TouchableOpacity>
        }
      />

      {/* Rest timer overlay */}
      <RestTimer
        visible={showRestTimer}
        initialSeconds={settings.restDurationSeconds}
        nextSetLabel={nextSetLabel}
        notificationsEnabled={settings.notificationsEnabled}
        hapticsEnabled={settings.hapticsEnabled}
        onDismiss={() => setShowRestTimer(false)}
      />

      {/* Add / replace exercise modal */}
      <ExercisePicker
        visible={showAddExercise || replacingExerciseId !== null}
        title={replacingExerciseId !== null ? 'REPLACE EXERCISE' : 'ADD EXERCISE'}
        existingNames={exerciseNames}
        onSelect={replacingExerciseId !== null ? handleReplaceExercise : handleAddExercise}
        onClose={() => { setShowAddExercise(false); setReplacingExerciseId(null); }}
      />

      <ConfirmDialog
        visible={showCancelConfirm}
        title="Cancel Workout"
        message="Discard this session? Progress will be lost."
        confirmText="Discard"
        cancelText="Keep Going"
        destructive
        onConfirm={confirmCancel}
        onCancel={() => setShowCancelConfirm(false)}
      />

      <ConfirmDialog
        visible={showFinishConfirm}
        title="Finish Workout"
        message={finishMessage}
        confirmText="Save & Finish"
        cancelText="Cancel"
        onConfirm={confirmFinish}
        onCancel={() => setShowFinishConfirm(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 8,
  },
  headerBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  workoutName: {
    fontSize: 20,
    lineHeight: 22,
  },
  elapsed: {
    fontSize: 13,
    letterSpacing: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  finishBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  finishBtnText: {
    fontSize: 18,
    letterSpacing: 1,
  },
  exerciseList: {
    padding: 12,
    gap: 0,
  },
  addExBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderWidth: 1,
    marginTop: 4,
    marginBottom: 40,
  },
  addExBtnText: {
    fontSize: 12,
    letterSpacing: 1,
  },
  noWorkout: {
    fontSize: 32,
    textAlign: 'center',
  },
  backText: {
    fontSize: 14,
    letterSpacing: 1,
    textAlign: 'center',
    marginTop: 12,
  },
});
