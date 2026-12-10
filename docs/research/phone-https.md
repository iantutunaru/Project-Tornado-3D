# Serving a phone round over https (TOR-T12 chat 23, 2026-12-10)

Why this exists: round 4 of TOR-T12 stopped at its first row. Safari on the iPhone 13 (iOS 27) showed "Safari can't
open the page because the network connection was lost" for `https://192.168.10.18:4443/`, before any certificate
warning, while the PC's own request to the same address answered 200. The round needs https because iOS 27 runs a
plain-http page without the JIT (TOR-T12-Q75).

Labels: **[V]** read or measured in this chat, **[S]** a search snippet only, **[I]** inference, **[C]** sources
conflict, NOT FOUND.

**Done means** (a finite list): (1) what the https preview does on the wire and what the PC's firewall lets through;
(2) Apple's rules for a certificate on iOS and whether ours meets them; (3) from WebKit's source, when a page loses
the JIT and whether a page behind an accepted warning keeps it; (4) why Safari reported a lost connection; (5) the
options compared. Known gaps are listed at the end.

## 1. The PC's side is sound

- The Wi-Fi network is Private; Node (`C:\Program Files\nodejs\node.exe`) has inbound Allow rules on Private and
  Public for TCP on any port; none of the 91 enabled inbound Block rules names Node or a port; the only antivirus
  is Windows Defender. [V] (`Get-NetConnectionProfile`, `Get-NetFirewallRule`, `AntivirusProduct`, 2026-12-10)
- `vite preview --mode https` (Vite 8.4.1, Node 24.14.0 with OpenSSL 3.5.5) listens on every address, port 4443,
  and answers TLS 1.2 and TLS 1.3, HTTP/2 and HTTP/1.1; its HTTP/2 answer carries no header HTTP/2 forbids
  (`:status`, `vary`, `cache-control`, `content-type`, `date`). [V] (`openssl s_client`, a Node `http2` client)
- It completes a handshake that offers the post-quantum key share `X25519MLKEM768`, as well as `X25519` and
  `P-256`. [V] (a Node `tls` client; what iOS 27 offers was not captured)
