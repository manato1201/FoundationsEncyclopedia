---
name: "git logとgit blameで履歴を調べる基礎"
category: "IT知識"
subcategory: "バージョン管理"
summary: "logでコミットの流れを、blameで行ごとの最終変更コミットを調べる読み取り専用の調査コマンド。原因の特定はbisectと使い分ける。"
operationSteps:
  - label: "logで最近の流れを見る"
    note: "onelineとgraphで形をつかむ"
  - label: "ファイルや文字列で絞る"
    note: "パス指定や-Sで変更を探す"
  - label: "blameで行の出所を見る"
    note: "各行を最後に変えたコミットが出る"
  - label: "そのコミットの中身を見る"
    note: "showで差分とメッセージを確認する"
  - label: "範囲を絞って繰り返す"
    note: "行範囲指定で調査を狭める"
visual:
  kind: grid
  question: "blameは、ファイルの各行に何を対応づける?"
  legend:
    - { key: c1, label: "コミットc1", tone: blue, mark: "1" }
    - { key: c2, label: "コミットc2", tone: green, mark: "2" }
    - { key: c3, label: "コミットc3", tone: amber, mark: "3" }
  rows: ["1行目", "2行目", "3行目", "4行目"]
  cols: ["出所コミット", "作者", "内容"]
  rowLabel: "ファイルの行"
  colLabel: "blameの出力"
  steps:
    - short: "log"
      verdict: "まずlogでc1→c2→c3の流れとメッセージを見る"
    - short: "絞る"
      cells: { "0,0": c1, "0,1": c1, "0,2": c1 }
      values: { "0,0": "c1", "0,1": "A", "0,2": "line1" }
      focus: ["0,0"]
      verdict: "パス指定や-Sで、関係するコミットを絞り込む"
    - short: "blame"
      cells: { "1,0": c2, "1,1": c2, "1,2": c2, "2,0": c2, "2,1": c2, "2,2": c2, "3,0": c3, "3,1": c3, "3,2": c3 }
      values: { "1,0": "c2", "1,1": "B", "1,2": "line2改", "2,0": "c2", "2,1": "B", "2,2": "line3", "3,0": "c3", "3,1": "A", "3,2": "line4" }
      focus: ["1,0", "3,0"]
      verdict: "○ 各行を最後に変更したコミットと作者が並ぶ"
    - short: "show"
      focus: ["1,2"]
      verdict: "気になる行のコミットをgit showで開き、差分と理由を読む"
    - short: "絞り直す"
      focus: ["1,0", "2,0"]
      verdict: "blame -L 2,3 のように行範囲を絞ると大きなファイルでも追える"
  summary: "logは流れ、blameは行の出所。どちらも履歴を変えない調査用コマンド。"
tips:
  - "blameの作者は犯人探しではなく、経緯を聞く相手と理由の手がかりとして使う"
  - "文字列が消えたコミットはgit log -Sで探すと、差分検索で見つけやすい"
  - "整形だけのコミットでblameが埋まる場合は、-wで空白の変更を無視できる"
---

## 概要

`git log` はコミット履歴の流れを、`git blame` はファイルの各行を最後に変更したコミットを表示する、どちらも履歴を変更しない調査用コマンド。不具合の混入時期や、コードの意図を調べる入口になる。範囲を二分して原因コミットを特定する場合は[git bisect](/foundations/git-bisect-basics)が向く。

## 仕組み

```bash
git log --oneline --graph --decorate   # 流れを1行ずつ図で見る
git log --oneline -- src/app.ts        # 特定ファイルの履歴だけ
git log -S "fetchUser" --oneline       # その文字列の増減があったコミット
git blame src/app.ts                   # 行ごとの最終変更コミット
git blame -L 10,20 src/app.ts          # 10〜20行目だけ
git show <コミット>                     # 差分とメッセージを見る
```

blameの出力は「コミットID・作者・日時・行番号・内容」の順に並ぶ。行が移動しただけの場合などは、追跡の精度に限界がある点に注意する。

## つまずきやすい点

- blameが示すのは「最後にその行を変えたコミット」であって、元の作者や意図とは限らない。整形コミットが挟まると出所が上書きされる
- -pを付けても、マージコミットは既定で差分が出ないことがある。流れを見る用途と差分を見る用途を分ける
- 履歴を書き換えた後はコミットIDが変わるため、古いメモのIDは参照できなくなることがある

## 操作例

```bash
$ git log --oneline
34ddff5 fix: second
61b3747 feat: first

$ git blame a.txt
^61b3747 (A 2026-12-12 15:30:12 +0000 1) line1
34ddff5 (B 2026-12-12 15:30:12 +0000 2) line2 changed
```

先頭の `^` は、その行が履歴の最初のコミットからあることを示す。
