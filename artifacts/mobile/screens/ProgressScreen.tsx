import { Feather } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { Dimensions, Modal, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProgressChart } from '@/components/ProgressChart';
import { useWorkout } from '@/context/WorkoutContext';
import { useColors } from '@/hooks/useColors';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_WIDTH = SCREEN_WIDTH - 32;

export function ProgressScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { getAllExerciseNames, getExerciseChartData, getExerciseRecords, history } = useWorkout();
  const [selectedExercise, setSelectedExercise] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);

  const exerciseNames = getAllExerciseNames();

  const chartData = useMemo(() => {
    if (!selectedExercise) return [];
    return getExerciseChartData(selectedExercise);
  }, [selectedExercise, getExerciseChartData]);

  const latest = chartData.length > 0 ? chartData[chartData.length - 1] : null;
  const first = chartData.length > 0 ? chartData[0] : null;
  const delta = latest && first ? latest.value - first.value : null;

  const records = useMemo(() => {
    if (!selectedExercise) return null;
    return getExerciseRecords(selectedExercise);
  }, [selectedExercise, getExerciseRecords]);

  const latestSetInfo = useMemo(() => {
    if (!selectedExercise) return null;
    for (const session of history) {
      const ex = session.exercises.find(e => e.name.toLowerCase() === selectedExercise.toLowerCase());
      if (ex) {
        const completed = ex.sets.filter(s => s.completed && s.reps > 0);
        if (completed.length > 0) {
          const top = completed.reduce((b, s) => (s.weight ?? 0) > (b.weight ?? 0) ? s : b);
          return { weight: top.weight, reps: top.reps };
        }
      }
    }
    return null;
  }, [selectedExercise, history]);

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
      {/* Exercise picker */}
      <TouchableOpacity
        style={[styles.picker, { backgroundColor: colors.card, borderColor: selectedExercise ? colors.primary : colors.border }]}
        onPress={() => setShowPicker(true)}
        activeOpacity={0.8}
      >
        <Text style={[styles.pickerText, { color: selectedExercise ? colors.foreground : colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]} numberOfLines={1}>
          {selectedExercise?.toUpperCase() ?? 'SELECT EXERCISE'}
        </Text>
        <Feather name="chevron-down" size={16} color={colors.mutedForeground} />
      </TouchableOpacity>

      {selectedExercise ? (
        <>
          {/* Stats summary */}
          {latestSetInfo && (
            <View style={[styles.statRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: colors.primary, fontFamily: 'BebasNeue_400Regular' }]}>
                  {latestSetInfo.weight != null ? `${latestSetInfo.weight}KG` : 'BW'}
                </Text>
                <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>LATEST</Text>
              </View>
              <View style={[styles.vertDivider, { backgroundColor: colors.border }]} />
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: colors.primary, fontFamily: 'BebasNeue_400Regular' }]}>
                  {latestSetInfo.reps}
                </Text>
                <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>REPS</Text>
              </View>
              {delta !== null && (
                <>
                  <View style={[styles.vertDivider, { backgroundColor: colors.border }]} />
                  <View style={styles.statItem}>
                    <Text style={[styles.statValue, { color: delta >= 0 ? colors.primary : colors.destructive, fontFamily: 'BebasNeue_400Regular' }]}>
                      {delta >= 0 ? '+' : ''}{delta}KG
                    </Text>
                    <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>vs FIRST</Text>
                  </View>
                </>
              )}
            </View>
          )}

          {/* Chart */}
          <View style={[styles.chartContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.chartLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
              TOP SET WEIGHT (KG)
            </Text>
            <ProgressChart
              data={chartData}
              width={CHART_WIDTH - 32}
              height={180}
              accentColor={colors.primary}
              mutedColor={colors.mutedForeground}
            />
          </View>

          <Text style={[styles.sessionCount, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
            {chartData.length} SESSION{chartData.length !== 1 ? 'S' : ''} LOGGED
          </Text>

          {/* Personal Records */}
          {records && (records.heaviestWeight !== null) && (
            <>
              <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
                PERSONAL RECORDS
              </Text>
              <View style={[styles.recordsCard, { borderColor: colors.border, backgroundColor: colors.card }]}>
                <View style={styles.recordRow}>
                  <Text style={[styles.recordLabel, { color: colors.foreground, fontFamily: 'JetBrainsMono_400Regular' }]}>
                    HEAVIEST WEIGHT
                  </Text>
                  <Text style={[styles.recordValue, { color: colors.primary, fontFamily: 'BebasNeue_400Regular' }]}>
                    {records.heaviestWeight}KG
                  </Text>
                </View>
                <View style={[styles.recordDivider, { backgroundColor: colors.border }]} />
                <View style={styles.recordRow}>
                  <Text style={[styles.recordLabel, { color: colors.foreground, fontFamily: 'JetBrainsMono_400Regular' }]}>
                    BEST 1RM
                  </Text>
                  <Text style={[styles.recordValue, { color: colors.primary, fontFamily: 'BebasNeue_400Regular' }]}>
                    {records.bestOneRepMax?.toFixed(1)}KG
                  </Text>
                </View>
                <View style={[styles.recordDivider, { backgroundColor: colors.border }]} />
                <View style={styles.recordRow}>
                  <Text style={[styles.recordLabel, { color: colors.foreground, fontFamily: 'JetBrainsMono_400Regular' }]}>
                    BEST SET VOLUME
                  </Text>
                  <Text style={[styles.recordValue, { color: colors.primary, fontFamily: 'BebasNeue_400Regular' }]}>
                    {records.bestSetVolume?.weight}KG × {records.bestSetVolume?.reps}
                  </Text>
                </View>
                <View style={[styles.recordDivider, { backgroundColor: colors.border }]} />
                <View style={styles.recordRow}>
                  <Text style={[styles.recordLabel, { color: colors.foreground, fontFamily: 'JetBrainsMono_400Regular' }]}>
                    BEST SESSION VOLUME
                  </Text>
                  <Text style={[styles.recordValue, { color: colors.primary, fontFamily: 'BebasNeue_400Regular' }]}>
                    {records.bestSessionVolume}KG
                  </Text>
                </View>
              </View>

              {records.setRecords.length > 0 && (
                <>
                  <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
                    SET RECORDS
                  </Text>
                  <View style={[styles.setRecordsCard, { borderColor: colors.border, backgroundColor: colors.card }]}>
                    <View style={[styles.setRecordHeaderRow, { borderBottomColor: colors.border }]}>
                      <Text style={[styles.setRecordHeaderText, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
                        REPS
                      </Text>
                      <Text style={[styles.setRecordHeaderText, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
                        PERSONAL BEST
                      </Text>
                    </View>
                    {records.setRecords.map(({ reps, weight }, i) => (
                      <View
                        key={reps}
                        style={[
                          styles.setRecordRow,
                          i < records.setRecords.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
                        ]}
                      >
                        <Text style={[styles.setRecordReps, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular' }]}>
                          {reps}
                        </Text>
                        <Text style={[styles.setRecordWeight, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular' }]}>
                          {weight}KG
                        </Text>
                      </View>
                    ))}
                  </View>
                </>
              )}
            </>
          )}
        </>
      ) : (
        exerciseNames.length === 0 ? (
          <View style={styles.empty}>
            <Feather name="trending-up" size={36} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular' }]}>
              NO DATA YET
            </Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
              Complete workouts to track progress
            </Text>
          </View>
        ) : (
          <View style={styles.hint}>
            <Feather name="trending-up" size={24} color={colors.mutedForeground} />
            <Text style={[styles.hintText, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
              SELECT AN EXERCISE ABOVE TO SEE YOUR PROGRESS CHART
            </Text>
          </View>
        )
      )}

      {/* Exercise picker modal */}
      <Modal visible={showPicker} transparent animationType="slide" onRequestClose={() => setShowPicker(false)}>
        <View style={[styles.modalOverlay, { backgroundColor: 'rgba(10,10,10,0.95)' }]}>
          <View style={[styles.modalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular' }]}>
                SELECT EXERCISE
              </Text>
              <TouchableOpacity onPress={() => setShowPicker(false)}>
                <Feather name="x" size={20} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalList} showsVerticalScrollIndicator={false}>
              {exerciseNames.map(name => (
                <TouchableOpacity
                  key={name}
                  style={[styles.modalItem, { borderBottomColor: colors.border, backgroundColor: selectedExercise === name ? `${colors.primary}15` : 'transparent' }]}
                  onPress={() => { setSelectedExercise(name); setShowPicker(false); }}
                >
                  <Text style={[styles.modalItemText, { color: selectedExercise === name ? colors.primary : colors.foreground, fontFamily: 'JetBrainsMono_400Regular' }]}>
                    {name.toUpperCase()}
                  </Text>
                  {selectedExercise === name && <Feather name="check" size={14} color={colors.primary} />}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    gap: 16,
  },
  sectionLabel: {
    fontSize: 10,
    letterSpacing: 2,
    marginTop: -4,
  },
  recordsCard: {
    borderWidth: 1,
  },
  recordRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  recordDivider: {
    height: 1,
  },
  recordLabel: {
    fontSize: 12,
    letterSpacing: 0.5,
  },
  recordValue: {
    fontSize: 22,
    lineHeight: 24,
  },
  setRecordsCard: {
    borderWidth: 1,
  },
  setRecordHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  setRecordHeaderText: {
    fontSize: 10,
    letterSpacing: 1,
  },
  setRecordRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  setRecordReps: {
    fontSize: 20,
    lineHeight: 22,
  },
  setRecordWeight: {
    fontSize: 20,
    lineHeight: 22,
  },
  picker: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderWidth: 1,
  },
  pickerText: {
    fontSize: 13,
    letterSpacing: 0.5,
    flex: 1,
  },
  statRow: {
    flexDirection: 'row',
    borderWidth: 1,
    padding: 16,
    alignItems: 'center',
    gap: 0,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    lineHeight: 30,
  },
  statLabel: {
    fontSize: 9,
    letterSpacing: 1,
    marginTop: 2,
  },
  vertDivider: {
    width: 1,
    height: 36,
  },
  chartContainer: {
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  chartLabel: {
    fontSize: 10,
    letterSpacing: 1.5,
  },
  sessionCount: {
    fontSize: 10,
    letterSpacing: 1,
    textAlign: 'center',
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 28,
  },
  emptyText: {
    fontSize: 12,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  hint: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 12,
    paddingHorizontal: 32,
  },
  hintText: {
    fontSize: 11,
    letterSpacing: 1,
    textAlign: 'center',
    lineHeight: 18,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalCard: {
    borderWidth: 1,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 24,
  },
  modalList: {
    maxHeight: 400,
  },
  modalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
  },
  modalItemText: {
    fontSize: 12,
    letterSpacing: 0.5,
    flex: 1,
  },
});
