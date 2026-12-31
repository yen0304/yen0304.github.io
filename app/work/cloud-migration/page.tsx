import SystemMap, { type MapData } from "@/components/SystemMap";
import { Choice, Compare, Part, Trouble, WorkPage, workMeta } from "@/components/Work";
import { D, M, W } from "@/lib/grid";

const slug = "cloud-migration";
export const metadata = workMeta(slug);

const map: MapData = {
  label: "雲端環境變更和程式上線的流程",
  note: "核准流程和工具是公司規範。環境程式碼由公司共用，這次搬遷的部分約一半是我提交的。",
  nodes: [
    { id: "iac", own: "joint", t: "環境程式碼", sub: ["Terraform", "每次改動送審"], d: D(0, 0), m: M(0, 0) },
    { id: "plan", own: "tool", t: "產生計畫", sub: ["檢查規則", "列出會動什麼"], d: D(1, 0), m: M(1, 0) },
    { id: "ok", own: "mate", t: "核准人", sub: ["看過計畫", "才放行"], d: D(2, 0), m: M(1, 1) },
    { id: "apply", own: "tool", t: "自動套用", sub: ["照計畫執行"], d: D(3, 0), m: M(0, 1) },
    { id: "watch", own: "me", t: "監控", sub: ["儀表板、日誌", "告警規則"], d: D(4, 0), m: M(1, 6) },
    { id: "code", own: "mate", t: "各系統程式碼", sub: ["新舊環境", "用同一份"], d: D(0, 1), m: W(2) },
    { id: "ciNew", own: "mate", t: "新環境管線", sub: ["GitLab CI", "建置、掃描"], d: D(1, 1), m: M(0, 3) },
    { id: "ciOld", own: "me", t: "舊環境管線", sub: ["GitLab CI", "搬遷期間用"], d: D(1, 2), m: M(1, 3) },
    { id: "setNew", own: "joint", t: "新環境設定", sub: ["Helm", "記錄上哪一版"], d: D(2, 1), m: M(0, 4) },
    { id: "setOld", own: "me", t: "舊環境設定", sub: ["Helm", "獨立一份"], d: D(2, 2), m: M(1, 4) },
    { id: "cdNew", own: "joint", t: "新部署平台", sub: ["Argo CD", "自動同步"], d: D(3, 1), m: M(0, 5) },
    { id: "cdOld", own: "tool", t: "舊部署平台", sub: ["原本就有"], d: D(3, 2), m: M(1, 5) },
    { id: "new", own: "joint", t: "新環境", sub: ["Kubernetes", "PostgreSQL"], d: D(4, 1), m: M(0, 6) },
    { id: "old", own: "tool", t: "舊環境", sub: ["切換前", "照常服務"], d: D(4, 2), m: M(1, 7) },
  ],
  edges: [
    { from: "iac", to: "plan", d: { at: ["r", "l"] }, m: { at: ["r", "l"] } },
    { from: "plan", to: "ok", d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "ok", to: "apply", d: { at: ["r", "l"] }, m: { at: ["l", "r"] } },
    { from: "apply", to: "new", d: { at: ["r", "l"], to: -16 }, m: { at: ["l", "l"], bend: 5 } },
    { from: "code", to: "ciNew", d: { at: ["r", "l"] }, m: { at: ["b", "t"], fo: -85 } },
    { from: "code", to: "ciOld", d: { at: ["b", "l"] }, m: { at: ["b", "t"], fo: 85 } },
    { from: "ciNew", to: "setNew", d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "ciOld", to: "setOld", d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "setNew", to: "cdNew", bg: true, d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "setOld", to: "cdOld", bg: true, d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "cdNew", to: "new", bg: true, d: { at: ["r", "l"], to: 16 }, m: { at: ["b", "t"] } },
    { from: "cdOld", to: "old", bg: true, d: { at: ["r", "l"] }, m: { at: ["r", "r"], bend: 354 } },
    { from: "new", to: "watch", bg: true, d: { at: ["t", "b"] }, m: { at: ["r", "l"] } },
  ],
  stepsTitle: "從開環境到兩邊都能出版本",
  steps: [
    { t: "環境先寫成程式碼", d: "要開機器或改設定，都改檔案送審，不在雲端網站上手動點。", n: ["iac"], e: [] },
    { t: "先看會動到什麼", d: "系統檢查規則、列出這次會新增、修改、刪除什麼。違反規則就擋下。", n: ["plan"], e: ["iac>plan"] },
    { t: "核准後才套用", d: "核准人看過計畫才放行，接著自動套用，誰改了什麼都有紀錄。", n: ["ok", "apply", "new"], e: ["plan>ok", "ok>apply", "apply>new"] },
    { t: "標籤決定走哪條路", d: "同一份程式碼，看版本標籤走新環境或舊環境的管線。有的系統用標籤開頭區分，有的在舊規則加排除條件。", n: ["code", "ciNew", "ciOld"], e: ["code>ciNew", "code>ciOld"] },
    { t: "各自更新設定", d: "管線把新版本寫進各自的設定。沒變就跳過，不留空紀錄。", n: ["setNew", "setOld"], e: ["ciNew>setNew", "ciOld>setOld"] },
    { t: "兩套平台各自部署", d: "兩邊互不管理對方，新環境上線後接到監控。", n: ["cdNew", "cdOld", "new", "old", "watch"], e: ["setNew>cdNew", "setOld>cdOld", "cdNew>new", "cdOld>old", "new>watch"] },
  ],
};

