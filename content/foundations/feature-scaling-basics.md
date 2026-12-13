---
name: 特徴量のスケーリング(正規化・標準化)
category: IT知識
subcategory: AI基礎
summary: 年齢と年収のように尺度の違う特徴を、0から1や平均0・標準偏差1へそろえて、距離や勾配の偏りを防ぐ前処理。
claim: 尺度が違う特徴は、距離と勾配を支配してしまう前にそろえる。
operationSteps:
- label: 尺度の違いを見る
  note: 年齢40歳と年収600万円では、数値の大きさが桁違い
- label: 問題を確認する
  note: 距離や勾配では、大きい尺度の年収ばかりが効いてしまう
- label: 正規化する
  note: 最小・最大で0から1へそろえる。どちらも0.5になる
- label: 標準化する
  note: 平均0・標準偏差1へそろえる。外れ値の影響を受けやすい
- label: 訓練データで決める
  note: 最小・最大や平均は訓練データだけから求め、他へ同じ変換を使う
quiz:
- question: スケーリングの変換に使う平均や最小・最大は、どこから求めるか
  choices:
  - 全データから
  - 訓練データだけから
  - テストデータから
  answer: 1
  explanation: テストの情報が漏れないよう、変換の基準は訓練データだけで決める。
visual:
  kind: bars
  question: "年齢40と年収600は、そろえるとどうなる?"
  approx: "変換後の0.5は、同じ目盛りの半分の長さで表示"
  max: 600
  scaleLabel: "数値の大きさ"
  legend:
    - { key: raw, label: "変換前", tone: amber, mark: "前" }
    - { key: dominant, label: "支配的", tone: pink, mark: "!" }
    - { key: scaled, label: "そろえた後", tone: green, mark: "後" }
  bars:
    - { id: ageraw, label: "年齢(前)" }
    - { id: incraw, label: "年収(前)" }
    - { id: agescaled, label: "年齢(後)" }
    - { id: incscaled, label: "年収(後)" }
  steps:
    - short: "尺度の違い"
      values: { ageraw: 40, incraw: 600, agescaled: 0, incscaled: 0 }
      labels: { ageraw: "40歳", incraw: "600万円", agescaled: "—", incscaled: "—" }
      state: { ageraw: raw, incraw: raw }
      focus: [ageraw, incraw]
      verdict: "年齢40歳の棒はほぼ見えず、年収600万円が目盛りいっぱいを占める"
    - short: "問題"
      state: { incraw: dominant }
      labels: { incraw: "600万円・支配的" }
      focus: [incraw]
      verdict: "距離や勾配では、大きい尺度の年収ばかりが効いてしまう"
    - short: "正規化"
      values: { agescaled: 300, incscaled: 300 }
      labels: { agescaled: "0.5", incscaled: "0.5" }
      state: { agescaled: scaled, incscaled: scaled }
      focus: [agescaled, incscaled]
      verdict: "年齢(40-20)/(60-20)=0.5、年収(600-200)/(1000-200)=0.5。棒の長さがそろう"
    - short: "標準化"
      labels: { agescaled: "標準化後", incscaled: "標準化後" }
      focus: [agescaled, incscaled]
      verdict: "標準化も同じ物差しにそろえる。外れ値で基準がずれやすい"
    - short: "基準を決める"
      labels: { agescaled: "訓練で基準を決定", incscaled: "同じ変換を他へ" }
      focus: [agescaled, incscaled]
      verdict: "○ 最小・最大や平均は訓練データだけで決め、検証・テストへ同じ変換を当てる"
  summary: "年齢40と年収600は正規化でどちらも0.5になり、尺度の偏りが消える。基準は訓練データだけで決める。"
tips:
- 最小・最大や平均は訓練データだけで決め、検証・テストへ同じ変換を当てる
- 決定木など順序だけを使うモデルでは通常不要で、変換しても分岐は変わらない
- 外れ値があると正規化の範囲が広がり、他の値が狭い範囲に押し込まれる
---

## 概要

**スケーリング**は、特徴ごとに違う数値の尺度をそろえる前処理。年齢(20〜60)と年収(200万〜1000万)をそのまま使うと、距離を測るモデルや勾配降下法では年収の変化ばかりが効いてしまう。最小・最大で0から1へそろえる**正規化**と、平均0・標準偏差1へそろえる**標準化**が代表例。

## 仕組み

| 方法 | 変換 | 向く場面 |
| --- | --- | --- |
| 正規化 | (値-最小)/(最大-最小) | 範囲が決まっている特徴 |
| 標準化 | (値-平均)/標準偏差 | 分布が釣鐘型に近い特徴 |

- 決定木など、大小の順序だけを使うモデルでは通常不要
- 変換の基準(最小・最大・平均)は訓練データだけから求める

## つまずきやすい点

- 全データで平均を求めてから分割すると、テストの情報が学習へ漏れる
- 外れ値があると正規化の範囲が広がり、他の値が狭い範囲に押し込まれる
- 新しいデータが訓練の範囲を超えると、正規化後の値が0から1をはみ出すことがある

## 実装例(コード)

```python
def minmax(value, lo, hi):
    return (value - lo) / (hi - lo)

print(minmax(40, 20, 60))     # 0.5(年齢)
print(minmax(600, 200, 1000)) # 0.5(年収)
```
