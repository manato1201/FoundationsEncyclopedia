---
name: Python(houモジュール)の基礎
category: DCC
subcategory: Houdini
masteryBadge: review
summary: HoudiniのシーンをPythonから直接操作できるようにする、hou モジュールを使ったスクリプティング。
operationSteps:
  - label: "houモジュールを使う準備をする"
    note: "Pythonシェルや、Python Sopなどで、`import hou` を使える状態にする"
  - label: "ノードを取得する"
    note: "hou.nodeで、パスを指定して、ノードを取得する"
  - label: "ノードを作る・つなぐ"
    note: "createNodeでノードを作り、setInputでつなぐ"
  - label: "パラメーターを読み書きする"
    note: "ノードのパラメーターの値を、取得したり、設定したりする"
  - label: "ジオメトリのデータを読む"
    note: "geometry()で、点や面のデータを取得する"
  - label: "作業を自動化する"
    note: "繰り返しの操作を、スクリプトにまとめる"
visual:
  kind: trace
  question: houのコードは、シーンの何をどう変える?
  language: Python
  code: |-
    import hou

    obj = hou.node("/obj")
    geo = obj.createNode("geo", "my_geo")
    box = geo.createNode("box")
    box.parm("sizex").set(2.0)
    pts = box.geometry().points()
    for node in obj.children():
        print(node.name(), node.type().name())
  vars:
    - id: obj
      label: obj
    - id: geo
      label: geo
    - id: box
      label: box
    - id: sizex
      label: box sizex
    - id: pts
      label: pts
  panes:
    - vars
    - output
  steps:
    - short: 準備
      verdict: ○ import houでシーン操作の入口を開く
      line: 1
      set:
        obj: 未取得
    - short: ノード取得
      verdict: △ hou.node("/obj")でOBJレベルを取得する。パスが違うとNoneが返るので確認する
      line: 3
      set:
        obj: /obj
    - short: 作る・つなぐ
      verdict: ○ createNodeでgeoとboxを作る。手作業と同じ結果になる
      line: 5
      set:
        geo: /obj/my_geo
        box: /obj/my_geo/box1
    - short: パラメーター
      verdict: ○ box.parm("sizex").set(2.0)で、作ったノードの値を書き換える
      line: 6
      set:
        sizex: '2.0'
    - short: データを読む
      verdict: ○ geometry().points()で点のデータをPythonから読める
      line: 7
      set:
        pts: 8点
    - short: 自動化
      verdict: ○ 子ノードを走査して一覧化する。繰り返し作業を置き換える
      line: 9
      output: my_geo geo
  summary: houはシーン全体の操作と自動化用。点ごとの高速計算はVEXと役割を分ける。
tips:
  - hou.nodeの結果がNoneでないか確認してから使うと、パスの綴り間違いに早く気づく
  - 点ごとの大量処理はPythonで回さず、VEXに任せる切り分けをするとよい
  - 重い一括生成は画面が固まるので、小分けに実行して様子を見るとよい
---

## 概要

Houdiniは`hou`モジュールを通じて、ノードの作成・パラメータの設定・シーン全体の走査といった操作をPythonから行える。[VEXの基礎](/foundations/houdini-vex-basics)がジオメトリの各要素に対する高速な並列計算に使われるのに対し、`hou`モジュールはノードネットワークの構築や自動化ツールの作成など、より「シーン全体を操作する」用途で使われる。

## 基礎文法

```python
import hou

# 新しいノードを作成する
geo = hou.node("/obj").createNode("geo", "my_geo")
box = geo.createNode("box")
box.parm("sizex").set(2.0)

# シーン内の全ノードを走査する
for node in hou.node("/obj").children():
    print(node.name(), node.type().name())
```

## つまずきやすい点

- VEXとPythonは役割が異なる。VEXはジオメトリの各ポイントに対して並列に実行される高速な計算に向くのに対し、Pythonはシーン全体の操作(ノードの作成、UIの構築)には向くが、大量の要素に対する反復処理は遅くなりやすい。「どの処理をVEXで、どの処理をPythonで行うか」の判断が重要になる
- `hou.node()`でノードのパスを指定する際、パスの綴りを誤ると`None`が返るだけで明確なエラーにならないことがある。パスの存在確認を省略すると、後続の処理で分かりにくいエラーに繋がることがある
- Pythonスクリプトの実行がHoudiniのUIスレッドをブロックすることがあり、重い処理(大量のノード生成等)を一度に実行するとUIが一時的に応答しなくなることがある

## 実装例(コード)

```python
# パラメータ式(Expression)をPythonで設定する例
box.parm("tx").setExpression("sin($T) * 2", hou.exprLanguage.Python)
```
