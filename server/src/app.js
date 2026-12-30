import { existsSync } from 'node:fs';
import path from 'node:path';
import express from 'express';
import helmet from 'helmet';
import { CLIENT_BUILD_DIR } from './config/env.js';
import { apiNotFound, handleErrors } from './middleware/errors.js';
import { createRoutes } from './routes/index.js';

export function createApp({ trustProxy = 0, clientDir = CLIENT_BUILD_DIR } = {}) {
  const app = express();
  app.set('trust proxy', trustProxy);
  app.use(
    helmet({
      // The site must also open over plain http on a home network, for example from a phone.
      contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } },
    }),
  );

  app.use('/api', express.json({ limit: '10kb' }));
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  app.use('/api', createRoutes());
  app.use('/api', apiNotFound);

  // In production the same server also sends the built client.
  const indexFile = path.join(clientDir, 'index.html');
  if (existsSync(indexFile)) {
    // The names of these files change with their content, so they can be kept for long.
    app.use('/assets', express.static(path.join(clientDir, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }));
    app.use(express.static(clientDir, { index: false }));
    app.get('/{*page}', (req, res) => {
      res.set('Cache-Control', 'no-cache');
      res.sendFile(indexFile);
    });
  }

  app.use(handleErrors);
  return app;
}
