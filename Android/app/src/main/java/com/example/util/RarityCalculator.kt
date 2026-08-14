package com.example.util

import androidx.compose.ui.graphics.Color
import com.example.model.Gemstone
import com.example.model.RarityInfo

object RarityCalculator {
    fun calculateRarity(gem: Gemstone): RarityInfo {
        // 1. Carat Points (Max 25)
        val caratPts = when {
            gem.carat >= 4.0 -> 25
            gem.carat >= 3.0 -> 23
            gem.carat >= 2.0 -> 19
            gem.carat >= 1.0 -> 14
            else -> 8
        }

        // 2. Clarity Points (Max 25)
        val clarityPts = when (gem.clarity.uppercase()) {
            "FL", "IF" -> 25
            "VVS1", "VVS2" -> 21
            "VS1", "VS2" -> 16
            "SI1", "SI2" -> 10
            else -> 6
        }

        // 3. Color Grade / Hue Specialty Points (Max 25)
        val colorGradeUpper = gem.colorGrade.uppercase()
        val nameUpper = gem.name.uppercase()
        val colorPts = when {
            colorGradeUpper.contains("D") || colorGradeUpper.contains("ROYAL") ||
            colorGradeUpper.contains("PIGEON") || colorGradeUpper.contains("MUZO") ||
            colorGradeUpper.contains("PADPARADSCHA") || colorGradeUpper.contains("PINK") ||
            colorGradeUpper.contains("ALEXANDRITE") || colorGradeUpper.contains("GLOW") ||
            nameUpper.contains("KASHMIR") || nameUpper.contains("IMPERIAL") -> 25

            colorGradeUpper.contains("E") || colorGradeUpper.contains("F") ||
            colorGradeUpper.contains("VIVID") || colorGradeUpper.contains("TEAL") ||
            colorGradeUpper.contains("CANARY") || colorGradeUpper.contains("VIOLET") -> 20

            else -> 12
        }

        // 4. Certification Points (Max 10)
        val certPts = if (gem.isCertified) {
            when (gem.certType.uppercase()) {
                "SSEF", "GRS" -> 10
                "GIA", "AGS" -> 9
                else -> 7
            }
        } else 2

        // 5. Origin Points (Max 15)
        val originUpper = gem.origin.uppercase()
        val originPts = when {
            originUpper.contains("KASHMIR") || originUpper.contains("MUZO") ||
            originUpper.contains("MOGOK") || originUpper.contains("ARGYLE") ||
            originUpper.contains("GOLCONDA") -> 15
            originUpper.contains("BOTSWANA") || originUpper.contains("COLOMBIA") ||
            originUpper.contains("SRI LANKA") || originUpper.contains("MADAGASCAR") ||
            originUpper.contains("TANZANIA") -> 12
            else -> 8
        }

        // Compute total score clamped between 68 and 99
        val totalRaw = caratPts + clarityPts + colorPts + certPts + originPts
        val score = totalRaw.coerceIn(68, 99)

        // Determine Rarity Tier
        val tierName: String
        val icon: String
        val primaryColor: Color
        val containerColor: Color
        val percentile: String

        when {
            score >= 95 -> {
                tierName = "Mythic Reserve"
                icon = "🔥"
                primaryColor = Color(0xFFD84315)
                containerColor = Color(0xFFFBE9E7)
                percentile = "Top 0.1% Scarcity"
            }
            score >= 88 -> {
                tierName = "Ultra Rare"
                icon = "✨"
                primaryColor = Color(0xFF00838F)
                containerColor = Color(0xFFE0F7FA)
                percentile = "Top 1.0% Scarcity"
            }
            score >= 80 -> {
                tierName = "Collector's Item"
                icon = "💎"
                primaryColor = Color(0xFF1565C0)
                containerColor = Color(0xFFE3F2FD)
                percentile = "Top 3.5% Scarcity"
            }
            score >= 72 -> {
                tierName = "Rare Gem"
                icon = "🌟"
                primaryColor = Color(0xFFF57F17)
                containerColor = Color(0xFFFFFDE7)
                percentile = "Top 8.0% Scarcity"
            }
            else -> {
                tierName = "Superior Select"
                icon = "💠"
                primaryColor = Color(0xFF37474F)
                containerColor = Color(0xFFECEFF1)
                percentile = "Top 15% Scarcity"
            }
        }

        val rarityDesc = "Certified ${gem.type} (${gem.carat} ct, ${gem.clarity}) sourced from ${gem.origin} with exceptional natural rarity characteristics."

        return RarityInfo(
            score = score,
            tierName = tierName,
            badgeIcon = icon,
            primaryColor = primaryColor,
            containerColor = containerColor,
            scarcityPercentile = percentile,
            rarityDescription = rarityDesc,
            caratPoints = caratPts,
            clarityPoints = clarityPts,
            colorPoints = colorPts,
            certPoints = certPts,
            originPoints = originPts
        )
    }
}
