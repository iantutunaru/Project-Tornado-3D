#!/usr/bin/env bash
# Makes what the https preview needs for a phone round (`vite preview --mode https`, TOR-T12-Q75, Q76), all in the
# git-ignored .cert/:
#   ca.crt, ca.cer  a local certificate authority (PEM, and DER for the phone), valid 90 days. The phone installs
#                   ca.cer as a profile and is told to trust it (docs/research/phone-https.md, section 2); the http
#                   preview serves it at /lan-ca.cer (tools/lan_ca.ts).
#   lan.key, lan.crt  the server's key and its certificate, signed by that authority, valid 90 days, for the PC's
#                   Wi-Fi address given as the first argument (ipconfig), localhost and 127.0.0.1.
# The authority's private key is deleted before the script ends, so the authority the phone trusts can never sign
# another certificate. The price: a new Wi-Fi address or an expired certificate means running this again and
# installing the new profile on the phone (the old one is removed there under Settings, General, VPN & Device
# Management).
# Usage: bash tools/lan_cert.sh 192.168.10.18
set -euo pipefail
ip="${1:?usage: bash tools/lan_cert.sh <the Wi-Fi address of the PC>}"
cd "$(dirname "$0")/.."
mkdir -p .cert
cd .cert
trap 'rm -f ca.key ca.srl lan.csr lan.ext' EXIT
export MSYS_NO_PATHCONV=1

# The authority: the name is what the phone shows under Certificate Trust Settings (ASCII only).
openssl req -x509 -newkey rsa:2048 -nodes -sha256 -days 90 -keyout ca.key -out ca.crt \
  -subj "/CN=TOR LAN test authority $(date +%Y-%m-%d)" \
  -addext "basicConstraints=critical,CA:TRUE,pathlen:0" -addext "keyUsage=critical,keyCertSign,cRLSign" 2>/dev/null

# The server's certificate, by Apple's rules for iOS 13 and later (RSA 2048, SHA-2, the address in the Subject
# Alternative Name, serverAuth, 825 days or fewer).
openssl req -newkey rsa:2048 -nodes -keyout lan.key -out lan.csr -subj "/CN=tor-lan-test" 2>/dev/null
printf '%s\n' "subjectAltName=IP:${ip},DNS:localhost,IP:127.0.0.1" "basicConstraints=critical,CA:FALSE" \
  "keyUsage=critical,digitalSignature,keyEncipherment" "extendedKeyUsage=serverAuth" \
  "subjectKeyIdentifier=hash" "authorityKeyIdentifier=keyid" > lan.ext
openssl x509 -req -in lan.csr -CA ca.crt -CAkey ca.key -CAcreateserial -sha256 -days 90 -extfile lan.ext \
  -out lan.crt 2>/dev/null
openssl x509 -in ca.crt -outform der -out ca.cer

rm -f ca.key ca.srl lan.csr lan.ext
openssl verify -CAfile ca.crt lan.crt
openssl x509 -in ca.crt -noout -subject -enddate
openssl x509 -in lan.crt -noout -ext subjectAltName,extendedKeyUsage -enddate
[ ! -e ca.key ] && echo "the key of the authority is deleted"
