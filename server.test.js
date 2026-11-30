const test = require('node:test');
const assert = require('node:assert/strict');
const { app } = require('./server');

let server;
let baseUrl;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('serves index.html and frontend static assets', async () => {
  const home = await fetch(`${baseUrl}/`);
  assert.equal(home.status, 200);
  const html = await home.text();
  assert.match(html, /Raízes do Nordeste/);

  const css = await fetch(`${baseUrl}/styles.css`);
  assert.equal(css.status, 200);
  assert.match(css.headers.get('content-type') || '', /text\/css/);

  const dataJs = await fetch(`${baseUrl}/data.js`);
  assert.equal(dataJs.status, 200);

  const appJs = await fetch(`${baseUrl}/app.js`);
  assert.equal(appJs.status, 200);
});

test('blocks access to server, config, and dotfiles', async () => {
  for (const blocked of ['/server.js', '/package.json', '/.gitignore', '/metadata.json']) {
    const res = await fetch(`${baseUrl}${blocked}`);
    assert.equal(res.status, 404, `Expected 404 for ${blocked}`);
  }
});
