/**
 * One-shot migration: move backend MDX into the 14 topic categories,
 * preserve all existing bodies, stub missing topics from the roadmap paste.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.join(
  process.cwd(),
  "content",
  "learn",
  "backend-engineering",
);

const CATEGORIES = [
  "linux-and-operating-systems",
  "networking-and-internet",
  "api-development",
  "databases",
  "authentication-and-security",
  "caching",
  "distributed-systems",
  "backend-architecture",
  "scalability-and-performance",
  "deployment-and-devops",
  "cloud-engineering",
  "monitoring-and-observability",
  "reliability-engineering-sre",
  "data-consistency-and-concurrency",
];

/** Existing relative path → { category, slug } */
const MOVE_MAP = {
  // API Development
  "basic/rate-limiting.mdx": ["api-development", "rate-limiting"],
  "basic/rest-apis.mdx": ["api-development", "rest-apis"],
  "basic/api-versioning.mdx": ["api-development", "api-versioning"],
  "basic/semantic-versioning.mdx": ["api-development", "semantic-versioning"],
  "basic/webhooks.mdx": ["api-development", "webhooks"],
  "API Testing Tools/cURL.mdx": ["api-development", "curl"],

  // Networking
  "basic/load-balancing.mdx": ["networking-and-internet", "load-balancing"],
  "basic/reverse-proxies.mdx": ["networking-and-internet", "reverse-proxies"],
  "basic/api-gateways.mdx": ["networking-and-internet", "api-gateway"],
  "basic/tls.mdx": ["networking-and-internet", "tls"],
  "intermediate/messaging/websockets.mdx": [
    "networking-and-internet",
    "websockets",
  ],
  "intermediate/messaging/server-sent-events.mdx": [
    "networking-and-internet",
    "server-sent-events",
  ],
  "intermediate/infra/grpc.mdx": ["networking-and-internet", "grpc"],
  "intermediate/infra/http2-http3.mdx": [
    "networking-and-internet",
    "http2-and-http3",
  ],
  "advanced/runtime/dns.mdx": ["networking-and-internet", "dns"],
  "advanced/runtime/tcp-vs-udp.mdx": ["networking-and-internet", "tcp-ip"],

  // Databases
  "basic/connection-pooling.mdx": ["databases", "connection-pooling"],
  "basic/database-migrations.mdx": ["databases", "database-migrations"],
  "intermediate/data/n-plus-one-queries.mdx": ["databases", "n-plus-one-queries"],
  "intermediate/data/sharding.mdx": ["databases", "sharding"],
  "intermediate/data/partitioning.mdx": ["databases", "partitioning"],
  "intermediate/data/read-replicas.mdx": ["databases", "read-replicas"],
  "intermediate/data/replication.mdx": ["databases", "replication"],
  "intermediate/data/schema-versioning.mdx": ["databases", "schema-versioning"],
  "advanced/distributed/cap-theorem.mdx": ["databases", "cap-theorem"],
  "advanced/distributed/eventual-consistency.mdx": [
    "databases",
    "eventual-consistency",
  ],
  "advanced/distributed/leader-election.mdx": ["databases", "leader-election"],

  // Auth & Security
  "basic/authentication.mdx": ["authentication-and-security", "authentication"],
  "basic/jwt-oauth.mdx": ["authentication-and-security", "jwt"],
  "basic/secret-management.mdx": [
    "authentication-and-security",
    "secrets-management",
  ],
  "intermediate/security/jwt-rotation.mdx": [
    "authentication-and-security",
    "jwt-rotation",
  ],
  "intermediate/security/iam.mdx": ["authentication-and-security", "iam"],
  "intermediate/security/encryption-at-rest.mdx": [
    "authentication-and-security",
    "encryption-at-rest",
  ],
  "intermediate/security/encryption-in-transit.mdx": [
    "authentication-and-security",
    "encryption-in-transit",
  ],
  "intermediate/security/ddos-protection.mdx": [
    "authentication-and-security",
    "ddos-protection",
  ],
  "intermediate/security/cors.mdx": ["authentication-and-security", "cors"],
  "intermediate/security/csrf.mdx": ["authentication-and-security", "csrf"],
  "advanced/security-advanced/sql-injection.mdx": [
    "authentication-and-security",
    "sql-injection",
  ],
  "advanced/security-advanced/xss.mdx": ["authentication-and-security", "xss"],
  "advanced/security-advanced/ssrf.mdx": ["authentication-and-security", "ssrf"],
  "advanced/security-advanced/waf.mdx": ["authentication-and-security", "waf"],

  // Caching
  "basic/caching.mdx": ["caching", "caching-overview"],
  "intermediate/traffic-scale/cdn.mdx": ["caching", "cdn"],
  "intermediate/traffic-scale/cache-invalidation.mdx": [
    "caching",
    "cache-invalidation",
  ],

  // Distributed Systems
  "basic/retries.mdx": ["distributed-systems", "retry-pattern"],
  "basic/timeouts.mdx": ["distributed-systems", "timeouts"],
  "basic/exponential-backoff.mdx": [
    "distributed-systems",
    "exponential-backoff",
  ],
  "intermediate/messaging/message-queues.mdx": [
    "distributed-systems",
    "message-queues",
  ],
  "intermediate/messaging/event-driven-architecture.mdx": [
    "distributed-systems",
    "event-driven-architecture",
  ],
  "intermediate/messaging/dead-letter-queue.mdx": [
    "distributed-systems",
    "dead-letter-queues",
  ],
  "intermediate/messaging/idempotency.mdx": [
    "distributed-systems",
    "idempotency",
  ],
  "intermediate/traffic-scale/circuit-breakers.mdx": [
    "distributed-systems",
    "circuit-breakers",
  ],
  "advanced/distributed/saga-pattern.mdx": [
    "distributed-systems",
    "saga-pattern",
  ],
  "advanced/distributed/distributed-locks.mdx": [
    "distributed-systems",
    "distributed-locks",
  ],

  // Scalability
  "intermediate/traffic-scale/horizontal-scaling.mdx": [
    "scalability-and-performance",
    "horizontal-scaling",
  ],
  "intermediate/traffic-scale/vertical-scaling.mdx": [
    "scalability-and-performance",
    "vertical-scaling",
  ],
  "intermediate/traffic-scale/autoscaling.mdx": [
    "scalability-and-performance",
    "autoscaling",
  ],
  "advanced/runtime/throughput.mdx": [
    "scalability-and-performance",
    "throughput",
  ],
  "advanced/runtime/latency.mdx": ["scalability-and-performance", "latency"],
  "advanced/runtime/p99-latency.mdx": [
    "scalability-and-performance",
    "p99-latency",
  ],
  "advanced/runtime/tail-latency.mdx": [
    "scalability-and-performance",
    "tail-latency",
  ],
  "advanced/distributed/network-partitions.mdx": [
    "scalability-and-performance",
    "network-partitions",
  ],
  "advanced/runtime/backpressure.mdx": [
    "scalability-and-performance",
    "backpressure",
  ],
  "advanced/runtime/memory-leaks.mdx": [
    "scalability-and-performance",
    "memory-leaks",
  ],
  "advanced/runtime/garbage-collection.mdx": [
    "scalability-and-performance",
    "garbage-collection",
  ],

  // Deployment & DevOps
  "basic/docker.mdx": ["deployment-and-devops", "docker"],
  "basic/ci-cd.mdx": ["deployment-and-devops", "ci-cd"],
  "intermediate/traffic-scale/kubernetes.mdx": [
    "deployment-and-devops",
    "kubernetes",
  ],
  "intermediate/traffic-scale/service-discovery.mdx": [
    "deployment-and-devops",
    "service-discovery",
  ],
  "intermediate/deployments/blue-green-deployments.mdx": [
    "deployment-and-devops",
    "blue-green-deployment",
  ],
  "intermediate/deployments/canary-releases.mdx": [
    "deployment-and-devops",
    "canary-release",
  ],
  "intermediate/deployments/rolling-deployments.mdx": [
    "deployment-and-devops",
    "rolling-deployment",
  ],
  "intermediate/deployments/rollbacks.mdx": [
    "deployment-and-devops",
    "rollbacks",
  ],
  "intermediate/deployments/feature-flags.mdx": [
    "deployment-and-devops",
    "feature-flags",
  ],
  "intermediate/infra/infrastructure-as-code.mdx": [
    "deployment-and-devops",
    "infrastructure-as-code",
  ],
  "intermediate/infra/terraform.mdx": ["deployment-and-devops", "terraform"],
  "intermediate/infra/helm-charts.mdx": [
    "deployment-and-devops",
    "helm-charts",
  ],

  // Cloud
  "basic/backups.mdx": ["cloud-engineering", "backups"],
  "advanced/incidents/disaster-recovery.mdx": [
    "cloud-engineering",
    "disaster-recovery",
  ],
  "intermediate/infra/failover.mdx": ["cloud-engineering", "failover"],
  "advanced/distributed/multi-region-deployments.mdx": [
    "cloud-engineering",
    "multi-region-deployments",
  ],
  "advanced/runtime/cold-starts.mdx": ["cloud-engineering", "cold-starts"],
  "advanced/runtime/serverless-limits.mdx": [
    "cloud-engineering",
    "serverless-limits",
  ],

  // Monitoring
  "basic/logging.mdx": ["monitoring-and-observability", "logging"],
  "basic/monitoring.mdx": ["monitoring-and-observability", "metrics"],
  "basic/health-checks.mdx": ["monitoring-and-observability", "health-checks"],
  "intermediate/observability/alerting.mdx": [
    "monitoring-and-observability",
    "alerting",
  ],
  "intermediate/observability/distributed-tracing.mdx": [
    "monitoring-and-observability",
    "distributed-tracing",
  ],
  "intermediate/observability/observability.mdx": [
    "monitoring-and-observability",
    "observability",
  ],
  "intermediate/observability/slos.mdx": [
    "monitoring-and-observability",
    "slos",
  ],
  "intermediate/deployments/liveness-readiness-probes.mdx": [
    "monitoring-and-observability",
    "liveness-probes",
  ],

  // SRE
  "advanced/incidents/production-incidents.mdx": [
    "reliability-engineering-sre",
    "production-incidents",
  ],
  "advanced/incidents/on-call.mdx": ["reliability-engineering-sre", "on-call"],
  "advanced/incidents/postmortems.mdx": [
    "reliability-engineering-sre",
    "postmortems",
  ],
  "advanced/incidents/cost-optimization.mdx": [
    "reliability-engineering-sre",
    "cost-optimization",
  ],
  "advanced/incidents/dependency-hell.mdx": [
    "reliability-engineering-sre",
    "dependency-hell",
  ],

  // Concurrency
  "advanced/distributed/optimistic-locking.mdx": [
    "data-consistency-and-concurrency",
    "optimistic-locking",
  ],
  "advanced/distributed/pessimistic-locking.mdx": [
    "data-consistency-and-concurrency",
    "pessimistic-locking",
  ],
  "advanced/distributed/deadlocks.mdx": [
    "data-consistency-and-concurrency",
    "deadlocks",
  ],
  "advanced/runtime/thread-safety.mdx": [
    "data-consistency-and-concurrency",
    "thread-safety",
  ],

  // Linux (cron was in basic)
  "basic/cron-jobs.mdx": ["linux-and-operating-systems", "cron-jobs"],
};

