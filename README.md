# KangurApp – Technical README

Ionic + Vue 3 + Capacitor app (Android / iOS / web) backed by Firebase (Auth, Firestore, Cloud Functions, Hosting).

- **App ID:** `cat.gencat.ics.kangurapp`
- **Web build output:** `dist/` (Capacitor `webDir`)
- **Node:** 22 (Cloud Functions runtime is `nodejs22`)

## Setup

```bash
npm install
npm --prefix functions install
```

## Web development

| Command | Description |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | Type-check (`vue-tsc`) and build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint |

## Testing

| Command | Description |
| --- | --- |
| `npm run test:unit` | Vitest unit tests (`tests/unit`) |
| `npm run test:e2e` | Cypress e2e tests (`tests/e2e`) |
| `npm run test:rules` | Firestore rules tests against the emulator |

## Versioning

`package.json` → `version` is the **single source of truth**. The web build, Android and iOS must always show the same version (visible on the initial page and in *Perfil → Sobre l'aplicació*).

| Platform | Where it is stored | Synced automatically |
| --- | --- | --- |
| Web | `package.json` `version` | – |
| Android | `android/app/build.gradle` → `versionName` | Yes |
| iOS | `ios/App/App.xcodeproj/project.pbxproj` → `MARKETING_VERSION` | Yes |
| Android build number | `android/app/build.gradle` → `versionCode` | Yes – incremented by 1 on every `npm version` |
| iOS build number | `project.pbxproj` → `CURRENT_PROJECT_VERSION` | Yes – incremented by 1 on every `npm version` |

Store builds must have a build number higher than the previous upload. `versionCode` and `CURRENT_PROJECT_VERSION` are therefore incremented on each `npm version` (they are not derived from the version).

### Releasing a new version

```bash
npm version 1.0.10         # any explicit version
npm version patch          # or: minor | major
```

This updates `package.json` / `package-lock.json`, runs `npm run version:sync -- --bump-build` (via the `version` lifecycle script in `package.json`, which executes [`scripts/sync-version.mjs`](scripts/sync-version.mjs)) and stages the Android and iOS files. The Android `versionCode` and iOS `CURRENT_PROJECT_VERSION` are set to the same new build number automatically (highest current value + 1).

If you edit `package.json` manually, run the sync yourself (this does **not** change the build numbers; add `-- --bump-build` to also increment them):

```bash
npm run version:sync
```

## Native apps (Capacitor)

Capacitor copies `dist/` into the native projects, so **always build the web app first**.

```bash
npm run build              # 1. build web assets into dist/
npx cap sync               # 2. copy assets + update plugins on all platforms
npx cap sync android       #    ...or only Android
npx cap sync ios           #    ...or only iOS
```

| Command | Description |
| --- | --- |
| `npx cap copy [android\|ios]` | Copy web assets and `capacitor.config.ts` only (no plugin update) |
| `npx cap update [android\|ios]` | Update native plugins only |
| `npx cap open android` | Open the project in Android Studio |
| `npx cap open ios` | Open the project in Xcode (macOS only) |
| `npx cap run android` | Build and run on a device/emulator |
| `npx cap run ios` | Build and run on a device/simulator (macOS only) |
| `npx cap doctor` | Check the Capacitor installation |
| `npx cap ls` | List installed Capacitor plugins |

Typical flow after changing web code or plugins:

```bash
npm run build && npx cap sync android && npx cap open android
npm run build && npx cap sync ios && npx cap open ios
```

### Android release

1. Update the version with `npm version` (see [Versioning](#versioning)); `versionCode` is incremented automatically.
2. `npm run build && npx cap sync android && npx cap open android`
3. In Android Studio: *Build → Generate Signed Bundle / APK* (AAB for Google Play).

Firebase config: `android/app/google-services.json`.

### iOS release

1. Update the version with `npm version` (see [Versioning](#versioning)); `CURRENT_PROJECT_VERSION` is incremented automatically.
2. `npm run build && npx cap sync ios && npx cap open ios`
3. In Xcode: select the *App* target → *Product → Archive* → distribute via App Store Connect.

Firebase config: `ios/App/App/GoogleService-Info.plist`.

### App icons and splash

Source images live in `assets/` (`icon-only.png`, `icon-foreground.png`, `splash.png`, `splash-dark.png`) and are processed with `@capacitor/assets`:

```bash
npx capacitor-assets generate
```

## Firebase

| Command | Description |
| --- | --- |
| `npx firebase deploy --only hosting` | Deploy the web build (`dist/`) – run `npm run build` first |
| `npx firebase deploy --only firestore:rules` | Deploy Firestore rules |
| `npm --prefix functions run build` | Compile Cloud Functions |
| `npm --prefix functions run serve` | Run Functions in the emulator (port 5001) |
| `npm --prefix functions run deploy` | Deploy Cloud Functions |
| `npm --prefix functions run logs` | Function logs |
| `npm run cleanup:unverified` | Script to remove unverified users (`scripts/cleanup-unverified-users.mjs`) |

## Project structure

```
src/
  views/        onboarding, auth, session, profile, admin, guide
  components/   shared components (AppLayout, IcsLogo, ...)
  services/     firebase, auth, offline, admin, theme
  stores/       state (temps)
  router/       routes (/ redirects to /HomePage; /initialPage is the onboarding start)
functions/      Firebase Cloud Functions (TypeScript)
android/ ios/   Capacitor native projects
scripts/        maintenance scripts (version sync, user cleanup)
tests/          unit (Vitest), e2e (Cypress), Firestore rules
```

See also [DOCUMENTACIO_SERVEIS_VISTES.md](DOCUMENTACIO_SERVEIS_VISTES.md) for services and views documentation.
