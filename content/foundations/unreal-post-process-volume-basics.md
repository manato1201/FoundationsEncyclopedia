---
name: "Post Process Volumeの基礎"
category: ツール別
subcategory: "UnrealEngine"
summary: "画面全体に、露出・色調整・ブルームなどの効果をかける。"
operationSteps:
  - label: "Post Process Volumeを置く"
    note: "効果をかけたい範囲に、ボリュームを配置する"
  - label: "範囲の扱いを決める"
    note: "Infinite Extent(無限の範囲)にするか、箱の内側だけにするかを決める"
  - label: "効果を設定する"
    note: "露出・色調整・ブルームなどの値を、有効にして設定する"
  - label: "重なる場合の優先度を決める"
    note: "複数のボリュームが重なるときは、優先度で決まる"
  - label: "見た目を確認して調整する"
    note: "やりすぎないように、強さを控えめに調整する"
visual:
  approx: 数値は調整の目安
  bars:
    - id: exposure
      label: 露出
      tone: amber
    - id: bloom
      label: ブルーム
      tone: cyan
    - id: color
      label: 色調整
      tone: violet
    - id: weight
      label: Blend Weight
      tone: green
  kind: bars
  legend:
    - key: mild
      label: 控えめ
      mark: 控
      tone: green
    - key: strong
      label: 強すぎる
      mark: 強
      tone: pink
  max: 100
  question: 露出とブルームを強くすると、画面はどうなる?
  scaleLabel: 効果の強さ(目安)
  steps:
    - labels:
        bloom: 未設定
        color: 未設定
        exposure: 未設定
        weight: 1.0(既定)
      short: 置く
      values:
        bloom: 0
        color: 0
        exposure: 0
        weight: 100
      verdict: 効果をかける範囲に置く。Blend Weightの既定は1.0
    - focus:
        - weight
      labels:
        weight: 箱の内側だけ・1.0
      short: 範囲
      verdict: 無限範囲ではなく箱の内側だけに効かせる。Blend Weightは1.0のまま
    - focus:
        - bloom
      labels:
        bloom: 強く光る
        color: 鮮やか
        exposure: 明るい
      short: 効果設定
      state:
        bloom: strong
      values:
        bloom: 85
        color: 60
        exposure: 70
      verdict: △ ブルーム85は強すぎて画面が見にくくなる
    - focus:
        - exposure
      labels:
        bloom: '40'
        color: '45'
        exposure: 優先度2が勝つ
      short: 優先度
      state:
        bloom: mild
      values:
        bloom: 40
        color: 45
        exposure: 55
      verdict: その項目を有効化している同士では、優先度の高い側の値が使われる
    - focus:
        - weight
      labels:
        bloom: '35'
        color: '40'
        exposure: '50'
        weight: '0.8'
      short: 調整
      state:
        color: mild
        exposure: mild
        weight: mild
      values:
        bloom: 35
        color: 40
        exposure: 50
        weight: 80
      verdict: ○ Blend Weight0.8で控えめに効かせて見やすくする
  summary: 範囲・優先度・Blend Weightで効き方を決め、効果そのものは控えめから調整する。
  unit: ''
tips:
  - 露出やブルームは控えめな値から上げ、画面が見にくくなる境目を確かめる
  - 明るさが勝手に変わる場合は、自動露出の設定が意図と合っているか確かめる
  - 重なる場所では、その項目を有効化した側同士でPriorityの高い値が使われるか確かめる
---

## 概要

**Post Process Volume**は、レンダリングされた画面全体に、**効果**(露出・色調整・ブルームなど)を、**あとからかける**ボリューム。シーン全体にかける、特定の範囲に入ったときだけかける、といった使い方ができる。

## 基礎文法

| 設定 | 意味 |
| --- | --- |
| Infinite Extent (Unbound) | シーン全体にかける |
| Priority | 重なったときの優先度 |
| Blend Weight | 効果の強さ |

## つまずきやすい点

- 効果を強くしすぎると、画面が見にくくなる。控えめな値から試す
- 自動露出の設定で、明るさが勝手に変わって見える場合がある。意図に合わせて設定する
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```text
# 流れ
Post Process Volumeを置く → Infinite Extentを設定 → 露出や色調整を調整
```
