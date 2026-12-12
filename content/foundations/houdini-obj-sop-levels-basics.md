---
name: "OBJレベルとSOPレベルの違い(Houdini)"
category: DCC
subcategory: "Houdini"
summary: "Houdiniで最初に覚える2つの階層が、シーン全体を扱うOBJ(オブジェクト)レベルと、1つのジオメトリの中身を作るSOPレベル。"
claim: "OBJは「物の置き場」、SOPは「物の中身を作る場所」。Transformがどちらにあるかで、動く範囲が変わる。"
operationSteps:
  - label: "OBJレベルでシーンを見る"
    note: "/obj には、Geometry・カメラ・ライトなどの、オブジェクトノードが並ぶ"
  - label: "Geometryを作る"
    note: "/obj で Geometry ノードを作る。これは、ジオメトリを入れる箱で、形は持っていない"
  - label: "中に入ってSOPで形を作る"
    note: "ノードをダブルクリックするか、選んで i キーを押すと、中(/obj/geo1)に入る。Box や Transform などの SOP を並べる"
  - label: "上のレベルへ戻る"
    note: "u キーで、1つ上のレベルへ戻る。OBJレベルでは、Geometry ノードが1つの物として見える"
  - label: "どちらで動かすかを選ぶ"
    note: "OBJのTransformは物全体を動かす。SOPのTransformは、形を作る途中で、点の位置を変える"
quiz:
  - question: "Geometryオブジェクトの中でBoxやTransformなどのノードを並べる階層は、どれか"
    choices:
      - "OBJレベル"
      - "SOPレベル"
      - "どれでもない"
    answer: 1
    explanation: "SOP(Surface Operator)は、ジオメトリを作る・変えるノードの階層。OBJ はシーンの物を並べる階層。"
visual:
  kind: tree
  mode: tree
  question: Geometryの中に入ると、置けるノードはどう変わる?
  legend:
    - key: obj
      label: OBJレベル
      tone: blue
      mark: OBJ
    - key: sop
      label: SOPレベル
      tone: green
      mark: SOP
    - key: moved
      label: 動かした物
      tone: amber
      mark: 動
  items:
    - id: obj
      label: /obj
      note: シーンの置き場
    - id: geo1
      label: geo1
      parent: obj
      note: Geometryの箱
    - id: cam
      label: camera
      parent: obj
    - id: light
      label: light
      parent: obj
    - id: box
      label: box1
      parent: geo1
      note: SOP
    - id: xform
      label: transform1
      parent: geo1
      note: SOP
  steps:
    - short: OBJを見る
      verdict: ○ /objにはGeometry・カメラ・ライトが並ぶ
      reveal:
        - obj
        - cam
        - light
      state:
        obj: obj
        cam: obj
        light: obj
      focus:
        - obj
    - short: Geometryを作る
      verdict: ○ geo1は入れ物の箱。中身が空だと何も表示されない
      reveal:
        - geo1
      state:
        geo1: obj
      values:
        geo1: 中身は空
      focus:
        - geo1
    - short: 中に入る
      verdict: ○ iキーで入るとBoxやTransformのSOPを並べられる
      reveal:
        - box
        - xform
      state:
        box: sop
        xform: sop
      focus:
        - box
        - xform
    - short: 上へ戻る
      verdict: ○ uキーで戻ると、geo1は1つの物として見える
      focus:
        - geo1
      values:
        geo1: 箱の形を持つ物
    - short: どちらで動かすか
      verdict: △ OBJのTransformは物全体、SOPのは形の途中を動かす
      state:
        geo1: moved
        xform: sop
      focus:
        - geo1
        - xform
  summary: OBJは物の配置、SOPは物の中身。パスを見れば今どの階層かが分かる。
tips:
  - 形が表示されない場合は、今いる階層のパスと表示フラグを順に確かめる
  - 物全体を動かすか形を変えるかで、OBJとSOPのどちらで触るか決めるとよい
  - Geometryを作っただけでは空なので、中に入ってSOPを置いたか確かめる
---

## 概要

Houdiniのノードは、階層(コンテキスト)ごとに、置けるものが違う。最初に覚えるのは2つ。**OBJ**(`/obj`)は、シーンに置く物(Geometry・カメラ・ライトなど)を並べる階層で、「どこに何があるか」を扱う。その中の**SOP**(`/obj/geo1`など)は、1つのGeometryの形を、ノードをつないで作る階層。物理シミュレーションなど別のレベル(DOPなど)は、[SOPとDOPの役割](/foundations/houdini-sop-dop-context)を参照。

## 基礎文法

| 階層 | パス(例) | 置くノード | 主な役割 |
| --- | --- | --- | --- |
| OBJ | /obj | Geometry・Camera・Light | 物の配置、親子、シーン構成 |
| SOP | /obj/geo1 | Box・Transform・Merge など | 点・面などの形を作る |

- 下の階層へは`i`キー、上へは`u`キー(ネットワークエディタ上)
- 画面上部のパス欄(`/obj/geo1`のような表示)をクリックして、直接移動もできる
- OBJレベルのノードは、SOPの中身を、ひとかたまりの「物」として扱う

## つまずきやすい点

- OBJレベルでGeometryを作っても、中にノードを置かなければ何も表示されない。中に入って、SOPを作る
- 動かしたいのが物全体なら、OBJレベル(オブジェクトのTransformパラメーター)で動かす。形そのものを変えたいなら、SOPレベルで変更する。2つを混ぜると、後で元に戻しにくい
- 形が表示されないときは、いま見ているのがどの階層(パス)かと、SOPの表示フラグがどのノードに付いているかを確かめる
- ショートカットやノード名は、版によって違う場合がある

## 実装例(コード)

```python
import hou

obj = hou.node("/obj")                    # OBJレベル
geo = obj.createNode("geo", "my_geo")     # Geometryオブジェクトを作る(中身は空)

box = geo.createNode("box")               # SOPレベル(/obj/my_geo の中)にノードを作る
box.setDisplayFlag(True)                  # 表示するノードとして指定する
print(geo.path(), box.path())             # /obj/my_geo /obj/my_geo/box1
```
