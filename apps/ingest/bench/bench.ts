import autocannon, { Result } from 'autocannon';

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';
const WARMUP_DURATION = 2;
const DURATION = 10;
const FAST_CONNECTIONS = 10;
const EVENTS_CONNECTIONS = 5;

interface HealthSnapshot {
  p50: number;
  p99: number;
  max: number;
}

interface SummaryRow {
  'Req/sec': number;
  'p50 (ms)': number;
  'p99 (ms)': number;
  'Max (ms)': number;
  Errors: number;
  Timeouts: number;
  Non2xx: number;
  'EL p99 (ms)': number;
  'EL Max (ms)': number;
}

async function fetchHealth(): Promise<HealthSnapshot> {
  const res = await fetch(`${BASE_URL}/health`);
  if (!res.ok) {
    throw new Error(`GET /health failed with status ${res.status}`);
  }
  return res.json() as Promise<HealthSnapshot>;
}

function summarize(result: Result, health: HealthSnapshot): SummaryRow {
  return {
    'Req/sec': Number(result.requests.average.toFixed(2)),
    'p50 (ms)': result.latency.p50,
    'p99 (ms)': result.latency.p99,
    'Max (ms)': result.latency.max,
    Errors: result.errors,
    Timeouts: result.timeouts,
    Non2xx: result.non2xx,
    'EL p99 (ms)': Number(health.p99.toFixed(2)),
    'EL Max (ms)': Number(health.max.toFixed(2)),
  };
}

async function runBenchmark() {
  console.log(`Target: ${BASE_URL}\n`);

  // 0. Warmup: JIT compilation & connection pool setup
  console.log(`Warming up (${WARMUP_DURATION}s)...`);
  await autocannon({
    url: `${BASE_URL}/fast`,
    method: 'GET',
    connections: FAST_CONNECTIONS,
    duration: WARMUP_DURATION,
  });

  // 1. Baseline: GET /fast alone
  console.log(`Running 1/2: Baseline (GET /fast, ${FAST_CONNECTIONS} conns, ${DURATION}s)...`);
  await fetchHealth(); // reset event-loop histogram before run
  const baselineResult = await autocannon({
    url: `${BASE_URL}/fast`,
    method: 'GET',
    connections: FAST_CONNECTIONS,
    duration: DURATION,
  });
  const baselineHealth = await fetchHealth();

  // 2. Under load: GET /fast + POST /events in parallel
  console.log(
    `Running 2/2: Under load (GET /fast [${FAST_CONNECTIONS} conns] + POST /events [${EVENTS_CONNECTIONS} conns], ${DURATION}s)...`,
  );
  await fetchHealth(); // reset event-loop histogram before run
  const [fastLoadResult, eventsLoadResult] = await Promise.all([
    autocannon({
      url: `${BASE_URL}/fast`,
      method: 'GET',
      connections: FAST_CONNECTIONS,
      duration: DURATION,
    }),
    autocannon({
      url: `${BASE_URL}/events`,
      method: 'POST',
      connections: EVENTS_CONNECTIONS,
      duration: DURATION,
      headers: {
        'content-type': 'application/json',
      },
      // body is ignored by the demo handler
      body: JSON.stringify({ event: 'ping' }),
    }),
  ]);
  const loadHealth = await fetchHealth();

  console.log('\nBenchmark Results — Baseline vs. Under Load:');
  console.table({
    'GET /fast (baseline)': summarize(baselineResult, baselineHealth),
    'GET /fast (under load)': summarize(fastLoadResult, loadHealth),
    'POST /events (under load)': summarize(eventsLoadResult, loadHealth),
  });
}

runBenchmark().catch((err) => {
  console.error('Benchmark failed:', err);
  process.exit(1);
});
