# Kanelijo Native Android WebView Wrapper

A production-grade native Android wrapper for **Kanelijo** ([https://www.kanelijo.com](https://www.kanelijo.com)).

## Features Included
1. **Zero Zoom-In**: Pinch-to-zoom and double-tap zoom are completely disabled via hardware settings (`supportZoom(false)`), matching the PWA experience.
2. **Pull-to-Refresh**: Native `SwipeRefreshLayout` with Kanelijo `#E05A38` branding.
3. **Smooth Back Navigation**: Physical and gesture back buttons navigate backwards through the web browsing history before exiting.
4. **Native App Intent Routing**:
   - `tel:` opens the native phone dialer.
   - `wa.me` / `whatsapp://` opens the official WhatsApp application.
   - `mailto:` opens the default email client.
5. **Photo & File Upload Chooser**: Native Android file picker integration supporting image upload from Gallery or Camera for listing rooms and properties.
6. **Offline Fallback Screen**: Graceful native offline card with one-tap retry when network is unavailable.
7. **Safe Notch & Status Bar Color**: Android status bar and navigation bar tinted with `#FAF9F6` light theme.

---

## How to Build in Android Studio

1. Open **Android Studio**.
2. Select **Open** and choose the folder:
   `D:\Web Data Kanelijo\Lets Build Kanelijo\Kanelijo Website\android-webview`
3. Wait for Gradle Sync to complete.
4. Connect an Android phone via USB (with USB Debugging enabled) or start an Android Emulator.
5. Click the green **Run (▶)** button or press `Shift + F10`.

---

## How to Generate Signed APK / AAB for Google Play Store

1. In Android Studio, go to menu: **Build** → **Generate Signed Bundle / APK...**
2. Choose **Android App Bundle (.aab)** for Google Play Store or **APK** for direct testing.
3. Select your keystore (or click *Create new...*).
4. Select `release` build variant and click **Finish**.
5. Your production APK/AAB is generated in `android-webview/app/release/`.
