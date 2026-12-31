import type { Metadata } from "next";
import ToolList from "@/components/ToolList";
import { projects } from "@/lib/site";

export const metadata: Metadata = { title: "工具" };

export default function Projects() {
  return (
    <section className="page wide">
      <h1>工具</h1>
      <p className="intro">名字有連結的，可以點進去看原始碼。</p>
      <ToolList projects={projects} as="h2" />
    </section>
  );
}
