import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useColors } from '@/hooks/useColors';

interface RestTimerProps {
  visible: boolean;
  initialSeconds?: number;
  nextSetLabel?: string;
  notificationsEnabled?: boolean;
  hapticsEnabled?: boolean;
  onDismiss: () => void;
}

const DEFAULT_SECONDS = 120;

export function RestTimer({
  visible,
  initialSeconds = DEFAULT_SECONDS,
  nextSetLabel,
  notificationsEnabled = true,
  hapticsEnabled = true,
  onDismiss,
}: RestTimerProps) {
  const colors = useColors();
  const [seconds, setSeconds] = useState(initialSeconds);
  const endTimeRef = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hasFinishedRef = useRef(false);
  const notificationIdRef = useRef<string | null>(null);

  const clearTimer = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = null;
  };

  const vibrate = useCallback(async () => {
    if (Platform.OS === 'web' || !hapticsEnabled) return;
    for (let i = 0; i < 3; i++) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      await new Promise(r => setTimeout(r, 300));
    }
  }, [hapticsEnabled]);

  const cancelNotification = useCallback(async () => {
    if (notificationIdRef.current) {
      await Notifications.cancelScheduledNotificationAsync(notificationIdRef.current).catch(() => {});
      notificationIdRef.current = null;
    }
  }, []);

  const scheduleNotification = useCallback(async (fromSeconds: number) => {
    if (Platform.OS === 'web' || fromSeconds <= 0 || !notificationsEnabled) return;
    await cancelNotification();
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Rest complete',
        body: nextSetLabel ? `Next: ${nextSetLabel}` : 'Time for your next set',
        sound: false,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: fromSeconds,
        channelId: 'rest-timer',
      },
    }).catch(() => null);
    notificationIdRef.current = id;
  }, [nextSetLabel, cancelNotification, notificationsEnabled]);

  const tick = useCallback(() => {
    const remaining = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000));
    setSeconds(remaining);
    if (remaining <= 0 && !hasFinishedRef.current) {
      hasFinishedRef.current = true;
      clearTimer();
      vibrate();
    }
  }, [vibrate]);

  useEffect(() => {
    if (!visible) {
      clearTimer();
      cancelNotification();
      return;
    }
    hasFinishedRef.current = false;
    endTimeRef.current = Date.now() + initialSeconds * 1000;
    setSeconds(initialSeconds);
    scheduleNotification(initialSeconds);
    intervalRef.current = setInterval(tick, 250);
    return clearTimer;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, initialSeconds]);

  useEffect(() => {
    if (!visible) return;
    const sub = AppState.addEventListener('change', state => {
      if (state === 'active') tick();
    });
    return () => sub.remove();
  }, [visible, tick]);

  const adjust = (deltaSeconds: number) => {
    endTimeRef.current = Math.max(Date.now(), endTimeRef.current + deltaSeconds * 1000);
    const remaining = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000));
    setSeconds(remaining);
    if (remaining > 0) {
      hasFinishedRef.current = false;
      scheduleNotification(remaining);
      if (!intervalRef.current) intervalRef.current = setInterval(tick, 250);
    }
  };

  const handleDismiss = () => {
    clearTimer();
    cancelNotification();
    onDismiss();
  };

  if (!visible) return null;

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const isDone = seconds === 0;

  return (
    <View style={[styles.overlay, { backgroundColor: 'rgba(10,10,10,0.96)' }]}>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
          {isDone ? 'REST COMPLETE' : 'REST'}
        </Text>

        <Text style={[styles.countdown, { color: isDone ? colors.primary : colors.foreground, fontFamily: 'BebasNeue_400Regular' }]}>
          {timeStr}
        </Text>

        {!!nextSetLabel && (
          <Text style={[styles.nextSet, { color: colors.primary, fontFamily: 'JetBrainsMono_400Regular' }]}>
            NEXT: {nextSetLabel}
          </Text>
        )}

        <View style={styles.adjustRow}>
          <TouchableOpacity
            style={[styles.adjustBtn, { borderColor: colors.border }]}
            onPress={() => adjust(-15)}
            disabled={isDone}
          >
            <Text style={[styles.adjustBtnText, { color: colors.mutedForeground, fontFamily: 'BebasNeue_400Regular' }]}>-15</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.adjustBtn, { borderColor: colors.border }]}
            onPress={() => adjust(15)}
            disabled={isDone}
          >
            <Text style={[styles.adjustBtnText, { color: colors.mutedForeground, fontFamily: 'BebasNeue_400Regular' }]}>+15</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.skipBtn, { backgroundColor: colors.primary }]}
          onPress={handleDismiss}
          activeOpacity={0.8}
        >
          <Text style={[styles.skipBtnText, { color: colors.primaryForeground, fontFamily: 'BebasNeue_400Regular' }]}>
            {isDone ? 'NEXT SET' : 'SKIP'}
          </Text>
          <Feather name={isDone ? 'arrow-right' : 'skip-forward'} size={18} color={colors.primaryForeground} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  card: {
    borderWidth: 1,
    padding: 32,
    alignItems: 'center',
    gap: 16,
    width: 280,
  },
  label: {
    fontSize: 11,
    letterSpacing: 2,
  },
  countdown: {
    fontSize: 80,
    lineHeight: 80,
  },
  nextSet: {
    fontSize: 11,
    letterSpacing: 0.5,
    textAlign: 'center',
    marginTop: -8,
  },
  adjustRow: {
    flexDirection: 'row',
    gap: 12,
  },
  adjustBtn: {
    borderWidth: 1,
    width: 64,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adjustBtnText: {
    fontSize: 24,
  },
  skipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 32,
    paddingVertical: 14,
    marginTop: 8,
    minWidth: 200,
  },
  skipBtnText: {
    fontSize: 24,
    letterSpacing: 2,
  },
});
