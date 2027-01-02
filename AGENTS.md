# Lumina Gemstone Marketplace

Two independent projects live side by side in this repo — they are NOT wired together:

- `Android/` — original app: Kotlin + Jetpack Compose, Android-only (AI Studio project). Uses Gradle (Kotlin DSL). See `Android/CLAUDE.md` for its architecture and commands. **Stays the offline in-memory demo.**
- `ISO + android/` — cross-platform port: Expo SDK 57 (React Native 0.86 + TypeScript), targets **Expo Go** on both Android and iOS. This is the active project. **Has the real backend (Supabase + Stripe).**

## ISO + android (Expo port)

### Commands (run inside `ISO + android/`)
- **EAS:** linked to project `hirusha-dewmina` (`fc55b261-90bc-4572-82a1-b76b5d43580d`, owner `hirushadewminas-team`) via `eas init --id`. The app.json `slug` was aligned to `hirusha-dewmina` to match the EAS project; display name stays "Lumina Vault". `eas.json` defines development/preview/production profiles; the production keystore is cloud-managed by Expo and versionCode auto-increments (appVersionSource: remote).
- `npm start` — start dev server; scan QR with Expo Go (Android or iOS)
- `npx tsc --noEmit` — typecheck (no separate lint configured)
- `npx expo-doctor` — validate project config against the SDK
- `npx expo export --platform all` — sanity-check that the JS bundle builds for both platforms (note: `--platform android,ios` is not accepted by this SDK)
- `node scripts/genGemSeed.mjs > ../supabase/seed_gems.sql` — regenerate the DB seed from `src/data/GemData.ts` (re-run after editing GemData, then apply to Supabase)

### Hard constraints (verified the hard way)
- **On Expo SDK 58 (upgraded from 57 on 2027-01-02; tsc + expo-doctor 20/20 verified).** Expo Go on a device only runs the SDK version its bundled native modules match. Do NOT `npm install <pkg>` for Expo modules — always `npx expo install <pkg>` so versions match SDK 58 / Expo Go. (`@supabase/supabase-js` is pure JS — `npm install` is fine for it.)
- **Managed workflow only.** The app must run in Expo Go: no custom native modules, no `expo prebuild`, no native code. Any new feature must use a module already bundled in Expo Go (see https://docs.expo.dev/versions/v58.0.0/ — the SDK's module list marks "Included in Expo Go").
- iOS-only quirks handled: `blurRadius` style is iOS-only (use expo-image / gradients instead); serif font must be mapped per-platform (`src/theme/index.ts` SerifFont); camera/photo permissions come from `app.json` `plugins` (expo-image-picker) not manifest files.

### Parity: INTENTIONALLY BROKEN (backend lives only in the Expo port)
`src/` still mirrors the Android package layout, and catalog data / rarity logic stay in lockstep with Kotlin (`GemData.ts` ↔ `GemData.kt`, `RarityCalculator`). BUT the Expo app now has Supabase auth + database + Stripe checkout that the Kotlin app does not: `src/data/supabase.ts`, `src/data/auth.ts`, `src/data/gemRepository.ts`, and the backend in `/supabase` (migrations + Edge Functions) have **no Kotlin counterpart** — do not port them.

### Backend architecture
- **Supabase** (`/supabase` at the repo root): `migrations/0001_init.sql` (tables: gems, favorites, purchases, certificates — RLS enabled on every table, all policies scoped to `auth.uid()`), `migrations/0002_seed_gems.sql` (generated from GemData).
- **Edge Functions** (`/supabase/functions`): `create-checkout` (price read server-side from the gems table, atomic stock claim, never trusts client amounts), `checkout-status` (scoped to caller), `stripe-webhook` (signature-verified; marks paid, issues certificate, restores stock on expiry).
- **Stripe flow:** Buy → `create-checkout` → `WebBrowser.openBrowserAsync` → user pays → app polls `checkout-status` on resume (AppState) → certificate + purchase visible in Profile. No deep links needed.
- Secrets: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` live only as Supabase function secrets; `SUPABASE_SERVICE_ROLE_KEY` only inside functions. The Expo app only ever sees `EXPO_PUBLIC_SUPABASE_URL` + `EXPO_PUBLIC_SUPABASE_ANON_KEY` (public by design — RLS is the gatekeeper).

### Setup (one-time, by the owner)
1. Create a Supabase project; in `ISO + android/.env` set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` (see `.env.example`; `.env` is gitignored).
2. `npx supabase login`, `npx supabase link --project-ref <ref>`, `npx supabase db push`, then `npx supabase functions deploy create-checkout checkout-status stripe-webhook`.
3. `npx supabase secrets set STRIPE_SECRET_KEY=sk_test_... STRIPE_WEBHOOK_SECRET=whsec_...`
4. In Stripe dashboard, add webhook endpoint `https://<ref>.supabase.co/functions/v1/stripe-webhook` for events `checkout.session.completed` + `checkout.session.expired`.
5. If email confirmation is enabled in Supabase Auth, new signups need the confirmation email before they can sign in (the app shows an explanatory message).

### Gotchas
- State lives in `src/ui/GemViewModel.tsx`. Catalog loads from Supabase with the bundled `GemData.ts` as offline fallback; local images resolve by slug.
- **Startup caching (stale-while-revalidate):** `src/data/cache.ts` persists the catalog (raw `GemRow[]`) + per-user favorites/purchases/certificates via `@react-native-async-storage/async-storage` (bundled in Expo Go). The ViewModel hydrates instantly from cache, then refreshes from Supabase in the background and writes the cache back. Auth tokens stay in `expo-secure-store` — AsyncStorage is only for non-sensitive user data. Cache keys are versioned (`lumina.catalog.v1`, `lumina.user.<id>.*.v1`); bump `KEY_VERSION` if the schema changes. `onAuthStateChange` only reloads user data on `SIGNED_IN`/`USER_UPDATED`/`SIGNED_OUT` — `TOKEN_REFRESHED` (~hourly) must not trigger full re-fetches.
- Purchases are **digital ownership records** — the buy dialog says so. No physical delivery.
- Guest mode: browse + favorite locally only; purchases require sign-in.
- Local gem jpgs live in `assets/gems/` (copied from Android `res/drawable/`); `require()` returns a module id typed as `number` — cast via the `localImage: number` field.
- Windows shell: use `.\gradlew.bat` (not `./gradlew`) if touching the Android project.
- Material icons come from `@expo/vector-icons` (MaterialIcons glyph set) — verify a glyph name exists in `node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/MaterialIcons.json` before using it.
- Supabase auth tokens persist via `expo-secure-store` (Keychain/Keystore) — never switch to AsyncStorage.
