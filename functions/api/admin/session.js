import { getAdminIdentity, verifyAdminPassword, createAdminCookie, clearAdminCookie, json } from "../../_lib/access.js";

export async function onRequestGet({ request, env }) {
  const admin = await getAdminIdentity(request, env);
  return json({ admin: !!admin, email: admin?.email || null, passwordConfigured: String(env.ADMIN_ACCESS_KEY || "").length >= 24 });
}
export async function onRequestPost({ request, env }) {
  try {
    const contentType = request.headers.get("content-type") || "";
    if (!contentType.toLowerCase().includes("application/json")) {
      return json({ ok: false, error: "অনুরোধের ধরন সঠিক নয়।" }, 415);
    }
    const origin = request.headers.get("origin");
    if (origin && origin !== new URL(request.url).origin) {
      return json({ ok: false, error: "অনুমোদিত উৎস থেকে অনুরোধ করুন।" }, 403);
    }
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 1024) {
      return json({ ok: false, error: "অনুরোধটি অনেক বড়।" }, 413);
    }
    const body = JSON.parse(raw);
    if (!body || typeof body !== "object" || Array.isArray(body) || typeof body.password !== "string") {
      return json({ ok: false, error: "অনুরোধটি সঠিক নয়।" }, 400);
    }
    if (!await verifyAdminPassword(body.password, env)) {
      return json({ ok: false, error: "পাসওয়ার্ড সঠিক নয়।" }, 401, { "set-cookie": clearAdminCookie() });
    }
    return json({ ok: true, admin: true, email: "mdasifsorkar64@gmail.com" }, 200, { "set-cookie": await createAdminCookie(env) });
  } catch {
    return json({ ok: false, error: "অনুরোধটি সঠিক নয়।" }, 400);
  }
}
export async function onRequestDelete() {
  return json({ ok: true }, 200, { "set-cookie": clearAdminCookie() });
}
