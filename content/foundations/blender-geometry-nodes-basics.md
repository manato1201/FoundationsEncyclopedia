---
name: ジオメトリノードの基礎(Blender)
category: DCC
subcategory: Blender
summary: ジオメトリノードは、ノードをつないで、形を手続き的に作る・変形する仕組み。
operationSteps:
  - label: オブジェクトにジオメトリノードを追加する
    note: ジオメトリノードのモディファイアを追加し、ノードの編集画面を開く
  - label: 入力と出力をつなぐ
    note: 元の形が入る入力と、結果が出る出力のあいだに、処理のノードをつなぐ
  - label: 処理のノードを追加する
    note: 点の移動、複製(インスタンス化)、素材の割り当てなど、やりたい処理のノードをつなぐ
  - label: パラメーターを調整する
    note: 数値やスライダーを変えて、形がどう変わるかを確かめる
  - label: 入力値として公開する
    note: ノードの値をモディファイアの入力として公開すると、ノードを開かずに調整できる
visual:
  kind: nodes
  question: 密度を増やすと、木のインスタンスはどう増える?
  legend:
    - key: live
      label: 結果に反映される
      tone: green
      mark: ✓
  nodes:
    - id: gin
      label: Group Input
      col: 0
      tag: INPUT
      tone: amber
      outputs:
        - Geometry
        - 数
    - id: tree
      label: 木オブジェクト
      col: 0
      row: 1
      tag: OBJECT
      tone: green
      outputs:
        - Geometry
    - id: dist
      label: Distribute Points
      col: 1
      tag: PROCESS
      tone: violet
      inputs:
        - Mesh
        - Density
      outputs:
        - Points
    - id: inst
      label: Instance on Points
      col: 2
      tag: PROCESS
      tone: cyan
      inputs:
        - Points
        - Instance
      outputs:
        - Instances
    - id: gout
      label: Group Output
      col: 3
      tag: OUTPUT
      tone: pink
      inputs:
        - Geometry
  edges:
    - id: e1
      from: gin.Geometry
      to: dist.Mesh
    - id: e2
      from: dist.Points
      to: inst.Points
    - id: e3
      from: tree.Geometry
      to: inst.Instance
    - id: e4
      from: gin.数
      to: dist.Density
    - id: e5
      from: inst.Instances
      to: gout.Geometry
  steps:
    - short: モディファイア追加
      show:
        - gin
        - gout
      verdict: オブジェクトにジオメトリノードのモディファイアを追加し、編集画面を開く
    - short: 入出力をつなぐ
      verdict: 元の形が入る入力と、結果が出る出力が土台になる。出力へつながっていない処理は結果に効かない
    - short: 処理を追加
      show:
        - dist
        - tree
        - inst
      connect:
        - e1
        - e2
        - e3
        - e4
        - e5
      flow:
        - e1
        - e2
        - e3
        - e5
      values:
        gin.数: 密度10
      verdict: 点を撒くノードと木オブジェクトをつなぐと、点の位置に木が並ぶ(本数は密度で決まる)
    - short: 調整する
      flow:
        - e2
        - e4
        - e5
      values:
        gin.数: 密度100
      focus:
        - inst
      verdict: 密度を100に変えるだけで点が増え、形が作り直される。手作業で1本ずつ置く必要はない
    - short: 入力値として公開
      state:
        gin: live
        dist: live
        tree: live
        inst: live
        gout: live
      verdict: ○ 数をモディファイアの入力として公開すると、ノードを開かずに調整できる
  summary: 入力→処理→出力に処理を挟み、パラメーターで形を作り直す。元のメッシュは書き換わらない。
tips:
  - 結果が変わらないときは、処理が出力までつながっているか最初に確かめる
  - 大量の複製はインスタンスとして扱うと、要素が増えても軽く済む
  - 結果を固定したいときだけモディファイアを適用し、それまでは非破壊のまま調整する
---

## 概要

ジオメトリノードは、Blenderで**ノードをつないで形を作る**仕組み。手作業で形を直接編集するかわりに、処理の流れをノードで組み、パラメーターを変えるだけで、形を作り直せる。木や草を大量に配置する、規則的な形を作る、といった用途に向く。

## 基礎文法

| 要素                       | 役割                                            |
| -------------------------- | ----------------------------------------------- |
| Group Input / Group Output | 元の形の入力と、結果の出力                      |
| ノード                     | 点の移動・複製・マテリアルの設定など、処理の1つ |
| ソケットの接続             | 処理の流れと、データの受け渡し                  |

## つまずきやすい点

- 元のメッシュは、ノードによって変形されるだけで、書き換わらない。結果を固定したいときは、モディファイアを適用する
- ノードをつないだのに結果が変わらないときは、出力へつながっているかを確認する
- 要素が多いと重くなる。複製した大量のものは、インスタンスとして扱うと軽く済む

## 実装例(コード)

```python
import bpy

obj = bpy.context.active_object
modifier = obj.modifiers.new(name="GeometryNodes", type="NODES")  # ジオメトリノードのモディファイアを追加
```
