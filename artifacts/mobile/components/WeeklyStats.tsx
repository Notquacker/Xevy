import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useWorkout } from '@/context/WorkoutContext';
import { useColors } from '@/hooks/useColors';

function getWeekRange() {
  const now = new Date();
  const day = now.getDay();
  const mon = new Date(now);
  mon.setDate(now.getDate() - ((day + 6) % 7));
  mon.setHours(0, 0, 0, 0);
  const sun = new Date(mon);
  sun.setDate(mon.getDate() + 6);
  sun.setHours(23, 59, 59, 999);
  return { start: mon, end: sun };
}

export function WeeklyStats() {
  const colors = useColors();
  const { history } = useWorkout();

  const { sessions, volume } = useMemo(() => {
    const { start, end } = getWeekRange();
    const thisWeek = history.filter(s => {
      const d = new Date(s.date + 'T00:00:00');
      return d >= start && d <= end;
    });
    const vol = thisWeek.reduce((sum, s) => sum + s.totalVolume, 0);
    return { sessions: thisWeek.length, volume: vol };
  }, [history]);

  return (
    <View style={styles.row}>
      <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.statValue, { color: colors.primary, fontFamily: 'BebasNeue_400Regular' }]}>
          {sessions}
        </Text>
        <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
          SESSIONS
        </Text>
      </View>
      <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.statValue, { color: colors.primary, fontFamily: 'BebasNeue_400Regular' }]}>
          {volume > 0 ? `${(volume / 1000).toFixed(1)}T` : '—'}
        </Text>
        <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
          TOTAL VOL
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  statBox: {
    flex: 1,
    padding: 14,
    borderWidth: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 40,
    lineHeight: 44,
  },
  statLabel: {
    fontSize: 10,
    letterSpacing: 1.5,
    marginTop: 2,
  },
});
