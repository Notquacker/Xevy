import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useColors } from '@/hooks/useColors';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
  onConfirm: () => void;
  /** Omit to render a single-button info dialog (no cancel option). */
  onCancel?: () => void;
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmText = 'OK',
  cancelText = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const colors = useColors();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel ?? onConfirm}>
      <View style={[styles.overlay, { backgroundColor: 'rgba(10,10,10,0.85)' }]}>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.title, { color: colors.foreground, fontFamily: 'BebasNeue_400Regular' }]}>
            {title.toUpperCase()}
          </Text>
          <Text style={[styles.message, { color: colors.mutedForeground, fontFamily: 'JetBrainsMono_400Regular' }]}>
            {message}
          </Text>
          <View style={styles.actions}>
            {onCancel && (
              <TouchableOpacity
                style={[styles.btn, styles.cancelBtn, { borderColor: colors.border }]}
                onPress={onCancel}
              >
                <Text style={[styles.btnText, { color: colors.mutedForeground, fontFamily: 'BebasNeue_400Regular' }]}>
                  {cancelText.toUpperCase()}
                </Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.btn, { backgroundColor: destructive ? colors.destructive : colors.primary }]}
              onPress={onConfirm}
            >
              <Text
                style={[
                  styles.btnText,
                  { color: destructive ? colors.destructiveForeground : colors.primaryForeground, fontFamily: 'BebasNeue_400Regular' },
                ]}
              >
                {confirmText.toUpperCase()}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    borderWidth: 1,
    padding: 20,
    gap: 16,
  },
  title: {
    fontSize: 20,
    letterSpacing: 0.5,
  },
  message: {
    fontSize: 13,
    lineHeight: 19,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  btn: {
    flex: 1,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  cancelBtn: {
    backgroundColor: 'transparent',
  },
  btnText: {
    fontSize: 15,
    letterSpacing: 0.5,
  },
});
