import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useWorkout } from '@/context/WorkoutContext';
import { useColors } from '@/hooks/useColors';
import { DAYS_OF_WEEK, DayOfWeek } from '@/lib/types';

function getTodayKey(): DayOfWeek {
  return DAYS_OF_WEEK[(new Date().getDay() + 6) % 7];
}

export function WorkoutCard() {
  const colors = useColors();
  const { weekPlan, activeWorkout, startWorkout } = useWorkout();
  const todayKey = getTodayKey();
  const todayPlan = weekPlan[todayKey];

  const handleStart = () => {
    if (activeWorkout) {
      router.push('/workout');
      return;
    }
    if (!todayPlan.isRest && todayPlan.exercises.length > 0) {
      startWorkout(todayPlan.name, todayPlan.exercises);
      router.push('/workout');
    }
  };

  if (todayPlan.isRest) {
    return (
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.restLabel, { color: colors.mutedForeground, fontFamily: 'BebasNeue_400Regular' }]}>
          {todayPlan.name.toUpperCase()}
        </Text>
        <Text style={[styles.restSub, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
          RECOVERY DAY. REST HARD.
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular' }]}>
            {todayPlan.name.toUpperCase()}
          </Text>
          <Text style={[styles.count, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
            {todayPlan.exercises.length} EXERCISES
          </Text>
        </View>
        {activeWorkout ? (
          <View style={[styles.activeBadge, { backgroundColor: colors.primary }]}>
            <Text style={[styles.activeBadgeText, { color: colors.primaryForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
              IN PROGRESS
            </Text>
          </View>
        ) : null}
      </View>

      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      <View style={styles.exerciseList}>
        {todayPlan.exercises.slice(0, 5).map((ex, i) => (
          <View key={ex.id} style={styles.exerciseRow}>
            <Text style={[styles.exerciseName, { color: colors.foreground, fontFamily: 'JetBrainsMono_400Regular' }]} numberOfLines={1}>
              {ex.name.toUpperCase()}
            </Text>
            <Text style={[styles.exerciseMeta, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
              {ex.targetSets}×{ex.targetReps}{ex.targetWeight ? ` @${ex.targetWeight}KG` : ''}
            </Text>
          </View>
        ))}
        {todayPlan.exercises.length > 5 && (
          <Text style={[styles.more, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
            +{todayPlan.exercises.length - 5} MORE
          </Text>
        )}
      </View>

      <TouchableOpacity
        style={[styles.startBtn, { backgroundColor: colors.primary }]}
        onPress={handleStart}
        activeOpacity={0.8}
      >
        <Feather name={activeWorkout ? 'play' : 'zap'} size={16} color={colors.primaryForeground} />
        <Text style={[styles.startBtnText, { color: colors.primaryForeground, fontFamily: 'BebasNeue_400Regular' }]}>
          {activeWorkout ? 'RESUME WORKOUT' : 'START WORKOUT'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: {
    fontSize: 28,
    lineHeight: 30,
  },
  count: {
    fontSize: 11,
    letterSpacing: 1,
    marginTop: 2,
  },
  activeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  activeBadgeText: {
    fontSize: 9,
    letterSpacing: 1,
  },
  divider: {
    height: 1,
  },
  exerciseList: {
    gap: 6,
  },
  exerciseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  exerciseName: {
    fontSize: 11,
    letterSpacing: 0.5,
    flex: 1,
  },
  exerciseMeta: {
    fontSize: 11,
    letterSpacing: 0.5,
  },
  more: {
    fontSize: 10,
    letterSpacing: 1,
    marginTop: 2,
  },
  restLabel: {
    fontSize: 32,
  },
  restSub: {
    fontSize: 11,
    letterSpacing: 1,
  },
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    gap: 8,
    marginTop: 4,
  },
  startBtnText: {
    fontSize: 20,
    letterSpacing: 2,
  },
});
