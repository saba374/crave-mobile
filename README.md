# Crave Mobile (React Native + Expo)

Native mobile companion to the Crave web app, built with **React Native & Expo SDK 58**.
All **29 recipes and `.webp` images** are bundled inside the app so it works **100% offline**.

## Features Included
- **Discover**: Search dishes/ingredients, category filters (All, Foods, Drinks, Desserts, Quick), mood chips, pull-to-refresh, dark/light theme.
- **Pantry Match**: Add ingredients you have at home and see matching recipes ranked by match %.
- **Recipe Guide**: Hero photo, checkable ingredients, interactive step-by-step method, **built-in kitchen timer with vibration**, **Keep Screen Awake** cook mode, **native Share sheet**, Add to Grocery List, and Plan Meal modal.
- **Meal Planner**: Weekly meal slots persisted offline with `AsyncStorage`.
- **Grocery List**: Grouped by aisle (Produce, Pantry & Spices, Dairy & Drinks), check off items, add custom items, clear done, and share the list natively.
- **Saved Recipes & Profile**: Bookmark recipes offline, manage dietary preferences, view stats, and toggle dark mode.
- **Mobile Polish**: Native bottom tab bar with grocery badge count, haptic feedback, safe-area support, and offline persistence.

## 1. Run Immediately on Your Phone (Expo Go)
1. Install **Expo Go** from the Google Play Store (Android) or App Store (iOS).
2. In a terminal:
   ```powershell
   cd "C:\Users\sabab\Desktop\food recipe\crave-mobile"
   npx expo start
   ```
3. Scan the QR code with Expo Go (Android) or your Camera app (iOS).

## 2. Build a Real Installable Android `.apk` (No Android Studio Needed)
```powershell
cd "C:\Users\sabab\Desktop\food recipe\crave-mobile"
npx eas-cli login
npx eas-cli build --platform android --profile preview
```
When the cloud build finishes (~5–10 min), EAS gives you a download link / QR code to download the `.apk` and install **Crave** directly on your Android phone.
