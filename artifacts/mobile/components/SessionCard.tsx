import { Feather } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { WorkoutSession } from '@/lib/types';

interface SessionCardProps {
  session: WorkoutSession;
  onPress: () => void;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
}

function formatDuration(mins: number): string {
  if (mins < 60) return `${mins}MIN`;
  return `${Math.floor(mins / 60)}H ${mins % 60}MIN`;
}

export function SessionCard({ session, onPress }: SessionCardProps) {
  const colors = useColors();

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={styles.titleBlock}>
          <Text style={[styles.name, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular' }]} numberOfLines={1}>
            {session.name.toUpperCase()}
          </Text>
          <Text style={[styles.date, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
            {formatDate(session.date)}
          </Text>
        </View>
        <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
      </View>

      <View style={styles.stats}>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.primary, fontFamily: 'BebasNeue_400Regular' }]}>
            {formatDuration(session.durationMinutes)}
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>DURATION</Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.primary, fontFamily: 'BebasNeue_400Regular' }]}>
            {session.totalSets}
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>SETS</Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.primary, fontFamily: 'BebasNeue_400Regular' }]}>
            {session.totalVolume > 0 ? `${session.totalVolume}KG` : '—'}
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>VOLUME</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 22,
    lineHeight: 24,
  },
  date: {
    fontSize: 11,
    letterSpacing: 0.5,
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 18,
    lineHeight: 20,
  },
  statLabel: {
    fontSize: 9,
    letterSpacing: 1,
    marginTop: 2,
  },
  divider: {
    width: 1,
    height: 28,
  },
});
