package com.example.ui.components

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.ShoppingBag
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.FloatingActionButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.model.Gemstone
import com.example.model.SwipeDirection
import com.example.ui.theme.EmeraldGreen
import com.example.ui.theme.GoldAccent
import com.example.ui.theme.NavyPrimary
import com.example.ui.theme.PassRed
import com.example.ui.theme.TextSecondary
import kotlinx.coroutines.launch
import kotlin.math.abs
import kotlin.math.roundToInt

@Composable
fun SwipeDeck(
    gems: List<Gemstone>,
    currentIndex: Int,
    onSwipeRight: (Gemstone) -> Unit,
    onSwipeLeft: (Gemstone) -> Unit,
    onSwipeUp: (Gemstone) -> Unit,
    onSwipeDown: (Gemstone) -> Unit,
    onResetDeck: () -> Unit,
    modifier: Modifier = Modifier
) {
    val haptic = LocalHapticFeedback.current
    val coroutineScope = rememberCoroutineScope()
    val offsetX = remember { Animatable(0f) }
    val offsetY = remember { Animatable(0f) }

    val activeGems = remember(gems, currentIndex) {
        gems.drop(currentIndex)
    }

    Column(
        modifier = modifier
            .fillMaxSize()
            .testTag("swipe_deck"),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        // Deck Container
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f)
                .padding(horizontal = 16.dp, vertical = 8.dp),
            contentAlignment = Alignment.Center
        ) {
            if (activeGems.isEmpty()) {
                // Deck empty view
                EmptyDeckView(onResetDeck = onResetDeck)
            } else {
                // Calculate liquid progress based on top card displacement
                val dragDistance = kotlin.math.sqrt(offsetX.value * offsetX.value + offsetY.value * offsetY.value)
                val dragProgress = (dragDistance / 300f).coerceIn(0f, 1f)
                val nextScale = 0.92f + (0.08f * dragProgress)
                val nextAlpha = 0.55f + (0.45f * dragProgress)
                val nextOffsetY = (12 * (1f - dragProgress)).dp
                val topScale = 1f + (0.02f * dragProgress)

                // Render bottom background card (preview of next gem) with liquid depth response
                if (activeGems.size > 1) {
                    val nextGem = activeGems[1]
                    GemCard(
                        gem = nextGem,
                        modifier = Modifier
                            .fillMaxSize()
                            .scale(nextScale)
                            .offset(y = nextOffsetY)
                            .alpha(nextAlpha)
                    )
                }

                // Top active card
                val topGem = activeGems[0]
                val rotation = offsetX.value * 0.035f

                // Sweeping motion drag modifier
                val dragModifier = Modifier
                    .fillMaxSize()
                    .scale(topScale)
                    .offset { IntOffset(offsetX.value.roundToInt(), offsetY.value.roundToInt()) }
                    .rotate(rotation)
                    .pointerInput(topGem.id) {
                        detectDragGestures(
                            onDragEnd = {
                                val threshold = 20f
                                val x = offsetX.value
                                val y = offsetY.value

                                coroutineScope.launch {
                                    val springBackSpec = spring<Float>(
                                        dampingRatio = Spring.DampingRatioMediumBouncy,
                                        stiffness = Spring.StiffnessMedium
                                    )
                                    val exitSpringSpec = spring<Float>(
                                        dampingRatio = Spring.DampingRatioLowBouncy,
                                        stiffness = Spring.StiffnessHigh
                                    )
                                    when {
                                        // Swipe Right (Like/Save)
                                        x > threshold && abs(x) > abs(y) -> {
                                            haptic.performHapticFeedback(HapticFeedbackType.LongPress)
                                            offsetX.animateTo(1200f, exitSpringSpec)
                                            onSwipeRight(topGem)
                                            offsetX.snapTo(0f)
                                            offsetY.snapTo(0f)
                                        }
                                        // Swipe Left (Pass)
                                        x < -threshold && abs(x) > abs(y) -> {
                                            haptic.performHapticFeedback(HapticFeedbackType.LongPress)
                                            offsetX.animateTo(-1200f, exitSpringSpec)
                                            onSwipeLeft(topGem)
                                            offsetX.snapTo(0f)
                                            offsetY.snapTo(0f)
                                        }
                                        // Swipe Up (Buy)
                                        y < -threshold && abs(y) > abs(x) -> {
                                            haptic.performHapticFeedback(HapticFeedbackType.LongPress)
                                            offsetY.animateTo(-1200f, exitSpringSpec)
                                            onSwipeUp(topGem)
                                            offsetX.snapTo(0f)
                                            offsetY.snapTo(0f)
                                        }
                                        // Swipe Down (Details)
                                        y > threshold && abs(y) > abs(x) -> {
                                            haptic.performHapticFeedback(HapticFeedbackType.LongPress)
                                            offsetY.animateTo(1200f, exitSpringSpec)
                                            onSwipeDown(topGem)
                                            offsetX.snapTo(0f)
                                            offsetY.snapTo(0f)
                                        }
                                        // Subtle spring-back bounce animation if threshold is not met
                                        else -> {
                                            launch { offsetX.animateTo(0f, springBackSpec) }
                                            launch { offsetY.animateTo(0f, springBackSpec) }
                                        }
                                    }
                                }
                            },
                            onDrag = { change, dragAmount ->
                                change.consume()
                                coroutineScope.launch {
                                    offsetX.snapTo(offsetX.value + dragAmount.x)
                                    offsetY.snapTo(offsetY.value + dragAmount.y)
                                }
                            }
                        )
                    }

                Box(modifier = dragModifier) {
                    GemCard(
                        gem = topGem,
                        onExpandDetails = { onSwipeDown(topGem) },
                        onBuy = { onSwipeUp(topGem) }
                    )

                    // Overlay Badges during sweeping drag!
                    val curX = offsetX.value
                    val curY = offsetY.value

                    // RIGHT -> LIKE / SAVE (Green)
                    if (curX > 80f && abs(curX) > abs(curY)) {
                        val alpha = ((curX - 80f) / 200f).coerceIn(0f, 1f)
                        SwipeOverlayBadge(
                            text = "SAVED",
                            color = EmeraldGreen,
                            modifier = Modifier
                                .align(Alignment.TopStart)
                                .padding(24.dp)
                                .rotate(-15f)
                                .alpha(alpha)
                        )
                    }

                    // LEFT -> PASS (Red)
                    if (curX < -80f && abs(curX) > abs(curY)) {
                        val alpha = ((-curX - 80f) / 200f).coerceIn(0f, 1f)
                        SwipeOverlayBadge(
                            text = "PASS",
                            color = PassRed,
                            modifier = Modifier
                                .align(Alignment.TopEnd)
                                .padding(24.dp)
                                .rotate(15f)
                                .alpha(alpha)
                        )
                    }

                    // UP -> BUY NOW (Gold)
                    if (curY < -80f && abs(curY) > abs(curX)) {
                        val alpha = ((-curY - 80f) / 200f).coerceIn(0f, 1f)
                        SwipeOverlayBadge(
                            text = "BUY NOW",
                            color = GoldAccent,
                            modifier = Modifier
                                .align(Alignment.BottomCenter)
                                .padding(bottom = 60.dp)
                                .alpha(alpha)
                        )
                    }

                    // DOWN -> DETAILS (Blue)
                    if (curY > 80f && abs(curY) > abs(curX)) {
                        val alpha = ((curY - 80f) / 200f).coerceIn(0f, 1f)
                        SwipeOverlayBadge(
                            text = "DETAILS",
                            color = NavyPrimary,
                            modifier = Modifier
                                .align(Alignment.TopCenter)
                                .padding(top = 60.dp)
                                .alpha(alpha)
                        )
                    }
                }
            }
        }

        // Gesture Action Guide Bar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp, vertical = 2.dp),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(text = "↑ Swipe Up: Buy", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
            Text(text = "→ Right: Save", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
            Text(text = "↓ Down: Specs", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
        }

        Spacer(modifier = Modifier.height(6.dp))

        // Floating Action Buttons Bar (Pass, Details, Save, Buy)
        if (activeGems.isNotEmpty()) {
            val topGem = activeGems[0]
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 12.dp, start = 24.dp, end = 24.dp),
                horizontalArrangement = Arrangement.SpaceEvenly,
                verticalAlignment = Alignment.CenterVertically
            ) {
                // Pass (Red)
                FloatingActionButton(
                    onClick = {
                        haptic.performHapticFeedback(HapticFeedbackType.LongPress)
                        coroutineScope.launch {
                            offsetX.animateTo(-1200f, tween(250))
                            onSwipeLeft(topGem)
                            offsetX.snapTo(0f)
                        }
                    },
                    containerColor = Color(0xFFFFEBEE),
                    contentColor = PassRed,
                    shape = CircleShape,
                    elevation = FloatingActionButtonDefaults.elevation(defaultElevation = 4.dp),
                    modifier = Modifier.size(54.dp)
                ) {
                    Icon(imageVector = Icons.Filled.Close, contentDescription = "Pass")
                }

                // Details (Blue)
                FloatingActionButton(
                    onClick = {
                        haptic.performHapticFeedback(HapticFeedbackType.LongPress)
                        onSwipeDown(topGem)
                    },
                    containerColor = Color(0xFFE3F2FD),
                    contentColor = NavyPrimary,
                    shape = CircleShape,
                    elevation = FloatingActionButtonDefaults.elevation(defaultElevation = 4.dp),
                    modifier = Modifier.size(50.dp)
                ) {
                    Icon(imageVector = Icons.Filled.Info, contentDescription = "Details")
                }

                // Save / Like (Green)
                FloatingActionButton(
                    onClick = {
                        haptic.performHapticFeedback(HapticFeedbackType.LongPress)
                        coroutineScope.launch {
                            offsetX.animateTo(1200f, tween(250))
                            onSwipeRight(topGem)
                            offsetX.snapTo(0f)
                        }
                    },
                    containerColor = Color(0xFFE8F5E9),
                    contentColor = EmeraldGreen,
                    shape = CircleShape,
                    elevation = FloatingActionButtonDefaults.elevation(defaultElevation = 4.dp),
                    modifier = Modifier.size(54.dp)
                ) {
                    Icon(imageVector = Icons.Filled.Favorite, contentDescription = "Save")
                }

                // Buy (Gold)
                FloatingActionButton(
                    onClick = {
                        haptic.performHapticFeedback(HapticFeedbackType.LongPress)
                        onSwipeUp(topGem)
                    },
                    containerColor = Color(0xFFFFF8E1),
                    contentColor = GoldAccent,
                    shape = CircleShape,
                    elevation = FloatingActionButtonDefaults.elevation(defaultElevation = 6.dp),
                    modifier = Modifier.size(60.dp)
                ) {
                    Icon(
                        imageVector = Icons.Filled.ShoppingBag,
                        contentDescription = "Buy Gemstone",
                        modifier = Modifier.size(26.dp)
                    )
                }
            }
        }
    }
}

