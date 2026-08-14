// Shared modal wrappers. The Kotlin app used Compose Dialog (centered card) and
// ModalBottomSheet; React Native core has no equivalents, so both are built on
// the cross-platform Modal component.

import React, { memo } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

interface CenteredDialogProps {
  visible: boolean;
  onDismiss: () => void;
  children: React.ReactNode;
}

export const CenteredDialog = memo(function CenteredDialog({
  visible,
  onDismiss,
  children,
}: CenteredDialogProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDismiss}>
      <Pressable style={styles.backdrop} onPress={onDismiss} />
      <View style={styles.centeredHost} pointerEvents="box-none">
        <View style={styles.centeredCard} pointerEvents="auto">
          {children}
        </View>
      </View>
    </Modal>
  );
});

interface BottomSheetProps {
  visible: boolean;
  onDismiss: () => void;
  children: React.ReactNode;
}

export const BottomSheet = memo(function BottomSheet({
  visible,
  onDismiss,
  children,
}: BottomSheetProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onDismiss}
      statusBarTranslucent
    >
      <Pressable style={styles.backdrop} onPress={onDismiss} />
      <View style={styles.sheetHost} pointerEvents="box-none">
        <View style={styles.sheet} pointerEvents="auto">
          {children}
        </View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  centeredHost: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  centeredCard: {
    width: '100%',
    maxHeight: '92%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
  },
  sheetHost: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    width: '100%',
    maxHeight: '94%',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },
});
