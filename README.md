# Zevectra API
Local HTTP service for the core simulation. No chain calls, funds or persistence.

Node 22+: npm install, npm test, npm start. Default http://127.0.0.1:8787. Set ZEVECTRA_API_TOKEN to require bearer auth for all non-health routes. Binding a non-loopback host requires a token; use TLS via a reverse proxy. Pool demo starts with 1000000 integer units. Restart resets all state. Not production hardened.

GET /health, GET /v1/pools/demo, POST /v1/quote, POST /v1/reservations, GET /v1/reservations/:id, POST /v1/reservations/:id/{release,settle}. POST quote/reserve accepts {poolId,amount,ttl}. Amount is a decimal integer string, ttl seconds. See openapi.json.
