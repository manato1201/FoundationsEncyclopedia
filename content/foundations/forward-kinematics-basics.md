---
name: 順運動学(FK)の基礎
category: Framework
subcategory: ゲームエンジン基盤
summary: "関節の角度を親から順に積み上げて、手先など末端の位置を求める計算。IKとは逆向きの考え方。"
operationSteps:
  - label: "骨の長さと関節角度を決める"
    note: "肩から肘、肘から手先の長さと、各関節の角度を用意する"
  - label: "肘の位置を求める"
    note: "肩の角度と1本目の骨の長さから、肘の座標を計算する"
  - label: "2本目の骨の向きを決める"
    note: "肘の角度は親に対する相対角度なので、肩の角度に足して2本目の骨の絶対角度にする"
  - label: "手先の位置を求める"
    note: "肘の位置に、2本目の骨の向きと長さの分を足す"
  - label: "結果を確認する"
    note: "関節を1つ変えると、それより先の全部が一緒に動くことを確かめる"
visual:
  kind: graph
  question: "肩と肘の角度から、手先の位置はどう決まる?"
  directed: true
  legend:
    - { key: joint, label: 関節, tone: amber, mark: 関 }
    - { key: bone1, label: "1本目の骨", tone: blue, mark: "1" }
    - { key: bone2, label: "2本目の骨", tone: violet, mark: "2" }
    - { key: end, label: 手先, tone: green, mark: 手 }
  nodes:
    - { id: shoulder, label: 肩, x: 10, y: 78 }
    - { id: elbow, label: 肘, x: 48, y: 56, hidden: true }
    - { id: hand, label: 手先, x: 82, y: 72, hidden: true }
  edges:
    - { id: e1, from: shoulder, to: elbow, label: "l1=2.0・30°" }
    - { id: e2, from: elbow, to: hand, label: "l2=1.5・-30°" }
  steps:
    - short: "長さと角度"
      nodes: { shoulder: joint }
      notes: { shoulder: "肩30°・肘-60°(相対)" }
      focus: [shoulder]
      callout: { value: "2.0 / 1.5", label: 骨の長さ l1 / l2 }
      verdict: "骨の長さ2.0と1.5、肩の角度30度、肘の相対角度-60度を用意する"
    - short: "肘の位置"
      nodes: { elbow: joint }
      edges: { e1: bone1 }
      notes: { elbow: "(1.732, 1.0)" }
      focus: [elbow]
      verdict: "肘は肩から30度の向きに2.0進んだ (1.732, 1.0)"
    - short: "絶対角度"
      focus: [elbow]
      callout: { value: "-30°", label: "30° + (-60°) 2本目の向き" }
      verdict: "肘の-60度は相対角度。肩の30度に足して、2本目の骨の向きは-30度"
    - short: "手先の位置"
      nodes: { hand: end }
      edges: { e2: bone2 }
      notes: { hand: "(3.031, 0.25)" }
      focus: [hand]
      verdict: "肘の位置に、-30度の向きへ1.5進んだ分を足して (3.031, 0.25)"
    - short: "確認"
      focus: [shoulder, elbow, hand]
      verdict: "○ 親の角度を変えると、肘も手先も一緒に動くのがFKの性質"
  summary: "FKは角度を親から順に積み上げて末端位置を求める計算。相対角度を絶対角度に直すのが要点。"
tips:
  - "肘の角度は親に対する相対角度として、絶対角度に足してから使う"
  - "肩を回すと手先まで全部動くので、末端の微調整には向かないと知る"
  - "手先の位置から角度を逆算したいときは、IKの考え方に切り替える"
---

## 概要

順運動学(Forward Kinematics、FK)は、関節の角度が分かっているときに、骨のつながりを親から順にたどって末端(手先・足先など)の位置を求める計算。[逆運動学(IK)の基礎](/foundations/inverse-kinematics-basics)が「末端の位置から角度を求める」のに対して、FKはその逆向きになる。

## 仕組み

- 各関節の角度は、親の骨に対する**相対角度**として持つのが普通
- 各骨の向きを求めるには、相対角度を親から順に足して**絶対角度**に直す
- 位置は、関節ごとに「前の関節の位置 + 骨の長さ×向き」の積み上げで求まる
- 親の関節を回すと、それより先の関節と末端は全部一緒に動く。これがFKの基本性質

## 具体例

肩から肘まで長さ2.0、肘から手先まで長さ1.5の腕を考える。肩の角度が30度、肘の相対角度が-60度のとき、肘の位置は (1.732, 1.0)。2本目の骨の絶対角度は 30 + (-60) = -30度で、手先の位置は肘から-30度の向きに1.5進んだ (3.031, 0.25) になる。

## よくある誤解

- 肘の角度をそのまま絶対角度として使うと、2本目の骨の向きがずれる。相対角度は親の角度に足してから使う
- FKで手先を目標位置に正確に合わせるのは難しい。末端から逆算する場面ではIKが向く
- 骨の長さは角度を変えても変わらない。FKは長さを保ったまま位置を積み上げる計算

## 実装例(コード)

2関節のFK(Pythonで実行確認済み):

```python
import math

l1, a1 = 2.0, 30.0    # 肩→肘の長さと肩の角度(度)
l2, a2 = 1.5, -60.0   # 肘→手先の長さと肘の相対角度(度)

x1 = l1 * math.cos(math.radians(a1))
y1 = l1 * math.sin(math.radians(a1))
a = a1 + a2           # 2本目の骨の絶対角度
x2 = x1 + l2 * math.cos(math.radians(a))
y2 = y1 + l2 * math.sin(math.radians(a))

print(round(x1, 3), round(y1, 3))  # 1.732 1.0
print(round(x2, 3), round(y2, 3))  # 3.031 0.25
```

[骨格スキニングの基礎](/foundations/skeletal-skinning-basics)では、この関節の変換が頂点の変形に使われる。

## まとめ

FKは「角度を親から積み上げて末端位置を求める」計算。相対角度から絶対角度への変換と、親を動かすと先が全部動く性質が要点になる。
