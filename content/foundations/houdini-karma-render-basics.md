---
name: "Karmaレンダリングの基礎(Houdini)"
category: DCC
subcategory: "Houdini"
summary: "KarmaはHoudiniのレンダラー。Solarisで組んだシーンを、画像にする。"
operationSteps:
  - label: "シーンを組む"
    note: "SolarisのLOPで、モデル・ライト・カメラを配置する"
  - label: "Karmaのレンダー設定を作る"
    note: "出力の大きさ・品質・サンプル数などを設定する"
  - label: "プレビューで確認する"
    note: "ビューポートの、Karmaによるプレビューで、見た目を確かめる"
  - label: "ROPでレンダリングする"
    note: "出力先を決めて、画像や連番として書き出す"
  - label: "結果を確認して調整する"
    note: "ノイズや質感を確認し、設定を調整する"
visual:
  kind: bars
  question: サンプル数を上げると、ノイズと時間はどうなる?
  approx: true
  legend:
    - key: noise
      label: ノイズの多さ
      tone: pink
      mark: 噪
    - key: time
      label: レンダリング時間
      tone: amber
      mark: 時
  bars:
    - id: noise
      label: ノイズ
      tone: pink
    - id: time
      label: 時間
      tone: amber
  max: 100
  unit: 目安
  scaleLabel: 相対的な目安
  steps:
    - short: シーンを組む
      verdict: ○ Solarisでモデル・ライト・カメラを配置する
      values:
        noise: 80
        time: 20
      labels:
        noise: 未調整
        time: プレビュー
    - short: 設定を作る
      verdict: ○ 解像度とサンプル数を決める。ここが品質と時間のつまみ
      values:
        noise: 60
        time: 35
      focus:
        - noise
        - time
    - short: プレビュー
      verdict: ○ Karmaプレビューで見た目とノイズの出方を確かめる
      values:
        noise: 45
        time: 35
      labels:
        noise: ざらつきあり
    - short: ROPで書き出す
      verdict: ○ サンプルを上げて本番出力。滑らかになるが時間は伸びる
      values:
        noise: 15
        time: 85
      labels:
        noise: 滑らか
        time: 本番
    - short: 確認・調整
      verdict: △ ノイズが残る場所だけ見て、上げすぎない水準を探す
      values:
        noise: 20
        time: 60
      labels:
        noise: 許容範囲
        time: 調整後
      focus:
        - noise
  summary: Karmaはサンプル数でノイズと時間を交換する。プレビューで水準を見極めてから本番を回す。
tips:
  - いきなり本番品質にせず、プレビューでノイズの出方を確かめてから上げる
  - サンプル数を上げても改善しない場合は、ライトや質感側の設定を疑うとよい
  - 連番を書き出す前に、出力先とファイル名が意図どおりか1枚で確かめる
---

## 概要

**Karma**は、Houdiniに含まれる**レンダラー**。Solaris(LOP)で組んだシーンを、画像に仕上げる。サンプル数や品質の設定で、ノイズと時間のバランスを調整する。

## 基礎文法

| 設定 | 意味 |
| --- | --- |
| 解像度 | 出力画像の大きさ |
| サンプル数 | 多いほど滑らかだが、時間がかかる |
| 出力先 | 保存するフォルダとファイル名 |

## つまずきやすい点

- サンプル数を上げすぎると、レンダリングに時間がかかる。必要な品質を見極める
- Karmaには複数の種類があり、使える機能や、対応するハードウェアが違う場合がある
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```text
# 流れの目安
Solarisでシーンを組む → Karmaの設定 → プレビュー → ROPで書き出す
```
