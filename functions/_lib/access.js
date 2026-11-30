const ADMIN_EMAIL = "mdasifsorkar64@gmail.com";
const COOKIE = "bst_admin_session";
const SESSION_SECONDS = 12 * 60 * 60;

function cookieValue(request, name) {
  const raw = request.headers.get("Cookie") || "";
  const item = raw.split(";").map(x => x.trim()).find(x => x.startsWith(name + "="));
  return item ? decodeURIComponent(item.slice(name.length + 1)) : "";
}
async function sign(secret, value) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value)));
  return btoa(String.fromCharCode(...sig)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");
}
async function same(a,b) {
  const aa = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(a))));
  const bb = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(b))));
  let diff = 0; for (let i=0;i<aa.length;i++) diff |= aa[i] ^ bb[i]; return diff === 0;
}
export async function verifyAdminPassword(candidate, env) {
  const secret = String(env.ADMIN_ACCESS_KEY || "");
  if (secret.length < 24 || typeof candidate !== "string" || candidate.length > 256) return false;
  return same(candidate, secret);
}
export async function createAdminCookie(env) {
  const exp = Math.floor(Date.now()/1000) + SESSION_SECONDS;
  const sig = await sign(String(env.ADMIN_ACCESS_KEY), "session:" + exp);
  return COOKIE + "=" + encodeURIComponent(exp + "." + sig) + "; Path=/; Max-Age=" + SESSION_SECONDS + "; HttpOnly; Secure; SameSite=Strict";
}
export function clearAdminCookie() {
  return COOKIE + "=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict";
}
export async function getAdminIdentity(request, env) {
  const secret = String(env.ADMIN_ACCESS_KEY || "");
  if (secret.length < 24) return null;
  const raw = cookieValue(request, COOKIE);
  const parts = raw.split(".");
  if (parts.length !== 2 || !/^\d{10}$/.test(parts[0])) return null;
  const exp = Number(parts[0]);
  if (exp <= Math.floor(Date.now()/1000) || exp > Math.floor(Date.now()/1000) + SESSION_SECONDS + 60) return null;
  const expected = await sign(secret, "session:" + exp);
  if (!(await same(parts[1], expected))) return null;
  return { email: ADMIN_EMAIL };
}
export function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff", ...extraHeaders }
  });
}
