import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useWorkout } from '@/context/WorkoutContext';
import { useColors } from '@/hooks/useColors';
import { DAYS_OF_WEEK, DAY_LABELS, DayOfWeek } from '@/lib/types';

function getTodayKey(): DayOfWeek {
  const idx = (new Date().getDay() + 6) % 7;
  return DAYS_OF_WEEK[idx];
}

function isCompletedToday(history: ReturnType<typeof useWorkout>['history'], date: string): boolean {
  return history.some(s => s.date === date);
}

function getDateForDay(dayIndex: number): string {
  const today = new Date();
  const todayIdx = (today.getDay() + 6) % 7;
  const diff = dayIndex - todayIdx;
  const d = new Date(today);
  d.setDate(today.getDate() + diff);
  return d.toISOString().split('T')[0];
}

export function WeekOverview() {
  const colors = useColors();
  const { weekPlan, history } = useWorkout();
  const todayKey = getTodayKey();

  const days = useMemo(() => {
    return DAYS_OF_WEEK.map((key, idx) => {
      const plan = weekPlan[key];
      const date = getDateForDay(idx);
      const isToday = key === todayKey;
      const isCompleted = isCompletedToday(history, date);
      return { key, label: DAY_LABELS[key], plan, isToday, isCompleted, date };
    });
  }, [weekPlan, history, todayKey]);

  return (
    <View style={styles.container}>
      {days.map(({ key, label, plan, isToday, isCompleted }) => (
        <View key={key} style={[styles.dayCol, isToday && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}>
          <Text style={[
            styles.dayLabel,
            { color: isToday ? colors.primary : colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }
          ]}>
            {label}
          </Text>
          <View style={[
            styles.dot,
            {
              backgroundColor: isCompleted
                ? colors.primary
                : plan.isRest
                  ? 'transparent'
                  : colors.border,
              borderColor: isCompleted ? colors.primary : plan.isRest ? colors.border : colors.mutedForeground,
              borderWidth: plan.isRest ? 1 : 0,
            }
          ]} />
          {plan.isRest ? (
            <Text style={[styles.dayName, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular', opacity: 0.5 }]}>
              REST
            </Text>
          ) : (
            <Text style={[styles.dayName, { color: isToday ? colors.foreground : colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]} numberOfLines={2}>
              {plan.name.split('(')[0].trim().toUpperCase()}
            </Text>
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayCol: {
    flex: 1,
    alignItems: 'center',
    paddingBottom: 8,
    paddingTop: 4,
    gap: 4,
  },
  dayLabel: {
    fontSize: 9,
    letterSpacing: 0.5,
  },
  dot: {
    width: 8,
    height: 8,
  },
  dayName: {
    fontSize: 8,
    textAlign: 'center',
    letterSpacing: 0.3,
  },
});
