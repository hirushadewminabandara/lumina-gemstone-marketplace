// Ported 1:1 from the original Kotlin component (ui/components/FilterBar.kt)
//
// Android-only tech replaced:
//  - Material3 FilterChip / Slider -> custom chips + @react-native-community/slider
//  - Compose FlowRow (Android API)  -> flexWrap rows

import { MaterialIcons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import React, { memo, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  ALL_CLARITY_GRADES,
  ALL_GEM_TYPES,
  COLOR_SWATCHES,
  FilterState,
} from '../../model/FilterState';
import {
  IceBlueAccent,
  LightBlueContainer,
  NavyPrimary,
  TextPrimary,
  TextSecondary,
} from '../../theme/colors';
import { fmtCarat, fmtMoney } from '../../util/format';

interface FilterBarProps {
  filterState: FilterState;
  matchCount: number;
  onFilterChange: (filter: FilterState) => void;
  onToggleExpand: () => void;
  onReset: () => void;
  style?: object;
}

export default memo(function FilterBar({
  filterState,
  matchCount,
  onFilterChange,
  onToggleExpand,
  onReset,
  style,
}: FilterBarProps) {
  // Sliders commit to the ViewModel only on release (onSlidingComplete).
  // During a drag only this bar re-renders instead of the entire app tree.
  const [localMaxPrice, setLocalMaxPrice] = useState(filterState.maxPrice);
  const [localMaxCarat, setLocalMaxCarat] = useState(filterState.maxCarat);

  useEffect(() => {
    setLocalMaxPrice(filterState.maxPrice);
  }, [filterState.maxPrice]);

  useEffect(() => {
    setLocalMaxCarat(filterState.maxCarat);
  }, [filterState.maxCarat]);

  const hasActiveFilters =
    filterState.selectedGemTypes.size > 0 ||
    filterState.maxPrice < 500000 ||
    filterState.maxCarat < 50 ||
    filterState.selectedClarityGrades.size > 0 ||
    filterState.selectedColors.size > 0;

  return (
    <View style={[styles.container, style]}>
      {/* Inline Top Bar: Gem Type Selector + Filter Toggle Button */}
      <View style={styles.topRow}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipsScroll}
          contentContainerStyle={styles.chipsContent}
        >
          {/* "All" chip */}
          <Chip
            label="All Gems"
            selected={filterState.selectedGemTypes.size === 0}
            onPress={() => onFilterChange({ ...filterState, selectedGemTypes: new Set() })}
            bold
            light
          />

          {ALL_GEM_TYPES.map((type) => {
            const isSelected = filterState.selectedGemTypes.has(type);
            return (
              <Chip
                key={type}
                label={type}
                selected={isSelected}
                onPress={() => {
                  const newTypes = new Set(filterState.selectedGemTypes);
                  if (isSelected) {
                    newTypes.delete(type);
                  } else {
                    newTypes.add(type);
                  }
                  onFilterChange({ ...filterState, selectedGemTypes: newTypes });
                }}
              />
            );
          })}
        </ScrollView>

        {/* Filter expand/collapse button */}
        <Pressable
          style={[
            styles.toggleButton,
            { backgroundColor: filterState.isExpanded ? LightBlueContainer : '#F2F4F6' },
          ]}
          onPress={onToggleExpand}
        >
          <MaterialIcons name="filter-list" size={18} color={NavyPrimary} />
          <MaterialIcons
            name={filterState.isExpanded ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
            size={18}
            color={NavyPrimary}
          />
        </Pressable>
      </View>

      {/* Results count sub-bar */}
      <View style={styles.resultRow}>
        <Text style={styles.matchCountText}>{matchCount} gemstones available</Text>
        {hasActiveFilters && (
          <Pressable onPress={onReset} style={styles.resetButton}>
            <MaterialIcons name="refresh" size={14} color={NavyPrimary} />
            <Text style={styles.resetText}>Reset Filters</Text>
          </Pressable>
        )}
      </View>

      {/* Expanded Inline Filter Panel */}
      {filterState.isExpanded && (
        <View style={styles.panel}>
          {/* Max Price Slider ($0 to $500,000+) */}
          <View>
            <View style={styles.sliderHeader}>
              <Text style={styles.sliderLabel}>MAX PRICE</Text>
              <Text style={styles.sliderValue}>
                {filterState.maxPrice >= 500000 ? '$500k+' : `$${fmtMoney(filterState.maxPrice)}`}
              </Text>
            </View>
            <Slider
              value={localMaxPrice}
              onValueChange={setLocalMaxPrice}
              onSlidingComplete={(it) => onFilterChange({ ...filterState, maxPrice: it })}
              minimumValue={1000}
              maximumValue={500000}
              step={1000}
              minimumTrackTintColor={NavyPrimary}
              maximumTrackTintColor={IceBlueAccent}
              thumbTintColor={NavyPrimary}
            />
          </View>

          {/* Carat Size Slider (0 to 50 ct) */}
          <View style={styles.sliderBlock}>
            <View style={styles.sliderHeader}>
              <Text style={styles.sliderLabel}>CARAT SIZE</Text>
              <Text style={styles.sliderValue}>Up to {fmtCarat(localMaxCarat)} ct</Text>
            </View>
            <Slider
              value={localMaxCarat}
              onValueChange={setLocalMaxCarat}
              onSlidingComplete={(it) => onFilterChange({ ...filterState, maxCarat: it })}
              minimumValue={0.5}
              maximumValue={50}
              step={0.1}
              minimumTrackTintColor={NavyPrimary}
              maximumTrackTintColor={IceBlueAccent}
              thumbTintColor={NavyPrimary}
            />
          </View>

          {/* Clarity Grade Selector */}
          <Text style={styles.sectionLabel}>CLARITY GRADE</Text>
          <View style={styles.clarityWrap}>
            {ALL_CLARITY_GRADES.map((grade) => {
              const isSelected = filterState.selectedClarityGrades.has(grade);
              return (
                <Pressable
                  key={grade}
                  style={[
                    styles.clarityChip,
                    { backgroundColor: isSelected ? NavyPrimary : '#F2F4F6' },
                  ]}
                  onPress={() => {
                    const newGrades = new Set(filterState.selectedClarityGrades);
                    if (isSelected) {
                      newGrades.delete(grade);
                    } else {
                      newGrades.add(grade);
                    }
                    onFilterChange({ ...filterState, selectedClarityGrades: newGrades });
                  }}
                >
                  <Text
                    style={[
                      styles.clarityChipText,
                      { color: isSelected ? '#FFFFFF' : TextPrimary },
                    ]}
                  >
                    {grade}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Color Selector (10 Color Swatches) */}
          <Text style={styles.sectionLabel}>GEM COLOR SWATCHES</Text>
          <View style={styles.swatchRow}>
            {COLOR_SWATCHES.map((swatch) => {
              const isSelected = filterState.selectedColors.has(swatch.colorGradeCode);
              const darkSwatch =
                swatch.hexColor === '#F0F4F8' ||
                swatch.hexColor === '#E1E8ED' ||
                swatch.hexColor === '#FFD700';
              return (
                <Pressable
                  key={swatch.name}
                  style={[
                    styles.swatch,
                    {
                      backgroundColor: swatch.hexColor,
                      borderWidth: isSelected ? 2.5 : 1,
                      borderColor: isSelected ? NavyPrimary : '#C3C6D4',
                    },
                  ]}
                  onPress={() => {
                    const newColors = new Set(filterState.selectedColors);
                    if (isSelected) {
                      newColors.delete(swatch.colorGradeCode);
                    } else {
                      newColors.add(swatch.colorGradeCode);
                    }
                    onFilterChange({ ...filterState, selectedColors: newColors });
                  }}
                >
                  {isSelected && (
                    <MaterialIcons
                      name="check"
                      size={16}
                      color={darkSwatch ? '#000000' : '#FFFFFF'}
                    />
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
});

function Chip({
  label,
  selected,
  onPress,
  bold = false,
  light = false,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  bold?: boolean;
  light?: boolean;
}) {
  return (
    <Pressable
      style={[
        styles.chip,
        {
          backgroundColor: selected ? NavyPrimary : light ? LightBlueContainer : '#F2F4F6',
        },
      ]}
      onPress={onPress}
    >
      <Text
        style={[
          styles.chipText,
          {
            color: selected ? '#FFFFFF' : light ? NavyPrimary : TextPrimary,
            fontWeight: bold ? '700' : '400',
          },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chipsScroll: {
    flex: 1,
  },
  chipsContent: {
    columnGap: 8,
    alignItems: 'center',
  },
  chip: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipText: {
    fontSize: 13,
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginLeft: 8,
    columnGap: 4,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 4,
  },
  matchCountText: {
    fontSize: 11,
    color: TextSecondary,
    fontWeight: '500',
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 2,
  },
  resetText: {
    fontSize: 11,
    color: NavyPrimary,
    fontWeight: '700',
  },
  panel: {
    paddingTop: 12,
  },
  sliderBlock: {
    marginTop: 8,
  },
  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sliderLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: TextSecondary,
    letterSpacing: 1,
  },
  sliderValue: {
    fontSize: 12,
    fontWeight: '700',
    color: NavyPrimary,
  },
  sectionLabel: {
    marginTop: 12,
    fontSize: 11,
    fontWeight: '700',
    color: TextSecondary,
    letterSpacing: 1,
  },
  clarityWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 6,
    rowGap: 6,
    marginTop: 6,
  },
  clarityChip: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  clarityChipText: {
    fontSize: 11,
  },
  swatchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  swatch: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
