import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tlsErrorLine } from './tls_log.ts';

test('plain http on the https port is named as such, with the address it came from', () => {
  const line = tlsErrorLine('ERR_SSL_HTTP_REQUEST', '192.168.10.7');
  assert.match(line, /^\[tls\] 192\.168\.10\.7 sent plain http to the https port/);
});

test('a certificate the client refused is named, with the code', () => {
  for (const code of ['ERR_SSL_TLSV1_ALERT_UNKNOWN_CA', 'ERR_SSL_SSLV3_ALERT_BAD_CERTIFICATE',
    'ERR_SSL_SSLV3_ALERT_CERTIFICATE_UNKNOWN', 'ERR_SSL_SSLV3_ALERT_CERTIFICATE_EXPIRED']) {
    assert.match(tlsErrorLine(code, '10.0.0.2'), new RegExp(`^\\[tls\\] 10\\.0\\.0\\.2 refused the certificate \\(${code}\\)`));
  }
});

test('bytes that are not TLS are named, and not called plain http', () => {
  for (const code of ['ERR_SSL_PACKET_LENGTH_TOO_LONG', 'ERR_SSL_WRONG_VERSION_NUMBER']) {
    assert.equal(tlsErrorLine(code, '::1'),
      `[tls] ::1 sent bytes that are not TLS (${code}): a port probe, or a client that is not speaking https`);
  }
});

test('any other failure keeps its code and is not called a certificate or an http problem', () => {
  const line = tlsErrorLine('ERR_SSL_NO_SHARED_CIPHER', undefined);
  assert.equal(line, '[tls] an unknown address failed the handshake (ERR_SSL_NO_SHARED_CIPHER)');
  assert.equal(tlsErrorLine(undefined, undefined), '[tls] an unknown address failed the handshake (no code)');
});
