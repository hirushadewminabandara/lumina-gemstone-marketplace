package com.example

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.HelpOutline
import androidx.compose.material.icons.filled.AccountCircle
import androidx.compose.material.icons.filled.Diamond
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.GridView
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Swipe
import androidx.compose.material.icons.outlined.Diamond
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.outlined.GridView
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.CenterAlignedTopAppBar
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.example.ui.GemViewModel
import com.example.ui.ProfileType
import com.example.ui.components.AddGemDialog
import com.example.ui.components.BuyConfirmationDialog
import com.example.ui.components.FilterBar
import com.example.ui.components.GemDetailSheet
import com.example.ui.components.SwipeDeck
import com.example.ui.screens.CatalogGridScreen
import com.example.ui.screens.HowToUseDialog
import com.example.ui.screens.LoginScreen
import com.example.ui.screens.ProfileScreen
import com.example.ui.screens.SavedGemsScreen
import com.example.ui.theme.EmeraldGreen
import com.example.ui.theme.LightBlueContainer
import com.example.ui.theme.MyApplicationTheme
import com.example.ui.theme.NavyContainer
import com.example.ui.theme.NavyPrimary
import com.example.ui.theme.TextPrimary
import com.example.ui.theme.TextSecondary

import androidx.compose.material.icons.filled.FilterList
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items

