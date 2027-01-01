// Lumina Vault state container (formerly the 1:1 Kotlin port, now with a real
// Supabase backend: auth, catalog, favorites, purchases, certificates, and a
// Stripe Checkout flow via Supabase Edge Functions — see AGENTS.md for parity notes).
//
// Resilience: when the backend is not configured or unreachable, the app falls back
// to the local in-memory catalog and the guest experience.

import type { User } from '@supabase/supabase-js';
import * as WebBrowser from 'expo-web-browser';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState } from 'react-native';
import {
  getCurrentSession,
  onAuthStateChange,
  signInWithEmail,
  signOutSession,
  signUpWithEmail,
} from '../data/auth';
import {
  CertificateRow,
  GemRow,
  createCheckout,
  createSellerListing,
  fetchCatalogRows,
  fetchCertificates,
  fetchCheckoutStatus,
  fetchFavoriteSlugs,
  fetchPaidPurchaseSlugs,
  removeSellerListing,
  rowToGemstone,
  setFavorite,
} from '../data/gemRepository';
import {
  loadCachedCatalog,
  loadCachedUserData,
  saveCachedCatalog,
  saveCachedFavorites,
  saveCachedUserData,
} from '../data/cache';
import { isBackendConfigured } from '../data/supabase';
import { SAMPLE_GEMSTONES } from '../data/GemData';
import { DEFAULT_FILTER_STATE, FilterState } from '../model/FilterState';
import { Gemstone } from '../model/Gemstone';
import { ProfileType } from '../model/ProfileType';
import { fmtMoney } from '../util/format';

export { ProfileType };

export interface GemViewModel {
  // Auth & Onboarding Flow
  dailyStreakCount: number;
  pointsBalance: number;
  isClaimedToday: boolean;
  showDailyRewardDialog: boolean;

  isLoggedIn: boolean;
  isGuest: boolean;
  isBackendConfigured: boolean;
  authInitializing: boolean;
  authBusy: boolean;
  authUser: User | null;
  showHowToUse: boolean;
  profileType: ProfileType;
  userName: string;
  userEmail: string;
  sellerBusinessName: string;
  sellerListedGems: Gemstone[];
  allGems: Gemstone[];

  filterState: FilterState;
  currentCardIndex: number;
  savedGemIds: Set<string>;
  passedGemIds: Set<string>;
  purchasedGems: Gemstone[];
  certificates: CertificateRow[];
  isCheckoutBusy: boolean;
  activeDetailGem: Gemstone | null;
  activeBuyGem: Gemstone | null;
  toastMessage: string | null;

  filteredGems: Gemstone[];

  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (email: string, password: string, fullName: string) => Promise<string | null>;
  loginAsGuest: (type: ProfileType) => void;
  logout: () => void;
  setProfileType: (type: ProfileType) => void;
  openHowToUse: () => void;
  dismissHowToUse: () => void;
  listNewGemstoneBySeller: (params: {
    name: string;
    type: string;
    price: number;
    carat: number;
    clarity: string;
    colorGrade: string;
    certType: string;
    certNumber: string;
    origin: string;
    description: string;
  }) => void;
  removeSellerGem: (gem: Gemstone) => void;
  onSwipeRight: (gem: Gemstone) => void;
  onSwipeLeft: (gem: Gemstone) => void;
  onSwipeUp: (gem: Gemstone) => void;
  onSwipeDown: (gem: Gemstone) => void;
  advanceCard: () => void;
  updateFilter: (newFilter: FilterState) => void;
  toggleFilterExpanded: () => void;
  openDetail: (gem: Gemstone) => void;
  closeDetail: () => void;
  openBuyDialog: (gem: Gemstone) => void;
  closeBuyDialog: () => void;
  confirmPurchase: (gem: Gemstone) => void;
  toggleSaved: (gem: Gemstone) => void;
  openDailyReward: () => void;
  dismissDailyReward: () => void;
  claimDailyReward: () => void;
  clearToast: () => void;
  resetCardDeck: () => void;
  resetFilters: () => void;
  pushToast: (message: string) => void;
}

