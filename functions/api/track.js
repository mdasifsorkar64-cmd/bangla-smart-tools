import { getAdminIdentity, json } from "../_lib/access.js";

const ALLOWED = new Set(["page_view", "tool_open", "tool_download", "download_failed"]);

export async function onRequestPost({ request, env }) {
  if (!env.ANALYTICS_DB) return json({ ok: false, error: "analytics database not configured" }, 503);

  try {
    const admin = await getAdminIdentity(request, env);
    if (admin) return json({ ok: true, ignored: true });

    const contentType = request.headers.get("content-type") || "";
    if (!contentType.toLowerCase().includes("application/json")) return json({ ok: false }, 415);
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 2048) return json({ ok: false }, 413);
    const body = JSON.parse(raw);
    const eventType = String(body.event || "");
    const visitorId = String(body.visitor_id || "");
    const toolId = body.tool_id ? String(body.tool_id).slice(0, 48) : null;
    if (!ALLOWED.has(eventType) || !/^[a-f0-9-]{16,64}$/i.test(visitorId)) return json({ ok: false }, 400);
    if (toolId && !/^[a-z0-9-]{1,48}$/i.test(toolId)) return json({ ok: false }, 400);

    const ua = request.headers.get("user-agent") || "";
    const device = /tablet|ipad/i.test(ua) ? "tablet" : /mobile|android|iphone/i.test(ua) ? "mobile" : "desktop";
    const country = (request.cf && request.cf.country) ? String(request.cf.country).slice(0, 2) : null;
    await env.ANALYTICS_DB.prepare(
      "INSERT INTO analytics_events (event_type, tool_id, visitor_id, country, device) VALUES (?, ?, ?, ?, ?)"
    ).bind(eventType, toolId, visitorId, country, device).run();
    return json({ ok: true });
  } catch {
    return json({ ok: false }, 400);
  }
}
