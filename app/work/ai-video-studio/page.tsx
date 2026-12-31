import SystemMap, { type MapData } from "@/components/SystemMap";
import { Choice, Part, Trouble, WorkPage, workMeta } from "@/components/Work";
import { D, M } from "@/lib/grid";

const slug = "ai-video-studio";
export const metadata = workMeta(slug);

const map: MapData = {
  label: "AI 影片工作室的組成和資料流向",
  note: "「和 AI 一起」指這個專案自己的程式。「現成的」是別人的服務或模型。",
  lines: ["製作影片時跑", "在背景看著"],
  nodes: [
    { id: "page", own: "withai", t: "操作網頁", sub: ["React", "進度、審圖、剪接"], d: D(0, 1), m: M(0, 0) },
    { id: "board", own: "withai", t: "分鏡和檢查", sub: ["沒過規則", "就不能往下做"], d: D(1, 1), m: M(0, 1) },
    { id: "llm", own: "tool", t: "語言模型", sub: ["寫劇本和分鏡", "可換本機模型"], d: D(1, 0), m: M(1, 1) },
    { id: "mac", own: "withai", t: "Mac 上的製作", sub: ["畫場景、配音", "字幕、剪接"], d: D(2, 0), m: M(0, 2) },
    { id: "ask", own: "withai", t: "借機器的入口", sub: ["先確認有人看門", "才送出請求"], d: D(2, 1), m: M(1, 2) },
    { id: "gpu", own: "tool", t: "雲端 GPU", sub: ["Colab", "生成影片、配樂"], d: D(3, 1), m: M(1, 3) },
    { id: "store", own: "withai", t: "作品資料夾", sub: ["做完一項存一項", "每版都保留"], d: D(4, 0), m: M(0, 3) },
    { id: "log", own: "withai", t: "進度登記", sub: ["一件工作一個檔", "狀態、時間、花費"], d: D(0, 2), m: M(1, 0) },
    { id: "dog", own: "withai", t: "看門程式", sub: ["系統排程", "每 30 秒檢查"], d: D(2, 2), m: M(1, 4) },
    { id: "guard", own: "withai", t: "機器內的保險", sub: ["太久沒人理", "就自己釋放"], d: D(4, 2), m: M(0, 4) },
  ],
  edges: [
    { from: "page", to: "board", d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "llm", to: "board", d: { at: ["b", "t"] }, m: { at: ["l", "r"] } },
    { from: "board", to: "mac", d: { at: ["r", "l"], fo: -20 }, m: { at: ["b", "t"] } },
    { from: "board", to: "ask", d: { at: ["r", "l"], fo: 12, to: 12 }, m: { at: ["b", "t"], fo: 40 } },
    { from: "mac", to: "store", d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "ask", to: "gpu", d: { at: ["r", "l"] }, m: { at: ["b", "t"] } },
    { from: "gpu", to: "store", d: { at: ["r", "b"] }, m: { at: ["l", "r"] } },
    { from: "ask", to: "dog", d: { at: ["b", "t"] }, m: { at: ["r", "r"], bend: 354 } },
    { from: "dog", to: "gpu", bg: true, d: { at: ["r", "b"], to: -40 }, m: { at: ["t", "b"] } },
    { from: "guard", to: "gpu", bg: true, d: { at: ["l", "b"], to: 40 }, m: { at: ["t", "b"], to: -40 } },
    { from: "log", to: "page", bg: true, d: { at: ["t", "b"] }, m: { at: ["l", "r"] } },
  ],
  stepsTitle: "從分鏡到成片，最後確認機器關了",
  steps: [
    { t: "寫分鏡，先過檢查", d: "語言模型分步寫，每一步都存檔。分鏡沒過規則，就不會開始畫圖。", n: ["board", "llm"], e: ["page>board", "llm>board"] },
    { t: "先在 Mac 準備", d: "場景圖和配音在自己的電腦上做，不花雲端額度。", n: ["mac"], e: ["board>mac", "mac>store"] },
    { t: "看門程式就位，才借機器", d: "設好花費上限和時限。看門程式沒有在看這一台，就不送出請求。", n: ["ask", "dog"], e: ["board>ask", "ask>dog"] },
    { t: "生成一段，存回一段", d: "雲端機器關掉後檔案就不見，所以每完成一項立刻存回 Mac，中斷後接著做。", n: ["gpu", "store"], e: ["ask>gpu", "gpu>store"] },
    { t: "確認機器真的關了", d: "做完、當掉、卡住、花到上限或超過時限都會關，再觀察約五分鐘才放行下一台。", n: ["dog", "guard"], e: ["dog>gpu", "guard>gpu"] },
    { t: "剪成一個新版本", d: "在 Mac 加上字幕、配音和音效。檢查過才存成新版，舊版不會被蓋掉。", n: ["mac", "store"], e: ["mac>store"] },
  ],
};

