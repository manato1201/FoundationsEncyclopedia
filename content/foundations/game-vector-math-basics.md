---
name: "ゲームのためのベクトル計算の基礎"
category: Framework
subcategory: "ゲームエンジン基盤"
summary: "位置・向き・速度をベクトルで表し、足し算・長さ・正規化・内積で、移動や「前にいるか」の判定を行う。"
claim: "位置も速度も向きも、ベクトル。足し算と内積で、ゲームの動きの大半が書ける。"
operationSteps:
  - label: "位置と向きをベクトルで持つ"
    note: "2Dなら (x, y)、3Dなら (x, y, z)。位置は原点からの矢印、速度や向きは動きの矢印として扱える"
  - label: "足し算で移動する"
    note: "`position = position + velocity * dt` で、1フレーム分だけ位置を進める"
  - label: "長さを測る"
    note: "2点の差のベクトルの長さが、距離になる。√(x² + y²)"
  - label: "正規化して向きだけを取り出す"
    note: "ベクトルを自分の長さで割ると、長さ1の向きだけのベクトルになる。速さを別に掛けられる"
  - label: "内積で前後・角度を判定する"
    note: "長さ1のベクトルどうしの内積は、cosθ。正なら同じ向き側、負なら反対側"
quiz:
  - question: "長さ1の2つのベクトルの内積が0のとき、2つの向きの関係はどれか"
    choices:
      - "垂直(90度)"
      - "同じ向き"
      - "反対の向き"
    answer: 0
    explanation: "内積は cosθ に等しい。cos90° = 0 なので、0 のときは垂直。1 なら同じ向き、-1 なら反対向き。"
visual:
  kind: graph
  question: 敵はプレイヤーの前にいるか。距離と向きはどう測る?
  legend:
    - key: me
      label: プレイヤー
      tone: blue
      mark: P
    - key: foe
      label: 敵
      tone: pink
      mark: E
    - key: vec
      label: ベクトル
      tone: cyan
      mark: →
    - key: front
      label: 前方
      tone: green
      mark: ○
  directed: true
  nodes:
    - id: p
      label: P(0,0)
      x: 15
      'y': 80
    - id: e
      label: 敵(3,4)
      x: 75
      'y': 20
    - id: u
      label: (0.6,0.8)
      x: 45
      'y': 50
      hidden: true
  edges:
    - from: p
      to: e
      hidden: true
    - from: p
      to: u
      hidden: true
  steps:
    - short: 位置と向き
      nodes:
        p: me
        e: foe
      focus:
        - p
        - e
      verdict: 位置は原点からの矢印。プレイヤーは原点、敵は(3,4)にいる
    - short: 差のベクトル
      edges:
        p>e: vec
      focus:
        - e
      verdict: 移動は位置に速度×dtを足す。ここでは敵への差のベクトル(3,4)を取る
    - short: 長さを測る
      callout:
        value: '5.0'
        label: 距離 √(3²+4²)
      verdict: ○ 差のベクトルの長さが距離。√(9+16)=5
    - short: 正規化
      nodes:
        u: vec
      edges:
        p>u: vec
      focus:
        - u
      verdict: (3,4)を長さ5で割ると(0.6,0.8)。長さ1で向きだけが残る
    - short: 内積
      nodes:
        e: front
      callout:
        value: '0.6'
        label: 内積(正=前方)
      verdict: ○ 向き(1,0)との内積は0.6。正なので敵はおおむね前方にいる
  summary: 足し算で動かし、長さで距離、正規化で向き、内積の符号で前後。斜め入力は正規化しないと約1.41倍速くなる。
tips:
  - 斜め入力が速く感じる場合は入力ベクトルを正規化してから速さを掛けると、方向で速さが変わらない
  - 長さ0のベクトルを正規化すると0で割るので、自作する場合は先に長さを確かめるとよい
  - 距離の大小だけ比べる場合は平方根を取らず、長さの2乗どうしを比べると速い
---

## 概要

ゲームの計算は、位置・速度・向きをベクトル(大きさと向きを持つ量)で表すことから始まる。難しい数学は必要なく、使う道具は少ない。足し算(動かす)、スカラー倍(速さを変える)、長さ(距離)、正規化(向きだけ取り出す)、内積(向きの近さ)。これらは、Unity・Unrealなど、どのゲームエンジンでも名前を変えて用意されている。

## 基礎文法

| 計算 | 式(2D) | 使いどころ |
| --- | --- | --- |
| 足し算 | (ax+bx, ay+by) | 位置に速度を足して動かす |
| スカラー倍 | (k·x, k·y) | 速さを変える、デルタタイムを掛ける |
| 長さ | √(x²+y²) | 2点間の距離(差のベクトルの長さ) |
| 正規化 | v / 長さ | 向きだけを取り出す |
| 内積 | ax·bx + ay·by | 向きの近さ、視野内か、前か後ろか |

- 3Dで、2つのベクトルに垂直な向きを求めるには、外積を使う(法線や回転軸の計算)
- 時間の刻みを掛ける考え方は[デルタタイムの基礎](/foundations/delta-time-basics)を参照

## つまずきやすい点

- 長さが0のベクトルを正規化すると、0で割ってしまう。多くのエンジンは0ベクトルを返すが、自作するときは、先に長さを確かめる
- 斜め入力の移動が速くなるのは、(1, 1)の長さが約1.41になるため。入力ベクトルを正規化してから速さを掛ける
- 内積が角度そのものではないこと。角度が要るときは、正規化したうえで`acos`を使う。「前にいるか」だけなら、内積の符号を見るだけでよい
- 距離を比べるだけなら、平方根を取らず、長さの2乗どうしを比べると速い

## 実装例(コード)

```python
import math

def length(v):
    return math.hypot(v[0], v[1])

def normalize(v):
    n = length(v)
    return (0.0, 0.0) if n == 0 else (v[0] / n, v[1] / n)

def dot(a, b):
    return a[0] * b[0] + a[1] * b[1]

player = (0.0, 0.0)
enemy = (3.0, 4.0)
facing = (1.0, 0.0)                       # プレイヤーが向いている方向(長さ1)

to_enemy = (enemy[0] - player[0], enemy[1] - player[1])
print(length(to_enemy))                   # 5.0(距離)
print(dot(facing, normalize(to_enemy)))   # 0.6(正なので、おおむね前方にいる)
```
