import { Feather } from '@expo/vector-icons';
import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { CompletedSet, LastSetInfo, WorkoutExercise } from '@/lib/types';
import { SetRow } from './SetRow';

interface ExerciseRowProps {
  exercise: WorkoutExercise;
  lastInfo: LastSetInfo | null;
  editMode: boolean;
  isFirst: boolean;
  isLast: boolean;
  onUpdateSet: (setId: string, updates: Partial<CompletedSet>) => void;
  onSetCompleted: (setId: string) => void;
  onAddSet: () => void;
  onRemoveLastSet: () => void;
  onUpdateNotes: (notes: string) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDelete: () => void;
  onReplace: () => void;
}

function formatLastInfo(info: LastSetInfo): string {
  const wt = info.weight != null ? `${info.weight}KG` : 'BW';
  const date = new Date(info.date + 'T00:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }).toUpperCase();
  return `LAST: ${wt} × ${info.reps} — ${date}`;
}

export function ExerciseRow({
  exercise, lastInfo, editMode, isFirst, isLast,
  onUpdateSet, onSetCompleted, onAddSet, onRemoveLastSet, onUpdateNotes,
  onMoveUp, onMoveDown, onDelete, onReplace,
}: ExerciseRowProps) {
  const colors = useColors();
  const [showNotes, setShowNotes] = useState(!!exercise.notes);
  const [showRpe, setShowRpe] = useState(false);

  const completedCount = exercise.sets.filter(s => s.completed).length;

  return (
    <View style={[styles.container, { borderColor: colors.border }]}>
      <View style={styles.header}>
        <View style={styles.titleBlock}>
          <Text style={[styles.exerciseName, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular' }]}>
            {exercise.name.toUpperCase()}
          </Text>
          <Text style={[styles.target, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
            {exercise.targetSets}×{exercise.targetReps} — {completedCount}/{exercise.sets.length} DONE
          </Text>
          {lastInfo && (
            <Text style={[styles.lastInfo, { color: colors.primary, fontFamily: 'JetBrainsMono_400Regular' }]}>
              {formatLastInfo(lastInfo)}
            </Text>
          )}
        </View>

        {editMode ? (
          <View style={styles.editActions}>
            <TouchableOpacity onPress={onMoveUp} disabled={isFirst} style={[styles.editBtn, { opacity: isFirst ? 0.3 : 1 }]}>
              <Feather name="arrow-up" size={16} color={colors.foreground} />
            </TouchableOpacity>
            <TouchableOpacity onPress={onMoveDown} disabled={isLast} style={[styles.editBtn, { opacity: isLast ? 0.3 : 1 }]}>
              <Feather name="arrow-down" size={16} color={colors.foreground} />
            </TouchableOpacity>
            <TouchableOpacity onPress={onReplace} style={styles.editBtn}>
              <Feather name="repeat" size={16} color={colors.foreground} />
            </TouchableOpacity>
            <TouchableOpacity onPress={onDelete} style={[styles.editBtn, { backgroundColor: `${colors.destructive}20` }]}>
              <Feather name="trash-2" size={16} color={colors.destructive} />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity onPress={() => setShowRpe(v => !v)} style={styles.rpeToggle}>
            <Text style={[styles.rpeToggleText, { color: showRpe ? colors.primary : colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
              RPE
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      <View style={styles.setList}>
        {exercise.sets.map((set, i) => (
          <SetRow
            key={set.id}
            set={set}
            setNumber={i + 1}
            showRpe={showRpe}
            onUpdate={updates => onUpdateSet(set.id, updates)}
            onComplete={() => onSetCompleted(set.id)}
          />
        ))}
      </View>

      <View style={styles.footer}>
        <TouchableOpacity style={[styles.footerBtn, { borderColor: colors.border }]} onPress={onAddSet}>
          <Feather name="plus" size={12} color={colors.mutedForeground} />
          <Text style={[styles.footerBtnText, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>ADD SET</Text>
        </TouchableOpacity>

        {exercise.sets.length > 1 && (
          <TouchableOpacity style={[styles.footerBtn, { borderColor: colors.border }]} onPress={onRemoveLastSet}>
            <Feather name="minus" size={12} color={colors.mutedForeground} />
            <Text style={[styles.footerBtnText, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>REMOVE SET</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={[styles.footerBtn, { borderColor: colors.border }]} onPress={() => setShowNotes(v => !v)}>
          <Feather name="edit-3" size={12} color={showNotes ? colors.primary : colors.mutedForeground} />
          <Text style={[styles.footerBtnText, { color: showNotes ? colors.primary : colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>NOTES</Text>
        </TouchableOpacity>
      </View>

      {showNotes && (
        <TextInput
          style={[styles.notesInput, { backgroundColor: colors.input, color: colors.foreground, borderColor: colors.border, fontFamily: 'JetBrainsMono_400Regular' }]}
          value={exercise.notes}
          onChangeText={onUpdateNotes}
          placeholder="Notes for this exercise..."
          placeholderTextColor={colors.mutedForeground}
          multiline
          numberOfLines={2}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    padding: 12,
    gap: 10,
    marginBottom: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  exerciseName: {
    fontSize: 22,
    lineHeight: 24,
  },
  target: {
    fontSize: 10,
    letterSpacing: 0.8,
  },
  lastInfo: {
    fontSize: 10,
    letterSpacing: 0.5,
    marginTop: 2,
  },
  editActions: {
    flexDirection: 'row',
    gap: 4,
  },
  editBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rpeToggle: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginTop: 2,
  },
  rpeToggleText: {
    fontSize: 10,
    letterSpacing: 1,
  },
  divider: {
    height: 1,
  },
  setList: {
    gap: 2,
  },
  footer: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  footerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
  },
  footerBtnText: {
    fontSize: 10,
    letterSpacing: 0.8,
  },
  notesInput: {
    padding: 10,
    borderWidth: 1,
    fontSize: 12,
    textAlignVertical: 'top',
    minHeight: 60,
  },
});
