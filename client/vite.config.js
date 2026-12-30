import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { SITE_NAME } from './site.config.js';

const here = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ mode }) => {
  // Only PORT is read from server/.env. Nothing else from that file is loaded here.
  const { PORT = '5000' } = loadEnv(mode, path.join(here, '../server'), 'PORT');
  return {
    plugins: [
      react(),
      { name: 'site-name', transformIndexHtml: (html) => html.replaceAll('%SITE_NAME%', SITE_NAME) },
    ],
    server: {
      port: 5173,
      // proxy: { '/api': `http://localhost:${PORT}` },
      proxy: { '/api': `https://preptogether.onrender.com` },
    },
  };
});
