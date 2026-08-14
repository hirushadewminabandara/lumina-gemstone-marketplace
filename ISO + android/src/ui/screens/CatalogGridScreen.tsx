// Ported 1:1 from the original Kotlin screen (ui/screens/CatalogGridScreen.kt)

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
  EmeraldGreen,
  FieldBackground,
  LightBlueContainer,
  NavyPrimary,
  TextPrimary,
  TextSecondary,
} from '../../theme/colors';
import { fmtMoney } from '../../util/format';
import { CompactRarityBadge } from '../components/RarityBadge';
import ProgressiveGemImage from '../components/ProgressiveGemImage';

interface CatalogGridScreenProps {
  gems: Gemstone[];
  savedGemIds: Set<string>;
  onOpenDetail: (gem: Gemstone) => void;
  onToggleSave: (gem: Gemstone) => void;
}

export default function CatalogGridScreen({
  gems,
  savedGemIds,
  onOpenDetail,
  onToggleSave,
}: CatalogGridScreenProps) {
  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.title}>Gemstone Gallery</Text>
        <Text style={styles.subtitle}>Explore {gems.length} certified investment-grade gemstones</Text>
      </View>

      <FlatList
        data={gems}
        keyExtractor={(gem) => gem.id}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        contentContainerStyle={styles.gridContent}
        showsVerticalScrollIndicator={false}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={7}
        updateCellsBatchingPeriod={50}
        renderItem={({ item: gem }) => {
          const isSaved = savedGemIds.has(gem.id);
          return (
            <CatalogGemCard
              gem={gem}
              isSaved={isSaved}
              onOpenDetail={() => onOpenDetail(gem)}
              onToggleSave={() => onToggleSave(gem)}
            />
          );
        }}
      />
    </View>
  );
}

const CatalogGemCard = memo(function CatalogGemCard({
  gem,
  isSaved,
  onOpenDetail,
  onToggleSave,
}: {
  gem: Gemstone;
  isSaved: boolean;
  onOpenDetail: () => void;
  onToggleSave: () => void;
}) {
  return (
    <Pressable style={styles.card} onPress={onOpenDetail}>
      {/* Top Image */}
      <View style={styles.imageFrame}>
        <ProgressiveGemImage gem={gem} />

        <View style={styles.rarityBadge}>
          <CompactRarityBadge gem={gem} />
        </View>

        <Pressable
          style={styles.saveButton}
          onPress={onToggleSave}
          hitSlop={6}
        >
          <MaterialIcons
            name={isSaved ? 'favorite' : 'favorite-border'}
            size={18}
            color={isSaved ? EmeraldGreen : TextSecondary}
          />
        </Pressable>
      </View>

      <Text style={styles.gemName} numberOfLines={1}>
        {gem.name}
      </Text>
      <Text style={styles.gemMeta}>
        {gem.carat} ct • {gem.clarity}
      </Text>

      <View style={styles.priceRow}>
        <Text style={styles.price}>${fmtMoney(gem.price)}</Text>
        <View style={styles.certTypeChip}>
          <Text style={styles.certTypeText}>{gem.certType}</Text>
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F7F9FB',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 4,
  },
  title: {
    fontFamily: SerifFont,
    fontSize: 24,
    fontWeight: '700',
    color: NavyPrimary,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 13,
    color: TextSecondary,
  },
  gridContent: {
    padding: 12,
    paddingBottom: 24,
  },
  gridRow: {
    columnGap: 12,
  },
  card: {
    flex: 1,
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 10,
    elevation: 3,
    shadowColor: '#003178',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  imageFrame: {
    height: 130,
    borderRadius: 14,
    backgroundColor: FieldBackground,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  rarityBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
  },
  saveButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 8,
    padding: 6,
  },
  gemName: {
    marginTop: 10,
    fontFamily: SerifFont,
    fontSize: 15,
    fontWeight: '700',
    color: TextPrimary,
  },
  gemMeta: {
    marginTop: 2,
    fontSize: 11,
    color: TextSecondary,
  },
  priceRow: {
    marginTop: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 14,
    fontWeight: '800',
    color: NavyPrimary,
  },
  certTypeChip: {
    backgroundColor: LightBlueContainer,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  certTypeText: {
    fontSize: 10,
    fontWeight: '700',
    color: NavyPrimary,
  },
});
