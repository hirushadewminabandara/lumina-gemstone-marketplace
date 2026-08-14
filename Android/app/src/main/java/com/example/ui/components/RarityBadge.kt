package com.example.ui.components

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Diamond
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Star
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.model.Gemstone
import com.example.model.RarityInfo
import com.example.ui.theme.NavyPrimary
import com.example.ui.theme.TextPrimary
import com.example.ui.theme.TextSecondary
import com.example.util.RarityCalculator

@Composable
fun RarityScoreBadge(
    gem: Gemstone,
    modifier: Modifier = Modifier,
    showTierName: Boolean = true
) {
    val rarity = remember(gem) { RarityCalculator.calculateRarity(gem) }

    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(14.dp),
        color = rarity.containerColor,
        border = BorderStroke(1.dp, rarity.primaryColor.copy(alpha = 0.4f)),
        shadowElevation = 2.dp
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = rarity.badgeIcon,
                style = MaterialTheme.typography.labelMedium,
                fontSize = 13.sp
            )
            Spacer(modifier = Modifier.width(4.dp))
            Text(
                text = "Rarity ${rarity.score}/100",
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.ExtraBold,
                color = rarity.primaryColor
            )
            if (showTierName) {
                Spacer(modifier = Modifier.width(6.dp))
                Box(
                    modifier = Modifier
                        .size(4.dp)
                        .clip(CircleShape)
                        .background(rarity.primaryColor.copy(alpha = 0.5f))
                )
                Spacer(modifier = Modifier.width(6.dp))
                Text(
                    text = rarity.tierName,
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Bold,
                    color = rarity.primaryColor
                )
            }
        }
    }
}

@Composable
fun CompactRarityBadge(
    gem: Gemstone,
    modifier: Modifier = Modifier
) {
    val rarity = remember(gem) { RarityCalculator.calculateRarity(gem) }

    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(8.dp),
        color = rarity.containerColor,
        border = BorderStroke(1.dp, rarity.primaryColor.copy(alpha = 0.3f))
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 6.dp, vertical = 3.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = rarity.badgeIcon,
                style = MaterialTheme.typography.labelSmall,
                fontSize = 11.sp
            )
            Spacer(modifier = Modifier.width(3.dp))
            Text(
                text = "${rarity.score}",
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.ExtraBold,
                color = rarity.primaryColor,
                fontSize = 11.sp
            )
        }
    }
}

@Composable
fun RarityBreakdownCard(
    gem: Gemstone,
    modifier: Modifier = Modifier
) {
    val rarity = remember(gem) { RarityCalculator.calculateRarity(gem) }

    var animProgress by remember { mutableFloatStateOf(0f) }
    val animatedProgress by animateFloatAsState(
        targetValue = animProgress,
        animationSpec = tween(durationMillis = 800)
    )

    LaunchedEffect(gem) {
        animProgress = rarity.score / 100f
    }

    Card(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(20.dp),
        colors = CardDefaults.cardColors(containerColor = Color(0xFFF8FAFC)),
        border = BorderStroke(1.dp, Color(0xFFE2E8F0))
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp)
        ) {
            // Header: Icon + Title + Score Badge
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Surface(
                        shape = CircleShape,
                        color = rarity.containerColor
                    ) {
                        Icon(
                            imageVector = Icons.Filled.AutoAwesome,
                            contentDescription = null,
                            tint = rarity.primaryColor,
                            modifier = Modifier
                                .padding(8.dp)
                                .size(20.dp)
                        )
                    }
                    Spacer(modifier = Modifier.width(10.dp))
                    Column {
                        Text(
                            text = "Scarcity & Rarity Index",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold,
                            color = NavyPrimary
                        )
                        Text(
                            text = rarity.scarcityPercentile,
                            style = MaterialTheme.typography.labelSmall,
                            color = rarity.primaryColor,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }

                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = rarity.primaryColor
                ) {
                    Text(
                        text = "${rarity.score} / 100",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.ExtraBold,
                        color = Color.White,
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.height(14.dp))

            // Main Score Progress Bar
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(10.dp)
                    .clip(CircleShape)
                    .background(Color(0xFFE2E8F0))
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth(animatedProgress)
                        .height(10.dp)
                        .clip(CircleShape)
                        .background(
                            Brush.horizontalGradient(
                                colors = listOf(
                                    rarity.primaryColor.copy(alpha = 0.6f),
                                    rarity.primaryColor
                                )
                            )
                        )
                )
            }

            Spacer(modifier = Modifier.height(14.dp))

            // Detailed Characteristics Factors Grid
            Column(
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                RarityFactorRow(
                    label = "Carat Weight (${gem.carat} ct)",
                    points = rarity.caratPoints,
                    maxPoints = 25,
                    color = rarity.primaryColor
                )
                RarityFactorRow(
                    label = "Optical Clarity (${gem.clarity})",
                    points = rarity.clarityPoints,
                    maxPoints = 25,
                    color = rarity.primaryColor
                )
                RarityFactorRow(
                    label = "Hue & Color Grade (${gem.colorGrade})",
                    points = rarity.colorPoints,
                    maxPoints = 25,
                    color = rarity.primaryColor
                )
                RarityFactorRow(
                    label = "Origin Provenance (${gem.origin})",
                    points = rarity.originPoints,
                    maxPoints = 15,
                    color = rarity.primaryColor
                )
                RarityFactorRow(
                    label = "Lab Certification (${gem.certType})",
                    points = rarity.certPoints,
                    maxPoints = 10,
                    color = rarity.primaryColor
                )
            }

            Spacer(modifier = Modifier.height(12.dp))

            // Rarity Summary text
            Text(
                text = rarity.rarityDescription,
                style = MaterialTheme.typography.bodySmall,
                color = TextSecondary,
                fontSize = 11.sp,
                lineHeight = 15.sp
            )
        }
    }
}

@Composable
private fun RarityFactorRow(
    label: String,
    points: Int,
    maxPoints: Int,
    color: Color
) {
    val factorRatio = points.toFloat() / maxPoints.toFloat()

    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            color = TextPrimary,
            modifier = Modifier.weight(1.3f)
        )
        Spacer(modifier = Modifier.width(8.dp))
        Box(
            modifier = Modifier
                .weight(1f)
                .height(6.dp)
                .clip(CircleShape)
                .background(Color(0xFFE2E8F0))
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth(factorRatio)
                    .height(6.dp)
                    .clip(CircleShape)
                    .background(color)
            )
        }
        Spacer(modifier = Modifier.width(8.dp))
        Text(
            text = "+$points pts",
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.Bold,
            color = color,
            fontSize = 10.sp
        )
    }
}
