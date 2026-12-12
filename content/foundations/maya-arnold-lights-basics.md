---
name: "Arnoldのライトの基礎(Maya)"
category: DCC
subcategory: "Maya"
summary: "Arnoldで、エリアライトやスカイドームなどのライトを置いて、シーンの明るさと雰囲気を決める。"
operationSteps:
  - label: "ライトの種類を選ぶ"
    note: "面で光るエリアライト、空全体のスカイドームなど、目的に合わせて選ぶ"
  - label: "ライトを配置する"
    note: "シーンの中の、光を当てたい位置と向きに置く"
  - label: "強さと色を調整する"
    note: "光の強さ(インテンシティ・露出)と、色を設定する"
  - label: "レンダリングして確認する"
    note: "レンダーで、明るさ・影の柔らかさ・全体の雰囲気を見る"
  - label: "ライトを足し引きして整える"
    note: "主役を照らす光、補助の光を、組み合わせて整える"
visual:
  kind: bars
  question: エリアライトとスカイドームを足すと、明るさの内訳はどうなる?
  max: 100
  unit: ''
  scaleLabel: 明るさ・影の柔らかさの目安(相対値)
  approx: true
  bars:
    - id: key
      label: 主光(エリア)
      tone: amber
    - id: fill
      label: 補助光
      tone: cyan
    - id: env
      label: 環境光(ドーム)
      tone: violet
    - id: shadow
      label: 影の柔らかさ
      tone: gray
  steps:
    - short: 種類を選ぶ
      values:
        key: 0
        fill: 0
        env: 0
        shadow: 0
      verdict: 面で光るエリアライトを主光、空全体のスカイドームを環境光に選ぶ
    - short: 配置する
      values:
        key: 40
        shadow: 30
      focus:
        - key
      verdict: エリアライトを被写体の斜め前に置くと、主光が届き始める
    - short: 強さと色
      values:
        key: 80
        shadow: 55
      focus:
        - key
        - shadow
      verdict: 強さを上げ、面を大きくすると影の縁が柔らかくなる
    - short: レンダー確認
      values:
        env: 35
      focus:
        - env
      verdict: △ 主光だけでは影側が暗く潰れやすい。補助光やスカイドームで持ち上げる
    - short: 足し引き
      values:
        key: 70
        fill: 30
        env: 25
        shadow: 60
      verdict: ○ 主光70・補助30・環境25の3灯で、明暗と雰囲気が整う
  summary: 少ない灯数から始め、主光・補助光・環境光の役割を分けて強さを決める。
tips:
  - ライトは主光1灯から置き、影側が黒く潰れる分だけ補助光とドームを足すとよい
  - 強さの数値はレンダー設定で見え方が変わるので、数値でなくレンダー結果で判断する
  - 影が硬いときは強さでなくエリアライトの面の大きさを広げて確かめる
---

## 概要

Mayaに組み込まれているレンダラー**Arnold**には、専用のライトがある。**エリアライト**は、面で光り、柔らかい影を作る。**スカイドーム**は、空全体から光を当てて、環境光を作る。ライトの強さ・色・大きさで、見た目が大きく変わる。

## 基礎文法

| ライト | 特徴 |
| --- | --- |
| エリアライト | 面で光る。大きいほど影が柔らかい |
| スカイドーム | 空全体からの光。環境光や反射に使う |
| ポイント・スポット | 点や円錐の光 |

## つまずきやすい点

- ライトを増やしすぎると、レンダリングが重く、調整も難しくなる。少ない数から始める
- 強さの数値は、レンダラーの設定と組み合わせて見え方が変わる。見た目で判断する
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import maya.cmds as cmds

cmds.shadingNode("aiAreaLight", asLight=True)   # Arnoldのエリアライトを作る
```
