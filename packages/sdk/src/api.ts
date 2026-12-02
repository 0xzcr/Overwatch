/** Minimal client for the Overwatch public API (/api/v1). */
export class OverwatchClient {
  constructor(
    private baseUrl = "https://overwatch.example",
    private apiKey?: string,
  ) {}
  private async get<T>(path: string): Promise<T> {
    const r = await fetch(`${this.baseUrl}/api/v1${path}`, {
      headers: this.apiKey ? { "x-api-key": this.apiKey } : {},
    });
    if (!r.ok) throw new Error(`Overwatch API ${r.status}: ${await r.text()}`);
    return (await r.json()) as T;
  }
  protocols() {
    return this.get<{ version: string; data: unknown[] }>("/protocols");
  }
  protocol(slug: string) {
    return this.get<{ version: string; data: unknown }>(`/protocols/${slug}`);
  }
  events(q: { severity?: string; since?: string } = {}) {
    return this.get<{ version: string; data: unknown[] }>(
      `/events?${new URLSearchParams(q as Record<string, string>)}`,
    );
  }
  scoreHistory(slug: string) {
    return this.get<{ version: string; data: unknown[] }>(`/scores/${slug}/history`);
  }
}

/** Verify an `x-overwatch-signature` webhook header (HMAC-SHA256 hex of the raw body). */
export async function verifyWebhook(rawBody: string, signature: string, secret: string): Promise<boolean> {
  // headers can be missing or repeated at runtime, whatever the type says
  if (typeof signature !== "string" || !/^[0-9a-f]{64}$/i.test(signature)) return false;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"],
  );
  const expected = Uint8Array.from(signature.match(/../g)!, (pair) => parseInt(pair, 16));
  // subtle.verify compares in constant time; comparing hex strings character by character
  // returns sooner the earlier they differ, which leaks how much of a forged signature is right
  return crypto.subtle.verify("HMAC", key, expected, new TextEncoder().encode(rawBody));
}
