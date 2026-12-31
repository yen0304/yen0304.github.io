import SystemMap, { type MapData } from "@/components/SystemMap";
import { Choice, Part, Trouble, WorkPage, workMeta } from "@/components/Work";
import { D, M } from "@/lib/grid";

const slug = "haozhuyi";
export const metadata = workMeta(slug);

const map: MapData = {
  label: "好煮意的組成和資料流向",
  note: "「和 AI 一起」指這個專案自己的程式。「現成的」是別人的服務。",
  nodes: [
    { id: "app", own: "withai", t: "iPhone App", sub: ["SwiftUI", "冰箱、食譜、購物"], d: D(0, 1), m: M(0, 0) },
    { id: "edge", own: "withai", t: "自有網域", sub: ["Cloudflare", "轉到後端"], d: D(1, 1), m: M(1, 0) },
    { id: "api", own: "withai", t: "後端 API", sub: ["Go", "以使用者身分查"], d: D(2, 1), m: M(1, 1) },
    { id: "mod", own: "tool", t: "內容分類", sub: ["檢查文字和照片", "有沒有違規"], d: D(2, 0), m: M(1, 2) },
    { id: "gemini", own: "tool", t: "Gemini", sub: ["認照片裡的食材", "整理匯入的食譜"], d: D(3, 0), m: M(1, 3) },
    { id: "apple", own: "tool", t: "Apple", sub: ["訂閱、續訂通知", "手機推播"], d: D(3, 1), m: M(1, 4) },
    { id: "rules", own: "withai", t: "推薦和權限", sub: ["資料庫函式", "每列資料的規則"], d: D(2, 2), m: M(0, 1) },
    { id: "supa", own: "tool", t: "Supabase", sub: ["PostgreSQL", "登入、照片"], d: D(3, 2), m: M(0, 2) },
  ],
  edges: [
    { from: "app", to: "edge", d: { at: ["r", "l"] }, m: { at: ["r", "l"] } },
    { from: "edge", to: "api", d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "app", to: "rules", d: { at: ["b", "l"] }, m: { at: ["b", "t"] } },
    { from: "api", to: "rules", d: { at: ["b", "t"], fo: -40, to: -40 }, m: { at: ["l", "r"], fo: -18, to: -18 } },
    { from: "rules", to: "api", bg: true, d: { at: ["t", "b"], fo: 40, to: 40 }, m: { at: ["r", "l"], fo: 18, to: 18 } },
    { from: "rules", to: "supa", d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "api", to: "mod", bg: true, d: { at: ["t", "b"] }, m: { at: ["b", "t"] } },
    { from: "api", to: "gemini", d: { at: ["r", "l"], fo: -20 }, m: { at: ["r", "r"], bend: 350, fo: -14 } },
    { from: "api", to: "apple", bg: true, both: true, d: { at: ["r", "l"], fo: 12, to: 12 }, m: { at: ["r", "r"], bend: 356, fo: 14 } },
  ],
  stepsTitle: "從打開冰箱到買齊缺的",
  steps: [
    { t: "勾選冰箱裡的食材", d: "App 直接把勾選結果存進資料庫，也可以填到期日。", n: ["app", "supa"], e: ["app>rules", "rules>supa"] },
    { t: "或拍一張照片", d: "照片和食材清單一起送給模型，只准從清單裡挑。照片不保存。", n: ["edge", "api", "gemini"], e: ["app>edge", "edge>api", "api>gemini"] },
    { t: "算出能煮什麼", d: "調味料當成家裡都有。先排用得到快到期食材的菜，再看缺幾樣。", n: ["rules"], e: ["rules>supa"] },
    { t: "缺的加進購物清單", d: "冰箱已經有的會跳過，重複按也不會多出一份。", n: ["app", "rules"], e: ["app>rules"] },
    { t: "買完移回冰箱", d: "勾選買到的東西，一次移進冰箱，下次推薦就會算進去。", n: ["rules", "supa"], e: ["app>rules", "rules>supa"] },
  ],
};

export default function Page() {
  return (
    <WorkPage
      slug={slug}
      lead="下班打開冰箱，不知道今天能煮什麼。好煮意讓人勾選現有的食材，馬上列出能煮的台灣家常菜，並標出還缺哪幾樣。"
      facts={[
        ["給誰用", "在家煮飯的人，用在廚房和超市"],
        ["我的角色", "一個人做，從產品、App、後端到上架準備"],
        ["期間", "2026 年 11 月底開始"],
        ["怎麼寫的", "程式多半由 AI 寫，方向、規則和取捨由我決定"],
        ["規模", "361 道食譜、371 種食材，兩套獨立環境"],
        ["現在", "準備上架，在 TestFlight 測試"],
      ]}
    >
      <SystemMap map={map} />

      <Part title="三個關鍵決定">
        <Choice
          title="後端不拿最高權限"
          limit="App 會直接讀寫資料庫，後端也查同一個資料庫。兩邊的權限如果各寫一套，遲早會不一致。"
          options={[
            { t: "後端用管理者身分連線", d: "寫起來快，但每支 API 都要自己檢查這筆資料是誰的。" },
            { t: "後端換成使用者的身分再查", d: "驗過登入後，在交易裡帶入使用者身分，資料庫的規則照樣生效。", picked: true },
          ]}
          cost="每次查詢都要包在交易裡，權限規則改動時也要補資料庫測試。"
        />
        <Choice
          title="AI 只能從食材清單裡挑"
          limit="模型看照片可能會說「青菜」，但推薦要知道是哪一種。"
          options={[
            { t: "讓模型自由回答，再比對名稱", d: "看起來認得比較多，但同一樣東西會有很多叫法。" },
            { t: "把清單交給模型，只准選裡面的", d: "回來的名稱一定對得到資料庫。", picked: true },
          ]}
          cost="清單沒有的食材就認不出來。匯入食譜時會把對不到的名稱記下來，用來決定要補哪些食材。"
        />
        <Choice
          title="測試版和正式版是兩個 App"
          limit="兩個版本要能同時裝在手機上，各自連不同的資料庫。"
          options={[
            { t: "同一個 App，打包時換設定", d: "設定少，但雲端打包服務把它們當成同一個產品，測試版上傳失敗。" },
            { t: "拆成兩個獨立的 App", d: "共用同一份程式碼，只有識別碼和環境設定不同。", picked: true },
          ]}
          cost="新增推播、小工具這類權限時，兩邊都要設定一次。"
        />
      </Part>

      <Part title="壞掉的時候">
        <Trouble items={[
          { t: "模型暫時過載", d: "等一秒再試一次。還是失敗就回報錯誤，這次不扣使用次數。" },
          { t: "手機沒有網路", d: "收藏過的食譜存在手機裡，離線也能看，畫面會註明是之前存的內容。" },
          { t: "續訂通知沒存成功", d: "回報失敗，讓 Apple 稍後重送。晚到的舊通知不會蓋掉比較新的狀態。" },
          { t: "內容分類服務停了", d: "先讓使用者發文，另外還有違禁詞過濾和檢舉兩道檢查。" },
        ]} />
      </Part>

      <Part title="還沒解決的事">
        <ul>
          <li>還沒上架，所以沒有真實使用者的數字。</li>
          <li>掃條碼、推播、Face ID 和桌面小工具，還要在實機上逐一驗證。</li>
          <li>有 72 道食譜還沒有照片，拉麵這類常見料理也還缺很多。</li>
        </ul>
      </Part>
    </WorkPage>
  );
}
