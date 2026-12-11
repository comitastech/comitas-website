import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker/index.js";

const preview =
  "https://fix-contact-production-config-comitas-website.joaovitorwoliveira.workers.dev";
const configured = {
  RESEND_API_KEY: "example-resend-key",
  CONTACT_TO_EMAIL: "recipient@example.test",
  CONTACT_FROM_EMAIL: "sender@example.test",
  TURNSTILE_SITE_KEY: "example-site-key",
  TURNSTILE_SECRET_KEY: "example-secret-key",
  CONTACT_RATE_LIMIT: { limit: async () => ({ success: true }) },
};
const data = {
  name: "Teste",
  email: "visitor@example.test",
  company: "",
  idea: "Uma mensagem de exemplo com tamanho suficiente.",
  website: "",
  token: "XXXX.DUMMY.TOKEN.XXXX",
};
const request = (origin, path = "/api/contact", payload = data) =>
  new Request(`${origin}${path}`, {
    method: "POST",
    headers: {
      origin,
      "content-type": "application/json",
      "CF-Connecting-IP": "192.0.2.1",
    },
    body: JSON.stringify(payload),
  });

for (const origin of [
  "https://comitas.tech",
  "https://www.comitas.tech",
  "https://comitas-website.joaovitorwoliveira.workers.dev",
  "https://other.example",
]) {
  test(`${origin} fails closed without the Resend key`, async () => {
    const { RESEND_API_KEY, ...env } = configured;
    const result = await worker.fetch(request(origin), env);
    assert.equal(result.status, 503);
    assert.deepEqual(await result.json(), { error: "unavailable" });
  });
}
for (const name of [
  "RESEND_API_KEY",
  "CONTACT_TO_EMAIL",
  "CONTACT_FROM_EMAIL",
  "TURNSTILE_SITE_KEY",
  "TURNSTILE_SECRET_KEY",
]) {
  test(`production fails closed and logs the missing name ${name}`, async () => {
    const env = { ...configured, [name]: "" };
    const messages = [];
    const originalError = console.error;
    console.error = (message) => messages.push(message);
    try {
      const result = await worker.fetch(request("https://comitas.tech"), env);
      assert.equal(result.status, 503);
      assert.ok(messages.some((message) => message.includes(name)));
      assert.ok(
        messages.every((message) => !message.includes("example-resend-key")),
      );
    } finally {
      console.error = originalError;
    }
  });
}
test("production config reports unavailable but retains the public fallback", async () => {
  const env = {
    ...configured,
    RESEND_API_KEY: "",
    CONTACT_FALLBACK_EMAIL: "help@example.test",
  };
  const result = await worker.fetch(
    new Request("https://comitas.tech/api/contact-config"),
    env,
  );
  const body = await result.json();
  assert.equal(body.available, false);
  assert.equal(body.siteKey, "");
  assert.equal(body.fallbackEmail, "help@example.test");
});
test("preview without a Resend key accepts only a verified test submission", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    assert.equal(
      String(url),
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    );
    return Response.json({ success: true });
  };
  try {
    const env = { CONTACT_RATE_LIMIT: configured.CONTACT_RATE_LIMIT };
    const response = await worker.fetch(request(preview), env);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true, testMode: true });
    const invalid = await worker.fetch(
      request(preview, "/api/contact", { ...data, token: "invalid" }),
      env,
    );
    assert.equal(invalid.status, 400);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("configured production validates Turnstile and requests both emails", async () => {
  const originalFetch = globalThis.fetch;
  const messages = [];
  globalThis.fetch = async (url, options) => {
    if (String(url).includes("siteverify")) {
      return Response.json({ success: true, hostname: "comitas.tech" });
    }
    assert.equal(String(url), "https://api.resend.com/emails");
    messages.push(JSON.parse(options.body));
    return Response.json({ id: "example" });
  };
  try {
    const response = await worker.fetch(
      request("https://comitas.tech"),
      configured,
    );
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      ok: true,
      confirmationSent: true,
    });
    assert.equal(messages.length, 2);
    assert.equal(messages[0].reply_to, data.email);
    assert.deepEqual(messages[1].to, [data.email]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("localhost uses the test widget even with a production site key configured", async () => {
  const env = { TURNSTILE_SITE_KEY: "example-production-site-key" };
  const result = await worker.fetch(
    new Request("http://localhost:8787/api/contact-config"),
    env,
  );
  const config = await result.json();
  assert.equal(config.available, true);
  assert.equal(config.siteKey, "1x00000000000000000000AA");
});
