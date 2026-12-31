import assert from "node:assert/strict";
import { validPrivateGroupOrigin as origin, readPrivateGroupBody as body } from "../src/lib/focus/privateGroupRequestSecurity";
const url = "https://example.test/api/focus/groups";
const post = (headers:Record<string,string>, text = "{}") => new Request(url,{method:"POST",headers,body:text});
async function main() {
  assert.equal(origin(new Request(url)),true);
  assert.equal(origin(post({origin:"https://example.test","sec-fetch-site":"same-origin"})),true);
  assert.equal(origin(post({origin:"https://example.test"})),true);
  assert.equal(origin(post({origin:"https://evil.test","sec-fetch-site":"cross-site"})),false);
  assert.equal(origin(post({origin:"https://example.test","sec-fetch-site":"same-site"})),false);
  assert.equal(origin(post({})),false);
  const headers = {"content-type":"application/json; charset=utf-8",origin:"https://example.test"};
  assert.deepEqual(await body(post(headers,'{"cycle":"classic"}')),{ok:true,body:{cycle:"classic"}});
  for(const [req,status] of [
    [post({},'{}'),415],
    [post({"content-type":"application/jsonp"},'{}'),415],
    [post({...headers,"content-length":"3000"},'{}'),413],
    [post(headers,JSON.stringify({blob:"x".repeat(3000)})),413],
    [post(headers,JSON.stringify({blob:"界".repeat(1000)})),413],
    [post(headers,"["),400],
    [post(headers,"[]"),400],
  ] as const) {
    const result = await body(req);
    assert.ok(!result.ok);
    assert.equal(result.status,status);
  }
  console.log("Private focus mutation origin, JSON and bounded streaming body tests passed.");
}
void main();
