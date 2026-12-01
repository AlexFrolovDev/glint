# Glint – ingest service

NestJS (Fastify) service that receives error events from the Glint SDK.

## GL-001: event-loop blocking experiment

| GET /fast under load | Before | After |
|---|---|---|
| Requests/sec | 10 | 16,389 |
| p99 latency | 1,002 ms | 0 ms |
| Event-loop max delay | 1,000 ms | 11 ms |

**Problem:** 
the /events controller slowed down entire server because of 200ms delay for each request on the main thread.

**Fix:** 
To fix it, i created a worker pool to unload the slow action from main thread to the worker, limited queue to 100 and added 202/503 handling in the controller

**Limit:** 
This fixed the speed, but not capacity of the server

**Run it:** `pnpm --filter ingest start:dev`, then `pnpm --filter ingest bench`