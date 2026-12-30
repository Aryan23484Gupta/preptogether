# PrepTogether for Android

This is the mobile app, made with React Native and Expo. It uses the same server, the same accounts
and the same progress as the website.

You need **Node.js 22.13 or newer** (`node --version` shows yours) and an Android phone.

## 1. Try it on your phone

1. Install **Expo Go** from Google Play. This app uses Expo SDK 58, so Expo Go must support SDK 58.
2. Connect the phone and the computer to the **same Wi-Fi**.
3. Terminal 1, start the server:

```
cd server
npm run dev
```

4. Terminal 2, start the app:

```
cd mobile
npm install
npm start
```

5. Open Expo Go and scan the QR code from terminal 2.

You do not have to write any address. The app finds the server on the computer that runs `npm start`, on port 5000.

### If the app says "No connection to the server"

- Check that terminal 1 says `Connected to MongoDB`.
- Windows may ask if Node.js can use the network. Press **Allow** for private networks.
- Open `http://YOUR-COMPUTER-IP:5000/api/exams` in the browser of the phone. `ipconfig` on the computer shows
  the IPv4 address. If the page does not open, the Wi-Fi or the firewall blocks it. Some college and
  office networks do not let devices talk to each other. A phone hotspot usually works.
- If you changed `PORT` in `server/.env`, copy `.env.example` to `.env` here and write the full address,
  for example `EXPO_PUBLIC_API_URL=http://192.168.1.5:5001`. Then start the app again.

## 2. The address of the online server

The installed app always uses `extra.apiUrl` in `app.json`. Now it is `https://preptogether.onrender.com`.
If the server moves, change it there and send an update (part 3).

`.env` is only for `npm start`. Leave `EXPO_PUBLIC_API_URL` empty to use the server on your computer, or write
the online address there. Never put a password or the MongoDB string in `.env` or `app.json`. Everyone who has
the app can read them.

## 3. Send an update without a new APK

Phones with version 1.1.0 or newer get your changes over the internet:

```
cd mobile
npm install
npx eas-cli login
npm run update
```

Write a short message when it asks for one. The first time, it also makes the channel `production` on expo.dev.
On the phone, the app downloads the update when it is opened. Then the Today screen shows **A new version is
ready** with an **Update** button. Without a tap, the new version starts the next time the app is opened.

Test your change with `npm start` first, because an update goes to everyone. If an update is bad, run
`npx eas-cli update:rollback`.

**What an update can change:** everything in `src/`, the pictures the screens use, and `extra.apiUrl`.

**What needs a new APK (part 4):** the app icon, the name, permissions, a new package with native code, or a new
Expo version. Then also raise `version` and `versionCode` in `app.json`. Updates go only to phones with the same
`version`, so do not change `version` when you only want to send an update.

## 4. Make a new APK

1. In `app.json`, raise `version` (for example 1.2.0) and `versionCode` (for example 3).
2. Use the same signing key as before. It is in `mobile/signing/` on your computer. Android refuses an update
   with another key, and then everybody must remove the app first. Keep a copy of this folder in a safe place.
   Never put it on GitHub.
3. Run:

```
npx eas-cli login
npx eas-cli credentials -p android
npx eas-cli build -p android --profile apk
```

In `credentials`, choose the profile `apk` and give it the key from `mobile/signing/`. You do this only once.
Expo builds the app on its own computers and gives you a link to the APK. If it asks for Git, install Git, or
set `EAS_NO_VCS` to `1` first. In PowerShell: `$env:EAS_NO_VCS=1`

## Where things are

- `src/app/`: one file for each screen
- `src/components/`: buttons, cards, circles and other parts
- `src/context/`: login, progress and saving. The rules for revision, streak and study plan are here.
- `src/api/`: the calls to the server
- `src/theme.js`: colours and fonts

The app never connects to MongoDB. A new exam in `server/src/data/exams.json` shows in the app without any change.
The study rules are a copy of the ones in `client/`. If you change a rule there, change it here too.

## Good to know

- The app needs internet. Without it, you can still see what is already open, but a tap is taken back.
- The app sends no phone notifications. Revisions show on the Today screen.
- An invite is a 6-digit code. The friend types it in the app or on the website.
