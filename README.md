# Zevectra API
Local HTTP service for the core simulation. No chain calls or funds. Optional local snapshot persistence.

Node 22+: npm install, npm test, npm start. Default http://127.0.0.1:8787. Set ZEVECTRA_API_TOKEN to require bearer auth for all non-health routes. Binding a non-loopback host requires a token; use TLS via a reverse proxy. Pool demo starts with 1000000 integer units. Restart resets all state unless ZEVECTRA_STATE_FILE is configured. Not production hardened.

GET /health, GET /v1/pools/demo, POST /v1/quote, POST /v1/reservations, GET /v1/reservations/:id, POST /v1/reservations/:id/{release,settle}. POST quote/reserve accepts {poolId,amount,ttl}. Amount is a decimal integer string, ttl seconds. See openapi.json.

## Persistent simulation and replay protection

Set ZEVECTRA_STATE_FILE to a JSON file in an existing private, writable directory. The server restores the latest snapshot on startup and writes through a temporary file on successful mutations. Never run multiple server processes against the same file. This is not a database, replicated store or crash-proof transaction log; back up state and keep it out of Git.

POST /v1/reservations accepts an optional Idempotency-Key header (1–100 letters, digits, dots, underscores, colons or hyphens). Reusing the same key with identical input returns the current reservation; different input returns HTTP 409. Keys are global to the simulation and retained with reservations. State save failures return HTTP 503. Use the same key when retrying after an uncertain response. No real transactions are performed.

## Multiple simulated pools
Set ZEVECTRA_POOLS_JSON to a JSON array such as [{"id":"demo","capacity":"1000000"},{"id":"alt","capacity":"500000"}]. Used only when initializing an empty state; restored snapshots take precedence. GET /v1/pools lists inventory and GET /v1/pools/:id reads a pool. Pools are independent; amounts from different pools are not automatically comparable. No public admin route creates pools.
