# অ্যাডমিন ও অ্যানালিটিক্স সেটআপ (বাংলা)

## 1. D1 analytics database

1. Cloudflare Dashboard → Workers & Pages → D1 → Create database.
2. নাম: `bangla-smart-tools-analytics`.
3. `database/analytics.sql`-এর SQL Console-এ চালান।
4. Pages project `bangla-smart-tools` → Settings → Bindings → Add → D1 database.
5. Variable name: `ANALYTICS_DB`; database: `bangla-smart-tools-analytics`।
6. Save করে নতুন Production deployment করুন।

## 2. বিনা খরচে পাসওয়ার্ড-সুরক্ষিত অ্যাডমিন

এই প্রকল্পে Cloudflare Zero Trust বা কার্ডের তথ্য প্রয়োজন নেই। অ্যাডমিন প্যানেলে প্রবেশের জন্য একটি দীর্ঘ, গোপন পাসওয়ার্ড ব্যবহার করা হয়।

1. Pages project `bangla-smart-tools` → Settings → Variables and secrets.
2. Production environment-এ **Add** চাপুন।
3. Type: **Secret** নির্বাচন করুন।
4. Name: `ADMIN_ACCESS_KEY`
5. Value: কমপক্ষে 24 অক্ষরের শক্তিশালী গোপন পাসওয়ার্ড দিন (40 অক্ষর বা বেশি ভালো)।
6. Save করুন এবং নতুন Production deployment সম্পন্ন হতে দিন।
7. Admin URL: `https://bangla-smart-tools.pages.dev/admin/`

লগইন সফল হলে 12 ঘণ্টার HttpOnly, Secure, SameSite=Strict cookie তৈরি হয়। অ্যাডমিনের analytics event গণনা করা হয় না। পাসওয়ার্ড কাউকে দেবেন না।

**গুরুত্বপূর্ণ সীমাবদ্ধতা:** এটি Google/Gmail OAuth পরিচয় যাচাই নয়। পাসওয়ার্ড যার কাছে থাকবে, সে অ্যাডমিনে প্রবেশ করতে পারবে। শুধু নির্দিষ্ট Gmail-এ প্রবেশ সীমাবদ্ধ করতে চাইলে পরে Cloudflare Access বা Google OAuth যুক্ত করতে হবে।

## 3. Analytics

- Public visitor-এর page_view, tool_open, tool_download, download_failed event বেনামিভাবে D1-এ রাখা হয়।
- নাম, ইমেইল বা IP সংরক্ষণ করা হয় না।
- Country ও device category এবং random visitor ID ব্যবহার হয়।
- D1 binding না থাকলে analytics endpoint কাজ করবে না।

## 4. বিজ্ঞাপন

বর্তমানে বিজ্ঞাপনের জায়গা placeholder; কোনো ad provider SDK সংযুক্ত নয়। বিজ্ঞাপন আয় বা rewarded-download flow এখনো সক্রিয় নয়।

## 5. অ্যাডমিন থেকে টুল পরিচালনা

অ্যাডমিন ড্যাশবোর্ডে টুল পরিচালনা চালু করতে একবার D1-এ নিচের SQL ফাইলটি চালান:

1. Cloudflare Dashboard → Workers & Pages → D1 → `bangla-smart-tools-analytics` → **Console** খুলুন।
2. GitHub-এর `database/managed-tools.sql` ফাইলের সম্পূর্ণ SQL কপি করে Console-এ চালান।
3. SQL সফল হলে Pages → Deployments থেকে সর্বশেষ Production deployment সফল হতে দিন।
4. `/admin/` খুলে লগইন করুন। **টুল পরিচালনা** অংশে ৮২টি টুল দেখা যাবে।

এখান থেকে নাম/বিবরণ/বিভাগ/আইকন সম্পাদনা, টুল লুকানো/আবার দেখানো, এবং তালিকা থেকে মুছে ফেলা যাবে। নতুন টুল যোগের জন্য ছয়টি প্রস্তুত অপারেশন আছে: অক্ষর গণনা, শব্দ গণনা, বড় হাতের অক্ষর, ছোট হাতের অক্ষর, দুটি সংখ্যা যোগ এবং শতকরা হিসাব।

মুছে ফেলা টুল তালিকা থেকে soft-delete হয়; একই Tool ID আবার ব্যবহার করা যাবে না। টুল লুকালে পরে আবার দেখানো যাবে।
