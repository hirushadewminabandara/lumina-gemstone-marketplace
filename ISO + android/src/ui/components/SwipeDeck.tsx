// Ported 1:1 from the original Kotlin component (ui/components/SwipeDeck.kt)
//
// Android-only tech replaced:
//  - Compose pointerInput + Animatable drag physics -> React Native PanResponder + Animated
//  - LocalHapticFeedback (Compose)                  -> expo-haptics (cross-platform)
// Physics constants (thresholds, spring bounciness, exit distance 1200) kept identical.

import { MaterialIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { memo, useRef } from 'react';
import {
  Animated,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Gemstone } from '../../model/Gemstone';
import { EmeraldGreen, GoldAccent, NavyPrimary, PassRed, TextSecondary } from '../../theme/colors';
import GemCard from './GemCard';

const THRESHOLD = 20;
const EXIT_DISTANCE = 1200;
const MAX_DRAG_FOR_PROGRESS = 300;

interface SwipeDeckProps {
  gems: Gemstone[];
  currentIndex: number;
  onSwipeRight: (gem: Gemstone) => void;
  onSwipeLeft: (gem: Gemstone) => void;
  onSwipeUp: (gem: Gemstone) => void;
  onSwipeDown: (gem: Gemstone) => void;
  onResetDeck: () => void;
  style?: object;
}

export default memo(function SwipeDeck({
  gems,
  currentIndex,
  onSwipeRight,
  onSwipeLeft,
  onSwipeUp,
  onSwipeDown,
  onResetDeck,
  style,
}: SwipeDeckProps) {
  const activeGems = gems.slice(currentIndex);

  // Liquid depth response values driven by the top card's drag progress
  // (shared with the preview card so both animate in sync).
  const previewScale = useRef(new Animated.Value(0.92)).current;
  const previewAlpha = useRef(new Animated.Value(0.55)).current;
  const previewOffsetY = useRef(new Animated.Value(12)).current;

  return (
    <View style={[styles.root, style]}>
      {/* Deck Container */}
      <View style={styles.deckContainer}>
        {activeGems.length === 0 ? (
          <EmptyDeckView onResetDeck={onResetDeck} />
        ) : (
          <>
            {activeGems.length > 1 && (
              <MemoPreviewCard
                key={`preview_${activeGems[1].id}`}
                gem={activeGems[1]}
                scale={previewScale}
                alpha={previewAlpha}
                offsetY={previewOffsetY}
              />
            )}
            <DraggableTopCard
              key={`top_${activeGems[0].id}`}
              gem={activeGems[0]}
              previewScale={previewScale}
              previewAlpha={previewAlpha}
              previewOffsetY={previewOffsetY}
              onSwipeRight={onSwipeRight}
              onSwipeLeft={onSwipeLeft}
              onSwipeUp={onSwipeUp}
              onSwipeDown={onSwipeDown}
            />
          </>
        )}
      </View>

      {/* Gesture Action Guide Bar */}
      <View style={styles.guideRow}>
        <Text style={styles.guideText}>↑ Swipe Up: Buy</Text>
        <Text style={styles.guideText}>→ Right: Save</Text>
        <Text style={styles.guideText}>↓ Down: Specs</Text>
      </View>

      {/* Floating Action Buttons Bar (Pass, Details, Save, Buy) */}
      {activeGems.length > 0 && (
        <DeckActions
          gem={activeGems[0]}
          onSwipeLeft={onSwipeLeft}
          onSwipeDown={onSwipeDown}
          onSwipeRight={onSwipeRight}
          onSwipeUp={onSwipeUp}
        />
      )}
    </View>
  );
});

interface PreviewCardProps {
  gem: Gemstone;
  scale: Animated.Value;
  alpha: Animated.Value;
  offsetY: Animated.Value;
}

const MemoPreviewCard = memo(PreviewCard);

function PreviewCard({ gem, scale, alpha, offsetY }: PreviewCardProps) {
  return (
    <Animated.View
      style={[
        styles.previewCard,
        {
          transform: [{ scale }, { translateY: offsetY }],
          opacity: alpha,
        },
      ]}
    >
      <GemCard gem={gem} imagePriority="low" />
    </Animated.View>
  );
}

interface DraggableTopCardProps {
  gem: Gemstone;
  previewScale: Animated.Value;
  previewAlpha: Animated.Value;
  previewOffsetY: Animated.Value;
  onSwipeRight: (gem: Gemstone) => void;
  onSwipeLeft: (gem: Gemstone) => void;
  onSwipeUp: (gem: Gemstone) => void;
  onSwipeDown: (gem: Gemstone) => void;
}

/**
 * Renders the top deck card with liquid drag physics.
 * Drives the shared preview scale/alpha values so the card underneath
 * responds to the drag exactly like the Kotlin "liquid depth response".
 */
function DraggableTopCard({
  gem,
  previewScale,
  previewAlpha,
  previewOffsetY,
  onSwipeRight,
  onSwipeLeft,
  onSwipeUp,
  onSwipeDown,
}: DraggableTopCardProps) {
  const panX = useRef(new Animated.Value(0)).current;
  const panY = useRef(new Animated.Value(0)).current;
  const topScale = useRef(new Animated.Value(1)).current;
  const savedAlpha = useRef(new Animated.Value(0)).current;
  const passAlpha = useRef(new Animated.Value(0)).current;
  const buyAlpha = useRef(new Animated.Value(0)).current;
  const detailsAlpha = useRef(new Animated.Value(0)).current;

  const currentXY = useRef({ x: 0, y: 0 });
  const gestureActive = useRef(false);

  // Reset transforms when a fresh gem becomes the top card (keyed remount).
  React.useEffect(() => {
    panX.setValue(0);
    panY.setValue(0);
    topScale.setValue(1);
    savedAlpha.setValue(0);
    passAlpha.setValue(0);
    buyAlpha.setValue(0);
    detailsAlpha.setValue(0);
    previewScale.setValue(0.92);
    previewAlpha.setValue(0.55);
    previewOffsetY.setValue(12);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gem.id]);

  const fireHaptic = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch {
      // haptics unavailable (e.g. iOS simulator) — ignore
    }
  };

  const updateDerived = (x: number, y: number) => {
    currentXY.current = { x, y };
    const dragDistance = Math.sqrt(x * x + y * y);
    const progress = Math.min(1, dragDistance / MAX_DRAG_FOR_PROGRESS);
    previewScale.setValue(0.92 + 0.08 * progress);
    previewAlpha.setValue(0.55 + 0.45 * progress);
    previewOffsetY.setValue(12 * (1 - progress));
    topScale.setValue(1 + 0.02 * progress);

    const absX = Math.abs(x);
    const absY = Math.abs(y);
    const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

    savedAlpha.setValue(x > 80 && absX > absY ? clamp01((x - 80) / 200) : 0);
    passAlpha.setValue(x < -80 && absX > absY ? clamp01((-x - 80) / 200) : 0);
    buyAlpha.setValue(y < -80 && absY > absX ? clamp01((-y - 80) / 200) : 0);
    detailsAlpha.setValue(y > 80 && absY > absX ? clamp01((y - 80) / 200) : 0);
  };

  const resetValues = () => {
    panX.setValue(0);
    panY.setValue(0);
    updateDerived(0, 0);
  };

  const settle = (fx: number, fy: number, callback: () => void) => {
    gestureActive.current = false;
    Animated.spring(panX, { toValue: fx, damping: 12, stiffness: 300, useNativeDriver: true }).start(
      () => {
        callback();
        resetValues();
      }
    );
    Animated.spring(panY, { toValue: fy, damping: 12, stiffness: 300, useNativeDriver: true }).start();
  };

  const springBack = () => {
    gestureActive.current = false;
    Animated.spring(panX, {
      toValue: 0,
      damping: 12,
      stiffness: 180,
      mass: 1,
      useNativeDriver: true,
    }).start();
    Animated.spring(panY, {
      toValue: 0,
      damping: 12,
      stiffness: 180,
      mass: 1,
      useNativeDriver: true,
    }).start(() => updateDerived(0, 0));
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) =>
        Math.abs(gesture.dx) > 4 || Math.abs(gesture.dy) > 4,
      onPanResponderMove: (_, gesture) => {
        gestureActive.current = true;
        panX.setValue(gesture.dx);
        panY.setValue(gesture.dy);
        updateDerived(gesture.dx, gesture.dy);
      },
      onPanResponderRelease: (_, gesture) => {
        if (!gestureActive.current) return;
        const x = gesture.dx;
        const y = gesture.dy;
        const absX = Math.abs(x);
        const absY = Math.abs(y);

        if (x > THRESHOLD && absX > absY) {
          fireHaptic();
          settle(EXIT_DISTANCE, 0, () => onSwipeRight(gem));
        } else if (x < -THRESHOLD && absX > absY) {
          fireHaptic();
          settle(-EXIT_DISTANCE, 0, () => onSwipeLeft(gem));
        } else if (y < -THRESHOLD && absY > absX) {
          fireHaptic();
          settle(0, -EXIT_DISTANCE, () => onSwipeUp(gem));
        } else if (y > THRESHOLD && absY > absX) {
          fireHaptic();
          settle(0, EXIT_DISTANCE, () => onSwipeDown(gem));
        } else {
          springBack();
        }
      },
      onPanResponderTerminate: springBack,
    })
  ).current;

  const rotation = panX.interpolate({
    inputRange: [-600, 600],
    outputRange: ['-21deg', '21deg'],
    extrapolate: 'clamp',
  });

  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        {
          transform: [
            { translateX: panX },
            { translateY: panY },
            { rotate: rotation },
            { scale: topScale },
          ],
        },
      ]}
      {...panResponder.panHandlers}
    >
      <GemCard
        gem={gem}
        imagePriority="high"
        onExpandDetails={() => {
          fireHaptic();
          onSwipeDown(gem);
        }}
        onBuy={() => {
          fireHaptic();
          onSwipeUp(gem);
        }}
      />

      {/* Overlay Badges during sweeping drag! */}
      <Animated.View style={[styles.overlayBadge, styles.badgeSaved, { opacity: savedAlpha }]}>
        <BadgePill text="SAVED" color={EmeraldGreen} rotateDeg="-15deg" />
      </Animated.View>
      <Animated.View style={[styles.overlayBadge, styles.badgePass, { opacity: passAlpha }]}>
        <BadgePill text="PASS" color={PassRed} rotateDeg="15deg" />
      </Animated.View>
      <Animated.View style={[styles.overlayBadge, styles.badgeBuy, { opacity: buyAlpha }]}>
        <BadgePill text="BUY NOW" color={GoldAccent} rotateDeg="0deg" />
      </Animated.View>
      <Animated.View style={[styles.overlayBadge, styles.badgeDetails, { opacity: detailsAlpha }]}>
        <BadgePill text="DETAILS" color={NavyPrimary} rotateDeg="0deg" />
      </Animated.View>
    </Animated.View>
  );
}

