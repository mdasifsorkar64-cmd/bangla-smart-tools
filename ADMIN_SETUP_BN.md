# অ্যাডমিন ও অ্যানালিটিক্স সেটআপ (বাংলা)

এই ফিচারগুলো চালু করতে Cloudflare-এ একবার সেটআপ করতে হবে। শুধু GitHub-এ কোড থাকলেই ব্যক্তিগত অ্যাডমিন অ্যাক্সেস বা ডেটাবেস তৈরি হয় না।

## 1. D1 analytics database

1. Cloudflare Dashboard → Workers & Pages → D1 SQL Database → Create database.
2. নাম দিন: `bangla-smart-tools-analytics`.
3. Database-এর SQL Console খুলুন।
4. এই রিপোজিটরির `database/analytics.sql` ফাইলের সম্পূর্ণ SQL চালান।
5. Workers & Pages → `bangla-smart-tools` Pages project → Settings → Bindings → Add → D1 database.
6. Variable name দিন `ANALYTICS_DB`, তৈরি করা database নির্বাচন করুন, Save করুন।
7. Production deployment আবার চালু করুন।

## 2. Cloudflare Access দিয়ে নির্দিষ্ট Gmail অনুমোদন

1. Cloudflare Zero Trust → Access → Applications → Add an application → Self-hosted.
2. Admin page-এর জন্য hostname `bangla-smart-tools.pages.dev`, path `/admin*` দিন।
3. Policy: Action = Allow; Include = Emails; email = `mdasifsorkar64@gmail.com`.
4. Google login identity provider ব্যবহার করুন। Google provider আগে configure না থাকলে Zero Trust-এর Login methods থেকে সেটি যোগ করুন।
5. একইভাবে দ্বিতীয় Self-hosted application তৈরি করুন:
   - hostname: `bangla-smart-tools.pages.dev`
   - path: `/api/admin/*`
   - একই Allow policy এবং একই নির্দিষ্ট Gmail।
6. দুই application-এর Overview থেকে Audience (AUD) tag কপি করুন।

## 3. Pages environment variables

Pages project → Settings → Variables and secrets → Production variables-এ যোগ করুন:

- `CF_ACCESS_TEAM_DOMAIN`: তোমার Cloudflare Access team domain, যেমন `your-team.cloudflareaccess.com` (https ছাড়া)।
- `CF_ACCESS_AUD`: দুই Access application-এর AUD tag, কমা দিয়ে আলাদা করে লিখুন।

Save করে নতুন deployment করুন।

## 4. ব্যবহার

- Admin URL: `https://bangla-smart-tools.pages.dev/admin/`
- Admin session যাচাই না হলে প্যানেল ডেটা দেখাবে না।
- Public site-এ admin session পাওয়া গেলে বিজ্ঞাপন slot লুকানো হবে।
- Anonymous analytics-এ visitor-এর নাম, Gmail বা IP সংরক্ষণ করা হয় না; random visitor ID, tool ID, event, country code ও device category রাখা হয়।

## Notes

- Google Access policy-তে কেবল নির্দিষ্ট Gmail Allow করুন; অন্য কোনো broad Allow policy যোগ করবেন না।
- Admin ও API Access applications দুটোই তৈরি না হলে admin features সম্পূর্ণ সুরক্ষিতভাবে চালু হবে না।
- D1 binding না থাকলে analytics endpoint কাজ করবে না।
- Ads provider-এর real ad code এখনো যুক্ত হয়নি; বর্তমান website-এ ad placeholders রয়েছে।
