import type { Box, Edge, Node, Owner } from "@/components/Diagram";

// 首頁的系統入口：第一個是首屏的大圖，再來兩個有圖，其餘只列文字。順序也是系統頁「上一個、下一個」的順序。
type Mini = { nodes: Node[]; edges: Edge[] };
export type Work = { slug: string; name: string; line: string; role: string; mini: Mini };

// 入口用的小圖：3 欄 2 列
const b = (c: number, r: number): Box => [2 + c * 191, 2 + r * 98, 144, 56];
const n = (id: string, own: Owner, t: string, c: number, r: number): Node => ({ id, own, t, d: b(c, r), m: b(c, r) });
const e = (from: string, to: string, a: "l" | "r" | "t" | "b" = "r", z: "l" | "r" | "t" | "b" = "l"): Edge =>
  ({ from, to, d: { at: [a, z] }, m: { at: [a, z] } });

export const works: Work[] = [
  {
    slug: "ai-knowledge-base",
    name: "部門的 AI agent 平台",
    line: "同事和 AI 能查公司的文件和程式碼，AI 也能查問題、開單、照流程做事。要動正式環境的事，交給人核准。",
    role: "架設、營運和主要開發，2026 年 10 月起",
    mini: {
      nodes: [n("a", "tool", "同事", 0, 0), n("b", "ai", "統一入口", 1, 0), n("c", "ai", "AI agent", 2, 0), n("d", "aifirst", "知識庫", 1, 1), n("f", "aifirst", "核准關卡", 2, 1)],
      edges: [e("a", "b"), e("b", "c"), e("b", "d", "b", "t"), e("c", "f", "b", "t")],
    },
  },
  {
    slug: "legacy-upgrade",
    name: "舊系統升級",
    line: "18 萬行後端交給 AI 升級。難的不是寫，是確認它真的做完。",
    role: "交辦，要求檢查全過才算完成，2026 年 11 月起，目前只到測試環境",
    mini: {
      nodes: [n("a", "me", "交辦", 0, 0), n("b", "ai", "AI 改寫", 1, 0), n("c", "rule", "自動檢查", 2, 0), n("d", "rule", "沒過退回", 1, 1)],
      edges: [e("a", "b"), e("b", "c"), e("c", "d", "b", "r"), e("d", "b", "t", "b")],
    },
  },
  {
    slug: "cloud-migration",
    name: "雲端搬遷與上線流程",
    line: "環境改用程式碼定義，核准後才生效。搬遷期間，新舊兩邊都能繼續出版本。",
    role: "執行主力，2026 年 6 月至 12 月",
    mini: {
      nodes: [n("a", "mate", "程式碼", 0, 0), n("b", "mate", "新管線", 1, 0), n("c", "joint", "新環境", 2, 0), n("f", "me", "舊管線", 1, 1), n("g", "tool", "舊環境", 2, 1)],
      edges: [e("a", "b"), e("b", "c"), e("a", "f", "b", "l"), e("f", "g")],
    },
  },
  {
    slug: "order-rebalancing",
    name: "訂單重平衡系統",
    line: "每天算出每筆需求該從哪個供應點調、調多少，再一路追到審批、下單和放行。",
    role: "後端主要開發，2024 年全年",
    mini: {
      nodes: [n("a", "tool", "來源資料", 0, 0), n("b", "joint", "每日計算", 0, 1), n("c", "me", "後端", 1, 1), n("f", "joint", "AI 建議", 2, 0), n("g", "mate", "前端", 2, 1)],
      edges: [e("a", "b", "b", "t"), e("b", "c"), e("c", "f"), e("c", "g")],
    },
  },
  {
    slug: "warehouse-simulator",
    name: "倉儲物流模擬工具",
    line: "用一句話問每個站點、每個時段要排幾個人，再由求解器算出來。",
    role: "起頭、寫求解器，2025 年 7 月至 9 月，只到測試環境",
    mini: {
      nodes: [n("a", "mate", "聊天頁面", 0, 0), n("b", "tool", "AI 平台", 1, 0), n("c", "me", "求解器", 2, 0), n("d", "me", "資料快取", 1, 1), n("f", "me", "結果圖表", 2, 1)],
      edges: [e("a", "b"), e("b", "c"), { from: "d", to: "c", d: { at: ["r", "l"], to: 12 }, m: { at: ["r", "l"], to: 12 } }, e("c", "f", "b", "t")],
    },
  },
];

// 個人作品，和上面的系統同一種資料、同一種頁面。順序也是頁尾「上一個、下一個」的順序。
export const personal: Work[] = [
  {
    slug: "haozhuyi",
    name: "好煮意",
    line: "勾選冰箱裡的食材，馬上知道今天能煮什麼、還缺哪幾樣。",
    role: "一個人做的 iOS App，2026 年 11 月起，準備上架",
    mini: {
      nodes: [n("a", "withai", "App", 0, 0), n("b", "withai", "後端", 1, 0), n("c", "tool", "AI 模型", 2, 0), n("d", "withai", "推薦", 1, 1), n("f", "tool", "資料庫", 2, 1)],
      edges: [e("a", "b"), e("b", "c"), e("a", "d", "b", "l"), e("b", "d", "b", "t"), e("d", "f")],
    },
  },
  {
    slug: "skill-dock",
    name: "Skill Dock",
    line: "把 AI 寫程式工具的技能收在一起，選一下就放進正確的資料夾。",
    role: "VS Code 擴充套件，2026 年 2 月上架",
    mini: {
      nodes: [n("a", "tool", "GitHub", 0, 0), n("b", "withai", "市集", 1, 0), n("c", "withai", "技能庫", 2, 0), n("d", "withai", "放進專案", 2, 1), n("f", "tool", "AI 工具", 1, 1)],
      edges: [e("a", "b"), e("b", "c"), e("c", "d", "b", "t"), e("d", "f", "l", "r")],
    },
  },
  {
    slug: "ai-video-studio",
    name: "AI 影片工作室",
    line: "從分鏡做到成片，借來的雲端 GPU 用完一定會關。",
    role: "自用工具，2026 年 12 月起",
    mini: {
      nodes: [n("a", "withai", "分鏡", 0, 0), n("b", "tool", "雲端 GPU", 1, 0), n("c", "withai", "成片", 2, 0), n("d", "withai", "看門程式", 1, 1)],
      edges: [e("a", "b"), e("b", "c"), e("d", "b", "t", "b")],
    },
  },
];

/** 首頁個人作品的開頭，和下面只用文字列出的兩個 */
export const personalIntro = "下班後做的。多半和 AI 一起寫，要做什麼、怎麼取捨由我決定。";
export const smaller = [
  {
    name: "xlex",
    text: "AI 寫程式工具會下指令，卻打不開 Excel。xlex 是用 Rust 寫的命令列工具，讓它們直接讀寫 .xlsx。要改很多格時，先在副本上改完，最後再一次存回原檔。",
    links: [{ label: "GitHub", href: "https://github.com/yen0304/xlex" }, { label: "npm", href: "https://www.npmjs.com/package/xlex" }],
  },
  {
    name: "nestjs-starter-kit",
    text: "NestJS 後端範本，附五個常見的資料設計範例。",
    links: [{ label: "GitHub", href: "https://github.com/yen0304/nestjs-starter-kit" }],
  },
];
