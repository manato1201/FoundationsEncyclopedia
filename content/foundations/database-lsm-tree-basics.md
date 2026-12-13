---
name: "LSMツリーの基礎"
category: IT知識
subcategory: データベース
summary: "書き込みをメモリに溜めてから固まりで書き出すストレージ方式。書き込みが速い代わりに、読み取りと後片付けに工夫が要る。"
operationSteps:
  - label: "メモリ上の表に書く"
    note: "書き込みはまずメモリの並び替え済み表へ入る"
  - label: "固まりとして書き出す"
    note: "いっぱいになったら、変更しないファイルとして保存する"
  - label: "読み取りで探す"
    note: "新しい固まりから順に探し、最初に見つけた値が最新"
  - label: "固まりを併合する"
    note: "コンパクションで古い版と削除印を捨てる"
  - label: "書き込み増幅を見る"
    note: "併合のたびに同じデータを書き直すコストがある"
visual:
  kind: bars
  question: "書き込んだ値は、どこを経て永続化される?"
  approx: "件数と束数はこの例の模式。書き直し累計は同じ3件を繰り返し併合した場合"
  max: 8
  unit: "件"
  scaleLabel: "件数・束数"
  legend:
    - { key: mem, label: "メモリ上", tone: amber, mark: "揮" }
    - { key: file, label: "ファイル化済み", tone: green, mark: "○" }
    - { key: old, label: "古い版・削除印", tone: gray, mark: "旧" }
    - { key: cost, label: "書き直しコスト", tone: pink, mark: "増" }
  bars:
    - { id: mem, label: "メモリの表" }
    - { id: bundles, label: "固まり(SSTable)" }
    - { id: old, label: "古い版・削除印" }
    - { id: rewrite, label: "併合の書き直し累計" }
  steps:
    - short: "メモリに書く"
      values: { mem: 2, bundles: 1, old: 2, rewrite: 0 }
      labels: { mem: "a=9, d=4", bundles: "1束", old: "a=1, c=削除印", rewrite: "0件" }
      state: { mem: mem, bundles: file, old: old }
      focus: [mem]
      verdict: "新しいa=9とd=4は並び替え済みのメモリの表へ。古いa=1は固まりに残る"
    - short: "固まりで書き出す"
      values: { mem: 1, bundles: 2 }
      labels: { mem: "e=5", bundles: "2束" }
      focus: [bundles]
      verdict: "いっぱいになった表は、変更しないファイルとして順番に書き出す。束が1つ増え、新しいe=5はメモリに入る"
    - short: "読み取りで探す"
      labels: { bundles: "2束・a=9が先" }
      callout: { value: "a=9", label: "新しい束が先" }
      focus: [bundles]
      verdict: "読むときは新しい束から探す。aは新しいa=9が先に見つかり、それが最新"
    - short: "併合する"
      values: { bundles: 1, old: 0, rewrite: 3 }
      labels: { bundles: "1束に併合", old: "0件", rewrite: "3件を書き直し" }
      state: { rewrite: cost }
      focus: [bundles, rewrite]
      verdict: "コンパクションで束を併合し、古いa=1と削除印を捨てる。束に残るa=9・b=2・d=4は書き直され、e=5はメモリのまま"
    - short: "増幅を見る"
      values: { rewrite: 6 }
      labels: { rewrite: "もう1回で累計6件" }
      callout: { value: "累計6件", label: "書き直し" }
      focus: [rewrite]
      verdict: "○ 同じ3件をもう一度併合すれば書き直しは累計6件。速い書き込みの代償が書き込み増幅"
  summary: "メモリに溜めて固まりで書き出し、後で併合する。書き込み重視のストレージ方式。"
tips:
  - "存在しないキーの読み取りは全ての束を探すことになる。ブルームフィルタで大半を弾く製品が多い"
  - "コンパクションが追いつかないと読み取りが重くなる。束の数と遅れを監視する"
  - "削除は印を書くだけで、実データが消えるのは併合時。容量がすぐ減らない点に注意する"
---

## 概要

LSMツリー(Log-Structured Merge-tree)は、書き込みをいったんメモリ上の並び替え済みの表に溜め、いっぱいになったら変更しないファイルの固まりとして書き出すストレージ方式。書き込みが「順番に書く」形になるため速く、書き込みの多いデータベースやキーバリューストアで使われる。

## 仕組み

- 書き込みはメモリの表(メムテーブル)へ入る。障害に備え、通常は先にログへも書く([WAL](/foundations/database-wal-basics))
- 表がいっぱいになると、キー順に並んだ固まり(SSTableなどと呼ばれる)として書き出す。以後そのファイルは変更しない
- 同じキーへの更新は、新しい束に新しい値として書かれる。読み取りは新しい束から順に探し、最初に見つけた値が最新
- 束が増えると読み取りが重くなるため、コンパクションで束同士を併合し、古い版と削除の印を捨てる

## つまずきやすい点

- 併合のたびに同じデータを書き直すため、実際に書く量は元の書き込みより増える(書き込み増幅)。ディスクの寿命と帯域に効く
- 削除は「削除印」を書くだけで、容量が減るのは併合後。消したのに容量が減らないのは仕様のことが多い
- 読み取りの速さは束の数と、存在しないキーを弾く仕組み(ブルームフィルタなど)の有無で大きく変わる

## 操作例

```text
1. key=A に 1 を書く → メモリの表へ
2. 表がいっぱいになり、束1としてファイルへ書き出す
3. key=A に 2 を書く → 新しいメモリの表へ
4. key=A を読む → 新しい方から探して 2 が返る
5. コンパクションで束を併合し、A=1 の古い版を捨てる
```