import androidx.compose.material.icons.filled.LocalFireDepartment
import androidx.compose.foundation.BorderStroke
import com.example.ui.components.DailyRewardDialog

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MyApplicationTheme {
                LuminaMainApp()
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun LuminaMainApp(viewModel: GemViewModel = viewModel()) {
    val isLoggedIn by viewModel.isLoggedIn.collectAsState()
    val showHowToUse by viewModel.showHowToUse.collectAsState()
    val profileType by viewModel.profileType.collectAsState()
    val userName by viewModel.userName.collectAsState()
    val sellerBusinessName by viewModel.sellerBusinessName.collectAsState()
    val sellerListedGems by viewModel.sellerListedGems.collectAsState()

    val filterState by viewModel.filterState.collectAsState()
    val filteredGems by viewModel.filteredGems.collectAsState()
    val currentCardIndex by viewModel.currentCardIndex.collectAsState()
    val savedGemIds by viewModel.savedGemIds.collectAsState()
    val purchasedGems by viewModel.purchasedGems.collectAsState()
    val activeDetailGem by viewModel.activeDetailGem.collectAsState()
    val activeBuyGem by viewModel.activeBuyGem.collectAsState()
    val toastMessage by viewModel.toastMessage.collectAsState()
    val allGems by viewModel.allGems.collectAsState()

    val dailyStreakCount by viewModel.dailyStreakCount.collectAsState()
    val pointsBalance by viewModel.pointsBalance.collectAsState()
    val isClaimedToday by viewModel.isClaimedToday.collectAsState()
    val showDailyRewardDialog by viewModel.showDailyRewardDialog.collectAsState()

    var selectedTab by remember { mutableIntStateOf(0) } // 0: Deck, 1: Saved, 2: Catalog Grid, 3: Profile
    var showAddGemDialog by remember { mutableStateOf(false) }
    val snackbarHostState = remember { SnackbarHostState() }

    LaunchedEffect(toastMessage) {
        toastMessage?.let {
            snackbarHostState.showSnackbar(it)
            viewModel.clearToast()
        }
    }

    val savedGemsList = remember(allGems, savedGemIds) {
        allGems.filter { savedGemIds.contains(it.id) }
    }

    // 1. Show Login Screen first if not logged in
    if (!isLoggedIn) {
        LoginScreen(
            onLogin = { name, email, selectedType ->
                viewModel.login(name, email, selectedType)
            }
        )
        return
    }

    // 2. Main Application Scaffold once authenticated
    Scaffold(
        modifier = Modifier
            .fillMaxSize()
            .testTag("lumina_main_app"),
        snackbarHost = { SnackbarHost(snackbarHostState) },
        topBar = {
            Column {
                CenterAlignedTopAppBar(
                    title = {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(
                                imageVector = Icons.Filled.Diamond,
                                contentDescription = null,
                                tint = NavyPrimary,
                                modifier = Modifier.size(22.dp)
                            )
                            Spacer(modifier = Modifier.width(8.dp))
                            Text(
                                text = "L U M I N A",
                                style = MaterialTheme.typography.titleLarge,
                                fontFamily = FontFamily.Serif,
                                fontWeight = FontWeight.ExtraBold,
                                color = NavyPrimary,
                                letterSpacing = 4.sp
                            )
                        }
                    },
                    colors = TopAppBarDefaults.centerAlignedTopAppBarColors(
                        containerColor = Color.White
                    ),
                    actions = {
                        // "How to use" guide button
                        IconButton(onClick = { viewModel.openHowToUse() }) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.HelpOutline,
                                contentDescription = "How to use",
                                tint = NavyPrimary
                            )
                        }

                        // Profile / Account switcher button
                        IconButton(onClick = { selectedTab = 3 }) {
                            Icon(
                                imageVector = Icons.Filled.AccountCircle,
                                contentDescription = "Profile",
                                tint = NavyPrimary
                            )
                        }
                    }
                )

                // FilterBar Component
                FilterBar(
                    filterState = filterState,
                    matchCount = filteredGems.size,
                    onFilterChange = { viewModel.updateFilter(it) },
                    onToggleExpand = { viewModel.toggleFilterExpanded() },
                    onReset = { viewModel.resetFilters() }
                )
            }
        },
        bottomBar = {
            NavigationBar(
                containerColor = Color.White,
                tonalElevation = 8.dp
            ) {
                NavigationBarItem(
                    selected = selectedTab == 0,
                    onClick = { selectedTab = 0 },
                    icon = {
                        Icon(
                            imageVector = Icons.Filled.Diamond,
                            contentDescription = "Swipe Deck"
                        )
                    },
                    label = { Text("Swipe Deck", fontSize = 11.sp, fontWeight = FontWeight.Bold) },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = NavyPrimary,
                        selectedTextColor = NavyPrimary,
                        indicatorColor = LightBlueContainer
                    )
                )

                NavigationBarItem(
                    selected = selectedTab == 1,
                    onClick = { selectedTab = 1 },
                    icon = {
                        BadgedBox(
                            badge = {
                                if (savedGemIds.isNotEmpty()) {
                                    Badge(containerColor = EmeraldGreen, contentColor = Color.White) {
                                        Text("${savedGemIds.size}")
                                    }
                                }
                            }
                        ) {
                            Icon(
                                imageVector = if (selectedTab == 1) Icons.Filled.Favorite else Icons.Outlined.FavoriteBorder,
                                contentDescription = "My Favorites"
                            )
                        }
                    },
                    label = { Text("My Favorites", fontSize = 11.sp, fontWeight = FontWeight.Bold) },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = EmeraldGreen,
                        selectedTextColor = EmeraldGreen,
                        indicatorColor = Color(0xFFE8F5E9)
                    )
                )

                NavigationBarItem(
                    selected = selectedTab == 2,
                    onClick = { selectedTab = 2 },
                    icon = {
                        Icon(
                            imageVector = Icons.Filled.GridView,
                            contentDescription = "Gallery Grid"
                        )
                    },
                    label = { Text("Gallery", fontSize = 11.sp, fontWeight = FontWeight.Bold) },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = NavyPrimary,
                        selectedTextColor = NavyPrimary,
                        indicatorColor = LightBlueContainer
                    )
                )

                NavigationBarItem(
                    selected = selectedTab == 3,
                    onClick = { selectedTab = 3 },
                    icon = {
                        Icon(
                            imageVector = if (selectedTab == 3) Icons.Filled.Person else Icons.Outlined.Person,
                            contentDescription = "Profile"
                        )
                    },
                    label = { Text(if (profileType == ProfileType.BUYER) "Portfolio" else "Seller Dealer", fontSize = 11.sp, fontWeight = FontWeight.Bold) },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = NavyPrimary,
                        selectedTextColor = NavyPrimary,
                        indicatorColor = LightBlueContainer
                    )
                )
            }
        }
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .background(Color(0xFFF7F9FB))
        ) {
            when (selectedTab) {
                0 -> {
                    // Swipe Deck Screen (Liquid smooth swipe physics)
                    SwipeDeck(
                        gems = filteredGems,
                        currentIndex = currentCardIndex,
                        onSwipeRight = { viewModel.onSwipeRight(it) },
                        onSwipeLeft = { viewModel.onSwipeLeft(it) },
                        onSwipeUp = { viewModel.onSwipeUp(it) },
                        onSwipeDown = { viewModel.onSwipeDown(it) },
                        onResetDeck = { viewModel.resetCardDeck() }
                    )
                }

                1 -> {
                    // Saved Vault Screen
                    SavedGemsScreen(
                        savedGems = savedGemsList,
                        onOpenDetail = { viewModel.openDetail(it) },
                        onBuy = { viewModel.openBuyDialog(it) },
                        onRemoveSaved = { viewModel.toggleSaved(it) }
                    )
                }

                2 -> {
                    // Catalog Grid Screen
                    CatalogGridScreen(
                        gems = filteredGems,
                        savedGemIds = savedGemIds,
                        onOpenDetail = { viewModel.openDetail(it) },
                        onToggleSave = { viewModel.toggleSaved(it) }
                    )
                }

                3 -> {
                    // Profile / Portfolio & Seller Dashboard Screen
                    ProfileScreen(
                        profileType = profileType,
                        userName = userName,
                        sellerBusinessName = sellerBusinessName,
                        purchasedGems = purchasedGems,
                        savedCount = savedGemIds.size,
                        sellerListedGems = sellerListedGems,
                        dailyStreakCount = dailyStreakCount,
                        pointsBalance = pointsBalance,
                        isClaimedToday = isClaimedToday,
                        onOpenDailyReward = { viewModel.openDailyReward() },
                        onToggleProfileType = { viewModel.setProfileType(it) },
                        onOpenAddGemDialog = { showAddGemDialog = true },
                        onRemoveSellerGem = { viewModel.removeSellerGem(it) },
                        onOpenDetail = { viewModel.openDetail(it) }
                    )
                }
            }
        }
    }

    // Daily Retention Reward Dialog
    if (showDailyRewardDialog) {
        DailyRewardDialog(
            streakCount = dailyStreakCount,
            pointsBalance = pointsBalance,
            isClaimedToday = isClaimedToday,
            onClaimReward = { viewModel.claimDailyReward() },
            onDismiss = { viewModel.dismissDailyReward() }
        )
    }

    // "How to use this app" Onboarding Guide Dialog
    if (showHowToUse) {
        HowToUseDialog(
            profileType = profileType,
            onDismiss = { viewModel.dismissHowToUse() }
        )
    }

    // Modal Details Sheet (Swiped Down or Clicked Details)
    if (activeDetailGem != null) {
        GemDetailSheet(
            gem = activeDetailGem,
            isSaved = savedGemIds.contains(activeDetailGem?.id),
            onDismiss = { viewModel.closeDetail() },
            onBuy = { viewModel.openBuyDialog(it) },
            onToggleSave = { viewModel.toggleSaved(it) }
        )
    }

    // Buy Confirmation Dialog (Swiped Up or Clicked Buy)
    if (activeBuyGem != null) {
        BuyConfirmationDialog(
            gem = activeBuyGem,
            onDismiss = { viewModel.closeBuyDialog() },
            onConfirmPurchase = { viewModel.confirmPurchase(it) }
        )
    }

    // Seller Listing Dialog (List New Gemstone)
    if (showAddGemDialog) {
        AddGemDialog(
            onDismiss = { showAddGemDialog = false },
            onSubmitGem = { name, type, price, carat, clarity, colorGrade, certType, certNumber, origin, description ->
                viewModel.listNewGemstoneBySeller(
                    name = name,
                    type = type,
                    price = price,
                    carat = carat,
                    clarity = clarity,
                    colorGrade = colorGrade,
                    certType = certType,
                    certNumber = certNumber,
                    origin = origin,
                    description = description
                )
            }
        )
    }
}