- **A plain http request to port 4443 gets no answer at all**: the server closes the connection ("Empty reply
  from server"), and Node reports `ERR_SSL_HTTP_REQUEST`. [V] (`curl http://192.168.10.18:4443/`, the server's log)

## 2. Apple's certificate rules, and ours

- A TLS server certificate on iOS 13 and later needs an RSA key of 2048 bits or more, a SHA-2 signature, the
  server's name in the Subject Alternative Name, an ExtendedKeyUsage with serverAuth, and a validity of 825 days or
  fewer; "connections to TLS servers violating these new requirements will fail". [V]
  (https://support.apple.com/en-us/103769, published 2023-11-06)
- The 398-day limit applies only to certificates issued from the root authorities preinstalled on the device, not to
  "user-added or administrator-added Root CAs". [V] (https://support.apple.com/en-us/102028)
- A certificate profile installed by hand is not trusted for TLS until it is switched on under Settings, General,
  About, Certificate Trust Settings, "Enable full trust for root certificates". [V]
  (https://support.apple.com/en-us/102390, published 2025-03-26)
- `.cert/lan.crt` (made by `tools/lan_cert.sh`) meets every rule of the first point: RSA 2048, sha256WithRSA,
  SAN `IP:192.168.10.18, DNS:localhost, IP:127.0.0.1`, serverAuth, 30 days. It is a self-signed leaf
  (`CA:FALSE`), so nothing on the phone vouches for it. [V] (`openssl x509 -text`)
- Whether iOS lists a self-signed leaf (not an authority) under Certificate Trust Settings: NOT FOUND. Apple's
  note for test servers advises a test authority over a self-signed certificate. [S]
  (https://developer.apple.com/library/archive/qa/qa1948/_index.html)

## 3. When iOS 27 takes the JIT away

Source read: WebKit `main` at `cb33eb0ad337` (2026-12-10). The branch iOS 27 ships from was not read: [I] that it
matches, checked on the phone by the round's `jit` probe.

- WebKit bug 324968, "iOS 27: JS and Wasm run without JIT on non-secure-context (http://) pages", is closed as
  invalid: an Apple engineer confirms it is intended, part of "a feature named Enhanced Security", and that
  "requests relating to plaintext HTTP are one such scenario"; turning off the "Enable EnhancedSecurity Heuristics"
  flag stops it "for testing and benchmarking purposes". The reporter's fast case was the same folder through an
  https tunnel; Chrome for iOS behaved like Safari. [V] (https://bugs.webkit.org/show_bug.cgi?id=324968)
- The rule is the address, not the certificate: a navigation is a candidate when its URL's scheme is `http` and its
  host is not localhost or a loopback address (`isURLCandidateForEnhancedSecurity`). Nothing in the tracker reads
  certificate trust. [V] (`Source/WebKit/UIProcess/EnhancedSecurityTracking.cpp`, lines 176 to 179)
- A same-site redirect from http to https is left alone ("ignoring navigation due to HTTPS upgrade"). [V] (the same
  file, lines 201 to 204)
- A site seen earlier under Enhanced Security is forgotten when the user opens it by a typed address that is not a
  candidate (`reset()`, then `trackSiteSeenOutsideEnhancedSecurity`), so the rounds over
  `http://192.168.10.18:4180` do not mark `https://192.168.10.18:4443`. [V] (the same file, lines 261 to 278); [I]
  that a pasted address counts as typed.
- A load that is itself a fallback from https to http is put under Enhanced Security at once ("enabled due to
  insecure response"). [V] (the same file, lines 207 to 212)

So an https page keeps the JIT whether or not its certificate was vouched for, as far as this source goes; but a
phone that does not trust the certificate may never reach the https page (section 4).

## 4. Why Safari said the connection was lost

- When a main-frame load of an `https` URL fails with an untrusted certificate (`NSURLErrorServerCertificateUntrusted`,
  `...HasUnknownRoot` and others), WebKit marks the error as recoverable by "HTTPFallback". [V]
  (`Source/WebCore/platform/network/cocoa/ResourceErrorCocoa.mm`, lines 165 to 201)
- With the "upgrade with automatic fallback" policy or the https-by-default preference on, WebKit then loads the
  same URL with only the scheme changed to `http` (`failedURL.setProtocol("http")`): **the host and the port stay**.
  [V] (`Source/WebKit/UIProcess/WebPageProxy.cpp`, lines 10768 to 10775)
- For round 4 that is `http://192.168.10.18:4443/...`: plain http to the https port, which the server answers with
  nothing (section 1). A connection closed without an answer is what Safari words as "the network connection was
  lost". [I] from the two points above and the measurement; Safari's own policy for an address typed with `https://`
  is closed source: NOT FOUND.
- An independent report has the same symptom on an iPhone against a Node https server with a self-signed
  certificate ("The network connection was lost"); its server log showed `ERR_SSL_HTTP_REQUEST`, plain http on the
  TLS port; pinning TLS 1.2, turning session tickets off and a longer keep-alive changed nothing; the symptom went
  when the phone trusted a local authority before first opening the https page. [V] that the article says so
  (https://zenn.dev/maruhana/articles/lan-game-ios-https-only-selfsigned?locale=en, a machine translation); its
  author marks the cause as unexplained.
- Not confirmed on this phone: round 4's server was stopped before its log was read. From chat 23 the https preview
  logs every connection (`tools/tls_log.ts`): a line `sent plain http to the https port` at the next attempt
  confirms this section, a line `refused the certificate` without it refutes the fallback. [V] that the log tells
  the three cases apart (a good request, plain http, a refused certificate, each run against the server).

## 5. The options

| | What the phone needs once | What a round needs | What it costs or risks |
|---|---|---|---|
| **A. A local authority the phone trusts** | Download a certificate profile from the PC, install it, switch on full trust (section 2) | Nothing: the same Wi-Fi address as now, no warning | A root on the phone is trusted for any site while it is installed. Kept harmless by deleting the authority's private key right after it signs the server's certificate, so it can never sign another; a new PC address or an expired certificate then means a new profile. Removed from the phone at the project's end. |
| **B. Tailscale Serve** | Nothing on the phone: it is already on the user's Tailscale network (`tailscale status`, 2026-12-10) [V] | Tailscale's VPN on during the round; the address is the PC's `ts.net` name | "HTTPS certificates" must be switched on in the Tailscale admin console (off today [V]); the PC's machine name and the network's name are then published in the public Certificate Transparency ledger for good; the certificate comes from Let's Encrypt (https://tailscale.com/kb/1153/enabling-https [V]); a VPN runs on the phone while frame rates are measured (its cost there: not measured). |
| **C. A public tunnel** (ngrok, cloudflared) | Nothing | The tunnel up | The unreleased build and the round receiver, which writes files into `docs/sessions/`, are reachable from the internet while it is up; the build passes through an outside service. |
| **D. Safari's flag off, plain http** | "Enable EnhancedSecurity Heuristics" off among Safari's feature flags (where in Settings: not looked up) | The flag off for the round, on again after | A protection off on the phone while it lasts; Chrome on iOS is its own app and may not follow Safari's flag [I]; the round measures a set-up no player has. |

**Chosen: A** (TOR-T12-Q76, 2026-12-10). Built in chat 23: `tools/lan_cert.sh`, `tools/lan_ca.ts`. Checked on the
PC with Node's verifier: the server is trusted with the authority's certificate at the Wi-Fi address and at
localhost; refused with no authority, with another authority, and at an address the certificate does not name. [V]
On the phone: not run yet.

Not an option: accepting the warning on the self-signed certificate (round 4 as written). Section 4: the phone may
never show a warning, and a fallback load is under Enhanced Security (section 3).

## Known gaps

- What iOS 27's Safari sent to port 4443 in round 4: not captured; the connection log answers it at the next attempt.
- Whether the JIT runs on an https page of a private address on iOS 27 with a trusted local authority: the source
  says yes (section 3) [I]; the round's `jit` probe is the measurement.
- Whether iOS enforces name constraints on a user-added authority: NOT FOUND; option A does not rest on it.
- The cost of a running VPN on the phone's frame rate (option B): not measured.
