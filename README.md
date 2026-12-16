# Mindmint Puzzle Club

A responsive, installable puzzle-game MVP with a separate admin workspace. The first chapter includes 50 playable puzzles across number patterns, riddles, word play, and logic.

## Run locally

```bash
npm install
npm run dev
```

Vite prints the local preview URL. The app is configured to bind to `0.0.0.0` for hosted previews. Build with:

```bash
npm run build
```

## Included in this MVP

- **50 playable levels** with answer choices, one-ad hint unlocks, level progression, and first-solve Mint coins.
- **Guest start** with a welcome/interstitial ad preview after entering the game. Puzzle progress and the daily reward limit persist in browser storage.
- **Daily reward**: one demo rewarded-ad flow per local calendar day for 50 Mint coins.
- **Referral screen** with a shareable code/link and a 100-coin reward rule shown in the UI.
- **Admin workspace** at `/admin`: sample analytics, player/level/ad views, 7/30/90-day filters, and CSV export.
- **PWA shell** so the web experience can be installed on supported devices.
- **Optional Supabase wiring** for Google/anonymous Auth, player presence/events, and an admin-only aggregate RPC.

## Android APK

The app is wrapped with Capacitor for Android. With **JDK 21** and Android SDK **platform 35 / build-tools 35.0.0** installed, build a locally installable debug APK with:

```bash
npm run android:apk
```

Output: `android/app/build/outputs/apk/debug/app-debug.apk`. The `android:apk` build uses Android's debug signing key for testing; it is not a Play Store release. For release distribution, configure your own private signing key in the build environment and never commit it. The GitHub Actions workflow also builds and uploads the debug APK on pushes to this branch.

## Demo vs. production

This checkout is a **front-end MVP**, not a launched or monetized game. When no backend is configured, the dashboard explicitly shows **sample preview** metrics. Login, ad breaks, coins, invites, and player lists are demo UI; client-side balances and referral claims are not authoritative. A client-only app must not be used to issue valuable rewards.

### Supabase (optional)

1. Create a project and enable anonymous sign-in. Configure Google OAuth only if you want Google login.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL editor.
3. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (the public/publishable key only).
4. Promote trusted admin accounts by setting `app_metadata.role = 'admin'` **server-side**. The `get_admin_dashboard()` RPC checks this claim; without it, the admin screen stays in sample mode.
5. Restart Vite. Authenticated sessions will send presence and game events; admin reports subscribe to player-event changes and poll periodically.

Never put a Supabase service-role key in a `VITE_*` variable or browser code. Before a public launch, move coin balances, daily caps, puzzle completion, and referral verification to server-verified RPC/Edge Function logic. The UI preview must not be treated as a reward verification callback.

**Install counts:** this web build records a PWA `appinstalled` event after an authenticated install. It does not know Google Play downloads. Connect Play Console reporting for Android store installs.

### Google ads (optional)

- Approved **AdSense display inventory** can be configured with `VITE_ADSENSE_CLIENT` (for example, your `ca-pub-…` client ID) and `VITE_ADSENSE_HOME_SLOT`.
- Login interstitial and rewarded hint/daily-coin flows are **preview placeholders**, not live ads. Rewarded ads on web need an approved Google Ad Manager rewarded-web implementation; a native Android app needs the Google Mobile Ads / AdMob SDK and server-side reward verification.
- Set up consent/privacy disclosures and follow the relevant Google policy before enabling ads. The current demo never reports that a real ad was served.

## Notes

- The app name **Mindmint** is a working product name; check trademark, store-listing, and domain availability before release.
- Mint coins are recreational points and have no cash value.
- Update level definitions in `src/data/puzzles.js`; the level map is data-driven and currently displays 50 levels.
