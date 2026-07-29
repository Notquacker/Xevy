import { Feather } from '@expo/vector-icons';
import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { CompletedSet } from '@/lib/types';

interface SetRowProps {
  set: CompletedSet;
  setNumber: number;
  showRpe: boolean;
  onUpdate: (updates: Partial<CompletedSet>) => void;
  onComplete: () => void;
}

export function SetRow({ set, setNumber, showRpe, onUpdate, onComplete }: SetRowProps) {
  const colors = useColors();
  const [weightText, setWeightText] = useState(set.weight != null ? String(set.weight) : '');
  const [repsText, setRepsText] = useState(set.reps > 0 ? String(set.reps) : '');
  const [rpeText, setRpeText] = useState(set.rpe != null ? String(set.rpe) : '');

  const handleComplete = () => {
    if (set.completed) {
      onUpdate({ completed: false });
      return;
    }
    const weight = weightText ? parseFloat(weightText) : null;
    const reps = repsText ? parseInt(repsText, 10) : 0;
    const rpe = rpeText ? parseFloat(rpeText) : undefined;
    onUpdate({ weight, reps, rpe, completed: true });
    onComplete();
  };

  const borderColor = set.completed ? colors.primary : colors.border;
  const labelColor = set.completed ? colors.primary : colors.mutedForeground;

  return (
    <View style={[styles.row, { borderColor, borderWidth: set.completed ? 1 : 0, backgroundColor: set.completed ? `${colors.primary}10` : 'transparent' }]}>
      <Text style={[styles.setNum, { color: labelColor, fontFamily: 'BebasNeue_400Regular' }]}>
        {setNumber}
      </Text>

      <View style={styles.inputs}>
        <View style={styles.inputGroup}>
          <TextInput
            style={[styles.input, {
              backgroundColor: colors.input,
              color: set.completed ? colors.primary : colors.foreground,
              fontFamily: 'BebasNeue_400Regular',
              borderColor: set.completed ? colors.primary : 'transparent',
              borderWidth: 1,
            }]}
            value={weightText}
            onChangeText={text => {
              setWeightText(text);
              const w = parseFloat(text);
              if (!isNaN(w)) onUpdate({ weight: w });
            }}
            placeholder="KG"
            placeholderTextColor={colors.mutedForeground}
            keyboardType="decimal-pad"
            editable={!set.completed}
          />
          <Text style={[styles.inputLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>KG</Text>
        </View>

        <Text style={[styles.cross, { color: colors.mutedForeground }]}>×</Text>

        <View style={styles.inputGroup}>
          <TextInput
            style={[styles.input, {
              backgroundColor: colors.input,
              color: set.completed ? colors.primary : colors.foreground,
              fontFamily: 'BebasNeue_400Regular',
              borderColor: set.completed ? colors.primary : 'transparent',
              borderWidth: 1,
            }]}
            value={repsText}
            onChangeText={text => {
              setRepsText(text);
              const r = parseInt(text, 10);
              if (!isNaN(r)) onUpdate({ reps: r });
            }}
            placeholder="REP"
            placeholderTextColor={colors.mutedForeground}
            keyboardType="number-pad"
            editable={!set.completed}
          />
          <Text style={[styles.inputLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>REPS</Text>
        </View>

        {showRpe && (
          <>
            <Text style={[styles.cross, { color: colors.mutedForeground }]}>@</Text>
            <View style={styles.inputGroup}>
              <TextInput
                style={[styles.input, styles.rpeInput, {
                  backgroundColor: colors.input,
                  color: colors.foreground,
                  fontFamily: 'BebasNeue_400Regular',
                }]}
                value={rpeText}
                onChangeText={text => {
                  setRpeText(text);
                  const r = parseFloat(text);
                  if (!isNaN(r)) onUpdate({ rpe: r });
                }}
                placeholder="RPE"
                placeholderTextColor={colors.mutedForeground}
                keyboardType="decimal-pad"
                editable={!set.completed}
              />
              <Text style={[styles.inputLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>RPE</Text>
            </View>
          </>
        )}
      </View>

      <TouchableOpacity
        style={[styles.checkBtn, {
          backgroundColor: set.completed ? colors.primary : colors.input,
          borderColor: set.completed ? colors.primary : colors.border,
          borderWidth: 1,
        }]}
        onPress={handleComplete}
        activeOpacity={0.7}
      >
        <Feather name="check" size={16} color={set.completed ? colors.primaryForeground : colors.mutedForeground} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  setNum: {
    fontSize: 22,
    width: 24,
    textAlign: 'center',
  },
  inputs: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  inputGroup: {
    alignItems: 'center',
    gap: 2,
  },
  input: {
    width: 52,
    height: 44,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
    fontSize: 22,
    lineHeight: 24,
    paddingHorizontal: 4,
  },
  rpeInput: {
    width: 44,
  },
  inputLabel: {
    fontSize: 8,
    letterSpacing: 0.5,
  },
  cross: {
    fontSize: 18,
    marginBottom: 10,
  },
  checkBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
