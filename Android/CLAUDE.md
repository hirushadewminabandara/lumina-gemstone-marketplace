# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview
Lumina Gemstone Marketplace is an Android application built with Kotlin and Jetpack Compose. All state is in-memory (the app declares Room/Retrofit/Gemini deps but does not use them in code).

## Build and Development Commands
The project uses Gradle with the Kotlin DSL.

### Common Tasks
- **Build Project**: `./gradlew assembleDebug`
- **Run Unit Tests**: `./gradlew test`
- **Run Instrumented Tests**: `./gradlew connectedAndroidTest`
- **Lint Check**: `./gradlew lint`
- **Clean Build**: `./gradlew clean`

### Android Studio Integration
This project is designed to be opened in Android Studio. A `.env` file is optional; if you add `GEMINI_API_KEY` for future Gemini work, keep it commented out in `.env` and never commit a real key (see `.env.example`).

## Architecture and Structure
The project follows a modern Android architecture (MVVM/Clean Architecture principles) using Jetpack Compose.

### Package Structure (`com.example`)
- `data/`: Data access layer and repositories (e.g., `GemData.kt`).
- `model/`: Domain models and state definitions (e.g., `Gemstone.kt`, `FilterState.kt`).
- `ui/`: UI layer.
    - `screens/`: Top-level screen compositions (e.g., `CatalogGridScreen.kt`, `ProfileScreen.kt`).
    - `components/`: Reusable UI components (e.g., `GemCard.kt`, `SwipeDeck.kt`).
    - `theme/`: Application styling and theme definitions.
    - `GemViewModel.kt`: Manages UI state and business logic, acting as the bridge between data and UI.
- `util/`: Shared utility logic (e.g., `RarityCalculator.kt`).

### Key Technologies
- **UI**: Jetpack Compose
- **Language**: Kotlin
- **Database**: Room (SQLite) — declared but unused
- **Networking**: Retrofit, OkHttp, Moshi — declared but unused
- **Testing**: JUnit, Robolectric, Roborazzi (Screenshot testing), Espresso
