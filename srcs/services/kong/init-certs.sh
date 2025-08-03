#!/bin/sh
set -e

echo "📦 Waiting for Kong Admin API..."

# Wait until Kong Admin API is up
until curl -s http://localhost:8001/status > /dev/null; do
  sleep 1
done

echo "🔐 Injecting certificate..."

curl -s -X POST http://localhost:8001/certificates \
  --data "cert=$(cat /certs/server.crt)" \
  --data "key=$(cat /certs/server.key)" \
  --data "snis=example.com" \
  --fail || echo "⚠️ Certificate injection failed"

echo "✅ Certificate injection complete"
