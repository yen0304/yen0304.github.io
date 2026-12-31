import type { Metadata } from "next";
import ToolList from "@/components/ToolList";
import { projects } from "@/lib/site";

export const metadata: Metadata = { title: "工具" };

export default function Projects() {
  return (
    <section className="page wide">
      <h1>開源工具</h1>
      <p className="intro">點名字可以看原始碼。</p>
      <ToolList projects={projects} as="h2" />
    </section>
  );
}
