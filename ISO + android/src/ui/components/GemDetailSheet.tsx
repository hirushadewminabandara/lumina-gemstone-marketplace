// Ported 1:1 from the original Kotlin component (ui/components/GemDetailSheet.kt)
//
// Material3 ModalBottomSheet -> cross-platform Modal (see components/Dialog.tsx)

import { MaterialIcons } from '@expo/vector-icons';
import React, { memo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Gemstone } from '../../model/Gemstone';
import { SerifFont } from '../../theme';
import {
  EmeraldContainer,
  EmeraldGreen,
  LightBlueContainer,
  NavyPrimary,
  TextPrimary,
  TextSecondary,
} from '../../theme/colors';
import { fmtMoney } from '../../util/format';
import CertificatePreviewDialog from './CertificatePreviewDialog';
import { BottomSheet } from './Dialog';
import ProgressiveGemImage from './ProgressiveGemImage';
import { RarityBreakdownCard } from './RarityBadge';

interface GemDetailSheetProps {
  visible: boolean;
  gem: Gemstone | null;
  isSaved: boolean;
  onDismiss: () => void;
  onBuy: (gem: Gemstone) => void;
  onToggleSave?: (gem: Gemstone) => void;
}

export default memo(function GemDetailSheet({
  visible,
  gem,
  isSaved,
  onDismiss,
  onBuy,
  onToggleSave,
}: GemDetailSheetProps) {
  const [showCertificatePreview, setShowCertificatePreview] = useState(false);

  if (!gem) return null;

  return (
    <BottomSheet visible={visible} onDismiss={onDismiss}>
      <ScrollView style={styles.sheetScroll}>
        <View style={styles.sheetContent}>
          {/* Header Bar */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Gemstone Passport</Text>

            <View style={styles.headerActions}>
              {onToggleSave && (
                <Pressable onPress={() => onToggleSave(gem)} accessibilityLabel="Toggle Save">
                  <MaterialIcons
                    name={isSaved ? 'favorite' : 'favorite-border'}
                    size={24}
                    color={isSaved ? EmeraldGreen : NavyPrimary}
                  />
                </Pressable>
              )}
              <Pressable onPress={onDismiss} accessibilityLabel="Close">
                <MaterialIcons name="close" size={24} color={NavyPrimary} />
              </Pressable>
            </View>
          </View>

          {/* Main Gem Frame */}
          <View style={styles.gemFrame}>
            <ProgressiveGemImage gem={gem} style={styles.gemImage} />

            <Pressable
              style={styles.certChip}
              onPress={() => setShowCertificatePreview(true)}
            >
              <MaterialIcons name="check-circle" size={16} color={EmeraldGreen} />
              <Text style={styles.certChipText}>{gem.certificateNumber}</Text>
              <MaterialIcons name="visibility" size={14} color={EmeraldGreen} />
            </Pressable>
          </View>

          {/* Title & Price */}
          <Text style={styles.gemName}>{gem.name}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.priceText}>${fmtMoney(gem.price)}</Text>
            <Text style={styles.caratText}>{gem.carat} Carats</Text>
          </View>

          <Text style={styles.description}>{gem.description}</Text>

          {/* Dynamic Rarity & Scarcity Index Breakdown */}
          <RarityBreakdownCard gem={gem} />

          {/* Official Verification Passport Card with Quick-View CTA */}
          <Pressable
            style={styles.passportCard}
            onPress={() => setShowCertificatePreview(true)}
          >
            <View style={styles.passportHeader}>
              <MaterialIcons name="security" size={36} color={NavyPrimary} />
              <View style={styles.passportTextWrap}>
                <Text style={styles.passportTitle}>
                  {gem.certType} Certified Gemological Record
                </Text>
                <Text style={styles.passportSubtitle}>
                  Verified record — issued to your vault after purchase.
                </Text>
              </View>
            </View>

            <View style={styles.quickViewBar}>
              <View style={styles.quickViewLeft}>
                <MaterialIcons name="visibility" size={16} color={NavyPrimary} />
                <Text style={styles.quickViewText}>
                  Tap for High-Res Digital Certificate Preview
                </Text>
              </View>
              <Text style={styles.quickViewArrow}>QUICK-VIEW →</Text>
            </View>
          </Pressable>

          {/* Full Specification Matrix Table */}
          <Text style={styles.specHeader}>TECHNICAL SPECIFICATIONS</Text>
          <DetailSpecRow label="Gemstone Type" value={gem.type} />
          <DetailSpecRow label="Carat Weight" value={`${gem.carat} ct`} />
          <DetailSpecRow label="Clarity Grade" value={gem.clarity} />
          <DetailSpecRow label="Color Grade" value={gem.colorGrade} />
          <DetailSpecRow label="Cut & Faceting" value={gem.cutGrade} />
          <DetailSpecRow label="Mined Origin" value={gem.origin} />
          <DetailSpecRow label="Dimensions" value={gem.dimensions} />
          <DetailSpecRow label="Fluorescence" value={gem.fluorescence} />
          <DetailSpecRow label="Polish / Symmetry" value={`${gem.polish} / ${gem.symmetry}`} />
          <DetailSpecRow label="Vault Custodian" value={gem.sellerName} />

          {/* Buy Action Button */}
          <Pressable
            style={styles.buyButton}
            onPress={() => {
              onDismiss();
              onBuy(gem);
            }}
          >
            <MaterialIcons name="shopping-bag" size={20} color="#FFFFFF" />
            <Text style={styles.buyButtonText}>Buy for ${fmtMoney(gem.price)}</Text>
          </Pressable>

          <View style={styles.escrowRow}>
            <MaterialIcons name="lock" size={14} color={EmeraldGreen} />
            <Text style={styles.escrowText}>
              Secure Stripe checkout — gem & certificate stored in your vault
            </Text>
          </View>
        </View>
      </ScrollView>

      <CertificatePreviewDialog
        gem={gem}
        visible={showCertificatePreview}
        onDismiss={() => setShowCertificatePreview(false)}
      />
    </BottomSheet>
  );
});

