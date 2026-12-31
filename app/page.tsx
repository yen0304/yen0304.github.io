import Link from "next/link";
import { PrintButton } from "@/components/Client";
import Diagram, { Levels } from "@/components/Diagram";
import PostList from "@/components/PostList";
import { list } from "@/lib/content";
import { platformMap } from "@/lib/kb-map";
import { intro, research, schools, skills, years } from "@/lib/resume";
import { site } from "@/lib/site";
import { personal, personalIntro, smaller, works, type Work } from "@/lib/works";

const host = site.url.replace("https://", "");

function Entry({ w }: { w: Work }) {
  return (
    <>
      <h3><Link href={`/work/${w.slug}/`}>{w.name}</Link></h3>
      <p className="role">{w.role}</p>
      <p className="line">{w.line}</p>
      <p className="url">{host}/work/{w.slug}/</p>
    </>
  );
}
const Mini = ({ w }: { w: Work }) => <div className="plate"><Diagram plain kind="d" label={`${w.name}的簡圖`} {...w.mini} /></div>;

/** 前兩個有圖。系統一列一個、圖靠右；個人作品兩個並排、圖在上 */
const Featured = ({ items, pair }: { items: Work[]; pair?: boolean }) => (
  <ul className={pair ? "duo" : "rows"}>
    {items.map((w) => <li key={w.slug}><div className="row-text"><Entry w={w} /></div><Mini w={w} /></li>)}
  </ul>
);
/** 其餘縮成一行 */
const Brief = ({ items }: { items: Work[] }) => (
  <ul className="brief">{items.map((w) => <li key={w.slug}><Entry w={w} /></li>)}</ul>
);

export default function Home() {
  const posts = list("posts").slice(0, 4);
  const archiveCount = list("archive").length;
  const [lead, ...others] = works;
  return (
    <div className="cv on-plate">
      <section className="cv-top">
        <div className="cv-name">
          <h1>顏承恩</h1>
          <p>後端／全端工程師</p>
        </div>
        <div className="cv-intro">
          {intro.map((t) => <p key={t}>{t}</p>)}
          <p className="cv-contact">
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <a href={site.github}>{site.github.replace("https://", "")}</a>
          </p>
        </div>
        <dl className="cv-skills">{skills.map((k) => <div key={k.kind}><dt>{k.kind}</dt><dd>{k.items}</dd></div>)}</dl>
      </section>

      <section className="lead-work" aria-label={lead.name}>
        <h2 className="print-only">做過的系統</h2>
        <div className="lead-text"><Entry w={lead} /></div>
        <ul className="legend"><Levels nodes={platformMap.nodes} /></ul>
        <Diagram kind="d" label={platformMap.label} nodes={platformMap.nodes} edges={platformMap.edges} frames={platformMap.frames} />
        <Diagram plain kind="m" label={`${lead.name}的簡圖`} {...lead.mini} />
      </section>

      <section className="exp" id="work">
        <header>
          <h2>工作經歷</h2>
          <p>一家大型企業，軟體工程師，2022 年 3 月至今，在職</p>
        </header>
        {years.map((y) => (
          <div className="yr" key={y.year}>
            <h3>{y.year}</h3>
            <div>
              {y.jobs.map((j) => (
                <article key={j.what}>
                  <h4>{j.what}</h4>
                  <p className="role">{j.when}，{j.role}</p>
                  <div className="points">{j.points.map((t) => <p key={t}>{t}</p>)}</div>
                </article>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="works" id="works">
        <header><h2>其他公司系統</h2></header>
        <Featured items={others.slice(0, 2)} />
        <Brief items={others.slice(2)} />
      </section>

      <section className="projects" id="projects">
        <header>
          <h2>自己做的東西</h2>
          <p>{personalIntro}</p>
        </header>
        <Featured pair items={personal.slice(0, 2)} />
        <Brief items={personal.slice(2)} />
        <ul className="brief small">
          {smaller.map((k) => (
            <li key={k.name}>
              <h3>{k.name}</h3>
              <p className="links">{k.links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}</p>
              <p className="line">{k.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {posts.length > 0 && (
        <section className="writing" id="writing">
          <h2>文章</h2>
          <div>
            <PostList entries={posts} base="/blog" />
            <p><Link href="/blog/">看全部文章</Link>，包括 2021 到 2022 年學後端時寫的 {archiveCount} 篇筆記。</p>
          </div>
        </section>
      )}

      <section className="edu">
        <h2>學歷</h2>
        <dl>
          {schools.map((k, i) => (
            <div key={k.name}><dt>{k.name}</dt><dd>{k.dept}{k.state}{i === 0 && <span>{research}</span>}</dd></div>
          ))}
        </dl>
      </section>

      <section className="end">
        <h2>聯絡</h2>
        <p><a className="mail" href={`mailto:${site.email}`}>{site.email}</a></p>
        <PrintButton />
      </section>
    </div>
  );
}
