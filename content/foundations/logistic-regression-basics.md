---
name: ロジスティック回帰の基礎
category: IT知識
subcategory: AI基礎
summary: 線形の計算結果をシグモイドで0から1の確率に変え、閾値でクラスを決める分類の基本形。
claim: ロジスティック回帰は、線形の値を確率に変えて分類する。
operationSteps:
- label: 線形の値を求める
  note: 重み付き和でzを求める。z=-2、0、2の3件を比べる
- label: シグモイドを通す
  note: z=-2は約12%、0は50%、2は約88%の確率になる
- label: 閾値で分ける
  note: 確率50%以上を陽性とすると、z=0と2の件が陽性になる
- label: 閾値を動かす
  note: 閾値を下げると見逃しは減り、誤検出は増えやすい
- label: 確率として読む
  note: 出力は確率の推定で、正しさの保証ではない
quiz:
- question: z=0のとき、シグモイドの出力はどれか
  choices:
  - '0'
  - '0.5'
  - '1'
  answer: 1
  explanation: シグモイドはz=0で0.5、正で0.5より大きく、負で小さくなる。
visual:
  kind: bars
  question: 線形の値zは、確率に変えるとどうなる?
  bars:
  - id: neg
    label: z=-2
    tone: gray
  - id: zero
    label: z=0
    tone: amber
  - id: pos
    label: z=2
    tone: green
  max: 100
  unit: '%'
  scaleLabel: 陽性である確率の推定
  steps:
  - short: 線形の値
    values:
      neg: 0
      zero: 0
      pos: 0
    labels:
      neg: z=-2
      zero: z=0
      pos: z=2
    verdict: 重み付き和zが-2、0、2の3件を用意する
  - short: シグモイド
    values:
      neg: 12
      zero: 50
      pos: 88
    labels:
      neg: 約12%
      zero: 50%
      pos: 約88%
    verdict: シグモイドで約12%・50%・約88%の確率に変わる
  - short: 閾値で分ける
    values:
      neg: 12
      zero: 50
      pos: 88
    focus:
    - zero
    - pos
    verdict: 閾値50%以上を陽性とすると、z=0と2の2件が陽性になる
  - short: 閾値を動かす
    values:
      neg: 12
      zero: 50
      pos: 88
    focus:
    - neg
    verdict: 閾値を10%へ下げるとz=-2も陽性になり、見逃しは減るが誤検出は増えやすい
  - short: 確率として読む
    values:
      neg: 12
      zero: 50
      pos: 88
    verdict: ○ 出力は確率の推定。88%でも外れることはある
  summary: z=-2・0・2は約12%・50%・約88%になり、閾値の置き方で陽性の判定が変わる。
tips:
- 閾値50%ではz=0も陽性になるため、以上か超えるかの境界の扱いを決める
- 88%は確率の推定で保証ではないため、実際の陽性率と合うか確かめる
- 決定境界は直線なので、曲がった境界が要るデータは特徴追加を検討する
---

## 概要

**ロジスティック回帰**は、二値分類の基本形。入力の重み付き和zをシグモイド関数に通して0から1の確率に変え、閾値(既定では0.5が多い)以上を陽性と判定する。名前は回帰だが、使い道は分類。決定境界は直線(平面)になる。

## 仕組み

- 式: `確率 = 1 / (1 + exp(-z))`、zは重み付き和
- 学習では交差エントロピー損失を小さくするよう重みを調整する
- 閾値を下げると再現率は上がりやすく、適合率は下がりやすい

## つまずきやすい点

- 確率0.88は「88%当たる保証」ではなく、モデルの推定値
- 閾値0.5が常に最適とは限らない。見逃しと誤検出のコストで決める
- 境界が直線のため、曲がった境界が必要なデータには特徴の追加や別モデルが要る

## 実装例(コード)

```python
import math

for z in (-2, 0, 2):
    p = 1 / (1 + math.exp(-z))
    print(z, round(p, 2), p >= 0.5)
# -2 0.12 False / 0 0.5 True / 2 0.88 True
```
