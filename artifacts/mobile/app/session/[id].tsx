import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo } from 'react';
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useWorkout } from '@/context/WorkoutContext';
import { useColors } from '@/hooks/useColors';

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).toUpperCase();
}

function formatDuration(mins: number): string {
  if (mins < 60) return `${mins} MIN`;
  return `${Math.floor(mins / 60)}H ${mins % 60}MIN`;
}

export default function SessionDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { history } = useWorkout();

  const session = useMemo(() => history.find(s => s.id === id), [history, id]);

  if (!session) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.notFound, { color: colors.mutedForeground, fontFamily: 'BebasNeue_400Regular' }]}>
          SESSION NOT FOUND
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: Platform.OS === 'web' ? insets.top + 67 : insets.top + 16,
          paddingBottom: Platform.OS === 'web' ? insets.bottom + 34 : insets.bottom + 32,
        }
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Back button */}
      <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
        <Feather name="arrow-left" size={20} color={colors.foreground} />
        <Text style={[styles.backText, { color: colors.foreground, fontFamily: 'JetBrainsMono_400Regular' }]}>HISTORY</Text>
      </TouchableOpacity>

      {/* Session header */}
      <View style={styles.sessionHeader}>
        <Text style={[styles.sessionName, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular' }]}>
          {session.name.toUpperCase()}
        </Text>
        <Text style={[styles.sessionDate, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
          {formatDate(session.date)}
        </Text>
      </View>

      {/* Stats */}
      <View style={[styles.statsRow, { borderColor: colors.border }]}>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.primary, fontFamily: 'BebasNeue_400Regular' }]}>
            {formatDuration(session.durationMinutes)}
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>DURATION</Text>
        </View>
        <View style={[styles.vertDivider, { backgroundColor: colors.border }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.primary, fontFamily: 'BebasNeue_400Regular' }]}>
            {session.totalSets}
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>SETS</Text>
        </View>
        <View style={[styles.vertDivider, { backgroundColor: colors.border }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.primary, fontFamily: 'BebasNeue_400Regular' }]}>
            {session.totalVolume > 0 ? `${session.totalVolume}` : '—'}
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
            {session.totalVolume > 0 ? 'KG VOL' : 'VOLUME'}
          </Text>
        </View>
      </View>

      {/* Exercises */}
      <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
        EXERCISES
      </Text>

      {session.exercises.map(ex => {
        const completedSets = ex.sets.filter(s => s.completed);
        const exVolume = completedSets.reduce((sum, s) => sum + (s.weight ?? 0) * s.reps, 0);

        return (
          <View key={ex.id} style={[styles.exerciseBlock, { borderColor: colors.border }]}>
            <View style={styles.exHeader}>
              <Text style={[styles.exName, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular' }]}>
                {ex.name.toUpperCase()}
              </Text>
              {exVolume > 0 && (
                <Text style={[styles.exVolume, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
                  {Math.round(exVolume)}KG
                </Text>
              )}
            </View>

            <View style={[styles.setHeader, { borderBottomColor: colors.border }]}>
              <Text style={[styles.setHeaderText, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>SET</Text>
              <Text style={[styles.setHeaderText, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>WEIGHT</Text>
              <Text style={[styles.setHeaderText, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>REPS</Text>
              <Text style={[styles.setHeaderText, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>RPE</Text>
            </View>

            {ex.sets.filter(s => s.completed).map((set, i) => (
              <View key={set.id} style={[styles.setRow, { borderBottomColor: colors.border }]}>
                <Text style={[styles.setCell, { color: colors.mutedForeground, fontFamily: 'BebasNeue_400Regular' }]}>{i + 1}</Text>
                <Text style={[styles.setCell, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular' }]}>
                  {set.weight != null ? `${set.weight}KG` : 'BW'}
                </Text>
                <Text style={[styles.setCell, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular' }]}>{set.reps}</Text>
                <Text style={[styles.setCell, { color: colors.mutedForeground, fontFamily: 'BebasNeue_400Regular' }]}>
                  {set.rpe ?? '—'}
                </Text>
              </View>
            ))}

            {ex.notes ? (
              <Text style={[styles.exNotes, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
                {ex.notes}
              </Text>
            ) : null}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  content: {
    paddingHorizontal: 16,
    gap: 16,
  },
  notFound: {
    fontSize: 28,
    textAlign: 'center',
    marginTop: 80,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  backText: {
    fontSize: 12,
    letterSpacing: 1,
  },
  sessionHeader: {
    gap: 4,
  },
  sessionName: {
    fontSize: 36,
    lineHeight: 38,
  },
  sessionDate: {
    fontSize: 11,
    letterSpacing: 0.5,
  },
  statsRow: {
    flexDirection: 'row',
    borderWidth: 1,
    padding: 16,
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    lineHeight: 26,
  },
  statLabel: {
    fontSize: 9,
    letterSpacing: 1,
    marginTop: 2,
  },
  vertDivider: {
    width: 1,
    height: 32,
  },
  sectionLabel: {
    fontSize: 10,
    letterSpacing: 2,
  },
  exerciseBlock: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  exHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
  },
  exName: {
    fontSize: 20,
    lineHeight: 22,
  },
  exVolume: {
    fontSize: 12,
    letterSpacing: 0.5,
  },
  setHeader: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingBottom: 6,
    borderBottomWidth: 1,
    gap: 0,
  },
  setHeaderText: {
    flex: 1,
    fontSize: 9,
    letterSpacing: 0.8,
    textAlign: 'center',
  },
  setRow: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  setCell: {
    flex: 1,
    fontSize: 18,
    textAlign: 'center',
  },
  exNotes: {
    padding: 10,
    fontSize: 11,
    fontStyle: 'italic',
  },
});
