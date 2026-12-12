---
name: Maya Python API(maya.cmds)の基礎
category: DCC
subcategory: Maya
masteryBadge: review
summary: Pythonの標準的な文法でMayaを操作できるようにする、MELの後継として広く使われているAPI。
operationSteps:
  - label: "Pythonのタブを開く"
    note: "スクリプトエディタでPythonを選び、`import maya.cmds as cmds`でコマンドを使えるようにする"
  - label: "選択を扱う"
    note: "`cmds.ls(selection=True)` で、実行前に選択されていたものを取得する"
  - label: "選択を複製する"
    note: "for文で、選択分だけ複製を繰り返す"
  - label: "オブジェクトを作る"
    note: "`cmds.polyCube()` などで、オブジェクトを作る"
  - label: "属性を読み書きする"
    note: "moveで動かし、getAttrで値を取得する"
  - label: "結果を確認する"
    note: "printで読み戻した値を確かめる"
visual:
  kind: trace
  language: python
  question: 選択したものは、どう複製される?
  code: |-
    import maya.cmds as cmds

    selected = cmds.ls(selection=True)
    for obj in selected:
        cmds.duplicate(obj, name=f"{obj}_copy")

    cube = cmds.polyCube(width=2, height=2, depth=2)[0]
    cmds.move(0, 5, 0, cube)
    print(cmds.getAttr(cube + ".translateY"))
  panes:
    - vars
    - output
  steps:
    - short: Pythonタブ・読込
      line: 1
      set:
        タブ: Python
        cmds: maya.cmds
      verdict: スクリプトエディタでPythonを選び、importでコマンドを使えるようにする
    - short: 選択を扱う
      line: 3
      set:
        selected: '[''chair1'']'
      verdict: ls(selection=True)で、実行前に選択されていたchair1が取れる
    - short: 選択を複製
      line: 5
      set:
        obj: chair1
        複製: chair1_copy
      verdict: ○ for文で選択分だけ複製を繰り返す
    - short: オブジェクト作成
      line: 7
      set:
        cube: pCube1
      verdict: polyCubeで一辺2の立方体pCube1を作る
    - short: 属性の読み書き
      line: 8
      set:
        cube.translateY: '5'
      verdict: moveで高さを5へ変え、getAttrで読み戻せる
    - short: 結果確認
      line: 9
      output: '5.0'
      verdict: ○ printでtranslateYの5.0が出力される
  summary: maya.cmdsはMELと同等の操作をPythonの文法で書けるAPIで、選択取得と属性の読み書きが基本になる。
  vars:
    - id: タブ
      label: タブ
    - id: cmds
      label: cmds
    - id: cube
      label: cube
    - id: cube.translateY
      label: cube.translateY
    - id: selected
      label: selected
    - id: obj
      label: obj
    - id: 複製
      label: 複製
tips:
  - 選択が空のまま実行しないよう、lsの結果を先に表示して確かめるとよい
  - 長時間のループ中など画面更新が止まる場合は、refresh()を挟むとよい
  - 古いスクリプトは内蔵Pythonの版の違いで構文エラーになるため、版を確かめてから使うとよい
---

## 概要

Mayaは`maya.cmds`モジュールを通じて、Pythonからほぼ全ての操作を実行できる。[MELスクリプティングの基礎](/foundations/maya-mel-scripting-basics)と同等の機能を、Pythonの豊富なライブラリエコシステムやモダンな文法と組み合わせて使えるため、現在のMayaツール開発の主流になっている。

## 基礎文法

```python
import maya.cmds as cmds

# 選択中のオブジェクトを一括複製する(MELの例と同等の処理)
selected = cmds.ls(selection=True)
for obj in selected:
    cmds.duplicate(obj, name=f"{obj}_copy")

# 新しいオブジェクトを作成する
cube = cmds.polyCube(width=2, height=2, depth=2)[0]
cmds.move(0, 5, 0, cube)
```

## つまずきやすい点

- `maya.cmds`は手続き的なAPIで、MELコマンドをそのままPython関数として呼び出す形になっている。よりオブジェクト指向的な操作を求める場合は、`OpenMaya`(Maya Python API 2.0)という別のより低レベルなAPIを使う選択肢もあるが、学習コストは高くなる
- Mayaのバージョンによって、内蔵されているPythonのバージョンが異なることがある(Maya 2022以降はPython 3系が標準)。古いバージョン向けに書かれたスクリプトをそのまま新しいMayaで動かそうとすると、構文エラーになることがある
- スクリプトエディタから通常のコマンドを実行した場合、ビューポートは自動で更新される。`cmds.refresh()`は主に長時間処理やループ中の強制再描画で使うもので、反映されないときはまず選択状態(`selection=True`)の取得タイミングなどを確認する

## 実装例(コード)

```python
# UI付きの簡単なツールの例
import maya.cmds as cmds

def create_tool_ui():
    if cmds.window("myTool", exists=True):
        cmds.deleteUI("myTool")
    cmds.window("myTool", title="簡易ツール")
    cmds.columnLayout()
    cmds.button(label="立方体を作成", command=lambda x: cmds.polyCube())
    cmds.showWindow("myTool")
```
