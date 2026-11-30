import { json } from "../_lib/access.js";

export async function onRequestGet({ env }) {
  if (!env.ANALYTICS_DB) return json({ error: "ডাটাবেস সংযুক্ত নেই" }, 503);
  try {
    const result = await env.ANALYTICS_DB.prepare(
      "SELECT id,cat,icon,name_bn,name_en,desc_bn,desc_en,hidden,deleted,is_custom,operation FROM managed_tools WHERE deleted=0 AND hidden=0 ORDER BY rowid"
    ).all();
    return json({ tools: result.results || [] }, 200, { "cache-control": "public, max-age=60" });
  } catch {
    return json({ error: "টুল তালিকা লোড করা যায়নি" }, 500);
  }
}
