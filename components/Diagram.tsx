// 架構圖：用資料描述方塊和連線，畫成真的 SVG 文字。桌機和手機各給一組位置。
export type Owner = "me" | "mate" | "ai" | "tool" | "joint" | "aifirst" | "rule" | "withai";
export type Side = "l" | "r" | "t" | "b";
export type Box = [x: number, y: number, w: number, h: number];
export type Node = { id: string; own: Owner; /** 蓋掉預設的歸屬字樣 */ tag?: string; t: string; sub?: string[]; d: Box; m: Box };
/** at：桌機的出入邊；mat：手機的出入邊。bend：同側繞線時走到哪個座標。fo/to：出入口偏移 */
export type Route = { at: [Side, Side]; bend?: number; fo?: number; to?: number };
export type Edge = { from: string; to: string; bg?: boolean; both?: boolean; d: Route; m: Route };

export const ownerText: Record<Owner, string> = {
  me: "我做的", mate: "同事做的", ai: "AI 寫，我驗收", tool: "現成的", joint: "我和同事", aifirst: "AI 起稿，我接手", rule: "照我的要求加的", withai: "和 AI 一起",
};
type P = [number, number];

function port([x, y, w, h]: Box, s: Side, off = 0): P {
  if (s === "l") return [x, y + h / 2 + off];
  if (s === "r") return [x + w, y + h / 2 + off];
  if (s === "t") return [x + w / 2 + off, y];
  return [x + w / 2 + off, y + h];
}
function points(a: Box, b: Box, r: Route): P[] {
  const [s, e] = r.at, p = port(a, s, r.fo), q = port(b, e, r.to);
  const sh = s === "l" || s === "r", eh = e === "l" || e === "r";
  if (sh && eh) {
    if (p[1] === q[1]) return [p, q];
    const x = r.bend ?? (p[0] + q[0]) / 2;
    return [p, [x, p[1]], [x, q[1]], q];
  }
  if (!sh && !eh) {
    if (p[0] === q[0]) return [p, q];
    const y = r.bend ?? (p[1] + q[1]) / 2;
    return [p, [p[0], y], [q[0], y], q];
  }
  return sh ? [p, [q[0], p[1]], q] : [p, [p[0], q[1]], q];
}
function rounded(ps: P[]) {
  let d = `M${ps[0]}`;
  for (let i = 1; i < ps.length - 1; i++) {
    const [a, b, c] = [ps[i - 1], ps[i], ps[i + 1]];
    const la = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, lc = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
    const k = Math.min(5, la / 2, lc / 2);
    d += `L${b[0] - ((b[0] - a[0]) / la) * k},${b[1] - ((b[1] - a[1]) / la) * k}Q${b} ${b[0] + ((c[0] - b[0]) / lc) * k},${b[1] + ((c[1] - b[1]) / lc) * k}`;
  }
  return `${d}L${ps[ps.length - 1]}`;
}
function Head({ from, to }: { from: P; to: P }) {
  const a = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI;
  return <path className="head" d="M0 0L-9 -4V4z" transform={`translate(${to}) rotate(${a})`} />;
}

/** 誰做的，用實心程度分三級：實心是我、半實是我和別人（或 AI）、框線是現成或同事的 */
export const levels = ["solid", "half", "line"] as const;
export type Level = (typeof levels)[number];
export const levelOf: Record<Owner, Level> = {
  me: "solid", joint: "half", aifirst: "half", ai: "half", rule: "half", withai: "half", mate: "line", tool: "line",
};
export const levelText: Record<Level, string> = { solid: "我做的", half: "我和同事或 AI 一起", line: "同事做的或現成的" };

/** 外框：把放在同一個地方的方塊框起來，連線也可以指到框 */
export type Frame = { id: string; t: string; d: Box; m: Box };

export type Lit = { n: string[]; e: string[] };
type Props = {
  label: string; nodes: Node[]; edges: Edge[]; frames?: Frame[];
  kind: "d" | "m"; lit?: Lit; badge?: Record<string, string>; plain?: boolean;
};
export default function Diagram({ label, nodes, edges, frames = [], kind, lit, badge, plain }: Props) {
  const at = Object.fromEntries([...nodes, ...frames].map((n) => [n.id, n[kind]]));
  // 畫布大小照內容算，外緣才會和頁面的欄線對齊
  const lines = edges.map((e) => points(at[e.from], at[e.to], e[kind]));
  const xs = [...[...nodes, ...frames].flatMap((n) => [n[kind][0], n[kind][0] + n[kind][2]]), ...lines.flat().map((p) => p[0])];
  const ys = [...[...nodes, ...frames].flatMap((n) => [n[kind][1], n[kind][1] + n[kind][3]]), ...lines.flat().map((p) => p[1])];
  const x0 = Math.min(...xs) - 1, y0 = Math.min(...ys) - 1;
  const width = Math.max(...xs) + 1 - x0;
  const size = `${x0} ${y0} ${width} ${Math.max(...ys) + 1 - y0}`;
  return (
    <svg className={`dia dia-${kind}${lit ? " lit" : ""}`} viewBox={size} style={kind === "d" && !plain ? { maxWidth: width * 1.08 } : undefined} role="group" aria-label={label}>
      {frames.map((f) => {
        const [x, y, w, h] = f[kind];
        return (
          <g key={f.id} className="frame">
            <rect x={x} y={y} width={w} height={h} rx="3" />
            <text className="n-o" x={kind === "d" ? x + 24 : x + w - 12} y={y + (kind === "d" ? 25 : 21)} textAnchor={kind === "d" ? "start" : "end"}>{f.t}</text>
          </g>
        );
      })}
      {edges.map((e, i) => {
        const id = `${e.from}>${e.to}`, ps = lines[i];
        return (
          <g key={id} className={`edge${e.bg ? " bg" : ""}${lit?.e.includes(id) ? " on" : ""}`}>
            <path className="line" d={rounded(ps)} />
            <Head from={ps[ps.length - 2]} to={ps[ps.length - 1]} />
            {e.both && <Head from={ps[1]} to={ps[0]} />}
          </g>
        );
      })}
      {nodes.map((n) => {
        const [x, y, w, h] = n[kind];
        return (
          <g key={n.id} data-node={n.id} className={`node ${levelOf[n.own]}${lit?.n.includes(n.id) ? " on" : ""}`}>
            <rect x={x} y={y} width={w} height={h} rx="3" />
            {plain ? (
              <text className="n-t" x={x + w / 2} y={y + h / 2 + 6} textAnchor="middle">{n.t}</text>
            ) : (
              <>
                <text className="n-o" x={x + 14} y={y + 22}>{n.tag ?? ownerText[n.own]}</text>
                <text className="n-t" x={x + 14} y={y + 45}>{n.t}</text>
                {n.sub?.map((s, i) => <text className="n-s" key={s} x={x + 14} y={y + 66 + i * 18}>{s}</text>)}
                {badge?.[n.id] && <text className="n-b" x={x + w - 12} y={y + 22} textAnchor="end">{badge[n.id]}</text>}
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** 圖例裡「誰做的」那幾項 */
export function Levels({ nodes }: { nodes: Node[] }) {
  const alone = !nodes.some((n) => n.own === "mate");
  const half = nodes.some((n) => n.own === "withai") ? "和 AI 一起，方向和取捨由我決定" : levelText.half;
  return levels.filter((l) => nodes.some((n) => levelOf[n.own] === l)).map((l) => (
    <li key={l}><i className={l} />{l === "half" ? half : l === "line" && alone ? "現成的" : levelText[l]}</li>
  ));
}
