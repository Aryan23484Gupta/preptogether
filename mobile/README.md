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

## 2. Use the online server

When the site is online, copy `.env.example` to `.env` and write its address:

```
EXPO_PUBLIC_API_URL=https://your-site.onrender.com
```

Stop `npm start` and start it again. Never put a password or the MongoDB string in this file. Everyone
who has the app can read it.

## 3. Make an APK to install and share

The site must be online first. An installed app cannot find your computer, and Android blocks `http` addresses there.

1. In `eas.json`, change `https://YOUR-SITE.onrender.com` to the address of your site.
2. In `app.json`, you can change `name` and `package`. The package name cannot change after you publish on Google Play.
3. Make a free account on https://expo.dev, then run:

```
npx eas-cli login
npx eas-cli build -p android --profile apk
```

Expo builds the app on its own computers and gives you a link to the APK. If it asks for Git, install Git, or
set `EAS_NO_VCS` to `1` first. In PowerShell: `$env:EAS_NO_VCS=1`

## Where things are

- `src/app/`: one file for each screen
- `src/components/`: buttons, cards, circles and other parts
- `src/context/`: sign-in, progress and saving. The rules for revision, streak and study plan are here.
- `src/api/`: the calls to the server
- `src/theme.js`: colours and fonts

The app never connects to MongoDB. A new exam in `server/src/data/exams.json` shows in the app without any change.
The study rules are a copy of the ones in `client/`. If you change a rule there, change it here too.

## Good to know

- The app needs internet. Without it, you can still see what is already open, but a tap is taken back.
- The app sends no phone notifications. Revisions show on the Today screen.
- An invite is a 6-digit code. The friend types it in the app or on the website.
