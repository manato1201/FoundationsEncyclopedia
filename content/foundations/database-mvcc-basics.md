---
name: "MVCC(多版型同時実行制御)の基礎"
category: IT知識
subcategory: データベース
summary: "行を上書きせず版を重ねることで、読み手は古い版を、書き手は新しい版を同時に扱える仕組み。"
operationSteps:
  - label: "読み手がスナップショットを取る"
    note: "T2は開始時点の在庫10を見る約束になる"
  - label: "書き手が新しい版を作る"
    note: "T1は在庫9の新しい版を書き、古い版は残る"
  - label: "読み手は古い版を読む"
    note: "T2には10が見え続け、書き手も待たされない"
  - label: "書き手が確定する"
    note: "以後に始まる読み手には9が見える"
  - label: "古い版を掃除する"
    note: "誰も見なくなった版は回収される"
visual:
  kind: zones
  question: "書き換えの最中、読み手にはどちらの値が見える?"
  legend:
    - { key: old, label: "古い版", tone: blue, mark: "旧" }
    - { key: new, label: "新しい版", tone: green, mark: "新" }
    - { key: actor, label: "読み手・書き手", tone: amber, mark: "人" }
  zones:
    - { id: t2, label: "読み手T2", note: "開始時点を見る" }
    - { id: store, label: "保存領域", note: "版が重なって残る" }
    - { id: next, label: "次の読み手", note: "確定後に始まる" }
  arrows: false
  items:
    - { id: t2see, label: "10が見える" }
    - { id: v10, label: "在庫10の版" }
    - { id: v9, label: "在庫9の版" }
    - { id: t1, label: "書き手T1" }
    - { id: waitnext, label: "まだ9は見えない" }
    - { id: nextsee, label: "9が見える" }
    - { id: gc, label: "10の版を回収" }
  steps:
    - short: "スナップショット"
      place: { t2see: t2, v10: store, waitnext: next }
      state: { t2see: old, v10: old, waitnext: actor }
      highlight: [t2see]
      verdict: "T2は開始時点の在庫10を見る約束(スナップショット)"
    - short: "新しい版を作る"
      place: { t1: store, v9: store }
      state: { t1: actor, v9: new }
      highlight: [v10, v9]
      zoneFocus: [store]
      verdict: "T1は上書きせず9の版を重ねる。保存領域に10と9が2枚重なる"
    - short: "古い版を読む"
      highlight: [t2see, v9]
      verdict: "T2には10が見え続け、T1も待たされない。読みと書きが並行する"
    - short: "確定する"
      place: { waitnext: null, nextsee: next, t1: null }
      state: { nextsee: new }
      highlight: [nextsee]
      verdict: "T1が確定すると、以後に始まる読み手には9が見える"
    - short: "古い版を掃除"
      place: { t2see: null, v10: null, gc: store }
      state: { gc: actor }
      highlight: [gc, v9]
      verdict: "○ T2が終われば10の版は誰も見ていないので回収される。長い読み取りは回収を遅らせる"
  summary: "行の版を重ね、読み手は開始時点の版を読む。読みと書きが互いを待たせにくい。"
tips:
  - "長時間開いたままのトランザクションは古い版の回収を止める。分析用クエリの放置に注意する"
  - "同じ行を同時に書くと、後発が待たされたり失敗したりする。版があっても書き同士は競合する"
  - "版の保持方法や回収の仕組みは製品ごとに違う。肥大化の兆候と対処は製品の用語で調べる"
---

## 概要

MVCC(Multi-Version Concurrency Control)は、行を更新するときに古い値を上書きせず、新しい版として重ねて持つ方式。読み手は自分の開始時点で見えていた版を読み続けるため、書き手の確定を待たずに済み、書き手も読み手を待たせにくい。

## 仕組み

- 各版には「いつ作られ、いつ置き換えられたか」の情報が付き、読み手は自分のスナップショット(開始時点)で有効だった版を選ぶ
- 確定前の新しい版は、他の読み手には見えない。確定後に始まった読み手から見える
- 誰のスナップショットからも見えなくなった古い版は、掃除の仕組みで回収される
- どの分離レベルでどう見えるかは製品の実装による([分離レベル](/foundations/database-isolation-levels-basics)と組み合わせて理解する)

## つまずきやすい点

- 長いトランザクションが開いていると、その間ずっと古い版を回収できない。表や索引が膨らむ原因になる
- 版があるのは読みと書きの競合を減らすためで、同じ行への同時書き込みは依然として競合する。待つか失敗するかは製品による
- 「読んだ値に基づいて書く」処理では、読んだ後に値が変わっている可能性がある。更新条件に元の値を入れるなどの工夫が要る場合がある

## 操作例

```text
時刻1  T2 開始。在庫は10
時刻2  T1 が在庫を9に更新して確定
時刻3  T2 が在庫を読む → 10(開始時点の版)
時刻4  T2 終了
時刻5  新しい読み手が在庫を読む → 9(最新の版)
```

時刻3で10が見えるかどうかは分離レベルの設定にもよる。使う製品で、どの設定のときにこの見え方になるかを確認する。