/** Topics from the paste that need stubs if missing after move */
const STUBS = {
  "linux-and-operating-systems": [
    ["linux-commands", "Linux Commands", "Essential shell commands for servers."],
    ["processes", "Processes", "How Linux runs and manages processes."],
    ["threads", "Threads", "Threads vs processes and when to use each."],
    ["permissions", "Permissions", "Users, groups, and file permission bits."],
    ["systemd", "Systemd", "Manage services with systemd units."],
    ["cron-jobs", "Cron Jobs", "Schedule recurring jobs on Linux."],
    ["shell-scripting", "Shell Scripting", "Automate ops with bash scripts."],
  ],
  "networking-and-internet": [
    ["dns", "DNS", "Names to addresses and how resolution works."],
    ["tcp-ip", "TCP/IP", "Reliable streams and the IP stack."],
    ["udp", "UDP", "Connectionless datagrams and when to use them."],
    ["http-1-1", "HTTP/1.1", "Classic request/response over TCP."],
    ["http-2", "HTTP/2", "Multiplexed streams on one connection."],
    ["http-3", "HTTP/3", "HTTP over QUIC/UDP."],
    ["https", "HTTPS", "HTTP over TLS."],
    ["tls", "TLS", "Encrypt traffic and verify the server."],
    ["websockets", "WebSockets", "Long-lived two-way connections."],
    ["server-sent-events", "Server-Sent Events", "Server push over HTTP."],
    ["grpc", "gRPC", "HTTP/2 RPCs with protobuf."],
    ["load-balancing", "Load Balancing", "Spread traffic across instances."],
    ["reverse-proxies", "Reverse Proxy", "Front door that forwards to origins."],
    ["api-gateway", "API Gateway", "Auth, routing, and quotas at the edge."],
  ],
  "api-development": [
    ["rest-apis", "REST APIs", "Resource URLs and HTTP verbs."],
    ["graphql", "GraphQL", "Query language for flexible client APIs."],
    ["api-versioning", "API Versioning", "Evolve contracts without breaking clients."],
    ["semantic-versioning", "Semantic Versioning", "MAJOR.MINOR.PATCH meaning."],
    ["openapi", "OpenAPI", "Machine-readable API descriptions."],
    ["swagger", "Swagger", "UI and tooling around OpenAPI."],
    ["pagination", "Pagination", "Page and cursor patterns for large lists."],
    ["filtering", "Filtering", "Query params and safe filter design."],
    ["rate-limiting", "Rate Limiting", "Cap how often clients can call you."],
  ],
  databases: [
    ["postgresql", "PostgreSQL", "Relational database for production backends."],
    ["mysql", "MySQL", "Widely used relational database."],
    ["sql", "SQL", "Query language for relational data."],
    ["joins", "Joins", "Combine rows across tables."],
    ["transactions", "Transactions", "ACID units of work."],
    ["query-optimization", "Query Optimization", "Indexes and explain plans."],
    ["n-plus-one-queries", "N+1 Queries", "Avoid one query per row."],
    ["connection-pooling", "Connection Pooling", "Reuse DB connections."],
    ["erd", "ERD", "Entity-relationship diagrams for design."],
    ["normalization", "Normalization", "Reduce redundancy in schemas."],
    ["sharding", "Sharding", "Split data across databases."],
    ["partitioning", "Partitioning", "Split tables inside one database."],
    ["read-replicas", "Read Replicas", "Scale reads off the primary."],
    ["replication", "Replication", "Copy data for HA and reads."],
    ["cap-theorem", "CAP Theorem", "Consistency vs availability on partition."],
    ["eventual-consistency", "Eventual Consistency", "Replicas converge later."],
    ["leader-election", "Leader Election", "Pick one writer or scheduler."],
  ],
  "authentication-and-security": [
    ["password-hashing", "Password Hashing", "Store passwords with bcrypt/argon2."],
    ["jwt", "JWT", "Signed tokens for API identity."],
    ["jwt-rotation", "JWT Rotation", "Rotate signing keys safely."],
    ["oauth2", "OAuth2", "Delegated access and social login."],
    ["iam", "IAM", "Who can do what in cloud and product."],
    ["rbac", "RBAC", "Role-based access control."],
    ["tls", "TLS", "Encrypt connections (also under Networking)."],
    ["encryption-at-rest", "Encryption At Rest", "Disk and backup encryption."],
    ["encryption-in-transit", "Encryption In Transit", "TLS between services."],
    ["secrets-management", "Secrets Management", "Vaults, not git."],
    ["sql-injection", "SQL Injection", "Never concatenate user input into SQL."],
    ["xss", "XSS", "Stop attacker script in the browser."],
    ["csrf", "CSRF", "Protect cookie-based state changes."],
    ["cors", "CORS", "Browser cross-origin rules."],
    ["ddos-protection", "DDoS Protection", "Absorb floods at the edge."],
  ],
  caching: [
    ["redis", "Redis", "In-memory store for caches and queues."],
    ["cdn", "CDN", "Edge caches for static and cacheable content."],
    ["edge-caching", "Edge Caching", "Cache close to the user."],
    ["cache-invalidation", "Cache Invalidation", "When cached data is stale."],
  ],
  "distributed-systems": [
    ["message-queues", "Message Queues", "Buffer work between services."],
    ["pub-sub", "Pub/Sub", "Publish once, many subscribers."],
    ["rabbitmq", "RabbitMQ", "AMQP message broker."],
    ["kafka", "Kafka", "Log-based streaming platform."],
    ["event-driven-architecture", "Event-Driven Architecture", "React to facts."],
    ["distributed-transactions", "Distributed Transactions", "Work across services."],
    ["saga-pattern", "Saga Pattern", "Compensating multi-step flows."],
    ["dead-letter-queues", "Dead Letter Queues", "Failed messages after retries."],
    ["circuit-breakers", "Circuit Breakers", "Fail fast when a dependency is sick."],
    ["retry-pattern", "Retry Pattern", "Retry transient failures safely."],
    ["exponential-backoff", "Exponential Backoff", "Wait longer between retries."],
    ["idempotency", "Idempotency", "Same request twice, same effect."],
    ["distributed-locks", "Distributed Locks", "Cluster-wide critical sections."],
  ],
  "backend-architecture": [
    ["monolith", "Monolith", "One deployable unit for the app."],
    ["modular-monolith", "Modular Monolith", "Modules inside one process."],
    ["microservices", "Microservices", "Independently deployable services."],
    ["clean-architecture", "Clean Architecture", "Dependencies point inward."],
    ["domain-driven-design", "Domain Driven Design (DDD)", "Model the business domain."],
  ],
  "scalability-and-performance": [
    ["horizontal-scaling", "Horizontal Scaling", "Add more machines."],
    ["vertical-scaling", "Vertical Scaling", "Bigger machine."],
    ["autoscaling", "Autoscaling", "Scale from metrics."],
    ["throughput", "Throughput", "Work completed per second."],
    ["latency", "Latency", "Time for one request."],
    ["p99-latency", "P99 Latency", "The slow 1% users feel."],
    ["tail-latency", "Tail Latency", "Fan-out and the slowest hop."],
    ["network-partitions", "Network Partitions", "When halves cannot talk."],
    ["backpressure", "Backpressure", "Slow producers when consumers lag."],
  ],
  "deployment-and-devops": [
    ["docker", "Docker", "Package apps as containers."],
    ["kubernetes", "Kubernetes", "Schedule and run containers."],
    ["service-discovery", "Service Discovery", "Find healthy service addresses."],
    ["ci-cd", "CI/CD", "Test and deploy automatically."],
    ["blue-green-deployment", "Blue-Green Deployment", "Flip traffic between two stacks."],
    ["canary-release", "Canary Release", "Send a slice of traffic to the new version."],
    ["rolling-deployment", "Rolling Deployment", "Replace instances gradually."],
    ["rollbacks", "Rollbacks", "Return to the last good version."],
    ["infrastructure-as-code", "Infrastructure as Code", "Declare cloud in git."],
    ["terraform", "Terraform", "Plan and apply cloud resources."],
    ["helm-charts", "Helm Charts", "Templated Kubernetes packages."],
  ],
  "cloud-engineering": [
    ["aws-ec2", "AWS EC2", "Virtual machines on AWS."],
    ["s3", "S3", "Object storage."],
    ["rds", "RDS", "Managed relational databases."],
    ["cloudfront", "CloudFront", "AWS CDN."],
    ["vpc", "VPC", "Private networks in the cloud."],
    ["multi-region-deployments", "Multi-Region Deployments", "Serve from many regions."],
    ["disaster-recovery", "Disaster Recovery", "Restore after a major failure."],
    ["failover", "Failover", "Promote standby when primary dies."],
    ["backups", "Backups", "Copies you can restore."],
    ["cold-starts", "Cold Starts", "Boot cost after idle."],
    ["serverless-limits", "Serverless Limits", "Timeouts, payload, concurrency caps."],
  ],
  "monitoring-and-observability": [
    ["logging", "Logging", "Structured records of what happened."],
    ["metrics", "Metrics", "Numeric signals over time."],
    ["alerting", "Alerting", "Page humans on user-facing symptoms."],
    ["distributed-tracing", "Distributed Tracing", "Follow a request across services."],
    ["observability", "Observability", "Logs, metrics, and traces together."],
    ["health-checks", "Health Checks", "Tell the balancer if you can serve."],
    ["liveness-probes", "Liveness Probes", "Restart stuck processes."],
    ["readiness-probes", "Readiness Probes", "Withhold traffic until ready."],
    ["slos", "SLOs", "Numeric reliability targets."],
    ["slis", "SLIs", "The measurements behind SLOs."],
    ["error-budgets", "Error Budgets", "How much failure you can afford."],
  ],
  "reliability-engineering-sre": [
    ["production-incidents", "Production Incidents", "Declare, mitigate, communicate."],
    ["on-call", "On-call", "Humans reachable when alerts fire."],
    ["postmortems", "Postmortems", "Blameless write-ups and actions."],
    ["chaos-engineering", "Chaos Engineering", "Inject failure to learn."],
    ["reliability-patterns", "Reliability Patterns", "Timeouts, retries, bulkheads, and more."],
  ],
  "data-consistency-and-concurrency": [
    ["optimistic-locking", "Optimistic Locking", "Write if version still matches."],
    ["pessimistic-locking", "Pessimistic Locking", "Lock the row first."],
    ["race-conditions", "Race Conditions", "Shared mutable state without sync."],
    ["deadlocks", "Deadlocks", "Two waiters, one abort."],
    ["thread-safety", "Thread Safety", "Safe shared state across threads."],
    ["clock-skew", "Clock Skew", "Clocks disagree across machines."],
  ],
};

