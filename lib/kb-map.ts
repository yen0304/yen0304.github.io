import type { Box } from "@/components/Diagram";
import type { MapData } from "@/components/SystemMap";
import { D, M, W } from "@/lib/grid";

// AI agent 平台的兩張圖。platformMap 是整體，首頁開頭和系統頁共用；kbMap 只講一份文件怎麼被查到。

// 手機版：主機外框上下各多留一點空間
const P = (c: number, r: number): Box => { const [x, y, w, h] = M(c, r); return [x, y + (r > 0 ? 24 : 0) + (r > 4 ? 18 : 0), w, h]; };

export const platformMap: MapData = {
  label: "部門的 AI agent 平台整體",
  note: "agent 執行環境本體是開源的。架設、接公司系統、權限和營運是我的範圍，其中設定和腳本很多由 AI 產出，我交辦和驗收。",
  lines: ["有人或 AI 在用", "背景更新"],
  frames: [{ id: "host", t: "部門主機，我架設營運，設定多由 AI 產出", d: [252, -22, 756, 540], m: [6, 134, 348, 516] }],
  nodes: [
    { id: "people", own: "tool", tag: "使用的人", t: "同事", sub: ["查資料", "交辦事情"], d: D(0, 0), m: P(0, 0) },
    { id: "repo", own: "ai", tag: "AI 產出，我驗收", t: "設定版本庫", sub: ["改好、提交", "再更新主機"], d: D(0, 3), m: P(1, 0) },
    { id: "gate", own: "ai", tag: "AI 產出，我驗收", t: "統一入口", sub: ["單一登入", "反向代理"], d: D(1, 0), m: P(0, 1) },
    { id: "ops", own: "ai", tag: "AI 產出，我驗收", t: "排程與監控", sub: ["每日重整知識庫", "看服務狀態"], d: D(1, 3), m: P(1, 1) },
    { id: "web", own: "aifirst", t: "網頁應用", sub: ["查文件、看工單", "審查和核准"], d: D(2, 0), m: P(0, 2) },
    { id: "agent", own: "ai", tag: "開源，我架設", t: "AI agent", sub: ["查問題、開單", "照流程做事"], d: D(2, 2), m: P(1, 2) },
    { id: "kb", own: "aifirst", t: "知識庫", sub: ["查文件和程式碼", "答案附出處"], d: D(3, 0), m: P(0, 3) },
    { id: "ok", own: "aifirst", t: "核准關卡", sub: ["預設只能讀", "要動就送人核准"], d: D(3, 3), m: P(1, 3) },
    { id: "llm", own: "me", t: "模型閘道", sub: ["金鑰輪替", "用量統計"], d: D(3, 1), m: P(0, 4) },
    { id: "model", own: "tool", t: "AI 模型", sub: ["外部服務"], d: D(4, 1), m: P(0, 5) },
    { id: "prod", own: "tool", t: "正式環境", sub: ["各個", "既有系統"], d: D(4, 3), m: P(1, 5) },
    { id: "src", own: "tool", t: "文件和程式碼", sub: ["散在各處", "的來源"], d: D(4, 0), m: P(0, 6) },
    { id: "ticket", own: "tool", t: "工單系統", sub: ["AI 用自己的", "身分開單"], d: D(4, 2), m: P(1, 6) },
  ],
  edges: [
    { from: "people", to: "gate", d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "gate", to: "web", d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "gate", to: "agent", d: { at: ["b", "l"] }, m: { at: ["r", "l"], bend: 180, to: -16 } },
    { from: "web", to: "kb", d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "agent", to: "kb", d: { at: ["t", "b"], bend: 128, to: -50 }, m: { at: ["l", "r"], bend: 180, fo: 16 } },
    { from: "src", to: "kb", bg: true, d: { at: ["l", "r"] }, m: { at: ["l", "l"], bend: 0 } },
    { from: "kb", to: "llm", d: { at: ["b", "t"] }, m: { at: ["b", "t"] } },
    { from: "llm", to: "model", d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "agent", to: "ticket", both: true, d: { at: ["r", "l"] }, m: { at: ["r", "r"], bend: 360 } },
    { from: "agent", to: "ok", d: { at: ["b", "l"] }, m: { at: ["b", "t"] } },
    { from: "ok", to: "prod", d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "repo", to: "host", bg: true, d: { at: ["r", "l"], to: 200 }, m: { at: ["b", "t"], to: 85 } },
  ],
  stepsTitle: "一件事交給 AI，會經過哪裡",
  steps: [
    { t: "從同一個入口進來", d: "登入一次，就能用各個網頁應用，也能把事情交給 AI。", n: ["people", "gate", "web", "agent"], e: ["people>gate", "gate>web", "gate>agent"] },
    { t: "先查公司的資料", d: "人和 AI 查的是同一個知識庫，文件和程式碼都在裡面。", n: ["agent", "web", "kb"], e: ["agent>kb", "web>kb"] },
    { t: "寫成單，交給負責人", d: "AI 用自己的身分開單，寫下現象、原因和建議修法。", n: ["ticket", "agent"], e: ["agent>ticket"] },
    { t: "要動手，先給人核准", d: "預設只能讀。低風險的才自動處理，其他要有人核准。", n: ["ok", "prod"], e: ["agent>ok", "ok>prod"] },
    { t: "主機照版本庫更新", d: "設定改在版本庫，提交後再更新主機。排程和監控在背景跑。", n: ["repo", "ops"], e: ["repo>host"] },
  ],
};

