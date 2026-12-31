# Yen 的個人網站

Next.js（App Router，`output: "export"` 靜態輸出），推到 `main` 後由 GitHub Actions 部署到 GitHub Pages：https://yen0304.github.io

## 幫我寫文章時

- 新文章放在 `content/posts/<slug>.md`。slug 用英文小寫加連字號，例如 `coconut-reading-notes`，它就是網址 `/blog/<slug>/`。
  也可以跑 `npm run new -- "標題" slug` 產生檔案。
- Frontmatter 格式（欄位都要有）：

  ```yaml
  ---
  title: "文章標題"
  description: "一兩句摘要，會顯示在列表和分享預覽"
  date: "YYYY-MM-DD"   # 台灣時間
  tags: ["LLM", "latent reasoning"]
  draft: true          # 我確認過再改成 false 才會上線
  ---
  ```

- 同一天發好幾篇時，可以加 `order: 1`、`order: 2` 指定順序，小的在前；平常不用寫。
- 新寫的文章一律先設 `draft: true`，除非我說要直接發布。
- 內文用 GitHub 風格 Markdown：支援表格、`$行內數學$`、`$$獨立數學式$$`（KaTeX）、程式碼區塊（記得標語言，例如 ```python）。
- 不要在內文開頭再寫一個 `# 標題`，頁面會自動顯示 frontmatter 的 title。章節從 `##` 開始。
- 圖片放 `public/posts/<slug>/`，用 `![說明](/posts/<slug>/檔名.png)` 引用。
- 用繁體中文（台灣用語）寫，技術名詞保留英文原文。語氣是我自己的研究筆記：直接、具體，避免行銷腔和空泛的開場白。
- 引用論文或數據時附上連結；不確定的事實要標出來讓我查，不要編造。

## 其他內容

- 個人作品：`lib/works.ts` 的 `personal`（首頁入口）和 `smaller`（首頁只列文字的），頁面和系統頁同一套，放 `app/work/<slug>/page.tsx`。首頁上公司系統和個人作品各只有前兩個有圖，其餘列文字，順序就是陣列順序。
- 開源工具頁 `/projects/`：`lib/site.ts` 的 `projects` 陣列。導覽和首頁不放，網址保留。
- 系統頁：`app/work/<slug>/page.tsx`，架構圖的方塊和連線是頁面裡的資料，由 `components/Diagram.tsx` 畫。首頁入口和前後順序在 `lib/works.ts`。沒有證據的方塊不要畫。AI agent 平台（網址仍是 `/work/ai-knowledge-base/`）的兩張圖在 `lib/kb-map.ts`：`platformMap` 是整體，`kbMap` 是一份文件怎麼被查到；一張圖只回答一個問題。
- 首頁順序：首屏（含技術）和平台圖、工作經歷、其他公司系統、自己做的東西、文章、學歷與聯絡。沒有已發表的文章時，首頁文章區、導覽的「文章」和 RSS 連結會自動藏起來。
- 首頁是履歷：摘要、經歷、技術、學歷的文字在 `lib/resume.ts`，版面在 `app/page.tsx`。列印樣式在 `app/globals.css` 最後面，只印首頁履歷，改完要確認 A4 以一頁為目標、最多兩頁。
- 外觀規則：深色底只留給圖，文字放淺底；方塊的實心程度代表誰做的（實心是我、半實是和別人或 AI 一起、框線是現成的）；和 AI 一起寫的個人作品用 `withai`（半實），確定獨力設計的才用實心；對照圖不用實心；橘黃色只用在「目前這一步」。不要替系統各配一個顏色。
- 字型是自己切的 Yen Sans TC（IBM Plex Sans TC），已含常用字，平常不必重跑；要重切時看 `scripts/subset-font.py` 開頭。
- 關於頁：`app/about/page.tsx`。
- `content/archive/` 是 2021–2022 從舊 Hugo 網站轉回來的筆記，保持原樣不要改寫。舊網址 `/p/...` 的轉址由 `scripts/postbuild.mjs` 產生。

## 指令

- `npm run dev`：本機預覽（會顯示草稿）
- `npm run build`：產生 `out/`，送 PR 前跑一次確認沒有錯
- `SHOW_DRAFTS=1 npm run build`：預覽用，`out/` 也會包含草稿。不要拿這份去部署