function stubBody(title, description) {
  return `---
title: "${title}"
description: "${description}"
order: 1
---

## ${title}

${description}

### Why it matters

Production systems depend on this idea. Learn the vocabulary and the failure modes before you wire tools.

### How it is used

Start with the simplest correct approach. Measure. Add complexity only when load or correctness demands it.
`;
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function rewriteFrontmatterCategory(raw, category) {
  if (/^---[\s\S]*?category:\s*/m.test(raw)) {
    return raw.replace(
      /(^---[\s\S]*?)category:\s*.+$/m,
      `$1category: "${category}"`,
    );
  }
  return raw.replace(/^---\n/, `---\ncategory: "${category}"\n`);
}

function rewriteFrontmatterOrder(raw, order) {
  if (/^---[\s\S]*?order:\s*/m.test(raw)) {
    return raw.replace(/(^---[\s\S]*?)order:\s*.+$/m, `$1order: ${order}`);
  }
  return raw.replace(/^---\n/, `---\norder: ${order}\n`);
}

// Create category dirs
for (const cat of CATEGORIES) {
  ensureDir(path.join(ROOT, cat));
}

const moved = new Set();
let moveCount = 0;

for (const [rel, [category, slug]] of Object.entries(MOVE_MAP)) {
  const src = path.join(ROOT, rel);
  if (!fs.existsSync(src)) {
    console.warn("missing source:", rel);
    continue;
  }
  const dest = path.join(ROOT, category, `${slug}.mdx`);
  if (src === dest) {
    moved.add(`${category}/${slug}`);
    continue;
  }
  let raw = fs.readFileSync(src, "utf8");
  raw = rewriteFrontmatterCategory(raw, category);
  ensureDir(path.dirname(dest));
  if (fs.existsSync(dest) && path.resolve(src) !== path.resolve(dest)) {
    // Prefer keeping existing dest if somehow present; still remove source after
    console.warn("dest exists, overwriting with moved content:", dest);
  }
  fs.writeFileSync(dest, raw);
  if (path.resolve(src) !== path.resolve(dest)) {
    fs.unlinkSync(src);
  }
  moved.add(`${category}/${slug}`);
  moveCount++;
}

let stubCount = 0;
for (const [category, items] of Object.entries(STUBS)) {
  items.forEach(([slug, title, description], i) => {
    const dest = path.join(ROOT, category, `${slug}.mdx`);
    const key = `${category}/${slug}`;
    if (fs.existsSync(dest)) {
      let raw = fs.readFileSync(dest, "utf8");
      raw = rewriteFrontmatterCategory(raw, category);
      raw = rewriteFrontmatterOrder(raw, i + 1);
      fs.writeFileSync(dest, raw);
      return;
    }
    let body = stubBody(title, description);
    body = body.replace(/order: 1/, `order: ${i + 1}`);
    body = body.replace(
      /^---\n/,
      `---\ncategory: "${category}"\n`,
    );
    fs.writeFileSync(dest, body);
    stubCount++;
  });
}

// Also keep orphans that were moved but not in STUBS — assign order after stubs
for (const cat of CATEGORIES) {
  const dir = path.join(ROOT, cat);
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx"))
    .sort();
  const stubSlugs = new Set((STUBS[cat] || []).map((x) => x[0]));
  let extraOrder = (STUBS[cat] || []).length + 1;
  for (const file of files) {
    const slug = file.replace(/\.mdx$/, "");
    if (stubSlugs.has(slug)) continue;
    const dest = path.join(dir, file);
    let raw = fs.readFileSync(dest, "utf8");
    raw = rewriteFrontmatterCategory(raw, cat);
    raw = rewriteFrontmatterOrder(raw, extraOrder++);
    fs.writeFileSync(dest, raw);
  }
}

// Remove empty old trees
function rmEmptyDirs(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      rmEmptyDirs(path.join(dir, entry.name));
    }
  }
  const left = fs.readdirSync(dir);
  if (left.length === 0) fs.rmdirSync(dir);
}

for (const old of ["basic", "intermediate", "advanced", "API Testing Tools"]) {
  const p = path.join(ROOT, old);
  if (!fs.existsSync(p)) continue;
  // delete any leftover empty structure; warn if files remain
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, e.name);
      if (e.isDirectory()) walk(full);
      else if (e.name.endsWith(".mdx")) {
        console.warn("UNMOVED leftover:", path.relative(ROOT, full));
      }
    }
  };
  walk(p);
  // remove non-mdx empties by force-removing tree only if no mdx left
  const hasMdx = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, e.name);
      if (e.isDirectory() && hasMdx(full)) return true;
      if (e.isFile() && e.name.endsWith(".mdx")) return true;
    }
    return false;
  };
  if (!hasMdx(p)) {
    fs.rmSync(p, { recursive: true, force: true });
  } else {
    rmEmptyDirs(p);
  }
}

const total = CATEGORIES.reduce(
  (n, c) =>
    n +
    fs.readdirSync(path.join(ROOT, c)).filter((f) => f.endsWith(".mdx")).length,
  0,
);

console.log(
  JSON.stringify({ moveCount, stubCount, totalLessons: total }, null, 2),
);
