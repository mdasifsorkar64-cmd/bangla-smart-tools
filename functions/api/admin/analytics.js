import { getAdminIdentity, json } from "../../_lib/access.js";

const validDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value || "") && !Number.isNaN(Date.parse(value + "T00:00:00Z")) && new Date(value + "T00:00:00Z").toISOString().slice(0, 10) === value;

export async function onRequestGet({ request, env }) {
  const admin = await getAdminIdentity(request, env);
  if (!admin) return json({ ok: false, error: "অ্যাডমিন হিসেবে লগইন করুন।" }, 401);
  if (!env.ANALYTICS_DB) return json({ ok: false, error: "Analytics database সংযুক্ত নেই।" }, 503);

  const url = new URL(request.url);
  const start = url.searchParams.get("start");
  const end = url.searchParams.get("end");
  if ((start && !validDate(start)) || (end && !validDate(end)) || (start && end && start > end)) {
    return json({ ok: false, error: "তারিখের পরিসর সঠিক নয়।" }, 400);
  }
  const clauses = [];
  const values = [];
  if (start) { clauses.push("date(created_at) >= date(?)"); values.push(start); }
  if (end) { clauses.push("date(created_at) <= date(?)"); values.push(end); }
  const where = clauses.length ? "WHERE " + clauses.join(" AND ") : "";

  try {
    const [summary, topTools, devices, countries, daily] = await Promise.all([
      env.ANALYTICS_DB.prepare(`
        SELECT
          COUNT(*) AS total_events,
          COUNT(DISTINCT visitor_id) AS unique_visitors,
          SUM(CASE WHEN event_type = 'page_view' THEN 1 ELSE 0 END) AS page_views,
          SUM(CASE WHEN event_type = 'tool_open' THEN 1 ELSE 0 END) AS tool_opens,
          SUM(CASE WHEN event_type = 'tool_download' THEN 1 ELSE 0 END) AS downloads,
          SUM(CASE WHEN event_type = 'download_failed' THEN 1 ELSE 0 END) AS download_failures
        FROM analytics_events
        ${where}
      `).bind(...values).first(),
      env.ANALYTICS_DB.prepare(`
        SELECT tool_id, COUNT(*) AS total FROM analytics_events
        ${where ? where + " AND" : "WHERE"} event_type = 'tool_open' AND tool_id IS NOT NULL
        GROUP BY tool_id ORDER BY total DESC LIMIT 10
      `).bind(...values).all(),
      env.ANALYTICS_DB.prepare(`
        SELECT COALESCE(device, 'unknown') AS device, COUNT(*) AS total
        FROM analytics_events ${where}
        GROUP BY device ORDER BY total DESC
      `).bind(...values).all(),
      env.ANALYTICS_DB.prepare(`
        SELECT COALESCE(country, 'unknown') AS country, COUNT(*) AS total
        FROM analytics_events ${where}
        GROUP BY country ORDER BY total DESC LIMIT 10
      `).bind(...values).all(),
      env.ANALYTICS_DB.prepare(`
        SELECT date(created_at) AS day, COUNT(*) AS total
        FROM analytics_events ${where}
        GROUP BY date(created_at) ORDER BY day DESC LIMIT 30
      `).bind(...values).all()
    ]);

    return json({
      ok: true,
      period: start || end ? { start: start || null, end: end || null } : "all_time",
      summary: summary || {},
      top_tools: topTools.results || [],
      devices: devices.results || [],
      countries: countries.results || [],
      daily: (daily.results || []).reverse()
    });
  } catch {
    return json({ ok: false, error: "Analytics রিপোর্ট লোড করা যায়নি। ডাটাবেসের টেবিল ও সংযোগ পরীক্ষা করুন।" }, 500);
  }
}
