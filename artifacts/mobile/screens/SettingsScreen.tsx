import { Feather } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import React, { useState } from 'react';
import { Modal, Platform, ScrollView, Share, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useWorkout } from '@/context/WorkoutContext';
import { useColors } from '@/hooks/useColors';
import { WeekPlan, WorkoutSession } from '@/lib/types';
import { exportAllData, parseImportData } from '@/lib/storage';

const REST_PRESETS = [30, 45, 60, 90, 120, 150, 180, 240, 300];

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s === 0 ? `${m}:00` : `${m}:${String(s).padStart(2, '0')}`;
}

export function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings, weekPlan, history, replaceHistory, replaceWeekPlan, importHistoryFromCsv } = useWorkout();
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState('');
  const [infoDialog, setInfoDialog] = useState<{ title: string; message: string } | null>(null);
  const [pendingImportData, setPendingImportData] = useState<{ weekPlan: WeekPlan; history: WorkoutSession[] } | null>(null);

  const handleExport = async () => {
    try {
      const json = await exportAllData(weekPlan, history);
      await Share.share({ message: json, title: 'XEVY Export' });
    } catch {}
  };

  const handleImport = () => {
    const data = parseImportData(importText);
    if (!data) {
      setInfoDialog({ title: 'Invalid Data', message: 'Could not parse the JSON. Make sure it was exported from XEVY.' });
      return;
    }
    setPendingImportData(data);
  };

  const confirmImport = () => {
    if (!pendingImportData) return;
    replaceWeekPlan(pendingImportData.weekPlan);
    replaceHistory(pendingImportData.history);
    setPendingImportData(null);
    setShowImport(false);
    setImportText('');
  };

  const handleImportCsv = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['text/csv', 'text/comma-separated-values', 'application/vnd.ms-excel', '*/*'],
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets[0]) return;

      const csvText = await FileSystem.readAsStringAsync(result.assets[0].uri, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      const { imported, skipped, newExercises } = importHistoryFromCsv(csvText);

      setInfoDialog({
        title: 'Import Complete',
        message:
          `${imported} session${imported !== 1 ? 's' : ''} imported` +
          (skipped > 0 ? `, ${skipped} skipped (already imported)` : '') +
          (newExercises > 0 ? `.\n${newExercises} new exercise${newExercises !== 1 ? 's' : ''} added to your library.` : '.'),
      });
    } catch {
      setInfoDialog({ title: 'Import Failed', message: 'Could not read or parse that CSV file.' });
    }
  };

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
      {/* Timer */}
      <View style={[styles.section, { borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
          TIMER
        </Text>
        <Text style={[styles.sectionSubtitle, { color: colors.foreground, fontFamily: 'JetBrainsMono_400Regular' }]}>
          DEFAULT REST DURATION — {formatDuration(settings.restDurationSeconds)}
        </Text>
        <View style={styles.chipRow}>
          {REST_PRESETS.map(seconds => {
            const isSelected = settings.restDurationSeconds === seconds;
            return (
              <TouchableOpacity
                key={seconds}
                style={[
                  styles.chip,
                  { borderColor: isSelected ? colors.primary : colors.border, backgroundColor: isSelected ? colors.primary : 'transparent' },
                ]}
                onPress={() => updateSettings({ restDurationSeconds: seconds })}
              >
                <Text style={[styles.chipText, { color: isSelected ? colors.primaryForeground : colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
                  {formatDuration(seconds)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Notifications & Haptics */}
      <View style={[styles.section, { borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
          NOTIFICATIONS
        </Text>
        <View style={styles.switchRow}>
          <Text style={[styles.switchLabel, { color: colors.foreground, fontFamily: 'JetBrainsMono_400Regular' }]}>
            REST TIMER ALERTS
          </Text>
          <Switch
            value={settings.notificationsEnabled}
            onValueChange={v => updateSettings({ notificationsEnabled: v })}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.background}
          />
        </View>
        <View style={styles.switchRow}>
          <Text style={[styles.switchLabel, { color: colors.foreground, fontFamily: 'JetBrainsMono_400Regular' }]}>
            HAPTIC FEEDBACK
          </Text>
          <Switch
            value={settings.hapticsEnabled}
            onValueChange={v => updateSettings({ hapticsEnabled: v })}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.background}
          />
        </View>
      </View>

      {/* Data */}
      <View style={[styles.section, { borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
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
        <TouchableOpacity style={[styles.dataBtn, { borderColor: colors.border }]} onPress={handleImportCsv}>
          <Feather name="file-text" size={14} color={colors.foreground} />
          <Text style={[styles.dataBtnText, { color: colors.foreground, fontFamily: 'JetBrainsMono_400Regular' }]}>IMPORT FROM CSV</Text>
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
              placeholder="Paste your XEVY JSON here..."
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

      <ConfirmDialog
        visible={pendingImportData !== null}
        title="Import Data"
        message="This will replace all your current data. Continue?"
        confirmText="Import"
        destructive
        onConfirm={confirmImport}
        onCancel={() => setPendingImportData(null)}
      />

      <ConfirmDialog
        visible={infoDialog !== null}
        title={infoDialog?.title ?? ''}
        message={infoDialog?.message ?? ''}
        onConfirm={() => setInfoDialog(null)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    gap: 10,
  },
  section: {
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 10,
    letterSpacing: 2,
  },
  sectionSubtitle: {
    fontSize: 12,
    letterSpacing: 0.5,
    marginTop: -4,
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
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  switchLabel: {
    fontSize: 12,
    letterSpacing: 0.5,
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
