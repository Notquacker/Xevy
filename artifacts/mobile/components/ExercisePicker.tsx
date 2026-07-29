import { Feather } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useColors } from '@/hooks/useColors';

interface ExercisePickerProps {
  visible: boolean;
  title?: string;
  existingNames: string[];
  onSelect: (name: string) => void;
  onClose: () => void;
}

export function ExercisePicker({ visible, title = 'ADD EXERCISE', existingNames, onSelect, onClose }: ExercisePickerProps) {
  const colors = useColors();
  const [query, setQuery] = useState('');

  const filtered = existingNames
    .filter(n => n.toLowerCase().includes(query.toLowerCase()))
    .sort();

  const exactMatch = existingNames.some(
    n => n.toLowerCase() === query.toLowerCase()
  );

  const handleClose = () => {
    setQuery('');
    onClose();
  };

  const handleSelect = (name: string) => {
    setQuery('');
    onSelect(name);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={handleClose}>
      <View style={[styles.pickerOverlay, { backgroundColor: 'rgba(0,0,0,0.7)' }]}>
        <View style={[styles.pickerSheet, { backgroundColor: colors.card, borderTopColor: colors.primary }]}>
          {/* Header */}
          <View style={[styles.pickerHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.pickerTitle, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular' }]}>
              {title}
            </Text>
            <TouchableOpacity onPress={handleClose}>
              <Feather name="x" size={20} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>

          {/* Search */}
          <View style={[styles.pickerSearchWrap, { borderBottomColor: colors.border }]}>
            <Feather name="search" size={14} color={colors.mutedForeground} />
            <TextInput
              style={[styles.pickerSearch, { color: colors.foreground, fontFamily: 'JetBrainsMono_400Regular' }]}
              value={query}
              onChangeText={setQuery}
              placeholder="Search or type new exercise..."
              placeholderTextColor={colors.mutedForeground}
              autoFocus
            />
          </View>

          {/* List */}
          <ScrollView style={styles.pickerList} keyboardShouldPersistTaps="handled">
            {/* Create new option */}
            {query.length > 0 && !exactMatch && (
              <TouchableOpacity
                style={[styles.pickerCreateItem, { borderColor: colors.primary, backgroundColor: 'rgba(212,255,0,0.05)' }]}
                onPress={() => handleSelect(query.trim())}
              >
                <Feather name="plus-circle" size={14} color={colors.primary} />
                <Text style={[styles.pickerCreateText, { color: colors.primary, fontFamily: 'JetBrainsMono_400Regular' }]}>
                  CREATE "{query.trim().toUpperCase()}"
                </Text>
              </TouchableOpacity>
            )}

            {filtered.length === 0 && query.length === 0 && (
              <Text style={[styles.pickerEmpty, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
                Type to search or create a new exercise
              </Text>
            )}

            {filtered.map(name => (
              <TouchableOpacity
                key={name}
                style={[styles.pickerItem, { borderBottomColor: colors.border }]}
                onPress={() => handleSelect(name)}
              >
                <Text style={[styles.pickerItemText, { color: colors.foreground, fontFamily: 'JetBrainsMono_400Regular' }]}>
                  {name}
                </Text>
                <Feather name="plus" size={14} color={colors.mutedForeground} />
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  pickerOverlay: { flex: 1, justifyContent: 'flex-end' },
  pickerSheet: {
    borderTopWidth: 2, borderRadius: 0,
    maxHeight: '80%',
  },
  pickerHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 16, borderBottomWidth: 1,
  },
  pickerTitle: { fontSize: 24 },
  pickerSearchWrap: {
    flexDirection: 'row', alignItems: 'center',
    gap: 10, padding: 12, borderBottomWidth: 1,
  },
  pickerSearch: { flex: 1, fontSize: 13, letterSpacing: 0.3 },
  pickerList: { maxHeight: 400 },
  pickerCreateItem: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 14, margin: 8, borderWidth: 1,
  },
  pickerCreateText: { fontSize: 12, letterSpacing: 0.5 },
  pickerItem: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1,
  },
  pickerItemText: { fontSize: 13, letterSpacing: 0.3 },
  pickerEmpty: { padding: 24, textAlign: 'center', fontSize: 11 },
});
