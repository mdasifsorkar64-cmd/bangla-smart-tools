import { getAdminIdentity, json } from "../../_lib/access.js";

export async function onRequestGet({ request, env }) {
  const admin = await getAdminIdentity(request, env);
  if (!admin) return json({ ok: false, error: "অ্যাডমিন হিসেবে লগইন করুন।" }, 401);
  if (!env.ANALYTICS_DB) return json({ ok: false, error: "Analytics database সংযুক্ত নেই।" }, 503);

  try {
    const [summary, topTools, devices, countries] = await Promise.all([
      env.ANALYTICS_DB.prepare(`
        SELECT
          COUNT(*) AS total_events,
          COUNT(DISTINCT visitor_id) AS unique_visitors,
          SUM(CASE WHEN event_type = 'page_view' THEN 1 ELSE 0 END) AS page_views,
          SUM(CASE WHEN event_type = 'tool_open' THEN 1 ELSE 0 END) AS tool_opens,
          SUM(CASE WHEN event_type = 'tool_download' THEN 1 ELSE 0 END) AS downloads,
          SUM(CASE WHEN event_type = 'download_failed' THEN 1 ELSE 0 END) AS download_failures
        FROM analytics_events
      `).first(),
      env.ANALYTICS_DB.prepare(`
        SELECT tool_id, COUNT(*) AS total
        FROM analytics_events
        WHERE event_type = 'tool_open' AND tool_id IS NOT NULL
        GROUP BY tool_id
        ORDER BY total DESC
        LIMIT 10
      `).all(),
      env.ANALYTICS_DB.prepare(`
        SELECT COALESCE(device, 'unknown') AS device, COUNT(*) AS total
        FROM analytics_events
        GROUP BY device
        ORDER BY total DESC
      `).all(),
      env.ANALYTICS_DB.prepare(`
        SELECT COALESCE(country, 'unknown') AS country, COUNT(*) AS total
        FROM analytics_events
        GROUP BY country
        ORDER BY total DESC
        LIMIT 10
      `).all()
    ]);

    return json({
      ok: true,
      period: "all_time",
      summary: summary || {},
      top_tools: topTools.results || [],
      devices: devices.results || [],
      countries: countries.results || []
    });
  } catch {
    return json({ ok: false, error: "Analytics রিপোর্ট লোড করা যায়নি। ডাটাবেসের টেবিল ও সংযোগ পরীক্ষা করুন।" }, 500);
  }
}
