import { Feather } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, Modal, Platform, ScrollView, Share, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useWorkout } from '@/context/WorkoutContext';
import { useColors } from '@/hooks/useColors';
import { DAY_FULL, DAYS_OF_WEEK, DayOfWeek, DayPlan, PlannedExercise } from '@/lib/types';
import { exportAllData, parseImportData } from '@/lib/storage';

function uid() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

function ExerciseEditor({ exercise, onUpdate, onDelete, onMoveUp, onMoveDown, isFirst, isLast }: {
  exercise: PlannedExercise;
  onUpdate: (ex: PlannedExercise) => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  isFirst: boolean;
  isLast: boolean;
}) {
  const colors = useColors();
  return (
    <View style={[styles.exerciseEditor, { borderColor: colors.border, backgroundColor: colors.card }]}>
      <TextInput
        style={[styles.exNameInput, { color: colors.foreground, fontFamily: 'JetBrainsMono_400Regular', borderBottomColor: colors.border }]}
        value={exercise.name}
        onChangeText={text => onUpdate({ ...exercise, name: text })}
        placeholder="EXERCISE NAME"
        placeholderTextColor={colors.mutedForeground}
      />
      <View style={styles.exMetaRow}>
        <View style={styles.exMetaGroup}>
          <Text style={[styles.exMetaLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>SETS</Text>
          <TextInput
            style={[styles.exMetaInput, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular', borderColor: colors.border, backgroundColor: colors.input }]}
            value={String(exercise.targetSets)}
            onChangeText={text => { const n = parseInt(text, 10); if (!isNaN(n) && n > 0) onUpdate({ ...exercise, targetSets: n }); }}
            keyboardType="number-pad"
          />
        </View>
        <View style={styles.exMetaGroup}>
          <Text style={[styles.exMetaLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>REPS</Text>
          <TextInput
            style={[styles.exMetaInput, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular', borderColor: colors.border, backgroundColor: colors.input }]}
            value={exercise.targetReps}
            onChangeText={text => onUpdate({ ...exercise, targetReps: text })}
            placeholder="8-10"
            placeholderTextColor={colors.mutedForeground}
          />
        </View>
        <View style={styles.exMetaGroup}>
          <Text style={[styles.exMetaLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>KG</Text>
          <TextInput
            style={[styles.exMetaInput, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular', borderColor: colors.border, backgroundColor: colors.input }]}
            value={exercise.targetWeight != null ? String(exercise.targetWeight) : ''}
            onChangeText={text => { const n = parseFloat(text); onUpdate({ ...exercise, targetWeight: isNaN(n) ? undefined : n }); }}
            keyboardType="decimal-pad"
            placeholder="—"
            placeholderTextColor={colors.mutedForeground}
          />
        </View>
        <View style={styles.exActions}>
          <TouchableOpacity onPress={onMoveUp} disabled={isFirst} style={{ opacity: isFirst ? 0.3 : 1 }}>
            <Feather name="arrow-up" size={14} color={colors.mutedForeground} />
          </TouchableOpacity>
          <TouchableOpacity onPress={onMoveDown} disabled={isLast} style={{ opacity: isLast ? 0.3 : 1 }}>
            <Feather name="arrow-down" size={14} color={colors.mutedForeground} />
          </TouchableOpacity>
          <TouchableOpacity onPress={onDelete}>
            <Feather name="trash-2" size={14} color={colors.destructive} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

function DayEditor({ dayKey, plan, onUpdate }: { dayKey: DayOfWeek; plan: DayPlan; onUpdate: (p: DayPlan) => void }) {
  const colors = useColors();
  const [expanded, setExpanded] = useState(false);

  const updateExercise = (idx: number, ex: PlannedExercise) => {
    const exercises = [...plan.exercises];
    exercises[idx] = ex;
    onUpdate({ ...plan, exercises });
  };

  const deleteExercise = (idx: number) => {
    const exercises = plan.exercises.filter((_, i) => i !== idx);
    onUpdate({ ...plan, exercises });
  };

  const moveExercise = (idx: number, dir: 'up' | 'down') => {
    const exercises = [...plan.exercises];
    const target = dir === 'up' ? idx - 1 : idx + 1;
    [exercises[idx], exercises[target]] = [exercises[target], exercises[idx]];
    onUpdate({ ...plan, exercises });
  };

  const addExercise = () => {
    const ex: PlannedExercise = { id: uid(), name: '', targetSets: 3, targetReps: '8-10' };
    onUpdate({ ...plan, exercises: [...plan.exercises, ex] });
  };

  return (
    <View style={[styles.dayBlock, { borderColor: colors.border }]}>
      <TouchableOpacity style={styles.dayHeader} onPress={() => setExpanded(v => !v)} activeOpacity={0.7}>
        <View>
          <Text style={[styles.dayName, { color: colors.primary, fontFamily: 'BebasNeue_400Regular' }]}>
            {DAY_FULL[dayKey]}
          </Text>
          <Text style={[styles.daySubtitle, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
            {plan.isRest ? 'REST DAY' : `${plan.exercises.length} EXERCISES`}
          </Text>
        </View>
        <View style={styles.dayHeaderRight}>
          <View style={styles.switchRow}>
            <Text style={[styles.switchLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>REST</Text>
            <Switch
              value={plan.isRest}
              onValueChange={v => onUpdate({ ...plan, isRest: v })}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.background}
            />
          </View>
          <Feather name={expanded ? 'chevron-up' : 'chevron-down'} size={16} color={colors.mutedForeground} />
        </View>
      </TouchableOpacity>

      {expanded && !plan.isRest && (
        <View style={styles.dayContent}>
          <TextInput
            style={[styles.workoutNameInput, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular', borderColor: colors.border, backgroundColor: colors.input }]}
            value={plan.name}
            onChangeText={text => onUpdate({ ...plan, name: text })}
            placeholder="WORKOUT NAME"
            placeholderTextColor={colors.mutedForeground}
          />
          {plan.exercises.map((ex, i) => (
            <ExerciseEditor
              key={ex.id}
              exercise={ex}
              onUpdate={updated => updateExercise(i, updated)}
              onDelete={() => deleteExercise(i)}
              onMoveUp={() => moveExercise(i, 'up')}
              onMoveDown={() => moveExercise(i, 'down')}
              isFirst={i === 0}
              isLast={i === plan.exercises.length - 1}
            />
          ))}
          <TouchableOpacity style={[styles.addExBtn, { borderColor: colors.primary }]} onPress={addExercise}>
            <Feather name="plus" size={14} color={colors.primary} />
            <Text style={[styles.addExBtnText, { color: colors.primary, fontFamily: 'JetBrainsMono_400Regular' }]}>
              ADD EXERCISE
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

export default function PlanScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { weekPlan, updateDayPlan, history, replaceHistory, replaceWeekPlan } = useWorkout();
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState('');

  const handleExport = async () => {
    try {
      const json = await exportAllData(weekPlan, history);
      await Share.share({ message: json, title: 'IRON/LOG Export' });
    } catch {}
  };

  const handleImport = () => {
    const data = parseImportData(importText);
    if (!data) {
      Alert.alert('Invalid Data', 'Could not parse the JSON. Make sure it was exported from IRON/LOG.');
      return;
    }
    Alert.alert('Import Data', 'This will replace all your current data. Continue?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Import',
        style: 'destructive',
        onPress: () => {
          replaceWeekPlan(data.weekPlan);
          replaceHistory(data.history);
          setShowImport(false);
          setImportText('');
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: Platform.OS === 'web' ? insets.top + 67 : 16,
          paddingBottom: Platform.OS === 'web' ? insets.bottom + 34 : insets.bottom + 100,
        }
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular' }]}>
        WEEKLY PLAN
      </Text>

      {DAYS_OF_WEEK.map(day => (
        <DayEditor
          key={day}
          dayKey={day}
          plan={weekPlan[day]}
          onUpdate={plan => updateDayPlan(day, plan)}
        />
      ))}

      {/* Export / Import */}
      <View style={[styles.dataSection, { borderColor: colors.border }]}>
        <Text style={[styles.dataSectionTitle, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
          DATA
        </Text>
        <TouchableOpacity style={[styles.dataBtn, { borderColor: colors.border }]} onPress={handleExport}>
          <Feather name="upload" size={14} color={colors.foreground} />
          <Text style={[styles.dataBtnText, { color: colors.foreground, fontFamily: 'JetBrainsMono_400Regular' }]}>EXPORT TO JSON</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.dataBtn, { borderColor: colors.border }]} onPress={() => setShowImport(true)}>
          <Feather name="download" size={14} color={colors.foreground} />
          <Text style={[styles.dataBtnText, { color: colors.foreground, fontFamily: 'JetBrainsMono_400Regular' }]}>IMPORT FROM JSON</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={showImport} transparent animationType="slide" onRequestClose={() => setShowImport(false)}>
        <View style={[styles.modalOverlay, { backgroundColor: 'rgba(10,10,10,0.95)' }]}>
          <View style={[styles.modalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular' }]}>IMPORT JSON</Text>
              <TouchableOpacity onPress={() => setShowImport(false)}>
                <Feather name="x" size={20} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>
            <TextInput
              style={[styles.importInput, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border, fontFamily: 'JetBrainsMono_400Regular' }]}
              value={importText}
              onChangeText={setImportText}
              placeholder="Paste your IRON/LOG JSON here..."
              placeholderTextColor={colors.mutedForeground}
              multiline
              numberOfLines={10}
              textAlignVertical="top"
            />
            <TouchableOpacity
              style={[styles.importBtn, { backgroundColor: colors.primary, opacity: importText.length > 0 ? 1 : 0.4 }]}
              onPress={handleImport}
              disabled={importText.length === 0}
            >
              <Text style={[styles.importBtnText, { color: colors.primaryForeground, fontFamily: 'BebasNeue_400Regular' }]}>IMPORT</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    gap: 10,
  },
  title: {
    fontSize: 40,
    lineHeight: 44,
    marginBottom: 4,
  },
  dayBlock: {
    borderWidth: 1,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
  },
  dayName: {
    fontSize: 24,
    lineHeight: 26,
  },
  daySubtitle: {
    fontSize: 10,
    letterSpacing: 0.8,
    marginTop: 2,
  },
  dayHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  switchLabel: {
    fontSize: 10,
    letterSpacing: 0.5,
  },
  dayContent: {
    padding: 12,
    paddingTop: 0,
    gap: 8,
  },
  workoutNameInput: {
    fontSize: 20,
    padding: 10,
    borderWidth: 1,
    letterSpacing: 1,
  },
  exerciseEditor: {
    borderWidth: 1,
    padding: 10,
    gap: 8,
  },
  exNameInput: {
    fontSize: 13,
    letterSpacing: 0.5,
    paddingBottom: 6,
    borderBottomWidth: 1,
  },
  exMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  exMetaGroup: {
    alignItems: 'center',
    gap: 2,
  },
  exMetaLabel: {
    fontSize: 8,
    letterSpacing: 0.5,
  },
  exMetaInput: {
    width: 48,
    height: 32,
    textAlign: 'center',
    fontSize: 20,
    borderWidth: 1,
  },
  exActions: {
    flexDirection: 'row',
    gap: 10,
    marginLeft: 'auto',
    alignItems: 'center',
  },
  addExBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 12,
    borderWidth: 1,
  },
  addExBtnText: {
    fontSize: 12,
    letterSpacing: 1,
  },
  dataSection: {
    borderWidth: 1,
    padding: 14,
    gap: 10,
    marginTop: 8,
  },
  dataSectionTitle: {
    fontSize: 10,
    letterSpacing: 2,
    marginBottom: 4,
  },
  dataBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderWidth: 1,
  },
  dataBtnText: {
    fontSize: 12,
    letterSpacing: 0.8,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalCard: {
    borderTopWidth: 1,
    padding: 20,
    gap: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 28,
  },
  importInput: {
    borderWidth: 1,
    padding: 12,
    fontSize: 11,
    minHeight: 160,
  },
  importBtn: {
    padding: 16,
    alignItems: 'center',
  },
  importBtnText: {
    fontSize: 22,
    letterSpacing: 2,
  },
});
