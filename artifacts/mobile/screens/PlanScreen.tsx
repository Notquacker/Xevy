import { Feather } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Platform, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useWorkout } from '@/context/WorkoutContext';
import { useColors } from '@/hooks/useColors';
import { DAY_FULL, DAYS_OF_WEEK, DayOfWeek, DayPlan, Routine } from '@/lib/types';

function uid() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

function DayEditor({ dayKey, plan, onUpdate }: { dayKey: DayOfWeek; plan: DayPlan; onUpdate: (p: DayPlan) => void }) {
  const colors = useColors();
  const { routines } = useWorkout();
  const [expanded, setExpanded] = useState(false);
  const [showRoutinePicker, setShowRoutinePicker] = useState(false);

  const applyRoutine = (routine: Routine) => {
    onUpdate({
      ...plan,
      isRest: false,
      name: routine.name,
      exercises: routine.exercises.map(ex => ({ ...ex, id: uid() })),
    });
    setShowRoutinePicker(false);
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
          <TouchableOpacity
            style={[styles.useRoutineBtn, { borderColor: colors.border }]}
            onPress={() => setShowRoutinePicker(v => !v)}
          >
            <Feather name="layers" size={14} color={colors.primary} />
            <Text style={[styles.useRoutineBtnText, { color: colors.primary, fontFamily: 'JetBrainsMono_400Regular' }]}>
              {plan.exercises.length > 0 ? 'CHANGE ROUTINE' : 'SELECT ROUTINE'}
            </Text>
            <Feather name={showRoutinePicker ? 'chevron-up' : 'chevron-down'} size={14} color={colors.mutedForeground} style={{ marginLeft: 'auto' }} />
          </TouchableOpacity>

          {showRoutinePicker && (
            routines.length > 0 ? (
              routines.map(routine => (
                <TouchableOpacity
                  key={routine.id}
                  style={[styles.routineOption, { borderColor: colors.border, backgroundColor: colors.card }]}
                  onPress={() => applyRoutine(routine)}
                >
                  <Text style={[styles.routineOptionName, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular' }]}>
                    {routine.name}
                  </Text>
                  <Text style={[styles.routineOptionMeta, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
                    {routine.exercises.length} EXERCISES
                  </Text>
                </TouchableOpacity>
              ))
            ) : (
              <View style={[styles.noRoutines, { borderColor: colors.border }]}>
                <Text style={[styles.noRoutinesText, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
                  No routines yet. Create one in the Routines tab first.
                </Text>
              </View>
            )
          )}

          {plan.exercises.length > 0 ? (
            <View style={[styles.summaryCard, { borderColor: colors.border, backgroundColor: colors.card }]}>
              <Text style={[styles.summaryName, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular' }]}>
                {plan.name.toUpperCase()}
              </Text>
              {plan.exercises.map(ex => (
                <View key={ex.id} style={styles.summaryRow}>
                  <Text style={[styles.summaryExName, { color: colors.foreground, fontFamily: 'JetBrainsMono_400Regular' }]} numberOfLines={1}>
                    {ex.name.toUpperCase()}
                  </Text>
                  <Text style={[styles.summaryExMeta, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
                    {ex.targetSets}×{ex.targetReps}{ex.targetWeight ? ` @${ex.targetWeight}KG` : ''}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={[styles.emptyHint, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
              NO ROUTINE SELECTED FOR THIS DAY
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

export function PlanScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { weekPlan, updateDayPlan } = useWorkout();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: Platform.OS === 'web' ? 16 : 8,
          paddingBottom: Platform.OS === 'web' ? insets.bottom + 34 : insets.bottom + 100,
        }
      ]}
      showsVerticalScrollIndicator={false}
    >
      {DAYS_OF_WEEK.map(day => (
        <DayEditor
          key={day}
          dayKey={day}
          plan={weekPlan[day]}
          onUpdate={plan => updateDayPlan(day, plan)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    gap: 10,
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
  useRoutineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderWidth: 1,
  },
  useRoutineBtnText: {
    fontSize: 12,
    letterSpacing: 1,
  },
  routineOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderWidth: 1,
    borderTopWidth: 0,
  },
  routineOptionName: {
    fontSize: 18,
    lineHeight: 20,
  },
  routineOptionMeta: {
    fontSize: 9,
    letterSpacing: 0.5,
  },
  noRoutines: {
    padding: 14,
    borderWidth: 1,
    borderTopWidth: 0,
  },
  noRoutinesText: {
    fontSize: 11,
    letterSpacing: 0.3,
    lineHeight: 16,
  },
  summaryCard: {
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  summaryName: {
    fontSize: 18,
    lineHeight: 20,
    marginBottom: 2,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryExName: {
    fontSize: 11,
    letterSpacing: 0.5,
    flex: 1,
  },
  summaryExMeta: {
    fontSize: 11,
    letterSpacing: 0.5,
  },
  emptyHint: {
    fontSize: 10,
    letterSpacing: 0.8,
    textAlign: 'center',
    paddingVertical: 12,
  },
});
