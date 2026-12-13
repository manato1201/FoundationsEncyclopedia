---
name: 変換行列(TRS)の基礎
category: Framework
subcategory: ゲームエンジン基盤
summary: 拡大縮小・回転・平行移動を1つの行列にまとめ、点の座標変換をまとめて行う仕組み。掛ける順序が結果を決める。
operationSteps:
- label: 拡大縮小する
  note: 点の座標にスケールを掛けて大きさを変える
- label: 回転する
  note: 原点を中心に点を回す
- label: 平行移動する
  note: 位置をずらして配置先へ移す
- label: 1つの行列にまとめる
  note: 3つの変換を合成し、点へ一度に適用する
- label: 順序を確かめる
  note: 順序を変えると結果が変わることを確認する
visual:
  kind: graph
  question: "点(1,0)を2倍して90度回して移すと、どこへ行く?"
  approx: "点の位置は座標の模式(ラベルが実際の座標)"
  directed: true
  legend:
    - { key: moved, label: "変換後の点", tone: green, mark: "点" }
    - { key: alt, label: "順序を変えた結果", tone: pink, mark: "別" }
  nodes:
    - { id: origin, label: "原点", x: 18, y: 82 }
    - { id: p0, label: "(1,0)", x: 28, y: 82 }
    - { id: p1, label: "(2,0)", x: 42, y: 82, hidden: true }
    - { id: p2, label: "(0,2)", x: 18, y: 58, hidden: true }
    - { id: p3, label: "(10,7)", x: 78, y: 30, hidden: true }
    - { id: q, label: "(-5,22)", x: 8, y: 8, hidden: true }
  edges:
    - { from: origin, to: p0, label: "元の点" }
    - { from: p0, to: p1, label: "xを2倍", hidden: true }
    - { from: p1, to: p2, label: "90度回転", hidden: true }
    - { from: p2, to: p3, label: "+(10,5)", hidden: true }
    - { from: p0, to: q, label: "順序を変える", hidden: true }
  steps:
    - short: "拡大縮小"
      nodes: { p1: moved }
      edges: { "p0>p1": moved }
      focus: [p1]
      verdict: "点(1,0)のxを2倍して(2,0)。原点からの距離が2倍になった"
    - short: "回転"
      nodes: { p2: moved }
      edges: { "p1>p2": moved }
      focus: [p2]
      verdict: "90度回すと(2,0)は(0,2)へ。長さは変わらない"
    - short: "平行移動"
      nodes: { p3: moved }
      edges: { "p2>p3": moved }
      focus: [p3]
      callout: { value: "(10, 7)", label: "最終位置" }
      verdict: "○ (10,5)だけ移して(10,7)。これが最終位置"
    - short: "行列にまとめる"
      focus: [p3]
      verdict: "3つの変換は1つの行列に合成でき、点への適用は1回の計算になる"
    - short: "順序を変える"
      nodes: { q: alt }
      edges: { "p0>q": alt }
      focus: [q]
      verdict: "△ 先に移してから2倍して回すと(-5,22)になり結果が違う。順序が意味を持つ"
  summary: "点へ拡大縮小→回転→平行移動の順に適用するのが基本形(列ベクトルでは行列は逆順に掛ける)。順序を変えると別の変換になる。"
tips:
- 親子関係では子の変換に親の変換が合成されるので、親のスケールが子の見た目に効くことを意識するとよい
- 回転の中心は原点なので、中心をずらしたいときは平行移動と組み合わせて調整する
- 逆変換が必要な場面では、行列が正則なら逆行列で元に戻せる(0倍のスケール等では戻せない)
---

## 概要

変換行列は、拡大縮小(Scale)・回転(Rotation)・平行移動(Translation)を1つの行列にまとめたもの。モデルの頂点は、この行列を掛けることで配置先の座標へ一度に変換される。親子関係のあるシーングラフでは、親の変換と子の変換を合成して最終位置が決まる。

## 仕組み

- 基本の順序は拡大縮小→回転→平行移動。点(1,0)をx方向に2倍、90度回転、(10,5)移動すると(10,7)になる
- 回転は原点を中心に行われる。中心をずらすには平行移動と組み合わせる
- 変換の合成は行列の掛け算。掛ける順序で結果が変わる
- 行列が正則なら、逆行列で変換後の座標から変換前の座標へ戻せる

## つまずきやすい点

- 順序を変えると結果が変わる。先に平行移動してから拡大すると、移動量まで拡大される
- 親のスケールが1でないと、子の回転や見た目がゆがむことがある
- 行列の表記は行優先・列優先など流儀が分かれる。式を読むときは、その環境の約束を確認する

## 実装例(コード)

```python
p = (1, 0)
p = (p[0] * 2, p[1] * 1)   # 拡大縮小: (2, 0)
p = (-p[1], p[0])          # 90度回転: (0, 2)
p = (p[0] + 10, p[1] + 5)  # 平行移動: (10, 7)
print(p)  # (10, 7)
q = (1, 0)
q = (q[0] + 10, q[1] + 5)  # 先に移す
q = (q[0] * 2, q[1])
q = (-q[1], q[0])
print(q)  # (-5, 22) 順序が違うと結果も違う
```
