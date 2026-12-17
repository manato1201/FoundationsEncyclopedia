---
name: Packed Primitiveの基礎(Houdini)
category: DCC
subcategory: Houdini
summary: "ジオメトリ全体を1つのプリミティブの中に包み、複製や変換をその単位で扱えるようにする仕組み。"
operationSteps:
  - label: "元のジオメトリを確認する"
    note: "木1本など、面や点がたくさんあるジオメトリを用意する"
  - label: "Packで包む"
    note: "Pack SOPで、ジオメトリ全体を1つのpacked primitiveにする"
  - label: "packedのまま複製・変換する"
    note: "複製や移動・回転・拡縮を、packed primitive単位で行う"
  - label: "必要なときだけUnpackする"
    note: "中身の点や面を直接編集したいときは、Unpack SOPで展開する"
  - label: "展開せずに済む範囲を見極める"
    note: "配置だけならpackedのままにし、重い展開を必要な場所に限る"
visual:
  kind: zones
  question: "packedにすると、何が1つの単位になる?"
  legend:
    - { key: raw, label: "展開されたジオメトリ", tone: amber, mark: "面" }
    - { key: packed, label: "packed primitive", tone: blue, mark: "包" }
    - { key: copy, label: "複製したpacked", tone: green, mark: "複" }
  zones:
    - { id: src, label: "元のネットワーク", note: "点と面の集まり" }
    - { id: packed, label: "Packの出力", note: "1プリミティブに包む" }
    - { id: scene, label: "複製・配置先", note: "単位ごとに変換" }
    - { id: unpacked, label: "Unpack後", note: "中身を直接編集" }
  items:
    - { id: a, label: "木A" }
    - { id: b, label: "木B" }
    - { id: c, label: "木C" }
    - { id: d, label: "木D(元のまま)" }
    - { id: e, label: "木E" }
    - { id: trunk, label: "幹の点・面" }
    - { id: leaves, label: "葉の点・面" }
    - { id: branch, label: "枝の点・面" }
    - { id: inner, label: "中身は保持" }
  steps:
    - short: "元"
      place: { a: src, d: src, trunk: src, leaves: src, branch: src, b: null, c: null, e: null, inner: null }
      state: { a: raw, d: raw, trunk: raw, leaves: raw, branch: raw }
      highlight: [a, trunk, leaves, branch]
      verdict: "木Aは幹や葉など、多くの点と面からできている"
    - short: "Pack"
      place: { a: packed, inner: packed, trunk: null, leaves: null, branch: null }
      state: { a: packed, inner: packed }
      highlight: [a, inner]
      zoneFocus: [packed]
      verdict: "Packで木A全体が1つのpacked primitiveになる(中身は消えていない)"
    - short: "複製"
      place: { a: scene, b: scene, c: scene, inner: scene }
      state: { b: copy, c: copy }
      highlight: [a, b, c]
      zoneFocus: [scene]
      verdict: "木B・木Cへ複製し、位置や向きはpacked単位で変える"
    - short: "Unpack"
      place: { b: unpacked, trunk: unpacked, leaves: unpacked, branch: unpacked }
      state: { b: raw, trunk: raw, leaves: raw, branch: raw }
      highlight: [b, trunk, leaves, branch]
      zoneFocus: [unpacked]
      verdict: "木Bだけ中身を編集したいので、Unpackして幹・葉・枝の点と面に戻す"
    - short: "見極め"
      place: { e: packed }
      state: { e: packed }
      zoneFocus: [packed, scene]
      highlight: [a, c, e]
      verdict: "○ 配置だけの木A・木C・木Eはpackedのまま。展開は必要なものに限る"
  summary: "Packed Primitiveはジオメトリを包んだ1単位。複製・配置は包んだまま行い、中身の編集が要るときだけUnpackする。"
tips:
  - "点や面を直接触れないときは、packedのままになっていないか先に確かめる"
  - "複製前にPackしておくと、配置の変換を1単位で扱いやすくなる"
  - "全部をUnpackせず、編集するものだけ展開すると後段が軽くなる"
---

## 概要

Packed Primitiveは、ジオメトリ全体を1つのプリミティブの中に包んだもの。外から見るとプリミティブは1つだが、中には元の点・面・アトリビュートが保持されている。木や岩のような重いジオメトリをたくさん配置するときに、複製と変換を「1個の物」として扱えるのが利点。

## 仕組み

- **Pack SOP**: 入力ジオメトリをpacked primitiveに包む
- **Unpack SOP**: packed primitiveを、元の点と面のジオメトリに展開する
- packedのままでは、中身の個々の点や面は通常のジオメトリとしては見えない。外側のプリミティブに付くアトリビュートと、中身のアトリビュートは別物
- 複製したpacked同士は中身の定義を共有できるため、展開して複製するよりデータ量を抑えられる場合がある

## 具体例

木を100本配置する場面を考える。木1本が数千面あるとき、展開したまま100本に複製すると面の総数は100倍になる。先にPackしておけば、配置の段階では「packed primitiveが100個」として扱え、位置・回転・拡縮もその単位で与えられる。1本だけ枝を曲げたいときは、その1本だけUnpackして編集する。

## よくある誤解

- 「Packすると中身が消える」わけではない。Unpackすれば元のジオメトリに戻る
- 「packedのまま点に色を塗れる」わけではない。点単位の編集には展開が要る。外側のプリミティブ単位の属性付けとは区別する
- 「何でもPackすれば速くなる」わけではない。後段ですぐ全て展開するなら、包む手間だけが増える

## 実装例(コード)

ノードのつなぎ方の例(設定例):

```text
tree_geo(木のジオメトリ)
  -> Pack              … 1つのpacked primitiveに包む
  -> Copy to Points    … 配置先の点へ複製する
  -> Unpack            … 中身の編集が要る場合だけ付ける
```

[Copy to Pointsの基礎](/foundations/houdini-copy-to-points-basics)と組み合わせるのが典型的な使い方。

## まとめ

Packed Primitiveは「重いジオメトリを1個の物として扱う」ための包み。配置・複製は包んだまま、中身の編集はUnpackしてから、と使い分ける。
