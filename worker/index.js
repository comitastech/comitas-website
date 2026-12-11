const TEST_SITE_KEY = "1x00000000000000000000AA";
const TEST_SECRET = "1x0000000000000000000000000000000AA";
const REQUIRED_CONTACT_CONFIG = [
  "RESEND_API_KEY",
  "CONTACT_TO_EMAIL",
  "CONTACT_FROM_EMAIL",
  "TURNSTILE_SITE_KEY",
  "TURNSTILE_SECRET_KEY",
];
const isTestHost = (hostname) =>
  hostname === "localhost" ||
  hostname === "127.0.0.1" ||
  hostname === "[::1]" ||
  /^[a-z0-9-]+-comitas-website\.joaovitorwoliveira\.workers\.dev$/.test(
    hostname,
  );
const missingConfig = (env) =>
  REQUIRED_CONTACT_CONFIG.filter(
    (name) => !env[name] || !String(env[name]).trim(),
  );
const reportMissing = (missing) =>
  console.error(`Contact configuration missing: ${missing.join(", ")}`);
const json = (data, status = 200) =>
  Response.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const testMode = isTestHost(url.hostname) && !env.RESEND_API_KEY;
    if (url.pathname === "/api/contact-config" && request.method === "GET") {
      const missing = testMode ? [] : missingConfig(env);
      if (missing.length) reportMissing(missing);
      const siteKey = missing.length
        ? ""
        : testMode
          ? TEST_SITE_KEY
          : env.TURNSTILE_SITE_KEY;
      return json({
        available: missing.length === 0,
        siteKey,
        fallbackEmail: env.CONTACT_FALLBACK_EMAIL || "",
      });
    }
    if (url.pathname !== "/api/contact") return env.ASSETS.fetch(request);
    if (request.method !== "POST") return json({ error: "method" }, 405);
    if (!testMode) {
      const missing = missingConfig(env);
      if (missing.length) {
        reportMissing(missing);
        return json({ error: "unavailable" }, 503);
      }
    }
    if (
      request.headers.get("origin") !== url.origin ||
      !request.headers.get("content-type")?.startsWith("application/json")
    )
      return json({ error: "request" }, 403);
    const ip = request.headers.get("CF-Connecting-IP");
    if (!ip || !env.CONTACT_RATE_LIMIT)
      return json({ error: "unavailable" }, 503);
    const { success: allowed } = await env.CONTACT_RATE_LIMIT.limit({
      key: ip,
    });
    if (!allowed) return json({ error: "rate" }, 429);
    if (Number(request.headers.get("content-length") || 0) > 12000)
      return json({ error: "request" }, 413);
    let body;
    try {
      const raw = await request.text();
      if (raw.length > 12000) return json({ error: "request" }, 413);
      body = JSON.parse(raw);
    } catch {
      return json({ error: "request" }, 400);
    }
    if (!body || typeof body !== "object" || body.website)
      return json({ error: "request" }, 400);
    const value = (key) =>
      typeof body[key] === "string" ? body[key].trim() : "";
    const name = value("name"),
      email = value("email"),
      company = value("company"),
      idea = value("idea"),
      token = value("token");
    if (
      !name ||
      name.length > 100 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 254 ||
      company.length > 100 ||
      idea.length < 20 ||
      idea.length > 2000 ||
      !token ||
      token.length > 2048 ||
      /[\r\n]/.test(name + email)
    )
      return json({ error: "validation" }, 400);
    const secret = testMode ? TEST_SECRET : env.TURNSTILE_SECRET_KEY;
    if (
      !secret ||
      (env.RESEND_API_KEY &&
        (secret.endsWith("0000000000000000000000000000000AA") ||
          !env.TURNSTILE_SITE_KEY ||
          /^(1x|2x|3x)00000000000000000000/.test(env.TURNSTILE_SITE_KEY)))
    )
      return json({ error: "unavailable" }, 503);
    if (secret === TEST_SECRET && token !== "XXXX.DUMMY.TOKEN.XXXX")
      return json({ error: "challenge" }, 400);
    let verification;
    try {
      const response = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          body: new URLSearchParams({ secret, response: token, remoteip: ip }),
        },
      );
      verification = await response.json();
    } catch {
      return json({ error: "challenge" }, 400);
    }
    if (
      !verification.success ||
      (secret !== TEST_SECRET && verification.hostname !== url.hostname)
    )
      return json({ error: "challenge" }, 400);
    if (testMode) {
      console.log("Contact test submission accepted; no email sent.");
      return json({ ok: true, testMode: true });
    }
    if (!env.CONTACT_FROM_EMAIL || !env.CONTACT_TO_EMAIL)
      return json({ error: "unavailable" }, 503);
    const summary = `Nome: ${name}\nE-mail: ${email}\nEmpresa: ${company || "Não informada"}\n\nIdeia:\n${idea}`;
    const send = async (message) =>
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(message),
      });
    try {
      const internal = await send({
        from: env.CONTACT_FROM_EMAIL,
        to: [env.CONTACT_TO_EMAIL],
        reply_to: email,
        subject: `Nova ideia de ${name}: ${idea.replace(/[\r\n]+/g, " ").slice(0, 70)}`,
        text: summary,
      });
      if (!internal.ok) return json({ error: "unavailable" }, 502);
      const confirmation = await send({
        from: env.CONTACT_FROM_EMAIL,
        to: [email],
        subject: "Recebemos sua ideia — Comitas",
        text: `Olá, ${name}!\n\nRecebemos sua mensagem e agradecemos por compartilhar sua ideia com a gente. Vamos responder em até 5 dias úteis.\n\n${summary}\n\nAté breve,\nComitas`,
      }).catch(() => null);
      if (!confirmation?.ok)
        console.error(
          "Contact confirmation email failed after internal delivery.",
        );
      return json({ ok: true, confirmationSent: Boolean(confirmation?.ok) });
    } catch {
      console.error("Contact email request failed.");
      return json({ error: "unavailable" }, 502);
    }
  },
};
