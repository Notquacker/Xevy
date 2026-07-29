import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { ExercisePicker } from '@/components/ExercisePicker';
import { useWorkout } from '@/context/WorkoutContext';
import { useColors } from '@/hooks/useColors';
import { PlannedExercise, Routine } from '@/lib/types';

function uid() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

/* ─── Routine Detail Modal ─── */
function RoutineDetailModal({
  routine,
  allExerciseNames,
  onSave,
  onDelete,
  onClose,
  onStart,
}: {
  routine: Routine;
  allExerciseNames: string[];
  onSave: (r: Routine) => void;
  onDelete: () => void;
  onClose: () => void;
  onStart: (r: Routine) => void;
}) {
  const colors = useColors();
  const [local, setLocal] = useState<Routine>({ ...routine, exercises: [...routine.exercises] });
  const [showPicker, setShowPicker] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showNameRequired, setShowNameRequired] = useState(false);

  const updateName = (name: string) => setLocal(prev => ({ ...prev, name }));

  const addExercise = (name: string) => {
    const ex: PlannedExercise = {
      id: uid(),
      name,
      targetSets: 3,
      targetReps: '8',
      targetWeight: undefined,
    };
    setLocal(prev => ({ ...prev, exercises: [...prev.exercises, ex] }));
  };

  const updateExercise = (idx: number, field: keyof PlannedExercise, value: string) => {
    setLocal(prev => {
      const exercises = [...prev.exercises];
      if (field === 'targetSets') {
        const n = parseInt(value, 10);
        exercises[idx] = { ...exercises[idx], targetSets: isNaN(n) ? 3 : n };
      } else if (field === 'targetWeight') {
        const n = parseFloat(value);
        exercises[idx] = { ...exercises[idx], targetWeight: isNaN(n) ? undefined : n };
      } else {
        (exercises[idx] as any)[field] = value;
      }
      return { ...prev, exercises };
    });
  };

  const removeExercise = (idx: number) => {
    setLocal(prev => ({ ...prev, exercises: prev.exercises.filter((_, i) => i !== idx) }));
  };

  const moveExercise = (idx: number, dir: 'up' | 'down') => {
    setLocal(prev => {
      const exercises = [...prev.exercises];
      const target = dir === 'up' ? idx - 1 : idx + 1;
      if (target < 0 || target >= exercises.length) return prev;
      [exercises[idx], exercises[target]] = [exercises[target], exercises[idx]];
      return { ...prev, exercises };
    });
  };

  const handleSave = () => {
    if (!local.name.trim()) {
      setShowNameRequired(true);
      return;
    }
    onSave(local);
    onClose();
  };

  const handleDelete = () => setShowDeleteConfirm(true);

  const confirmDelete = () => {
    setShowDeleteConfirm(false);
    onDelete();
    onClose();
  };

  // Combine all known names with current routine exercises
  const knownNames = Array.from(new Set([
    ...allExerciseNames,
    ...local.exercises.map(e => e.name),
  ]));

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <View style={[styles.detailContainer, { backgroundColor: colors.background }]}>
        {/* Header */}
        <View style={[styles.detailHeader, { borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={onClose} style={styles.detailBackBtn}>
            <Feather name="arrow-left" size={20} color={colors.foreground} />
          </TouchableOpacity>
          <TextInput
            style={[styles.detailNameInput, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular' }]}
            value={local.name}
            onChangeText={updateName}
            placeholder="ROUTINE NAME"
            placeholderTextColor={colors.mutedForeground}
          />
          <TouchableOpacity onPress={handleDelete}>
            <Feather name="trash-2" size={18} color={colors.destructive} />
          </TouchableOpacity>
        </View>

        {/* Exercise list */}
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.detailBody}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {local.exercises.length === 0 ? (
            <View style={styles.detailEmpty}>
              <Text style={[styles.detailEmptyText, { color: colors.mutedForeground, fontFamily: 'BebasNeue_400Regular' }]}>
                NO EXERCISES YET
              </Text>
              <Text style={[styles.detailEmptySubtext, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
                Tap below to add your first exercise
              </Text>
            </View>
          ) : (
            local.exercises.map((ex, i) => (
              <View key={ex.id} style={[styles.exCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                {/* Exercise name */}
                <TextInput
                  style={[styles.exCardName, { color: colors.foreground, fontFamily: 'JetBrainsMono_400Regular', borderBottomColor: colors.border }]}
                  value={ex.name}
                  onChangeText={v => updateExercise(i, 'name', v)}
                  placeholder="Exercise name"
                  placeholderTextColor={colors.mutedForeground}
                />
                {/* Fields row */}
                <View style={styles.exCardFields}>
                  <View style={styles.exCardField}>
                    <Text style={[styles.exCardLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>SETS</Text>
                    <TextInput
                      style={[styles.exCardInput, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular', borderColor: colors.border, backgroundColor: colors.input }]}
                      value={String(ex.targetSets)}
                      onChangeText={v => updateExercise(i, 'targetSets', v)}
                      keyboardType="number-pad"
                    />
                  </View>
                  <View style={styles.exCardField}>
                    <Text style={[styles.exCardLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>REPS</Text>
                    <TextInput
                      style={[styles.exCardInput, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular', borderColor: colors.border, backgroundColor: colors.input }]}
                      value={ex.targetReps}
                      onChangeText={v => updateExercise(i, 'targetReps', v)}
                      placeholder="8-10"
                      placeholderTextColor={colors.mutedForeground}
                    />
                  </View>
                  <View style={styles.exCardField}>
                    <Text style={[styles.exCardLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>KG</Text>
                    <TextInput
                      style={[styles.exCardInput, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular', borderColor: colors.border, backgroundColor: colors.input }]}
                      value={ex.targetWeight != null ? String(ex.targetWeight) : ''}
                      onChangeText={v => updateExercise(i, 'targetWeight', v)}
                      keyboardType="decimal-pad"
                      placeholder="—"
                      placeholderTextColor={colors.mutedForeground}
                    />
                  </View>
                  {/* Actions */}
                  <View style={styles.exCardActions}>
                    <TouchableOpacity onPress={() => moveExercise(i, 'up')} style={{ opacity: i === 0 ? 0.2 : 1 }}>
                      <Feather name="arrow-up" size={14} color={colors.mutedForeground} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => moveExercise(i, 'down')} style={{ opacity: i === local.exercises.length - 1 ? 0.2 : 1 }}>
                      <Feather name="arrow-down" size={14} color={colors.mutedForeground} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => removeExercise(i)}>
                      <Feather name="x" size={14} color={colors.destructive} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))
          )}

          {/* Add exercise button */}
          <TouchableOpacity
            style={[styles.addExBtn, { borderColor: colors.border }]}
            onPress={() => setShowPicker(true)}
          >
            <Feather name="plus" size={14} color={colors.mutedForeground} />
            <Text style={[styles.addExBtnText, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
              ADD EXERCISE
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Footer */}
        <View style={[styles.detailFooter, { borderTopColor: colors.border, backgroundColor: colors.background }]}>
          <TouchableOpacity
            style={[styles.saveBtn, { borderColor: colors.border }]}
            onPress={handleSave}
          >
            <Text style={[styles.saveBtnText, { color: colors.foreground, fontFamily: 'JetBrainsMono_400Regular' }]}>
              SAVE
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.startBtn, { backgroundColor: colors.primary }]}
            onPress={() => { handleSave(); onStart(local); }}
          >
            <Feather name="play" size={16} color={colors.primaryForeground} />
            <Text style={[styles.startBtnText, { color: colors.primaryForeground, fontFamily: 'BebasNeue_400Regular' }]}>
              START WORKOUT
            </Text>
          </TouchableOpacity>
        </View>

        <ExercisePicker
          visible={showPicker}
          existingNames={knownNames}
          onSelect={(name) => { addExercise(name); setShowPicker(false); }}
          onClose={() => setShowPicker(false)}
        />

        <ConfirmDialog
          visible={showDeleteConfirm}
          title="Delete Routine"
          message={`Delete "${local.name}"? This cannot be undone.`}
          confirmText="Delete"
          destructive
          onConfirm={confirmDelete}
          onCancel={() => setShowDeleteConfirm(false)}
        />

        <ConfirmDialog
          visible={showNameRequired}
          title="Name Required"
          message="Give your routine a name."
          onConfirm={() => setShowNameRequired(false)}
        />
      </View>
    </Modal>
  );
}

/* ─── Main Routines Screen ─── */
export default function RoutinesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { routines, addRoutine, updateRoutine, deleteRoutine, startWorkout, getAllExerciseNames, history } = useWorkout();
  const [selectedRoutine, setSelectedRoutine] = useState<Routine | null>(null);
  const [showNoExercises, setShowNoExercises] = useState(false);

  const handleNew = async () => {
    if (Platform.OS !== 'web') await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const r: Routine = { id: uid(), name: 'NEW ROUTINE', exercises: [], createdAt: Date.now() };
    addRoutine(r);
    setSelectedRoutine(r);
  };

  const handleStart = (routine: Routine) => {
    if (routine.exercises.length === 0) {
      setShowNoExercises(true);
      return;
    }
    startWorkout(routine.name, routine.exercises);
    router.push('/workout');
  };

  const getLastDone = (routineId: string): string | null => {
    const sessions = history.filter(h => h.name === routines.find(r => r.id === routineId)?.name);
    if (!sessions.length) return null;
    const last = sessions.sort((a, b) => b.startTime - a.startTime)[0];
    return new Date(last.startTime).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Platform.OS === 'web' ? insets.top + 67 : insets.top + 16,
            paddingBottom: insets.bottom + 100,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Title row */}
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular' }]}>
            ROUTINES
          </Text>
        </View>

        {/* Empty state */}
        {routines.length === 0 && (
          <View style={[styles.emptyState, { borderColor: colors.border }]}>
            <Feather name="layers" size={32} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular' }]}>
              NO ROUTINES YET
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
              Tap + to create your first routine
            </Text>
          </View>
        )}

        {/* Routine cards */}
        {routines.map(routine => {
          const lastDone = getLastDone(routine.id);
          return (
            <TouchableOpacity
              key={routine.id}
              style={[styles.routineCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => setSelectedRoutine(routine)}
              activeOpacity={0.75}
            >
              <View style={styles.routineCardLeft}>
                <Text style={[styles.routineName, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular' }]}>
                  {routine.name}
                </Text>
                <Text style={[styles.routineMeta, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
                  {routine.exercises.length} exercise{routine.exercises.length !== 1 ? 's' : ''}
                  {lastDone ? `  ·  Last: ${lastDone}` : '  ·  Never done'}
                </Text>
              </View>
              <View style={styles.routineCardRight}>
                {/* Quick start */}
                <TouchableOpacity
                  style={[styles.quickStart, { backgroundColor: colors.primary }]}
                  onPress={() => handleStart(routine)}
                >
                  <Feather name="play" size={14} color={colors.primaryForeground} />
                </TouchableOpacity>
                <Feather name="chevron-right" size={16} color={colors.mutedForeground} style={{ marginLeft: 8 }} />
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Floating new-routine button */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary, bottom: insets.bottom + 30 }]}
        onPress={handleNew}
        activeOpacity={0.85}
      >
        <Feather name="plus" size={24} color={colors.primaryForeground} />
      </TouchableOpacity>

      {/* Routine detail modal */}
      {selectedRoutine && (
        <RoutineDetailModal
          routine={selectedRoutine}
          allExerciseNames={getAllExerciseNames()}
          onSave={(updated) => {
            updateRoutine(updated);
            setSelectedRoutine(updated);
          }}
          onDelete={() => {
            deleteRoutine(selectedRoutine.id);
            setSelectedRoutine(null);
          }}
          onClose={() => setSelectedRoutine(null)}
          onStart={(r) => {
            handleStart(r);
            setSelectedRoutine(null);
          }}
        />
      )}

      <ConfirmDialog
        visible={showNoExercises}
        title="No Exercises"
        message="Add at least one exercise before starting."
        onConfirm={() => setShowNoExercises(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 10 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  title: { fontSize: 40, lineHeight: 44 },
  fab: {
    position: 'absolute',
    right: 20,
    width: 56, height: 56,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  emptyState: {
    borderWidth: 1, padding: 40,
    alignItems: 'center', gap: 10,
    marginTop: 20,
  },
  emptyTitle: { fontSize: 28, marginTop: 8 },
  emptySubtext: { fontSize: 11, letterSpacing: 0.5, textAlign: 'center' },
  routineCard: {
    borderWidth: 1, padding: 14,
    flexDirection: 'row', alignItems: 'center',
  },
  routineCardLeft: { flex: 1 },
  routineName: { fontSize: 22, lineHeight: 24, marginBottom: 4 },
  routineMeta: { fontSize: 10, letterSpacing: 0.5 },
  routineCardRight: { flexDirection: 'row', alignItems: 'center' },
  quickStart: {
    width: 32, height: 32,
    alignItems: 'center', justifyContent: 'center',
  },

  // Detail modal
  detailContainer: { flex: 1 },
  detailHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 16, paddingTop: 56, paddingBottom: 14,
    borderBottomWidth: 1,
  },
  detailBackBtn: { padding: 4 },
  detailNameInput: { flex: 1, fontSize: 26, letterSpacing: 1 },
  detailBody: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 120, gap: 10 },
  detailEmpty: { alignItems: 'center', paddingVertical: 40, gap: 8 },
  detailEmptyText: { fontSize: 28 },
  detailEmptySubtext: { fontSize: 11, letterSpacing: 0.5 },
  exCard: { borderWidth: 1, padding: 12, gap: 10 },
  exCardName: {
    fontSize: 13, letterSpacing: 0.5, paddingBottom: 8, borderBottomWidth: 1,
  },
  exCardFields: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  exCardField: { alignItems: 'center', gap: 3 },
  exCardLabel: { fontSize: 8, letterSpacing: 0.5 },
  exCardInput: {
    width: 52, height: 44, textAlign: 'center', textAlignVertical: 'center',
    includeFontPadding: false,
    fontSize: 20, lineHeight: 22, borderWidth: 1,
  },
  exCardActions: { flexDirection: 'row', gap: 12, marginLeft: 'auto', alignItems: 'center' },
  addExBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, padding: 14, borderWidth: 1,
  },
  addExBtnText: { fontSize: 12, letterSpacing: 1 },
  detailFooter: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', gap: 10, padding: 16,
    borderTopWidth: 1, paddingBottom: 32,
  },
  saveBtn: {
    borderWidth: 1, padding: 16,
    alignItems: 'center', justifyContent: 'center', width: 80,
  },
  saveBtnText: { fontSize: 12, letterSpacing: 1 },
  startBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    padding: 16, gap: 10,
  },
  startBtnText: { fontSize: 22, letterSpacing: 1 },
});
