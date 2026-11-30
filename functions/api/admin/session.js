import { getAdminIdentity, verifyAdminPassword, createAdminCookie, clearAdminCookie, json } from "../../_lib/access.js";

export async function onRequestGet({ request, env }) {
  const admin = await getAdminIdentity(request, env);
  return json({ admin: !!admin, email: admin?.email || null, passwordConfigured: String(env.ADMIN_ACCESS_KEY || "").length >= 24 });
}
export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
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
