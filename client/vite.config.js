
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { SITE_NAME } from './site.config.js';

const here = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ mode }) => {
  // Only PORT is read from server/.env. Nothing else from that file is loaded here.
  const { PORT = '5000' } = loadEnv(mode, path.join(here, '../server'), 'PORT');

  // VITE_API_URL is in client/.env. When it is empty, the server on this computer is used.
  const { VITE_API_URL = '' } = loadEnv(mode, here, 'VITE_API_URL');
  const server = VITE_API_URL.trim().replace(/\/+$/, '').replace(/\/api$/, '');

  return {
    plugins: [
      react(),
      {
        name: 'site-name',
        transformIndexHtml: (html) =>
          html.replaceAll('%SITE_NAME%', SITE_NAME),
      },
    ],

    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: server || `http://localhost:${PORT}`,
          changeOrigin: true,
          secure: true,
        },
      },
    },
  };
});

