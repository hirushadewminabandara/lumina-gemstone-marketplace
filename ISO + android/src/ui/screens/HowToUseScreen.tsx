// Ported 1:1 from the original Kotlin screen (ui/screens/HowToUseScreen.kt)

import { MaterialIcons } from '@expo/vector-icons';
import React, { memo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ProfileType } from '../../model/ProfileType';
import { SerifFont } from '../../theme';
import {
  EmeraldGreen,
  GoldAccent,
  LightBlueContainer,
  NavyPrimary,
  PassRed,
  TextPrimary,
  TextSecondary,
} from '../../theme/colors';
import { CenteredDialog } from '../components/Dialog';

interface HowToUseDialogProps {
  visible: boolean;
  profileType: ProfileType;
  onDismiss: () => void;
}

interface GuideItem {
  icon: string;
  color: string;
  action: string;
  description: string;
}

export default memo(function HowToUseDialog({
  visible,
  profileType,
  onDismiss,
}: HowToUseDialogProps) {
  return (
    <CenteredDialog visible={visible} onDismiss={onDismiss}>
      <ScrollView style={styles.scroll}>
        <View style={styles.content}>
          {/* Header Icon */}
          <View style={styles.headerIcon}>
            <MaterialIcons name="diamond" size={32} color={NavyPrimary} />
          </View>

          <Text style={styles.title}>How to Use Lumina</Text>
          <Text style={styles.subtitle}>Simple Guide for High-Jewelry Exploration</Text>

          {/* Step 1: Swipe Mechanics */}
          <GuideStepCard
            number="1"
            title="Interactive Gesture Card Deck"
            items={[
              {
                icon: 'favorite',
                color: EmeraldGreen,
                action: 'Swipe Right (→)',
                description: 'Bookmark gem to your Private Saved Vault',
              },
              {
                icon: 'arrow-forward',
                color: PassRed,
                action: 'Swipe Left (←)',
                description: 'Pass gemstone and see next rare piece',
              },
              {
                icon: 'arrow-upward',
                color: GoldAccent,
                action: 'Swipe Up (↑)',
                description: 'Buy gem securely via Stripe checkout and store it in your vault',
              },
              {
                icon: 'arrow-downward',
                color: NavyPrimary,
                action: 'Swipe Down (↓)',
                description: 'Expand GIA Certificate & Gem Laboratory Specs',
              },
            ]}
          />

          {/* Step 2: Filters & Search */}
          <GuideStepCard
            number="2"
            title="Precision Gemstone Filters"
            items={[
              {
                icon: 'filter-list',
                color: NavyPrimary,
                action: 'Gem Types',
                description: 'Filter Rubies, Emeralds, Diamonds & Sapphires',
              },
              {
                icon: 'filter-list',
                color: NavyPrimary,
                action: 'Carat & Price',
                description: 'Adjust price limit slider ($1k–$500k+) and carat scale',
              },
            ]}
          />

          {/* Step 3: Dual Profiles */}
          <GuideStepCard
            number="3"
            title={
              profileType === ProfileType.BUYER
                ? 'Buyer Account Features'
                : 'Seller Dealer Account Features'
            }
            items={
              profileType === ProfileType.BUYER
                ? [
                    {
                      icon: 'check-circle',
                      color: EmeraldGreen,
                      action: 'Acquired Portfolio',
                      description: 'View total net worth of your purchased gemstones',
                    },
                    {
                      icon: 'favorite',
                      color: EmeraldGreen,
                      action: 'Saved Vault',
                      description: 'Access saved items and proceed to instant purchase',
                    },
                  ]
                : [
                    {
                      icon: 'storefront',
                      color: NavyPrimary,
                      action: 'List New Gemstone',
                      description: 'Upload specs, carat, price & GIA cert for sale',
                    },
                    {
                      icon: 'check-circle',
                      color: EmeraldGreen,
                      action: 'Manage Inventory',
                      description: 'Monitor dealer revenue and active gem listings',
                    },
                  ]
            }
          />

          <Pressable style={styles.gotItButton} onPress={onDismiss}>
            <Text style={styles.gotItText}>Got It, Start Exploring!</Text>
          </Pressable>
        </View>
      </ScrollView>
    </CenteredDialog>
  );
});

function GuideStepCard({ number, title, items }: { number: string; title: string; items: GuideItem[] }) {
  return (
    <View style={styles.stepCard}>
      <View style={styles.stepHeader}>
        <View style={styles.stepNumber}>
          <Text style={styles.stepNumberText}>{number}</Text>
        </View>
        <Text style={styles.stepTitle}>{title}</Text>
      </View>

      <View style={styles.stepItems}>
        {items.map((item, index) => (
          <View key={index} style={[styles.stepItem, index > 0 && styles.stepItemSpacing]}>
            <MaterialIcons
              name={item.icon as any}
              size={16}
              color={item.color}
              style={styles.stepItemIcon}
            />
            <View style={styles.stepItemTextWrap}>
              <Text style={styles.stepItemAction}>{item.action}</Text>
              <Text style={styles.stepItemDescription}>{item.description}</Text>
            </View>
          </View>
        ))}
      </View>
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
  headerIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: LightBlueContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: 12,
    fontFamily: SerifFont,
    fontSize: 20,
    fontWeight: '700',
    color: NavyPrimary,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 12,
    color: TextSecondary,
  },
  stepCard: {
    alignSelf: 'stretch',
    marginTop: 12,
    backgroundColor: '#F7F9FB',
    borderRadius: 16,
    padding: 14,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: NavyPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  stepNumberText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
  },
  stepTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: NavyPrimary,
    flex: 1,
  },
  stepItems: {
    marginTop: 10,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  stepItemSpacing: {
    marginTop: 8,
  },
  stepItemIcon: {
    marginTop: 2,
    marginRight: 8,
  },
  stepItemTextWrap: {
    flex: 1,
  },
  stepItemAction: {
    fontSize: 12,
    fontWeight: '700',
    color: TextPrimary,
  },
  stepItemDescription: {
    fontSize: 11,
    color: TextSecondary,
  },
  gotItButton: {
    marginTop: 24,
    alignSelf: 'stretch',
    height: 50,
    backgroundColor: NavyPrimary,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gotItText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