function DetailSpecRow({ label, value }: { label: string; value: string }) {
  return (
    <View>
      <View style={styles.specRow}>
        <Text style={styles.specLabel}>{label}</Text>
        <Text style={styles.specValue}>{value}</Text>
      </View>
      <View style={styles.specDivider} />
    </View>
  );
}

const styles = StyleSheet.create({
  sheetScroll: {
    maxHeight: '94%',
  },
  sheetContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: SerifFont,
    fontSize: 20,
    fontWeight: '700',
    color: NavyPrimary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 12,
  },
  gemFrame: {
    marginTop: 12,
    height: 240,
    borderRadius: 20,
    backgroundColor: '#E8EEF5',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  gemImage: {
    width: 200,
    height: 200,
  },
  certChip: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: EmeraldContainer,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    columnGap: 4,
  },
  certChipText: {
    fontSize: 11,
    color: EmeraldGreen,
    fontWeight: '700',
  },
  gemName: {
    marginTop: 16,
    fontFamily: SerifFont,
    fontSize: 22,
    fontWeight: '700',
    color: TextPrimary,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  priceText: {
    fontSize: 24,
    fontWeight: '800',
    color: NavyPrimary,
  },
  caratText: {
    fontSize: 16,
    fontWeight: '600',
    color: TextSecondary,
  },
  description: {
    marginTop: 12,
    fontSize: 14,
    lineHeight: 22,
    color: TextSecondary,
  },
  passportCard: {
    marginTop: 20,
    backgroundColor: LightBlueContainer,
    borderRadius: 16,
    padding: 16,
  },
  passportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  passportTextWrap: {
    flex: 1,
    marginLeft: 12,
  },
  passportTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: NavyPrimary,
  },
  passportSubtitle: {
    fontSize: 12,
    color: TextSecondary,
  },
  quickViewBar: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(0,49,120,0.08)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  quickViewLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 6,
  },
  quickViewText: {
    fontSize: 11,
    fontWeight: '700',
    color: NavyPrimary,
  },
  quickViewArrow: {
    fontSize: 11,
    fontWeight: '800',
    color: EmeraldGreen,
  },
  specHeader: {
    marginTop: 20,
    fontSize: 12,
    fontWeight: '700',
    color: NavyPrimary,
    letterSpacing: 1.2,
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  specLabel: {
    fontSize: 14,
    color: TextSecondary,
  },
  specValue: {
    fontSize: 14,
    fontWeight: '700',
    color: TextPrimary,
    flex: 1,
    textAlign: 'right',
    marginLeft: 12,
  },
  specDivider: {
    height: 1,
    backgroundColor: '#F0F2F5',
  },
  buyButton: {
    marginTop: 24,
    height: 54,
    backgroundColor: NavyPrimary,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: 8,
  },
  buyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  escrowRow: {
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    columnGap: 4,
  },
  escrowText: {
    fontSize: 11,
    color: EmeraldGreen,
  },
});
