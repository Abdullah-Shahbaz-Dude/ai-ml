import fs from "node:fs";
import path from "node:path";

const ROOT = path.join(
  process.cwd(),
  "content",
  "learn",
  "backend-engineering",
);

function lesson(title, description, body) {
  return { title, description, body };
}

function writeLesson(relDir, slug, order, { title, description, body }) {
  const dir = path.join(ROOT, relDir);
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${slug}.mdx`);
  const md = `---
title: "${title}"
description: "${description}"
order: ${order}
---

${body.trim()}
`;
  fs.writeFileSync(file, md);
}

const basic = [
  [
    "rate-limiting",
    lesson(
      "Rate Limiting",
      "Cap how often a client can call an API so one user cannot exhaust the system.",
      `## Rate Limiting

Rate limiting sets a maximum number of requests a client can make in a time window. Common shapes are *N requests per second*, token buckets, and sliding windows.

### Why it matters

Without a limit, a buggy loop, a scrape, or an attack can take down the API for everyone. Limits also protect downstream databases and third-party quotas.

### How it is used

Put the limit at the API gateway or reverse proxy. Return \`429 Too Many Requests\` with a \`Retry-After\` header. Key limits by API key, user id, or IP — user id is fairer than raw IP behind NAT.`,
    ),
  ],
  [
    "load-balancing",
    lesson(
      "Load Balancing",
      "Spread traffic across many instances so no single server is the bottleneck.",
      `## Load Balancing

A load balancer sits in front of a pool of app instances and picks one for each request. Algorithms include round-robin, least connections, and consistent hashing.

### Why it matters

One process cannot serve all users. Balancing lets you add machines and survive a single instance dying.

### How it is used

Health checks remove bad instances from the pool. Sticky sessions are a last resort — prefer stateless apps and shared stores (Redis, DB) so any instance can handle any user.`,
    ),
  ],
  [
    "reverse-proxies",
    lesson(
      "Reverse Proxies",
      "A public-facing server that forwards requests to your app and hides internal hosts.",
      `## Reverse Proxies

A reverse proxy accepts traffic from the internet and forwards it to origin servers. nginx, Caddy, Envoy, and cloud load balancers all play this role.

### Why it matters

Clients never talk to app processes directly. The proxy can terminate TLS, compress responses, cache static files, and apply rate limits in one place.

### How it is used

Point DNS at the proxy. The proxy routes by host or path to the right service. Internal services stay on a private network.`,
    ),
  ],
  [
    "api-gateways",
    lesson(
      "API Gateways",
      "A single front door for many backend services: auth, routing, and quotas.",
      `## API Gateways

An API gateway is a reverse proxy with product features: authentication, rate limits, request transformation, and routing to microservices.

### Why it matters

Without a gateway, every service reimplements auth and CORS. Clients would need to know dozens of internal URLs.

### How it is used

The client calls one hostname. The gateway checks the token, applies a plan limit, then forwards to \`users\`, \`orders\`, or \`billing\`. Keep business logic in the services, not in the gateway.`,
    ),
  ],
  [
    "retries",
    lesson(
      "Retries",
      "Try a failed request again — but only when it is safe and the failure looks transient.",
      `## Retries

Retries re-issue a request after a timeout, 502, or connection reset. They help when a single instance blipped.

### Why it matters

Networks and restarts are normal. Blind retries, though, can turn a small outage into a retry storm that knocks the system over again.

### How it is used

Retry only idempotent calls (GET, PUT with an idempotency key). Cap attempts (for example 3). Add jittered backoff. Do not retry 400 or 401 — those will fail the same way.`,
    ),
  ],
  [
    "timeouts",
    lesson(
      "Timeouts",
      "Give every network call a deadline so a hung dependency cannot stall your app forever.",
      `## Timeouts

A timeout is the longest you wait for a connect, a write, or a full response. Every outbound call needs one.

### Why it matters

If service B hangs, threads or async slots in A fill up. Then A hangs for its callers. Timeouts stop the pile-up.

### How it is used

Set connect timeout short (hundreds of ms) and request timeout based on the SLA (for example 2s). Timeouts must be *shorter* than the caller's own deadline, or the caller gives up first.`,
    ),
  ],
  [
    "exponential-backoff",
    lesson(
      "Exponential Backoff",
      "Wait longer after each failure so retries do not hammer a recovering service.",
      `## Exponential Backoff

After failure *n*, wait about \`base * 2^n\` plus random jitter before the next try. Example: 200ms, 400ms, 800ms.

### Why it matters

If every client retries at the same instant, the recovering service dies again. Jitter spreads the load.

### How it is used

Pair with a max wait and a max attempt count. Use full jitter (pick a random delay up to the cap) rather than a fixed schedule.`,
    ),
  ],
  [
    "caching",
    lesson(
      "Caching",
      "Store a computed or fetched result so the next request is cheap.",
      `## Caching

A cache holds a copy of data closer to the reader: in process, Redis, or a CDN. You trade freshness for speed and lower origin load.

### Why it matters

Databases and model calls are slow and expensive. A high hit rate can cut latency and cost by an order of magnitude.

### How it is used

Cache by a key that includes everything that changes the result. Set a TTL. Decide what happens on miss (stampede): single-flight or lock. Never cache personalized or secret data on a shared public cache.`,
    ),
  ],
  [
    "health-checks",
    lesson(
      "Health Checks",
      "A cheap endpoint that tells the load balancer whether this instance should receive traffic.",
      `## Health Checks

\`GET /health\` (or a probe) returns 200 when the process can serve work. Liveness means “restart me if this fails.” Readiness means “do not send traffic yet.”

### Why it matters

Without probes, the balancer keeps sending requests to a crashed or warming instance.

### How it is used

Keep the check fast. Do not hit the production database on every probe if that database is the thing that is down — you will flap the whole fleet. Check local process health; use a separate deeper check for dependencies.`,
    ),
  ],
  [
    "logging",
    lesson(
      "Logging",
      "Structured records of what the system did, so you can debug after the fact.",
      `## Logging

Logs are timestamped events: request id, user, route, status, duration, error. Prefer JSON lines over free-text.

### Why it matters

You cannot SSH into every container in production. Logs are how you reconstruct a failure.

### How it is used

Log at info for requests and warn/error for failures. Include a correlation / request id. Never log passwords, tokens, or full card numbers. Ship logs to a central store (ELK, Loki, Cloud Logging).`,
    ),
  ],
  [
    "docker",
    lesson(
      "Docker",
      "Package the app and its runtime into an image that runs the same everywhere.",
      `## Docker

A Docker image is a filesystem snapshot plus a start command. A container is a running instance of that image.

### Why it matters

“Works on my machine” dies when the image *is* the machine. CI, staging, and prod run the same bits.

### How it is used

Write a small Dockerfile (slim base, non-root user, one process). Tag images by git SHA. Do not bake secrets into the image — inject them at runtime.`,
    ),
  ],
  [
    "ci-cd",
    lesson(
      "CI/CD",
      "Automatically test every change and deploy it when the tests pass.",
      `## CI/CD

Continuous Integration runs tests on each push. Continuous Delivery / Deployment pushes a passing build to an environment.

### Why it matters

Manual deploys are slow and easy to get wrong. A pipeline makes “green main” a shippable artifact.

### How it is used

On pull request: lint, unit tests, build the image. On main: deploy to staging, then prod with approval or an automatic canary. Keep the pipeline the only way to production.`,
    ),
  ],
  [
    "rest-apis",
    lesson(
      "REST APIs",
      "HTTP interfaces that use verbs and resource URLs so clients can create, read, update, and delete.",
      `## REST APIs

REST over HTTP uses URLs for resources (\`/orders/42\`) and methods for actions (GET, POST, PUT, PATCH, DELETE). Status codes tell the client what happened.

### Why it matters

Almost every backend talks HTTP. Consistent APIs are easier to cache, document, and evolve.

### How it is used

Return JSON. Use 201 on create, 204 on empty success, 400 for bad input, 404 when missing, 409 on conflict. Version only when you must. Keep payloads boring and explicit.`,
    ),
  ],
  [
    "webhooks",
    lesson(
      "Webhooks",
      "Your server calls the client's URL when an event happens, instead of the client polling.",
      `## Webhooks

A webhook is an HTTP POST you send to a URL the customer registered — payment succeeded, build finished, file uploaded.

### Why it matters

Polling wastes requests and is slow. Push notifies the other system in seconds.

### How it is used

Sign the body with a shared secret (HMAC). Retry with backoff if they return 5xx. Make handlers idempotent — the same event may be delivered twice. Let users rotate the endpoint URL.`,
    ),
  ],
  [
    "cron-jobs",
    lesson(
      "Cron Jobs",
      "Scheduled work that runs at a clock time: reports, cleanup, billing ticks.",
      `## Cron Jobs

Cron (or a scheduler like Cloud Scheduler) starts a job on a timetable: every night at 02:00, every 5 minutes, first of the month.

### Why it matters

Not all work is request-driven. Cleanup, reconciliation, and digest emails need a clock.

### How it is used

Make jobs idempotent and overlap-safe (a lock or “only one run”). Log start/finish. Prefer a queue worker triggered by the schedule over stuffing logic into the web process.`,
    ),
  ],
  [
    "connection-pooling",
    lesson(
      "Connection Pooling",
      "Reuse a small set of database connections instead of opening a new one per request.",
      `## Connection Pooling

Opening a TCP + TLS + auth handshake to Postgres on every query is slow. A pool keeps N ready connections and lends them out.

### Why it matters

Databases cap connections (often a few hundred). A thousand app workers without a pool will exhaust that limit.

### How it is used

Size the pool per instance so \`instances × pool\` stays under the DB max. Use a pooler (PgBouncer) in front of Postgres at scale. Return connections promptly — do not hold one across a slow HTTP call.`,
    ),
  ],
  [
    "database-migrations",
    lesson(
      "Database Migrations",
      "Versioned SQL (or ORM) scripts that change the schema in a safe, repeatable order.",
      `## Database Migrations

A migration is a named change: add column, new index, backfill. Tools (Alembic, Flyway, Prisma) apply them in order and record what ran.

### Why it matters

App code and schema must move together. Ad-hoc \`ALTER TABLE\` on prod is how you lose a weekend.

### How it is used

Expand/contract: add a nullable column, deploy code that writes both old and new, backfill, then drop the old column in a later release. Never rename a live column in one step.`,
    ),
  ],
  [
    "jwt-oauth",
    lesson(
      "JWT and OAuth",
      "Tokens and delegated login so APIs know who the caller is without storing a session on every box.",
      `## JWT and OAuth

OAuth 2.0 lets a user grant an app limited access. A JWT is a signed JSON token the API can verify without a session lookup (until you need revocation).

### Why it matters

Stateless auth scales horizontally. OAuth is how “Sign in with Google” and third-party API access work.

### How it is used

Prefer short-lived access tokens and rotate refresh tokens. Validate \`iss\`, \`aud\`, and expiry. Store secrets for signing in a vault, not in git. Treat JWTs as credentials — HTTPS only.`,
    ),
  ],
  [
    "tls",
    lesson(
      "TLS",
      "Encrypt traffic between client and server so passwords and tokens are not sent in the clear.",
      `## TLS

TLS (the modern name for HTTPS) handshakes a shared key, then encrypts the HTTP bytes. Certificates prove the server is who the client asked for.

### Why it matters

On plain HTTP, anyone on the path can read or change the request. Tokens leak. Users get phished onto fake hosts.

### How it is used

Terminate TLS at the proxy or load balancer. Redirect HTTP to HTTPS. Use managed certs (Let's Encrypt, ACM). Inside the VPC, still encrypt if you handle regulated data.`,
    ),
  ],
  [
    "api-versioning",
    lesson(
      "API Versioning",
      "Change the contract without instantly breaking every old client.",
      `## API Versioning

Versioning is how you evolve \`/v1/orders\` to \`/v2/orders\` or add fields without surprising old apps.

### Why it matters

Mobile apps and partner integrations cannot deploy the same day you do. A breaking change without a version strands them.

### How it is used

Prefer additive changes (new optional fields) over a new version. When you must break, keep v1 running with a sunset date. Put the version in the path or a header — pick one and document it.`,
    ),
  ],
  [
    "semantic-versioning",
    lesson(
      "Semantic Versioning",
      "MAJOR.MINOR.PATCH so clients know if an upgrade is safe.",
      `## Semantic Versioning

SemVer: increment PATCH for fixes, MINOR for compatible features, MAJOR when you break the API.

### Why it matters

Package and API consumers decide whether to upgrade automatically. Lying about the number causes outages.

### How it is used

Tag releases \`1.4.2\`. Changelog the MAJOR reasons. For HTTP APIs, SemVer of the library and the URL version (\`/v1\`) are related but not the same — document both.`,
    ),
  ],
  [
    "secret-management",
    lesson(
      "Secret Management",
      "Store API keys and DB passwords outside the repo, injected at runtime.",
      `## Secret Management

Secrets are values that grant access. They live in a vault (AWS SM, GCP SM, Vault), not in source, Slack, or Docker layers.

### Why it matters

A leaked \`.env\` committed to git is a public admin password. Rotation is impossible if the value is copied in ten places.

### How it is used

Inject via environment or a sidecar. Rotate on a schedule and after any suspected leak. Different secrets per environment. Never log them.`,
    ),
  ],
  [
    "backups",
    lesson(
      "Backups",
      "Copies of data you can restore when a disk, query, or human deletes production.",
      `## Backups

A backup is a point-in-time copy: snapshots, logical dumps, or WAL archiving. It is useless until you have restored it once.

### Why it matters

Disks fail. Migrations go wrong. Ransomware happens. Uptime is not the same as durable data.

### How it is used

Automate daily (or continuous) backups. Store them in another account or region. Test restore on a schedule. Define RPO (how much data you can lose) and RTO (how fast you must be back).`,
    ),
  ],
  [
    "monitoring",
    lesson(
      "Monitoring",
      "Watch live signals — latency, errors, saturation — so you notice pain before users tweet.",
      `## Monitoring

Monitoring scrapes or pushes metrics (QPS, p99, CPU, queue depth) and graphs them. Alerts fire when a signal leaves the safe band.

### Why it matters

Logs tell a story after the fact. Metrics tell you *now* that checkout is failing.

### How it is used

Track the four golden signals: latency, traffic, errors, saturation. Dashboard per service. Alert on user-facing symptoms, not on every CPU blip.`,
    ),
  ],
];

