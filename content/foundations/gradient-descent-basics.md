---
name: 勾配降下法の基礎
category: IT知識
subcategory: AI基礎
summary: 損失が減る方向(勾配の逆向き)へ、学習率の分だけ重みを少しずつ動かして最適に近づく方法。
claim: 重みは、勾配の逆向きに学習率を掛けた分だけ動かす。
operationSteps:
- label: 初期値を置く
  note: 重みw=0から始める。損失は(0-3)の2乗で9
- label: 勾配を求める
  note: 損失(w-3)の2乗の勾配は2(w-3)。w=0では-6
- label: 逆向きに動かす
  note: 学習率0.1で、wは0-0.1×(-6)=0.6へ動く
- label: 繰り返す
  note: 勾配は-4.8、-3.84と小さくなり、wは3へ近づく
- label: 学習率を決める
  note: 大きすぎると跳び越え、小さすぎると進みが遅い
quiz:
- question: 勾配降下法で重みを動かす向きはどれか
  choices:
  - 勾配と同じ向き
  - 勾配の逆向き
  - ランダムな向き
  answer: 1
  explanation: 勾配は損失が増える向きを指すので、逆向きに動かすと損失が減る。
visual:
  kind: graph
  directed: true
  question: "wは谷を下りて、どうやって3へ近づく?"
  legend:
    - { key: now, label: "いまの位置", tone: amber, mark: "今" }
    - { key: done, label: "通過した", tone: green, mark: "✓" }
    - { key: goal, label: "目標", tone: violet, mark: "◎" }
    - { key: ng, label: "発散", tone: pink, mark: "×" }
  nodes:
    - { id: s0, label: "w=0", x: 10, y: 16 }
    - { id: s1, label: "w=0.6", x: 34, y: 40 }
    - { id: s2, label: "w=1.08", x: 54, y: 58 }
    - { id: s3, label: "w=1.464", x: 70, y: 70 }
    - { id: goal, label: "w=3", x: 90, y: 88 }
    - { id: diverge, label: "発散", x: 90, y: 10, hidden: true }
  edges:
    - { from: s0, to: s1 }
    - { from: s1, to: s2 }
    - { from: s2, to: s3 }
    - { from: s3, to: goal, label: "近づく" }
    - { from: s3, to: diverge, label: "lr大", hidden: true }
  steps:
    - { short: "初期値", nodes: { s0: now, goal: goal }, notes: { s0: "損失9", goal: "損失0" }, focus: [s0], callout: { value: "損失9" }, verdict: "w=0から開始。谷底のw=3から遠く、損失は9と大きい" }
    - { short: "勾配", nodes: { s0: now }, edges: { "s0>s1": now }, notes: { s0: "勾配-6" }, focus: [s0], verdict: "勾配は-6。損失が増える向きの逆へ進む" }
    - { short: "動かす", nodes: { s0: done, s1: now }, edges: { "s0>s1": done }, notes: { s1: "損失5.76" }, focus: [s1], verdict: "学習率0.1でw=0.6へ谷を下り、損失が縮んだ" }
    - { short: "繰り返す", nodes: { s1: done, s2: done, s3: now }, edges: { "s1>s2": done, "s2>s3": done }, notes: { s2: "損失3.69", s3: "損失約2.36" }, focus: [s3], verdict: "勾配が小さくなり、1歩の幅も小さくなっていく" }
    - { short: "学習率", nodes: { diverge: ng }, edges: { "s3>diverge": ng }, notes: { diverge: "損失↑" }, focus: [diverge, goal], callout: { value: "lr大=発散" }, verdict: "○ 学習率が大きすぎると3を跳び越え、小さすぎると何回もかかる" }
  summary: "勾配の逆向きに学習率×勾配だけ動かすと、損失は9→5.76→3.69→約2.36と減る。"
tips:
- 勾配は損失が増える向きを指すため、更新はその逆向きに学習率を掛けて行う
- 学習率が大きすぎると最適点を跳び越え、損失が増えて発散することがある
- 特徴の尺度が違うと勾配の大きさも偏るため、入力のスケーリングが効く
---

## 概要

**勾配降下法**は、損失を小さくする重みを探す基本の方法。勾配は「重みを増やすと損失がどれだけ増えるか」を表すので、その逆向きに少し動かせば損失は減る。動かす幅を決めるのが**学習率**で、大きすぎると最適点を跳び越えて発散し、小さすぎると収束まで何回もかかる。

## 仕組み

- 更新式: `w ← w - 学習率 × 勾配`
- 勾配が0に近いほど、最適点の近くにいる(または平らな場所)
- 全データで勾配を計算する代わりに、一部(ミニバッチ)で近似する方法が広く使われる
- 損失の形によっては、局所的な谷(局所最適)や平らな場所で止まることがある

## つまずきやすい点

- 学習率を上げれば速く終わるとは限らない。跳び越えて損失が増えることがある
- 勾配の大きさは特徴の尺度で変わる。入力の正規化が効く場面が多い
- 1回の更新で終わるものではなく、損失の推移を見ながら繰り返す

## 実装例(コード)

```python
w, lr = 0.0, 0.1
for i in range(3):
    grad = 2 * (w - 3)
    w = w - lr * grad
    print(i, round(w, 3), round((w - 3) ** 2, 2))
# 0 0.6 5.76 / 1 1.08 3.69 / 2 1.464 2.36
```
