package com.example.ui.components

import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import coil.request.ImageRequest
import com.example.model.Gemstone
import kotlinx.coroutines.delay

/**
 * A gemstone image loader component that starts with a heavily blurred placeholder
 * and smoothly transitions into crisp high-resolution detail.
 * This improves perceived performance and visual feedback during swiping.
 */
@Composable
fun ProgressiveGemImage(
    gem: Gemstone,
    modifier: Modifier = Modifier,
    selectedAngleIndex: Int = 0,
    onClick: () -> Unit = {}
) {
    // Unique key so swiping to a new gem or changing view angle triggers progressive loading
    val gemKey = "${gem.id}_$selectedAngleIndex"

    var isLoaded by remember(gemKey) { mutableStateOf(false) }

    // Animate blur from 24dp (heavily blurred placeholder) down to 0dp (crisp high-res)
    val blurRadius by animateFloatAsState(
        targetValue = if (isLoaded) 0f else 24f,
        animationSpec = tween(durationMillis = 450, easing = FastOutSlowInEasing),
        label = "blurAnimation"
    )

    // Animate scale subtly as high-res resolves
    val scaleFactor by animateFloatAsState(
        targetValue = if (isLoaded) 1f else 0.92f,
        animationSpec = tween(durationMillis = 400, easing = FastOutSlowInEasing),
        label = "scaleAnimation"
    )

    // Animate image opacity/alpha for smooth crossfade from placeholder
    val highResAlpha by animateFloatAsState(
        targetValue = if (isLoaded) 1f else 0.4f,
        animationSpec = tween(durationMillis = 350),
        label = "alphaAnimation"
    )

    // Simulate instant high-speed blurred preview transitioning to high-res render
    LaunchedEffect(gemKey) {
        isLoaded = false
        delay(120) // Fast 120ms initial blurred preview phase
        isLoaded = true
    }

    Box(
        modifier = modifier.clickable { onClick() },
        contentAlignment = Alignment.Center
    ) {
        // Blurred background color glow based on gemstone swatch
        Box(
            modifier = Modifier
                .fillMaxSize(0.85f)
                .clip(CircleShape)
                .blur(if (blurRadius > 0f) (blurRadius * 1.5f).dp else 0.dp)
                .background(
                    Brush.radialGradient(
                        colors = listOf(
                            Color(gem.colorSwatchHex).copy(alpha = 0.35f),
                            Color(gem.colorSwatchHex).copy(alpha = 0.1f),
                            Color.Transparent
                        )
                    )
                )
        )

        // Low-resolution / Blurred Placeholder representation
        if (blurRadius > 0.5f) {
            Box(
                modifier = Modifier
                    .fillMaxSize(0.8f)
                    .clip(CircleShape)
                    .blur(blurRadius.dp)
                    .background(
                        Brush.radialGradient(
                            colors = listOf(
                                Color(gem.colorSwatchHex).copy(alpha = 0.6f),
                                Color.White.copy(alpha = 0.8f)
                            )
                        )
                    )
            )
        }

        // High-resolution gemstone image with progressive blur-to-sharp transition
        Box(
            modifier = Modifier
                .fillMaxSize(0.85f)
                .scale(scaleFactor)
                .graphicsLayer { alpha = highResAlpha }
                .then(
                    if (blurRadius > 0.5f) Modifier.blur(blurRadius.dp) else Modifier
                ),
            contentAlignment = Alignment.Center
        ) {
            val context = LocalContext.current
            val imageSource: Any = gem.imageUrl ?: gem.drawableResId ?: getRealGemstoneImageUrl(gem.type, gem.id)

            AsyncImage(
                model = ImageRequest.Builder(context)
                    .data(imageSource)
                    .crossfade(true)
                    .diskCachePolicy(coil.request.CachePolicy.ENABLED)
                    .memoryCachePolicy(coil.request.CachePolicy.ENABLED)
                    .build(),
                contentDescription = gem.name,
                modifier = Modifier.fillMaxSize(),
                contentScale = ContentScale.Fit,
                error = painterResource(id = gem.drawableResId ?: com.example.R.drawable.img_diamond_1786287499148)
            )
        }

        // HD Quality Badge indicator during load
        if (!isLoaded) {
            Surface(
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .padding(bottom = 8.dp),
                shape = RoundedCornerShape(12.dp),
                color = Color.Black.copy(alpha = 0.55f)
            ) {
                Text(
                    text = "HD RENDERING...",
                    style = MaterialTheme.typography.labelSmall,
                    color = Color.White,
                    fontSize = 9.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                )
            }
        }
    }
}

/**
 * Returns a high-resolution gemstone photographic image URL based on gemstone type and id,
 * ensuring all 50+ gems display real high-res photography.
 */
fun getRealGemstoneImageUrl(type: String, id: String): String {
    val cleanType = type.trim().lowercase()
    val hash = kotlin.math.abs(id.hashCode())
    
    return when {
        cleanType.contains("diamond") -> {
            val urls = listOf(
                "https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=800",
                "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=800",
                "https://images.unsplash.com/photo-1615655406736-b37c4fabf923?q=80&w=800"
            )
            urls[hash % urls.size]
        }
        cleanType.contains("sapphire") -> {
            val urls = listOf(
                "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=800",
                "https://images.unsplash.com/photo-1611591475165-f938d227db04?q=80&w=800",
                "https://images.unsplash.com/photo-1598560917505-59a3ad559071?q=80&w=800"
            )
            urls[hash % urls.size]
        }
        cleanType.contains("emerald") -> {
            val urls = listOf(
                "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=800",
                "https://images.unsplash.com/photo-1600003014755-ba31aa59c4b6?q=80&w=800"
            )
            urls[hash % urls.size]
        }
        cleanType.contains("ruby") -> {
            val urls = listOf(
                "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=800",
                "https://images.unsplash.com/photo-1598560917505-59a3ad559071?q=80&w=800"
            )
            urls[hash % urls.size]
        }
        cleanType.contains("tanzanite") || cleanType.contains("amethyst") -> {
            "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=800"
        }
        cleanType.contains("opal") -> {
            "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=800"
        }
        cleanType.contains("alexandrite") || cleanType.contains("aquamarine") || cleanType.contains("topaz") -> {
            "https://images.unsplash.com/photo-1611591475165-f938d227db04?q=80&w=800"
        }
        else -> {
            val fallbackUrls = listOf(
                "https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=800",
                "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=800",
                "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=800",
                "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=800"
            )
            fallbackUrls[hash % fallbackUrls.size]
        }
    }
}
