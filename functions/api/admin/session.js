import { getAdminIdentity, json } from "../../_lib/access.js";

export async function onRequestGet({ request, env }) {
  const admin = await getAdminIdentity(request, env);
  if (!admin) return json({ admin: false }, 401);
  return json({ admin: true, email: admin.email });
}
