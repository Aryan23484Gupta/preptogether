import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const here = path.dirname(fileURLToPath(import.meta.url));

export const SERVER_DIR = path.resolve(here, '../..');
export const CLIENT_BUILD_DIR = path.resolve(SERVER_DIR, '../client/dist');

// Reads server/.env, no matter which folder the command was started from.
// Values that are already set (for example on a hosting site) win over the file.
export function loadEnv() {
  dotenv.config({ path: path.join(SERVER_DIR, '.env'), quiet: true });
}
