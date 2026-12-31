import SystemMap, { type MapData } from "@/components/SystemMap";
import { Choice, Part, Trouble, WorkPage, workMeta } from "@/components/Work";
import { D, M, W } from "@/lib/grid";

const slug = "warehouse-simulator";
export const metadata = workMeta(slug);

const map: MapData = {
  label: "倉儲物流模擬工具的組成和資料流向",
  nodes: [
    { id: "chat", own: "mate", t: "聊天頁面", sub: ["用一句話問", "人力怎麼排"], d: D(0, 0), m: M(0, 0) },
    { id: "talk", own: "mate", t: "對話後端", sub: ["存對話", "轉成任務"], d: D(1, 0), m: M(1, 0) },
    { id: "agent", own: "tool", t: "AI 平台", sub: ["公司既有", "負責選工具"], d: D(2, 0), m: M(1, 1) },
    { id: "solve", own: "me", t: "求解器", sub: ["Python", "OR-Tools"], d: D(3, 0), m: W(3) },
    { id: "chart", own: "me", t: "結果圖表", sub: ["人力熱力圖", "積壓折線圖"], d: D(4, 0), m: M(0, 4) },
    { id: "src", own: "tool", t: "來源資料", sub: ["來料、產能", "人力上限"], d: D(1, 1), m: M(0, 1) },
    { id: "cache", own: "me", t: "資料快取", sub: ["每小時整批", "讀進記憶體"], d: D(2, 1), m: M(0, 2) },
    { id: "log", own: "me", t: "求解紀錄", sub: ["需求、結果", "使用者評分"], d: D(4, 1), m: M(1, 4) },
    { id: "tune", own: "me", t: "權重調校", sub: ["離線反覆試", "貝氏優化"], d: D(3, 2), m: M(0, 5) },
    { id: "like", own: "me", t: "相似推薦", sub: ["向量搜尋", "再重新排序"], d: D(4, 2), m: M(1, 5) },
  ],
  edges: [
    { from: "chat", to: "talk", d: { at: ["r", "l"] }, m: { at: ["r", "l"] } },
    { from: "talk", to: "agent", d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "agent", to: "solve", d: { at: ["r", "l"] }, m: { at: ["b", "t"], to: 85 } },
    { from: "src", to: "cache", bg: true, d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "cache", to: "solve", d: { at: ["r", "b"], to: -40 }, m: { at: ["b", "t"], to: -85 } },
    { from: "solve", to: "chart", d: { at: ["r", "l"] }, m: { at: ["b", "t"], fo: -85 } },
    { from: "solve", to: "log", d: { at: ["r", "l"] }, m: { at: ["b", "t"], fo: 85 } },
    { from: "log", to: "like", d: { at: ["b", "t"] }, m: { at: ["b", "t"] } },
    { from: "tune", to: "solve", bg: true, d: { at: ["t", "b"], fo: 40, to: 40 }, m: { at: ["l", "l"], bend: 5 } },
  ],
  stepsTitle: "從一句話到一份人力配置",
  steps: [
    { t: "用一句話問", d: "例如想少用一天，每個站點要多排幾個人。後端存下對話，包成任務送出去。", n: ["chat", "talk"], e: ["chat>talk"] },
    { t: "AI 轉成求解條件", d: "公司的 AI 平台判斷要用哪個工具，把需求變成日期、天數和限制條件。", n: ["agent"], e: ["talk>agent"] },
    { t: "讀進現成資料", d: "來料量、站點產能和人力上限每小時整批更新，求解時不必再查資料庫。", n: ["cache", "src"], e: ["src>cache", "cache>solve"] },
    { t: "算出人力配置", d: "一個時段一個時段算：上一段沒做完的量，會帶到下一段。", n: ["solve"], e: ["agent>solve", "cache>solve"] },
    { t: "回傳圖和摘要", d: "畫出每個時段要幾個人、積壓多少，附上完成天數和超量警示。", n: ["chart"], e: ["solve>chart"] },
    { t: "留下紀錄和評分", d: "使用者可以評分。下次有相似的需求，就先找過去的做法。", n: ["log", "like"], e: ["solve>log", "log>like"] },
  ],
};

export default function Page() {
  return (
    <WorkPage
      slug={slug}
      lead="倉庫每個站點、每個時段要排幾個人，才不會積壓又不浪費？這個工具讓人用一句話問，背後由求解器計算，不是讓語言模型自己猜。"
      facts={[
        ["想給誰用", "安排人力、配送和排班的人"],
        ["我的角色", "建立專案，寫求解器和資料這一側"],
        ["期間", "2025 年 7 月底到 9 月，約六週"],
        ["一起做的人", "四個人。對話、登入和前端頁面由同事寫"],
        ["現在", "只部署到測試環境，沒有上正式，9 月後停止開發"],
      ]}
    >
      <SystemMap map={map} />

      <Part title="三個關鍵決定">
        <Choice
          title="讓 AI 補條件，不做固定表單"
          limit="每次問的限制都不一樣，今天限制加班，明天要求某一站提早做完。"
          options={[
            { t: "每種需求做一個表單", d: "好控制，但多一種需求就要改一次程式。" },
            { t: "開放求解器的條件讓 AI 補", d: "新需求只要改請求，不用改服務。", picked: true },
          ]}
          cost="AI 要先看得懂求解器裡有什麼，所以我另外做了查詢用的 API。它寫錯條件時，那次求解就會失敗。"
        />
        <Choice
          title="以時段計算，不以天計算"
          limit="早上沒做完的量會變成下午的工作。"
          options={[
            { t: "一天算一次", d: "快，但看不到跨班的積壓。" },
            { t: "一個時段接一個時段算", d: "積壓會往後帶，比較接近現場。", picked: true },
          ]}
          cost="要算的東西變多、時間變長。所以設了時間上限，預設五分鐘，到了就回目前最好的答案。"
        />
        <Choice
          title="用權重取捨，不全部寫死"
          limit="少用一天可能要多排兩個人，現場要的常常是交換，不是唯一正解。"
          options={[
            { t: "每個目標都設成硬性限制", d: "清楚，但條件一多就算不出答案。" },
            { t: "天數、人力、加班各給權重", d: "可以選人力最少，也可以選最快完成。", picked: true },
          ]}
          cost="權重要有人調。全部組合試一遍太慢，我改用貝氏優化離線找，不讓使用者等。"
        />
      </Part>

      <Part title="算不出來的時候">
        <Trouble items={[
          { t: "沒有可行的排法", d: "直接告訴使用者無解，附上已經算到的資訊，不當成系統錯誤。" },
          { t: "時間到了還沒算完", d: "有找到可行的答案就回那一個，並標明不一定是最好的。" },
          { t: "資料更新失敗", d: "先用上一次的資料繼續服務。" },
          { t: "過去沒有相似的需求", d: "分數不夠就不推薦，不拿不像的來湊。" },
        ]} />
      </Part>

      <Part title="做到哪裡，還缺什麼">
        <p>六週內做到能在測試環境問答、求解和看圖。因為沒有上正式，也就沒有實際排班的成效數字。</p>
        <p>要上正式，至少還要補自動測試，並拿真實的排班結果來核對。</p>
      </Part>
    </WorkPage>
  );
}
