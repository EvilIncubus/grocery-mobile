# Groceries Story — mobile app

The Groceries Story shop as an iOS and Android app, built with React Native, Expo and TypeScript. It uses the same
Spring Boot API as the [website](https://github.com/EvilIncubus/grocery-store-front-ent).

**[Download the Android app](https://github.com/EvilIncubus/grocery-mobile/releases/latest)** ·
**[Open the website](https://grocery-store-9s6.pages.dev)**

The API runs on free hosting, so the first start can take up to a minute.

**In the app:**
- the storefront, with aisles, search (English or Russian) and rescue deals
- product pages with reviews, and favourites
- recipes that fill the basket
- the basket with a free-delivery bar
- checkout with delivery slots, promo codes and simulated payment
- orders that update their status by themselves
- the emails page
- English / Russian, and light / dark / system appearance

Staff tools stay on the website.

## Run it

```bash
npm install
npx expo start          # then press i (iOS simulator), a (Android emulator) or scan the QR code with Expo Go
```

By default the app uses the hosted API (`https://grocery-api-w11v.onrender.com/api`). To use a backend on
your machine, start it with `CORS_ALLOWED_ORIGINS` including `http://localhost:8081` (web only) and run:

```bash
EXPO_PUBLIC_API_URL=http://<your-computer-ip>:8080/api npx expo start
```

On a phone, `localhost` is the phone itself, so use your computer's address on the Wi-Fi network.

## Checks

```bash
npm run typecheck
npm run lint
npx expo-doctor
```

## Layout

```text
src/app/            screens (Expo Router: every file is a route; (tabs) is the tab bar)
src/api/            fetch client and react-query hooks
src/components/     shared UI
src/i18n/           English/Russian. ru.ts and catalog.ru.ts are copied from the web frontend;
                    mobile.ru.ts holds phrases only the app uses
src/lib/            auth, theme, storage, formatting
src/types/          API types, copied from the web frontend
```

## Android release

Push a tag (`git tag v1.0.1 && git push origin v1.0.1`). GitHub Actions builds a signed APK and attaches it to
a release as `groceries-story.apk`. The website's "Get the app" page links to
`releases/latest/download/groceries-story.apk`, so it always offers the newest one.

The signing key lives in the repository secrets `ANDROID_KEYSTORE_BASE64` and `ANDROID_KEYSTORE_PASSWORD`.
Keep a copy of the key somewhere safe: an APK signed with a different key can't update an installed app.