export const kbMap: MapData = {
  title: "知識庫：一份文件怎麼被查到",
  label: "知識庫的組成和資料流向",
  note: "10 月的第一版骨架由 AI 產生、我驗收，11 月起由我接手，過程中仍有 AI 協助。",
  nodes: [
    { id: "docs", own: "tool", t: "文件來源", sub: ["內部檔案、網站", "外部文件平台"], d: D(0, 0), m: M(0, 0) },
    { id: "scan", own: "aifirst", t: "定期掃描", sub: ["比對內容", "有沒有變"], d: D(1, 0), m: M(0, 1) },
    { id: "queue", own: "me", t: "待辦佇列", sub: ["PostgreSQL", "資料表"], d: D(2, 0), m: M(0, 2) },
    { id: "parse", own: "aifirst", t: "解析與切塊", sub: ["文字、圖片", "掃描頁 OCR"], d: D(3, 0), m: M(0, 3) },
    { id: "index", own: "me", t: "文件索引", sub: ["PostgreSQL", "＋pgvector"], d: D(3, 1), m: M(0, 4) },
    { id: "code", own: "tool", t: "公司程式碼", sub: ["版控平台"], d: D(0, 2), m: M(1, 2) },
    { id: "graph", own: "tool", t: "圖譜工具", sub: ["產生程式碼", "關聯圖"], d: D(1, 2), m: M(1, 3) },
    { id: "lookup", own: "me", t: "圖譜查詢層", sub: ["SQLite 索引", "切詞、排序"], d: D(2, 2), m: M(1, 4) },
    { id: "ask", own: "aifirst", t: "檢索與問答", sub: ["Python 服務", "全文＋向量"], d: D(3, 2), m: W(5) },
    { id: "gate", own: "me", t: "模型閘道", sub: ["金鑰輪替", "用量統計"], d: D(4, 1), m: M(0, 7) },
    { id: "model", own: "tool", t: "AI 模型", sub: ["外部服務"], d: D(4, 0), m: M(1, 7) },
    { id: "web", own: "aifirst", t: "網頁介面", sub: ["React", "同事在這裡查"], d: D(3, 3), m: M(0, 6) },
    { id: "agent", own: "ai", tag: "開源，我架設", t: "AI agent", sub: ["開源執行環境", "走 MCP 查詢"], d: D(4, 3), m: M(1, 6) },
  ],
  edges: [
    { from: "docs", to: "scan", bg: true, d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "scan", to: "queue", bg: true, d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "queue", to: "parse", bg: true, d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "parse", to: "index", bg: true, d: { at: ["b", "t"] }, m: { at: ["b", "t"] } },
    { from: "parse", to: "gate", bg: true, d: { at: ["r", "l"], to: -16 }, m: { at: ["l", "l"], bend: 5 } },
    { from: "code", to: "graph", bg: true, d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "graph", to: "lookup", bg: true, d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "ask", to: "lookup", d: { at: ["l", "r"] }, m: { at: ["t", "b"], fo: 85 } },
    { from: "ask", to: "index", d: { at: ["t", "b"] }, m: { at: ["t", "b"], fo: -85 } },
    { from: "ask", to: "gate", d: { at: ["r", "l"], to: 16 }, m: { at: ["l", "l"], bend: 5 } },
    { from: "gate", to: "model", d: { at: ["t", "b"] }, m: { at: ["r", "l"] } },
    { from: "web", to: "ask", both: true, d: { at: ["t", "b"] }, m: { at: ["t", "b"], to: -85 } },
    { from: "agent", to: "ask", both: true, d: { at: ["t", "r"], to: 26 }, m: { at: ["t", "b"], to: 85 } },
  ],
  stepsTitle: "一份文件從更新到被查到",
  steps: [
    { t: "先看內容有沒有變", d: "排程定期掃描來源，比對內容。沒變就只更新時間，不重做。", n: ["scan", "docs"], e: ["docs>scan"] },
    { t: "有變才排進佇列", d: "同一個來源同時只會有一筆待處理，重複的會被擋掉。", n: ["queue"], e: ["scan>queue"] },
    { t: "解析、切成小段", d: "有文字就直接讀，掃描頁做 OCR，圖片交給模型看。看過的結果會留著重用。", n: ["parse", "gate", "model"], e: ["queue>parse", "parse>gate", "gate>model"] },
    { t: "一次換上新索引", d: "新索引完成之前，大家查到的還是舊的，不會查到一半的內容。", n: ["index"], e: ["parse>index"] },
    { t: "同事或 AI 來問", d: "文件用全文和向量一起找，程式碼去查圖譜，看誰用到誰、改了會影響什麼。", n: ["ask", "web", "agent", "index", "lookup"], e: ["web>ask", "agent>ask", "ask>index", "ask>lookup"] },
    { t: "回答附上出處", d: "找到的段落和問題一起交給模型，答案附上來源。", n: ["gate", "model", "ask"], e: ["ask>gate", "gate>model"] },
  ],
};