const intermediate = {
  "traffic-scale": [
    [
      "kubernetes",
      lesson(
        "Kubernetes",
        "Schedule containers across machines: deploy, restart, and scale them from a cluster API.",
        `## Kubernetes

Kubernetes (k8s) runs containers on a pool of nodes. You declare a Deployment; the cluster keeps that many healthy Pods.

### Why it matters

At more than a handful of hosts, SSH and systemd do not scale. k8s gives rolling updates, service DNS, and a common API.

### How it is used

Package the app as a container. Write a Deployment + Service. Use probes and resource requests. Start simple — managed GKE/EKS/AKS — before running your own control plane.`,
      ),
    ],
    [
      "service-discovery",
      lesson(
        "Service Discovery",
        "How one service finds the current IPs of another without hardcoded hosts.",
        `## Service Discovery

Instances come and go. Discovery (DNS, Consul, k8s Services, Eureka) maps a name like \`billing\` to healthy addresses.

### Why it matters

Hardcoded IPs break on every deploy or autoscale event.

### How it is used

Call \`http://billing\` via cluster DNS. Clients should still load-balance and retry. Cache lookups briefly; do not cache forever.`,
      ),
    ],
    [
      "circuit-breakers",
      lesson(
        "Circuit Breakers",
        "Stop calling a sick dependency for a while so your app can fail fast and recover.",
        `## Circuit Breakers

When error rate or latency crosses a threshold, the breaker opens: calls fail immediately (or hit a fallback) instead of waiting on a timeout.

### Why it matters

Retrying a down service multiplies load. A breaker protects *your* threads and gives the dependency room to heal.

### How it is used

Half-open after a cooldown: allow a probe request through. If it works, close the breaker. Tune on real SLOs, not guesswork.`,
      ),
    ],
    [
      "autoscaling",
      lesson(
        "Autoscaling",
        "Add or remove instances from a metric such as CPU, queue depth, or request rate.",
        `## Autoscaling

A controller watches a metric and changes replica count. Scale out when busy, in when idle (within a min/max).

### Why it matters

Fixed capacity wastes money at night and falls over at launch. Autoscaling matches spend to load.

### How it is used

Scale on something that tracks user pain (RPS, queue lag), not only CPU. Set a max so a retry storm cannot bill you into bankruptcy. Cool down so you do not flap.`,
      ),
    ],
    [
      "horizontal-scaling",
      lesson(
        "Horizontal Scaling",
        "Handle more load by adding more machines, not a bigger one.",
        `## Horizontal Scaling

Scale-out: more replicas behind a balancer. Requires the app to be mostly stateless.

### Why it matters

Vertical scaling hits a ceiling (one box, one failure domain). Horizontal scaling is how the web grew.

### How it is used

Put session and files in shared stores. Make each instance disposable. Databases scale out later via read replicas and sharding — that is harder than scaling the app tier.`,
      ),
    ],
    [
      "vertical-scaling",
      lesson(
        "Vertical Scaling",
        "Give one machine more CPU, RAM, or disk when that is the cheaper first step.",
        `## Vertical Scaling

Scale-up: bigger instance type. Simple, until you max the largest SKU or need redundancy.

### Why it matters

A single fat box can be enough for an early product. It is also a single point of failure.

### How it is used

Use it for sticky stateful systems (a primary DB) while you plan replicas. Pair with backups and a failover story. Do not pretend a 64-core VM is a platform.`,
      ),
    ],
    [
      "cdn",
      lesson(
        "CDN",
        "Edge caches around the world that serve static (and some dynamic) content close to the user.",
        `## CDN

A content delivery network stores copies of assets at PoPs. The user hits the nearest edge instead of your origin.

### Why it matters

Origin bandwidth and latency dominate global apps. A CDN cuts TTFB for images, JS, and cacheable APIs.

### How it is used

Put the CDN in front of object storage or the app. Set \`Cache-Control\`. Purge on deploy when filenames are not hashed. Never cache authenticated HTML unless you know the keying rules.`,
      ),
    ],
    [
      "cache-invalidation",
      lesson(
        "Cache Invalidation",
        "Decide when a cached value is no longer true — the hard part of caching.",
        `## Cache Invalidation

TTL expiry, explicit delete on write, and versioned keys (\`user:42:v7\`) are the main strategies. There is no perfect one.

### Why it matters

Stale prices and permissions cause bugs users remember. Over-invalidation kills the hit rate.

### How it is used

Prefer key versions or short TTLs for volatile data. On write, delete the exact keys you know. For CDN, hash filenames so deploys do not need a global purge.`,
      ),
    ],
  ],
  deployments: [
    [
      "feature-flags",
      lesson(
        "Feature Flags",
        "Turn a code path on or off at runtime without a deploy.",
        `## Feature Flags

A flag is a named boolean (or percentage) stored in a config service. Code checks \`if (flags.newCheckout)\`.

### Why it matters

You can ship dark, test on 1% of users, and kill a bad feature in seconds.

### How it is used

Default safe (off). Clean up flags after the rollout or the codebase becomes a maze. Do not hide security controls behind a flag a client can guess.`,
      ),
    ],
    [
      "blue-green-deployments",
      lesson(
        "Blue-Green Deployments",
        "Run two full environments; switch traffic from blue to green when green is healthy.",
        `## Blue-Green Deployments

Blue is live. You deploy green, test it, then flip the balancer. Roll back by flipping back.

### Why it matters

Users never sit on a half-migrated fleet. Rollback is instant if schemas are compatible.

### How it is used

Keep both stacks sized for full load (cost). Schema changes must work with *both* binaries during the flip. Drain connections before shutting blue down.`,
      ),
    ],
    [
      "canary-releases",
      lesson(
        "Canary Releases",
        "Send a small slice of traffic to the new version and watch errors before going to 100%.",
        `## Canary Releases

1% of users (or one cell) hit v2. Metrics compare canary vs baseline. Promote or abort.

### Why it matters

A bad release at 100% is an incident. A bad canary is a small blast radius.

### How it is used

Pick a representative slice, not only internal staff. Auto-abort on error-rate or latency regression. Canaries do not replace tests — they catch what tests missed.`,
      ),
    ],
    [
      "rolling-deployments",
      lesson(
        "Rolling Deployments",
        "Replace instances a few at a time so the service never goes to zero replicas.",
        `## Rolling Deployments

Kubernetes rolling updates: surge new pods, wait for ready, then terminate old ones.

### Why it matters

You keep capacity during the deploy. Cheaper than a full extra environment.

### How it is used

Set \`maxUnavailable\` / \`maxSurge\`. App must run mixed versions at once. If a pod never becomes ready, the roll stops — fix the probe, do not force.`,
      ),
    ],
    [
      "rollbacks",
      lesson(
        "Rollbacks",
        "Put the last known-good version back in front of users.",
        `## Rollbacks

A rollback redeploys the previous image or flips traffic to the old stack.

### Why it matters

Speed of undo matters more than blame. Every deploy should have a one-command rollback.

### How it is used

Keep the last N images. Do not rollback if the new version already migrated data in an incompatible way — forward-fix or restore from backup instead. Practice the command in staging.`,
      ),
    ],
    [
      "liveness-readiness-probes",
      lesson(
        "Liveness and Readiness Probes",
        "Kubernetes checks: restart a dead process, and withhold traffic until it is ready.",
        `## Liveness and Readiness Probes

Liveness failure → kubelet restarts the container. Readiness failure → the Pod stays up but leaves the Service endpoints.

### Why it matters

A deadlock should restart. A warming JVM should not get traffic yet. Mixing the two causes restart loops.

### How it is used

Readiness: can we serve? (port open, warmup done). Liveness: is the process stuck? Keep liveness dumb. Never make liveness depend on a remote database.`,
      ),
    ],
  ],
  messaging: [
    [
      "message-queues",
      lesson(
        "Message Queues",
        "A buffer between producers and consumers so work can wait without blocking the HTTP request.",
        `## Message Queues

SQS, RabbitMQ, Kafka (log), Redis lists: the producer enqueues; workers dequeue and process.

### Why it matters

Slow work (email, video, billing) should not sit on a web thread. Queues absorb spikes.

### How it is used

Publish after the DB commit (or use outbox). Set visibility timeouts. Dead-letter poison messages. Scale consumers with queue depth.`,
      ),
    ],
    [
      "event-driven-architecture",
      lesson(
        "Event-Driven Architecture",
        "Services react to facts (“OrderPaid”) instead of calling each other for every side effect.",
        `## Event-Driven Architecture

A service writes an event to a bus. Others subscribe and update their own data.

### Why it matters

You avoid a web of synchronous calls. New subscribers can appear without changing the publisher.

### How it is used

Events are past tense and immutable. Include enough data (or a pointer). Design for at-least-once delivery: consumers must be idempotent.`,
      ),
    ],
    [
      "dead-letter-queue",
      lesson(
        "Dead Letter Queue",
        "A side queue for messages that failed too many times, so they do not block the main line.",
        `## Dead Letter Queue

After N retries, the broker moves the message to a DLQ. Humans or a replay job inspect it.

### Why it matters

One bad payload should not retry forever and hide behind “queue lag.”

### How it is used

Alert on DLQ depth. Fix the bug or the data, then replay. Do not silently drop — that is data loss.`,
      ),
    ],
    [
      "websockets",
      lesson(
        "WebSockets",
        "A long-lived two-way connection for live updates without the client polling.",
        `## WebSockets

After an HTTP upgrade, both sides send frames until someone closes. Good for chat, presence, and live boards.

### Why it matters

Polling every second is wasteful and laggy. WebSockets push in milliseconds.

### How it is used

Terminate at a sticky or pub/sub-aware layer (socket.io + Redis). Heartbeat so idle load balancers do not kill the socket. Fall back to SSE or polling on hostile networks.`,
      ),
    ],
    [
      "server-sent-events",
      lesson(
        "Server-Sent Events",
        "The server streams text events over one HTTP response; the client listens.",
        `## Server-Sent Events

SSE is one-way (server → client) over HTTP. The browser \`EventSource\` API reconnects for you.

### Why it matters

Simpler than WebSockets when you only need pushes: feeds, progress bars, notifications.

### How it is used

\`Content-Type: text/event-stream\`. Disable proxy buffering. Send comments as keepalives. Use WebSockets when the client must send high-rate data back.`,
      ),
    ],
    [
      "idempotency",
      lesson(
        "Idempotency",
        "Doing the same request twice has the same effect as doing it once.",
        `## Idempotency

GET is naturally idempotent. POST often is not — a double-click can charge twice. An idempotency key lets the server return the first result again.

### Why it matters

Retries and duplicate webhooks are normal. Without idempotency you create double orders.

### How it is used

Client sends \`Idempotency-Key\`. Server stores the response by key for 24h. Unique constraints in the DB are the last line of defense.`,
      ),
    ],
  ],
  data: [
    [
      "n-plus-one-queries",
      lesson(
        "N+1 Queries",
        "One query to list rows, then one query per row — a silent latency killer.",
        `## N+1 Queries

You load 50 orders, then loop and query \`user\` each time: 51 round-trips. ORMs do this by default with lazy relations.

### Why it matters

Each query is milliseconds. N+1 turns a 20ms page into 400ms and drowns the DB.

### How it is used

Eager-load (\`JOIN\`, \`select_related\`, dataloader). Watch query counts in dev. Add an alert on queries-per-request.`,
      ),
    ],
    [
      "read-replicas",
      lesson(
        "Read Replicas",
        "Copies of the primary database that serve reads and take load off the writer.",
        `## Read Replicas

The primary takes writes. Replicas apply the same WAL/binlog and answer SELECTs. Replication lag is the catch.

### Why it matters

Most apps are read-heavy. Replicas scale reads without sharding yet.

### How it is used

Send reporting and cache-fill to replicas. Keep “read your writes” (checkout, settings) on the primary. Monitor lag; fail reads to primary if lag is too high.`,
      ),
    ],
    [
      "sharding",
      lesson(
        "Sharding",
        "Split data across many databases by a key such as user id.",
        `## Sharding

Shard 1 holds users 0–1M, shard 2 holds 1M–2M. Each shard is its own primary.

### Why it matters

One database eventually cannot hold or write all rows. Sharding is how very large systems keep growing.

### How it is used

Pick a key that matches access patterns. Cross-shard joins become application joins. Resharding is expensive — delay sharding until vertical + replicas are not enough.`,
      ),
    ],
    [
      "partitioning",
      lesson(
        "Partitioning",
        "Split one table into pieces (by date or id) inside the same database.",
        `## Partitioning

Postgres/MySQL can partition a table: \`orders_2026_01\`, \`orders_2026_02\`. Queries that filter on the partition key skip the rest.

### Why it matters

Huge tables make vacuums, indexes, and deletes painful. Dropping an old partition is instant compared to \`DELETE\`.

### How it is used

Partition time-series and logs by month. Always include the partition key in WHERE. This is not the same as sharding across machines.`,
      ),
    ],
    [
      "replication",
      lesson(
        "Replication",
        "Copy data to another node for reads, backups, or failover.",
        `## Replication

Streaming replication keeps a standby almost in sync. Async is faster for the primary; sync waits for the standby (safer, slower).

### Why it matters

A single disk is not a durability story. Replicas are also your HA and analytics source.

### How it is used

Pick async vs sync from your RPO. Monitor replication slots and disk. Test failover; untested replicas are fiction.`,
      ),
    ],
    [
      "schema-versioning",
      lesson(
        "Schema Versioning",
        "Track which migration the database is on so every environment matches.",
        `## Schema Versioning

A \`schema_migrations\` table lists applied versions. The app refuses to start if it is behind (or too far ahead).

### Why it matters

Staging at v47 and prod at v45 is how “works in staging” dies.

### How it is used

CI applies migrations to a throwaway DB. Deploy migrates before or with the new binary, using expand/contract. Never edit an already-applied migration.`,
      ),
    ],
  ],
  observability: [
    [
      "distributed-tracing",
      lesson(
        "Distributed Tracing",
        "Follow one request across services with a shared trace id.",
        `## Distributed Tracing

OpenTelemetry / Jaeger / Tempo: each hop adds a span. You see where the 2s went.

### Why it matters

Microservices hide latency in someone else's service. Logs alone do not stitch the path.

### How it is used

Propagate \`traceparent\`. Sample in production (for example 1–10%) unless you use tail-based sampling. Trace the slow ones, not every health check.`,
      ),
    ],
    [
      "alerting",
      lesson(
        "Alerting",
        "Page a human only when a user-facing symptom needs action.",
        `## Alerting

An alert is a condition + a destination (PagerDuty, Slack). Good alerts are rare, actionable, and documented.

### Why it matters

Alert fatigue trains people to ignore pages. Then the real one is missed.

### How it is used

Alert on SLO burn (error rate, latency) not on “CPU > 70%.” Include a runbook link. Tickets for warnings; pages for nights.`,
      ),
    ],
    [
      "slos",
      lesson(
        "SLOs",
        "A numeric promise: 99.9% of checkouts succeed in under 300ms over 30 days.",
        `## SLOs

An SLI is the measurement. An SLO is the target. An error budget is the remainder (the amount you may fail).

### Why it matters

Without an SLO, every latency complaint is an argument. With one, you know when to freeze features and fix reliability.

### How it is used

Pick a few user journeys. Measure from the edge. When the budget is spent, prioritize reliability work.`,
      ),
    ],
    [
      "observability",
      lesson(
        "Observability",
        "Logs, metrics, and traces together so you can ask new questions without a new deploy.",
        `## Observability

Monitoring watches known dashboards. Observability is being able to debug a novel failure from telemetry.

### Why it matters

Production fails in ways you did not write an alert for. High-cardinality fields (user, shop, region) let you slice.

### How it is used

Emit structured logs, RED/USE metrics, and traces. Correlate on request id. Do not collect everything forever — sample and expire.`,
      ),
    ],
  ],
  security: [
    [
      "iam",
      lesson(
        "IAM",
        "Who can do what in the cloud account and in the product: identities and roles.",
        `## IAM

Identity and Access Management: users, roles, policies. Least privilege — grant only the actions a workload needs.

### Why it matters

A leaked CI role with \`*\` on the account is a full breach. Broad IAM is the usual cloud incident.

### How it is used

One role per service. No long-lived access keys on laptops if SSO exists. Review unused permissions. Separate prod and dev accounts.`,
      ),
    ],
    [
      "jwt-rotation",
      lesson(
        "JWT Rotation",
        "Change signing keys on a schedule and still accept tokens signed with the previous key for a short window.",
        `## JWT Rotation

Publish a JWKS with current and previous keys. Sign new tokens with the new \`kid\`. After expiry of the old tokens, drop the old key.

### Why it matters

A stolen signing key mints infinite admins until you rotate. Rotation limits the blast.

### How it is used

Short access-token TTL (minutes). Rotate refresh tokens on use. Revoke families on logout or leak. Do not treat “stateless JWT” as “never revoke.”`,
      ),
    ],
    [
      "encryption-at-rest",
      lesson(
        "Encryption at Rest",
        "Disks and backups are encrypted so a stolen volume is not plaintext customer data.",
        `## Encryption at Rest

Cloud disks, S3, and database storage use AES keys held in KMS. The app may also encrypt specific columns.

### Why it matters

Hardware reuse, backup tapes, and stolen laptops should not dump the user table.

### How it is used

Turn on default encryption for every bucket and RDS instance. Restrict KMS key users. Column encryption for SSNs when compliance asks — know the query tradeoffs.`,
      ),
    ],
    [
      "encryption-in-transit",
      lesson(
        "Encryption in Transit",
        "TLS (and mTLS) so data is not readable on the wire.",
        `## Encryption in Transit

HTTPS to clients. TLS or mTLS between services. Encrypted DB connections.

### Why it matters

The public internet and even a “private” VPC can be sniffed or MITM'd.

### How it is used

HSTS, TLS 1.2+. Internal mesh (Istio, Linkerd) for mTLS. Disable plaintext listeners in prod.`,
      ),
    ],
    [
      "ddos-protection",
      lesson(
        "DDoS Protection",
        "Absorb or drop floods of traffic before they reach the origin.",
        `## DDoS Protection

Volumetric floods fill pipes. Application floods exhaust workers. Cloud shields and CDNs soak the first; WAF and rate limits handle the second.

### Why it matters

Anyone can rent a botnet. A small origin dies in seconds without an edge.

### How it is used

Hide origin IPs. Put a CDN/WAF in front. Rate-limit expensive routes. Have an “enable challenge / block country” runbook.`,
      ),
    ],
    [
      "cors",
      lesson(
        "CORS",
        "Browser rules for when a page on origin A may call an API on origin B.",
        `## CORS

The browser sends a preflight OPTIONS. The API must reply with allowed origin, methods, and headers.

### Why it matters

\`Access-Control-Allow-Origin: *\` with cookies is a data leak. Wrong CORS looks like “the API is down” in the frontend.

### How it is used

Allowlist exact frontend origins. Never reflect arbitrary \`Origin\` with credentials. APIs used only by servers do not need CORS.`,
      ),
    ],
    [
      "csrf",
      lesson(
        "CSRF",
        "A trick where the victim's browser sends a state-changing request using their cookies.",
        `## CSRF

The user is logged into your site. A malicious page POSTs to your \`/transfer\` and the cookie goes along.

### Why it matters

Cookie-based session sites are the target. JSON APIs that require a custom header are harder to hit from a foreign page.

### How it is used

SameSite cookies, CSRF tokens on forms, and checking \`Origin\`/\`Referer\` on mutations. Prefer bearer tokens in headers for SPAs.`,
      ),
    ],
  ],
  infra: [
    [
      "grpc",
      lesson(
        "gRPC",
        "HTTP/2 RPCs with protobuf contracts — fast, typed service-to-service calls.",
        `## gRPC

You define a \`.proto\` service. Codegen produces clients and servers. HTTP/2 multiplexes streams.

### Why it matters

JSON REST is chatty for internal fan-out. gRPC is smaller and has deadlines and streaming built in.

### How it is used

Keep gRPC inside the mesh. Expose REST/JSON at the edge if browsers must call you (or use grpc-web). Version protobuf carefully.`,
      ),
    ],
    [
      "http2-http3",
      lesson(
        "HTTP/2 and HTTP/3",
        "Newer HTTP that multiplexes requests and, with HTTP/3, runs on QUIC/UDP.",
        `## HTTP/2 and HTTP/3

HTTP/2: many streams on one TLS connection. HTTP/3: QUIC avoids TCP head-of-line blocking and is friendlier on lossy mobile networks.

### Why it matters

Dozens of small assets on HTTP/1.1 stall. Newer protocols cut latency for web and APIs.

### How it is used

Enable at the CDN and load balancer. The app can often stay HTTP/1.1 on the private hop. Test gRPC (needs HTTP/2) end to end.`,
      ),
    ],
    [
      "infrastructure-as-code",
      lesson(
        "Infrastructure as Code",
        "Describe servers, networks, and IAM in git so environments are repeatable.",
        `## Infrastructure as Code

Terraform, Pulumi, CloudFormation, CDK: a plan/apply instead of clicking the console.

### Why it matters

ClickOps cannot be reviewed or rebuilt after a fire. Drift between staging and prod is a bug factory.

### How it is used

One repo (or module set) per account. PR the plan. Lock state. Never apply from a laptop as the only path to prod.`,
      ),
    ],
    [
      "terraform",
      lesson(
        "Terraform",
        "HashiCorp's language for declaring cloud resources and applying a plan.",
        `## Terraform

\`.tf\` files declare resources. \`terraform plan\` shows the diff. \`apply\` mutates the cloud. State maps addresses to real IDs.

### Why it matters

It is the default IaC for multi-cloud teams. State is sensitive — treat it like a database.

### How it is used

Remote state + lock (S3+Dynamo, Terraform Cloud). Pin provider versions. Split state so a typo in DNS does not recreate the database.`,
      ),
    ],
    [
      "helm-charts",
      lesson(
        "Helm Charts",
        "Versioned templates for Kubernetes YAML you install as a package.",
        `## Helm Charts

A chart is templates + \`values.yaml\`. \`helm upgrade --install\` renders and applies.

### Why it matters

Raw YAML copy-paste diverges. Charts let you reuse the same Deployment pattern with different values per env.

### How it is used

Keep values in git per environment. Pin chart versions. Avoid \`latest\`. Understand what the chart creates before you apply a third-party one.`,
      ),
    ],
    [
      "failover",
      lesson(
        "Failover",
        "Promote a standby when the primary dies, and point traffic at it.",
        `## Failover

DNS, anycast, or a floating IP moves clients. For databases, a replica is promoted and the old primary is fenced.

### Why it matters

HA is not “we have a replica.” HA is a rehearsed promotion with a known RTO.

### How it is used

Health-check the primary. Automate promotion carefully (split-brain is worse than downtime). Document the human steps. Game-day it.`,
      ),
    ],
  ],
};

