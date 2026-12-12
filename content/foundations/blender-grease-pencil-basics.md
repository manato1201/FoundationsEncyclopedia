---
name: Grease Pencilの基礎(Blender)
category: DCC
subcategory: Blender
summary: Grease Pencilは、3D空間の中に線画を描いてアニメーションできる機能。
operationSteps:
  - label: Grease Pencilオブジェクトを追加する
    note: 線画を描くための、専用のオブジェクトを追加する
  - label: 描画モードで線を描く
    note: ビューポートの中で、ペンのように線を描く
  - label: レイヤーで線画を整理する
    note: 線・塗り・下書きなどを、レイヤーに分けて管理する
  - label: フレームごとに描いてアニメーションにする
    note: フレームごとに絵を描いて、パラパラ漫画の要領で動かす
  - label: 3Dのシーンと組み合わせる
    note: 3Dモデルやカメラと一緒に配置して、線画と3Dを組み合わせた表現ができる
visual:
  kind: timeline
  question: 線・塗り・下書きを分けると、コマはどう重なる?
  duration: 30
  tick: 6
  unit: フレーム
  tracks:
  - id: line
    label: 線
  - id: fill
    label: 塗り
  - id: rough
    label: 下書き
  steps:
  - short: オブジェクト追加
    playhead: 1
    verdict: 線画専用のGrease Pencilオブジェクトを追加する。線は3D空間の中に存在する
  - short: 線を描く
    keys:
      line:
      - t: 1
        label: 線1
    playhead: 1
    verdict: 描画モードでペンのように線(ストローク)を描く。オブジェクトモードでは描けない
  - short: レイヤーで整理
    keys:
      fill:
      - t: 1
        label: 塗り1
      rough:
      - t: 1
        label: 下書1
    verdict: 線・塗り・下書きをレイヤーに分けると、順序や表示を切り替えて管理できる
    reveal:
    - sline
    - sfill
    - srough
  - short: コマを描く
    keys:
      line:
      - t: 1
        label: 線1
      - t: 12
        label: 線2
      - t: 24
        label: 線3
      fill:
      - t: 1
        label: 塗り1
      - t: 12
        label: 塗り2
      - t: 24
        label: 塗り3
      rough:
      - t: 1
        label: 下書1
      - t: 12
        label: 下書2
      - t: 24
        label: 下書3
    playhead: 12
    verdict: フレームごとに絵を描くと、パラパラ漫画の要領でアニメーションになる
  - short: 3Dと組み合わせる
    playhead: 24
    verdict: ○ 3Dモデルやカメラと一緒に配置できる。カメラを動かすと線画も3Dとして見える
  summary: レイヤーで整理し、フレームごとに描く。線画が3D空間にあるのが特徴。
  spans:
  - id: sline
    from: 1
    to: 24
    label: 線のコマ
    track: line
    tone: cyan
    hidden: true
  - id: sfill
    from: 1
    to: 24
    label: 塗り
    track: fill
    tone: amber
    hidden: true
  - id: srough
    from: 1
    to: 24
    label: 下書き
    track: rough
    tone: gray
    hidden: true
tips:
  - 線が描けないときは、描画モードになっているか最初に確かめる
  - 意図しない位置に描かれるときは、描画の面(平面)の設定を確かめる
  - 下書きは別レイヤーに置き、仕上げのときに表示を切れるようにしておく
---

## 概要

Grease Pencilは、Blenderの中で**線画**を描くための機能。2Dのイラストのように描けるだけでなく、描いた線が3D空間に存在するので、カメラを動かしたり、3Dのオブジェクトと組み合わせたりできる。

## 基礎文法

| 要素       | 役割                                             |
| ---------- | ------------------------------------------------ |
| ストローク | 描いた1本の線                                    |
| レイヤー   | 線画を重ねて管理する。順序や表示を切り替えられる |
| フレーム   | アニメーションの1コマ。コマごとに絵を描く        |

## つまずきやすい点

- 描画は、描画モードにしないとできない。オブジェクトモードのままでは、線が描けない
- 3D空間のどこに描くかは、描画の面(平面)の設定で決まる。意図しない位置に描かれているときは、設定を確認する
- Blenderのバージョンによって、機能の名前や位置が変わる。使っている版の操作に合わせて確認する

## 実装例(コード)

```python
import bpy

# Grease Pencilのオブジェクトを追加する(バージョンによってAPIが異なる場合がある)
bpy.ops.object.gpencil_add(type="STROKE")
```
