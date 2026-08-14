package com.example.model

import androidx.compose.ui.graphics.Color

data class RarityInfo(
    val score: Int,                  // e.g. 98 out of 100
    val tierName: String,             // e.g. "Mythic Reserve", "Ultra Rare"
    val badgeIcon: String,            // e.g. "🔥", "✨", "💎"
    val primaryColor: Color,
    val containerColor: Color,
    val scarcityPercentile: String,   // e.g. "Top 0.1% Scarcity"
    val rarityDescription: String,
    val caratPoints: Int,             // Max 25
    val clarityPoints: Int,           // Max 25
    val colorPoints: Int,             // Max 25
    val certPoints: Int,              // Max 10
    val originPoints: Int             // Max 15
)
