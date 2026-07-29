import React from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WeekOverview } from '@/components/WeekOverview';
import { WeeklyStats } from '@/components/WeeklyStats';
import { WorkoutCard } from '@/components/WorkoutCard';
import { useColors } from '@/hooks/useColors';

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long', day: '2-digit', month: 'long'
  }).toUpperCase();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: Platform.OS === 'web' ? insets.top + 67 : insets.top + 16,
          paddingBottom: Platform.OS === 'web' ? insets.bottom + 34 : insets.bottom + 16,
        }
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.headerRow}>
        <Text style={[styles.appTitle, { color: colors.primary, fontFamily: 'BebasNeue_400Regular' }]}>
          XEVY
        </Text>
        <Text style={[styles.date, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
          {today}
        </Text>
      </View>

      {/* Section: This Week */}
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
          THIS WEEK
        </Text>
        <WeeklyStats />
      </View>

      {/* Section: Week Overview */}
      <View style={[styles.section, styles.weekOverviewContainer, { borderColor: colors.border }]}>
        <WeekOverview />
      </View>

      {/* Section: Today */}
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
          TODAY
        </Text>
        <WorkoutCard />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    gap: 24,
  },
  headerRow: {
    gap: 4,
  },
  appTitle: {
    fontSize: 52,
    lineHeight: 52,
  },
  date: {
    fontSize: 11,
    letterSpacing: 1,
  },
  section: {
    gap: 10,
  },
  sectionLabel: {
    fontSize: 10,
    letterSpacing: 2,
  },
  weekOverviewContainer: {
    borderWidth: 1,
    padding: 12,
  },
});
