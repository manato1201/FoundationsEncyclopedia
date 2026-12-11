---
name: "ニューラルネットワークの基礎"
category: IT知識
subcategory: "AI基礎"
summary: "入力に重みを掛けて足し、活性化関数を通す小さな計算(ニューロン)を、層に並べたモデル。重みを調整して、入力から出力を当てられるようにする。"
claim: "ニューラルネットワークは、「重み付きの和+活性化」の層を重ねた関数。学習は、その重みの調整。"
operationSteps:
  - label: "入力を数値のベクトルにする"
    note: "画像の画素、文章の数値表現など、入力を、数値の並びとして用意する"
  - label: "ニューロンで重み付きの和を取る"
    note: "各入力に重みを掛けて足し、偏り(バイアス)を加える。`w1*x1 + w2*x2 + b`"
  - label: "活性化関数を通す"
    note: "ReLU(負なら0)などの関数を通す。これで、直線では表せない関係も、表せるようになる"
  - label: "層を重ねて出力を得る"
    note: "出力を次の層の入力にして、順に計算する(順伝播)。最後の層の値が、予測になる"
  - label: "誤差を見て重みを直す"
    note: "予測と正解の差(損失)を小さくするよう、重みを少しずつ更新する。これを、大量のデータで繰り返す"
quiz:
  - question: "ニューラルネットワークの「学習」で、調整される主なものはどれか"
    choices:
      - "ネットワークの層の数"
      - "重みとバイアス"
      - "入力データの値"
    answer: 1
    explanation: "学習は、損失が小さくなるように、重みとバイアスを更新する作業。層の数などは、人が前もって決める。"
visual:
  directed: true
  edges:
    - from: x1
      hidden: true
      to: h1
    - from: x2
      hidden: true
      to: h1
    - from: x1
      hidden: true
      to: h2
    - from: x2
      hidden: true
      to: h2
    - from: h1
      hidden: true
      to: 'y'
    - from: h2
      hidden: true
      to: 'y'
  kind: graph
  legend:
    - key: input
      label: 入力
      mark: x
      tone: blue
    - key: hidden
      label: 隠れ層(ReLU後)
      mark: h
      tone: violet
    - key: out
      label: 出力・予測
      mark: 'y'
      tone: green
    - key: dead
      label: ReLUで0
      mark: '0'
      tone: gray
  nodes:
    - id: x1
      label: x1
      x: 8
      'y': 25
    - id: x2
      label: x2
      x: 8
      'y': 75
    - hidden: true
      id: h1
      label: h1
      x: 50
      'y': 25
    - hidden: true
      id: h2
      label: h2
      x: 50
      'y': 75
    - hidden: true
      id: 'y'
      label: 'y'
      x: 92
      'y': 50
  question: 入力[1.0, 2.0]は、重みと活性化を通ってどうなる?
  steps:
    - focus:
        - x1
        - x2
      nodes:
        x1: input
        x2: input
      notes:
        x1: '1.0'
        x2: '2.0'
      short: 入力
      verdict: 入力を数値の並び[1.0, 2.0]として用意する
    - edges:
        x1>h1: hidden
        x1>h2: hidden
        x2>h1: hidden
        x2>h2: hidden
      focus:
        - h1
        - h2
      nodes:
        h1: hidden
        h2: hidden
      notes:
        h1: 0.5×1.0-0.2×2.0+0.1=0.2
        h2: '-1.0×1.0+0.3×2.0=-0.4'
      short: 重み付きの和
      verdict: 各ニューロンが重み付きの和+バイアスを計算する。h2は-0.4になった
    - focus:
        - h2
      nodes:
        h2: dead
      notes:
        h2: ReLU(-0.4)=0.0
      short: 活性化
      verdict: ○ ReLUは負を0にする。この非線形が無いと層を重ねても直線のまま
    - edges:
        h1>y: out
        h2>y: dead
      focus:
        - 'y'
      nodes:
        'y': out
      notes:
        'y': 1.0×0.2+2.0×0.0+0.5=0.7
      short: 層を重ねる
      verdict: ○ 隠れ層の出力が次の層の入力になり、予測y=0.7が得られた
    - focus:
        - h1
        - h2
        - 'y'
      short: 重みを直す
      verdict: 予測と正解の差(損失)が小さくなるよう、重みとバイアスを少しずつ更新する
  summary: ニューロンは「重み付きの和+活性化」の小さな計算で、層に並べて順伝播し、損失を見て重みを直すのが学習。過学習は学習に使わないデータで確かめる。
tips:
  - 小さい例で手計算し、重み付きの和と活性化の前後を分けて確かめるとよい。
  - 学習の良し悪しは、学習に使っていないデータでの誤差で確かめる。
  - 層の数など人が決める設定と、学習で動く重みを分けて記録するとよい。
---

## 概要

**ニューラルネットワーク**は、脳の神経細胞のしくみに着想を得た計算モデル。ひとつの**ニューロン**は、入力に重みを掛けて足し、活性化関数を通して出力する、単純な計算でしかない。これを多数、層状に並べると、画像の分類や文章の生成など、複雑な対応を学習できる。大きな言語モデルも、この仕組みを大規模にしたもの([トークンとコンテキストウィンドウ](/foundations/tokens-context-window))。計算に使われるハードウェアは[CPU・GPU・NPUの違い](/foundations/cpu-gpu-npu)を参照。

## 基礎文法

| 用語 | 意味 |
| --- | --- |
| 重み(w) | 入力の影響の強さ。学習で調整される |
| バイアス(b) | 出力の底上げ・下げ。学習で調整される |
| 活性化関数 | 非線形な変換(ReLU・シグモイドなど) |
| 層 | ニューロンの集まり。入力層・隠れ層・出力層 |
| 損失 | 予測と正解のずれを表す数値 |
| パラメーター | 重みとバイアスの総称。数が、モデルの大きさの目安 |

- 1つのニューロン: `出力 = 活性化(w1·x1 + w2·x2 + … + b)`
- 重みの調整は、損失を小さくする方向を計算して(勾配)、少しずつ動かす。細かな仕組みは、別の章の範囲

## つまずきやすい点

- 「脳と同じ」ではない。着想は神経細胞だが、実際の仕組みはまったく別物
- 活性化関数がないと、層を何枚重ねても、全体は1つの線形な関数と同じで、複雑な関係を表せない
- 学習に使ったデータに合いすぎて、新しいデータでは外れることがある(過学習)。学習に使わないデータで、確かめる
- 出力が確率のように見えても、正しさを保証するものではない([ハルシネーションと確認の方法](/foundations/hallucination-basics))

## 実装例(コード)

```python
# 2入力・隠れ層2ニューロン・1出力の、順伝播(重みは手で決めた例)
def relu(x):
    return max(0.0, x)

def neuron(inputs, weights, bias):
    return relu(sum(w * x for w, x in zip(weights, inputs)) + bias)

x = [1.0, 2.0]
h1 = neuron(x, [0.5, -0.2], 0.1)    # 0.5 - 0.4 + 0.1 = 0.2
h2 = neuron(x, [-1.0, 0.3], 0.0)    # -1.0 + 0.6 = -0.4 → ReLU で 0.0
y = neuron([h1, h2], [1.0, 2.0], 0.5)  # 0.2 + 0.0 + 0.5 = 0.7
print(h1, h2, y)
```