export default function Page() {
  return (
    <WorkPage
      slug={slug}
      lead="一套自己用的影片製作工具，從分鏡、畫圖、配音到成片都在同一個網頁。最花心思的地方，是怎麼用雲端 GPU，又不會忘記關而一直扣錢。"
      facts={[
        ["給誰用", "自己，只在自己的 Mac 上跑"],
        ["我的角色", "一個人做，決定流程、規則和花費上限"],
        ["期間", "2026 年 12 月開始"],
        ["怎麼寫的", "程式多半由 AI 寫，方向和取捨由我決定"],
        ["規模", "約 3.9 萬行程式，134 個後端測試"],
        ["現在", "自用中，還在開發。程式未公開"],
      ]}
    >
      <SystemMap map={map} />

      <Part title="三個關鍵決定">
        <Choice
          title="關機交給另一支程式"
          limit="雲端 GPU 開著就計費。負責工作的程式可能當掉，Mac 也可能睡著。"
          options={[
            { t: "工作結束時自己關", d: "最簡單，但程式當掉就沒有人關。" },
            { t: "三層各自關機", d: "工作自己關，Mac 的排程每 30 秒檢查，機器裡還有一支會自己釋放。", picked: true },
          ]}
          cost="三支程式都要維護。每次關完要等幾分鐘確認，連續做小工作會比較慢。"
        />
        <Choice
          title="認不出是誰的機器，就不關"
          limit="平台有時回答沒有機器，過一會兒卻多出一台沒有名字的。同一個帳號可能有別的程式在用。"
          options={[
            { t: "看到不認識的就關掉", d: "不會多花錢，但可能關掉別的工作。" },
            { t: "借之前先記編號，事後用編號認", d: "證明是自己借的才關，其他的留下紀錄並提醒。", picked: true },
          ]}
          cost="證明不了的機器要由人處理，處理之前會繼續計費。"
        />
        <Choice
          title="模型不能用，就停下來"
          limit="每部作品可以自己選模型，但不是每個模型都能用在每個步驟。"
          options={[
            { t: "自動換成別的模型", d: "不會中斷，但做完才發現風格不同，錢也花了。" },
            { t: "停下來說明原因", d: "由我決定要換模型，還是換做法。", picked: true },
          ]}
          cost="不能放著讓它一路做完，有時回來才看到停在半路。"
        />
      </Part>

      <Part title="壞掉的時候">
        <Trouble items={[
          { t: "工作做到一半中斷", d: "已經完成的都在 Mac 上，重跑同一個指令，只做缺的。" },
          { t: "Mac 睡著或斷網", d: "雲端機器裡的保險程式發現太久沒有消息，就把自己釋放。" },
          { t: "查不到機器狀態", d: "顯示「查不到」，不會寫成「已經關了」，下一輪再查。" },
          { t: "Mac 記憶體不夠", d: "畫圖和配音排隊跑。過程中監看用量，不夠就停下來。" },
          { t: "進度寫不進去", d: "工作照常進行，只是首頁少一行，不會因此中斷花錢的工作。" },
        ]} />
      </Part>

      <Part title="還沒解決的事">
        <ul>
          <li>長片和網頁各有一條製作流程，功能重疊，還沒有合成一條。</li>
          <li>場景圖、放大和配音打算搬到雲端，每集會多花多少目前只有估計。</li>
          <li>32 GB 的 Mac 不能同時跑畫圖模型和語言模型，要排開。</li>
        </ul>
      </Part>
    </WorkPage>
  );
}
