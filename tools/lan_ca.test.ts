import assert from 'node:assert/strict';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { test } from 'node:test';
import { LAN_CA_PATH, lanCaRoute } from './lan_ca.ts';

/** Runs the route on a request for `url` and returns what it answered, or `passed` when it called next. */
function ask(url: string, read: (path: string) => Uint8Array) {
  const got = { status: 0, headers: {} as Record<string, string>, body: undefined as unknown, passed: false, read: '' };
  const response = {
    writeHead(status: number, headers: Record<string, string>) { got.status = status; got.headers = headers; },
    end(body: unknown) { got.body = body; },
  } as unknown as ServerResponse;
  const route = lanCaRoute('the/ca.cer', (path) => { got.read = path; return read(path); });
  route({ url } as IncomingMessage, response, () => { got.passed = true; });
  return got;
}

test('the authority certificate is answered as a certificate profile, from the file given', () => {
  const bytes = new Uint8Array([0x30, 0x82, 1, 2]);
  const got = ask(`${LAN_CA_PATH}?x=1`, () => bytes);
  assert.equal(got.status, 200);
  assert.equal(got.headers['Content-Type'], 'application/x-x509-ca-cert');
  assert.equal(got.headers['Content-Length'], '4');
  assert.equal(got.body, bytes);
  assert.equal(got.read, 'the/ca.cer');
  assert.equal(got.passed, false);
});

test('every other path is passed on and reads no file', () => {
  for (const url of ['/', '/index.html', '/lan-ca.cer/x', '/lan.key', '/.cert/lan.key', '/lan-ca.cert']) {
    const got = ask(url, () => { throw new Error('must not read'); });
    assert.equal(got.passed, true, url);
    assert.equal(got.status, 0, url);
    assert.equal(got.read, '', url);
  }
});

test('with no certificate made yet the answer is a 404 that says what to run', () => {
  const got = ask(LAN_CA_PATH, () => { throw new Error('ENOENT'); });
  assert.equal(got.status, 404);
  assert.match(String(got.body), /tools\/lan_cert\.sh/);
  assert.equal(got.passed, false);
});
