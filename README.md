# Otlob in — Driver Mobile App (`otlobin-driver`)

A mobile application for delivery drivers built with **Expo SDK 58**, **React Native 0.88**, and **Expo Router** (Arabic RTL, Light Mode). It enables drivers to receive assigned orders, track multi-stop pickups with geofenced OTP confirmation, broadcast live GPS coordinates, settle Cash on Delivery (`COD`), handle returns, and manage their profile.

## Features

- **Animated Launch Splash:** Vector part-by-part assembly animation (`react-native-svg` + `react-native-reanimated`) shown until fonts and persisted auth state hydrate.
- **Staff Authentication & Protected Navigation:** Phone/password login for drivers with secure token storage (`expo-secure-store`), automatic token refresh, exclusive `Stack.Protected` route guards (`(auth)`, `(tabs)`, and `banned`), and dedicated account suspension screen (`ACCOUNT_INACTIVE`).
- **Active & Returning Orders (`/(tabs)`):** Segmented view for active and returning orders, multi-stop store pickup workflow with 200m soft geofence arrival and 4-digit pickup OTP reveal, COD delivery completion & settlement, fail-delivery sheet with debt tracking, and `/return-order/[id]` return OTP workflow.
- **Live GPS Tracking:** Foreground and background location tracking (`expo-location` + `expo-task-manager`) broadcasting live driver coordinates, road distance, and ETA updates to active order rooms.
- **Real-Time Updates & Notifications (`/(tabs)/notifications`):** Live order assignment and cancellation events via `socket.io-client`, push notifications via `expo-notifications`, custom order alert sound (`assets/sounds/new_order.wav`), cursor-paginated notifications feed, mark-as-read / mark-all-read actions, and tab badge counter.
- **Driver Profile (`/(tabs)/profile`):** Profile photo upload (camera or gallery), display name and calendar birth-date picker with derived age, in-session password change, order alert sound toggle, and logout confirmation.
- **Custom Feedback System:** Branded `AppDialog` and `AppToast` components replacing native `Alert.alert` dialogs throughout the app.

## Prerequisites

- **Node.js** (recent LTS) and **pnpm**
- **Xcode** (for iOS simulator on macOS) or **Android Studio** (for Android emulator)
- Running instance of the **Otlob In API** (`otlobin-api`) backend

## Getting Started

1. **Install dependencies:**

   ```bash
   pnpm install
   ```

2. **Configure environment variables:**

   Create a `.env.local` file in the project root with your backend API URL and dispatch phone number:

   ```env
   EXPO_PUBLIC_API_URL=http://localhost:4000
   EXPO_PUBLIC_DISPATCH_PHONE=01000000000
   ```

   > When running on a physical device or Android emulator, replace `localhost` with your machine's local IP address (or `http://10.0.2.2:4000` for Android emulator).

3. **Run the app:**

   ```bash
   # Start the Expo dev server
   pnpm start

   # Build and run on iOS simulator/device (development build)
   pnpm run ios

   # Build and run on Android emulator/device (development build)
   pnpm run android

   # Start web preview
   pnpm run web
   ```

4. **Regenerate native projects after editing `app.json`:**

   ```bash
   pnpm run prebuild
   ```

   > This app includes native modules (`expo-location`, `expo-task-manager`, `expo-notifications`, `expo-image-picker`), so background tracking and push notifications require a development build (`pnpm run ios` / `pnpm run android` or `eas build`) rather than Expo Go.

## Available Scripts

| Command | Description |
| --- | --- |
| `pnpm start` | Start the Expo development server (`expo start`) |
| `pnpm run ios` | Build and run the iOS app (`expo run:ios`) |
| `pnpm run android` | Build and run the Android app (`expo run:android`) |
| `pnpm run web` | Run the web target (`expo start --web`) |
| `pnpm run prebuild` | Generate/update native `ios/` and `android/` folders (`expo prebuild`) |
| `pnpm run lint` | Run ESLint checks (`expo lint`) |
| `pnpm run typecheck` | Run TypeScript typechecking (`tsc --noEmit`) |

## Project Structure

```text
src/
├── app/                      # Expo Router screens and layouts
│   ├── _layout.tsx           # Root layout with Stack.Protected guards
│   ├── banned.tsx            # Suspended driver account screen (ACCOUNT_INACTIVE)
│   ├── (auth)/               # Auth stack and driver login screen
│   ├── (tabs)/               # Main tabs (Active Orders, Notifications, Profile)
│   └── return-order/[id].tsx # Return order stops & OTP flow
├── components/
│   ├── domain/               # Driver-specific UI (header, order/stop cards, OTP, GPS strip, fail sheet)
│   └── ui/                   # Reusable UI primitives (buttons, inputs, calendar field, dialog, toast, splash)
├── constants/                # Centralized Arabic strings (strings.ts)
├── contexts/                 # Auth and realtime Socket.IO / push contexts
├── hooks/                    # Shared hooks, location tracking, and React Query fetch hooks
├── schemas/                  # Zod form validation schemas
├── services/
│   ├── api/                  # HTTP client, token refresh, auth, driver, and notifications APIs
│   ├── location/             # Background location TaskManager task
│   ├── notifications/        # Push registration, alert sound, and notification routing
│   └── realtime/             # Socket.IO client wrapper
├── stores/                   # Zustand stores (driver session/OTP/GPS state, feedback dialog/toast)
├── theme/                    # Color palette and semantic design tokens
├── types/                    # TypeScript types for API contracts and realtime payloads
└── utils/                    # Digit normalization, formatters, API error mapper, and secure token storage
```

## Notes

- Typography uses **IBM Plex Sans Arabic** (`@expo-google-fonts/ibm-plex-sans-arabic`) and **Source Code Pro** (`@expo-google-fonts/source-code-pro`).
- Live Driver API Postman collection: `${EXPO_PUBLIC_API_URL}/docs/postman/driver` (default: `http://localhost:4000/docs/postman/driver`).
- Generated native folders (`/ios`, `/android`), `.expo/`, `expo-env.d.ts`, `node_modules/`, and `.env*.local` are excluded via `.gitignore`.
