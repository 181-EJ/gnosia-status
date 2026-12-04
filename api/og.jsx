import { ImageResponse } from "@vercel/og";

export const config = { runtime: "edge" };

const LABELS = ["カリスマ", "直感", "ロジック", "かわいげ", "演技力", "ステルス"];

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

export default async function handler(req) {
  const url = new URL(req.url);
  const data = decodePayload(url.searchParams.get("d") || "");
  if (!data) return new Response("Invalid result data", { status: 400 });

  const values = data.s.map(n => Math.round(n));
  const name = typeof data.p?.name === "string" ? data.p.name.slice(0, 20) : "";
  const accent = /^#[0-9a-fA-F]{6}$/.test(data.p?.color || "") ? data.p.color : "#83BCB6";
  const cx = 300, cy = 220, radius = 125;
  const points = values.map((value, i) => {
    const angle = -Math.PI / 2 + i * Math.PI / 3;
    const r = radius * value / 50;
    return (cx + Math.cos(angle) * r).toFixed(1) + "," + (cy + Math.sin(angle) * r).toFixed(1);
  }).join(" ");
  const axis = Array.from({ length: 6 }, (_, i) => {
    const angle = -Math.PI / 2 + i * Math.PI / 3;
    return { x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius };
  });
  const rings = [10, 20, 30, 40, 50];

  return new ImageResponse(
    <div style={{
      width: "1200px", height: "630px", display: "flex", position: "relative",
      background: "#347f89", color: "#183f46", padding: "34px",
      fontFamily: "sans-serif"
    }}>
      <div style={{
        width: "100%", height: "100%", display: "flex", flexDirection: "column",
        background: "#f4fafa", border: "5px solid #ffffff", padding: "30px 42px",
        boxSizing: "border-box"
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 28, fontWeight: 700, color: "#28616a" }}>乗員データ　／　グノーシア ステータス診断</div>
          <div style={{ display: "flex", background: accent, padding: "8px 18px", fontSize: 18 }}>診断結果</div>
        </div>
        <div style={{ display: "flex", flex: 1, alignItems: "center", marginTop: 8 }}>
          <div style={{ width: 430, display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <div style={{ fontSize: 24, color: "#548087", marginBottom: 12 }}>6つの能力傾向</div>
            <div style={{ fontSize: 54, fontWeight: 700, lineHeight: 1.2, marginBottom: 18 }}>{name || "あなたの診断結果"}</div>
            {values.map((value, i) => (
              <div key={LABELS[i]} style={{ display: "flex", alignItems: "center", marginBottom: 10, fontSize: 20 }}>
                <div style={{ width: 112, display: "flex" }}>{LABELS[i]}</div>
                <div style={{ width: 190, height: 13, display: "flex", background: "#dce9e9", marginRight: 12 }}>
                  <div style={{ width: (value / 50 * 190) + "px", height: 13, display: "flex", background: accent }} />
                </div>
                <div style={{ width: 32, display: "flex", justifyContent: "flex-end", fontWeight: 700 }}>{value}</div>
              </div>
            ))}
          </div>
          <div style={{ width: 600, height: 450, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
            <svg width="600" height="450" viewBox="0 0 600 450">
              {rings.map(level => {
                const r = radius * level / 50;
                const pts = Array.from({ length: 6 }, (_, i) => {
                  const a = -Math.PI / 2 + i * Math.PI / 3;
                  return (cx + Math.cos(a) * r) + "," + (cy + Math.sin(a) * r);
                }).join(" ");
                return <polygon key={level} points={pts} fill="none" stroke="#b9d0d1" strokeWidth="1.5" />;
              })}
              {axis.map((p, i) => <line key={i} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="#b9d0d1" strokeWidth="1.5" />)}
              <polygon points={points} fill="#e8708f" fillOpacity="0.35" stroke="#d95e7f" strokeWidth="5" />
              {axis.map((p, i) => <text key={i} x={cx + Math.cos(-Math.PI / 2 + i * Math.PI / 3) * 175} y={cy + Math.sin(-Math.PI / 2 + i * Math.PI / 3) * 175 + 7} textAnchor="middle" fontSize="20" fill="#25454d">{LABELS[i]}</text>)}
            </svg>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", fontSize: 16, color: "#66858a" }}>結果の詳細は共有リンクから確認できます</div>
      </div>
    </div>,
    { width: 1200, height: 630 }
  );
}
