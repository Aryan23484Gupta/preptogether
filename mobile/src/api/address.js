import Constants from 'expo-constants';

// The address of the server, without a slash at the end. A final "/api" is removed,
// because every call adds it.
//
// - Online: set EXPO_PUBLIC_API_URL, for example https://your-site.onrender.com
// - On your own network: leave it empty. The phone then uses the computer that runs
//   "npm start", because the server runs on the same computer, on port 5000.
const SERVER_PORT = 5000;

const computer = Constants.expoConfig?.hostUri?.split(':')[0];
const written = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '').replace(/\/api$/, '');

export const API_URL = written || (computer ? `http://${computer}:${SERVER_PORT}` : null);
