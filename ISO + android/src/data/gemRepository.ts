// Data access layer backed by Supabase. The local GemData catalog is the offline
// fallback and the source of local gem images; the DB is the source of truth for
// availability, purchases, and certificates.
//
// Security notes:
// - The price shown to Stripe is read SERVER-SIDE from the gems table inside the
//   create-checkout Edge Function — the client can never tamper with amounts.
// - All reads/writes go through the anon key + the user's JWT; RLS on every table
//   scopes data to auth.uid(). See supabase/migrations/0001_init.sql.

import type { User } from '@supabase/supabase-js';
import { Gemstone } from '../model/Gemstone';
import { SAMPLE_GEMSTONES } from './GemData';
import { EDGE_FUNCTION_PATH, supabase, supabaseUrl } from './supabase';

export interface GemRow {
  slug: string;
  name: string;
  type: string;
  price: number;
  carat: number;
  clarity: string;
  color_grade: string;
  color_swatch_hex: string;
  cut_grade: string;
  origin: string;
  certificate_number: string;
  cert_type: string;
  description: string;
  seller_name: string;
  is_seller_listing: boolean;
  seller_id: string | null;
  in_stock: boolean;
  created_at: string;
}

export interface PurchaseRow {
  id: string;
  user_id: string;
  gem_slug: string;
  stripe_session_id: string | null;
  amount: number;
  status: 'pending' | 'paid' | 'abandoned';
  created_at: string;
}

export interface CertificateRow {
  id: string;
  user_id: string;
  gem_slug: string;
  purchase_id: string | null;
  report_no: string;
  issued_at: string;
}

// Map a DB row back to the app's Gemstone model. Local bundled images are resolved
// by slug from the offline catalog so DB gems render with their assets.
export function rowToGemstone(row: GemRow): Gemstone {
  const local = SAMPLE_GEMSTONES.find((g) => g.id === row.slug);
  return {
    id: row.slug,
    name: row.name,
    type: row.type,
    price: Number(row.price),
    carat: Number(row.carat),
    clarity: row.clarity,
    colorGrade: row.color_grade,
    colorSwatchHex: row.color_swatch_hex,
    cutGrade: row.cut_grade,
    origin: row.origin,
    certificateNumber: row.certificate_number,
    certType: row.cert_type,
    isCertified: true,
    imageUrl: null,
    localImage: local?.localImage ?? null,
    description: row.description,
    dimensions: local?.dimensions ?? '—',
    fluorescence: local?.fluorescence ?? 'None',
    polish: local?.polish ?? 'Excellent',
    symmetry: local?.symmetry ?? 'Excellent',
    sellerName: row.seller_name,
    sellerRating: 4.9,
    viewsCount: 3,
  };
}

// Fetch the live catalog as raw DB rows (cacheable JSON). Returns null when the
// backend is not configured, unreachable, or the DB has no rows — callers decide
// whether to fall back to the bundled catalog or keep the on-device cache.
export async function fetchCatalogRows(): Promise<GemRow[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('gems')
    .select('*')
    .order('created_at', { ascending: true });
  if (error || !data) return null;
  const rows = data as GemRow[];
  return rows.length === 0 ? null : rows;
}

// Fetch the live catalog. Falls back to the bundled local catalog on any failure
// (offline, backend not configured, or DB not seeded yet).
export async function fetchCatalog(): Promise<Gemstone[]> {
  const rows = await fetchCatalogRows();
  return rows ? rows.map(rowToGemstone) : SAMPLE_GEMSTONES;
}

export async function fetchFavoriteSlugs(user: User): Promise<Set<string>> {
  if (!supabase) return new Set();
  const { data, error } = await supabase
    .from('favorites')
    .select('gem_slug')
    .eq('user_id', user.id);
  if (error || !data) return new Set();
  return new Set(data.map((row) => (row as { gem_slug: string }).gem_slug));
}

export async function setFavorite(user: User, gemSlug: string, isFavorite: boolean): Promise<void> {
  if (!supabase) return;
  if (isFavorite) {
    await supabase
      .from('favorites')
      .upsert({ user_id: user.id, gem_slug: gemSlug }, { onConflict: 'user_id,gem_slug' });
  } else {
    await supabase
      .from('favorites')
      .delete()
      .eq('user_id', user.id)
      .eq('gem_slug', gemSlug);
  }
}

export async function fetchPaidPurchaseSlugs(user: User): Promise<Set<string>> {
  if (!supabase) return new Set();
  const { data, error } = await supabase
    .from('purchases')
    .select('gem_slug')
    .eq('user_id', user.id)
    .eq('status', 'paid');
  if (error || !data) return new Set();
  return new Set(data.map((row) => (row as { gem_slug: string }).gem_slug));
}

export async function fetchCertificates(user: User): Promise<CertificateRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('certificates')
    .select('*')
    .eq('user_id', user.id)
    .order('issued_at', { ascending: false });
  if (error || !data) return [];
  return data as CertificateRow[];
}

// Seller feature: list a new gem on the marketplace. RLS constrains the row to the
// signed-in seller (seller_id = auth.uid()).
export async function createSellerListing(
  user: User,
  listing: {
    name: string;
    type: string;
    price: number;
    carat: number;
    clarity: string;
    colorGrade: string;
    cutGrade: string;
    origin: string;
    certType: string;
    certNumber: string;
    description: string;
  }
): Promise<Gemstone | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('gems')
    .insert({
      slug: `seller_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      name: listing.name,
      type: listing.type,
      price: listing.price,
      carat: listing.carat,
      clarity: listing.clarity,
      color_grade: listing.colorGrade,
      color_swatch_hex: '#0F52BA',
      cut_grade: listing.cutGrade,
      origin: listing.origin.length > 0 ? listing.origin : 'Lumina Dealer Vault',
      certificate_number:
        listing.certNumber.length > 0
          ? listing.certNumber
          : `LUM-${1000000 + Math.floor(Math.random() * 9000000)}`,
      cert_type: listing.certType,
      description:
        listing.description.length > 0
          ? listing.description
          : `Certified gemstone listed by Lumina dealer.`,
      seller_name: user.user_metadata?.full_name ?? 'Lumina Dealer',
      is_seller_listing: true,
      seller_id: user.id,
      in_stock: true,
    })
    .select()
    .single();
  if (error || !data) return null;
  return rowToGemstone(data as GemRow);
}

export async function removeSellerListing(user: User, gemSlug: string): Promise<void> {
  if (!supabase) return;
  await supabase.from('gems').delete().eq('slug', gemSlug).eq('seller_id', user.id);
}

export interface CheckoutSession {
  session_id: string;
  url: string;
}

export interface CheckoutStatus {
  status: 'pending' | 'paid' | 'abandoned';
}

async function callEdgeFunction<T>(name: string, body: unknown): Promise<T> {
  if (!supabase) throw new Error('Backend is not configured. See AGENTS.md.');
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) throw new Error('You need to be signed in to make a purchase.');
  const res = await fetch(`${supabaseUrl}${EDGE_FUNCTION_PATH}/${name}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify(body),
  });
  const json = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) throw new Error(json?.error ?? `Request failed (${res.status})`);
  return json;
}

// Starts a Stripe Checkout Session. The price comes from the gems table server-side.
export function createCheckout(gemSlug: string): Promise<CheckoutSession> {
  return callEdgeFunction<CheckoutSession>('create-checkout', { gem_slug: gemSlug });
}

export function fetchCheckoutStatus(sessionId: string): Promise<CheckoutStatus> {
  return callEdgeFunction<CheckoutStatus>('checkout-status', { session_id: sessionId });
}
