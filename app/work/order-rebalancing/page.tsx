import SystemMap, { type MapData } from "@/components/SystemMap";
import { Choice, Part, Trouble, WorkPage, workMeta } from "@/components/Work";
import { D, M, W } from "@/lib/grid";

const slug = "order-rebalancing";
export const metadata = workMeta(slug);

const map: MapData = {
  label: "訂單重平衡系統的組成和資料流向",
  note: "每日計算由同事起頭，後來一起改。AI 子服務由我起頭，之後由同事接手。",
  nodes: [
    { id: "src", own: "tool", t: "來源系統", sub: ["庫存、訂單", "收貨、在途"], d: D(0, 0), m: M(0, 0) },
    { id: "sync", own: "tool", tag: "外部工具", t: "同步工具", sub: ["整份複製", "只留最新"], d: D(1, 0), m: M(1, 0) },
    { id: "calc", own: "joint", t: "每日計算", sub: ["PostgreSQL", "預存程序"], d: D(2, 0), m: M(1, 1) },
    { id: "snap", own: "joint", t: "結果快照", sub: ["PostgreSQL", "算好才換上"], d: D(3, 0), m: M(1, 2) },
    { id: "up", own: "me", t: "Excel 匯入", sub: ["審批、下單", "取消原因"], d: D(2, 1), m: M(0, 2) },
    { id: "track", own: "me", t: "追蹤與查詢", sub: ["NestJS", "狀態分級、匯出"], d: D(3, 1), m: M(1, 3) },
    { id: "web", own: "mate", t: "網頁介面", sub: ["React", "我寫一部分"], d: D(4, 2), m: W(5) },
    { id: "sim", own: "me", t: "調撥與審批", sub: ["NestJS", "留下修改原因"], d: D(3, 2), m: M(1, 6) },
    { id: "ai", own: "joint", t: "AI 子服務", sub: ["Python、Flask", "候選組合"], d: D(2, 2), m: M(0, 6) },
    { id: "train", own: "joint", t: "每月重訓", sub: ["隨機森林", "預測批准機率"], d: D(1, 2), m: M(0, 7) },
    { id: "release", own: "me", t: "自動放行", sub: ["每天 07:00", "逐筆檢查"], d: D(4, 1), m: M(0, 3) },
    { id: "mail", own: "me", t: "通知", sub: ["每天 08:00", "寄給負責的人"], d: D(4, 0), m: M(0, 4) },
  ],
  edges: [
    { from: "src", to: "sync", bg: true, d: { at: ["r", "l"] }, m: { at: ["r", "l"] } },
    { from: "sync", to: "calc", bg: true, d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "calc", to: "snap", bg: true, d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "up", to: "calc", d: { at: ["t", "b"] }, m: { at: ["t", "l"] } },
    { from: "snap", to: "track", d: { at: ["b", "t"] }, m: { at: ["b", "t"] } },
    { from: "track", to: "web", d: { at: ["r", "l"], to: -20 }, m: { at: ["b", "t"], to: 85 } },
    { from: "track", to: "release", bg: true, d: { at: ["r", "l"] }, m: { at: ["l", "r"] } },
    { from: "track", to: "mail", bg: true, d: { at: ["r", "l"] }, m: { at: ["b", "r"], fo: -40 } },
    { from: "web", to: "sim", both: true, d: { at: ["l", "r"], fo: 20, to: 20 }, m: { at: ["b", "t"], fo: 85 } },
    { from: "sim", to: "ai", both: true, d: { at: ["l", "r"] }, m: { at: ["l", "r"] } },
    { from: "train", to: "ai", bg: true, d: { at: ["r", "l"] }, m: { at: ["t", "b"] } },
    { from: "sim", to: "track", d: { at: ["t", "b"] }, m: { at: ["r", "r"], bend: 354 } },
  ],
  stepsTitle: "一筆調撥怎麼走完",
  steps: [
    { t: "把資料複製進來", d: "同步工具把來源系統的資料整份複製進來，計算時不用再去問來源系統。", n: ["src", "sync"], e: ["src>sync"] },
    { t: "每天算一次", d: "算出每個料號在每個區域的庫存、未交量和在途，存成快照。畫面查快照，不即時重算。", n: ["calc", "snap", "track"], e: ["sync>calc", "calc>snap", "snap>track"] },
    { t: "使用者提出需求", d: "在調撥頁輸入區域、料號和數量，後端轉給 AI 子服務。", n: ["web", "sim"], e: ["web>sim"] },
    { t: "AI 給候選組合", d: "列出從哪個供應點調多少、運費、前置時間，以及被批准的機率。", n: ["ai", "train"], e: ["sim>ai", "train>ai"] },
    { t: "人決定，寫下原因", d: "使用者挑選、修改，並記下為什麼改。審批通過才進入追蹤。", n: ["sim", "track"], e: ["web>sim", "sim>track"] },
    { t: "自動放行和提醒", d: "早上七點放行該下單的，八點寄信提醒待核准、該放行和超期的項目。", n: ["release", "mail"], e: ["track>release", "track>mail"] },
  ],
};

