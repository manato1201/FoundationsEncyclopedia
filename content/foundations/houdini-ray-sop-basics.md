---
name: "Ray SOPの基礎(Houdini)"
category: DCC
subcategory: "Houdini"
summary: "点を別の面へ投影して貼り付ける。物を地形の表面に沿わせる基本になる。"
operationSteps:
  - label: "点と貼り先の面を用意する"
    note: "動かしたい点と、貼り付け先の面を用意する"
  - label: "Rayノードへ両方つなぐ"
    note: "点のジオメトリと面のジオメトリを、それぞれの入力へつなぐ"
  - label: "投影の方法を選ぶ"
    note: "方向へ飛ばす方法か、最短距離の場所へ寄せる方法を選ぶ"
  - label: "点が面に乗ったか見る"
    note: "点が面の表面に移動したか確認する"
  - label: "面に沿わせて使う"
    note: "貼り付いた点に物を並べたり、変形の基準にしたりする"
visual:
  kind: graph
  question: "Rayで投影すると、点はどこへ移動する?"
  legend:
    - { key: before, label: "投影前の点", tone: gray, mark: "前" }
    - { key: after, label: "面に乗った点", tone: green, mark: "後" }
    - { key: surf, label: "貼り先の面", tone: blue, mark: "面" }
    - { key: gone, label: "移動前の位置", tone: pink, mark: "消" }
  nodes:
    - { id: s0, label: "面", x: 5, y: 80 }
    - { id: s1, label: "面", x: 50, y: 65 }
    - { id: s2, label: "面", x: 95, y: 80 }
    - { id: a, label: "A", x: 25, y: 25 }
    - { id: b, label: "B", x: 70, y: 20 }
    - { id: a2, label: "A'", x: 25, y: 73, hidden: true }
    - { id: b2, label: "B'", x: 70, y: 70, hidden: true }
  edges:
    - { from: s0, to: s1 }
    - { from: s1, to: s2 }
    - { from: a, to: a2 }
    - { from: b, to: b2 }
  steps:
    - short: "点と面"
      nodes: { s0: surf, s1: surf, s2: surf, a: before, b: before }
      verdict: "点AとBは面の上空にある。まだ面には触れていない"
    - short: "つなぐ"
      focus: [a, b]
      verdict: "Rayへ点と面の両方をつなぐ。入力の役割を取り違えない"
    - short: "投影する"
      nodes: { a: gone, b: gone, a2: after, b2: after }
      verdict: "下向きに投影すると、AとBはA'とB'の位置、面の表面へ移動する"
    - short: "乗ったか見る"
      focus: [a2, b2]
      verdict: "下向き投影では点の横位置はそのまま、高さだけが面に合う"
    - short: "沿わせる"
      verdict: "○ 面に乗った点へ物を並べれば、地形に沿った配置になる"
  summary: "Rayは点を面へ投影して貼り付ける。方向と、面に当たらない点の扱いを確認する。"
tips:
  - "面に当たらない点がどうなるかは設定次第なので、外れた点の行き先を確認する"
  - "投影方向は点の法線や指定方向に連動するため、向きの設定を先に決める"
  - "貼り先の面が粗いと点の並びも粗くなるので、面の分割数と合わせて見る"
---

## 概要

**Ray SOP**は、点を別のジオメトリの面へ投影して貼り付けるノード。平らに並べた物を地形の表面に沿わせる、といった処理の基本になる。

## 仕組み

| 方法 | 動き |
| --- | --- |
| 方向へ投影 | 指定した方向に飛ばし、当たった面の場所へ移す |
| 最短距離 | 面の中で一番近い場所へ寄せる |

投影後の点は面の表面に乗る。元の点の並びは保たれるので、配置の間隔を決めてから地形に沿わせる、という順序で使える。

## つまずきやすい点

- 方向へ投影する方法では、面に当たらない点が出ることがある。その点の扱いを設定で確認する
- 点と面の入力を取り違えると、意図しない結果になる
- 貼り先の面の法線や分割が粗いと、貼り付き方が粗くなる

## 操作例

1. Gridの上に散らした点と、起伏のある地形の面を用意する
2. Ray SOPへ点と面をつなぎ、投影の方法を選ぶ
3. 点が地形の表面に乗ったことを確認する
4. その点にCopy to Pointsで木などを並べる
