// Ported 1:1 from the original Kotlin component (ui/components/DailyRewardDialog.kt)
//
// android.widget.Toast -> GemViewModel.pushToast (unified in-app toast overlay)

import { MaterialIcons } from '@expo/vector-icons';
import React, { memo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useGemViewModel } from '../GemViewModel';
import {
  EmeraldContainer,
  EmeraldGreen,
  GoldAccent,
  GoldContainer,
  NavyPrimary,
  TextPrimary,
  TextSecondary,
} from '../../theme/colors';
import { CenteredDialog } from './Dialog';

interface DailyRewardDialogProps {
  visible: boolean;
  streakCount: number;
  pointsBalance: number;
  isClaimedToday: boolean;
  onClaimReward: () => void;
  onDismiss: () => void;
}

const DAY_REWARDS = [
  ['Day 1', '+50 pts'],
  ['Day 2', '+100 pts'],
  ['Day 3', '🔥 Mystery Gem'],
  ['Day 4', '+200 pts'],
  ['Day 5', '💎 VIP Pass'],
  ['Day 6', '+350 pts'],
  ['Day 7', '👑 Royal Vault'],
];

export default memo(function DailyRewardDialog({
  visible,
  streakCount,
  pointsBalance,
  isClaimedToday,
  onClaimReward,
  onDismiss,
}: DailyRewardDialogProps) {
  const { pushToast } = useGemViewModel();
  const [isJustClaimed, setIsJustClaimed] = useState(false);

  return (
    <CenteredDialog visible={visible} onDismiss={onDismiss}>
      <ScrollView style={styles.scroll}>
        <View style={styles.content}>
          {/* Header with streak badge */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.flameCircle}>
                <MaterialIcons name="local-fire-department" size={24} color="#FF6F00" />
              </View>
              <View>
                <Text style={styles.headerTitle}>Daily Discovery Streak</Text>
                <Text style={styles.headerStreak}>{streakCount} Day Streak Active 🔥</Text>
              </View>
            </View>
            <Pressable onPress={onDismiss} accessibilityLabel="Close">
              <MaterialIcons name="close" size={24} color={NavyPrimary} />
            </Pressable>
          </View>

          <View style={styles.divider} />

          {/* Hero Banner */}
          <View style={styles.heroBanner}>
            <MaterialIcons name="card-giftcard" size={42} color={GoldAccent} />
            <View style={styles.heroTextWrap}>
              <Text style={styles.heroLabel}>Vault Loyalty Balance</Text>
              <Text style={styles.heroBalance}>{pointsBalance} Lumina Gem Credits</Text>
              <Text style={styles.heroHint}>
                Redeemable for escrow discounts &amp; VIP appraisal passes.
              </Text>
            </View>
          </View>

          <Text style={styles.calendarTitle}>7-DAY GEM DISCOVERY REWARD CALENDAR</Text>

          {/* 7-Day Streak Calendar Row */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.calendarRow}>
            <View style={styles.calendarContent}>
              {DAY_REWARDS.map(([day, reward], index) => {
                const dayNumber = index + 1;
                const isPast = dayNumber < streakCount;
                const isToday = dayNumber === streakCount;
                return (
                  <View
                    key={day}
                    style={[
                      styles.dayCell,
                      {
                        backgroundColor: isToday
                          ? NavyPrimary
                          : isPast
                          ? EmeraldContainer
                          : '#F1F5F9',
                        borderWidth: isToday ? 1 : 0,
                        borderColor: GoldAccent,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayLabel,
                        { color: isToday ? '#FFFFFF' : TextSecondary },
                      ]}
                    >
                      {day}
                    </Text>
                    <MaterialIcons
                      name={isPast ? 'check-circle' : 'diamond'}
                      size={20}
                      color={isToday ? GoldAccent : isPast ? EmeraldGreen : '#9E9E9E'}
                    />
                    <Text
                      style={[
                        styles.dayReward,
                        { color: isToday ? '#FFFFFF' : TextPrimary },
                      ]}
                    >
                      {reward}
                    </Text>
                  </View>
                );
              })}
            </View>
          </ScrollView>

          {isClaimedToday || isJustClaimed ? (
            <>
              <View style={styles.claimedBox}>
                <MaterialIcons name="check-circle" size={20} color={EmeraldGreen} />
                <Text style={styles.claimedText}>
                  Today's Bonus Claimed! Return in 14h 22m for Day {streakCount + 1}
                </Text>
              </View>

              <Pressable style={styles.closeButton} onPress={onDismiss}>
                <Text style={styles.closeButtonText}>Close Retention Portal</Text>
              </Pressable>
            </>
          ) : (
            <Pressable
              style={styles.claimButton}
              onPress={() => {
                setIsJustClaimed(true);
                onClaimReward();
                pushToast("✨ Claimed Today's Discovery Reward! +100 Lumina Credits");
              }}
            >
              <MaterialIcons name="star" size={20} color={GoldAccent} />
              <Text style={styles.claimButtonText}>
                Claim Day {streakCount} Daily Reward (+100 Pts)
              </Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </CenteredDialog>
  );
});

const styles = StyleSheet.create({
  scroll: {
    maxHeight: '92%',
  },
  content: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flameCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,111,0,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: NavyPrimary,
  },
  headerStreak: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FF6F00',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(211,211,211,0.4)',
    marginVertical: 12,
  },
  heroBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: GoldContainer,
    borderRadius: 16,
    padding: 16,
  },
  heroTextWrap: {
    flex: 1,
    marginLeft: 12,
  },
  heroLabel: {
    fontSize: 11,
    color: TextSecondary,
    fontWeight: '600',
  },
  heroBalance: {
    fontSize: 16,
    fontWeight: '800',
    color: NavyPrimary,
  },
  heroHint: {
    fontSize: 11,
    color: TextSecondary,
  },
  calendarTitle: {
    marginTop: 16,
    fontSize: 11,
    fontWeight: '700',
    color: TextSecondary,
    alignSelf: 'flex-start',
  },
  calendarRow: {
    marginTop: 10,
  },
  calendarContent: {
    flexDirection: 'row',
    columnGap: 8,
  },
  dayCell: {
    width: 72,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  dayLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  dayReward: {
    marginTop: 4,
    fontSize: 9,
    fontWeight: '800',
    textAlign: 'center',
  },
  claimedBox: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: EmeraldContainer,
    borderRadius: 12,
    padding: 12,
  },
  claimedText: {
    marginLeft: 8,
    fontSize: 12,
    fontWeight: '700',
    color: EmeraldGreen,
    flex: 1,
  },
  closeButton: {
    marginTop: 12,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C3C6D4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    color: TextSecondary,
  },
  claimButton: {
    marginTop: 20,
    height: 52,
    backgroundColor: NavyPrimary,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: 8,
  },
  claimButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
