import Constants from 'expo-constants';
import app from '../../app.json';

// The address of the server, without a slash at the end. A final "/api" is removed,
// because every call adds it.
//
// - Installed app: always `extra.apiUrl` in app.json. So an update can never carry a wrong address.
// - While you develop (npm start): EXPO_PUBLIC_API_URL in .env. If it is empty, the phone uses the
//   computer that runs "npm start", because the server runs on the same computer, on port 5000.
const SERVER_PORT = 5000;

const computer = Constants.expoConfig?.hostUri?.split(':')[0];
const clean = (address) => address?.trim().replace(/\/+$/, '').replace(/\/api$/, '') || null;

export const API_URL = __DEV__
  ? clean(process.env.EXPO_PUBLIC_API_URL) ?? (computer ? `http://${computer}:${SERVER_PORT}` : null)
  : clean(app.expo.extra.apiUrl);
