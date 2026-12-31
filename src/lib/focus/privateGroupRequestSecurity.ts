const MAX_BODY_BYTES = 2048;

/** These are cookie-authenticated web routes; require an explicit same-origin mutation. */
export function validPrivateGroupOrigin(request: Request): boolean {
  if (request.method === "GET") return true;
  const site = request.headers.get("sec-fetch-site");
  return request.headers.get("origin") === new URL(request.url).origin &&
    site !== "cross-site" && site !== "same-site";
}

type BodyResult = {ok:true; body:Record<string,unknown>} | {ok:false; status:number; error:string};

export async function readPrivateGroupBody(request: Request): Promise<BodyResult> {
  if ((request.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase() !== "application/json") {
    return {ok:false,status:415,error:"Expected JSON."};
  }
  const oversized: BodyResult = {ok:false,status:413,error:"Request too large."};
  const invalid: BodyResult = {ok:false,status:400,error:"Invalid JSON."};
  const length = request.headers.get("content-length");
  if (length !== null && (!/^\d+$/.test(length) || Number(length) > MAX_BODY_BYTES)) return oversized;
  if (!request.body) return invalid;
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8",{fatal:true});
  let bytes = 0;
  let text = "";
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      bytes += chunk.value.byteLength;
      if (bytes > MAX_BODY_BYTES) {
        // Don't await cancellation of an attacker-controlled underlying stream.
        void reader.cancel().catch(() => {});
        return oversized;
      }
      text += decoder.decode(chunk.value,{stream:true});
    }
    text += decoder.decode();
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {ok:false,status:400,error:"Expected JSON object."};
    }
    return {ok:true,body:parsed as Record<string,unknown>};
  } catch {
    return invalid;
  } finally {
    reader.releaseLock();
  }
}
