import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "關於" };

export default function About() {
  return (
    <section className="page prose-page">
      <h1>關於</h1>
      <div>
        <p className="first">我是顏承恩，大家叫我 Yen，住在高雄。</p>
        <p>2022 年 3 月起在一家大型企業做內部系統，主力是後端，也寫前端、顧上線和雲端環境。2026 年主要做三件事：替部門架設並營運 AI agent 平台、雲端搬遷，還有一套舊系統的升級。<Link href="/#works">看這些系統</Link></p>
        <p>下班後做自己的東西，程式多半和 AI 一起寫，要做什麼、怎麼取捨由我決定。Skill Dock 是 VS Code 擴充套件，用來管理 AI 寫程式工具的技能檔，已經上架。好煮意是 iOS App，勾選冰箱裡的食材，就告訴你今天能煮什麼，正在準備上架。<Link href="/#projects">看個人作品</Link></p>
        <p>我也在中山大學念資管在職碩士，研究語言模型的潛在推理：模型不把推理寫成文字時，內部怎麼運作。</p>
        <p>做事時，我會先寫清楚怎樣才算做完。升級舊系統時，AI 兩次回報完成，實際檢查都沒過，後來改成檢查全部通過才算數。會花錢的東西，我會先想好怎麼停。我的影片工具要借雲端 GPU，自動關機沒有啟動，就不准開機器。</p>
        <p>想聯絡可以寄信到 <a href={`mailto:${site.email}`}>{site.email}</a>，或到 <a href={site.github}>GitHub</a> 找我。</p>
      </div>
    </section>
  );
}
