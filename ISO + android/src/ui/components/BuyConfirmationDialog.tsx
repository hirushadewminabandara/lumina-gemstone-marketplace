// Ported 1:1 from the original Kotlin component (ui/components/BuyConfirmationDialog.kt)

import { MaterialIcons } from '@expo/vector-icons';
import React, { memo } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Gemstone } from '../../model/Gemstone';
import { SerifFont } from '../../theme';
import {
  EmeraldGreen,
  GoldAccent,
  GoldContainer,
  NavyPrimary,
  TextPrimary,
  TextSecondary,
} from '../../theme/colors';
import { fmtMoney } from '../../util/format';
import { useGemViewModel } from '../GemViewModel';
import { CenteredDialog } from './Dialog';

interface BuyConfirmationDialogProps {
  visible: boolean;
  gem: Gemstone | null;
  onDismiss: () => void;
  onConfirmPurchase: (gem: Gemstone) => void;
}

export default memo(function BuyConfirmationDialog({
  visible,
  gem,
  onDismiss,
  onConfirmPurchase,
}: BuyConfirmationDialogProps) {
  const { isCheckoutBusy } = useGemViewModel();

  if (!gem) return null;

  return (
    <CenteredDialog visible={visible} onDismiss={onDismiss}>
      <ScrollView style={styles.scroll}>
        <View style={styles.content}>
          {/* Gold Icon Badge */}
          <View style={styles.iconBadge}>
            <MaterialIcons name="shopping-bag" size={32} color={GoldAccent} />
          </View>

          <Text style={styles.title}>Acquire Gemstone</Text>

          <Text style={styles.subtitle}>Secure Checkout — Powered by Stripe</Text>

          {/* Gem summary box */}
          <View style={styles.summaryBox}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryName} numberOfLines={2}>
                {gem.name}
              </Text>
              <Text style={styles.summaryPrice}>${fmtMoney(gem.price)}</Text>
            </View>
            <Text style={styles.summarySpecs}>
              Carat: {gem.carat} ct  •  Clarity: {gem.clarity}  •  {gem.certType} Certified
            </Text>
          </View>

          {/* What you get */}
          <View style={styles.checklist}>
            <CheckItem text="Payment is processed securely by Stripe Checkout" />
            <CheckItem text="Gem + verified certificate are added to your vault after payment" />
            <CheckItem text="Digital ownership record — no physical delivery" />
          </View>

          {/* Buttons */}
          <Pressable
            style={[styles.confirmButton, isCheckoutBusy && styles.confirmButtonDisabled]}
            onPress={() => onConfirmPurchase(gem)}
            disabled={isCheckoutBusy}
          >
            {isCheckoutBusy ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.confirmButtonText}>Pay ${fmtMoney(gem.price)} — Secure Checkout</Text>
            )}
          </Pressable>

          <Pressable style={styles.cancelButton} onPress={onDismiss} disabled={isCheckoutBusy}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </Pressable>
        </View>
      </ScrollView>
    </CenteredDialog>
  );
});

function CheckItem({ text }: { text: string }) {
  return (
    <View style={styles.checkItem}>
      <MaterialIcons name="check" size={16} color={EmeraldGreen} />
      <Text style={styles.checkItemText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {
    maxHeight: '92%',
  },
  content: {
    alignItems: 'center',
    padding: 24,
  },
  iconBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: GoldContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: 16,
    fontFamily: SerifFont,
    fontSize: 20,
    fontWeight: '700',
    color: NavyPrimary,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 12,
    color: EmeraldGreen,
    fontWeight: '700',
  },
  summaryBox: {
    marginTop: 16,
    alignSelf: 'stretch',
    backgroundColor: '#F7F9FB',
    borderRadius: 16,
    padding: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: TextPrimary,
    marginRight: 8,
  },
  summaryPrice: {
    fontSize: 15,
    fontWeight: '800',
    color: NavyPrimary,
  },
  summarySpecs: {
    marginTop: 8,
    fontSize: 12,
    color: TextSecondary,
  },
  checklist: {
    alignSelf: 'stretch',
    marginTop: 16,
    rowGap: 8,
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkItemText: {
    marginLeft: 8,
    fontSize: 12,
    color: TextPrimary,
    flex: 1,
  },
  confirmButton: {
    marginTop: 24,
    alignSelf: 'stretch',
    height: 52,
    backgroundColor: NavyPrimary,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmButtonDisabled: {
    opacity: 0.6,
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  cancelButton: {
    marginTop: 8,
    alignSelf: 'stretch',
    height: 48,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#C3C6D4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    color: TextSecondary,
  },
});
