---
name: "Transformノードとピボットの基礎(Houdini)"
category: DCC
subcategory: "Houdini"
summary: "Transformノードで、移動・回転・拡大を行う。ピボットを変えて、回転や拡大の中心を決める。"
operationSteps:
  - label: "対象のジオメトリをつなぐ"
    note: "動かしたいジオメトリを、Transformノードへつなぐ"
  - label: "移動・回転・拡大を設定する"
    note: "数値で、位置・向き・大きさを変える"
  - label: "ピボットの位置を決める"
    note: "回転や拡大の中心(ピボット)を設定する"
  - label: "順序に注意して重ねる"
    note: "回転と移動は順序で結果が変わる。ノードを分けて、並びで順序を決める"
  - label: "結果を確認する"
    note: "意図した位置・向きになっているかを確かめる"
visual:
  kind: mesh
  view: front
  question: ピボットを角に置くと、回転の結果はどうなる?
  legend:
    - key: obj
      label: 対象の面
      tone: blue
      mark: 面
  verts:
    a:
      - 0
      - 0
      - 0
    b:
      - 2
      - 0
      - 0
    c:
      - 2
      - 2
      - 0
    d:
      - 0
      - 2
      - 0
  faces:
    sq:
      - a
      - b
      - c
      - d
  labels: true
  steps:
    - short: つなぐ
      state:
        sq: obj
      select:
        faces:
          - sq
      verdict: 対象のジオメトリをTransformへつなぐ
    - short: 移動
      move:
        a:
          - 1
          - 0
          - 0
        b:
          - 3
          - 0
          - 0
        c:
          - 3
          - 2
          - 0
        d:
          - 1
          - 2
          - 0
      select:
        faces:
          - sq
      verdict: TranslateでX方向に1だけ移動した
    - short: ピボット
      select:
        verts:
          - a
      verdict: 2つ目のTransformノードで、回転の中心を移動後の左下の角aに置く
    - short: 回転
      move:
        b:
          - 2.41
          - 1.41
          - 0
        c:
          - 1
          - 2.83
          - 0
        d:
          - -0.41
          - 1.41
          - 0
      select:
        verts:
          - a
        faces:
          - sq
      verdict: 角aを中心に45度回る。aの位置は変わらない
    - short: 確認
      select:
        faces:
          - sq
      verdict: ○ 移動のノードの後に回転のノードを重ねたので、意図した位置に収まった
  summary: 回転と拡大はピボット中心。ノードの並びと中心の2つで結果が決まる。
tips:
  - 意図しない場所を中心に回ったら、まずピボットが原点に残っていないか確かめる
  - 回転と移動の順序で結果が変わるので、ノードの並びを先に決めてから値を入れる
  - 数値入力の前に、中心にしたい点を決めておくと調整がぶれない
---

## 概要

**Transform**ノードは、ジオメトリを**移動・回転・拡大**する、基本のノード。回転や拡大は、**ピボット**を中心に行われる。順序によって結果が変わるので、ノードの並びも大事。

## 基礎文法

| 設定 | 意味 |
| --- | --- |
| Translate | 移動 |
| Rotate | 回転 |
| Scale | 拡大・縮小 |
| Pivot | 回転・拡大の中心 |

## つまずきやすい点

- 回転してから移動するのと、移動してから回転するのでは、結果が違う
- ピボットが原点のままだと、意図しない位置を中心に回る
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import hou

geo = hou.node("/obj").createNode("geo")
xf = geo.createNode("xform")
xf.parmTuple("t").set((1, 0, 0))  # X方向に1移動する
```
