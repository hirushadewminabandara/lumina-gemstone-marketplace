// Supabase client for Lumina Vault (Expo SDK 57 / Expo Go compatible).
//
// Security notes (see AGENTS.md):
// - EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY are PUBLIC by design:
//   the anon key is safe to ship because RLS on the database is the enforcement layer.
// - The service_role key and Stripe secret key NEVER appear in this app. They are
//   only set as secrets on the Supabase Edge Functions (server-side).
// - Auth tokens are persisted via expo-secure-store (Keychain / Keystore), never
//   AsyncStorage or localStorage.

import * as SecureStore from 'expo-secure-store';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

export { supabaseUrl };

export const isBackendConfigured =
  supabaseUrl.length > 0 && supabaseUrl.startsWith('https://') && supabaseAnonKey.length > 0;

const secureStoreAdapter: {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
} = {
  getItem: (key) => SecureStore.getItemAsync(key),
  setItem: (key, value) => SecureStore.setItemAsync(key, value),
  removeItem: (key) => SecureStore.deleteItemAsync(key),
};

export const supabase: SupabaseClient | null = isBackendConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: secureStoreAdapter,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;

// The Edge Function this app calls for checkout. The access token is attached by
// the caller (supabase.auth.getSession()) — never put secrets in the URL.
export const EDGE_FUNCTION_PATH = '/functions/v1';
