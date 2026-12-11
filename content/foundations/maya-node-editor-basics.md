---
name: ノードエディタ(依存グラフ)の基礎
category: DCC
subcategory: Maya
summary: Mayaの全ての要素(メッシュ・マテリアル・アニメーション等)が接続されたノードとして表現される仕組み。
operationSteps:
  - label: "ノードエディタを開く"
    note: "選んだオブジェクトのノードが、図として表示される"
  - label: "ノードのつながりを見る"
    note: "線で、データがどのノードからどのノードへ渡るかを確認する"
  - label: "属性どうしをつなぐ"
    note: "ある属性の出力を、別の属性の入力へ、つなぎ替える"
  - label: "新しいノードを追加する"
    note: "計算のノードなどを追加して、接続に挟む"
  - label: "結果を確認する"
    note: "つないだとおりに、値が連動するかを確かめる"
visual:
  kind: nodes
  question: locatorを動かすと、立方体の位置はどう連動する?
  legend:
    - key: done
      label: 再計算が伝わる
      tone: green
      mark: ✓
  nodes:
    - id: loc
      label: locator1
      col: 0
      tag: LOCATOR
      tone: amber
      outputs:
        - translateX
    - id: cube
      label: polyCube1
      col: 1
      tag: CREATE
      tone: cyan
      inputs:
        - translateX
      outputs:
        - outputMesh
    - id: shape
      label: pCubeShape1
      col: 2
      tag: SHAPE
      tone: violet
      inputs:
        - inMesh
      outputs:
        - 面
    - id: sg
      label: シェーディングG
      col: 3
      tag: SG
      tone: pink
      inputs:
        - 面
  edges:
    - id: e1
      from: loc.translateX
      to: cube.translateX
    - id: e2
      from: cube.outputMesh
      to: shape.inMesh
    - id: e3
      from: shape.面
      to: sg.面
  steps:
    - short: 開く
      show:
        - cube
        - shape
      verdict: 選んだ立方体のノードが図として表示される
    - short: つながりを見る
      connect:
        - e2
      flow:
        - e2
      verdict: polyCube1のoutputMeshがpCubeShape1のinMeshへ渡る
    - short: 属性をつなぐ
      show:
        - loc
      connect:
        - e1
      flow:
        - e1
      values:
        cube.translateX: locatorと連動
      verdict: locator1.translateXを立方体のtranslateXへつなぐ
    - short: ノード追加
      show:
        - sg
      connect:
        - e3
      flow:
        - e3
      verdict: シェーディンググループまでつながり、描画の経路がそろう
    - short: 結果確認
      flow:
        - e1
        - e2
        - e3
      state:
        loc: done
        cube: done
        shape: done
        sg: done
      focus:
        - cube
      verdict: ○ locatorを動かすと下流へ再計算が伝わり、立方体が連動する
  summary: Mayaの全要素は属性を持つノードの接続。値の変更は下流へ伝播する。
tips:
  - 見た目がおかしいときはUIでなくノードエディタで実際の接続を確かめる
  - 再計算は必要になったときに行われるので、反映の遅れを故障と決めつけない
  - 相互依存の接続を作ると警告の元になるので、つなぐ向きを一方向に保つ
---

## 概要

Mayaの内部データは、全て「依存グラフ(Dependency Graph)」と呼ばれるノードのネットワークとして表現されている。メッシュ・マテリアル・アニメーションカーブといった一見異なる要素も、実際には全て「属性(アトリビュート)を持つノード」であり、それらが接続によってデータの流れを形成している。

## 基礎文法

ノードエディタで確認できる典型的な接続:

```
[polyCube1] --outputMesh--> [pCubeShape1] --inMesh--> [シェーディンググループ]
```

- 各ノードは複数の入力・出力アトリビュートを持つ
- ある属性の値が変わると、そこから接続されている下流のノードへ再計算が伝播していく

## つまずきやすい点

- メニューから見えている「マテリアルを割り当てる」のような操作も、裏側ではノード同士の接続として表現されている。トラブルシューティングの際、UI上の見た目だけでなくノードエディタで実際の接続関係を確認すると、原因を特定しやすくなることがある
- 依存グラフの評価は「必要になったときだけ再計算する」という遅延評価の性質を持つ。この仕組みを理解していないと、「値を変更したのに画面に反映されない」ように見える一時的な状態に戸惑うことがある(多くは再評価のタイミングの問題)
- ノード同士の接続が複雑に絡み合うと、循環参照に近い状態(相互に依存し合うノード)を意図せず作ってしまい、予期しない挙動や警告メッセージが出ることがある

## 実装例(コード)

```python
# Pythonから2つのノードのアトリビュートを直接接続する例
import maya.cmds as cmds

cmds.connectAttr("locator1.translateX", "pCube1.translateX")
```
