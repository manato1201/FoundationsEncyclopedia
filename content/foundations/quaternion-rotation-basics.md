---
name: クォータニオン回転の基礎
category: Framework
subcategory: ゲームエンジン基盤
summary: 回転を4つの数で表し、ジンバルロックを避けながら滑らかに補間できる表現。
operationSteps:
- label: 軸と角度で決める
  note: 回転軸と角度から、4成分のクォータニオンを作る
- label: 正規化する
  note: 長さを1にそろえ、回転だけを表す形にする
- label: ベクトルを回す
  note: クォータニオンでベクトルを回転させる
- label: 合成する
  note: 複数の回転を掛け算で1つにまとめる
- label: 補間する
  note: 2つの回転の間を、球面補間で滑らかにつなぐ
visual:
  kind: graph
  question: "(1,0,0)をZ軸まわりに90度回すと、どこを向く?"
  directed: true
  legend:
    - { key: axis, label: "Z軸まわりの回転", tone: cyan, mark: "軸" }
    - { key: orig, label: "元の向き", tone: blue, mark: "元" }
    - { key: rot, label: "回転後", tone: green, mark: "回" }
    - { key: comp, label: "合成（2回分）", tone: violet, mark: "合" }
    - { key: interp, label: "補間の中間", tone: amber, mark: "補" }
  nodes:
    - { id: origin, label: "原点", x: 50, y: 64 }
    - { id: v0, label: "0°", x: 89, y: 64 }
    - { id: v45, label: "45°", x: 80, y: 30, hidden: true }
    - { id: v90, label: "90°", x: 50, y: 13, hidden: true }
    - { id: v180, label: "180°", x: 11, y: 64, hidden: true }
  edges:
    - { from: origin, to: v0 }
    - { from: origin, to: v45 }
    - { from: origin, to: v90 }
    - { from: origin, to: v180 }
  steps:
    - short: "軸と角度"
      nodes: { origin: axis, v0: orig }
      edges: { "origin>v0": orig }
      notes: { origin: "Z軸まわり", v0: "(1, 0, 0)" }
      focus: [origin, v0]
      callout: { value: "q = (0, 0, .707, .707)", label: "半角45°のsinとcos" }
      verdict: "Z軸まわり90度は、半角45度のsinとcos（どちらも約0.707）で表す"
    - short: "正規化"
      notes: { origin: "|q| = 1" }
      focus: [origin]
      verdict: "長さは sqrt(0.707²+0.707²)≈1。長さ1のとき回転だけを表す"
    - short: "ベクトルを回す"
      nodes: { v90: rot }
      edges: { "origin>v90": rot }
      notes: { v90: "(0, 1, 0)" }
      focus: [v90]
      verdict: "○ (1,0,0)は真上の(0,1,0)へ。X軸方向がY軸方向を向いた"
    - short: "合成する"
      nodes: { v180: comp }
      edges: { "origin>v180": comp }
      notes: { v180: "(-1, 0, 0)" }
      focus: [v180]
      callout: { value: "q×q = (0, 0, 1, 0)", label: "180度回転" }
      verdict: "90度回転を2回合成すると反対向きの180度回転になる。順序で結果が変わる"
    - short: "補間する"
      nodes: { v45: interp }
      edges: { "origin>v45": interp }
      notes: { v45: "(.707, .707, 0)" }
      focus: [v45, v90]
      verdict: "回転なしと90度回転の中間は斜め45度。球面補間で滑らかにつなぐ"
  summary: "軸と半角で回転を表し、合成は掛け算、補間は球面補間。オイラー角の特異点を避けられる。"
tips:
- 合成は掛け算を使う。補間は球面補間が基本で、成分を線形補間する場合は正規化し、角速度が一定にならない点に注意する
- 数値誤差で長さがずれるので、長く使い回すクォータニオンはときどき正規化するとよい
- qと-qは同じ回転を表すので、補間の前に向きをそろえると遠回りを避けやすい
---

## 概要

クォータニオンは、回転を4つの数で表す方法。本章では(x, y, z, w)の順に書くが、エンジンによっては(w, x, y, z)順もある。回転軸と角度の半分(半角)から作られ、オイラー角で起きるジンバルロック(ある姿勢で回転の自由度が失われる現象)を避けられる。多くのエンジンでオブジェクトの回転は内部的にクォータニオンで保持される。

## 仕組み

- 回転軸を単位ベクトル、角度をθとすると、成分は(軸×sin(θ/2), cos(θ/2))になる
- 長さが1のとき、回転だけを表す。長さがずれると拡大縮小が混ざる
- 回転の合成はクォータニオン同士の掛け算。掛ける順序で結果が変わる
- 2つの回転の補間は球面補間(slerp)で、一定の角速度で滑らかにつながる
- qと-qは同じ回転を表す

## つまずきやすい点

- 成分を直接足し引きしただけでは回転の合成にはならない。線形補間(nlerp)は正規化すれば近似として使えるが、角速度は一定にならない
- オイラー角との変換を繰り返すと、角度の表現が跳んで見えることがある
- 補間するときにqと-qの向きが逆だと、遠回りの回転になる場合がある

## 実装例(コード)

```python
import math
s = math.sqrt(2) / 2
q = (0, 0, s, s)  # Z軸まわり90度回転
v = (1, 0, 0)
x, y, z, w = q
t = (2*(y*v[2]-z*v[1]), 2*(z*v[0]-x*v[2]), 2*(x*v[1]-y*v[0]))
r = (v[0]+w*t[0]+(y*t[2]-z*t[1]),
     v[1]+w*t[1]+(z*t[0]-x*t[2]),
     v[2]+w*t[2]+(x*t[1]-y*t[0]))
print([round(c, 3) or 0.0 for c in r])  # [0.0, 1.0, 0.0]

def qmul(a, b):
    ax, ay, az, aw = a
    bx, by, bz, bw = b
    return (aw*bx + ax*bw + ay*bz - az*by,
            aw*by - ax*bz + ay*bw + az*bx,
            aw*bz + ax*by - ay*bx + az*bw,
            aw*bw - ax*bx - ay*by - az*bz)

print(tuple(round(c, 3) or 0.0 for c in qmul(q, q)))  # (0.0, 0.0, 1.0, 0.0) 90度を2回合成した180度回転
r45 = (s, s, 0)  # 補間の中間(45度)で(1,0,0)が向く方向
```
