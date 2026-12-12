---
name: "ベイクの基礎(Blender)"
category: DCC
subcategory: "Blender"
summary: "ライティングや細かい形の情報を、テクスチャ画像として焼き込む。"
operationSteps:
  - label: "ベイクしたい情報を決める"
    note: "影・拡散色・法線など、画像にしたい情報を決める"
  - label: "UV展開を確認する"
    note: "ベイクした情報は、UVに沿って画像に書き込まれる。UVが重ならないようにする"
  - label: "書き込む画像を用意する"
    note: "新しい画像を作り、マテリアルのノードにつないで選択状態にする"
  - label: "ベイクを実行する"
    note: "種類を選んで、ベイクを行う。計算には時間がかかる"
  - label: "画像を保存して使う"
    note: "できた画像を保存し、別のソフトやゲームエンジンで使う"
visual:
  kind: grid
  question: 影の情報は、UVのどこに焼き込まれる?
  legend:
    - key: empty
      label: まだ何もない画像
      tone: gray
      mark: 空
    - key: bright
      label: 明るい部分
      tone: amber
      mark: 明
    - key: dark
      label: 影・隙間の暗さ
      tone: violet
      mark: 影
    - key: saved
      label: 保存済みの画像
      tone: green
      mark: 済
  rows:
    - 上
    - 中上
    - 中下
    - 下
  cols:
    - 左
    - 中左
    - 中右
    - 右
  rowLabel: UVの縦
  colLabel: ベイク先の画像(UV展開図)
  steps:
    - short: 情報を決める
      cells:
        1,1: bright
        1,2: bright
        2,1: dark
        2,2: dark
      values:
        1,1: 光
        1,2: 光
        2,1: 影
        2,2: 影
      focus:
        - 1,1
        - 2,2
      verdict: 焼き込む情報を決める。ここでは隙間の暗さ(アンビエントオクルージョン)を画像にする
    - short: UVを確認
      clear: true
      cells:
        0,0: empty
        0,1: empty
        0,2: empty
        0,3: empty
        1,0: empty
        1,1: empty
        1,2: empty
        1,3: empty
        2,0: empty
        2,1: empty
        2,2: empty
        2,3: empty
        3,0: empty
        3,1: empty
        3,2: empty
        3,3: empty
      values:
        0,0: 上面
        1,1: 前面
        2,2: 側面
        3,3: 下面
      focus:
        - 0,0
        - 1,1
        - 2,2
        - 3,3
      verdict: 面ごとにUVの場所が分かれているか確かめる。重なっていると結果が壊れる
    - short: 画像を用意
      focus:
        - 0,0
      verdict: 新しい画像を作り、マテリアルのノードにつないで選択状態にする。ここが書き込み先になる
    - short: ベイク実行
      cells:
        0,0: bright
        0,1: empty
        0,2: empty
        0,3: empty
        1,0: empty
        1,1: bright
        1,2: empty
        1,3: empty
        2,0: empty
        2,1: empty
        2,2: dark
        2,3: empty
        3,0: empty
        3,1: empty
        3,2: empty
        3,3: dark
      values:
        0,0: 明
        1,1: 明
        2,2: 影
        3,3: 影
      callout:
        value: 4 マス
        label: UVの範囲だけ書き込まれる
      verdict: ベイクすると、UVの場所ごとに明るさが画像へ書き込まれる。計算には時間がかかる
    - short: 保存して使う
      cells:
        0,0: saved
        1,1: saved
        2,2: saved
        3,3: saved
      focus:
        - 0,0
        - 3,3
      verdict: ○ 画像を保存すれば、ゲームエンジン側は重い計算なしで影の見た目を使える。保存しないと結果は失われる
  summary: ベイクは、計算結果をUVに沿って画像へ移す作業。UVの重なりと画像の保存が要点。
tips:
  - ベイク前にUVが重なっていないか、画像の外へはみ出していないかを先に確かめる
  - ベイク直後に画像を保存する。保存を忘れると計算し直しになる
  - 書き込む画像のノードが選択状態になっているか、実行前に確かめる
---

## 概要

**ベイク**は、光の当たり方や、細かい形の凹凸などの情報を、**テクスチャ画像に焼き込む**こと。リアルタイムで動かすゲームなどで、重い計算を事前に済ませるために使う。

## 基礎文法

| 種類 | 焼き込む内容 |
| --- | --- |
| 拡散(Diffuse) | 色の情報 |
| 法線(Normal) | 細かい凹凸の向き |
| アンビエントオクルージョン | 隙間の暗さ |

## つまずきやすい点

- UVが重なっていたり、はみ出していたりすると、結果が壊れる
- 画像を保存しないと、ベイクの結果は失われる
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import bpy

bpy.context.scene.render.engine = "CYCLES"  # ベイクはCyclesで行う
bpy.ops.object.bake(type="DIFFUSE")
```
