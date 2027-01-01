import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { AsyncLocalStorage } from "node:async_hooks";
globalThis.AsyncLocalStorage ??= AsyncLocalStorage;
const { unstable_doesMiddlewareMatch } = await import("next/experimental/testing/server.js");

// Test actual static matcher configuration from its source file.
const source=fs.readFileSync(new URL("../src/proxy.ts", import.meta.url), "utf8");
const literal=source.match(/export const config\s*=\s*({[\s\S]*?});\s*$/)?.[1];
assert.ok(literal, "proxy config literal not found");
const config=vm.runInNewContext("(" + literal + ")");
const old={matcher:["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"]};
const paths=[
  "/", "/academy", "/academy/11th/physics",
  "/academy/11th/physics/force-and-motion/2-1-scalars-and-vectors?_rsc=sample",
  "/ai-ml", "/ai-ml/machine-learning/foundations?_rsc=sample",
  "/academy/not-a-route", "/academy/path/diagram.svg", "/ai-ml/foo.webp",
  "/academy/exam-prep", "/api/chat", "/api/auth/session", "/api/comments",
  "/dashboard", "/dashboard/account", "/account", "/login", "/auth/callback",
  "/study-packs", "/practicals", "/test-session", "/paper-grader",
  "/derivations", "/academy-other", "/ai-ml-other", "/sitemap.xml",
  "/robots.txt", "/_next/static/file.js", "/_next/image", "/images/foo.svg",
  "/archive.pdf", "/academy/reader-data/" + "a".repeat(64) + ".json", "/academy/reader-data/not-a-hash.json"
];
let checks=0;
for (const url of paths) {
  for (const cookies of [{}, {"sb-demo-auth-token.0":"fictional"}, {consent:"declined"}, {"sb-demo-auth-token":"fictional"}]) {
    const before=unstable_doesMiddlewareMatch({config:old,nextConfig:{},url,cookies});
    const after=unstable_doesMiddlewareMatch({config,nextConfig:{},url,cookies});
    const guestCurriculum=Object.keys(cookies).length===0 && /^\/(academy|ai-ml)(\/|$)/.test(url.split("?")[0]);
    const immutableReaderAsset = /^\/academy\/reader-data\/[a-f0-9]{64}\.json$/.test(url);
    assert.equal(after, guestCurriculum || immutableReaderAsset ? false : before, url+" "+JSON.stringify(Object.keys(cookies)));
    checks++;
  }
}
console.log(checks+" proxy matcher checks passed (cookie-free curriculum and immutable reader JSON skip; all other cookie/auth paths preserved).");
