// 產生 sitemap.xml（給 Google 的網站地圖）。作品清單有變動時執行：node tools/sitemap.js
// 會讀取 index.html 的作品連結，並自動略過設為 noindex 的網站（例如醫院內部的平台）。
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const SITE = "https://chunyenlin.com/";

// 作品網站裡的其他頁面：有新的子頁時加在這裡
const extra = [
  "preface-beyond-mindfulness.html", "preface-blooming.html", "preface-adversity-joy.html",
  ...["cdr", "covid", "cranial", "detox", "gut", "heart", "hormones", "immune", "polyvagal", "selfheal"].map(p => `toxic-nathan/${p}.html`),
  "insomnia-oncall/pocket.html", "chronic-insomnia/guidelines.html", "sleep-8-factors/klinghardt.html"
];

(async () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const works = [...html.matchAll(/^\s+url: "([^"]+)"/gm)].map(m => new URL(m[1], SITE).href);
  const urls = [...new Set([SITE, ...works, ...extra.map(p => SITE + p)])].filter(u => u.startsWith(SITE));
  const keep = [];
  for (const u of urls) {
    const r = await fetch(u);
    if (!r.ok) throw new Error(`打不開（${r.status}）：${u}`);
    if (/<meta[^>]+name=["']robots["'][^>]*noindex/i.test(await r.text())) { console.log("略過 noindex：" + u); continue; }
    keep.push(u);
  }
  fs.writeFileSync(path.join(root, "sitemap.xml"),
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    keep.map(u => `  <url><loc>${u.replace(/&/g, "&amp;")}</loc></url>\n`).join("") + "</urlset>\n");
  console.log(`sitemap.xml：${keep.length} 頁`);
})().catch(e => { console.error(e.message); process.exit(1); });
