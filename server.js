const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const BLOCKED_PATHS = new Set([
  '/server.js',
  '/server.test.js',
  '/package.json',
  '/package-lock.json',
  '/metadata.json',
  '/README.md',
]);

app.disable('x-powered-by');

app.use((req, res, next) => {
  const normalized = path.posix.normalize(req.path);
  if (
    BLOCKED_PATHS.has(normalized) ||
    normalized.startsWith('/node_modules') ||
    normalized.includes('/.')
  ) {
    return res.status(404).send('Not Found');
  }
  return next();
});

app.use(
  express.static(path.resolve(__dirname), {
    dotfiles: 'deny',
    index: 'index.html',
  })
);

if (require.main === module) {
  app.listen(PORT, HOST, () => {
    console.log(`Server listening on http://${HOST}:${PORT}`);
  });
}

module.exports = { app };