const GemViewModelContext = createContext<GemViewModel | null>(null);

export function GemViewModelProvider({ children }: { children: React.ReactNode }) {
  const [dailyStreakCount, setDailyStreakCount] = useState(3);
  const [pointsBalance, setPointsBalance] = useState(450);
  const [isClaimedToday, setIsClaimedToday] = useState(false);
  const [showDailyRewardDialog, setShowDailyRewardDialog] = useState(false);

  const [authInitializing, setAuthInitializing] = useState(true);
  const [authBusy, setAuthBusy] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [showHowToUse, setShowHowToUse] = useState(false);
  const [profileType, setProfileTypeState] = useState<ProfileType>(ProfileType.BUYER);
  const [sellerBusinessName, setSellerBusinessName] = useState('Vance Heritage Gem Dealers');
  const [sellerListedGems, setSellerListedGems] = useState<Gemstone[]>([]);
  const [allGems, setAllGems] = useState<Gemstone[]>(SAMPLE_GEMSTONES);

  const [filterState, setFilterState] = useState<FilterState>(DEFAULT_FILTER_STATE);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [savedGemIds, setSavedGemIds] = useState<Set<string>>(new Set());
  const [passedGemIds, setPassedGemIds] = useState<Set<string>>(new Set());
  const [purchasedGemIds, setPurchasedGemIds] = useState<Set<string>>(new Set());
  const [certificates, setCertificates] = useState<CertificateRow[]>([]);
  const [isCheckoutBusy, setIsCheckoutBusy] = useState(false);
  const [activeDetailGem, setActiveDetailGem] = useState<Gemstone | null>(null);
  const [activeBuyGem, setActiveBuyGem] = useState<Gemstone | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [pendingCheckout, setPendingCheckout] = useState<{ sessionId: string; gemSlug: string } | null>(null);

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const authUserRef = useRef<User | null>(null);
  const pendingCheckoutRef = useRef<{ sessionId: string; gemSlug: string } | null>(null);
  // Monotonic counter so stale async loads (sign-out, account switch) never apply.
  const loadEpochRef = useRef(0);

  authUserRef.current = authUser;
  pendingCheckoutRef.current = pendingCheckout;

  const isLoggedIn = authUser !== null || isGuest;
  const isBackendUp = isBackendConfigured;

  const filteredGems = useMemo(() => {
    return allGems.filter((gem) => {
      const matchesType =
        filterState.selectedGemTypes.size === 0 || filterState.selectedGemTypes.has(gem.type);
      const matchesPrice = gem.price <= filterState.maxPrice;
      const matchesCarat =
        gem.carat >= filterState.minCarat && gem.carat <= filterState.maxCarat;
      const matchesClarity =
        filterState.selectedClarityGrades.size === 0 ||
        filterState.selectedClarityGrades.has(gem.clarity);
      const matchesColor =
        filterState.selectedColors.size === 0 ||
        [...filterState.selectedColors].some((colorCode) => {
          const haystack = `${gem.colorGrade} ${gem.type}`;
          return haystack.toLowerCase().includes(colorCode.toLowerCase());
        });
      return matchesType && matchesPrice && matchesCarat && matchesClarity && matchesColor;
    });
  }, [allGems, filterState]);

  const clearToast = useCallback(() => {
    setToastMessage(null);
  }, []);

  const pushToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMessage(null), 2800);
  }, []);

  const applyCatalogRows = useCallback((rows: GemRow[]) => {
    setAllGems(rows.map(rowToGemstone));
  }, []);

  // Background catalog sync: fetch the live catalog and cache it on success. Used
  // by guests too, so the bundled offline catalog is only a first-run fallback.
  const refreshCatalog = useCallback(async () => {
    const rows = await fetchCatalogRows();
    if (rows) {
      applyCatalogRows(rows);
      saveCachedCatalog(rows);
    }
  }, [applyCatalogRows]);

  // Stale-while-revalidate: hydrate instantly from the on-device snapshot, then
  // re-fetch from Supabase in the background and refresh both state and cache.
  const loadUserData = useCallback(
    async (user: User) => {
      const epoch = ++loadEpochRef.current;

      const [cached, cachedRows] = await Promise.all([
        loadCachedUserData(user.id),
        loadCachedCatalog(),
      ]);
      if (loadEpochRef.current !== epoch) return;
      setSavedGemIds(new Set(cached.favorites));
      setPurchasedGemIds(new Set(cached.purchases));
      setCertificates(cached.certificates);
      if (cachedRows) applyCatalogRows(cachedRows);

      const [favorites, purchases, certificates] = await Promise.all([
        fetchFavoriteSlugs(user),
        fetchPaidPurchaseSlugs(user),
        fetchCertificates(user),
      ]);
      if (loadEpochRef.current !== epoch) return;
      setSavedGemIds(favorites);
      setPurchasedGemIds(purchases);
      setCertificates(certificates);
      saveCachedUserData(user.id, {
        favorites: [...favorites],
        purchases: [...purchases],
        certificates,
      });
      refreshCatalog();
    },
    [applyCatalogRows, refreshCatalog]
  );

  const clearUserData = useCallback(() => {
    loadEpochRef.current++;
    setSavedGemIds(new Set());
    setPurchasedGemIds(new Set());
    setCertificates([]);
    setPendingCheckout(null);
  }, []);

  // Initial session restore + auth state subscription. User data reloads are
  // limited to the events that actually change it (TOKEN_REFRESHED fires ~hourly
  // and must not trigger a full re-fetch).
  useEffect(() => {
    let mounted = true;
    (async () => {
      const session = await getCurrentSession();
      if (!mounted) return;
      setAuthUser(session?.user ?? null);
      setAuthInitializing(false);
      if (session?.user) {
        loadUserData(session.user);
      } else {
        // Guest: show the cached catalog instantly, refresh in the background.
        const cachedRows = await loadCachedCatalog();
        if (mounted && cachedRows) applyCatalogRows(cachedRows);
        refreshCatalog();
      }
    })();
    const unsubscribe = onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        if (mounted) {
          setAuthUser(null);
          clearUserData();
        }
      } else if (event === 'SIGNED_IN' || event === 'USER_UPDATED') {
        getCurrentSession().then((session) => {
          if (!mounted) return;
          const user = session?.user ?? null;
          setAuthUser(user);
          if (user) loadUserData(user);
          else clearUserData();
        });
      }
    });
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [loadUserData, clearUserData, applyCatalogRows, refreshCatalog]);

  // Resume polling: when the user returns from the Stripe checkout browser, verify
  // whether the payment completed (the webhook is the source of truth server-side).
  const checkPendingCheckout = useCallback(async () => {
    const pending = pendingCheckoutRef.current;
    const user = authUserRef.current;
    if (!pending || !user) return;
    try {
      const { status } = await fetchCheckoutStatus(pending.sessionId);
      if (status === 'paid') {
        setPendingCheckout(null);
        await loadUserData(user);
        pushToast('🎉 Payment confirmed — gem added to your vault!');
      } else if (status === 'abandoned') {
        setPendingCheckout(null);
        pushToast('Checkout cancelled — no charge was made.');
      } else {
        setPendingCheckout(null);
        pushToast('Checkout closed before payment — no charge was made.');
      }
    } catch {
      setPendingCheckout(null);
    }
  }, [loadUserData, pushToast]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'active') checkPendingCheckout();
    });
    return () => sub.remove();
  }, [checkPendingCheckout]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<string | null> => {
      if (authBusy) return null;
      setAuthBusy(true);
      const result = await signInWithEmail(email, password);
      setAuthBusy(false);
      if (!result.ok) return result.error ?? 'Sign in failed.';
      setShowHowToUse(true);
      pushToast(`Welcome back to Lumina Vault!`);
      return null;
    },
    [authBusy, pushToast]
  );

  const signUp = useCallback(
    async (email: string, password: string, fullName: string): Promise<string | null> => {
      if (authBusy) return null;
      setAuthBusy(true);
      const result = await signUpWithEmail(email, password, fullName);
      setAuthBusy(false);
      if (!result.ok) return result.error ?? 'Sign up failed.';
      if (result.user?.identities?.length === 0) {
        // Email confirmation is enabled — session not started yet.
        pushToast('Check your inbox to confirm your email, then sign in.');
        return null;
      }
      setShowHowToUse(true);
      pushToast('🎉 Account created — welcome to Lumina Vault!');
      return null;
    },
    [authBusy, pushToast]
  );

  const loginAsGuest = useCallback((type: ProfileType) => {
    setProfileTypeState(type);
    setIsGuest(true);
    setShowHowToUse(true);
    setToastMessage('Exploring as a guest — sign in to purchase gems.');
  }, []);

  const logout = useCallback(() => {
    signOutSession();
    setIsGuest(false);
    setAuthUser(null);
    setShowHowToUse(false);
    clearUserData();
    setToastMessage('Signed out. See you soon!');
  }, [clearUserData]);

  const setProfileType = useCallback(
    (type: ProfileType) => {
      setProfileTypeState(type);
      setToastMessage(
        `Switched to ${type === ProfileType.BUYER ? 'Buyer Account' : 'Seller Dealer Account'}`
      );
    },
    []
  );

  const openHowToUse = useCallback(() => setShowHowToUse(true), []);
  const dismissHowToUse = useCallback(() => setShowHowToUse(false), []);

  const listNewGemstoneBySeller = useCallback(
    async ({
      name,
      type,
      price,
      carat,
      clarity,
      colorGrade,
      certType,
      certNumber,
      origin,
      description,
    }: {
      name: string;
      type: string;
      price: number;
      carat: number;
      clarity: string;
      colorGrade: string;
      certType: string;
      certNumber: string;
      origin: string;
      description: string;
    }) => {
      const user = authUserRef.current;
      if (!user) {
        pushToast('Sign in as a Seller Dealer to list gemstones.');
        return;
      }
      const fallbackGem: Gemstone = {
        id: `seller_gem_${Date.now()}`,
        name,
        type,
        price,
        carat,
        clarity,
        colorGrade,
        colorSwatchHex: '#0F52BA',
        cutGrade: 'Ideal',
        origin: origin.trim().length > 0 ? origin : 'Lumina Dealer Vault',
        certificateNumber:
          certNumber.trim().length > 0
            ? certNumber
            : `LUM-${1000000 + Math.floor(Math.random() * 9000000)}`,
        certType,
        isCertified: true,
        imageUrl: null,
        localImage: null,
        description:
          description.trim().length > 0
            ? description
            : `Certified gemstone listed by Lumina dealer.`,
        dimensions: '—',
        fluorescence: 'None',
        polish: 'Excellent',
        symmetry: 'Excellent',
        sellerName: user.user_metadata?.full_name ?? 'Lumina Dealer',
        sellerRating: 4.9,
        viewsCount: 0,
      };
      const created = await createSellerListing(user, {
        name,
        type,
        price,
        carat,
        clarity,
        colorGrade,
        cutGrade: 'Ideal',
        certType,
        certNumber,
        origin,
        description,
      });
      const gem = created ?? fallbackGem;
      setSellerListedGems((list) => [gem, ...list]);
      setAllGems((list) => [gem, ...list]);
      setCurrentCardIndex(0);
      refreshCatalog();
      setToastMessage(`✨ Gemstone '${name}' successfully listed for $${fmtMoney(price)}!`);
    },
    [pushToast, refreshCatalog]
  );

  const removeSellerGem = useCallback(
    (gem: Gemstone) => {
      const user = authUserRef.current;
      if (user && gem.id.startsWith('seller_')) removeSellerListing(user, gem.id);
      setSellerListedGems((list) => list.filter((g) => g.id !== gem.id));
      setAllGems((list) => list.filter((g) => g.id !== gem.id));
      refreshCatalog();
      setToastMessage(`Removed ${gem.name} from active listings.`);
    },
    [refreshCatalog]
  );

  const advanceCard = useCallback(() => {
    setCurrentCardIndex((i) => i + 1);
  }, []);

  const onSwipeRight = useCallback(
    (gem: Gemstone) => {
      const user = authUserRef.current;
      setSavedGemIds((set) => {
        const next = new Set(set).add(gem.id);
        if (user) {
          setFavorite(user, gem.id, true);
          saveCachedFavorites(user.id, [...next]);
        }
        return next;
      });
      setToastMessage(`Saved ${gem.name} to Vault!`);
      advanceCard();
    },
    [advanceCard]
  );

  const onSwipeLeft = useCallback(
    (gem: Gemstone) => {
      setPassedGemIds((set) => new Set(set).add(gem.id));
      advanceCard();
    },
    [advanceCard]
  );

  const onSwipeUp = useCallback((gem: Gemstone) => {
    setActiveBuyGem(gem);
  }, []);

  const onSwipeDown = useCallback((gem: Gemstone) => {
    setActiveDetailGem(gem);
  }, []);

  const updateFilter = useCallback((newFilter: FilterState) => {
    setFilterState(newFilter);
    setCurrentCardIndex(0);
  }, []);

  const toggleFilterExpanded = useCallback(() => {
    setFilterState((s) => ({ ...s, isExpanded: !s.isExpanded }));
  }, []);

  const openDetail = useCallback((gem: Gemstone) => setActiveDetailGem(gem), []);
  const closeDetail = useCallback(() => setActiveDetailGem(null), []);

  const openBuyDialog = useCallback((gem: Gemstone) => setActiveBuyGem(gem), []);
  const closeBuyDialog = useCallback(() => setActiveBuyGem(null), []);

  const confirmPurchase = useCallback(
    async (gem: Gemstone) => {
      const user = authUserRef.current;
      if (!user) {
        setActiveBuyGem(null);
        pushToast('Sign in to purchase gems with Stripe checkout.');
        return;
      }
      if (isCheckoutBusy) return;
      setIsCheckoutBusy(true);
      try {
        const session = await createCheckout(gem.id);
        setPendingCheckout({ sessionId: session.session_id, gemSlug: gem.id });
        setActiveBuyGem(null);
        setToastMessage('Opening secure Stripe checkout…');
        await WebBrowser.openBrowserAsync(session.url, {
          enableBarCollapsing: true,
          controlsColor: '#003178',
          toolbarColor: '#003178',
        });
      } catch (error) {
        setToastMessage(error instanceof Error ? error.message : 'Checkout could not be started.');
      } finally {
        setIsCheckoutBusy(false);
      }
    },
    [isCheckoutBusy, pushToast]
  );

  const toggleSaved = useCallback(
    (gem: Gemstone) => {
      const user = authUserRef.current;
      setSavedGemIds((set) => {
        const next = new Set(set);
        if (next.has(gem.id)) {
          next.delete(gem.id);
          if (user) setFavorite(user, gem.id, false);
        } else {
          next.add(gem.id);
          if (user) setFavorite(user, gem.id, true);
        }
        if (user) saveCachedFavorites(user.id, [...next]);
        return next;
      });
    },
    []
  );

  const openDailyReward = useCallback(() => setShowDailyRewardDialog(true), []);
  const dismissDailyReward = useCallback(() => setShowDailyRewardDialog(false), []);

  const claimDailyReward = useCallback(() => {
    if (!isClaimedToday) {
      setIsClaimedToday(true);
      setDailyStreakCount((c) => c + 1);
      setPointsBalance((p) => p + 100);
      setToastMessage('🔥 Streak Updated! You claimed 100 Lumina Gem Credits!');
    }
  }, [isClaimedToday]);

  const resetCardDeck = useCallback(() => {
    setCurrentCardIndex(0);
    setPassedGemIds(new Set());
  }, []);

  const resetFilters = useCallback(() => {
    setFilterState(DEFAULT_FILTER_STATE);
    setCurrentCardIndex(0);
  }, []);

  const purchasedGems = useMemo(
    () => allGems.filter((gem) => purchasedGemIds.has(gem.id)),
    [allGems, purchasedGemIds]
  );

  const userName = authUser?.user_metadata?.full_name ?? (isGuest ? 'Guest Collector' : '');
  const userEmail = authUser?.email ?? (isGuest ? '' : '');

  const value = useMemo<GemViewModel>(
    () => ({
      dailyStreakCount,
      pointsBalance,
      isClaimedToday,
      showDailyRewardDialog,
      isLoggedIn,
      isGuest,
      isBackendConfigured: isBackendUp,
      authInitializing,
      authBusy,
      authUser,
      showHowToUse,
      profileType,
      userName,
      userEmail,
      sellerBusinessName,
      sellerListedGems,
      allGems,
      filterState,
      currentCardIndex,
      savedGemIds,
      passedGemIds,
      purchasedGems,
      certificates,
      isCheckoutBusy,
      activeDetailGem,
      activeBuyGem,
      toastMessage,
      filteredGems,
      signIn,
      signUp,
      loginAsGuest,
      logout,
      setProfileType,
      openHowToUse,
      dismissHowToUse,
      listNewGemstoneBySeller,
      removeSellerGem,
      onSwipeRight,
      onSwipeLeft,
      onSwipeUp,
      onSwipeDown,
      advanceCard,
      updateFilter,
      toggleFilterExpanded,
      openDetail,
      closeDetail,
      openBuyDialog,
      closeBuyDialog,
      confirmPurchase,
      toggleSaved,
      openDailyReward,
      dismissDailyReward,
      claimDailyReward,
      clearToast,
      resetCardDeck,
      resetFilters,
      pushToast,
    }),
    [
      dailyStreakCount,
      pointsBalance,
      isClaimedToday,
      showDailyRewardDialog,
      isLoggedIn,
      isGuest,
      isBackendUp,
      authInitializing,
      authBusy,
      authUser,
      showHowToUse,
      profileType,
      userName,
      userEmail,
      sellerBusinessName,
      sellerListedGems,
      allGems,
      filterState,
      currentCardIndex,
      savedGemIds,
      passedGemIds,
      purchasedGems,
      certificates,
      isCheckoutBusy,
      activeDetailGem,
      activeBuyGem,
      toastMessage,
      filteredGems,
      signIn,
      signUp,
      loginAsGuest,
      logout,
      setProfileType,
      openHowToUse,
      dismissHowToUse,
      listNewGemstoneBySeller,
      removeSellerGem,
      onSwipeRight,
      onSwipeLeft,
      onSwipeUp,
      onSwipeDown,
      advanceCard,
      updateFilter,
      toggleFilterExpanded,
      openDetail,
      closeDetail,
      openBuyDialog,
      closeBuyDialog,
      confirmPurchase,
      toggleSaved,
      openDailyReward,
      dismissDailyReward,
      claimDailyReward,
      clearToast,
      resetCardDeck,
      resetFilters,
      pushToast,
    ]
  );

  return <GemViewModelContext.Provider value={value}>{children}</GemViewModelContext.Provider>;
}

export function useGemViewModel(): GemViewModel {
  const ctx = useContext(GemViewModelContext);
  if (ctx === null) {
    throw new Error('useGemViewModel must be used within a GemViewModelProvider');
  }
  return ctx;
}
