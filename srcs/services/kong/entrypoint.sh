#!/bin/bash

# Read certificate and key files
CERT_CONTENT=$(cat /certs/server.crt | sed 's/^/      /')
KEY_CONTENT=$(cat /certs/server.key | sed 's/^/      /')

# Append properly formatted certificates section
cat >> /app/kong.yml << EOF

certificates:
  - cert: |
${CERT_CONTENT}
    key: |
${KEY_CONTENT}

jwt_secrets:
  - consumer: user
    key: $USER_KEY
    secret: $JWT_SECRET
    algorithm: HS256
EOF

exec "$@"