---
name: 補間(lerpとslerp)の基礎
category: Framework
subcategory: ゲームエンジン基盤
summary: "2つの値の間を割合tで埋める計算。位置にはlerp、回転にはslerpを使うのが基本の使い分け。"
operationSteps:
  - label: "割合tを決める"
    note: "t=0で始点、t=1で終点になる割合を用意する"
  - label: "lerpで位置を埋める"
    note: "始点と終点を直線で結び、tの位置の値を取る"
  - label: "slerpで向きを埋める"
    note: "回転は球面に沿って、一定の角速度で向きを変える"
  - label: "tを範囲に収める"
    note: "tが0から1を外れたら、端で止めるか外挿するか決める"
  - label: "値の種類で使い分ける"
    note: "位置・色・数値にはlerp、回転にはslerpを選ぶ"
visual:
  kind: graph
  directed: true
  question: "割合tが進むと、位置と角度はどう変わる?"
  legend:
    - { key: pos, label: "位置(lerp・直線)", tone: blue, mark: 直 }
    - { key: ang, label: "角度(slerp・円弧)", tone: violet, mark: 弧 }
    - { key: done, label: 終点に到達, tone: green, mark: 着 }
  nodes:
    - { id: p0, label: "x=10", x: 8, y: 82 }
    - { id: p1, label: "x=20", x: 29, y: 82, hidden: true }
    - { id: p2, label: "x=30", x: 50, y: 82, hidden: true }
    - { id: p3, label: "x=50", x: 92, y: 82 }
    - { id: a0, label: "0度", x: 8, y: 52 }
    - { id: a1, label: "22.5度", x: 22, y: 30, hidden: true }
    - { id: a2, label: "45度", x: 44, y: 16, hidden: true }
    - { id: a3, label: "90度", x: 92, y: 16 }
  edges:
    - { from: p0, to: p1, label: "t=0.25" }
    - { from: p1, to: p2, label: "t=0.5" }
    - { from: p2, to: p3, label: "t=1" }
    - { from: a0, to: a1, label: "t=0.25" }
    - { from: a1, to: a2, label: "t=0.5" }
    - { from: a2, to: a3, label: "t=1" }
  steps:
    - short: "t=0"
      nodes: { p0: pos, a0: ang }
      notes: { p0: "始点", a0: "始点" }
      focus: [p0, a0]
      verdict: "t=0では始点そのもの。位置10、角度0度から始まる"
    - short: lerp
      nodes: { p1: pos, a1: ang }
      edges: { "p0>p1": pos, "a0>a1": ang }
      focus: [p1]
      verdict: "下の直線がlerp。t=0.25で位置は 10+(50-10)×0.25=20"
    - short: slerp
      nodes: { p2: pos, a2: ang }
      edges: { "p1>p2": pos, "a1>a2": ang }
      focus: [a2]
      verdict: "上の円弧がslerp。t=0.5で角度は中間の45度、位置は30"
    - short: 範囲に収める
      nodes: { p3: done, a3: done }
      edges: { "p2>p3": pos, "a2>a3": ang }
      focus: [p3, a3]
      verdict: "tが1を超えても端で止めれば、終点の50と90度で止まる"
    - short: 使い分け
      focus: [p2, a2]
      verdict: "○ 位置は直線のlerp、回転は円弧に沿うslerp。どちらも割合tで間を埋める"
  summary: 補間は割合tで2値の間を埋める計算。直線のlerpと、球面に沿うslerpを使い分ける。
tips:
  - "tの範囲を決めずに使うと、終点を過ぎて外挿してしまうことがある"
  - "回転を成分ごとにlerpすると、速度や大きさが途中で崩れやすい"
  - "毎フレーム一定割合で近づける書き方は、フレームレートで速さが変わる"
---

## 概要

補間は、2つの値の間を割合t(0から1)で埋める計算。アニメーションのキー間、カメラの移動、色の変化など、ゲームのあらゆる「なめらかな変化」の土台になる。直線で埋めるlerpと、球面に沿って埋めるslerpが基本の2つ。

## 仕組み

- **lerp(線形補間)**: `a + (b - a) × t`。t=0でa、t=1でb、中間は直線上の値になる。位置・数値・色などに使う
- **slerp(球面線形補間)**: 向きや回転を、球面に沿って一定の角速度で変える。クォータニオンの補間で使われる
- 回転を成分ごとにlerpして正規化する方法もあるが、途中の角速度が一定にならない。slerpは角速度が一定になる
- tが0から1の範囲を外れると外挿になり、終点を過ぎて進む。止めたい場合はtを範囲に収める(clamp)

## 具体例

位置が10から50へ、角度が0度から90度へ変わるとする。t=0.25では位置は 10 + (50-10)×0.25 = 20。t=0.5では位置30、角度45度で、どちらもちょうど中間になる。tが1.2まで進んでも、clampすれば位置50・角度90度の終点で止まる。

## よくある誤解

- 「lerpは回転にもそのまま使える」とは限らない。回転の成分を直線で混ぜると、途中で向きの変わる速さが不均一になりやすい
- tは時間そのものではない。経過時間を所要時間で割るなどして、0から1の割合に直してから使う
- 毎フレーム「現在値から目標へ一定割合だけ近づける」書き方は、フレームレートが高いほど速く近づいてしまう

## 実装例(コード)

lerpとclampの例(Pythonで実行確認済み):

```python
def lerp(a, b, t):
    return a + (b - a) * t

def clamp01(t):
    return min(1.0, max(0.0, t))

for t in (0.0, 0.25, 0.5, 1.2):
    tt = clamp01(t)
    print(t, lerp(10, 50, tt), lerp(0, 90, tt))
# 0.0 10.0 0.0
# 0.25 20.0 22.5
# 0.5 30.0 45.0
# 1.2 50.0 90.0  (tは1で止まる)
```

角度1つだけの補間はlerpで書けるが、3次元の回転では[クォータニオン回転の基礎](/foundations/quaternion-rotation-basics)のslerpを使う。

## まとめ

補間は割合tで間を埋める計算。位置にはlerp、回転にはslerp、tの範囲管理まで含めて1セットとして押さえる。
