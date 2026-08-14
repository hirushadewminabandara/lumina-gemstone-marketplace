package com.example.ui

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.GemData
import com.example.model.FilterState
import com.example.model.Gemstone
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update

enum class ProfileType { BUYER, SELLER }

class GemViewModel : ViewModel() {

    // Auth & Onboarding Flow
    // Retention Hook: Daily Discovery Streak & Gem Loyalty Points
    private val _dailyStreakCount = MutableStateFlow(3)
    val dailyStreakCount: StateFlow<Int> = _dailyStreakCount

    private val _pointsBalance = MutableStateFlow(450)
    val pointsBalance: StateFlow<Int> = _pointsBalance

    private val _isClaimedToday = MutableStateFlow(false)
    val isClaimedToday: StateFlow<Boolean> = _isClaimedToday

    private val _showDailyRewardDialog = MutableStateFlow(false)
    val showDailyRewardDialog: StateFlow<Boolean> = _showDailyRewardDialog

    private val _isLoggedIn = MutableStateFlow(false)
    val isLoggedIn: StateFlow<Boolean> = _isLoggedIn

    private val _showHowToUse = MutableStateFlow(false)
    val showHowToUse: StateFlow<Boolean> = _showHowToUse

    private val _profileType = MutableStateFlow(ProfileType.BUYER)
    val profileType: StateFlow<ProfileType> = _profileType

    private val _userName = MutableStateFlow("Lord Alexander Vance")
    val userName: StateFlow<String> = _userName

    private val _userEmail = MutableStateFlow("vance.heritage@lumina.com")
    val userEmail: StateFlow<String> = _userEmail

    private val _sellerBusinessName = MutableStateFlow("Vance Heritage Gem Dealers")
    val sellerBusinessName: StateFlow<String> = _sellerBusinessName

    private val _sellerListedGems = MutableStateFlow<List<Gemstone>>(emptyList())
    val sellerListedGems: StateFlow<List<Gemstone>> = _sellerListedGems

    private val _allGems = MutableStateFlow<List<Gemstone>>(GemData.SAMPLE_GEMSTONES)
    val allGems: StateFlow<List<Gemstone>> = _allGems

    private val _filterState = MutableStateFlow(FilterState())
    val filterState: StateFlow<FilterState> = _filterState

    private val _currentCardIndex = MutableStateFlow(0)
    val currentCardIndex: StateFlow<Int> = _currentCardIndex

    private val _savedGemIds = MutableStateFlow<Set<String>>(emptySet())
    val savedGemIds: StateFlow<Set<String>> = _savedGemIds

    private val _passedGemIds = MutableStateFlow<Set<String>>(emptySet())
    val passedGemIds: StateFlow<Set<String>> = _passedGemIds

    private val _purchasedGems = MutableStateFlow<List<Gemstone>>(emptyList())
    val purchasedGems: StateFlow<List<Gemstone>> = _purchasedGems

    private val _activeDetailGem = MutableStateFlow<Gemstone?>(null)
    val activeDetailGem: StateFlow<Gemstone?> = _activeDetailGem

    private val _activeBuyGem = MutableStateFlow<Gemstone?>(null)
    val activeBuyGem: StateFlow<Gemstone?> = _activeBuyGem

    private val _toastMessage = MutableStateFlow<String?>(null)
    val toastMessage: StateFlow<String?> = _toastMessage

    val filteredGems: StateFlow<List<Gemstone>> = combine(_allGems, _filterState) { gems, filter ->
        gems.filter { gem ->
            val matchesType = filter.selectedGemTypes.isEmpty() || filter.selectedGemTypes.contains(gem.type)
            val matchesPrice = gem.price <= filter.maxPrice
            val matchesCarat = gem.carat in filter.minCarat..filter.maxCarat
            val matchesClarity = filter.selectedClarityGrades.isEmpty() || filter.selectedClarityGrades.contains(gem.clarity)
            val matchesColor = filter.selectedColors.isEmpty() || filter.selectedColors.any { colorCode ->
                gem.colorGrade.contains(colorCode, ignoreCase = true) || 
                gem.type.contains(colorCode, ignoreCase = true)
            }
            matchesType && matchesPrice && matchesCarat && matchesClarity && matchesColor
        }
    }.stateIn(viewModelScope, SharingStarted.Lazily, GemData.SAMPLE_GEMSTONES)

    fun login(name: String, email: String, selectedType: ProfileType) {
        if (name.isNotBlank()) _userName.value = name
        if (email.isNotBlank()) _userEmail.value = email
        _profileType.value = selectedType
        _isLoggedIn.value = true
        _showHowToUse.value = true // Open How To Use guide upon login!
        _toastMessage.value = "Welcome to Lumina Vault, ${_userName.value}!"
    }

