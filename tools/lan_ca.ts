// Serves the local certificate authority's certificate to the phone (TOR-T12-Q76): GET /lan-ca.cer on the preview
// server answers .cert/ca.cer (made by tools/lan_cert.sh) with the type iOS takes as a certificate profile. Only the
// public certificate: no key is ever read here. `vite.config.ts` wires it into the preview server.
import { readFileSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';

export const LAN_CA_PATH = '/lan-ca.cer';

/** A connect middleware: answers `LAN_CA_PATH` from `file`, passes every other request on. */
export function lanCaRoute(file: string, read: (path: string) => Uint8Array = readFileSync) {
  return (request: IncomingMessage, response: ServerResponse, next: () => void): void => {
    if ((request.url ?? '').split('?')[0] !== LAN_CA_PATH) {
      next();
      return;
    }
    let body: Uint8Array;
    try {
      body = read(file);
    } catch {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('No authority certificate on this PC yet: run bash tools/lan_cert.sh <the Wi-Fi address>.\n');
      return;
    }
    response.writeHead(200, {
      'Content-Type': 'application/x-x509-ca-cert',
      'Content-Length': String(body.byteLength),
      'Cache-Control': 'no-store',
    });
    response.end(body);
  };
}
