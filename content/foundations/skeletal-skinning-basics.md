---
name: スケルタルアニメーションとスキニングの基礎
category: Framework
subcategory: ゲームエンジン基盤
summary: 骨(ボーン)の動きに合わせてメッシュの頂点を変形させる仕組み。頂点は複数の骨の影響を重みで混ぜて動く。
operationSteps:
- label: 骨格を用意する
  note: 関節の階層として骨(ボーン)を用意する
- label: 頂点に重みを付ける
  note: 各頂点がどの骨にどれだけ影響されるかを決める
- label: 骨をアニメーションさせる
  note: 骨の位置と回転を時間で変化させる
- label: 重みで混ぜて変形する
  note: 骨ごとの変換結果を重みで混ぜ、頂点位置を決める
- label: 関節の破綻を確認する
  note: 曲げたときに潰れや伸びが出ないか見る
visual:
  kind: nodes
  question: 関節近くの頂点は、どちらの骨について動く?
  legend:
  - key: done
    label: 変形済み
    tone: green
    mark: ✓
  nodes:
  - id: boneA
    label: 骨A(上腕)
    col: 0
    tag: BONE
    tone: blue
    outputs:
    - 変換
  - id: boneB
    label: 骨B(前腕)
    col: 0
    row: 1
    tag: BONE
    tone: violet
    outputs:
    - 変換
  - id: blend
    label: 重みで混ぜる
    col: 1
    tag: SKINNING
    tone: amber
    inputs:
    - Aの結果
    - Bの結果
    outputs:
    - 位置
  - id: vertex
    label: 頂点
    col: 2
    tag: VERTEX
    tone: green
    inputs:
    - 位置
  edges:
  - id: e1
    from: boneA.変換
    to: blend.Aの結果
  - id: e2
    from: boneB.変換
    to: blend.Bの結果
  - id: e3
    from: blend.位置
    to: vertex.位置
  steps:
  - short: 骨格
    show:
    - boneA
    - boneB
    verdict: 上腕と前腕のような骨を用意する(実際は親子階層)。アニメーションは骨を動かす
  - short: 重みを付ける
    show:
    - blend
    connect:
    - e1
    - e2
    values:
      boneA.変換: 重み0.75
      boneB.変換: 重み0.25
    verdict: 関節近くの頂点に、骨Aの影響0.75、骨Bの影響0.25を付ける。合計は1
  - short: 骨が動く
    flow:
    - e1
    - e2
    values:
      blend.Aの結果: (2, 0)
      blend.Bの結果: (2, 4)
    verdict: 肘を曲げると、骨Aで変換した位置は(2,0)、骨Bでは(2,4)になる
  - short: 混ぜて変形
    show:
    - vertex
    connect:
    - e3
    flow:
    - e3
    values:
      blend.位置: (2, 1)
    state:
      vertex: done
    verdict: ○ 0.75×(2,0)+0.25×(2,4)=(2,1)。両方の骨に引かれた中間の位置になる
  - short: 破綻確認
    focus:
    - blend
    verdict: △ 重みの付け方が悪いと関節が潰れる。曲げた姿勢で確認して調整する
  summary: 頂点は骨ごとの変換結果を重みで混ぜて動く。重みの合計は1で、関節ほど混ざり方が重要になる。
tips:
- 重みを正規化しない方式では、合計が1でない頂点が意図しない位置へずれる
- 関節を大きく曲げた姿勢で潰れを確認し、重みの分布をなだらかにすると破綻が減る
- 1頂点に影響する骨の数が多いほど計算が増えるので、必要な数に絞るとよい
---

## 概要

スケルタルアニメーションは、キャラクターの骨格(ボーンの階層)をアニメーションさせ、メッシュの頂点を骨の動きに追従させる方法。頂点が骨の影響を受ける度合いを重みで表し、この変形処理をスキニングと呼ぶ。関節近くの頂点は複数の骨の影響を混ぜて動く。

## 仕組み

- 各頂点に、影響する骨と重み(合計1)を付ける
- 骨ごとに頂点を変換し、結果を重みで混ぜて最終位置を決める
- 例えば重み0.75と0.25で、変換結果が(2,0)と(2,4)なら、最終位置は(2,1)になる
- アニメーション自体は骨の位置と回転の変化として保持される

## つまずきやすい点

- 重みの分布が急だと、関節を曲げたときにメッシュが潰れたり伸びたりする
- 重みの合計が1でない頂点は、想定と違う位置へずれる
- 1頂点に影響する骨の数が多いほど、変形の計算コストが増える

## 実装例(コード)

```python
# 骨ごとの変換結果を重みで混ぜる
pos_a = (2, 0)  # 骨Aで変換した位置
pos_b = (2, 4)  # 骨Bで変換した位置
w_a, w_b = 0.75, 0.25
result = (w_a * pos_a[0] + w_b * pos_b[0],
          w_a * pos_a[1] + w_b * pos_b[1])
print(result)  # (2.0, 1.0)
```
