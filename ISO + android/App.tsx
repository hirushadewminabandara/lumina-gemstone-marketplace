// Ported 1:1 from the original Kotlin activity (MainActivity.kt -> LuminaMainApp)
// NavigationBar -> custom bottom tab bar; Scaffold topBar -> custom header.

import { MaterialIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { GemViewModelProvider, useGemViewModel } from './src/ui/GemViewModel';
import { SerifFont } from './src/theme';
import {
  EmeraldContainer,
  EmeraldGreen,
  LightBlueContainer,
  NavyPrimary,
  TextSecondary,
} from './src/theme/colors';
import AddGemDialog from './src/ui/components/AddGemDialog';
import BuyConfirmationDialog from './src/ui/components/BuyConfirmationDialog';
import DailyRewardDialog from './src/ui/components/DailyRewardDialog';
import FilterBar from './src/ui/components/FilterBar';
import GemDetailSheet from './src/ui/components/GemDetailSheet';
import SwipeDeck from './src/ui/components/SwipeDeck';
import Toast from './src/ui/components/Toast';
import CatalogGridScreen from './src/ui/screens/CatalogGridScreen';
import HowToUseScreen from './src/ui/screens/HowToUseScreen';
import LoginScreen from './src/ui/screens/LoginScreen';
import ProfileScreen from './src/ui/screens/ProfileScreen';
import SavedGemsScreen from './src/ui/screens/SavedGemsScreen';

const TABS = ['Swipe Deck', 'My Favorites', 'Gallery', 'Portfolio'] as const;

function LuminaMainApp() {
  const viewModel = useGemViewModel();
  const [selectedTab, setSelectedTab] = useState(0);
  const [showAddGemDialog, setShowAddGemDialog] = useState(false);

  const savedGemsList = useMemo(
    () => viewModel.allGems.filter((gem) => viewModel.savedGemIds.has(gem.id)),
    [viewModel.allGems, viewModel.savedGemIds]
  );

  const openAddGemDialog = useCallback(() => setShowAddGemDialog(true), []);
  const closeAddGemDialog = useCallback(() => setShowAddGemDialog(false), []);

  if (!viewModel.isLoggedIn) {
    return <LoginScreen />;
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* Top Header Bar */}
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <MaterialIcons name="diamond" size={22} color={NavyPrimary} />
          <Text style={styles.brandText}>L U M I N A</Text>
        </View>

        <View style={styles.topBarActions}>
          <Pressable onPress={viewModel.openHowToUse} hitSlop={8}>
            <MaterialIcons name="help-outline" size={24} color={NavyPrimary} />
          </Pressable>
          <Pressable onPress={() => setSelectedTab(3)} hitSlop={8}>
            <MaterialIcons name="account-circle" size={24} color={NavyPrimary} />
          </Pressable>
        </View>
      </View>

      {/* FilterBar Component */}
      <FilterBar
        filterState={viewModel.filterState}
        matchCount={viewModel.filteredGems.length}
        onFilterChange={viewModel.updateFilter}
        onToggleExpand={viewModel.toggleFilterExpanded}
        onReset={viewModel.resetFilters}
      />

      {/* Tab Content */}
      <View style={styles.content}>
        {selectedTab === 0 && (
          <SwipeDeck
            gems={viewModel.filteredGems}
            currentIndex={viewModel.currentCardIndex}
            onSwipeRight={viewModel.onSwipeRight}
            onSwipeLeft={viewModel.onSwipeLeft}
            onSwipeUp={viewModel.onSwipeUp}
            onSwipeDown={viewModel.onSwipeDown}
            onResetDeck={viewModel.resetCardDeck}
          />
        )}

        {selectedTab === 1 && (
          <SavedGemsScreen
            savedGems={savedGemsList}
            onOpenDetail={viewModel.openDetail}
            onBuy={viewModel.openBuyDialog}
            onRemoveSaved={viewModel.toggleSaved}
          />
        )}

        {selectedTab === 2 && (
          <CatalogGridScreen
            gems={viewModel.filteredGems}
            savedGemIds={viewModel.savedGemIds}
            onOpenDetail={viewModel.openDetail}
            onToggleSave={viewModel.toggleSaved}
          />
        )}

        {selectedTab === 3 && (
          <ProfileScreen
            profileType={viewModel.profileType}
            userName={viewModel.userName}
            userEmail={viewModel.userEmail}
            isGuest={viewModel.isGuest}
            sellerBusinessName={viewModel.sellerBusinessName}
            purchasedGems={viewModel.purchasedGems}
            certificatesCount={viewModel.certificates.length}
            savedCount={viewModel.savedGemIds.size}
            sellerListedGems={viewModel.sellerListedGems}
            dailyStreakCount={viewModel.dailyStreakCount}
            pointsBalance={viewModel.pointsBalance}
            isClaimedToday={viewModel.isClaimedToday}
            onOpenDailyReward={viewModel.openDailyReward}
            onToggleProfileType={viewModel.setProfileType}
            onOpenAddGemDialog={openAddGemDialog}
            onRemoveSellerGem={viewModel.removeSellerGem}
            onOpenDetail={viewModel.openDetail}
            onSignOut={viewModel.logout}
          />
        )}
      </View>

      {/* Bottom Tab Bar */}
      <View style={styles.bottomBar}>
        {TABS.map((label, index) => {
          const selected = selectedTab === index;
          let icon: string;
          let color = index === 1 ? EmeraldGreen : NavyPrimary;
          if (index === 0) icon = 'diamond';
          else if (index === 1) icon = selected ? 'favorite' : 'favorite-border';
          else if (index === 2) icon = 'grid-view';
          else icon = selected ? 'person' : 'person-outline';

          const indicatorColor = index === 1 ? EmeraldContainer : LightBlueContainer;
          const tabLabel = index === 3
            ? viewModel.profileType === 'SELLER'
              ? 'Seller Dealer'
              : 'Portfolio'
            : label;

          return (
            <Pressable key={index} style={styles.tabItem} onPress={() => setSelectedTab(index)}>
              <View style={[styles.tabIndicator, selected && { backgroundColor: indicatorColor }]}>
                {index === 1 && viewModel.savedGemIds.size > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{viewModel.savedGemIds.size}</Text>
                  </View>
                )}
                <MaterialIcons name={icon as any} size={24} color={selected ? color : TextSecondary} />
              </View>
              <Text style={[styles.tabLabel, selected && { color }]}>{tabLabel}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* Daily Retention Reward Dialog */}
      <DailyRewardDialog
        visible={viewModel.showDailyRewardDialog}
        streakCount={viewModel.dailyStreakCount}
        pointsBalance={viewModel.pointsBalance}
        isClaimedToday={viewModel.isClaimedToday}
        onClaimReward={viewModel.claimDailyReward}
        onDismiss={viewModel.dismissDailyReward}
      />

      {/* "How to use this app" Onboarding Guide Dialog */}
      <HowToUseScreen
        visible={viewModel.showHowToUse}
        profileType={viewModel.profileType}
        onDismiss={viewModel.dismissHowToUse}
      />

      {/* Modal Details Sheet (Swiped Down or Clicked Details) */}
      <GemDetailSheet
        visible={viewModel.activeDetailGem != null}
        gem={viewModel.activeDetailGem}
        isSaved={viewModel.activeDetailGem != null && viewModel.savedGemIds.has(viewModel.activeDetailGem.id)}
        onDismiss={viewModel.closeDetail}
        onBuy={viewModel.openBuyDialog}
        onToggleSave={viewModel.toggleSaved}
      />

      {/* Buy Confirmation Dialog (Swiped Up or Clicked Buy) */}
      <BuyConfirmationDialog
        visible={viewModel.activeBuyGem != null}
        gem={viewModel.activeBuyGem}
        onDismiss={viewModel.closeBuyDialog}
        onConfirmPurchase={viewModel.confirmPurchase}
      />

      {/* Seller Listing Dialog (List New Gemstone) */}
      <AddGemDialog
        visible={showAddGemDialog}
        onDismiss={closeAddGemDialog}
        onSubmitGem={viewModel.listNewGemstoneBySeller}
      />

      {/* Toast (was android.widget.Toast) */}
      {viewModel.toastMessage != null && (
        <Toast message={viewModel.toastMessage} onHide={viewModel.clearToast} />
      )}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <GemViewModelProvider>
        <LuminaMainApp />
      </GemViewModelProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 8,
  },
  brandText: {
    fontFamily: SerifFont,
    fontSize: 19,
    fontWeight: '800',
    color: NavyPrimary,
    letterSpacing: 4,
  },
  topBarActions: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 16,
  },
  content: {
    flex: 1,
    backgroundColor: '#F7F9FB',
  },
  bottomBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#ECEEF0',
    paddingTop: 6,
    paddingBottom: 4,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
  },
  tabIndicator: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  tabLabel: {
    marginTop: 2,
    fontSize: 11,
    fontWeight: '700',
    color: TextSecondary,
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: EmeraldGreen,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    zIndex: 1,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
});
