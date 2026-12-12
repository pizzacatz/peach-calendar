// Peach Cal local server. Run with: node server.js
// Serves the web app and a small JSON API. Listens on localhost only.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { ROOT, loadEnv, loadConfig, readStore } = require('./lib/store');
const { sampleEvents } = require('./lib/sample');
const { runDiscovery } = require('./lib/pipeline');

loadEnv();

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC = path.join(ROOT, 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json' };

const job = { running: false, progress: null, lastResult: null, error: null };
const hasKeys = () => Boolean(process.env.TAVILY_API_KEY && process.env.ANTHROPIC_API_KEY);

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

function startDiscovery() {
  job.running = true;
  job.error = null;
  job.progress = 'Starting';
  runDiscovery({ onProgress: (p) => (job.progress = p) })
    .then((result) => (job.lastResult = result))
    .catch((err) => (job.error = err.message))
    .finally(() => {
      job.running = false;
      job.progress = null;
    });
}

function serveStatic(req, res, pathname) {
  const rel = pathname === '/' ? 'index.html' : decodeURIComponent(pathname).replace(/^\/+/, '');
  const file = path.resolve(PUBLIC, rel);
  if (file !== PUBLIC && !file.startsWith(PUBLIC + path.sep)) return json(res, 403, { error: 'Forbidden' });
  fs.readFile(file, (err, data) => {
    if (err) return json(res, 404, { error: 'Not found' });
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const { pathname, searchParams } = new URL(req.url, 'http://localhost');

  if (req.method === 'GET' && pathname === '/api/config') {
    const config = loadConfig();
    return json(res, 200, {
      region: config.region,
      lookaheadDays: config.lookaheadDays,
      categories: config.categories.map(({ id, name, color, icon, blurb, description, civic }) => ({ id, name, color, icon, blurb, description, civic: Boolean(civic) }))
    });
  }

  if (req.method === 'GET' && pathname === '/api/events') {
    // The demo always uses sample events, spread over the days it asks for.
    if (searchParams.get('sample') === '1') {
      const from = /^\d{4}-\d{2}-\d{2}$/.test(searchParams.get('from') || '') ? searchParams.get('from') : undefined;
      const span = Math.min(Math.max(Number(searchParams.get('span')) || 28, 7), 28);
      return json(res, 200, { sample: true, lastRun: null, events: sampleEvents({ from, span }) });
    }
    const store = readStore();
    const real = store.events.filter((e) => !e.sample);
    // Until discovery has produced events, show clearly labeled samples.
    return json(res, 200, real.length ? { sample: false, lastRun: store.lastRun, events: real } : { sample: true, lastRun: store.lastRun, events: sampleEvents() });
  }

  if (req.method === 'GET' && pathname === '/api/status') {
    return json(res, 200, { ...job, hasKeys: hasKeys(), lastRun: readStore().lastRun });
  }

  if (req.method === 'POST' && pathname === '/api/discover') {
    // Only this app's own page may start a run (it spends API credits).
    const origin = req.headers.origin;
    if (origin && new URL(origin).host !== req.headers.host) return json(res, 403, { error: 'Forbidden' });
    if (!hasKeys()) return json(res, 400, { error: 'Add TAVILY_API_KEY and ANTHROPIC_API_KEY to .env, then restart.' });
    if (!job.running) startDiscovery();
    return json(res, 202, { running: true });
  }

  if (req.method === 'GET' && !pathname.startsWith('/api/')) return serveStatic(req, res, pathname);
  json(res, 404, { error: 'Not found' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Peach Cal is running at http://localhost:${PORT}`);
  if (!hasKeys()) console.log('No API keys found: showing sample events. See README.md to enable real discovery.');
});
