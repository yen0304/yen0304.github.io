"""把 IBM Plex Sans TC（SIL OFL 1.1）切成小檔，輸出到 app/fonts/。

瀏覽器只會下載頁面用得到的那幾片：site 是介面和履歷用的字，posts 是文章用的字，
c0、c1…是其餘的常用字（Big5 第一級 5401 字），所以平常加新文章或改字不必重跑。
想讓新字併回主檔時再跑一次：
  mkdir -p /tmp/plex && for w in Regular SemiBold; do curl -L -o /tmp/plex/$w.ttf \
    "https://raw.githubusercontent.com/IBM/plex/master/packages/plex-sans-tc/fonts/complete/ttf/hinted/IBMPlexSansTC-$w.ttf"; done
  uv run --with fonttools --with brotli python scripts/subset-font.py /tmp/plex

授權保留 "Plex" 這個名字，改過的檔不能沿用，所以輸出的字型改名叫 Yen Sans TC。
"""
import pathlib
import sys
from concurrent.futures import ProcessPoolExecutor

from fontTools import subset
from fontTools.ttLib import TTFont

root = pathlib.Path(__file__).resolve().parent.parent
out = root / "app/fonts"
FAMILY = "Yen Sans TC"
WEIGHTS = {"Regular": 400, "SemiBold": 600}
SLICE = 480


def chars(*globs):
    text = "".join(p.read_text("utf8") for g in globs for p in root.glob(g))
    return {ord(c) for c in text if ord(c) >= 0x20}


def big5_level1():
    found = set()
    for hi in range(0xA4, 0xC7):
        for lo in [*range(0x40, 0x7F), *range(0xA1, 0xFF)]:
            try:
                found.add(ord(bytes([hi, lo]).decode("big5")))
            except UnicodeDecodeError:
                pass
    return found


def groups():
    punct = {ord(c) for c in "，。、；：？！「」『』（）《》〈〉／－—…‧·～％＋＝→←↑↓×©–‘’“”"}
    site = chars("app/**/*.tsx", "components/*.tsx", "lib/*.ts") | punct | set(range(0x20, 0x7F)) | set(range(0xA0, 0x100))
    posts = chars("content/**/*.md") - site
    rest = sorted(big5_level1() - site - posts)
    return {"site": site, "posts": posts, **{f"c{i // SLICE}": set(rest[i : i + SLICE]) for i in range(0, len(rest), SLICE)}}


def cut(job):
    src, weight, name, want = job
    font = TTFont(src)
    codes = sorted(want & set(font.getBestCmap()))
    o = subset.Options(flavor="woff2", hinting=False, name_IDs=["*"],
                       layout_features=["kern", "liga", "ccmp", "locl", "tnum", "halt", "chws", "calt", "mark", "mkmk"])
    s = subset.Subsetter(o)
    s.populate(unicodes=codes)
    s.subset(font)
    style = pathlib.Path(src).stem
    for r in list(font["name"].names):
        if r.nameID in (1, 16):
            r.string = FAMILY
        elif r.nameID in (3, 4, 6):
            r.string = f"{FAMILY.replace(' ', '')}-{style}"
        elif r.nameID in (7, 18, 25):
            font["name"].names.remove(r)
    file = out / f"yen-sans-{weight}-{name}.woff2"
    subset.save_font(font, file, o)
    ranges = ",".join(f"U+{c:X}" for c in codes)
    return name, weight, len(codes), file.stat().st_size // 1024, (
        f'@font-face{{font-family:"{FAMILY}";font-weight:{weight};font-display:swap;'
        f'src:url("./{file.name}") format("woff2");unicode-range:{ranges}}}'
    )


if __name__ == "__main__":
    src = pathlib.Path(sys.argv[1])
    for old in out.glob("yen-sans-*.woff2"):
        old.unlink()
    jobs = [(str(src / f"{f}.ttf"), w, n, c) for f, w in WEIGHTS.items() for n, c in groups().items()]
    with ProcessPoolExecutor(4) as pool:
        done = list(pool.map(cut, jobs))
    for name, weight, n, kb, _ in done:
        print(weight, name, n, "字", kb, "KB")
    (out / "yen-sans.css").write_text("/* 由 scripts/subset-font.py 產生 */\n" + "\n".join(d[4] for d in done) + "\n")
