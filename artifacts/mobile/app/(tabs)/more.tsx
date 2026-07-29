import { Feather } from '@expo/vector-icons';
import React, { useCallback, useRef, useState } from 'react';
import {
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { HistoryScreen } from '@/screens/HistoryScreen';
import { ProgressScreen } from '@/screens/ProgressScreen';
import { PlanScreen } from '@/screens/PlanScreen';
import { ExercisesScreen } from '@/screens/ExercisesScreen';
import { SettingsScreen } from '@/screens/SettingsScreen';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const SECTIONS = [
  { key: 'exercises', label: 'EXERCISES' },
  { key: 'plan', label: 'PLAN' },
  { key: 'progress', label: 'PROGRESS' },
  { key: 'history', label: 'HISTORY' },
  { key: 'settings', icon: 'settings' as const },
] as const;

export default function MoreScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const goToIndex = useCallback((index: number) => {
    setActiveIndex(index);
    scrollRef.current?.scrollTo({ x: index * SCREEN_WIDTH, animated: true });
  }, []);

  const handleMomentumScrollEnd = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    setActiveIndex(index);
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Segmented header */}
      <View style={[styles.header, { paddingTop: insets.top + 16, borderBottomColor: colors.border }]}>
        {SECTIONS.map((section, index) => {
          const isActive = index === activeIndex;
          return (
            <TouchableOpacity
              key={section.key}
              style={styles.segment}
              onPress={() => goToIndex(index)}
              activeOpacity={0.7}
            >
              {'icon' in section ? (
                <Feather name={section.icon} size={20} color={isActive ? colors.primary : colors.mutedForeground} />
              ) : (
                <Text
                  style={[
                    styles.segmentText,
                    { color: isActive ? colors.primary : colors.mutedForeground, fontFamily: 'BebasNeue_400Regular' },
                  ]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.7}
                >
                  {section.label}
                </Text>
              )}
              <View
                style={[
                  styles.segmentUnderline,
                  { backgroundColor: isActive ? colors.primary : 'transparent' },
                ]}
              />
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Swipeable pages */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        scrollEventThrottle={16}
      >
        <View style={{ width: SCREEN_WIDTH }}>
          <ExercisesScreen />
        </View>
        <View style={{ width: SCREEN_WIDTH }}>
          <PlanScreen />
        </View>
        <View style={{ width: SCREEN_WIDTH }}>
          <ProgressScreen />
        </View>
        <View style={{ width: SCREEN_WIDTH }}>
          <HistoryScreen />
        </View>
        <View style={{ width: SCREEN_WIDTH }}>
          <SettingsScreen />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingBottom: 4,
    borderBottomWidth: 1,
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    paddingBottom: 10,
    paddingHorizontal: 2,
    gap: 6,
  },
  segmentText: {
    fontSize: 17,
    letterSpacing: 0.5,
  },
  segmentUnderline: {
    height: 2,
    width: '60%',
  },
});
