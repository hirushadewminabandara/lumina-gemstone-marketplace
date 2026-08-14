package com.example.model

data class ColorSwatchItem(
    val name: String,
    val hexColor: Long,
    val colorGradeCode: String
)

data class FilterState(
    val selectedGemTypes: Set<String> = emptySet(), // Empty means "All"
    val maxPrice: Float = 500000f,                   // Up to $500,000+
    val minCarat: Float = 0f,                        // 0 to 50 ct
    val maxCarat: Float = 50f,
    val selectedClarityGrades: Set<String> = emptySet(), // FL, IF, VVS1, VVS2, VS1, VS2, SI1, SI2
    val selectedColors: Set<String> = emptySet(),    // Color codes e.g. "D", "Blue", "Green", "Red", etc.
    val isExpanded: Boolean = false                  // Whether filter bar details are expanded
) {
    companion object {
        val ALL_GEM_TYPES = listOf(
            "Diamond",
            "Sapphire",
            "Emerald",
            "Ruby",
            "Seller Listing",
            "Tanzanite",
            "Opal",
            "Alexandrite",
            "Aquamarine",
            "Tourmaline",
            "Garnet",
            "Spinel",
            "Jade",
            "Topaz",
            "Peridot",
            "Beryl",
            "Benitoite",
            "Chrysoberyl",
            "Grandidierite",
            "Taaffeite",
            "Kunzite",
            "Sphene",
            "Zircon",
            "Amethyst",
            "Serendibite",
            "Fluorite",
            "Pearl",
            "Rhodochrosite"
        )

        val ALL_CLARITY_GRADES = listOf(
            "FL", "IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2"
        )

        val COLOR_SWATCHES = listOf(
            ColorSwatchItem("D-White", 0xFFF0F4F8, "D"),
            ColorSwatchItem("E/F White", 0xFFE1E8ED, "E/F"),
            ColorSwatchItem("Royal Blue", 0xFF003178, "Blue"),
            ColorSwatchItem("Emerald Green", 0xFF00875A, "Green"),
            ColorSwatchItem("Pigeon Red", 0xFFD32F2F, "Red"),
            ColorSwatchItem("Canary Yellow", 0xFFFFD700, "Yellow"),
            ColorSwatchItem("Fancy Pink", 0xFFFF80AB, "Pink"),
            ColorSwatchItem("Imperial Violet", 0xFF7B1FA2, "Violet"),
            ColorSwatchItem("Champagne", 0xFFD7CCC8, "Champagne"),
            ColorSwatchItem("Onyx Black", 0xFF212121, "Black")
        )
    }
}
