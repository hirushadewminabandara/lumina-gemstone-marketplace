package com.example.ui.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.FilterList
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.filled.KeyboardArrowUp
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.RangeSlider
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.model.FilterState
import com.example.ui.theme.IceBlueAccent
import com.example.ui.theme.LightBlueContainer
import com.example.ui.theme.NavyContainer
import com.example.ui.theme.NavyPrimary
import com.example.ui.theme.TextPrimary
import com.example.ui.theme.TextSecondary

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun FilterBar(
    filterState: FilterState,
    matchCount: Int,
    onFilterChange: (FilterState) -> Unit,
    onToggleExpand: () -> Unit,
    onReset: () -> Unit,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier
            .fillMaxWidth()
            .testTag("filter_bar"),
        color = Color.White,
        shadowElevation = 4.dp,
        shape = androidx.compose.ui.graphics.RectangleShape
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 10.dp)
        ) {
            // Inline Top Bar: Gem Type Selector + Filter Toggle Button
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                // Gem Types Horizontal Chips
                LazyRow(
                    modifier = Modifier.weight(1f),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    // "All" chip
                    item {
                        val isAllSelected = filterState.selectedGemTypes.isEmpty()
                        FilterChip(
                            selected = isAllSelected,
                            onClick = {
                                onFilterChange(filterState.copy(selectedGemTypes = emptySet()))
                            },
                            label = { Text("All Gems", fontWeight = FontWeight.Bold) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = NavyPrimary,
                                selectedLabelColor = Color.White,
                                containerColor = LightBlueContainer,
                                labelColor = NavyPrimary
                            ),
                            shape = RoundedCornerShape(16.dp)
                        )
                    }

                    items(FilterState.ALL_GEM_TYPES) { type ->
                        val isSelected = filterState.selectedGemTypes.contains(type)
                        FilterChip(
                            selected = isSelected,
                            onClick = {
                                val newTypes = if (isSelected) {
                                    filterState.selectedGemTypes - type
                                } else {
                                    filterState.selectedGemTypes + type
                                }
                                onFilterChange(filterState.copy(selectedGemTypes = newTypes))
                            },
                            label = { Text(type) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = NavyPrimary,
                                selectedLabelColor = Color.White,
                                containerColor = Color(0xFFF2F4F6),
                                labelColor = TextPrimary
                            ),
                            shape = RoundedCornerShape(16.dp)
                        )
                    }
                }

                Spacer(modifier = Modifier.width(8.dp))

                // Filter expand/collapse button
                Surface(
                    onClick = onToggleExpand,
                    shape = RoundedCornerShape(16.dp),
                    color = if (filterState.isExpanded) LightBlueContainer else Color(0xFFF2F4F6)
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = Icons.Filled.FilterList,
                            contentDescription = "Filters",
                            tint = NavyPrimary,
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(modifier = Modifier.width(4.dp))
                        Icon(
                            imageVector = if (filterState.isExpanded) Icons.Filled.KeyboardArrowUp else Icons.Filled.KeyboardArrowDown,
                            contentDescription = null,
                            tint = NavyPrimary,
                            modifier = Modifier.size(18.dp)
                        )
                    }
                }
            }

            // Results count sub-bar
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 4.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "$matchCount gemstones available",
                    style = MaterialTheme.typography.labelSmall,
                    color = TextSecondary,
                    fontWeight = FontWeight.Medium
                )

                if (filterState.selectedGemTypes.isNotEmpty() ||
                    filterState.maxPrice < 500000f ||
                    filterState.maxCarat < 50f ||
                    filterState.selectedClarityGrades.isNotEmpty() ||
                    filterState.selectedColors.isNotEmpty()
                ) {
                    TextButton(
                        onClick = onReset,
                        contentPadding = androidx.compose.foundation.layout.PaddingValues(0.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Refresh,
                            contentDescription = "Reset",
                            modifier = Modifier.size(14.dp),
                            tint = NavyPrimary
                        )
                        Spacer(modifier = Modifier.width(2.dp))
                        Text(
                            text = "Reset Filters",
                            style = MaterialTheme.typography.labelSmall,
                            color = NavyPrimary,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }

            // Expanded Inline Filter Panel
            AnimatedVisibility(
                visible = filterState.isExpanded,
                enter = expandVertically() + fadeIn(),
                exit = shrinkVertically() + fadeOut()
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 12.dp)
                ) {
                    // Max Price Slider ($0 to $500,000+)
                    Column {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(
                                text = "MAX PRICE",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = TextSecondary,
                                letterSpacing = 1.sp
                            )
                            Text(
                                text = if (filterState.maxPrice >= 500000f) "$500k+" else "$${String.format("%,.0f", filterState.maxPrice)}",
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.Bold,
                                color = NavyPrimary
                            )
                        }
                        Slider(
                            value = filterState.maxPrice,
                            onValueChange = { onFilterChange(filterState.copy(maxPrice = it)) },
                            valueRange = 1000f..500000f,
                            colors = SliderDefaults.colors(
                                thumbColor = NavyPrimary,
                                activeTrackColor = NavyPrimary,
                                inactiveTrackColor = IceBlueAccent
                            )
                        )
                    }

                    Spacer(modifier = Modifier.height(8.dp))

                    // Carat Size Slider (0 to 50 ct)
                    Column {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(
                                text = "CARAT SIZE",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = TextSecondary,
                                letterSpacing = 1.sp
                            )
                            Text(
                                text = "Up to ${String.format("%.1f", filterState.maxCarat)} ct",
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.Bold,
                                color = NavyPrimary
                            )
                        }
                        Slider(
                            value = filterState.maxCarat,
                            onValueChange = { onFilterChange(filterState.copy(maxCarat = it)) },
                            valueRange = 0.5f..50f,
                            colors = SliderDefaults.colors(
                                thumbColor = NavyPrimary,
                                activeTrackColor = NavyPrimary,
                                inactiveTrackColor = IceBlueAccent
                            )
                        )
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    // Clarity Grade Selector
                    Text(
                        text = "CLARITY GRADE",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Bold,
                        color = TextSecondary,
                        letterSpacing = 1.sp
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    FlowRow(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        FilterState.ALL_CLARITY_GRADES.forEach { grade ->
                            val isSelected = filterState.selectedClarityGrades.contains(grade)
                            Surface(
                                modifier = Modifier.clickable {
                                    val newGrades = if (isSelected) {
                                        filterState.selectedClarityGrades - grade
                                    } else {
                                        filterState.selectedClarityGrades + grade
                                    }
                                    onFilterChange(filterState.copy(selectedClarityGrades = newGrades))
                                },
                                shape = RoundedCornerShape(8.dp),
                                color = if (isSelected) NavyPrimary else Color(0xFFF2F4F6)
                            ) {
                                Text(
                                    text = grade,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = if (isSelected) Color.White else TextPrimary,
                                    fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    // Color Selector (10 Color Swatches)
                    Text(
                        text = "GEM COLOR SWATCHES",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Bold,
                        color = TextSecondary,
                        letterSpacing = 1.sp
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        FilterState.COLOR_SWATCHES.forEach { swatch ->
                            val isSelected = filterState.selectedColors.contains(swatch.colorGradeCode)
                            Box(
                                modifier = Modifier
                                    .size(30.dp)
                                    .clip(CircleShape)
                                    .background(Color(swatch.hexColor))
                                    .border(
                                        width = if (isSelected) 2.5.dp else 1.dp,
                                        color = if (isSelected) NavyPrimary else Color(0xFFC3C6D4),
                                        shape = CircleShape
                                    )
                                    .clickable {
                                        val newColors = if (isSelected) {
                                            filterState.selectedColors - swatch.colorGradeCode
                                        } else {
                                            filterState.selectedColors + swatch.colorGradeCode
                                        }
                                        onFilterChange(filterState.copy(selectedColors = newColors))
                                    },
                                contentAlignment = Alignment.Center
                            ) {
                                if (isSelected) {
                                    Icon(
                                        imageVector = Icons.Filled.Check,
                                        contentDescription = swatch.name,
                                        tint = if (swatch.hexColor == 0xFFF0F4F8 || swatch.hexColor == 0xFFE1E8ED || swatch.hexColor == 0xFFFFD700) Color.Black else Color.White,
                                        modifier = Modifier.size(16.dp)
                                    )
                                }
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))
                }
            }
        }
    }
}
