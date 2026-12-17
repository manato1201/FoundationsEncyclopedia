---
name: Object Mergeの基礎(Houdini)
category: DCC
subcategory: Houdini
summary: "別のオブジェクトにあるSOPの結果を、パスで参照して自分のネットワークへ取り込むノード。"
operationSteps:
  - label: "取り込み元の出力を決める"
    note: "別オブジェクトのネットワークで、取り込みたい結果のノードを決める"
  - label: "Object Mergeでパスを指定する"
    note: "線でつなぐのではなく、ノードのパスを書いて参照する"
  - label: "変換の扱いを選ぶ"
    note: "ワールド上の位置が合うよう座標系を変換する形など、変換の仕方を選ぶ(変換しない形もある)"
  - label: "後段で使う"
    note: "取り込んだジオメトリを、複製や変形などの後段処理に渡す"
  - label: "元を変えて追随を確認する"
    note: "取り込み元を変更すると、参照先の結果も変わることを確かめる"
visual:
  kind: graph
  directed: true
  question: "別のオブジェクトのジオメトリは、どう取り込む?"
  legend:
    - { key: src, label: "取り込み元", tone: amber, mark: "元" }
    - { key: ref, label: "パス参照", tone: blue, mark: "参" }
    - { key: done, label: "追随OK", tone: green, mark: "✓" }
  nodes:
    - { id: rock, label: "rock / OUT", x: 22, y: 22 }
    - { id: merge, label: "Object Merge", x: 78, y: 22, hidden: true }
    - { id: copy, label: "Copy to Points", x: 78, y: 78, hidden: true }
    - { id: out, label: "OUT", x: 22, y: 78, hidden: true }
  edges:
    - { id: e1, from: rock, to: merge, label: "パス参照" }
    - { id: e2, from: merge, to: copy }
    - { id: e3, from: copy, to: out }
  steps:
    - short: "元の出力"
      nodes: { rock: src }
      notes: { rock: "岩のgeo" }
      focus: [rock]
      verdict: "岩のオブジェクト側で、取り込みたい結果のノード(OUT)を決める"
    - short: "パス指定"
      nodes: { merge: ref }
      edges: { e1: ref }
      focus: [merge]
      verdict: "線ではなくパス(/obj/rock/OUT)を書いて参照する"
    - short: "変換の扱い"
      focus: [merge]
      callout: { value: "変換", label: "座標系の扱いを選ぶ" }
      verdict: "元のワールド位置に合うよう座標系を変換するなど、変換の仕方をここで選ぶ"
    - short: "後段へ"
      nodes: { copy: ref, out: ref }
      edges: { e2: ref, e3: ref }
      notes: { out: "結果" }
      focus: [copy, out]
      verdict: "取り込んだ岩を、配置先の点へ複製する後段処理に渡す"
    - short: "追随"
      nodes: { rock: done, merge: done, copy: done, out: done }
      edges: { e1: done, e2: done, e3: done }
      focus: [rock, merge, copy, out]
      verdict: "○ 元の岩を直せば、参照している先の結果も一緒に変わる"
  summary: "Object Mergeはパスによる参照。コピーではなく参照なので、元を直すと取り込み先にも反映される。"
tips:
  - "参照先のノード名を変えるとパスが切れるので、OUTなど安定した名前を指す"
  - "位置がずれたら、座標系変換の選び方が合っているか確かめる"
  - "同じジオメトリを複数箇所で使うときは、複製せず参照でそろえる"
---

## 概要

Object Mergeは、別のオブジェクト(OBJ)の中にあるSOPの結果を、自分のSOPネットワークへ取り込むためのノード。ジオメトリをコピーして貼るのではなく、ノードのパスを書いて参照する点が要になる。

## 仕組み

- 参照はパスで指定する。例えば岩のオブジェクトの出力ノードなら `/obj/rock/OUT` のような形
- 参照なので、取り込み元のネットワークを変更すると、取り込み先の結果も追随して変わる
- 相手オブジェクト自体に付いている変換(位置・回転・拡縮)を含め、ワールド上の位置が合うようこのオブジェクトの座標系へ変換する形、変換しない形、指定した別オブジェクトの座標系へ変換する形から選べる。変換しないと、ジオメトリだけが相手のローカル座標のまま入ってくる
- 取り込んだ後は通常のジオメトリとして、後段のノードで自由に加工できる

## 具体例

岩のアセットを1つのオブジェクトで作り、地形のオブジェクト側でObject Mergeにより取り込んで配置に使う。岩の形を直したくなったら、岩側のネットワークだけを修正すれば、地形側の配置結果にもそのまま反映される。配置用にコピーを何個も持つ必要がない。

## よくある誤解

- 「取り込んだ時点でコピーされる」わけではない。参照が生きている間は元の変更に追随する
- 「位置が合わないのはジオメトリのせい」とは限らない。座標系変換の選び方で、入ってくる位置が変わる
- 参照先のノードを削除・改名すると参照が切れる。取り込み口には名前の安定した出力ノードを用意すると壊れにくい

## 実装例(コード)

設定例(ノードとパスの指定):

```text
/obj/rock/OUT            … 岩側の出力ノード(参照される側)

/obj/terrain の中:
  Object Merge
    Object 1: /obj/rock/OUT   … パスで参照する
  -> Copy to Points           … 取り込んだ岩を配置する
```

## まとめ

Object Mergeは「パスで参照して取り込む」ノード。元と取り込み先が連動することと、座標系変換の選び方が、使いこなしの要点になる。
