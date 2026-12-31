export const site = {
  name: "顏承恩 Yen",
  title: "顏承恩 Yen",
  url: "https://yen0304.github.io",
  description: "後端／全端工程師，2022 年起在大型企業做內部系統。工作經歷、做過的系統和架構圖。",
  email: "asce55123@gmail.com",
  github: "https://github.com/yen0304",
};

export type Project = {
  name: string;
  summary: string;
  stack: string;
  repo: string;
  links?: { label: string; href: string }[];
};

// 想加或改作品，直接編輯這個陣列
export const projects: Project[] = [
  {
    name: "pretok",
    summary: "多國語言輸入的前處理工具。文字送進模型之前，先翻成它擅長的語言。模型不用換，也不用重新訓練。",
    stack: "Python",
    repo: "https://github.com/yen0304/pretok",
  },
  {
    name: "Agent-ROI",
    summary: "AI 用量統計工具。讀電腦裡 Claude Code、Codex、Copilot、Cursor 留下的紀錄，按主題算出每件事用掉多少 token。",
    stack: "Python · PyPI",
    repo: "https://github.com/Agent-ROI/agent-roi",
    links: [{ label: "PyPI", href: "https://pypi.org/project/agent-roi-tracker/" }],
  },
  {
    name: "xlex",
    summary: "給 AI agent 用的 Excel 命令列工具，能讀寫、排版、轉換 .xlsx，不必另外開 Excel。",
    stack: "Rust",
    repo: "https://github.com/yen0304/xlex",
  },
  {
    name: "Skill Dock",
    summary: "VS Code 和 Cursor 的擴充套件。跨專案瀏覽、建立、匯入 agent skill，不必每個專案各存一份。",
    stack: "TypeScript · VS Code",
    repo: "https://github.com/yen0304/Skill-Dock",
    links: [{ label: "Marketplace", href: "https://marketplace.visualstudio.com/items?itemName=skill-dock.skill-dock" }],
  },
  {
    name: "NestJS Starter Kit",
    summary: "NestJS 加 Prisma 的起手式，嚴格型別、測試和 CI/CD 都先接好。",
    stack: "TypeScript · NestJS",
    repo: "https://github.com/yen0304/nestjs-starter-kit",
  },
];
