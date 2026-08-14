// Ported 1:1 from the original Kotlin screen (ui/screens/ProfileScreen.kt)

import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Gemstone } from '../../model/Gemstone';
import { ProfileType } from '../../model/ProfileType';
import { SerifFont } from '../../theme';
import {
  EmeraldContainer,
  EmeraldGreen,
  GoldAccent,
  GoldContainer,
  LightBlueContainer,
  NavyPrimary,
  PassRed,
  TextPrimary,
  TextSecondary,
} from '../../theme/colors';
import { fmtMoney } from '../../util/format';

interface ProfileScreenProps {
  profileType: ProfileType;
  userName: string;
  userEmail: string;
  isGuest: boolean;
  sellerBusinessName: string;
  purchasedGems: Gemstone[];
  certificatesCount: number;
  savedCount: number;
  sellerListedGems: Gemstone[];
  dailyStreakCount: number;
  pointsBalance: number;
  isClaimedToday: boolean;
  onOpenDailyReward: () => void;
  onToggleProfileType: (type: ProfileType) => void;
  onOpenAddGemDialog: () => void;
  onRemoveSellerGem: (gem: Gemstone) => void;
  onOpenDetail: (gem: Gemstone) => void;
  onSignOut: () => void;
}

export default function ProfileScreen({
  profileType,
  userName,
  userEmail,
  isGuest,
  sellerBusinessName,
  purchasedGems,
  certificatesCount,
  savedCount,
  sellerListedGems,
  dailyStreakCount,
  pointsBalance,
  isClaimedToday,
  onOpenDailyReward,
  onToggleProfileType,
  onOpenAddGemDialog,
  onRemoveSellerGem,
  onOpenDetail,
  onSignOut,
}: ProfileScreenProps) {
  const totalBuyerPortfolio = purchasedGems.reduce((sum, gem) => sum + gem.price, 0);
  const totalSellerInventory = sellerListedGems.reduce((sum, gem) => sum + gem.price, 0);

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Profile Type Switcher Tabs (Buyer vs Seller) */}
      <View style={styles.tabTrack}>
        <Pressable
          style={[styles.tab, profileType === ProfileType.BUYER && styles.tabActive]}
          onPress={() => onToggleProfileType(ProfileType.BUYER)}
        >
          <MaterialIcons
            name="person"
            size={18}
            color={profileType === ProfileType.BUYER ? '#FFFFFF' : TextSecondary}
          />
          <Text style={[styles.tabText, profileType === ProfileType.BUYER && styles.tabTextActive]}>
            Buyer Profile
          </Text>
        </Pressable>

        <Pressable
          style={[styles.tab, profileType === ProfileType.SELLER && styles.tabActive]}
          onPress={() => onToggleProfileType(ProfileType.SELLER)}
        >
          <MaterialIcons
            name="storefront"
            size={18}
            color={profileType === ProfileType.SELLER ? '#FFFFFF' : TextSecondary}
          />
          <Text style={[styles.tabText, profileType === ProfileType.SELLER && styles.tabTextActive]}>
            Seller Profile
          </Text>
        </Pressable>
      </View>

      {/* User Profile Header */}
      <View style={styles.userHeader}>
        <View style={styles.avatar}>
          <MaterialIcons
            name={profileType === ProfileType.BUYER ? 'account-circle' : 'storefront'}
            size={44}
            color={NavyPrimary}
          />
        </View>

        <View style={styles.userTextWrap}>
          <Text style={styles.userName}>
            {profileType === ProfileType.BUYER ? userName : sellerBusinessName}
          </Text>
          {userEmail.length > 0 && <Text style={styles.userEmail}>{userEmail}</Text>}
          <View style={styles.verifiedRow}>
            <MaterialIcons name="verified" size={14} color={EmeraldGreen} />
            <Text style={styles.verifiedText}>
              {isGuest
                ? 'Guest • sign in to purchase & sync'
                : profileType === ProfileType.BUYER
                  ? 'Verified Collector'
                  : 'Seller Dealer Account'}
            </Text>
          </View>
        </View>

        <Pressable style={styles.signOutButton} onPress={onSignOut} hitSlop={6}>
          <MaterialIcons name="logout" size={20} color={PassRed} />
        </Pressable>
      </View>

      {/* Daily Discovery Streak & Loyalty Rewards Card */}
      <Pressable style={styles.streakCard} onPress={onOpenDailyReward}>
        <View style={styles.streakLeft}>
          <View style={styles.streakIcon}>
            <MaterialIcons name="local-fire-department" size={26} color="#FF6F00" />
          </View>
          <View style={styles.streakTextWrap}>
            <View style={styles.streakTitleRow}>
              <Text style={styles.streakTitle}>Daily Discovery Streak</Text>
              <View style={styles.streakDaysChip}>
                <Text style={styles.streakDaysText}>{dailyStreakCount}d 🔥</Text>
              </View>
            </View>
            <Text style={styles.streakSubtitle}>
              {isClaimedToday
                ? `${pointsBalance} Lumina Gem Credits • Reward Claimed Today ✨`
                : `${pointsBalance} Credits • Tap to Claim Day ${dailyStreakCount} Bonus 🎁`}
            </Text>
          </View>
        </View>

        <View style={styles.claimChip}>
          <Text style={styles.claimChipText}>Claim</Text>
        </View>
      </Pressable>

      {/* CONDITIONAL DASHBOARD ACCORDING TO PROFILE TYPE */}
      {profileType === ProfileType.BUYER ? (
        <>
          {/* ================= BUYER PROFILE DASHBOARD ================= */}
          <View style={styles.dashboardCard}>
            <Text style={styles.dashboardLabel}>TOTAL BUYER PORTFOLIO VALUE</Text>
            <Text style={styles.dashboardValue}>${fmtMoney(totalBuyerPortfolio)}</Text>

            <View style={styles.dashboardDivider} />

            <View style={styles.dashboardStats}>
              <View>
                <Text style={styles.dashboardStatLabel}>ACQUIRED GEMS</Text>
                <Text style={styles.dashboardStatValue}>{purchasedGems.length} Gems</Text>
              </View>
              <View>
                <Text style={styles.dashboardStatLabel}>SAVED IN VAULT</Text>
                <Text style={styles.dashboardStatValue}>{savedCount} Gems</Text>
              </View>
              <View>
                <Text style={styles.dashboardStatLabel}>CERTIFICATES</Text>
                <Text style={[styles.dashboardStatValue, styles.goldStatValue]}>
                  {certificatesCount} Issued
                </Text>
              </View>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Acquired Gemstones Vault</Text>

          {purchasedGems.length === 0 ? (
            <View style={styles.emptyCard}>
              <MaterialIcons name="shopping-bag" size={48} color="rgba(0,49,120,0.4)" />
              <Text style={styles.emptyTitle}>No Purchased Gemstones Yet</Text>
              <Text style={styles.emptyText}>
                Swipe up on any gemstone card or tap Buy to purchase and store it securely in your
                private vault.
              </Text>
            </View>
          ) : (
            <View style={styles.listWrap}>
              {purchasedGems.map((gem) => (
                <PurchasedGemRow key={gem.id} gem={gem} onPress={() => onOpenDetail(gem)} />
              ))}
            </View>
          )}
        </>
      ) : (
        <>
          {/* ================= SELLER PROFILE DASHBOARD ================= */}
          <View style={styles.dashboardCard}>
            <Text style={styles.dashboardLabel}>DEALER ACTIVE INVENTORY VALUE</Text>
            <Text style={styles.dashboardValue}>${fmtMoney(totalSellerInventory)}</Text>

            <View style={styles.dashboardDivider} />

            <View style={styles.dashboardStats}>
              <View>
                <Text style={styles.dashboardStatLabel}>ACTIVE LISTINGS</Text>
                <Text style={styles.dashboardStatValue}>{sellerListedGems.length} Gems</Text>
              </View>
              <View>
                <Text style={styles.dashboardStatLabel}>PAYMENTS</Text>
                <Text style={[styles.dashboardStatValue, styles.emeraldStatValue]}>
                  Stripe Secure
                </Text>
              </View>
              <View>
                <Text style={styles.dashboardStatLabel}>DEALER RATING</Text>
                <Text style={[styles.dashboardStatValue, styles.goldStatValue]}>5.0 ★★★★★</Text>
              </View>
            </View>
          </View>

          {/* Primary Seller Action: List New Gemstone */}
          <Pressable style={styles.listGemButton} onPress={onOpenAddGemDialog}>
            <MaterialIcons name="add" size={20} color="#FFFFFF" />
            <Text style={styles.listGemButtonText}>List New Gemstone for Sale</Text>
          </Pressable>

          <Text style={styles.sectionTitle}>
            Dealer Active Listings ({sellerListedGems.length})
          </Text>

          {sellerListedGems.length === 0 ? (
            <View style={styles.emptyCard}>
              <MaterialIcons name="storefront" size={48} color="rgba(0,49,120,0.4)" />
              <Text style={styles.emptyTitle}>No Active Dealer Listings</Text>
              <Text style={styles.emptyText}>
                Click the button above to list multiple gemstones with carat, clarity, price, and
                lab certificate details.
              </Text>
            </View>
          ) : (
            <View style={styles.listWrap}>
              {sellerListedGems.map((gem) => (
                <View key={gem.id} style={styles.listedGemRow}>
                  <MaterialIcons name="diamond" size={32} color={NavyPrimary} />
                  <View style={styles.listedGemTextWrap}>
                    <Text style={styles.listedGemName}>{gem.name}</Text>
                    <Text style={styles.listedGemMeta}>
                      {gem.carat} ct • {gem.clarity} • {gem.certType} #{gem.certificateNumber}
                    </Text>
                    <Text style={styles.listedGemPrice}>${fmtMoney(gem.price)}</Text>
                  </View>
                  <Pressable onPress={() => onRemoveSellerGem(gem)} hitSlop={8}>
                    <MaterialIcons name="delete-outline" size={22} color={PassRed} />
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </>
      )}

      {/* Account & Security Footer */}
      <View style={styles.securityCard}>
        <MaterialIcons name="security" size={32} color={EmeraldGreen} />
        <View style={styles.securityTextWrap}>
          <Text style={styles.securityTitle}>Your Vault Is Secured</Text>
          <Text style={styles.securityText}>
            Sign in with Supabase (protected by row-level security) and pay through Stripe
            Checkout. Purchased gems and certificates are stored on your account.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

function PurchasedGemRow({ gem, onPress }: { gem: Gemstone; onPress: () => void }) {
  return (
    <Pressable style={styles.purchasedRow} onPress={onPress}>
      <MaterialIcons name="diamond" size={32} color={NavyPrimary} />
      <View style={styles.purchasedTextWrap}>
        <Text style={styles.purchasedName}>{gem.name}</Text>
        <Text style={styles.purchasedMeta}>
          {gem.carat} ct • {gem.clarity} • {gem.certType} #{gem.certificateNumber}
        </Text>
      </View>
      <Text style={styles.purchasedPrice}>${fmtMoney(gem.price)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F7F9FB',
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  tabTrack: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 16,
    padding: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: 6,
    paddingVertical: 10,
    borderRadius: 12,
  },
  tabActive: {
    backgroundColor: NavyPrimary,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '700',
    color: TextSecondary,
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  userHeader: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: LightBlueContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userTextWrap: {
    marginLeft: 16,
    flex: 1,
  },
  userName: {
    fontFamily: SerifFont,
    fontSize: 19,
    fontWeight: '700',
    color: NavyPrimary,
  },
  userEmail: {
    marginTop: 2,
    fontSize: 12,
    color: TextSecondary,
  },
  verifiedRow: {
    marginTop: 2,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 4,
  },
  verifiedText: {
    fontSize: 11,
    color: EmeraldGreen,
    fontWeight: '700',
  },
  signOutButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  streakCard: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: GoldContainer,
    borderWidth: 1,
    borderColor: GoldAccent,
    borderRadius: 18,
    padding: 16,
  },
  streakLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  streakIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(255,111,0,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakTextWrap: {
    flex: 1,
    marginLeft: 12,
  },
  streakTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 6,
  },
  streakTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: NavyPrimary,
  },
  streakDaysChip: {
    backgroundColor: '#FF6F00',
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  streakDaysText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  streakSubtitle: {
    marginTop: 2,
    fontSize: 11,
    color: TextSecondary,
  },
  claimChip: {
    backgroundColor: NavyPrimary,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  claimChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  dashboardCard: {
    marginTop: 20,
    backgroundColor: NavyPrimary,
    borderRadius: 20,
    padding: 20,
  },
  dashboardLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.8)',
    letterSpacing: 1.2,
    fontWeight: '700',
  },
  dashboardValue: {
    marginTop: 6,
    fontFamily: SerifFont,
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  dashboardDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginVertical: 16,
  },
  dashboardStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dashboardStatLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '600',
  },
  dashboardStatValue: {
    marginTop: 2,
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  goldStatValue: {
    color: GoldAccent,
  },
  emeraldStatValue: {
    color: EmeraldGreen,
  },
  sectionTitle: {
    marginTop: 24,
    fontFamily: SerifFont,
    fontSize: 19,
    fontWeight: '700',
    color: NavyPrimary,
  },
  emptyCard: {
    marginTop: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  emptyTitle: {
    marginTop: 12,
    fontSize: 15,
    fontWeight: '700',
    color: NavyPrimary,
  },
  emptyText: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 18,
    color: TextSecondary,
    textAlign: 'center',
  },
  listWrap: {
    marginTop: 12,
  },
  purchasedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
  },
  purchasedTextWrap: {
    flex: 1,
    marginLeft: 12,
  },
  purchasedName: {
    fontSize: 15,
    fontWeight: '700',
    color: TextPrimary,
  },
  purchasedMeta: {
    marginTop: 2,
    fontSize: 11,
    color: TextSecondary,
  },
  purchasedPrice: {
    fontSize: 13,
    fontWeight: '800',
    color: NavyPrimary,
  },
  listGemButton: {
    marginTop: 20,
    height: 52,
    borderRadius: 16,
    backgroundColor: EmeraldGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: 8,
  },
  listGemButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  listedGemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
  },
  listedGemTextWrap: {
    flex: 1,
    marginLeft: 12,
  },
  listedGemName: {
    fontSize: 15,
    fontWeight: '700',
    color: TextPrimary,
  },
  listedGemMeta: {
    marginTop: 2,
    fontSize: 11,
    color: TextSecondary,
  },
  listedGemPrice: {
    marginTop: 2,
    fontSize: 13,
    fontWeight: '800',
    color: NavyPrimary,
  },
  securityCard: {
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: EmeraldContainer,
    borderRadius: 16,
    padding: 16,
  },
  securityTextWrap: {
    flex: 1,
    marginLeft: 12,
  },
  securityTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: EmeraldGreen,
  },
  securityText: {
    marginTop: 2,
    fontSize: 11,
    lineHeight: 16,
    color: TextSecondary,
  },
});
