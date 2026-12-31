import SystemMap, { type MapData } from "@/components/SystemMap";
import { Choice, Compare, Part, Trouble, WorkPage, workMeta } from "@/components/Work";
import { D, M, W } from "@/lib/grid";

const slug = "skill-dock";
export const metadata = workMeta(slug);

const map: MapData = {
  label: "Skill Dock 的組成和資料流向",
  note: "沒有自己的伺服器，都在使用者的電腦上跑。擴充套件本身有一部分和 AI 一起寫。",
  lines: ["使用者操作時才跑", "AI 工具自己讀取"],
  nodes: [
    { id: "src", own: "tool", t: "GitHub 來源", sub: ["內建六個", "也能自己加"], d: D(0, 0), m: M(0, 0) },
    { id: "reg", own: "tool", t: "skills.sh", sub: ["公開的技能目錄", "用關鍵字搜尋"], d: D(0, 1), m: M(1, 0) },
    { id: "market", own: "withai", t: "市集", sub: ["先拿檔案清單", "只抓說明檔"], d: D(1, 0), m: W(1) },
    { id: "secret", own: "tool", t: "加密儲存區", sub: ["編輯器內建", "放 GitHub 權杖"], d: D(1, 1), m: M(0, 2) },
    { id: "lib", own: "withai", t: "本機技能庫", sub: ["一個技能", "一個資料夾"], d: D(2, 0), m: M(1, 2) },
    { id: "ui", own: "withai", t: "管理畫面", sub: ["側邊欄、編輯器", "搜尋和預覽"], d: D(2, 1), m: M(0, 3) },
    { id: "put", own: "withai", t: "放進專案", sub: ["23 種目標", "選好資料夾"], d: D(3, 0), m: M(1, 3) },
    { id: "repo", own: "tool", t: "專案資料夾", sub: ["使用者自己的", "程式專案"], d: D(4, 0), m: M(1, 4) },
    { id: "agent", own: "tool", t: "AI 寫程式工具", sub: ["Claude Code", "Cursor、Codex…"], d: D(4, 1), m: M(0, 4) },
  ],
  edges: [
    { from: "src", to: "market", d: { at: ["r", "l"] }, m: { at: ["b", "t"], to: -85 } },
    { from: "reg", to: "market", d: { at: ["r", "l"], to: 26 }, m: { at: ["b", "t"], to: 85 } },
    { from: "secret", to: "market", d: { at: ["t", "b"] }, m: { at: ["t", "b"], to: -85 } },
    { from: "market", to: "lib", d: { at: ["r", "l"] }, m: { at: ["b", "t"], fo: 85 } },
    { from: "ui", to: "lib", both: true, d: { at: ["t", "b"] }, m: { at: ["t", "b"], to: -40 } },
    { from: "lib", to: "put", d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "put", to: "repo", d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "repo", to: "agent", bg: true, d: { at: ["b", "t"] }, m: { at: ["l", "r"] } },
  ],
  stepsTitle: "從找到一個技能到 AI 用得到",
  steps: [
    { t: "瀏覽或搜尋", d: "從內建來源瀏覽，也可以用關鍵字搜尋公開目錄。", n: ["src", "reg"], e: ["src>market", "reg>market"] },
    { t: "先看內容", d: "先向 GitHub 要檔案清單，只下載說明檔，在編輯器裡就能預覽。", n: ["market", "secret"], e: ["secret>market"] },
    { t: "安裝到自己的技能庫", d: "這時才下載其他附件。已經有同一個技能，會先問要不要覆蓋。", n: ["lib"], e: ["market>lib"] },
    { t: "選要給哪個工具用", d: "每種工具讀的資料夾不同，選名稱就好，不必記路徑。", n: ["put", "ui"], e: ["ui>lib", "lib>put"] },
    { t: "放進專案", d: "複製到對應的資料夾，下次開啟工具就讀得到。", n: ["repo", "agent"], e: ["put>repo", "repo>agent"] },
  ],
};

