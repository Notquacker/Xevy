import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { FlatList, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SessionCard } from '@/components/SessionCard';
import { useWorkout } from '@/context/WorkoutContext';
import { useColors } from '@/hooks/useColors';

export default function HistoryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { history } = useWorkout();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <FlatList
        data={history}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <SessionCard
            session={item}
            onPress={() => router.push(`/session/${item.id}`)}
          />
        )}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Platform.OS === 'web' ? insets.top + 67 : 16,
            paddingBottom: Platform.OS === 'web' ? insets.bottom + 34 : insets.bottom + 100,
          }
        ]}
        ListHeaderComponent={
          <Text style={[styles.title, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular' }]}>
            HISTORY
          </Text>
        }
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="clock" size={36} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular' }]}>
              NO SESSIONS YET
            </Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
              Complete your first workout to see it here
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    gap: 8,
  },
  title: {
    fontSize: 40,
    lineHeight: 44,
    marginBottom: 8,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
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
});
