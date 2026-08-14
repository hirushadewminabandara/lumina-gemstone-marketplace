package com.example.model

import androidx.annotation.DrawableRes
import androidx.compose.ui.graphics.Color

data class Gemstone(
    val id: String,
    val name: String,
    val type: String,               // Diamond, Sapphire, Emerald, Ruby, Tanzanite, Opal, Alexandrite, Aquamarine
    val price: Double,
    val carat: Double,
    val clarity: String,            // FL, IF, VVS1, VVS2, VS1, VS2, SI1, SI2
    val colorGrade: String,         // D, E, F, Royal Blue, Vivid Green, Pigeon Blood, Canary Yellow, Fancy Pink, Violet, Teak
    val colorSwatchHex: Long,       // Color value hex e.g. 0xFF003178
    val cutGrade: String = "Ideal",  // Ideal, Excellent, Very Good
    val origin: String = "Global Reserve",
    val certificateNumber: String,  // e.g. "GIA 2489102"
    val certType: String = "GIA",   // GIA, AGS, SSEF, GRS
    val isCertified: Boolean = true,
    @DrawableRes val drawableResId: Int? = null,
    val imageUrl: String? = null,
    val description: String,
    val dimensions: String = "7.25 x 7.20 x 4.45 mm",
    val fluorescence: String = "None",
    val polish: String = "Excellent",
    val symmetry: String = "Excellent",
    val sellerName: String = "Lumina Heritage Vault",
    val sellerRating: Double = 4.9,
    val viewsCount: Int = 3
)
