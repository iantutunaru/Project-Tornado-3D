// The https preview's connection log (TOR-T12 chat 23): one line for each connection the phone makes and, for a
// failed one, what it was in plain words. A phone that cannot open the https page shows only "the network connection
// was lost"; the cause is on this side, in the code Node gives the failure. `vite.config.ts` wires it in https mode.
import type { Server, TLSSocket } from 'node:tls';

/** The certificate alerts a client sends when it does not trust what the server showed (RFC 8446, 6.2). */
const REFUSED = /ALERT_(UNKNOWN_CA|BAD_CERTIFICATE|CERTIFICATE_UNKNOWN|CERTIFICATE_EXPIRED)/;

/** What OpenSSL says of first bytes that are neither a TLS record nor an http request it knows (measured, chat 23). */
const NOT_TLS = /^ERR_SSL_(PACKET_LENGTH_TOO_LONG|WRONG_VERSION_NUMBER)$/;

/** A failed connection as one log line: `code` is the error's `code` from Node's `tlsClientError`. */
export function tlsErrorLine(code: string | undefined, from: string | undefined): string {
  const who = from ?? 'an unknown address';
  if (code === 'ERR_SSL_HTTP_REQUEST') {
    return `[tls] ${who} sent plain http to the https port: the browser gave up on https (it does not trust the `
      + 'certificate) and retried as http, or the address was opened with http://';
  }
  if (code !== undefined && REFUSED.test(code)) {
    return `[tls] ${who} refused the certificate (${code}): the device does not trust it`;
  }
  if (code !== undefined && NOT_TLS.test(code)) {
    return `[tls] ${who} sent bytes that are not TLS (${code}): a port probe, or a client that is not speaking https`;
  }
  return `[tls] ${who} failed the handshake (${code ?? 'no code'})`;
}

/** Logs every TLS connection to `server`, good or failed. */
export function logTls(server: Server, log: (line: string) => void = console.log): void {
  server.on('tlsClientError', (error: Error & { code?: string }, socket: TLSSocket) => {
    log(tlsErrorLine(error.code, socket.remoteAddress));
  });
  server.on('secureConnection', (socket: TLSSocket) => {
    log(`[tls] ${socket.remoteAddress ?? 'an unknown address'} connected (${socket.getProtocol()}, `
      + `${socket.alpnProtocol || 'http/1.1'})`);
  });
}
