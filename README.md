# VISION WEB TECH – QR MANAGER

A production-ready Dynamic QR Code Management platform built with **React, TypeScript, Vite, Tailwind CSS, Firebase (Auth + Firestore + Hosting), PWA, and Capacitor (Android)**.

Generate permanent, unique Dynamic QR Codes **without** a destination URL, print them on business cards, and later scan them to assign or update their destination anytime without reprinting.

---

## 1. Prerequisites

- **Node.js** 18+ and **npm** 9+
- **Firebase CLI**: `npm install -g firebase-tools`
- **Android Studio** + **JDK 17** (for building the Android APK)

---

## 2. Installation & Environment Setup

```bash
npm install
cp .env.example .env
```

Fill in `.env` with your Firebase Web App credentials (`VITE_FIREBASE_API_KEY`, etc.).

---

## 3. Firebase Configuration

1. In the Firebase Console (`vision-web-tech-qr-manager`):
   - Enable **Authentication** → **Google** provider and **Email/Password** provider.
   - Enable **Cloud Firestore** (Production mode).
2. Deploy Firestore security rules and indexes:
   ```bash
   firebase login
   firebase use vision-web-tech-qr-manager
   firebase deploy --only firestore:rules,firestore:indexes
   ```

---

## 4. Run Web App & Tests

```bash
# Development server
npm run dev

# Run unit tests
npm test

# Production build
npm run build
```

---

## 5. Deploy to Firebase Hosting

```bash
npm run firebase:deploy
```

Your app and `/r/{qrId}` public dynamic redirect endpoint will be live at:
`https://vision-web-tech-qr-manager.web.app`

---

## 6. Build Android App (Capacitor)

```bash
# Build web assets & sync to Android
npm run build
npx cap add android   # Run once if android/platform is not yet initialized
npx cap sync android

# Open in Android Studio
npx cap open android
```

### Debug APK
In Android Studio: **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

### Signed Release APK
1. In Android Studio: **Build → Generate Signed Bundle / APK → APK**.
2. Create or select your `.jks` keystore (never commit `.jks` or passwords to Git).
3. Select `release` build variant and finish.

---

## 7. GitHub Release & Distribution

1. Push your repository to GitHub (`.gitignore` excludes `node_modules/`, `dist/`, `.env`, and signing keys).
2. Create a new **GitHub Release** (e.g., `v1.0.0`) and attach the signed `app-release.apk`.
3. Users can download and install the APK directly on Android devices.

---

## 8. Manual Setup Checklist

- [ ] Copy `.env.example` to `.env` and set `VITE_FIREBASE_API_KEY`.
- [ ] Enable **Google** and **Email/Password** sign-in in Firebase Authentication.
- [ ] Deploy `firestore.rules` and `firestore.indexes.json` via `firebase deploy --only firestore`.
- [ ] Add your production domain to Firebase Authentication → **Authorized domains**.
- [ ] Build & deploy web app (`npm run firebase:deploy`).
- [ ] Build Android APK via `npx cap sync android && npx cap open android`.
