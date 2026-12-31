---
title: "每次查詢都要讀整份圖：在外面加一層 SQLite 索引"
description: "程式碼關聯圖是一個大 JSON，冷查詢要 3 到 11 秒。不改產生圖的工具，在外面建一個 SQLite 檔，查詢降到 15 到 50 毫秒。附可以直接跑的範例。"
date: "2027-01-01"
tags: ["SQLite", "Python", "知識庫", "MCP"]
order: 4
draft: false
---

我在公司發起並主要開發一套 AI 知識庫，裡面有一個功能，可以跨專案問「這個函式有誰在用」「改這裡會影響什麼」。背後是一份程式碼關聯圖，由現成工具掃描程式後產生，格式是 JSON：節點是函式和檔案，連線是誰呼叫誰。

圖的內容沒有問題，但每次冷查詢要 3 到 11 秒。人在網頁上等一次還可以忍受，AI 助手就不一樣了。它回答一個問題可能連續查好幾次，每次都要重新等。

## 時間花在哪裡

查詢只需要幾個節點和它們的鄰居，程式卻要先做完這些事：

```text
打開 JSON → 解析整份檔案 → 建出所有節點和連線 → 找到 5 個節點 → 回答
            └────────── 幾乎所有時間都在這裡 ──────────┘
```

圖越大，前面越久，和問題簡不簡單沒有關係。這時去改搜尋的演算法，幫助很有限，因為它本來就不是慢的那一段。

要確認自己的程式是不是這種情況，可以分別量「載入」和「查詢」的時間。載入占了大半，就適合用下面的做法。

## 先放在記憶體裡呢

很自然的想法是讓程式一直開著，圖只載入一次。只有一個常駐服務時，這樣做很簡單。

有好幾個程式要用時就麻煩了。網頁服務、命令列工具和提供給 AI 的 MCP 工具是不同的行程，每個都要載入一份，記憶體用量跟著加倍。重啟後的第一次查詢仍然很慢，圖更新時還要通知每個行程重新載入。

這裡要的是一個放在磁碟上、打開就能查、多個行程可以一起讀的東西。SQLite 剛好符合：它是一個檔案，不用另外架資料庫服務，Python 也內建支援。

## 在外面加一層

產生圖的工具保持原樣，它的 JSON 仍然是唯一的來源。另外寫一支程式，把 JSON 轉成 SQLite：

```text
現成工具 → graph.json（來源）→ build → graph.db（可以隨時重建）
                                          ↑
                         網頁、命令列、AI 工具都查這個檔
```

建索引的部分：

```python
import json, os, re, sqlite3

def words(name):
    spaced = re.sub(r"([a-z0-9])([A-Z])", r"\1 \2", name)
    return {w for w in spaced.replace("_", " ").lower().split() if len(w) > 2}

def build(src, dst):
    graph = json.load(open(src))
    tmp = dst + ".tmp"
    if os.path.exists(tmp):
        os.remove(tmp)
    db = sqlite3.connect(tmp)
    db.executescript("""
        CREATE TABLE node (id TEXT PRIMARY KEY, name TEXT, file TEXT);
        CREATE TABLE edge (src TEXT, dst TEXT);
        CREATE TABLE word (word TEXT, node TEXT);
    """)
    db.executemany("INSERT INTO node VALUES (:id, :name, :file)", graph["nodes"])
    db.executemany("INSERT INTO edge VALUES (:src, :dst)", graph["edges"])
    db.executemany("INSERT INTO word VALUES (?, ?)",
                   ((w, n["id"]) for n in graph["nodes"] for w in words(n["name"])))
    db.executescript("""
        CREATE INDEX edge_dst ON edge(dst, src);
        CREATE INDEX word_word ON word(word, node);
    """)
    db.commit()
    db.close()
    os.replace(tmp, dst)
```

有三個地方值得注意。

**名稱要先拆開。** 程式裡叫 `parseOrderToken`，人會問「order token 在哪裡解析」。`words` 把駝峰式和底線命名拆成單字，也丟掉兩個字元以下的詞，像 `id`、`to` 這種幾乎每個名稱都有，留著只會帶來一堆不相關的結果。

**索引的方向要配合問題。** 「誰在用它」是拿目的地找來源，所以索引建在 `(dst, src)`。如果也要問「它用了誰」，要再加一個 `(src, dst)`。

**寫好才換上去。** 先寫到暫存檔，完成後用 `os.replace` 換掉舊檔。重建到一半失敗，舊的索引還在，查詢不會中斷。已經打開舊檔的程式會繼續讀舊的，重新連線後才看到新的。

查詢只碰需要的幾列：

```python
def who_uses(db, query, limit=20):
    ws = sorted(words(query))
    marks = ",".join("?" * len(ws))
    return db.execute(f"""
        WITH hit AS (
            SELECT node FROM word WHERE word IN ({marks})
            GROUP BY node ORDER BY COUNT(*) DESC, node LIMIT 5
        )
        SELECT DISTINCT target.name, caller.name, caller.file
        FROM hit
        JOIN node target ON target.id = hit.node
        JOIN edge ON edge.dst = hit.node
        JOIN node caller ON caller.id = edge.src
        LIMIT ?""", (*ws, limit)).fetchall()
```

`hit` 先挑出符合最多單字的五個節點，再去找呼叫它們的人。字串拼進 SQL 的只有問號的數量，使用者輸入的內容仍然走參數。

## 量一次

實際系統的紀錄是冷查詢由 3 到 11 秒降到 15 到 50 毫秒。

上面的範例我用假資料另外量過：30 萬個節點、90 萬條連線，JSON 約 55 MB。在同一台 Mac 上，光是解析 JSON 要 0.35 到 0.47 秒；每次開新的 Python 行程連上 SQLite 查詢，是 15 到 26 毫秒，不含 Python 本身的啟動時間。這組數字只用來確認範例有效，資料和實際系統不同，不能拿來互相比較。

## 代價

建索引要時間，範例花了約 4 秒。檔案也變大，55 MB 的 JSON 變成 99 MB 的資料庫，因為多存了單字表和索引。每次圖更新後都要重建，忘記重建就會查到舊資料。

拆字也有極限。問「結帳」不會找到 `checkout`，中文問題要先轉成程式裡會用的英文，或另外搭配語意搜尋。

如果圖很小，或只有一個常駐程式在用，直接放在記憶體更省事。

## 現在會怎麼改

我會把來源檔的雜湊值和建立時間寫進資料庫，查詢時順便比對，過期就在回答裡註明。使用者看到舊答案不一定會發現，AI 更不會。

我也會先記錄常見的問題，再決定要建哪些索引。範例只服務「誰在用它」這一種問法，其他問法要先看有沒有人問。

要套用到自己的專案，可以找一個「每次都先讀完整份大檔」的查詢，分開量載入和查詢的時間。確認載入才是慢的那段之後，照上面的 `build` 改欄位名稱，就能先試出差多少。
