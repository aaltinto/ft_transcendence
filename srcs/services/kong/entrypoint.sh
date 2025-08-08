#!/bin/bash

echo " certificates:
  - cert: |
    $(cat ./certs/server.crt)
  - key: |
    $(cat ./certs/server.key)" >> ./kong.yml

echo " jwt_secrets:
 - consumer: user
   key: $USER_KEY
   secret: $JWT_SECRET
   algorithm: HS256
" >> ./kong.yml

exec "$@"