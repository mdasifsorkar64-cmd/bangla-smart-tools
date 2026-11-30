import { getAdminIdentity, json } from "../../_lib/access.js";

export async function onRequestGet({ request, env }) {
  const admin = await getAdminIdentity(request, env);
  if (!admin) return json({ error: "অনুমতি নেই" }, 401);
  if (!env.ANALYTICS_DB) return json({ error: "ANALYTICS_DB database binding সেট করা হয়নি" }, 503);

  try {
    const db = env.ANALYTICS_DB;
    const [all, today, popular, recent] = await Promise.all([
      db.prepare(`SELECT
        COUNT(CASE WHEN event_type='page_view' THEN 1 END) AS page_views,
        COUNT(DISTINCT CASE WHEN event_type='page_view' THEN visitor_id END) AS unique_visitors,
        COUNT(CASE WHEN event_type='tool_download' THEN 1 END) AS downloads,
        COUNT(CASE WHEN event_type='tool_open' THEN 1 END) AS tool_uses
        FROM analytics_events`).first(),
      db.prepare(`SELECT
        COUNT(DISTINCT CASE WHEN event_type='page_view' THEN visitor_id END) AS visitors,
        COUNT(CASE WHEN event_type='tool_download' THEN 1 END) AS downloads,
        COUNT(CASE WHEN event_type='tool_open' THEN 1 END) AS tool_uses
        FROM analytics_events WHERE date(created_at)=date('now')`).first(),
      db.prepare(`SELECT tool_id,
        SUM(CASE WHEN event_type='tool_open' THEN 1 ELSE 0 END) AS uses,
        SUM(CASE WHEN event_type='tool_download' THEN 1 ELSE 0 END) AS downloads
        FROM analytics_events WHERE tool_id IS NOT NULL
        GROUP BY tool_id ORDER BY uses DESC, downloads DESC LIMIT 20`).all(),
      db.prepare(`SELECT event_type, tool_id, country, device, created_at
        FROM analytics_events ORDER BY id DESC LIMIT 40`).all()
    ]);
    return json({
      totals: all || {},
      today: today || {},
      popular: popular.results || [],
      recent: recent.results || [],
      generated_at: new Date().toISOString()
    });
  } catch {
    return json({ error: "পরিসংখ্যান লোড করা যায়নি" }, 500);
  }
}