const advanced = {
  distributed: [
    [
      "saga-pattern",
      lesson(
        "Saga Pattern",
        "A long business transaction across services, with compensating steps if a later step fails.",
        `## Saga Pattern

Order service reserves stock; payment charges; shipping books a label. If payment fails, a compensating event releases stock.

### Why it matters

Distributed systems cannot share one ACID transaction easily. Sagas keep data consistent enough without 2PC everywhere.

### How it is used

Choreography (events) or orchestration (a workflow engine). Compensations must be idempotent. You will have windows of “odd” state — design the UI for it.`,
      ),
    ],
    [
      "leader-election",
      lesson(
        "Leader Election",
        "Agree which instance is allowed to do a singleton job (scheduler, primary writer).",
        `## Leader Election

ZooKeeper, etcd, Consul, or DB leases: candidates race; one holds a lock with a TTL and heartbeats.

### Why it matters

Two crons billing the same invoice is a saga you did not want.

### How it is used

On lock loss, stop immediately. Fence tokens so a stale leader's writes are rejected. Prefer “all instances can work” when you can — election is extra failure mode.`,
      ),
    ],
    [
      "eventual-consistency",
      lesson(
        "Eventual Consistency",
        "Replicas or services will match later; reads may be stale for a while.",
        `## Eventual Consistency

After a write, some nodes or services have not seen it yet. Given time and no new writes, they converge.

### Why it matters

This is the cost of availability and partition tolerance. Denying it leads to hidden bugs (“I saved but the list is empty”).

### How it is used

Show “processing…” states. Read-your-writes via sticky primary or version tokens. Do not mix strongly consistent billing with casual list views without a plan.`,
      ),
    ],
    [
      "optimistic-locking",
      lesson(
        "Optimistic Locking",
        "Write only if the version you read is still current; otherwise retry.",
        `## Optimistic Locking

Row has \`version\`. \`UPDATE ... WHERE version = 3\` returns 0 rows if someone else won. You reload and try again.

### Why it matters

No long locks. Works well when conflicts are rare.

### How it is used

Expose the version to the client (ETag). On conflict return 409. Bad for hot counters — use atomic increments or a queue instead.`,
      ),
    ],
    [
      "pessimistic-locking",
      lesson(
        "Pessimistic Locking",
        "Lock the row first so others wait until you commit.",
        `## Pessimistic Locking

\`SELECT ... FOR UPDATE\` holds a row lock in a transaction.

### Why it matters

When two writers must not interleave (inventory 1 left), waiting is safer than lost updates.

### How it is used

Keep the transaction tiny. Locks plus slow HTTP inside the transaction = deadlock city. Timeouts on lock wait.`,
      ),
    ],
    [
      "cap-theorem",
      lesson(
        "CAP Theorem",
        "On a network partition you pick consistency or availability — not both in the strict sense.",
        `## CAP Theorem

If two datacenters cannot talk, a CP system refuses some writes; an AP system accepts them and reconciles later.

### Why it matters

It is the vocabulary for “why is this database like this?” It is not an excuse to skip backups.

### How it is used

Postgres primary + failover is mostly CP. Dynamo-style stores lean AP with conflict rules. Choose per use case (ledger vs likes).`,
      ),
    ],
    [
      "distributed-locks",
      lesson(
        "Distributed Locks",
        "A lock that all processes in the cluster respect, usually via Redis, etcd, or the database.",
        `## Distributed Locks

You set a key with a TTL. Only the holder runs the critical section. Redlock and friends try to make this safer.

### Why it matters

In-process mutexes do not work across pods.

### How it is used

Always TTL so a dead holder cannot lock forever. Use fencing tokens for correctness. If you need a lock for money, prefer the database transaction.`,
      ),
    ],
    [
      "deadlocks",
      lesson(
        "Deadlocks",
        "Two transactions each wait on the other's lock; the database kills one.",
        `## Deadlocks

A waits for B's row; B waits for A's. Postgres aborts one with an error you must retry.

### Why it matters

They show up under load and look like random 500s.

### How it is used

Lock rows in a consistent order. Short transactions. Retry the aborted one. Log the deadlock detail — it names the two queries.`,
      ),
    ],
    [
      "network-partitions",
      lesson(
        "Network Partitions",
        "A break in communication so two halves of the system cannot agree.",
        `## Network Partitions

Not only “cable cut.” Overload, GC pauses, and firewall rules look like partitions.

### Why it matters

Split-brain: two primaries accept writes. Merge is painful.

### How it is used

Quorums (majority) so a minority cannot elect a second leader. Timeouts and fencing. Chaos-test partitions before they happen in prod.`,
      ),
    ],
    [
      "multi-region-deployments",
      lesson(
        "Multi-Region Deployments",
        "Serve users from more than one geography for latency and disaster recovery.",
        `## Multi-Region Deployments

Active-passive: traffic fails over. Active-active: both regions serve, data syncs.

### Why it matters

One region outage (or a law) should not zero the product.

### How it is used

Data gravity is the hard part. Pin a user's writes to a home region or use a globally consistent store. Practice failover; DNS TTLs lie.`,
      ),
    ],
  ],
  runtime: [
    [
      "memory-leaks",
      lesson(
        "Memory Leaks",
        "The process holds onto memory it will never use again, until it OOMs.",
        `## Memory Leaks

Caches without bounds, forgotten listeners, growing lists, native buffers not freed.

### Why it matters

A leak is a ticking restart. Restarts drop in-flight work and look like flaky deploys.

### How it is used

Cap caches. Heap profiles (pprof, clinic, dotnet-dump). Restart on RSS limit as a safety net, not the fix. Watch RSS over days, not minutes.`,
      ),
    ],
    [
      "garbage-collection",
      lesson(
        "Garbage Collection",
        "The runtime reclaims unused objects; pauses can stall your p99.",
        `## Garbage Collection

JVM, Go, Node, Python (cyclic GC) all pause or steal cores to collect.

### Why it matters

A 200ms GC pause is a 200ms user-facing latency spike.

### How it is used

Size heaps from real load. Avoid huge short-lived object graphs in the hot path. Tune only after you measure. Native languages trade GC for manual/arena care.`,
      ),
    ],
    [
      "thread-safety",
      lesson(
        "Thread Safety",
        "Shared mutable state without a lock or actor model causes races.",
        `## Thread Safety

Two threads increment a counter: you can lose an update. Maps, lists, and “simple” caches are usual suspects.

### Why it matters

Races pass tests and fail in prod. They corrupt money and sessions.

### How it is used

Prefer immutability and per-request state. Use concurrent structures or a single-threaded event loop carefully. Do not share a DB connection across threads.`,
      ),
    ],
    [
      "backpressure",
      lesson(
        "Backpressure",
        "Slow down the producer when the consumer cannot keep up, instead of buffering forever.",
        `## Backpressure

Queues with a max depth; HTTP 429; TCP windows. The signal is “stop sending.”

### Why it matters

Unbounded buffers become memory leaks, then outages. Dropping on the floor loses data.

### How it is used

Bound every queue. Load-shed (reject) when full. In streams, use pull or explicit credits. Measure queue time, not only CPU.`,
      ),
    ],
    [
      "cold-starts",
      lesson(
        "Cold Starts",
        "The first request after idle pays for boot: import, JIT, VPC, runtime init.",
        `## Cold Starts

Serverless and scaled-to-zero containers sleep. Wake cost is hundreds of ms to seconds.

### Why it matters

A checkout that waits 3s on a cold function misses the SLO even if warm p99 is fine.

### How it is used

Provisioned concurrency, smaller images, lazy imports, keep-alives. Measure cold vs warm separately. Not every path belongs on scale-to-zero.`,
      ),
    ],
    [
      "serverless-limits",
      lesson(
        "Serverless Limits",
        "Timeouts, payload size, concurrency caps, and ephemeral disk you cannot ignore.",
        `## Serverless Limits

Lambda/Cloud Functions: 15-minute max, 6MB sync payload (typical), burst concurrency, /tmp size.

### Why it matters

A design that “almost” fits fails at the worst customer. Limits are part of the API.

### How it is used

Read the quota sheet. Fan out large work to a queue + worker. Store blobs in object storage, not in the event. Request limit increases before launch.`,
      ),
    ],
    [
      "p99-latency",
      lesson(
        "P99 Latency",
        "1% of requests are slower than this number — the tail users actually feel.",
        `## P99 Latency

If p50 is 40ms and p99 is 2s, averages lie. The tail is GC, lock wait, cold cache, noisy neighbor.

### Why it matters

People remember the slow page. SLOs are usually written on a high percentile.

### How it is used

Histogram latencies. Fix the tail (timeouts, hedged requests, better indexes), not only the mean. Never average averages across instances.`,
      ),
    ],
    [
      "tail-latency",
      lesson(
        "Tail Latency",
        "The slowest fraction of requests, often from fan-out: one slow shard ruins the page.",
        `## Tail Latency

A request that fans out to 20 shards waits for the slowest. The more hops, the worse the tail.

### Why it matters

This is why microservices feel slower than a monolith even when each hop is “fast.”

### How it is used

Hedge requests, cancel losers, cache, and reduce fan-out. Timeouts per hop. Isolate slow tenants.`,
      ),
    ],
    [
      "throughput",
      lesson(
        "Throughput",
        "How much work per second the system can finish (RPS, messages/s).",
        `## Throughput

Capacity. Distinct from latency: you can have high RPS and bad p99, or low RPS and excellent latency.

### Why it matters

Launches and batch jobs are throughput problems. Autoscale and shard from measured max RPS.

### How it is used

Load-test with a realistic mix. Find the bottleneck (CPU, DB, lock). Tune that, then re-measure. Throughput without an error budget is vanity.`,
      ),
    ],
    [
      "latency",
      lesson(
        "Latency",
        "How long one request takes: network, queue, compute, and downstream.",
        `## Latency

Breakdown: DNS + TCP + TLS + TTFB + download. On the server: queue time vs handler time.

### Why it matters

Users and SLOs care about time, not your CPU graph.

### How it is used

Measure at the edge. Separate waiting vs running. Fix the largest slice first (usually the database or a missing timeout).`,
      ),
    ],
    [
      "tcp-vs-udp",
      lesson(
        "TCP vs UDP",
        "Reliable streams versus fire-and-forget packets — pick from the job, not habit.",
        `## TCP vs UDP

TCP retransmits and orders. UDP does not. HTTP and gRPC ride TCP (HTTP/3 uses QUIC over UDP).

### Why it matters

Games, voice, and some telemetry want UDP. Banks want TCP (or QUIC with reliability).

### How it is used

Default to TCP/HTTP. Use UDP when you will handle loss yourself. Open firewalls knowingly — UDP amplification is a DDoS classic.`,
      ),
    ],
    [
      "dns",
      lesson(
        "DNS",
        "Names to addresses, with TTLs, caches, and more failure modes than people expect.",
        `## DNS

Resolvers cache A/AAAA records. Low TTL means faster failover and more lookup load.

### Why it matters

A bad TTL or a deleted record takes the site down with a “healthy” cluster.

### How it is used

Health-checked failover records. Do not rely on 30s TTL for instant DR — clients cache longer. Monitor resolution errors. Pin critical internal names in the mesh.`,
      ),
    ],
  ],
  incidents: [
    [
      "disaster-recovery",
      lesson(
        "Disaster Recovery",
        "A written, tested plan to restore the product after a region, account, or data-loss event.",
        `## Disaster Recovery

RPO/RTO, backup locations, who declares a disaster, and the order of restore (IAM → data → apps → DNS).

### Why it matters

HA handles instance death. DR handles “the region is gone” or “we dropped the table.”

### How it is used

Backups in another account. Run a restore game day twice a year. The doc lives where on-call can open it at 3am.`,
      ),
    ],
    [
      "production-incidents",
      lesson(
        "Production Incidents",
        "User-visible breakage: declare, mitigate, communicate, then fix the cause.",
        `## Production Incidents

Severity from SEV-1 (site down) to SEV-3 (workaround exists). The first job is mitigate, not root-cause.

### Why it matters

Uncoordinated Slack is slower than a bridge and a scribe.

### How it is used

Incident commander, comms, ops. Status page for users. Timeline in the channel. Handoff when people are tired.`,
      ),
    ],
    [
      "on-call",
      lesson(
        "On-Call",
        "A human who is reachable when alerts fire, with a rotation and a handoff.",
        `## On-Call

Primary + backup. A schedule. A laptop and a runbook. Compensation and limits so people do not burn out.

### Why it matters

Systems fail at night. If nobody owns the pager, the customer does.

### How it is used

Page only actionable alerts. Follow-the-sun if you can. Review pages weekly and delete the noisy ones.`,
      ),
    ],
    [
      "postmortems",
      lesson(
        "Postmortems",
        "A blameless write-up of what happened, what we missed, and what we will change.",
        `## Postmortems

Timeline, impact, detection gap, contributing factors, action items with owners.

### Why it matters

Without a write-up, the same page returns in six weeks. Blame makes people hide facts.

### How it is used

Write within a week. Track actions in the same tracker as features. “Be more careful” is not an action.`,
      ),
    ],
    [
      "cost-optimization",
      lesson(
        "Cost Optimization",
        "Spend where it buys reliability or speed; cut idle and oversized everything else.",
        `## Cost Optimization

Rightsizing, reserved/spot, egress, chatty APIs, forgotten disks, and debug logging at 10 TB/day.

### Why it matters

Cloud bills grow silently. A 10× cache miss can be a finance incident.

### How it is used

Tag every resource. Weekly cost review. Budgets with alerts. Optimize after you have SLOs — cheap and down is not a win.`,
      ),
    ],
    [
      "dependency-hell",
      lesson(
        "Dependency Hell",
        "Incompatible library versions, diamond graphs, and supply-chain risk.",
        `## Dependency Hell

A needs lib v2, B needs v1. Or a transitive package ships malware. Lockfiles exist for this.

### Why it matters

“Just upgrade” can break prod. Unpinned deps can change under you on the next CI run.

### How it is used

Lockfiles committed. Dependabot/Renovate in small PRs. SBOM and audit for high-risk apps. Vendor less, pin more.`,
      ),
    ],
  ],
  "security-advanced": [
    [
      "sql-injection",
      lesson(
        "SQL Injection",
        "Untrusted input becomes part of a query and runs as SQL you did not write.",
        `## SQL Injection

\`'\` OR 1=1 --\` in a form field. The database executes the attacker's SQL.

### Why it matters

This still dumps tables in 2026 when someone concatenates strings.

### How it is used

Parameterized queries only. Never build SQL with string plus user input. Least-privilege DB users. WAF is a seatbelt, not the engine.`,
      ),
    ],
    [
      "xss",
      lesson(
        "XSS",
        "Attacker script runs in the victim's browser as your origin.",
        `## XSS

Stored, reflected, or DOM XSS. \`<script>\` in a comment that you render with innerHTML.

### Why it matters

Session theft, fake UI, malware. Your domain's trust is used against the user.

### How it is used

Encode on output. CSP. Avoid \`dangerouslySetInnerHTML\` unless sanitized. HttpOnly cookies so stolen JS cannot read the session cookie.`,
      ),
    ],
    [
      "ssrf",
      lesson(
        "SSRF",
        "The server fetches a URL the attacker chose — including cloud metadata and internal hosts.",
        `## SSRF

“Preview this link” that hits \`169.254.169.254\` or \`http://localhost:6379\`.

### Why it matters

Cloud IAM credentials live on the metadata IP. Internal admin apps assume they are not reachable from the internet.

### How it is used

Allowlist schemes and hosts. Block link-local and private ranges. IMDSv2. Do not pass raw URLs from users into your HTTP client.`,
      ),
    ],
    [
      "waf",
      lesson(
        "WAF",
        "A web application firewall that filters common exploit patterns at the edge.",
        `## WAF

Cloudflare, AWS WAF, ModSecurity: signatures and rules for SQLi, XSS, bots.

### Why it matters

It buys time and blocks noisy scanners. It does not fix your code.

### How it is used

Start in count mode, then block. Tune false positives on real traffic. Keep the origin patched; WAF is defense in depth.`,
      ),
    ],
  ],
};

function writeGroup(relBase, items) {
  items.forEach(([slug, data], i) => {
    writeLesson(relBase, slug, i + 1, data);
  });
}

writeGroup("basic", basic);

for (const [cat, items] of Object.entries(intermediate)) {
  writeGroup(path.join("intermediate", cat), items);
}

for (const [cat, items] of Object.entries(advanced)) {
  writeGroup(path.join("advanced", cat), items);
}

const count =
  basic.length +
  Object.values(intermediate).reduce((n, a) => n + a.length, 0) +
  Object.values(advanced).reduce((n, a) => n + a.length, 0);

console.log(`Wrote ${count} backend lessons under ${ROOT}`);