@Composable
private fun SwipeOverlayBadge(
    text: String,
    color: Color,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(12.dp),
        color = color.copy(alpha = 0.92f),
        shadowElevation = 8.dp
    ) {
        Text(
            text = text,
            modifier = Modifier.padding(horizontal = 20.dp, vertical = 10.dp),
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.ExtraBold,
            color = Color.White,
            letterSpacing = 2.sp
        )
    }
}

@Composable
private fun EmptyDeckView(onResetDeck: () -> Unit) {
    Surface(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        shape = RoundedCornerShape(24.dp),
        color = Color.White,
        shadowElevation = 4.dp
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(32.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Icon(
                imageVector = Icons.Filled.ShoppingBag,
                contentDescription = null,
                tint = NavyPrimary,
                modifier = Modifier.size(64.dp)
            )
            Spacer(modifier = Modifier.height(16.dp))
            Text(
                text = "End of High Jewelry Deck",
                style = MaterialTheme.typography.titleLarge,
                fontWeight = FontWeight.Bold,
                color = NavyPrimary
            )
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = "You've viewed all available rare gemstones matching your active filters.",
                style = MaterialTheme.typography.bodyMedium,
                color = TextSecondary,
                textAlign = androidx.compose.ui.text.style.TextAlign.Center
            )
            Spacer(modifier = Modifier.height(24.dp))
            Surface(
                onClick = onResetDeck,
                shape = RoundedCornerShape(16.dp),
                color = NavyPrimary
            ) {
                Text(
                    text = "Replay Deck",
                    modifier = Modifier.padding(horizontal = 24.dp, vertical = 12.dp),
                    style = MaterialTheme.typography.labelLarge,
                    color = Color.White,
                    fontWeight = FontWeight.Bold
                )
            }
        }
    }
}
