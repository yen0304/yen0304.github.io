import type { Metadata } from "next";
import Link from "next/link";
import PostList from "@/components/PostList";
import { byYear, list } from "@/lib/content";

export const metadata: Metadata = { title: "文章" };

export default function Blog() {
  const groups = byYear(list("posts"));
  const old = byYear(list("archive"));
  return (
    <section className="page">
      <h1>文章</h1>
      {groups.map(([year, entries]) => (
        <div className="year" key={year}>
          <h2>{year}</h2>
          <PostList entries={entries} base="/blog" />
        </div>
      ))}
      <p className="intro">
        2021 到 2022 年學後端時寫的筆記，保留原樣沒有更新，有些觀念現在看來不太對。<Link href="/archive/">關於這批舊筆記</Link>
      </p>
      {old.map(([year, entries]) => (
        <div className="year" key={year}>
          <h2>{year}</h2>
          <PostList entries={entries} base="/archive" />
        </div>
      ))}
    </section>
  );
}
