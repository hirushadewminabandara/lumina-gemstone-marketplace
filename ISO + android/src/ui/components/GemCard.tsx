// Ported 1:1 from the original Kotlin component (ui/components/GemCard.kt)

import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { memo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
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
import { hexToRgba } from '../../util/format';
import ProgressiveGemImage from './ProgressiveGemImage';
import { RarityScoreBadge } from './RarityBadge';

const NOOP = () => {};

interface GemCardProps {
  gem: Gemstone;
  style?: object;
  onExpandDetails?: () => void;
  onBuy?: () => void;
  /** Load priority for the embedded image — pass 'high' on the active deck card. */
  imagePriority?: 'high' | 'normal' | 'low';
}

export default memo(function GemCard({
  gem,
  style,
  onExpandDetails = NOOP,
  onBuy = NOOP,
  imagePriority = 'normal',
}: GemCardProps) {
  const [selectedAngleIndex, setSelectedAngleIndex] = useState(0);

  return (
    <Pressable style={[styles.card, style]} onPress={onExpandDetails}>
      {/* Multi-view progress bar indicator at top of card */}
      <View style={styles.segmentRow}>
        {Array.from({ length: gem.viewsCount }).map((_, index) => {
          const isActive = index === selectedAngleIndex;
          return (
            <Pressable
              key={index}
              style={[
                styles.segment,
                { backgroundColor: isActive ? NavyPrimary : '#E0E3E5' },
              ]}
              onPress={() => setSelectedAngleIndex(index)}
            />
          );
        })}
      </View>

      {/* Gem image container with Certificate badge & Gem type tag */}
      <LinearGradient
        colors={['#F7F9FB', '#EFF3F8']}
        style={styles.imageContainer}
      >
        {/* Background luminous circle glow (radial gradient approximated) */}
        <View
          style={[
            styles.glowCircle,
            { backgroundColor: hexToRgba(gem.colorSwatchHex, 0.15) },
          ]}
        />

        {/* Gem Image with blurred placeholder transition to high-resolution detail */}
        <ProgressiveGemImage
          gem={gem}
          selectedAngleIndex={selectedAngleIndex}
          priority={imagePriority}
          style={StyleSheet.absoluteFill}
          onClick={() => {
            setSelectedAngleIndex((selectedAngleIndex + 1) % gem.viewsCount);
          }}
        />

        {/* Gem Type Badge (Top Left Corner) */}
        <View style={[styles.typeBadge, styles.positionTopLeft]}>
          <MaterialIcons name="diamond" size={14} color={NavyPrimary} />
          <Text style={styles.typeBadgeText}>{gem.type.toUpperCase()}</Text>
        </View>

        {/* Dynamic Rarity Score Badge (Top Right Corner) */}
        <RarityScoreBadge gem={gem} showTierName style={styles.positionTopRight} />

        {/* Certificate Verification Logo (Bottom Right Corner) */}
        {gem.isCertified && (
          <View style={[styles.certChip, styles.positionBottomRight]}>
            <MaterialIcons name="check-circle" size={16} color={EmeraldGreen} />
            <Text style={styles.certChipText}>{gem.certType} Certified</Text>
          </View>
        )}
      </LinearGradient>

      {/* Gem Name */}
      <Text style={styles.gemName} numberOfLines={2}>
        {gem.name}
      </Text>

      {/* Price Display */}
      <Text style={styles.priceText}>${fmtMoney(gem.price)}</Text>

      <View style={styles.divider} />

      {/* Specifications Grid (Weight / Clarity / Color) */}
      <View style={styles.specRow}>
        <SpecColumn label="WEIGHT" value={`${gem.carat} ct`} />
        <View style={styles.specDivider} />
        <SpecColumn label="CLARITY" value={gem.clarity} />
        <View style={styles.specDivider} />
        <SpecColumn label="COLOR" value={gem.colorGrade} />
      </View>
    </Pressable>
  );
});

function SpecColumn({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.specColumn}>
      <Text style={styles.specLabel}>{label}</Text>
      <Text style={styles.specValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

/**
 * Procedural gemstone graphic fallback (faceted crystal orb).
 * Used where the original rendered Icons.Outlined.Diamond on a radial gradient.
 */
export function ProceduralGemGraphic({ gem, style }: { gem: Gemstone; style?: object }) {
  const gemColor = gem.colorSwatchHex;
  return (
    <View style={[styles.graphicRoot, style]}>
      <View
        style={[
          styles.graphicOrb,
          {
            borderColor: hexToRgba(gemColor, 0.4),
            shadowColor: gemColor,
            backgroundColor: '#FFFFFF',
          },
        ]}
      >
        <View
          style={[
            styles.graphicFill,
            {
              backgroundColor: hexToRgba(gemColor, 0.2),
            },
          ]}
        >
          <MaterialIcons name="diamond" size={90} color={gemColor} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    elevation: 6,
    shadowColor: '#003178',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  segmentRow: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingVertical: 4,
    columnGap: 6,
  },
  segment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  imageContainer: {
    width: '100%',
    height: '58%',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginTop: 10,
  },
  glowCircle: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
  },
  positionTopLeft: {
    position: 'absolute',
    top: 12,
    left: 12,
  },
  positionTopRight: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  positionBottomRight: {
    position: 'absolute',
    bottom: 12,
    right: 12,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: LightBlueContainer,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    columnGap: 4,
  },
  typeBadgeText: {
    color: NavyPrimary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  certChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: EmeraldContainer,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: hexToRgba(EmeraldGreen, 0.3),
    paddingHorizontal: 10,
    paddingVertical: 6,
    columnGap: 4,
  },
  certChipText: {
    color: EmeraldGreen,
    fontSize: 11,
    fontWeight: '700',
  },
  gemName: {
    marginTop: 16,
    fontFamily: SerifFont,
    fontSize: 22,
    fontWeight: '700',
    color: TextPrimary,
    textAlign: 'center',
  },
  priceText: {
    marginTop: 6,
    fontSize: 24,
    fontWeight: '800',
    color: NavyPrimary,
    textAlign: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: '#ECEEF0',
    marginVertical: 16,
    marginHorizontal: 12,
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
  },
  specColumn: {
    alignItems: 'center',
    flex: 1,
  },
  specLabel: {
    fontSize: 10,
    color: TextSecondary,
    letterSpacing: 1.2,
    fontWeight: '600',
  },
  specValue: {
    marginTop: 2,
    fontSize: 15,
    fontWeight: '700',
    color: TextPrimary,
  },
  specDivider: {
    width: 1,
    height: 36,
    backgroundColor: '#E0E3E5',
  },
  graphicRoot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  graphicOrb: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowOpacity: 0.5,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  graphicFill: {
    flex: 1,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
