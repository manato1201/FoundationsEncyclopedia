---
name: "マテリアルの割り当ての基礎(Houdini)"
category: DCC
subcategory: "Houdini"
summary: "マテリアルを作って、ジオメトリに割り当てる。グループやパスで、割り当てる範囲を決める。"
operationSteps:
  - label: "マテリアルを作る"
    note: "色や質感を持つ、マテリアルを作る"
  - label: "割り当てたい範囲を決める"
    note: "ジオメトリ全体か、グループかを決める"
  - label: "Materialノードで割り当てる"
    note: "Materialノードで、対象にマテリアルを指定する"
  - label: "見た目を確認する"
    note: "ビューポートやレンダリングで、質感を確認する"
  - label: "マテリアルを調整する"
    note: "色・粗さ・テクスチャなどを調整する"
visual:
  kind: mesh
  question: グループにマテリアルを割り当てると、どこが変わる?
  legend:
    - key: plain
      label: 未割り当て
      tone: gray
      mark: 無
    - key: roof
      label: 屋根材
      tone: pink
      mark: 屋
    - key: wall
      label: 壁材
      tone: amber
      mark: 壁
  verts:
    a:
      - 0
      - 0
      - 0
    b:
      - 4
      - 0
      - 0
    c:
      - 4
      - 0
      - 3
    d:
      - 0
      - 0
      - 3
    e:
      - 0
      - 2
      - 0
    f:
      - 4
      - 2
      - 0
    g:
      - 4
      - 2
      - 3
    h:
      - 0
      - 2
      - 3
    r:
      - 2
      - 3.2
      - 1.5
  faces:
    front:
      - a
      - b
      - f
      - e
    side:
      - b
      - c
      - g
      - f
    roofL:
      - e
      - f
      - r
    roofR:
      - f
      - g
      - r
    roofB:
      - g
      - h
      - r
    roofF:
      - h
      - e
      - r
  view: iso
  steps:
    - short: マテリアルを作る
      verdict: ○ 色と質感を持つ屋根材・壁材を用意する
      state:
        front: plain
        side: plain
        roofL: plain
        roofR: plain
        roofB: plain
        roofF: plain
    - short: 範囲を決める
      verdict: ○ 全体に壁材、屋根の4面のグループ roof に屋根材と決める
      select:
        faces:
          - roofL
          - roofR
          - roofB
          - roofF
    - short: 割り当てる
      verdict: ○ Materialノードで全体に壁材を割り当て、roof に屋根材を指定して上書きする
      state:
        roofL: roof
        roofR: roof
        roofB: roof
        roofF: roof
        front: wall
        side: wall
    - short: 見た目を確認
      verdict: ○ 屋根だけ色が変わり、壁は壁材のままか見る
      select:
        faces:
          - roofL
          - front
    - short: 調整する
      verdict: ○ 粗さや色を変えると、割り当てた面だけが追随する
      state:
        roofL: roof
        roofR: roof
        roofB: roof
        roofF: roof
      select:
        faces:
          - roofR
          - roofB
  summary: マテリアルは作ることと、グループやパスで範囲を指定して割り当てることが別作業。
tips:
  - 反映されない場合は、グループ名やパスの指定が対象と合っているか確かめる
  - 使うレンダラーに対応したマテリアルか、割り当て前に確かめるとよい
  - 全体に1つ、部分に別の材、の順で割り当てると上書きの関係を追いやすい
---

## 概要

ジオメトリに色や質感を与えるには、**マテリアル**を作って**割り当てる**。SOPでは**Material**ノード、SolarisではMaterial Libraryなどを使い、グループやパスで、割り当てる範囲を決める。

## 基礎文法

| 方法 | 概要 |
| --- | --- |
| SOPのMaterial | ジオメトリへ、マテリアルを割り当てる |
| Solarisのマテリアル | LOPで、マテリアルを作って割り当てる |

## つまずきやすい点

- 割り当てるグループやパスの指定が合っていないと、反映されない
- 使うレンダラーによって、対応するマテリアルが違う場合がある
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import hou

geo = hou.node("/obj").createNode("geo")
mat = geo.createNode("material")  # マテリアルを割り当てるノード
```
