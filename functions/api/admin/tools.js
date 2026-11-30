import { getAdminIdentity, json } from "../../_lib/access.js";

const operations = new Set(["text_length","word_count","uppercase","lowercase","sum","percentage"]);
const categories = new Set(["calc","text","date","utility"]);
const clean = (v, max=160) => typeof v === "string" ? v.trim().slice(0,max) : "";
function valid(data, creating=false) {
  const id=clean(data.id,40);
  if (creating && (!/^[a-z0-9-]{2,40}$/.test(id) || !data.operation || !operations.has(data.operation))) return null;
  const out={
    id, cat:clean(data.cat,12), icon:clean(data.icon,12),
    name_bn:clean(data.name_bn,80), name_en:clean(data.name_en,80),
    desc_bn:clean(data.desc_bn,180), desc_en:clean(data.desc_en,180)
  };
  if (!categories.has(out.cat) || !out.icon || !out.name_bn || !out.name_en || !out.desc_bn || !out.desc_en) return null;
  if (creating) out.operation=data.operation;
  return out;
}
async function authorized(ctx) {
  if (!await getAdminIdentity(ctx.request,ctx.env)) return json({error:"অনুমতি নেই"},401);
  if (!ctx.env.ANALYTICS_DB) return json({error:"ANALYTICS_DB সংযুক্ত নেই"},503);
  return null;
}
export async function onRequestGet(ctx) {
  const denied=await authorized(ctx); if(denied)return denied;
  try {
    const r=await ctx.env.ANALYTICS_DB.prepare("SELECT id,cat,icon,name_bn,name_en,desc_bn,desc_en,hidden,deleted,is_custom,operation FROM managed_tools ORDER BY is_custom DESC,name_bn").all();
    return json({tools:r.results||[]});
  } catch { return json({error:"টুল তালিকা পাওয়া যায়নি"},500); }
}
export async function onRequestPost(ctx) {
  const denied=await authorized(ctx); if(denied)return denied;
  try {
    const data=await ctx.request.json(), v=valid(data,true);
    if(!v)return json({error:"সব তথ্য সঠিকভাবে পূরণ করুন। সমর্থিত কাজ: text_length, word_count, uppercase, lowercase, sum, percentage"},400);
    await ctx.env.ANALYTICS_DB.prepare("INSERT INTO managed_tools (id,cat,icon,name_bn,name_en,desc_bn,desc_en,is_custom,operation) VALUES (?,?,?,?,?,?,?,1,?)")
      .bind(v.id,v.cat,v.icon,v.name_bn,v.name_en,v.desc_bn,v.desc_en,v.operation).run();
    return json({ok:true});
  } catch(e) { return json({error:String(e).includes("UNIQUE")?"এই Tool ID আগে থেকেই আছে।":"নতুন টুল যোগ করা যায়নি।"},400); }
}
export async function onRequestPut(ctx) {
  const denied=await authorized(ctx); if(denied)return denied;
  try {
    const data=await ctx.request.json(), v=valid(data,false);
    if(!v || !/^[a-z0-9-]{2,40}$/.test(v.id))return json({error:"তথ্য সঠিক নয়।"},400);
    const r=await ctx.env.ANALYTICS_DB.prepare("UPDATE managed_tools SET cat=?,icon=?,name_bn=?,name_en=?,desc_bn=?,desc_en=?,updated_at=datetime('now') WHERE id=? AND deleted=0")
      .bind(v.cat,v.icon,v.name_bn,v.name_en,v.desc_bn,v.desc_en,v.id).run();
    if(!r.meta?.changes)return json({error:"টুলটি পাওয়া যায়নি।"},404);
    return json({ok:true});
  } catch { return json({error:"টুল আপডেট করা যায়নি।"},400); }
}
export async function onRequestPatch(ctx) {
  const denied=await authorized(ctx); if(denied)return denied;
  try {
    const d=await ctx.request.json(), id=clean(d.id,40);
    if(!/^[a-z0-9-]{2,40}$/.test(id) || typeof d.hidden!=="boolean")return json({error:"তথ্য সঠিক নয়।"},400);
    const r=await ctx.env.ANALYTICS_DB.prepare("UPDATE managed_tools SET hidden=?,updated_at=datetime('now') WHERE id=? AND deleted=0").bind(d.hidden?1:0,id).run();
    if(!r.meta?.changes)return json({error:"টুলটি পাওয়া যায়নি।"},404);
    return json({ok:true});
  } catch { return json({error:"অবস্থা পরিবর্তন করা যায়নি।"},400); }
}
export async function onRequestDelete(ctx) {
  const denied=await authorized(ctx); if(denied)return denied;
  try {
    const d=await ctx.request.json(), id=clean(d.id,40);
    if(!/^[a-z0-9-]{2,40}$/.test(id))return json({error:"Tool ID সঠিক নয়।"},400);
    const r=await ctx.env.ANALYTICS_DB.prepare("UPDATE managed_tools SET deleted=1,hidden=1,updated_at=datetime('now') WHERE id=? AND deleted=0").bind(id).run();
    if(!r.meta?.changes)return json({error:"টুলটি পাওয়া যায়নি।"},404);
    return json({ok:true});
  } catch { return json({error:"টুল মুছে ফেলা যায়নি।"},400); }
}
