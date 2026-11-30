# Bangla Smart Tools

A responsive Bengali and English toolbox with 130 browser-based calculators, date helpers, text utilities, converters and file tools.

## Tool categories

- **Additional simple tools:** compound interest, business break-even, savings goal, exam marks, volume conversion, reading time, line numbering, blank-line cleanup, word frequency and invoice total calculation.
- **Calculators:** age, percentage, discount, loan EMI, BMI, simple and compound interest, average, sum, ratio, profit/loss, tax, bill split/tip, fuel cost, BMR estimate, EMI comparison, percentage change, VAT extraction and electricity cost estimate.
- **Date tools:** date difference, add/subtract days, leap-year check, weekday finder and countdown.
- **Text tools:** word and character counter, case converter, JSON formatter, URL and Base64 encode/decode, duplicate-line remover, line sorter, reverse text, URL slug, find/replace, character frequency, Morse code, text cleaner.
- **Bangladesh, career, education and business:** taka amount in Bengali words, Bengali-English digit conversion, zakat estimate, CV text builder, cover letter draft, study timetable, sales receipt, daily shop ledger.
- **Website tools:** URL structure inspection, SEO meta tag generator and robots.txt generator.
- **Social text tools:** hashtag generator and social bio character checker.
- **Utilities and converters:** password generator and basic strength check, UUID, random number, length, temperature, weight, area, speed, data-size, time, number-base, Roman numeral, URL encode/decode, HTML entity encode/decode, CSV to JSON, random name picker, QR code generator, image compressor/resizer and PDF merge/page extraction.

## Search visibility

- All 130 tools have dedicated readable URLs under `/tools/<tool-id>/`.
- Tool-specific titles, descriptions and canonical URLs are set when each route loads.
- `sitemap.xml` lists the homepage, information pages and all 130 tool URLs.
- Search indexing and ranking are controlled by search engines and are not guaranteed.

- New additions: overtime pay, commission, profit margin/markup, daily/hourly salary, text comparison, email and phone extraction, duplicate-word removal, character-limit checking and HEX-to-RGB conversion.

## Additional non-calculator tools

- WhatsApp links, email drafts and signatures, leave and complaint letters, meeting agendas and minutes.
- Checklists, bullet lists, shuffled lists, random team splitting, username ideas, random color palettes and CSS gradients.
- Product descriptions, YouTube descriptions, social bios, CV objectives, event invitations and announcements.
- These additions use built-in browser JavaScript only; no new server, API, or external library is required.

## Features

- Bengali and English interface
- Light and dark themes
- Search and category filters
- Responsive mobile-first layout
- About, privacy and 404 pages
- Web app manifest, favicon and security headers
- Image processing runs in the browser; QR generation uses a locally hosted library. PDF processing loads its required library on demand from a CDN and needs an internet connection. Image processing runs locally in the browser. Files are processed locally in the browser and are not uploaded to this site.

## Local development

This is a static site. Open index.html in a browser or serve the repository root with any static HTTP server.

## Deployment to Cloudflare Pages

1. Create a new Cloudflare Pages project connected to this repository.
2. Production branch: main.
3. Build command: leave empty.
4. Build output directory: /.
5. Deploy and test the generated pages.dev URL before announcing the site publicly.

Do not connect this repository to or replace any unrelated production project.

## Privacy

Most tools process inputs locally in the browser. The Analytics endpoint stores event type, random visitor ID, tool ID where applicable, approximate device type, country code and event timestamp; it does not intentionally store IP addresses or user-entered tool content. PDF processing may load a third-party library from a CDN. See [Privacy Policy](https://bangla-smart-tools.pages.dev/privacy.html) for details.

## Quality checks

GitHub Actions runs scripts/check-tools.mjs on pushes and pull requests to verify the tool catalogue, required site files and inline JavaScript syntax.

Repository: https://github.com/mdasifsorkar64-cmd/bangla-smart-tools
