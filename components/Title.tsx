const seg = new Intl.Segmenter("zh-Hant-TW", { granularity: "word" });
const closing = /^[，。、：；？！」』）》…\s]/;
const opening = /[「『（《]$/;

/** 中文標題：先在標點後換行，再不夠才在詞和詞之間換，不把一個詞拆開 */
export default function Title({ children }: { children: string }) {
  const clauses = children.match(/[^，：？！]+[，：？！」』）]*/g) ?? [children];
  return clauses.map((c, i) => {
    const words: string[] = [];
    for (const { segment } of seg.segment(c)) {
      const last = words.length - 1;
      if (last >= 0 && (closing.test(segment) || opening.test(words[last]))) words[last] += segment;
      else words.push(segment);
    }
    return <span className="nb" key={i}>{words.flatMap((w, j) => (j ? [<wbr key={j} />, w] : [w]))}</span>;
  });
}
