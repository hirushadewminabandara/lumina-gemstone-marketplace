// Ported 1:1 from the original Kotlin model (model/RarityInfo.kt)

export interface RarityInfo {
  score: number; // e.g. 98 out of 100
  tierName: string; // e.g. "Mythic Reserve", "Ultra Rare"
  badgeIcon: string; // e.g. "🔥", "✨", "💎"
  primaryColor: string;
  containerColor: string;
  scarcityPercentile: string; // e.g. "Top 0.1% Scarcity"
  rarityDescription: string;
  caratPoints: number; // Max 25
  clarityPoints: number; // Max 25
  colorPoints: number; // Max 25
  certPoints: number; // Max 10
  originPoints: number; // Max 15
}
