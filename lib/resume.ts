// 首頁履歷的文字：摘要、技術、經歷、學歷。要改內容改這個檔就好。
export type Job = { what: string; when: string; role: string; points: string[] };
export type Year = { year: string; tone: string; jobs: Job[] };

export const intro = [
  "軟體工程師，2022 年 3 月起在一家大型企業做內部系統，現職。主力是後端，也寫前端、顧上線流程和雲端環境。",
  "2026 年替部門架設並營運 AI agent 平台，執行雲端搬遷，也交辦 AI 升級舊系統，要求檢查全過才算完成。",
];

export const skills = [
  { kind: "語言", items: "TypeScript、JavaScript、Python、SQL" },
  { kind: "框架", items: "Node.js、NestJS、React" },
  { kind: "資料庫", items: "PostgreSQL、SQL Server" },
  { kind: "部署與雲端", items: "Docker、Kubernetes、Azure、Terraform、Argo CD、GitLab CI" },
  { kind: "AI 應用", items: "RAG、MCP" },
];

export const years: Year[] = [
  {
    year: "2026",
    tone: "red",
    jobs: [
      {
        what: "部門的 AI agent 平台",
        when: "10 月起",
        role: "架設、營運和主要開發",
        points: ["同事和 AI 能查公司的文件和程式碼，AI 會查問題、開單、照流程做事，要動正式環境就送人核准。"],
      },
      {
        what: "雲端搬遷",
        when: "6 月至 12 月",
        role: "執行主力，方向由公司決定",
        points: ["用 Terraform 定義環境。另開一條上線路徑，十多個系統搬遷時，新舊環境都能出版本。"],
      },
      {
        what: "舊系統升級",
        when: "11 月起",
        role: "交辦，要求檢查全過才算完成，程式大多由 AI 寫",
        points: ["18 萬行後端升到 Node.js 22 和 TypeScript，八十多項自動檢查全過，目前只到測試環境。"],
      },
      {
        what: "排程系統的開發與維運",
        when: "2025 年 10 月起",
        role: "主要開發",
        points: ["在既有的 Node.js 排程系統上，做下載重試、告警彙總和資料同步。"],
      },
    ],
  },
  {
    year: "2025",
    tone: "violet",
    jobs: [
      {
        what: "營運監控平台",
        when: "2024 年 9 月起",
        role: "建立專案，之後多人共同開發",
        points: ["七個指標服務共用的假日清單分不出補班日，我改成一份行事曆，假日一改就重算受影響的預測。也修好跨年、月初是週日、排程跨月的日期錯誤，補上測試。"],
      },
      {
        what: "倉儲物流模擬工具",
        when: "7 月至 9 月",
        role: "起頭，主要開發之一",
        points: ["用 Python 和 OR-Tools 試算人力配置，我寫求解、文字轉 SQL 和快取。只到測試環境。"],
      },
      {
        what: "資料庫程式版控工具",
        when: "10 月起",
        role: "起頭，主要開發之一",
        points: ["把 PostgreSQL 和 SQL Server 的預存程序、檢視表和函式納入版控。"],
      },
    ],
  },
  {
    year: "2024",
    tone: "green",
    jobs: [
      {
        what: "訂單重平衡系統",
        when: "全年",
        role: "後端主要開發，前端主要由同事寫",
        points: ["用 NestJS 寫放行、審批、履行追蹤和通知。4 月進正式環境，同年上版 52 次。"],
      },
    ],
  },
  {
    year: "2023",
    tone: "yellow",
    jobs: [
      {
        what: "排程操作畫面",
        when: "10 月至 12 月",
        role: "前後端開發",
        points: ["在畫面上修改和重跑排程，不必再進資料庫，送出前先顯示會執行的 SQL。"],
      },
      {
        what: "自動上線流程",
        when: "3 月至 5 月",
        role: "主管指派，我接手完成",
        points: ["測試版和正式版從人工上線改成同一條流程，用到 2025 年專案結束。"],
      },
    ],
  },
  {
    year: "2022",
    tone: "blue",
    jobs: [{ what: "資料庫開發", when: "下半年起", role: "軟體工程師", points: ["寫檢視表、預存程序和資料同步。"] }],
  },
];

export const schools = [
  { name: "國立中山大學", dept: "資訊管理碩士在職專班", state: "（就讀中）" },
  { name: "國立高雄第一科技大學", dept: "電腦與通訊工程系", state: "" },
];
export const research = "研究語言模型的潛在推理：模型不把推理過程寫成文字時，內部怎麼運作。";
