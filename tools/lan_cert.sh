#!/usr/bin/env bash
# Makes the self-signed certificate the https preview uses (`vite preview --mode https`, TOR-T12-Q75): .cert/lan.key and
# .cert/lan.crt, git-ignored, valid 30 days, for the PC's Wi-Fi address given as the first argument (ipconfig), localhost
# and 127.0.0.1. Usage: bash tools/lan_cert.sh 192.168.10.18
set -euo pipefail
ip="${1:?usage: bash tools/lan_cert.sh <the PC's Wi-Fi address>}"
cd "$(dirname "$0")/.."
mkdir -p .cert
MSYS_NO_PATHCONV=1 openssl req -x509 -newkey rsa:2048 -nodes -days 30 -keyout .cert/lan.key -out .cert/lan.crt \
  -subj "/CN=tor-lan-test" -addext "subjectAltName=IP:${ip},DNS:localhost,IP:127.0.0.1" \
  -addext "basicConstraints=critical,CA:FALSE" -addext "extendedKeyUsage=serverAuth"
openssl x509 -in .cert/lan.crt -noout -ext subjectAltName -enddate
