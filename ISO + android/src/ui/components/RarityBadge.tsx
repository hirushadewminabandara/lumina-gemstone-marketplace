// Ported 1:1 from the original Kotlin component (ui/components/RarityBadge.kt)

import { MaterialIcons } from '@expo/vector-icons';
import React, { memo, useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { Gemstone } from '../../model/Gemstone';
import { calculateRarity } from '../../util/RarityCalculator';
import { hexToRgba } from '../../util/format';
import { NavyPrimary, TextPrimary, TextSecondary } from '../../theme/colors';

interface BadgeProps {
  gem: Gemstone;
  style?: object;
  showTierName?: boolean;
}

export const RarityScoreBadge = memo(function RarityScoreBadge({
  gem,
  style,
  showTierName = true,
}: BadgeProps) {
  const rarity = calculateRarity(gem);

  return (
    <View
      style={[
        styles.badgeBase,
        { backgroundColor: rarity.containerColor, borderColor: hexToRgba(rarity.primaryColor, 0.4) },
        style,
      ]}
    >
      <Text style={[styles.badgeIcon, { fontSize: 13 }]}>{rarity.badgeIcon}</Text>
      <Text style={[styles.badgeText, { color: rarity.primaryColor }]}>
        Rarity {rarity.score}/100
      </Text>
      {showTierName && (
        <>
          <View style={[styles.dot, { backgroundColor: hexToRgba(rarity.primaryColor, 0.5) }]} />
          <Text style={[styles.badgeText, { color: rarity.primaryColor, fontWeight: '700' }]}>
            {rarity.tierName}
          </Text>
        </>
      )}
    </View>
  );
});

export const CompactRarityBadge = memo(function CompactRarityBadge({ gem, style }: BadgeProps) {
  const rarity = calculateRarity(gem);

  return (
    <View
      style={[
        styles.compactBase,
        { backgroundColor: rarity.containerColor, borderColor: hexToRgba(rarity.primaryColor, 0.3) },
        style,
      ]}
    >
      <Text style={[styles.badgeIcon, { fontSize: 11 }]}>{rarity.badgeIcon}</Text>
      <Text style={[styles.compactScore, { color: rarity.primaryColor }]}>{rarity.score}</Text>
    </View>
  );
});

export const RarityBreakdownCard = memo(function RarityBreakdownCard({
  gem,
  style,
}: {
  gem: Gemstone;
  style?: object;
}) {
  const rarity = calculateRarity(gem);

  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: rarity.score / 100,
      duration: 800,
      useNativeDriver: false,
    }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gem.id]);

  const barWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={[styles.breakdownCard, style]}>
      {/* Header: Icon + Title + Score Badge */}
      <View style={styles.breakdownHeader}>
        <View style={styles.breakdownHeaderLeft}>
          <View style={[styles.breakdownIconCircle, { backgroundColor: rarity.containerColor }]}>
            <MaterialIcons name="auto-awesome" size={20} color={rarity.primaryColor} />
          </View>
          <View>
            <Text style={styles.breakdownTitle}>Scarcity &amp; Rarity Index</Text>
            <Text style={[styles.percentile, { color: rarity.primaryColor }]}>
              {rarity.scarcityPercentile}
            </Text>
          </View>
        </View>

        <View style={[styles.scoreChip, { backgroundColor: rarity.primaryColor }]}>
          <Text style={styles.scoreChipText}>{rarity.score} / 100</Text>
        </View>
      </View>

      {/* Main Score Progress Bar */}
      <View style={styles.progressTrack}>
        <Animated.View
          style={[
            styles.progressFill,
            {
              width: barWidth,
              backgroundColor: rarity.primaryColor,
            },
          ]}
        />
      </View>

      {/* Detailed Characteristics Factors Grid */}
      <View style={styles.factors}>
        <RarityFactorRow
          label={`Carat Weight (${gem.carat} ct)`}
          points={rarity.caratPoints}
          maxPoints={25}
          color={rarity.primaryColor}
        />
        <RarityFactorRow
          label={`Optical Clarity (${gem.clarity})`}
          points={rarity.clarityPoints}
          maxPoints={25}
          color={rarity.primaryColor}
        />
        <RarityFactorRow
          label={`Hue & Color Grade (${gem.colorGrade})`}
          points={rarity.colorPoints}
          maxPoints={25}
          color={rarity.primaryColor}
        />
        <RarityFactorRow
          label={`Origin Provenance (${gem.origin})`}
          points={rarity.originPoints}
          maxPoints={15}
          color={rarity.primaryColor}
        />
        <RarityFactorRow
          label={`Lab Certification (${gem.certType})`}
          points={rarity.certPoints}
          maxPoints={10}
          color={rarity.primaryColor}
        />
      </View>

      {/* Rarity Summary text */}
      <Text style={styles.rarityDescription}>{rarity.rarityDescription}</Text>
    </View>
  );
});

function RarityFactorRow({
  label,
  points,
  maxPoints,
  color,
}: {
  label: string;
  points: number;
  maxPoints: number;
  color: string;
}) {
  const factorRatio = Math.min(1, points / maxPoints);

  return (
    <View style={styles.factorRow}>
      <Text style={styles.factorLabel} numberOfLines={1}>
        {label}
      </Text>
      <View style={styles.factorTrack}>
        <View style={[styles.factorFill, { width: `${factorRatio * 100}%`, backgroundColor: color }]} />
      </View>
      <Text style={[styles.factorPoints, { color }]}>+{points} pts</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badgeBase: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
  },
  badgeIcon: {
    fontSize: 12,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
    marginLeft: 4,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginLeft: 6,
  },
  compactBase: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  compactScore: {
    fontSize: 11,
    fontWeight: '800',
    marginLeft: 3,
  },
  breakdownCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    width: '100%',
  },
  breakdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  breakdownHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  breakdownIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  breakdownTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: NavyPrimary,
  },
  percentile: {
    fontSize: 11,
    fontWeight: '700',
  },
  scoreChip: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  scoreChipText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  progressTrack: {
    height: 10,
    borderRadius: 5,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
    marginTop: 14,
  },
  progressFill: {
    height: 10,
    borderRadius: 5,
  },
  factors: {
    marginTop: 14,
    rowGap: 8,
  },
  factorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  factorLabel: {
    flex: 1.3,
    fontSize: 11,
    color: TextPrimary,
    marginRight: 8,
  },
  factorTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
    marginRight: 8,
  },
  factorFill: {
    height: 6,
    borderRadius: 3,
  },
  factorPoints: {
    fontSize: 10,
    fontWeight: '700',
  },
  rarityDescription: {
    marginTop: 12,
    fontSize: 11,
    lineHeight: 15,
    color: TextSecondary,
  },
});