export default function Page() {
  return (
    <WorkPage
      slug={slug}
      lead="公司決定把內部系統搬到新的雲端環境，切換日固定。搬遷期間，舊環境還是要照常服務、繼續出版本。"
      facts={[
        ["給誰用", "十多個內部系統和維護它們的工程師"],
        ["我的角色", "執行主力。方向由公司決定，流程照公司規範"],
        ["期間", "2026 年 6 月至 12 月"],
        ["一起做的人", "公司的雲端團隊、各系統的工程師"],
        ["我負責", "拆工作、監控和舊環境的上線路徑，也和同事一起寫環境程式碼、建新的部署平台"],
        ["現在", "新環境的測試和正式資源都建好、使用中，各系統分批切換"],
      ]}
    >
      <SystemMap map={map} />

      <Part title="搬家最難的三個決定">
        <Choice
          title="新舊環境分成兩條上線路徑"
          limit="正式分支要換成新環境的設定，但舊環境在切換前還要出版本。兩套設定放在一起，先改的人會弄壞另一邊。"
          options={[
            { t: "共用一條，再加開關", d: "改得少，但規則會越疊越多，同一個標籤可能兩邊都觸發。" },
            { t: "分成兩條，一個標籤只走一條", d: "有的系統用標籤開頭區分，有的在舊規則加排除條件。兩邊各有自己的設定和部署平台。", picked: true },
          ]}
          cost="搬遷期間，每個系統都要多維護一條管線和一份設定，改的時候要記得兩邊都看。"
        >
          <Compare rows={[
            { name: "共用一條", path: ["一個標籤", "兩套規則都符合", "互相蓋掉"] },
            { name: "分成兩條", good: true, path: ["標籤規則分開", "只走一條管線", "各自部署"] },
          ]} />
        </Choice>
        <Choice
          title="搬到一半發現會斷，先停下來盤點"
          limit="新的資料庫規格不能主動往外連，但舊系統常常跨資料庫查詢。這些連線不在程式碼裡，只寫在資料庫的設定和預存程序中。"
          options={[
            { t: "先搬程式，資料庫之後再說", d: "看起來風險小，但跨資料庫的查詢會在切換當天一起斷掉。" },
            { t: "先停下來，把連線盤點成清冊", d: "知道哪些會斷，才能排順序、一個一個補。", picked: true },
          ]}
          cost="要先停下來查清楚，才能排後面的順序。"
        />
        <Choice
          title="搬資料和切換分開做"
          limit="兩件事一起做，出錯時分不出是資料沒搬好，還是程式接錯。"
          options={[
            { t: "一次搬完就切換", d: "步驟少，但出錯很難找原因。" },
            { t: "先複製、對帳，再另外排切換", d: "第一階段不動線上的程式和設定，出錯時知道是哪一段。", picked: true },
          ]}
          cost="要照階段追蹤，環境建好不算搬完，驗證、切換和清掉舊資源都做完才算。"
        />
      </Part>

      <Part title="踩過的坑">
        <Trouble items={[
          { t: "平台顯示正常，資料卻停了", d: "有一條自動同步因為憑證過期而停住，平台還是顯示正常。我把會過期的憑證拿掉，改用系統自己的身分去讀，正式環境也照這個方式設定。" },
          { t: "上線規則寫錯，卻沒有錯誤訊息", d: "GitLab 的標籤規則不支援某種排除寫法，寫了整份設定都會失效，一個工作也不跑。所以那裡改用不同的標籤開頭來區分，原因寫在設定檔的註解裡。" },
          { t: "舊設定蓋掉新設定", d: "部署平台留著以前的值，套用時沒帶新值就沿用舊的，一批系統因此部署不了。之後每次套用都先清掉舊值。" },
        ]} />
      </Part>

      <Part title="結果">
        <ul className="plain">
          <li>十多個系統在搬遷期間有自己的舊環境上線路徑，兩邊都能繼續出版本。</li>
          <li>環境的每次改動都先列出影響、有人核准，事後查得到。</li>
          <li>搬遷步驟和範本整理成文件，其他同事也照著做、繼續補。</li>
        </ul>
      </Part>
    </WorkPage>
  );
}