export default function Page() {
  return (
    <WorkPage
      slug={slug}
      lead="每天把庫存、未交量和在途放在一起算，看每筆需求該從哪個供應點調多少，再追蹤到審批、下單、放行和履行。"
      facts={[
        ["給誰用", "負責料號的人、買家和主管"],
        ["我的角色", "後端主要開發，也寫一部分前端"],
        ["期間", "2023 年底開始，2024 年全年是主力，2025 年起由其他同事接手較多"],
        ["一起做的人", "一位同事主寫前端，計算程序由幾個人一起維護"],
        ["規模", "後端約 4.6 萬行 TypeScript，前端 12 個頁面"],
        ["現在", "正式環境使用中，主要由接手的同事維護"],
      ]}
    >
      <SystemMap map={map} />

      <Part title="為什麼這樣設計">
        <Choice
          title="計算留在資料庫，後端管流程"
          limit="每天的結果要從十幾張表合起來算。這一塊由同事起頭，我後來一起改。"
          options={[
            { t: "在後端程式裡算", d: "邏輯集中、好測試，但要先把大量資料搬進記憶體。" },
            { t: "在 PostgreSQL 裡算", d: "資料不用搬出來，後端只管查詢、上傳、排程和通知。", picked: true },
          ]}
          cost="邏輯分在兩個地方，改計算要跟著改資料庫版本，查問題也要兩邊都看。"
        />
        <Choice
          title="AI 只給建議，由人決定"
          limit="批准機率是用過去的審批結果訓練出來的，不能代替人負責。"
          options={[
            { t: "模型算完直接執行", d: "最快，但出錯時沒有人說得清楚為什麼。" },
            { t: "人挑選、修改，並留下原因", d: "事後查得到為什麼沒有照建議做。", picked: true },
          ]}
          cost="使用者還是要花時間看，也要填原因。"
        />
        <Choice
          title="兩條產品線共用一份程式"
          limit="兩條產品線的流程大致相同，但通知內容、匯出欄位和部分資料來源不一樣。"
          options={[
            { t: "各養一份程式", d: "互不影響，但每個修改都要做兩次。" },
            { t: "同一份程式，用設定切換", d: "同一個映像跑兩個服務，資料各自分開。", picked: true },
          ]}
          cost="差異要靠條件判斷，改一邊時容易漏看另一邊。"
        />
      </Part>

      <Part title="出錯時">
        <Trouble items={[
          { t: "計算到一半失敗", d: "快照最後一步才換上，使用者看到的還是上一次完整的結果。" },
          { t: "上傳後處理失敗", d: "原始資料和批次編號都留著，可以回頭查是哪一批、誰上傳的。" },
          { t: "自動放行有一筆不合格", d: "跳過那一筆、記下警告，其他照常放行，不整批退回。" },
          { t: "表格的欄位設定是空的", d: "服務直接停止啟動並記錄錯誤，不讓使用者打開一張空白的表。" },
        ]} />
      </Part>

      <Part title="結果">
        <p className="figure"><b>52</b> 次<span>2024 年正式環境上版，第一次在 4 月</span></p>
        <p>交接之後，2026 年仍有不同單位提出需求，系統持續在用、持續更新。</p>
      </Part>
    </WorkPage>
  );
}
