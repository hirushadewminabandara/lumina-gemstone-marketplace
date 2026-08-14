# Lumina Gemstone Marketplace (Expo Port)

Cross-platform port of the original Android Kotlin + Jetpack Compose app (`../Android/`).
Runs in **Expo Go** on both Android and iOS — managed workflow, no native code.

## Getting Started

```bash
npm install
npm start        # start dev server; scan QR with Expo Go (Android or iOS)
```

## Project Structure

`src/` mirrors the Android package layout 1:1. Every Kotlin file under
`Android/app/src/main/java/com/example/` has a corresponding TS module; behavior and
strings are intentionally identical.

- `src/model/` — `Gemstone`, `FilterState`, `SwipeDirection`, `ProfileType`, `RarityInfo`
- `src/data/` — `GemData.ts` (generated 1:1 from `GemData.kt`)
- `src/util/` — `RarityCalculator` (lockstep with `RarityCalculator.kt`), `format`
- `src/theme/` — colors, fonts, spacing (ported from `ui/theme/`)
- `src/ui/` — `GemViewModel.tsx` (context-based state), `components/`, `screens/`
- `App.tsx` — equivalent of `MainActivity.kt`'s `LuminaMainApp` (login gate, top bar,
  FilterBar, bottom tab bar, dialogs/sheets/toast)

## Verified Commands

- `npx tsc --noEmit` — typecheck
- `npx expo-doctor` — 20/20 checks
- `npx expo export --platform all` — both platform bundles build

## Constraints

- Pinned to **Expo SDK 57**; only install Expo modules via `npx expo install`.
- Managed workflow only — features must use modules bundled in Expo Go
  (https://docs.expo.dev/versions/v57.0.0/).
- State is in-memory only (the original declared Room/Retrofit/Gemini deps but never
  used them in code — the port intentionally has no persistence or networking).