    fun logout() {
        _isLoggedIn.value = false
        _showHowToUse.value = false
    }

    fun setProfileType(type: ProfileType) {
        _profileType.value = type
        _toastMessage.value = "Switched to ${if (type == ProfileType.BUYER) "Buyer Account" else "Seller Dealer Account"}"
    }

    fun openHowToUse() {
        _showHowToUse.value = true
    }

    fun dismissHowToUse() {
        _showHowToUse.value = false
    }

    fun listNewGemstoneBySeller(
        name: String,
        type: String,
        price: Double,
        carat: Double,
        clarity: String,
        colorGrade: String,
        certType: String,
        certNumber: String,
        origin: String,
        description: String
    ) {
        val newGem = Gemstone(
            id = "seller_gem_${System.currentTimeMillis()}",
            name = name,
            type = type,
            price = price,
            carat = carat,
            clarity = clarity,
            colorGrade = colorGrade,
            colorSwatchHex = 0xFF0F52BA,
            certType = certType,
            certificateNumber = certNumber.ifBlank { "GIA-${(1000000..9999999).random()}" },
            origin = origin.ifBlank { "Swiss Vault Deposit" },
            description = description.ifBlank { "Rare certified gemstone listed by authorized Lumina dealer ${_sellerBusinessName.value}." },
            sellerName = _sellerBusinessName.value,
            drawableResId = null
        )

        _sellerListedGems.update { listOf(newGem) + it }
        _allGems.update { listOf(newGem) + it }
        _currentCardIndex.value = 0
        _toastMessage.value = "✨ Gemstone '${name}' successfully listed for $${String.format("%,.0f", price)}!"
    }

    fun removeSellerGem(gem: Gemstone) {
        _sellerListedGems.update { list -> list.filter { it.id != gem.id } }
        _allGems.update { list -> list.filter { it.id != gem.id } }
        _toastMessage.value = "Removed ${gem.name} from active listings."
    }

    fun onSwipeRight(gem: Gemstone) {
        _savedGemIds.update { it + gem.id }
        _toastMessage.value = "Saved ${gem.name} to Vault!"
        advanceCard()
    }

    fun onSwipeLeft(gem: Gemstone) {
        _passedGemIds.update { it + gem.id }
        advanceCard()
    }

    fun onSwipeUp(gem: Gemstone) {
        _activeBuyGem.value = gem
    }

    fun onSwipeDown(gem: Gemstone) {
        _activeDetailGem.value = gem
    }

    fun advanceCard() {
        _currentCardIndex.update { it + 1 }
    }

    fun updateFilter(newFilter: FilterState) {
        _filterState.value = newFilter
        _currentCardIndex.value = 0
    }

    fun toggleFilterExpanded() {
        _filterState.update { it.copy(isExpanded = !it.isExpanded) }
    }

    fun openDetail(gem: Gemstone) {
        _activeDetailGem.value = gem
    }

    fun closeDetail() {
        _activeDetailGem.value = null
    }

    fun openBuyDialog(gem: Gemstone) {
        _activeBuyGem.value = gem
    }

    fun closeBuyDialog() {
        _activeBuyGem.value = null
    }

    fun confirmPurchase(gem: Gemstone) {
        _purchasedGems.update { it + gem }
        _toastMessage.value = "🎉 Congratulations! Purchased ${gem.name} for $${String.format("%,.0f", gem.price)}"
        _activeBuyGem.value = null
        advanceCard()
    }

    fun toggleSaved(gem: Gemstone) {
        _savedGemIds.update { set ->
            if (set.contains(gem.id)) set - gem.id else set + gem.id
        }
    }

    fun openDailyReward() {
        _showDailyRewardDialog.value = true
    }

    fun dismissDailyReward() {
        _showDailyRewardDialog.value = false
    }

    fun claimDailyReward() {
        if (!_isClaimedToday.value) {
            _isClaimedToday.value = true
            _dailyStreakCount.update { it + 1 }
            _pointsBalance.update { it + 100 }
            _toastMessage.value = "🔥 Streak Updated! You claimed 100 Lumina Gem Credits!"
        }
    }

    fun clearToast() {
        _toastMessage.value = null
    }

    fun resetCardDeck() {
        _currentCardIndex.value = 0
        _passedGemIds.value = emptySet()
    }

    fun resetFilters() {
        _filterState.value = FilterState()
        _currentCardIndex.value = 0
    }
}
