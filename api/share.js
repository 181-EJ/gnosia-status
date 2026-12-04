const SITE_URL = "https://181-ej.github.io/gnosia-status/";

function decodePayload(encoded) {
  if (!encoded || encoded.length > 3000 || !/^[A-Za-z0-9_-]+$/.test(encoded)) return null;
  try {
    const base = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(base.padEnd(Math.ceil(base.length / 4) * 4, "="));
    const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
    const value = JSON.parse(new TextDecoder().decode(bytes));
    if (value?.v !== 1 || !Array.isArray(value.s) || value.s.length !== 6 ||
        !value.s.every(n => Number.isFinite(n) && n >= 0 && n <= 50)) return null;
    return value;
  } catch {
    return null;
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

export default function handler(req, res) {
  const url = new URL(req.url, "https://share.invalid");
  const encoded = url.searchParams.get("d") || "";
  const data = decodePayload(encoded);
  if (!data) {
    res.status(400).setHeader("Content-Type", "text/plain; charset=utf-8");
    return res.end("共有データが正しくありません。");
  }

  const labels = ["カリスマ", "直感", "ロジック", "かわいげ", "演技力", "ステルス"];
  const values = data.s.map(n => Math.round(n));
  const name = typeof data.p?.name === "string" ? data.p.name.slice(0, 20) : "";
  const title = name ? name + "さんの診断結果｜グノーシア ステータス診断" : "グノーシア ステータス診断｜診断結果";
  const description = labels.map((label, i) => label + " " + values[i]).join("・");
  const origin = "https://" + (req.headers["x-forwarded-host"] || req.headers.host);
  const candidate = url.searchParams.get("img") || "";
  let imageUrl = origin + "/api/og?d=" + encodeURIComponent(encoded);
  try { const u = new URL(candidate); if(u.protocol==="https:" && /^[a-z0-9]+\.public\.blob\.vercel-storage\.com$/i.test(u.hostname) && /^\/results\/[a-f0-9]{64}\.png$/.test(u.pathname) && !u.search && !u.hash) imageUrl=u.href; } catch {}
  const resultUrl = SITE_URL + "#result=" + encoded;
  const sharePageUrl = origin + "/api/share?d=" + encodeURIComponent(encoded) + (candidate ? "&img="+encodeURIComponent(candidate) : "");
  const html = `<!doctype html>
<html lang="ja"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:url" content="${escapeHtml(sharePageUrl)}">
<meta property="og:image" content="${escapeHtml(imageUrl)}">

<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(title)}">
<meta name="twitter:description" content="${escapeHtml(description)}">
<meta name="twitter:image" content="${escapeHtml(imageUrl)}">
</head><body>
<p>診断結果を表示しています。自動で移動しない場合は<a href="${escapeHtml(resultUrl)}">こちら</a>を押してください。</p>
<script>location.replace(${JSON.stringify(resultUrl)});</script>
</body></html>`;

  res.status(200);
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=86400, stale-while-revalidate=604800");
  return res.end(html);
}
