---
name: ステアリング行動の基礎
category: Framework
subcategory: ゲームエンジン基盤
summary: 目標へ向かう・離れる・止まるといった単純な力の組み合わせで、キャラクターらしい移動を作る仕組み。
operationSteps:
- label: 望ましい速度を決める
  note: 目標の方向へ、最大速度で進む速度を考える
- label: 操舵力を求める
  note: 望ましい速度と現在の速度の差が、向きを変える力になる
- label: 速度と位置を更新する
  note: 力を速度へ足し、速度で位置を進める
- label: 近づいたら減速する
  note: 到着行動では、目標に近いほど望ましい速度を落とす
- label: 行動を組み合わせる
  note: 回避や分離など複数の力を重み付きで足す
visual:
  kind: graph
  question: まっすぐ向かうだけでは、なぜ不自然な動きになる?
  legend:
  - key: path
    label: 進んだ経路
    tone: green
    mark: 進
  - key: goal
    label: 目標
    tone: amber
    mark: 標
  nodes:
  - id: start
    label: 開始
    x: 8
    y: 70
  - id: p1
    label: 途中1
    x: 34
    y: 42
  - id: p2
    label: 途中2
    x: 60
    y: 38
  - id: goal
    label: 目標
    x: 88
    y: 50
  edges:
  - from: start
    to: p1
  - from: p1
    to: p2
  - from: p2
    to: goal
  directed: true
  steps:
  - short: 望ましい速度
    nodes:
      start: path
      goal: goal
    focus:
    - start
    - goal
    notes:
      start: 速度(0,3)
    verdict: 今の速度は縦向き(0,3)。目標へ向かう望ましい速度(4,0)は別に決める
  - short: 操舵力
    nodes:
      p1: path
    edges:
      start>p1: path
    verdict: 望ましい速度と現在の速度の差を力として加え、少しずつ向きを変える
  - short: 更新する
    nodes:
      p2: path
    edges:
      p1>p2: path
    verdict: 力を速度へ、速度を位置へ積み重ねるので、軌道は滑らかな曲線になる
  - short: 減速する
    edges:
      p2>goal: path
    focus:
    - goal
    verdict: 目標に近づくほど望ましい速度を落とすと、通り過ぎずに止まれる
  - short: 組み合わせる
    nodes:
      goal: goal
    verdict: ○ 追跡・回避・分離などの力を重み付きで足すと、群れらしい動きも作れる
  summary: 望ましい速度との差を力として加え続けることで、滑らかな軌道と到着・回避などの行動を作る。
tips:
- 操舵力に上限を付けると、急に向きが変わらない自然な旋回になる
- 到着行動の減速範囲は、最大速度と止まりたい距離から調整すると行き過ぎを防ぎやすい
- 複数の行動を足すときは重みを調整し、回避が追跡に負けて壁に擦り続けないか確かめる
---

## 概要

ステアリング行動は、キャラクターの移動を「望ましい速度」と「現在の速度」の差から生まれる力(操舵力)で制御する方法。目標へ直接位置を寄せるのではなく、速度を少しずつ変えるため、旋回や減速のある自然な軌道になる。追跡、逃走、到着、回避、分離など単純な行動を組み合わせて使う。

## 仕組み

- 目標へ向かう方向に最大速度を掛けたものが「望ましい速度」になる
- 操舵力は望ましい速度から現在の速度を引いた差。力には上限を付ける
- 力を加速度として時間刻み分だけ速度へ足し、速度で位置を進めることを繰り返す
- 到着行動では、目標に近いほど望ましい速度を落として止まれるようにする
- 複数の行動の力を重み付きで足し合わせられる

## つまずきやすい点

- 操舵力に上限がないと、一瞬で向きが変わって不自然になる
- 減速なしの追跡では目標を通り過ぎて往復し続けることがある
- 行動同士が競合すると、壁際で震えたり、回避と追跡が打ち消し合ったりする

## 実装例(コード)

```python
# 望ましい速度との差が操舵力になる
velocity = (0, 3)
desired = (4, 0)  # 目標方向へ最大速度4
steering = (desired[0] - velocity[0], desired[1] - velocity[1])
print(steering)  # (4, -3) 向きを変える力
```
