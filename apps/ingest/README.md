# Glint – ingest service

NestJS (Fastify) service that receives error events from the Glint SDK.

## GL-001: event-loop blocking experiment

| GET /fast under load | Before | After |
|---|---|---|
| Requests/sec | 10 | 16,389 |
| p99 latency | 1,002 ms | 0 ms |
| Event-loop max delay | 1,000 ms | 11 ms |

**Problem:** 
POST /events ran 200 ms of synchronous CPU work on the main thread. That blocked the event loop, so every other request, even the trivial /fast, queued behind it: throughput fell from 30k to 10 req/s.

**Fix:** 
Moved the CPU work to a Piscina worker-thread pool with a bounded queue (100 jobs). The controller returns 202 Accepted when the job is queued and 503 when the queue is full (backpressure).

**Limit:** 
This fixed responsiveness, not capacity: under load almost all /events requests were rejected with 503 (89k). Next steps: make ingestion cheap (validate + enqueue only) and move heavy processing to a separate, independently scaled worker service.

**Run it:** `pnpm --filter ingest start:dev`, then `pnpm --filter ingest bench`