// On-device cache (AsyncStorage) for the Supabase data the app shows at startup.
// Purpose: stale-while-revalidate — hydrate screens instantly from the last-known-
// good snapshot, then refresh from the network in the background (GemViewModel).
//
// Security notes:
// - Auth tokens stay in expo-secure-store (see supabase.ts). AsyncStorage only
//   holds non-sensitive, user-scoped app data (catalog rows, favorite/purchase/
//   certificate slugs) — the same data the anon key + RLS already allow reading.
// - Keys are versioned so a schema change or stale asset ids can never be read.
// - Writes are best-effort: a cache failure must never fail app logic.

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CertificateRow, GemRow } from './gemRepository';

const KEY_VERSION = 'v1';
const CATALOG_KEY = `lumina.catalog.${KEY_VERSION}`;
const userKey = (userId: string, kind: 'favorites' | 'purchases' | 'certificates') =>
  `lumina.user.${userId}.${kind}.${KEY_VERSION}`;

export interface CachedUserData {
  favorites: string[];
  purchases: string[];
  certificates: CertificateRow[];
}

function parseJson<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function loadCachedCatalog(): Promise<GemRow[] | null> {
  return parseJson<GemRow[]>(await AsyncStorage.getItem(CATALOG_KEY));
}

export async function saveCachedCatalog(rows: GemRow[]): Promise<void> {
  try {
    await AsyncStorage.setItem(CATALOG_KEY, JSON.stringify(rows));
  } catch {
    // Best-effort cache write.
  }
}

export async function loadCachedUserData(userId: string): Promise<CachedUserData> {
  const [favorites, purchases, certificates] = await AsyncStorage.multiGet([
    userKey(userId, 'favorites'),
    userKey(userId, 'purchases'),
    userKey(userId, 'certificates'),
  ]);
  return {
    favorites: parseJson<string[]>(favorites[1]) ?? [],
    purchases: parseJson<string[]>(purchases[1]) ?? [],
    certificates: parseJson<CertificateRow[]>(certificates[1]) ?? [],
  };
}

export async function saveCachedUserData(
  userId: string,
  data: CachedUserData
): Promise<void> {
  try {
    await AsyncStorage.multiSet([
      [userKey(userId, 'favorites'), JSON.stringify(data.favorites)],
      [userKey(userId, 'purchases'), JSON.stringify(data.purchases)],
      [userKey(userId, 'certificates'), JSON.stringify(data.certificates)],
    ]);
  } catch {
    // Best-effort cache write.
  }
}

// Lightweight write-back used right after a favorite toggle so the cache never
// drifts far from the DB.
export async function saveCachedFavorites(userId: string, slugs: string[]): Promise<void> {
  try {
    await AsyncStorage.setItem(userKey(userId, 'favorites'), JSON.stringify(slugs));
  } catch {
    // Best-effort cache write.
  }
}
