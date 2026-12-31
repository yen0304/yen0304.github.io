---
title: "借來的 GPU 怎麼確定會關：把關機交給另一支程式"
description: "程式會當、筆電會睡著，雲端 GPU 還在計費。這篇講我的影片工具怎麼用三層關機、心跳和花費上限處理，附一支可以改來用的看門程式。"
date: "2027-01-01"
tags: ["雲端 GPU", "Python", "自動化"]
order: 3
draft: false
---

我有一套自己用的影片工具，網頁、配音和剪接在 Mac 上跑，生成影片時才向 Colab 借 GPU。程式大多由 AI 寫，要守住哪些事由我決定。

其中一件是機器一定要關。GPU 從開機到釋放都在扣額度，不管它有沒有在工作。一次工作可能跑好幾個小時，我不會一直坐在旁邊看。

## 寫在程式最後一行不夠

最直接的做法是工作結束就關機，再用 `finally` 包起來，出錯也會執行：

```python
machine = open_gpu()
try:
    make_video(machine)
finally:
    machine.stop()
```

這段該寫，但有幾種情況跑不到最後一行：

- 程式被系統強制結束，或整台電腦重開。
- 筆電睡著或斷網，關機指令送不出去。
- 程式卡在等待，沒有出錯，也永遠不會結束。
- 關機指令送了，雲端沒有回應，程式卻當作已經關好。

它們有同一個弱點：負責關機的，就是可能出問題的那支程式。

## 三層，各自處理不同的壞法

```text
第一層  工作程式自己關       → 正常做完、一般錯誤
第二層  Mac 的系統排程       → 工作程式當掉、卡住、花太多、跑太久
        每 30 秒執行一次
第三層  GPU 機器裡的小程式   → Mac 睡著或斷網
        太久沒收到消息就自己釋放
```

第二層是主角。它由 macOS 的 launchd 啟動，每 30 秒跑一次就結束，沒有常駐程式會當掉。所有狀態都放在檔案裡，和工作程式完全分開。

它看五件事，有一件成立就關機：工作說做完了、超過時限、花費到上限、工作程式不在了、太久沒有心跳。心跳是工作程式有進展時去更新一個檔案的時間。只檢查程式在不在，抓不到卡住的情況，所以兩個都要。

## 可以改來用的版本

下面是簡化過的看門程式。`cloud` 要換成你用的雲端指令，需要能查花費、列出機器和關機。

```python
import json, os, subprocess, time
from pathlib import Path

HOME = Path(os.environ.get("DOG_HOME", Path.home() / ".gpu-watchdog"))
GUARD, BEAT, DONE = HOME / "guard.json", HOME / "beat", HOME / "done"
CLOUD = os.environ.get("CLOUD_CLI", "cloud")

def cloud(*args):
    try:
        p = subprocess.run([CLOUD, *args], capture_output=True, text=True, timeout=60)
    except (OSError, subprocess.TimeoutExpired):
        return None                       # 查不到，不等於沒有
    return p.stdout if p.returncode == 0 else None

def alive(pid):
    try:
        os.kill(pid, 0)
    except ProcessLookupError:
        return False
    except PermissionError:
        pass
    return True

def save(g):
    tmp = GUARD.with_suffix(f".{os.getpid()}.tmp")
    tmp.write_text(json.dumps(g))
    os.replace(tmp, GUARD)                # 兩次檢查重疊時也不會寫壞

def arm(name, pid, hours, max_cost):
    if GUARD.exists():
        raise SystemExit("上一台還沒確認關好")
    spent = cloud("spent")
    if spent is None:
        raise SystemExit("讀不到花費，不開機")
    HOME.mkdir(exist_ok=True)
    DONE.unlink(missing_ok=True)
    BEAT.touch()
    save({"name": name, "pid": pid, "deadline": time.time() + hours * 3600,
          "start": float(spent), "max_cost": max_cost})

def reason(g, spent):
    if DONE.exists():
        return "做完了"
    if time.time() > g["deadline"]:
        return "超過時限"
    if spent is not None and float(spent) - g["start"] >= g["max_cost"]:
        return "花到上限"
    if not alive(g["pid"]):
        return "工作程式不在了"
    if time.time() - BEAT.stat().st_mtime > 900:
        return "15 分鐘沒有心跳"
    return ""

def tick():
    if not GUARD.exists():
        return
    g = json.loads(GUARD.read_text())
    g["why"] = g.get("why") or reason(g, cloud("spent"))
    save(g)
    if not g["why"]:
        return
    cloud("stop", g["name"])
    machines = cloud("list")
    if machines is not None and g["name"] not in machines.split():
        GUARD.unlink()                    # 清單裡真的沒有，才算關好

if __name__ == "__main__":
    tick()
```

用 launchd 或 cron 定期執行它。工作程式的順序是先 `arm`，再開機，過程中更新 `beat`，最後建立 `done`。

## 幾個容易漏掉的地方

**先看門，再開機。** 反過來做，開機成功到看門啟動之間如果當掉，那台機器就沒有人管。我的工具把檢查放在借機器的共用入口，看門程式沒有在看這一台，就不會送出請求。

**查不到和沒有要分開。** 雲端指令失敗時，`cloud` 回傳 `None`。如果把它當成空清單，網路一斷就會顯示「已經關好」。範例會保留紀錄，下次再試。

**重新啟動不能重算預算。** 工作中斷後接著做，花費起點和時限要沿用原本的。範例直接拒絕重複啟用；我的工具允許接續，但會保留舊的起點。

**花費數字會慢半拍。** 帳單更新有延遲，所以工作程式還會用「單價乘以開機時間」自己算一份，取比較大的那個。上限也要留一點空間。

第三層放在 GPU 機器裡，概念一樣，看心跳檔案有多舊，另外也有最長執行時間。我的長片流程把心跳設成 20 分鐘，超過任何一個就呼叫平台的釋放功能。

## 機器可能晚到

還有一種狀況比較少見：平台回答「現在沒有機器」，過一會兒卻開出一台，而且沒有名字。

同一個帳號可能有好幾支程式在用，看到不認識的就關掉，可能會關到別的工作。我的工具在送出請求前先寫下一個隨機編號，之後用編號去問平台，確認是自己要的才關。無法確認就留下紀錄，讓人來看。

關機後也會再觀察約五分鐘，確認沒有晚到的機器，才讓下一個工作借。上面的簡化版沒有處理這件事。

## 不開機也能測

這類程式最怕要用時才發現沒效。測試不需要真的 GPU，寫一個假的雲端指令就好：查花費時讀一個檔案，關機時刪掉另一個檔案。

接著逐一製造狀況：把時限設成過去、把花費改高、給一個已經結束的程式編號、把心跳時間改舊、放上完成檔。每次都確認假機器真的不見了。最後再讓假指令失敗一次，確認它不會誤報關好。這六種我都用上面的範例跑過。

## 代價

三層就有三份要維護，平台改了指令格式，看門程式也要跟著改。心跳期限太短會誤殺正在下載大檔的工作，太長會多花錢。關完還要等幾分鐘，連續跑很多小工作時會覺得慢。

如果平台本身就有最長執行時間或花費上限，先把它打開。那一層離機器最近，也不會受你的電腦影響。

現在重做，我會從第一天就先寫看門程式和假的雲端指令，再寫真正要跑的工作。你手上如果已經有會開機器的腳本，可以先做一個小測試：用假指令跑到一半，把腳本強制結束，看看有沒有誰會去關機。
