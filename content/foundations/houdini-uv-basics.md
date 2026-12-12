---
name: "UVの基礎(Houdini)"
category: DCC
subcategory: "Houdini"
summary: "UVは、3Dの面を2Dのテクスチャの上に対応させる座標。展開して、画像を貼れるようにする。"
operationSteps:
  - label: "UVの役割を理解する"
    note: "3Dの表面の各点を、画像のどこに対応させるかを決める座標"
  - label: "UVを作る"
    note: "UVを作るノードで、展開して、座標を与える"
  - label: "UVの重なりを確認する"
    note: "UVエディターで、重なりやゆがみがないかを確認する"
  - label: "テクスチャを貼って確かめる"
    note: "チェッカーなどの模様を貼って、ゆがみがないかを確認する"
  - label: "必要に応じて展開をやり直す"
    note: "ゆがみが大きい場合は、切り込みの入れ方などを見直す"
visual:
  kind: mesh
  view: iso
  question: 展開の切り込みを変えると、模様のゆがみはどうなる?
  legend:
    - key: ok
      label: ゆがみ小
      tone: green
      mark: 良
    - key: bad
      label: ゆがみ・重なり
      tone: pink
      mark: 悪
  verts:
    a:
      - 0
      - 0
      - 0
    b:
      - 1
      - 0
      - 0
    c:
      - 1
      - 1
      - 0
    d:
      - 0
      - 1
      - 0
    e:
      - 0
      - 0
      - 1
    f:
      - 1
      - 0
      - 1
    g:
      - 1
      - 1
      - 1
    h:
      - 0
      - 1
      - 1
    g2:
      - 1
      - 1
      - 1
    h2:
      - 0
      - 1
      - 1
  faces:
    front:
      - a
      - b
      - c
      - d
    top:
      - d
      - c
      - g2
      - h2
    side:
      - b
      - f
      - g
      - c
  uv:
    a:
      - 0.05
      - 0.05
    b:
      - 0.4
      - 0.05
    c:
      - 0.4
      - 0.4
    d:
      - 0.05
      - 0.4
    e:
      - 0.45
      - 0.05
    f:
      - 0.2
      - 0.05
    g:
      - 0.2
      - 0.4
    h:
      - 0.05
      - 0.75
    g2:
      - 0.4
      - 0.75
    h2:
      - 0.05
      - 0.75
  steps:
    - short: 役割
      select:
        faces:
          - front
          - top
          - side
      verdict: 表面の各点を、画像のどこに対応させるかを決める
    - short: 展開
      view: uv
      state:
        front: ok
        top: ok
        side: bad
      verdict: UVを作って展開する。側面が重なってしまった
    - short: 重なり確認
      view: uv
      seams:
        - - b
          - c
      select:
        faces:
          - side
      verdict: △ UVエディターで重なりとゆがみを確認する
    - short: チェッカー
      view: iso
      state:
        front: ok
        top: ok
        side: bad
      verdict: チェッカーを貼ると、側面の模様のゆがみが見える
    - short: やり直し
      view: uv
      add:
        uv:
          f:
            - 0.75
            - 0.05
          g:
            - 0.75
            - 0.4
      state:
        side: ok
      verdict: ○ 切り込みを見直し、重なりが解けてゆがみが減った
  summary: UVは表面と画像の対応表。重なりとゆがみはチェッカーで確かめる。
tips:
  - テクスチャを貼る前にチェッカー模様でゆがみを確かめると、直す場所が分かる
  - ベイクする予定があるなら、UVの重なりを残さないように先に潰しておく
  - ゆがみが大きい面は、切り込み(シーム)の入れ方から見直すとよい
---

## 概要

**UV**は、3Dの表面の各点を、**2Dの画像のどこに対応させるか**を決める座標。UVがあると、テクスチャ画像を、モデルに貼れる。展開のしかたで、模様のゆがみが変わる。

## 基礎文法

| 用語 | 意味 |
| --- | --- |
| UV | 表面と画像の対応を表す座標 |
| シーム | 展開のときに切る境目 |

## つまずきやすい点

- UVが重なっていると、ベイクなどで、情報が混ざる
- ゆがみが大きいと、模様が引き伸ばされて見える。チェッカーで確認する
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import hou

geo = hou.node("/obj").createNode("geo")
uv = geo.createNode("uvtexture")  # 簡易にUVを作るノード
```
