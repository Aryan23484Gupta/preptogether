import { connectDatabase, disconnectDatabase } from './config/db.js';
import { loadEnv } from './config/env.js';
import { createApp } from './app.js';
import { keepAwake } from './keepAwake.js';

loadEnv();

const stop = (message) => {
  console.error(`\nThe server did not start.\n${message}\n`);
  process.exit(1);
};

try {
  await connectDatabase(process.env.MONGODB_URI);
} catch (error) {
  stop(error.message);
}

const port = Number(process.env.PORT) || 5000;
const app = createApp({ trustProxy: Number(process.env.TRUST_PROXY) || 0 });

const server = app.listen(port, (error) => {
  if (error?.code === 'EADDRINUSE') stop(`Port ${port} is already in use. Change PORT in server/.env.`);
  if (error) stop(error.message);
  console.log(`Connected to MongoDB. The server is running on http://localhost:${port}`);
  if (keepAwake()) console.log('Keep awake is on: the server visits itself every 10 minutes.');
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
    server.closeIdleConnections();
    setTimeout(() => process.exit(0), 5000).unref();
  });
}
