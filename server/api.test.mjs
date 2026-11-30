import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApi } from './app.mjs';
test('HTTP контракт: страницы, чтение, мутация, ошибки и preflight', async () => {
  const server = createApi();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    let response = await fetch(`${base}/api/articles?page=2`);
    let body = await response.json();
    assert.equal(body.items.length, 4);
    assert.equal(body.items[0].id, '5');
    assert.equal(body.total, 12);
    response = await fetch(`${base}/api/articles/1`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ note: 'Проверено' }),
    });
    assert.equal(response.status, 200);
    assert.equal((await response.json()).note, 'Проверено');
    response = await fetch(`${base}/api/articles/1`);
    assert.equal((await response.json()).note, 'Проверено');
    response = await fetch(`${base}/api/articles`, {
      headers: { 'X-Scenario': 'list-error' },
    });
    assert.equal(response.status, 503);
    response = await fetch(`${base}/api/articles`, {
      method: 'OPTIONS',
      headers: { Origin: 'http://127.0.0.1:5173' },
    });
    assert.equal(response.status, 204);
    assert.equal(
      response.headers.get('Access-Control-Allow-Origin'),
      'http://127.0.0.1:5173',
    );
    response = await fetch(`${base}/api/articles/999`);
    assert.equal(response.status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
