---
name: 活性化関数の基礎
category: IT知識
subcategory: AI基礎
summary: ニューロンの出力に非線形な変換をかける関数。ReLU・シグモイド・tanhの形と使い分けを見る。
claim: 活性化関数の非線形が、層を重ねて複雑な関係を表す力になる。
operationSteps:
- label: 入力の範囲を見る
  note: -2、0、2の3つの入力で、各関数の出力を比べる
- label: ReLUを通す
  note: 負は0、正はそのまま。-2は0、0は0、2は2
- label: シグモイドを通す
  note: 0より大きく1より小さい範囲に収める。-2は約0.12、0は0.5、2は約0.88
- label: tanhを通す
  note: -1より大きく1より小さい範囲に収める。-2は約-0.96、0は0、2は約0.96
- label: 場所で選ぶ
  note: 隠れ層はReLU系、確率を出す出力層はシグモイドなどが多い
quiz:
- question: ReLUの出力として正しいものはどれか
  choices:
  - 入力-2で0、入力2で2
  - 入力-2で-2、入力2で2
  - 常に入力の半分
  answer: 0
  explanation: ReLUは負を0にし、正はそのまま通す。
visual:
  kind: timeline
  question: 入力-2・0・2で、3つの関数の曲線はどう違う?
  approx: 曲線は3点を通る概形。横軸は入力-2〜2を0〜4に置き換えたもの
  duration: 4
  tick: 1
  unit: 入力+2
  tracks:
  - id: relu
    label: ReLU
    curve: true
    range:
    - -1
    - 2
    tone: green
  - id: sig
    label: シグモイド
    curve: true
    range:
    - -1
    - 2
    tone: blue
  - id: tanh
    label: tanh
    curve: true
    range:
    - -1
    - 2
    tone: violet
  steps:
  - short: 入力
    playhead: 2
    verdict: 横軸の0・2・4が入力-2・0・2。同じ3点で曲線を比べる
  - short: ReLU
    playhead: 4
    interp:
      relu: linear
    keys:
      relu:
      - t: 0
        v: 0
        label: '0'
      - t: 2
        v: 0
        label: '0'
      - t: 4
        v: 2
        label: '2'
    focus:
    - relu
    verdict: ReLUは負側が平らな0、正側は斜めにそのまま伸びる折れ線
  - short: シグモイド
    interp:
      sig: ease
    keys:
      sig:
      - t: 0
        v: 0.12
        label: 約0.12
      - t: 2
        v: 0.5
        label: '0.5'
      - t: 4
        v: 0.88
        label: 約0.88
    focus:
    - sig
    verdict: シグモイドは0から1の間でなだらかに上がるS字
  - short: tanh
    interp:
      tanh: ease
    keys:
      tanh:
      - t: 0
        v: -0.96
        label: 約-0.96
      - t: 2
        v: 0
        label: '0'
      - t: 4
        v: 0.96
        label: 約0.96
    focus:
    - tanh
    verdict: tanhは-1から1のS字で、中心の0を通る
  - short: 場所で選ぶ
    focus:
    - relu
    - sig
    - tanh
    verdict: ○ 隠れ層はReLU系、確率を出す出力はシグモイド、と場所で選ぶ
  summary: ReLUは負を0・正はそのまま、シグモイドは0と1の間、tanhは-1と1の間に収める。非線形があるから層を重ねる意味が生まれる。
tips:
- 隠れ層はReLU系から始め、負側で死ぬニューロンが多ければLeaky ReLU等を検討する
- 出力層は、二値分類ならシグモイド、多クラスならソフトマックスと損失関数に合わせる
- シグモイド・tanhは入力の絶対値が大きいと飽和し、勾配がほぼ消える
---

## 概要

**活性化関数**は、ニューロンの重み付き和に非線形な変換をかける関数。これがないと、層を何枚重ねても全体は1つの線形な関数と同じになり、曲がった境界などを表せない。隠れ層ではReLU(負なら0、正ならそのまま)が広く使われ、出力層では目的に合わせてシグモイドやソフトマックスなどを使う。

## 仕組み

| 関数 | 出力の範囲 | 主な場所 |
| --- | --- | --- |
| ReLU | 0以上 | 隠れ層 |
| シグモイド | 0より大きく1より小さい | 二値分類の出力層 |
| tanh | -1より大きく1より小さい | 中心0が欲しい場面 |

- シグモイドとtanhは、入力の絶対値が大きいと出力が張り付き、勾配が小さくなる(飽和)
- ReLUは入力が負の側で勾配が0になり、ニューロンが働かなくなることがある

## つまずきやすい点

- 活性化関数を変えると出力の範囲が変わる。損失関数との組み合わせを確認する
- ReLUの出力は確率ではない。確率として読めるのはシグモイドなどの出力
- 深いネットワークでは、勾配消失を避けるためにReLU系が選ばれることが多い

## 実装例(コード)

```python
import math

def relu(x): return float(max(0, x))
def sigmoid(x): return 1 / (1 + math.exp(-x))

for x in (-2, 0, 2):
    print(x, relu(x), round(sigmoid(x), 2), round(math.tanh(x), 2))
# -2 0.0 0.12 -0.96 / 0 0.0 0.5 0.0 / 2 2.0 0.88 0.96
```
