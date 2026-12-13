---
name: 畳み込みニューラルネットワーク(CNN)の基礎
category: IT知識
subcategory: AI基礎
summary: 小さなフィルタを画像の上でずらしながら特徴を検出し、位置がずれても同じ特徴を見つけられる画像向けのネットワーク。
claim: CNNは、同じフィルタをずらして当て、特徴の地図を作る。
operationSteps:
- label: フィルタを用意する
  note: 2×2のフィルタ[[1,0],[0,1]]を用意する
- label: 左上に当てる
  note: 画像の左上2×2と掛けて足すと2になる
- label: ずらして当てる
  note: 1マスずらして同じ計算を繰り返し、特徴の地図を作る
- label: プーリングする
  note: 近くの最大値などで地図を小さくし、位置のずれに強くする
- label: 層を重ねる
  note: 浅い層は線や角、深い層は部品や全体の形を捉える
quiz:
- question: CNNで同じフィルタを画像全体にずらして当てる利点はどれか
  choices:
  - 位置がずれても同じ特徴を検出できる
  - 画像の解像度が上がる
  - ラベルが不要になる
  answer: 0
  explanation: 重みを共有してずらすため、特徴がどこにあっても検出できる。
visual:
  kind: nodes
  question: "フィルタをずらすと、特徴の地図はどうできる?"
  legend:
    - { key: window, label: "走査中の窓", tone: amber, mark: "窓" }
    - { key: done, label: "反応が出た", tone: green, mark: "強" }
  nodes:
    - { id: img, label: "画像 3×3", col: 0, tag: "入力", tone: cyan, outputs: [画素] }
    - { id: filt, label: "フィルタ 2×2", col: 0, tag: "重み共有", tone: amber, outputs: [重み] }
    - { id: conv, label: "畳み込み", col: 1, tag: "窓をずらして掛けて足す", inputs: [窓, 重み], outputs: [特徴地図] }
    - { id: pool, label: "プーリング", col: 2, tag: "小さくする", inputs: [特徴地図], outputs: [最大] }
    - { id: deep, label: "深い層", col: 3, tag: "部品・全体", inputs: [特徴], outputs: [形] }
  edges:
    - { id: e1, from: "img.画素", to: "conv.窓" }
    - { id: e2, from: "filt.重み", to: "conv.重み" }
    - { id: e3, from: "conv.特徴地図", to: "pool.特徴地図" }
    - { id: e4, from: "pool.最大", to: "deep.特徴" }
  steps:
    - short: "フィルタ"
      show: [img, filt]
      values: { "img.画素": "1,0,2 / 0,1,0 / 2,0,1", "filt.重み": "1,0 / 0,1" }
      focus: [filt]
      verdict: "2×2フィルタ[[1,0],[0,1]]を用意し、画像全体で同じ重みを使う"
    - short: "左上に当てる"
      show: [conv]
      connect: [e1, e2]
      flow: [e1, e2]
      state: { conv: window }
      values: { "conv.窓": "左上(0,0)", "conv.特徴地図": "左上=2" }
      focus: [conv]
      verdict: "左上の窓は1×1+0×0+0×0+1×1=2"
    - short: "ずらして当てる"
      flow: [e1, e2]
      state: { conv: done }
      values: { "conv.窓": "(0,0)→(1,1) 4か所", "conv.特徴地図": "2,0 / 0,2" }
      focus: [conv]
      verdict: "窓を1マスずつずらした4か所の合計が、特徴地図[[2,0],[0,2]]になる"
    - short: "プーリング"
      show: [pool]
      connect: [e3]
      flow: [e3]
      state: { pool: done }
      values: { "pool.最大": "2" }
      callout: { value: "最大2", label: "2×2→1マス" }
      focus: [pool]
      verdict: "2×2全体の最大値2を1つ残すと地図は小さくなり、少しの位置ずれに強くなる"
    - short: "層を重ねる"
      show: [deep]
      connect: [e4]
      flow: [e3, e4]
      state: { deep: done }
      values: { "deep.形": "線・角→部品→全体" }
      focus: [deep]
      verdict: "○ 浅い層は線や角、深い層は部品や全体の形を捉える"
  summary: "同じフィルタをずらして当てると出力[[2,0],[0,2]]の特徴地図ができ、反応した場所が分かる。"
tips:
- フィルタの値は人が設計せず学習で決まる。枚数を増やすと検出できる特徴の種類が増える
- 位置ずれには強いが、回転や大きさの変化にはデータ拡張で別途対応することが多い
- プーリングで地図を小さくすると計算量が減る代わりに、細かい位置情報は失われる
---

## 概要

**畳み込みニューラルネットワーク(CNN)**は、画像処理で広く使われるネットワーク。小さなフィルタ(カーネル)を画像の上で1マスずつずらしながら当て、掛けて足す計算(畳み込み)を繰り返して、特徴がどこにあるかの地図(特徴マップ)を作る。フィルタの中身は学習で決まる。

## 仕組み

- 同じフィルタを全位置で共有するため、特徴の位置がずれても検出できる
- プーリングで地図を小さくし、計算量と位置ずれの影響を減らす
- 層を重ねるほど、線や角から部品、全体の形へと捉える範囲が広がる

## つまずきやすい点

- フィルタの値を人が設計するのではなく、学習で調整される
- 入力画像の大きさや色のチャンネル数が変わると、最初の層の形も変わる
- 回転や大きさの変化には、データ拡張で対応することが多い

## 実装例(コード)

```python
image = [[1, 0, 2], [0, 1, 0], [2, 0, 1]]
kernel = [[1, 0], [0, 1]]

out = []
for r in range(2):
    row = []
    for c in range(2):
        total = sum(image[r + i][c + j] * kernel[i][j] for i in range(2) for j in range(2))
        row.append(total)
    out.append(row)

print(out)  # [[2, 0], [0, 2]]
```