function BadgePill({ text, color, rotateDeg }: { text: string; color: string; rotateDeg: string }) {
  return (
    <View style={[styles.badgePill, { backgroundColor: hexToRgbaLocal(color, 0.92) }]}>
      <Text style={[styles.badgePillText, { color }]}>{text}</Text>
    </View>
  );
}

function hexToRgbaLocal(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

interface DeckActionsProps {
  gem: Gemstone;
  onSwipeLeft: (gem: Gemstone) => void;
  onSwipeDown: (gem: Gemstone) => void;
  onSwipeRight: (gem: Gemstone) => void;
  onSwipeUp: (gem: Gemstone) => void;
}

function DeckActions({ gem, onSwipeLeft, onSwipeDown, onSwipeRight, onSwipeUp }: DeckActionsProps) {
  const fireHaptic = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch {
      // ignore
    }
  };

  const ActionButton = ({
    icon,
    size,
    bg,
    color,
    onPress,
    label,
  }: {
    icon: string;
    size: number;
    bg: string;
    color: string;
    onPress: () => void;
    label: string;
  }) => (
    <Pressable
      style={[styles.actionButton, { width: size, height: size, backgroundColor: bg }]}
      onPress={onPress}
      accessibilityLabel={label}
    >
      <MaterialIcons name={icon as any} size={size === 60 ? 26 : 22} color={color} />
    </Pressable>
  );

  return (
    <View style={styles.actionsRow}>
      {/* Pass (Red) */}
      <ActionButton
        icon="close"
        size={54}
        bg="#FFEBEE"
        color={PassRed}
        label="Pass"
        onPress={() => {
          fireHaptic();
          onSwipeLeft(gem);
        }}
      />
      {/* Details (Blue) */}
      <ActionButton
        icon="info"
        size={50}
        bg="#E3F2FD"
        color={NavyPrimary}
        label="Details"
        onPress={() => {
          fireHaptic();
          onSwipeDown(gem);
        }}
      />
      {/* Save / Like (Green) */}
      <ActionButton
        icon="favorite"
        size={54}
        bg="#E8F5E9"
        color={EmeraldGreen}
        label="Save"
        onPress={() => {
          fireHaptic();
          onSwipeRight(gem);
        }}
      />
      {/* Buy (Gold) */}
      <ActionButton
        icon="shopping-bag"
        size={60}
        bg="#FFF8E1"
        color={GoldAccent}
        label="Buy Gemstone"
        onPress={() => {
          fireHaptic();
          onSwipeUp(gem);
        }}
      />
    </View>
  );
}

