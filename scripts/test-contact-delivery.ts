import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, rm, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { POST } from "../src/app/api/contact/route";
import { sendContactRequest } from "../src/lib/contactRequest";

const sample = {
  name: "Synthetic Test",
  email: "synthetic@example.invalid",
  subject: "Synthetic inquiry",
  message: "Mock only; this must never be sent.",
};
let ip = 1;
function request(body: unknown = sample, address = `198.51.100.${ip++}`) {
  return new Request("http://localhost/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": address },
    body: JSON.stringify(body),
  });
}
function mockedResponse(ok: boolean, status = 200) {
  return Response.json({ success: ok }, { status });
}
function configure() {
  process.env.WEB3FORMS_ACCESS_KEY = "SYNTHETIC_TEST_ONLY";
}
async function expectFailure(res: Response, status: number) {
  assert.equal(res.status, status);
  const data = await res.json();
  assert.equal(data.success, false);
  assert.equal(typeof data.error, "string");
  assert.equal(data.delivery, undefined);
}

test("contact delivery returns success only after strict provider acceptance", async (t) => {
  configure();
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    assert.equal(url, "https://api.web3forms.com/submit");
    assert.ok(init.signal);
    const body = JSON.parse(init.body as string);
    assert.equal(body.email, sample.email);
    assert.equal(body.message, sample.message);
    assert.equal(body.access_key, "SYNTHETIC_TEST_ONLY");
    return mockedResponse(true);
  });
  const res = await POST(request());
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.success, true);
  assert.equal(data.delivery, "accepted");
  assert.doesNotMatch(data.message, /inbox|subscribe|waitlist/i);
});

test("provider declared failure, HTTP error, and malformed body never succeed", async (t) => {
  configure();
  const mocked = t.mock.method(globalThis, "fetch", async () => mockedResponse(false));
  await expectFailure(await POST(request()), 502);
  mocked.mock.mockImplementation(async () => mockedResponse(true, 503));
  await expectFailure(await POST(request()), 502);
  mocked.mock.mockImplementation(async () => new Response("not-json", { status: 200 }));
  await expectFailure(await POST(request()), 502);
  mocked.mock.mockImplementation(async () => Response.json({ success: "true" }));
  await expectFailure(await POST(request()), 502);
});

test("missing provider configuration fails without network call", async (t) => {
  delete process.env.WEB3FORMS_ACCESS_KEY;
  const mocked = t.mock.method(globalThis, "fetch", async () => {
    throw new Error("unexpected external call");
  });
  await expectFailure(await POST(request()), 503);
  assert.equal(mocked.mock.callCount(), 0);
});

test("network and timeout errors are unconfirmed, without exposing upstream error details", async (t) => {
  configure();
  const mock = t.mock.method(globalThis, "fetch", async () => {
    throw new Error("provider secret must not be returned");
  });
  const net = await POST(request());
  assert.equal(net.status, 502);
  assert.doesNotMatch(JSON.stringify(await net.json()), /provider secret/);
  const timeout = t.mock.method(AbortSignal, "timeout", () => AbortSignal.abort());
  mock.mock.mockImplementation(async (_url: URL | RequestInfo, init?: RequestInit) => {
    assert.equal(init?.signal?.aborted, true);
    throw new DOMException("timed out", "TimeoutError");
  });
  await expectFailure(await POST(request()), 504);
  assert.equal(timeout.mock.callCount(), 1);
});

test("optional Live Classes email is omitted rather than inventing an address", async (t) => {
  configure();
  t.mock.method(globalThis, "fetch", async (_url: string, init: RequestInit) => {
    const body = JSON.parse(init.body as string);
    assert.equal(body.email, undefined);
    assert.equal(body.replyto, undefined);
    return mockedResponse(true);
  });
  const res = await POST(request({ ...sample, email: "" }));
  assert.equal(res.status, 200);
});

test("invalid body, name, email, message, and subject are rejected before dispatch", async (t) => {
  configure();
  const mock = t.mock.method(globalThis, "fetch", async () => mockedResponse(true));
  for (const body of [
    null, [], "bad", {}, { ...sample, name: " " }, { ...sample, name: "x".repeat(101) },
    { ...sample, email: "invalid email@" }, { ...sample, email: 123 },
    { ...sample, message: "x" }, { ...sample, message: "x".repeat(5001) },
    { ...sample, subject: "x".repeat(201) },
  ]) {
    await expectFailure(await POST(request(body)), 400);
  }
  assert.equal(mock.mock.callCount(), 0);
});

test("rate limiter still rejects the eleventh request from a single IP", async (t) => {
  configure();
  const mock = t.mock.method(globalThis, "fetch", async () => mockedResponse(true));
  for (let i = 0; i < 10; i++) {
    assert.equal((await POST(request(sample, "203.0.113.10"))).status, 200);
  }
  await expectFailure(await POST(request(sample, "203.0.113.10")), 429);
  assert.equal(mock.mock.callCount(), 10);
});

test("a blocked local .data path cannot create a false success or receive personal data", async (t) => {
  configure();
  const previous = process.cwd();
  const directory = await mkdtemp(join(tmpdir(), "toi-contact-synthetic-"));
  const dataPath = join(directory, ".data");
  const sentinel = "not a directory; existing synthetic sentinel";
  try {
    await writeFile(dataPath, sentinel);
    process.chdir(directory);
    const mock = t.mock.method(globalThis, "fetch", async () => mockedResponse(false));
    await expectFailure(await POST(request()), 502);
    mock.mock.mockImplementation(async () => mockedResponse(true));
    assert.equal((await POST(request())).status, 200);
    assert.equal(await readFile(dataPath, "utf8"), sentinel);
  } finally {
    process.chdir(previous);
    await rm(directory, { recursive: true, force: true });
  }
});

test("client accepts explicit delivery confirmation, not the former generic success", async (t) => {
  const mock = t.mock.method(globalThis, "fetch", async () => Response.json({ success: true }));
  assert.equal((await sendContactRequest(sample)).accepted, false);
  mock.mock.mockImplementation(async () => Response.json({ success: true, delivery: "accepted" }));
  assert.deepEqual(await sendContactRequest(sample), { accepted: true });
  mock.mock.mockImplementation(async () => Response.json({ success: false, error: "Please try again." }, { status: 503 }));
  assert.deepEqual(await sendContactRequest(sample), { accepted: false, error: "Please try again." });
  mock.mock.mockImplementation(async () => { throw new Error("network"); });
  assert.equal((await sendContactRequest(sample)).accepted, false);
});
