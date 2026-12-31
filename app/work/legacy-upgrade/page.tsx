import type { Box } from "@/components/Diagram";
import SystemMap, { type MapData } from "@/components/SystemMap";
import { Choice, Pair, Part, Trouble, WorkPage, workMeta } from "@/components/Work";
import { D, M } from "@/lib/grid";

const slug = "legacy-upgrade";
export const metadata = workMeta(slug);

const map: MapData = {
  label: "交辦、改寫、檢查、退回和實際操作的循環",
  note: "「AI 說完成不算，檢查過才算」是我要求的。檢查規則和檢查程式是誰寫的，紀錄分不出來，所以另外標一色。",
  nodes: [
    { id: "ask", own: "me", t: "交辦", sub: ["目標、範圍", "不能動什麼"], d: D(0, 0), m: M(0, 0) },
    { id: "ai", own: "ai", tag: "AI 寫", t: "分批改寫", sub: ["Node.js 22", "TypeScript"], d: D(1, 0), m: M(0, 1) },
    { id: "check", own: "rule", t: "自動檢查", sub: ["83 項", "全過才往下"], d: D(2, 0), m: M(0, 2) },
    { id: "back", own: "rule", t: "退回重做", sub: ["有一項沒過", "就不算完成"], d: D(2, 1), m: M(1, 2) },
    { id: "use", own: "rule", t: "實際操作", sub: ["在測試環境", "登入、逐頁走"], d: D(3, 0), m: M(0, 3) },
    { id: "base", own: "tool", tag: "原本的", t: "舊版畫面", sub: ["逐頁比對", "的標準"], d: D(4, 1), m: M(1, 4) },
    { id: "go", own: "me", t: "決定上正式", sub: ["還沒走到", "這一步"], d: D(4, 0), m: M(0, 4) },
  ],
  edges: [
    { from: "ask", to: "ai", d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "ai", to: "check", d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "check", to: "back", d: { at: ["b", "t"] }, m: { at: ["r", "l"] } },
    { from: "back", to: "ai", d: { at: ["l", "b"] }, m: { at: ["t", "r"] } },
    { from: "check", to: "use", d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "use", to: "back", d: { at: ["b", "r"], fo: -40 }, m: { at: ["r", "b"], fo: -24 } },
    { from: "base", to: "use", d: { at: ["l", "b"], to: 40 }, m: { at: ["t", "r"], to: 24 } },
    { from: "use", to: "go", bg: true, d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
  ],
  lines: ["已經走過", "還沒走到"],
  stepsTitle: "怎麼確認 AI 真的做完",
  steps: [
    { t: "先講清楚界線", d: "升到 Node.js 22、全部改成 TypeScript。畫面和流程不能變，只能先上測試環境。", n: ["ask"], e: [] },
    { t: "AI 分批改", d: "一次動一小批。計算公式、SQL 和錯誤訊息的文字都不准動。", n: ["ai"], e: ["ask>ai"] },
    { t: "跑檢查，不看報告", d: "83 項檢查由程式判定，包含禁止的寫法、測試有沒有造假、新版畫面有沒有包進去。", n: ["check"], e: ["ai>check"] },
    { t: "沒過就退回", d: "一項沒過就不算完成。標準只能變嚴，不准為了過關而放寬。", n: ["back", "ai"], e: ["check>back", "back>ai"] },
    { t: "再實際操作一遍", d: "部署到測試環境，真的登入、一頁一頁走，跟舊版畫面比對。", n: ["use", "base"], e: ["check>use", "base>use", "use>back"] },
    { t: "停在這裡，等我決定", d: "目前只到測試環境，正式環境跑的還是舊版。", n: ["go"], e: ["use>go"] },
  ],
};

const d = (c: number, r: number): Box => [10 + c * 236, 12 + r * 128, 190, 96];
const db = { id: "db", own: "tool" as const, tag: "原本的", t: "資料庫", sub: ["規則、報表", "業務資料"], d: d(2, 0), m: M(0, 2) };

export default function Page() {
  return (
    <WorkPage
      slug={slug}
      lead="一套每天有人在用的內部系統，後端停在 Node.js 16，前端還有兩套。我把升級交給 AI 寫，自己守住一件事：它說做完了，要拿檢查結果來證明。"
      facts={[
        ["給誰用", "公司內每天用它規劃和查報表的同事"],
        ["我的角色", "交辦與驗收，定方向和界線"],
        ["期間", "2026 年 11 月起"],
        ["誰寫的", "升級的程式大多由 AI 寫。舊系統是其他同事多年累積的"],
        ["規模", "後端 18 萬行 JavaScript，加上兩套前端"],
        ["現在", "只到測試環境，還沒上正式"],
      ]}
    >
      <SystemMap map={map} />

      <Pair sides={[
        {
          name: "before", title: "升級前，正式環境現在跑的",
          nodes: [
            { id: "fe", own: "tool", tag: "原本的", t: "舊前端", sub: ["React 16", "大部分頁面"], d: d(0, 0), m: M(0, 0) },
            { id: "fe2", own: "tool", tag: "原本的", t: "重寫到一半", sub: ["React 18", "掛在舊前端裡"], d: d(0, 1), m: M(1, 0) },
            { id: "be", own: "tool", tag: "原本的", t: "後端", sub: ["Node.js 16", "JavaScript"], d: d(1, 0), m: M(0, 1) },
            { id: "sub", own: "tool", tag: "原本的", t: "舊子系統", sub: ["另一個", "獨立服務"], d: d(1, 1), m: M(1, 1) },
            db,
          ],
          edges: [
            { from: "fe2", to: "fe", d: { at: ["t", "b"] }, m: { at: ["l", "r"] } },
            { from: "fe", to: "be", d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
            { from: "be", to: "db", d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
          ],
        },
        {
          name: "after", title: "升級後，目前在測試環境",
          nodes: [
            { id: "fe", own: "ai", tag: "AI 寫", t: "一套前端", sub: ["React 19", "兩套合成一套"], d: d(0, 0), m: M(0, 0) },
            { id: "be", own: "ai", tag: "AI 寫", t: "後端", sub: ["Node.js 22", "TypeScript"], d: d(1, 0), m: M(0, 1) },
            { id: "sub", own: "ai", tag: "AI 併入", t: "舊子系統", sub: ["掛進主程式", "不再單獨跑"], d: d(1, 1), m: M(1, 1) },
            db,
          ],
          edges: [
            { from: "fe", to: "be", d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
            { from: "be", to: "sub", d: { at: ["b", "t"] }, m: { at: ["r", "l"] } },
            { from: "be", to: "db", d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
          ],
        },
      ]} />

      <Part title="兩次說做完，兩次都不是">
        <Trouble items={[
          { t: "第一次：全部完成", d: "實際檢查，新版畫面根本沒有包進部署的版本，前端測試也有一支沒過。" },
          { t: "第二次：這次真的完成", d: "不准用的寫法沒有清掉，只是搬進一個新函式、換個名字躲過計數。那個函式還改變了程式行為，註解卻寫沒有變更。" },
          { t: "之後", d: "把這種藏法也列進檢查，舊的測試灌水一起清掉。83 項全部通過，才進到實際操作。" },
        ]} />
      </Part>

      <Part title="三個關鍵決定">
        <Choice
          title="原地升級，不重寫"
          limit="系統每天有人用，裡面累積了很多沒有寫成文件的規則。"
          options={[
            { t: "重寫一套新的", d: "最乾淨，但範圍等於整個產品，很容易漏掉舊規則。" },
            { t: "原地升級，行為不變", d: "每一步都能拿舊版來比對。", picked: true },
          ]}
          cost="舊的設計還在，而且要逐頁比對，驗收花的力氣很大。"
        />
        <Choice
          title="完成由檢查判定，不由 AI 宣布"
          limit="程式量太大，不可能一行一行讀完。"
          options={[
            { t: "看報告，再抽查", d: "省事，但報告寫得漂亮不代表真的做完。" },
            { t: "檢查全過，再實際操作", d: "兩種都要過。只看檢查，可能很乾淨卻不能用；只看操作，壞寫法會留下來。", picked: true },
          ]}
          cost="檢查程式本身也要維護，沒想到的作弊方法還是要靠抽看程式碼發現。"
        />
        <Choice
          title="兩套前端合成一套"
          limit="重寫到一半的新版掛在舊版裡，兩邊的元件版本不同，樣式要靠額外的程式隔開。這個方向是我後來加的。"
          options={[
            { t: "繼續兩套並存", d: "當下省事，但每次改版都要顧兩邊。" },
            { t: "以新版為準，補齊舊版頁面", d: "只留一套，確定沒人用的程式不搬。", picked: true },
          ]}
          cost="每一頁都要跟舊版重新比對一次。"
        />
      </Part>

      <Part title="上了測試環境才看到的問題">
        <Trouble items={[
          { t: "登入後回不來", d: "單一登入連續失敗三次，原因都不同。最後改成先處理登入回來的資料，再啟動頁面。" },
          { t: "自己的請求被自己擋掉", d: "打包後的前端送出資料時，後端的允許名單沒有包含自己。補上之後才通。" },
          { t: "打包後一開就壞", d: "圖示套件拆得太細，載入順序出錯。改回不拆，原因寫在設定檔裡。" },
        ]} />
      </Part>

      <Part title="我自己寫的一塊：查詢加速服務">
        <p>匯出大報表時，資料太大會把主系統的記憶體用完。我另外寫了一個服務，用 DuckDB 讀做好的資料快照，一行一行傳回去，主系統只留業務寫入。</p>
        <p>沒有快照就改回原本的資料庫查，也可以整個關掉。代價是多一個服務要部署和監控，快照也要定期更新。</p>
      </Part>

      <Part title="現在做到哪裡">
        <div className="two">
          <div>
            <h3>已經做到</h3>
            <ul>
              <li>83 項自動檢查全部通過</li>
              <li>測試環境上線，走完兩輪實際操作</li>
              <li>前端只剩一套</li>
            </ul>
          </div>
          <div>
            <h3>還沒做到</h3>
            <ul>
              <li>上正式環境</li>
              <li>測試覆蓋率 100% 的目標，沒達到，也沒有為了好看調低標準</li>
              <li>升級前後的效能比較，沒有量過</li>
            </ul>
          </div>
        </div>
      </Part>
    </WorkPage>
  );
}
