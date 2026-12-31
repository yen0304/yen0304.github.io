import type { Metadata } from "next";
import Link from "next/link";
import Diagram, { type Edge, type Node } from "./Diagram";
import { personal, works } from "@/lib/works";

export const workMeta = (slug: string): Metadata => {
  const w = [...works, ...personal].find((k) => k.slug === slug)!;
  return { title: w.name, description: w.line };
};

export function WorkPage({ slug, lead, facts, children }: {
  slug: string; lead: string; facts: [string, string][]; children: React.ReactNode;
}) {
  const group = works.some((k) => k.slug === slug) ? works : personal;
  const i = group.findIndex((k) => k.slug === slug), w = group[i];
  const prev = group[i - 1], next = group[i + 1];
  return (
    <article className={"work on-plate"}>
      <header className="work-top">
        <div>
          <Link className="up" href="/#works">回首頁</Link>
          <h1>{w.name}</h1>
          <p className="lead">{lead}</p>
        </div>
        <dl>{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </header>
      {children}
      <nav className="work-nav" aria-label={group === works ? "其他系統" : "其他作品"}>
        {prev ? <Link href={`/work/${prev.slug}/`}><small>上一個</small>{prev.name}</Link> : <span />}
        <Link href="/"><small>回到</small>首頁</Link>
        {next ? <Link href={`/work/${next.slug}/`}><small>下一個</small>{next.name}</Link> : <span />}
      </nav>
    </article>
  );
}

export function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="part"><h2>{title}</h2><div className="part-b">{children}</div></section>;
}

/** 一個設計決定：限制、每個選項、選了哪個、代價 */
export function Choice({ title, limit, options, cost, children }: {
  title: string; limit: string; options: { t: string; d: string; picked?: boolean }[]; cost: string; children?: React.ReactNode;
}) {
  return (
    <div className="choice">
      <h3>{title}</h3>
      <p>{limit}</p>
      <ul>
        {options.map((o) => (
          <li key={o.t} className={o.picked ? "picked" : ""}><b>{o.t}{o.picked && <em>選這個</em>}</b><span>{o.d}</span></li>
        ))}
      </ul>
      {children}
      <p><b>代價：</b>{cost}</p>
    </div>
  );
}

/** 前後或兩種做法的對照圖 */
export function Compare({ rows }: { rows: { name: string; good?: boolean; path: string[] }[] }) {
  return (
    <div className="compare">
      {rows.map((r) => (
        <div key={r.name} className={r.good ? "good" : ""}>
          <b>{r.name}</b>
          <ol>{r.path.map((p) => <li key={p}>{p}</li>)}</ol>
        </div>
      ))}
    </div>
  );
}

export function Trouble({ items }: { items: { t: string; d: string }[] }) {
  return <dl className="trouble">{items.map((k) => <div key={k.t}><dt>{k.t}</dt><dd>{k.d}</dd></div>)}</dl>;
}

/** 升級前後的兩張圖並排 */
export function Pair({ sides }: { sides: { name: string; title: string; nodes: Node[]; edges: Edge[] }[] }) {
  return (
    <div className="pair">
      {sides.map((s) => (
        <figure key={s.name}>
          <figcaption>{s.title}</figcaption>
          <Diagram kind="d" label={s.title} nodes={s.nodes} edges={s.edges} />
          <Diagram kind="m" label={s.title} nodes={s.nodes} edges={s.edges} />
        </figure>
      ))}
    </div>
  );
}
