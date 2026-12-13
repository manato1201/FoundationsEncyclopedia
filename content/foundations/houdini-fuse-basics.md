---
name: "Fuse SOPの基礎(Houdini)"
category: DCC
subcategory: "Houdini"
summary: "距離の近い点を1つにまとめる。ばらばらに作った部品の境目を接合する。"
operationSteps:
  - label: "点が重なった形を用意する"
    note: "境目に近い点が並んだジオメトリを用意する"
  - label: "Fuseノードをつなぐ"
    note: "対象をFuse SOPの入力へつなぐ"
  - label: "まとめる距離を決める"
    note: "この距離より近い点同士を1つにまとめる"
  - label: "点の数の変化を見る"
    note: "まとまった分だけ点が減ったか確認する"
  - label: "境目がつながったか確かめる"
    note: "面同士が頂点を共有し、割れ目が消えたか見る"
visual:
  kind: graph
  question: "Fuseで近い点をまとめると、点の数はどうなる?"
  legend:
    - { key: before, label: "まとめる前", tone: gray, mark: "前" }
    - { key: after, label: "まとめた後", tone: green, mark: "後" }
    - { key: gone, label: "まとめられて消える点", tone: pink, mark: "消" }
  nodes:
    - { id: a, label: "A", x: 10, y: 30 }
    - { id: a2, label: "A'", x: 16, y: 38 }
    - { id: b, label: "B", x: 50, y: 20 }
    - { id: b2, label: "B'", x: 56, y: 28 }
    - { id: c, label: "C", x: 88, y: 40 }
  edges:
    - { from: a, to: b }
    - { from: a2, to: b2 }
    - { from: b, to: c }
    - { from: b2, to: c }
  steps:
    - short: "重なった形"
      nodes: { a: before, a2: before, b: before, b2: before, c: before }
      verdict: "点は5つ。AとA'、BとB'が近くに並び、境目が割れている"
    - short: "つなぐ"
      focus: [a, a2, b, b2]
      verdict: "Fuseをつなぐ。近い組は2組ある"
    - short: "距離を決める"
      nodes: { a: after, a2: gone, b: after, b2: gone, c: after }
      verdict: "距離のしきい値を決めると、近い組がそれぞれ1つにまとまる"
    - short: "点数を見る"
      focus: [a, b, c]
      verdict: "点は5つから3つへ。2組分が減った"
    - short: "境目を確認"
      verdict: "○ 頂点を共有したことで、面同士の割れ目が消える"
  summary: "Fuseは近い点を1つにまとめて境目を接合する。距離を大きくしすぎると形まで潰れる。"
tips:
  - "距離は境目のずれより少し大きく、残したい細部より小さく設定する"
  - "点数が減りすぎたら距離を疑い、細い部分が潰れていないか見る"
  - "まとめた後のアトリビュートは代表点の値になるので、色やUVの境目を確認する"
---

## 概要

**Fuse SOP**は、距離の近い点同士を1つにまとめるノード。別々に作った部品を合わせたとき、境目の点が重なっていると面同士はつながっていない。Fuseで頂点を共有させることで接合する。

## 仕組み

| 項目 | 意味 |
| --- | --- |
| 距離 | この距離より近い点をまとめる |
| 点の数 | まとまった組の数だけ減る |
| 面 | 頂点を共有し、境目がつながる |

見た目が重なっているだけでは、ジオメトリとしては別々の点。変形やシミュレーションで割れ目が開く原因になる。

## つまずきやすい点

- 距離を大きくしすぎると、残したい細い部分の点までまとまって形が潰れる
- 距離が小さすぎると、境目の点がまとまらず割れ目が残る
- まとまった点のアトリビュートは1つの値になるため、色やUVの境目が変わることがある

## 操作例

1. 部品同士をMergeで合わせ、境目に近い点が並んだ形を用意する
2. Fuse SOPをつなぎ、距離を設定する
3. 点の数が減ったことと、境目の割れ目が消えたことを確認する
4. 距離を調整して、細部が潰れていないか見比べる
