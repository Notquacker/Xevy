import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import { Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useWorkout } from '@/context/WorkoutContext';
import { useColors } from '@/hooks/useColors';
import { MUSCLE_GROUP_LABELS, MUSCLE_GROUPS, MuscleGroup } from '@/lib/types';

/* ─── New Exercise Modal ─── */
function NewExerciseModal({ visible, onCreate, onClose }: {
  visible: boolean;
  onCreate: (name: string, muscleGroup: MuscleGroup) => void;
  onClose: () => void;
}) {
  const colors = useColors();
  const [name, setName] = useState('');
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup | null>(null);

  const handleClose = () => {
    setName('');
    setMuscleGroup(null);
    onClose();
  };

  const handleCreate = () => {
    if (!muscleGroup) return;
    onCreate(name, muscleGroup);
    setName('');
    setMuscleGroup(null);
  };

  const canCreate = name.trim().length > 0 && muscleGroup !== null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <View style={[styles.modalOverlay, { backgroundColor: 'rgba(10,10,10,0.96)' }]}>
        <View style={[styles.modalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular' }]}>
              NEW EXERCISE
            </Text>
            <TouchableOpacity onPress={handleClose}>
              <Feather name="x" size={20} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>
          <TextInput
            style={[styles.exerciseInput, { backgroundColor: colors.input, color: colors.foreground, borderColor: colors.border, fontFamily: 'JetBrainsMono_400Regular' }]}
            value={name}
            onChangeText={setName}
            placeholder="EXERCISE NAME"
            placeholderTextColor={colors.mutedForeground}
            autoFocus
          />

          <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
            MUSCLE GROUP
          </Text>
          <View style={styles.chipRow}>
            {MUSCLE_GROUPS.map(group => {
              const isSelected = muscleGroup === group;
              return (
                <TouchableOpacity
                  key={group}
                  style={[
                    styles.chip,
                    {
                      borderColor: isSelected ? colors.primary : colors.border,
                      backgroundColor: isSelected ? colors.primary : 'transparent',
                    },
                  ]}
                  onPress={() => setMuscleGroup(group)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: isSelected ? colors.primaryForeground : colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' },
                    ]}
                  >
                    {MUSCLE_GROUP_LABELS[group]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={[styles.createBtn, { backgroundColor: colors.primary, opacity: canCreate ? 1 : 0.4 }]}
            onPress={handleCreate}
            disabled={!canCreate}
          >
            <Text style={[styles.createBtnText, { color: colors.primaryForeground, fontFamily: 'BebasNeue_400Regular' }]}>
              CREATE
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

/* ─── Main Exercises Screen ─── */
export function ExercisesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { exercises, addExercise, deleteExercise } = useWorkout();
  const [showNew, setShowNew] = useState(false);
  const [alreadyExistsName, setAlreadyExistsName] = useState('');
  const [pendingDelete, setPendingDelete] = useState<{ id: string; name: string } | null>(null);

  const groups = MUSCLE_GROUPS
    .map(group => ({
      group,
      items: exercises
        .filter(e => e.muscleGroup === group)
        .sort((a, b) => a.name.localeCompare(b.name)),
    }))
    .filter(g => g.items.length > 0);

  const handleNew = async () => {
    if (Platform.OS !== 'web') await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setShowNew(true);
  };

  const handleCreate = (name: string, muscleGroup: MuscleGroup) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const ok = addExercise(trimmed, muscleGroup);
    if (!ok) {
      setAlreadyExistsName(trimmed);
      return;
    }
    setShowNew(false);
  };

  const handleDelete = (id: string, name: string) => setPendingDelete({ id, name });

  const confirmDeleteExercise = () => {
    if (pendingDelete) deleteExercise(pendingDelete.id);
    setPendingDelete(null);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Platform.OS === 'web' ? 16 : 8,
            paddingBottom: insets.bottom + 100,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {groups.length === 0 && (
          <View style={[styles.emptyState, { borderColor: colors.border }]}>
            <Feather name="list" size={32} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular' }]}>
              NO EXERCISES YET
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
              Tap + to create your first exercise
            </Text>
          </View>
        )}

        {groups.map(({ group, items }) => (
          <View key={group} style={styles.groupSection}>
            <Text style={[styles.groupTitle, { color: colors.primary, fontFamily: 'BebasNeue_400Regular' }]}>
              {MUSCLE_GROUP_LABELS[group]}
            </Text>
            {items.map(exercise => (
              <View key={exercise.id} style={[styles.exerciseCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.exerciseName, { color: colors.foreground, fontFamily: 'JetBrainsMono_400Regular' }]}>
                  {exercise.name.toUpperCase()}
                </Text>
                <TouchableOpacity onPress={() => handleDelete(exercise.id, exercise.name)}>
                  <Feather name="trash-2" size={16} color={colors.destructive} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        ))}
      </ScrollView>

      {/* Floating new-exercise button */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary, bottom: insets.bottom + 30 }]}
        onPress={handleNew}
        activeOpacity={0.85}
      >
        <Feather name="plus" size={24} color={colors.primaryForeground} />
      </TouchableOpacity>

      <NewExerciseModal
        visible={showNew}
        onCreate={handleCreate}
        onClose={() => setShowNew(false)}
      />

      <ConfirmDialog
        visible={alreadyExistsName.length > 0}
        title="Already Exists"
        message={`"${alreadyExistsName}" is already in your exercise list.`}
        onConfirm={() => setAlreadyExistsName('')}
      />

      <ConfirmDialog
        visible={pendingDelete !== null}
        title="Delete Exercise"
        message={`Remove "${pendingDelete?.name}" from your exercise list? Routines and plans that already use it are unaffected.`}
        confirmText="Delete"
        destructive
        onConfirm={confirmDeleteExercise}
        onCancel={() => setPendingDelete(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 10 },
  emptyState: {
    borderWidth: 1, padding: 40,
    alignItems: 'center', gap: 10,
    marginTop: 20,
  },
  emptyTitle: { fontSize: 28, marginTop: 8 },
  emptySubtext: { fontSize: 11, letterSpacing: 0.5, textAlign: 'center' },
  groupSection: {
    gap: 8,
    marginBottom: 4,
  },
  groupTitle: {
    fontSize: 18,
    letterSpacing: 1,
    marginTop: 4,
  },
  exerciseCard: {
    borderWidth: 1, padding: 14,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  exerciseName: {
    fontSize: 13, letterSpacing: 0.5, flex: 1,
  },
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
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalCard: {
    borderTopWidth: 1,
    padding: 20,
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 28,
  },
  exerciseInput: {
    borderWidth: 1,
    padding: 12,
    fontSize: 14,
    letterSpacing: 0.5,
  },
  sectionLabel: {
    fontSize: 10,
    letterSpacing: 1.5,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 11,
    letterSpacing: 0.5,
  },
  createBtn: {
    padding: 16,
    alignItems: 'center',
    marginTop: 4,
  },
  createBtnText: {
    fontSize: 22,
    letterSpacing: 2,
  },
});