export default function Page() {
  return (
    <WorkPage
      slug={slug}
      lead="AI 寫程式工具可以讀「技能檔」學會固定的做法，但每種工具放的資料夾都不一樣。Skill Dock 把技能收在同一個地方，選一下就放進正確的位置。"
      facts={[
        ["給誰用", "同時用好幾種 AI 寫程式工具的人"],
        ["我的角色", "一個人開發和維護"],
        ["期間", "2026 年 2 月上架，最近一次改版在 6 月"],
        ["怎麼寫的", "有和 AI 一起寫，方向和取捨由我決定"],
        ["使用情形", "商店顯示安裝 2,154 次，GitHub 18 顆星（2026 年 12 月底）"],
        ["現在", "已上架，原始碼公開"],
      ]}
    >
      <SystemMap map={map} />

      <Part title="三個關鍵決定">
        <Choice
          title="市集只下載看得到的部分"
          limit="一個來源可能有幾百個檔案，使用者通常只看幾個說明，最後裝一兩個。"
          options={[
            { t: "把整個來源抓下來", d: "內容最完整，但大的來源要下載幾十 MB，也得先裝 git。" },
            { t: "先拿清單，只抓說明檔", d: "瀏覽時只下載小檔案，安裝時才抓附件。", picked: true },
          ]}
          cost="很依賴 GitHub 的 API。沒有設定權杖時每小時只有 60 次額度，用完就要等。"
        >
          <Compare rows={[
            { name: "第一版", path: ["逐檔下載", "超過 256 次請求"] },
            { name: "第二版", path: ["抓整包壓縮檔", "剩 3 次請求", "預設分支會猜錯"] },
            { name: "第三版", path: ["git clone", "分支正確", "大的來源很慢"] },
            { name: "現在", good: true, path: ["拿檔案清單", "只抓說明檔", "安裝才抓附件"] },
          ]} />
        </Choice>
        <Choice
          title="預設用複製，不用連結"
          limit="技能庫在使用者的電腦上，專案卻常常和同事共用。"
          options={[
            { t: "建立連結，指向技能庫", d: "改一處，所有專案都更新，但同事的電腦沒有那個資料夾。" },
            { t: "複製一份到專案", d: "專案帶著走就能用。需要連結的人可以在設定裡改。", picked: true },
          ]}
          cost="技能庫更新後，之前複製出去的不會跟著變，要重新匯入。"
        />
        <Choice
          title="權杖放進加密儲存區"
          limit="GitHub 權杖可以提高額度，但設定檔常常會同步到別台電腦，或不小心分享出去。"
          options={[
            { t: "寫在編輯器的設定檔", d: "使用者一看就懂，但會以明文存著。" },
            { t: "用編輯器內建的加密儲存", d: "設定檔裡看不到權杖。", picked: true },
          ]}
          cost="不能直接改設定檔，要多做設定和清除兩個指令。"
        />
      </Part>

      <Part title="壞掉的時候">
        <Trouble items={[
          { t: "其中一個來源打不開", d: "其他來源照常顯示。全部失敗時才顯示錯誤。" },
          { t: "GitHub 額度用完", d: "直接說明是額度問題，並提示可以設定權杖。" },
          { t: "目錄搜得到，安裝卻失敗", d: "使用者回報過。有些來源把說明檔放在最外層，後來改成也比對名稱；來源只有一個技能時就直接用它。" },
          { t: "技能名稱想跳出資料夾", d: "寫入前檢查路徑，不在目標資料夾裡就拒絕。" },
        ]} />
      </Part>

      <Part title="還沒解決的事">
        <ul>
          <li>0.9.0 的加速改版還沒發佈到商店，目前安裝到的是 0.8.2。</li>
          <li>來源太大時，GitHub 給的清單會被截斷，可能少列幾個技能。</li>
          <li>商店有安裝次數，但不知道有多少人持續在用。</li>
        </ul>
        <p>
          <a href="https://marketplace.visualstudio.com/items?itemName=skill-dock.skill-dock">在 VS Code Marketplace 安裝</a>，
          或看 <a href="https://github.com/yen0304/Skill-Dock">GitHub 原始碼</a>。
        </p>
      </Part>
    </WorkPage>
  );
}