function EmptyDeckView({ onResetDeck }: { onResetDeck: () => void }) {
  return (
    <View style={styles.emptyCard}>
      <MaterialIcons name="shopping-bag" size={64} color={NavyPrimary} />
      <Text style={styles.emptyTitle}>End of High Jewelry Deck</Text>
      <Text style={styles.emptySubtitle}>
        You've viewed all available rare gemstones matching your active filters.
      </Text>
      <Pressable style={styles.replayButton} onPress={onResetDeck}>
        <Text style={styles.replayText}>Replay Deck</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
  },
  deckContainer: {
    flex: 1,
    alignSelf: 'stretch',
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewCard: {
    position: 'absolute',
    left: 16,
    right: 16,
    top: 8,
    bottom: 8,
  },
  overlayBadge: {
    position: 'absolute',
    padding: 24,
    alignItems: 'center',
  },
  badgeSaved: {
    top: 24,
    left: 24,
  },
  badgePass: {
    top: 24,
    right: 24,
  },
  badgeBuy: {
    bottom: 60,
    alignSelf: 'center',
  },
  badgeDetails: {
    top: 60,
    alignSelf: 'center',
  },
  badgePill: {
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  badgePillText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 2,
  },
  guideRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignSelf: 'stretch',
    paddingHorizontal: 20,
    paddingVertical: 2,
  },
  guideText: {
    fontSize: 11,
    color: TextSecondary,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    alignSelf: 'stretch',
    paddingHorizontal: 24,
    paddingBottom: 12,
    paddingTop: 6,
  },
  actionButton: {
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  emptyCard: {
    flex: 1,
    alignSelf: 'stretch',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  emptyTitle: {
    marginTop: 16,
    fontSize: 20,
    fontWeight: '700',
    color: NavyPrimary,
    textAlign: 'center',
  },
  emptySubtitle: {
    marginTop: 8,
    fontSize: 14,
    color: TextSecondary,
    textAlign: 'center',
  },
  replayButton: {
    marginTop: 24,
    backgroundColor: NavyPrimary,
    borderRadius: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  replayText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
