// Ported 1:1 from the original Kotlin screen (ui/screens/SavedGemsScreen.kt)

import { MaterialIcons } from '@expo/vector-icons';
import React, { memo } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Gemstone } from '../../model/Gemstone';
import { SerifFont } from '../../theme';
import {
  EmeraldContainer,
  EmeraldGreen,
  FieldBackground,
  NavyPrimary,
  PassRed,
  TextPrimary,
  TextSecondary,
} from '../../theme/colors';
import { fmtMoney } from '../../util/format';
import { CompactRarityBadge } from '../components/RarityBadge';
import ProgressiveGemImage from '../components/ProgressiveGemImage';

interface SavedGemsScreenProps {
  savedGems: Gemstone[];
  onOpenDetail: (gem: Gemstone) => void;
  onBuy: (gem: Gemstone) => void;
  onRemoveSaved: (gem: Gemstone) => void;
}

export default function SavedGemsScreen({
  savedGems,
  onOpenDetail,
  onBuy,
  onRemoveSaved,
}: SavedGemsScreenProps) {
  const totalWishlistValue = savedGems.reduce((sum, gem) => sum + gem.price, 0);
  const totalCarats = savedGems.reduce((sum, gem) => sum + gem.carat, 0);

  return (
    <View style={styles.root}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>My Favorites</Text>
          <Text style={styles.subtitle}>{savedGems.length} Gemstones Saved in Wishlist</Text>
        </View>

        <View style={styles.wishlistChip}>
          <MaterialIcons name="favorite" size={16} color={EmeraldGreen} />
          <Text style={styles.wishlistChipText}>Wishlist Active</Text>
        </View>
      </View>

      {savedGems.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={styles.emptyIcon}>
            <MaterialIcons name="favorite" size={44} color={EmeraldGreen} />
          </View>
          <Text style={styles.emptyTitle}>Your Wishlist is Empty</Text>
          <Text style={styles.emptyText}>
            Swipe right on gemstone cards in the deck, or click the heart icon on any card in the
            catalog to add gemstones to your personal favorites collection.
          </Text>
        </View>
      ) : (
        <FlatList
          data={savedGems}
          keyExtractor={(gem) => gem.id}
          ListHeaderComponent={
            <View style={styles.summaryCard}>
              <View>
                <Text style={styles.summaryLabel}>Total Wishlist Valuation</Text>
                <Text style={styles.summaryValue}>${fmtMoney(totalWishlistValue)}</Text>
              </View>
              <View style={styles.summaryRight}>
                <Text style={styles.summaryLabel}>Total Carat Mass</Text>
                <Text style={styles.summaryCarats}>{totalCarats.toFixed(2)} ct</Text>
              </View>
            </View>
          }
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={7}
          updateCellsBatchingPeriod={50}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item: gem }) => (
            <SavedGemItemCard
              gem={gem}
              onOpenDetail={() => onOpenDetail(gem)}
              onBuy={() => onBuy(gem)}
              onRemove={() => onRemoveSaved(gem)}
            />
          )}
        />
      )}
    </View>
  );
}

const SavedGemItemCard = memo(function SavedGemItemCard({
  gem,
  onOpenDetail,
  onBuy,
  onRemove,
}: {
  gem: Gemstone;
  onOpenDetail: () => void;
  onBuy: () => void;
  onRemove: () => void;
}) {
  return (
    <Pressable style={styles.itemCard} onPress={onOpenDetail}>
      <View style={styles.itemThumb}>
        <ProgressiveGemImage gem={gem} />
      </View>

      <View style={styles.itemDetails}>
        <Text style={styles.itemName} numberOfLines={1}>
          {gem.name}
        </Text>
        <Text style={styles.itemMeta}>
          {gem.carat} ct  •  Clarity: {gem.clarity}  •  {gem.colorGrade}
        </Text>

        <View style={styles.itemPriceRow}>
          <Text style={styles.itemPrice}>${fmtMoney(gem.price)}</Text>
          <CompactRarityBadge gem={gem} />
        </View>
      </View>

      <View style={styles.itemActions}>
        <Pressable onPress={onRemove} hitSlop={8}>
          <MaterialIcons name="delete-outline" size={22} color={PassRed} />
        </Pressable>

        <Pressable style={styles.buyButton} onPress={onBuy}>
          <MaterialIcons name="shopping-bag" size={14} color="#FFFFFF" />
          <Text style={styles.buyButtonText}>Buy</Text>
        </Pressable>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F7F9FB',
  },
  headerRow: {
    paddingHorizontal: 16,
    paddingTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontFamily: SerifFont,
    fontSize: 24,
    fontWeight: '700',
    color: NavyPrimary,
  },
  subtitle: {
    marginTop: 2,
    fontSize: 13,
    color: TextSecondary,
  },
  wishlistChip: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 6,
    backgroundColor: EmeraldContainer,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  wishlistChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: EmeraldGreen,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyIcon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: EmeraldContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    marginTop: 20,
    fontFamily: SerifFont,
    fontSize: 20,
    fontWeight: '700',
    color: NavyPrimary,
  },
  emptyText: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 19,
    color: TextSecondary,
    textAlign: 'center',
  },
  listContent: {
    padding: 16,
  },
  summaryCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: NavyPrimary,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  summaryLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '600',
  },
  summaryValue: {
    marginTop: 2,
    fontFamily: SerifFont,
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  summaryRight: {
    alignItems: 'flex-end',
  },
  summaryCarats: {
    marginTop: 2,
    fontSize: 15,
    fontWeight: '700',
    color: '#FFF8E1',
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 12,
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#003178',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  itemThumb: {
    width: 80,
    height: 80,
    borderRadius: 14,
    backgroundColor: FieldBackground,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  itemDetails: {
    flex: 1,
    marginLeft: 14,
  },
  itemName: {
    fontFamily: SerifFont,
    fontSize: 15,
    fontWeight: '700',
    color: TextPrimary,
  },
  itemMeta: {
    marginTop: 2,
    fontSize: 11,
    color: TextSecondary,
  },
  itemPriceRow: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 8,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '800',
    color: NavyPrimary,
  },
  itemActions: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginLeft: 8,
    gap: 8,
  },
  buyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 4,
    backgroundColor: NavyPrimary,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  buyButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
