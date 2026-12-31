"use client";
import { useRef, useState } from "react";
import Diagram, { Levels, type Edge, type Frame, type Lit, type Node } from "./Diagram";

export type Step = Lit & { t: string; d: string };
export type MapData = {
  /** 圖上方的標題，一頁有兩張圖時用 */
  title?: string; label: string; nodes: Node[]; edges: Edge[]; frames?: Frame[];
  stepsTitle: string; steps: Step[]; note?: string;
  /** 實線、虛線的意思，預設是即時和排程 */
  lines?: [string, string];
};

/** 架構圖加上關鍵流程：點一個步驟，圖上對應的位置會亮起來 */
export default function SystemMap({ map }: { map: MapData }) {
  const [step, setStep] = useState(-1);
  const box = useRef<HTMLElement>(null);
  const { steps, nodes } = map;
  const lit = steps[step];
  const badge: Record<string, string> = {};
  steps.forEach((s, i) => s.n.forEach((n) => { badge[n] = badge[n] ? `${badge[n]}·${i + 1}` : `${i + 1}`; }));

  const go = (i: number) => {
    setStep(i);
    if (i < 0) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(max-width: 1099px)").matches;
    const el = small ? box.current?.querySelector(`.dia-m [data-node="${steps[i].n[0]}"]`) : box.current?.querySelector(".flow ol");
    el?.scrollIntoView({ block: small ? "center" : "end", behavior: calm ? "auto" : "smooth" });
  };

  return (
    <section className="map" ref={box} aria-label={map.title ?? "架構圖"}>
      {map.title && <h2 className="map-title">{map.title}</h2>}
      <div className="map-key">
        <ul className="legend">
          <Levels nodes={nodes} />
          <li><svg viewBox="0 0 34 8" aria-hidden><path d="M0 4h34" /></svg>{map.lines?.[0] ?? "有人操作時才跑"}</li>
          <li><svg viewBox="0 0 34 8" aria-hidden><path d="M0 4h34" strokeDasharray="5 4" /></svg>{map.lines?.[1] ?? "排程或背景跑"}</li>
        </ul>
        {map.note && <p>{map.note}</p>}
      </div>
      {(["d", "m"] as const).map((k) => (
        <Diagram key={k} kind={k} label={map.label} nodes={nodes} edges={map.edges} frames={map.frames} lit={lit} badge={badge} />
      ))}
      <div className="flow">
        <h2>{map.stepsTitle}</h2>
        <p className="hint">點一個步驟，圖上對應的位置會標出來。方塊右上角的數字是步驟編號。</p>
        <ol style={{ "--n": steps.length } as React.CSSProperties}>
          {steps.map((s, i) => (
            <li key={s.t}>
              <button aria-pressed={i === step} onClick={() => go(i === step ? -1 : i)}>
                <i>{i + 1}</i>
                <b>{s.t}</b>
                <span>{s.d}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      {lit && (
        <div className="flowbar">
          <p aria-live="polite"><b>{step + 1}. {lit.t}</b> {lit.d}</p>
          <div>
            <button disabled={step === 0} onClick={() => go(step - 1)}>上一步</button>
            <button disabled={step === steps.length - 1} onClick={() => go(step + 1)}>下一步</button>
            <button onClick={() => go(-1)}>關閉</button>
          </div>
        </div>
      )}
    </section>
  );
}
