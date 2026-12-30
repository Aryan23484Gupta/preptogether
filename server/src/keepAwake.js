const TEN_MINUTES = 10 * 60 * 1000;

// Render stops a free server after 15 minutes without a visit, and the next visit then waits
// about a minute. This visits our own public address every 10 minutes, so the server stays awake.
//
// It runs only on Render, because only Render sets RENDER_EXTERNAL_URL.
// To turn it off, set KEEP_AWAKE=0 in the Render settings.
export function keepAwake({ env = process.env, every = TEN_MINUTES, visit = fetch } = {}) {
  if (!env.RENDER_EXTERNAL_URL || env.KEEP_AWAKE === '0') return null;

  const url = `${env.RENDER_EXTERNAL_URL}/api/health`;
  const timer = setInterval(async () => {
    try {
      const response = await visit(url, { signal: AbortSignal.timeout(30_000) });
      await response.arrayBuffer();
      if (!response.ok) console.warn(`Keep awake: ${url} answered ${response.status}.`);
    } catch (error) {
      console.warn(`Keep awake: ${url} did not answer. ${error.message}`);
    }
  }, every);
  timer.unref(); // does not hold the server open when it stops
  return timer;
}
