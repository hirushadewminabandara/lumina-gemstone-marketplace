// Ported 1:1 from the original Kotlin util (util/RarityCalculator.kt)

import { Gemstone } from '../model/Gemstone';
import { RarityInfo } from '../model/RarityInfo';

export function calculateRarity(gem: Gemstone): RarityInfo {
  // 1. Carat Points (Max 25)
  const caratPts =
    gem.carat >= 4.0 ? 25 : gem.carat >= 3.0 ? 23 : gem.carat >= 2.0 ? 19 : gem.carat >= 1.0 ? 14 : 8;

  // 2. Clarity Points (Max 25)
  const clarityPts = (() => {
    switch (gem.clarity.toUpperCase()) {
      case 'FL':
      case 'IF':
        return 25;
      case 'VVS1':
      case 'VVS2':
        return 21;
      case 'VS1':
      case 'VS2':
        return 16;
      case 'SI1':
      case 'SI2':
        return 10;
      default:
        return 6;
    }
  })();

  // 3. Color Grade / Hue Specialty Points (Max 25)
  const colorGradeUpper = gem.colorGrade.toUpperCase();
  const nameUpper = gem.name.toUpperCase();
  let colorPts = 12;
  if (
    colorGradeUpper.includes('D') ||
    colorGradeUpper.includes('ROYAL') ||
    colorGradeUpper.includes('PIGEON') ||
    colorGradeUpper.includes('MUZO') ||
    colorGradeUpper.includes('PADPARADSCHA') ||
    colorGradeUpper.includes('PINK') ||
    colorGradeUpper.includes('ALEXANDRITE') ||
    colorGradeUpper.includes('GLOW') ||
    nameUpper.includes('KASHMIR') ||
    nameUpper.includes('IMPERIAL')
  ) {
    colorPts = 25;
  } else if (
    colorGradeUpper.includes('E') ||
    colorGradeUpper.includes('F') ||
    colorGradeUpper.includes('VIVID') ||
    colorGradeUpper.includes('TEAL') ||
    colorGradeUpper.includes('CANARY') ||
    colorGradeUpper.includes('VIOLET')
  ) {
    colorPts = 20;
  }

  // 4. Certification Points (Max 10)
  let certPts = 2;
  if (gem.isCertified) {
    switch (gem.certType.toUpperCase()) {
      case 'SSEF':
      case 'GRS':
        certPts = 10;
        break;
      case 'GIA':
      case 'AGS':
        certPts = 9;
        break;
      default:
        certPts = 7;
    }
  }

  // 5. Origin Points (Max 15)
  const originUpper = gem.origin.toUpperCase();
  let originPts = 8;
  if (
    originUpper.includes('KASHMIR') ||
    originUpper.includes('MUZO') ||
    originUpper.includes('MOGOK') ||
    originUpper.includes('ARGYLE') ||
    originUpper.includes('GOLCONDA')
  ) {
    originPts = 15;
  } else if (
    originUpper.includes('BOTSWANA') ||
    originUpper.includes('COLOMBIA') ||
    originUpper.includes('SRI LANKA') ||
    originUpper.includes('MADAGASCAR') ||
    originUpper.includes('TANZANIA')
  ) {
    originPts = 12;
  }

  // Compute total score clamped between 68 and 99
  const totalRaw = caratPts + clarityPts + colorPts + certPts + originPts;
  const score = Math.min(99, Math.max(68, totalRaw));

  // Determine Rarity Tier
  let tierName: string;
  let icon: string;
  let primaryColor: string;
  let containerColor: string;
  let percentile: string;

  if (score >= 95) {
    tierName = 'Mythic Reserve';
    icon = '🔥';
    primaryColor = '#D84315';
    containerColor = '#FBE9E7';
    percentile = 'Top 0.1% Scarcity';
  } else if (score >= 88) {
    tierName = 'Ultra Rare';
    icon = '✨';
    primaryColor = '#00838F';
    containerColor = '#E0F7FA';
    percentile = 'Top 1.0% Scarcity';
  } else if (score >= 80) {
    tierName = "Collector's Item";
    icon = '💎';
    primaryColor = '#1565C0';
    containerColor = '#E3F2FD';
    percentile = 'Top 3.5% Scarcity';
  } else if (score >= 72) {
    tierName = 'Rare Gem';
    icon = '🌟';
    primaryColor = '#F57F17';
    containerColor = '#FFFDE7';
    percentile = 'Top 8.0% Scarcity';
  } else {
    tierName = 'Superior Select';
    icon = '💠';
    primaryColor = '#37474F';
    containerColor = '#ECEFF1';
    percentile = 'Top 15% Scarcity';
  }

  const rarityDesc = `Certified ${gem.type} (${gem.carat} ct, ${gem.clarity}) sourced from ${gem.origin} with exceptional natural rarity characteristics.`;

  return {
    score,
    tierName,
    badgeIcon: icon,
    primaryColor,
    containerColor,
    scarcityPercentile: percentile,
    rarityDescription: rarityDesc,
    caratPoints: caratPts,
    clarityPoints: clarityPts,
    colorPoints: colorPts,
    certPoints: certPts,
    originPoints: originPts,
  };
}
