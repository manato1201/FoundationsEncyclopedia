---
name: テクスチャペイントの基礎(Blender)
category: DCC
subcategory: Blender
summary: モデルに直接色を塗って、テクスチャ画像を作る機能。UV展開が前提になる。
operationSteps:
  - label: UV展開されていることを確認する
    note: テクスチャペイントは、UVの上に色を塗る。UVマップがないと塗れないので、先にUV展開する
  - label: 塗るための画像を作る
    note: 新しい画像を作成して、マテリアルに設定する
  - label: テクスチャペイントモードに入る
    note: ブラシで、モデルの表面に直接色を塗る
  - label: ブラシと色を調整する
    note: 色・大きさ・強さを変えて、細部を描き込む
  - label: 画像を保存する
    note: 塗った結果は、画像として保存しないと失われる。保存を忘れない
visual:
  kind: grid
  question: モデルに塗った色は、画像のどこに記録される?
  legend:
    - key: uv
      label: UVの島(未塗装)
      tone: gray
      mark: ・
    - key: paint
      label: 塗った色
      tone: pink
      mark: 塗
  rows:
    - 上
    - 中上
    - 中下
    - 下
  cols:
    - '1'
    - '2'
    - '3'
    - '4'
    - '5'
    - '6'
  colLabel: テクスチャ画像(UVの対応先)
  steps:
    - short: UVを確認
      cells:
        0,0: uv
        0,1: uv
        0,2: uv
        0,3: uv
        0,4: uv
        0,5: uv
        1,0: uv
        1,1: uv
        1,2: uv
        1,3: uv
        1,4: uv
        1,5: uv
        2,0: uv
        2,1: uv
        2,2: uv
        2,3: uv
        2,4: uv
        2,5: uv
        3,0: uv
        3,1: uv
        3,2: uv
        3,3: uv
        3,4: uv
        3,5: uv
      verdict: UV展開された面が、画像のどのマスに対応するかを確認する
    - short: 画像を作る
      cells:
        0,0: uv
        0,1: uv
        0,2: uv
        0,3: uv
        0,4: uv
        0,5: uv
        1,0: uv
        1,1: uv
        1,2: uv
        1,3: uv
        1,4: uv
        1,5: uv
        2,0: uv
        2,1: uv
        2,2: uv
        2,3: uv
        2,4: uv
        2,5: uv
        3,0: uv
        3,1: uv
        3,2: uv
        3,3: uv
        3,4: uv
        3,5: uv
      focus:
        - 0,0
        - 3,5
      verdict: '塗るための画像(例: 2048×2048)を作ってマテリアルに設定する'
    - short: ペイントモード
      cells:
        0,0: uv
        0,1: uv
        0,2: uv
        0,3: uv
        0,4: uv
        0,5: uv
        1,0: uv
        1,1: uv
        1,2: paint
        1,3: paint
        1,4: uv
        1,5: uv
        2,0: uv
        2,1: uv
        2,2: paint
        2,3: paint
        2,4: uv
        2,5: uv
        3,0: uv
        3,1: uv
        3,2: uv
        3,3: uv
        3,4: uv
        3,5: uv
      focus:
        - 1,2
        - 2,3
      verdict: モデルの表面を塗ると、対応するUVのマスに色が記録される
    - short: ブラシ調整
      cells:
        0,0: uv
        0,1: uv
        0,2: paint
        0,3: paint
        0,4: uv
        0,5: uv
        1,0: uv
        1,1: paint
        1,2: paint
        1,3: paint
        1,4: uv
        1,5: uv
        2,0: uv
        2,1: uv
        2,2: paint
        2,3: paint
        2,4: paint
        2,5: uv
        3,0: uv
        3,1: uv
        3,2: paint
        3,3: paint
        3,4: uv
        3,5: uv
      verdict: ブラシの大きさと強さを変えて、細部を描き込む
    - short: 画像を保存
      cells:
        0,0: uv
        0,1: uv
        0,2: paint
        0,3: paint
        0,4: uv
        0,5: uv
        1,0: uv
        1,1: paint
        1,2: paint
        1,3: paint
        1,4: uv
        1,5: uv
        2,0: uv
        2,1: uv
        2,2: paint
        2,3: paint
        2,4: paint
        2,5: uv
        3,0: uv
        3,1: uv
        3,2: paint
        3,3: paint
        3,4: uv
        3,5: uv
      verdict: ○ パックしていない画像は、別途保存しないと塗りが失われる。ブレンドファイルとは別に保存する
  summary: 塗りはUVを介して画像に記録される。UVの重なりと解像度、そして保存忘れに注意する。
tips:
  - 塗り終わったら画像を別途保存する。パックしていない画像は、ブレンドファイルを保存しただけでは塗りが残らない。
  - UVが重なったり小さすぎたりすると色が意図しない場所に出るので、先に島の配置を確かめる。
  - 拡大でぼやけないよう、用途に必要な解像度で画像を作ってから塗り始める。
---

## 概要

テクスチャペイントは、3Dモデルの表面に**直接ブラシで色を塗り**、その結果をテクスチャ画像として作る機能。UV展開された面が、画像の上のどこに対応するかをもとにして塗られる。

## 基礎文法

| 要素           | 役割                               |
| -------------- | ---------------------------------- |
| UV             | 3Dモデルの表面と、画像の位置の対応 |
| テクスチャ画像 | 塗った結果を記録する画像           |
| ブラシ         | 色・大きさ・強さを持つ描画の道具   |

## つまずきやすい点

- 描いた画像は、**保存しなければ失われる**。ブレンドファイルとは別に、画像を保存する
- UVが重なっていたり、小さすぎたりすると、塗った結果が意図しない場所に出る、または粗くなる
- 画像の解像度が低いと、拡大したときにぼやける。必要な解像度で作る

## 実装例(コード)

```python
import bpy

image = bpy.data.images.new("PaintTexture", width=2048, height=2048)  # 塗るための画像を作る
image.filepath_raw = "//paint_texture.png"
image.file_format = "PNG"
image.save()  # 塗ったあとで保存する
```
