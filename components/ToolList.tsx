import type { Project } from "@/lib/site";

export default function ToolList({ projects, as: H = "h3" }: { projects: Project[]; as?: "h2" | "h3" }) {
  return (
    <ul className="tool-list">
      {projects.map((p) => (
        <li key={p.name}>
          <H>{p.repo ? <a href={p.repo}>{p.name}</a> : p.name}</H>
          <p>{p.summary}</p>
          <p className="where">
            {p.stack}
            {p.links?.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
          </p>
        </li>
      ))}
    </ul>
  );
}
