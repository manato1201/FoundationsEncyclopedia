---
name: Hypershadeでマテリアルを作る基礎
category: DCC
subcategory: Maya
summary: Hypershadeは、マテリアルとテクスチャをノードでつないで作る画面。
operationSteps:
  - label: Hypershadeを開く
    note: マテリアルやテクスチャを、ノードとして一覧・編集できる画面
  - label: マテリアル(シェーダー)ノードを作る
    note: たとえば、標準的な表面を表すシェーダーを作り、色や粗さなどの基本設定を行う
  - label: テクスチャのノードをつなぐ
    note: 画像などのテクスチャノードを、色や粗さなどの入力につなぐ
  - label: オブジェクトにマテリアルを割り当てる
    note: マテリアルを、対象のオブジェクトやフェースに割り当てる
  - label: 見た目を確認して調整する
    note: ビューポートやレンダリングで確認して、つなぎ方や数値を調整する
visual:
  kind: nodes
  question: テクスチャの色は、どのノードを通って壁に届く?
  legend:
    - key: done
      label: 見た目に効く
      tone: green
      mark: ✓
  nodes:
    - id: tex
      label: テクスチャ
      col: 0
      tag: FILE
      tone: amber
      outputs:
        - 色
    - id: mat
      label: wallMat
      col: 1
      tag: SHADER
      tone: green
      inputs:
        - 色
        - 粗さ
      outputs:
        - 表面
    - id: sg
      label: wallMatSG
      col: 2
      tag: SG
      tone: cyan
      inputs:
        - 表面
      outputs:
        - 割当
    - id: cube
      label: pCube1
      col: 3
      tag: OBJECT
      tone: pink
      inputs:
        - 割当
  edges:
    - id: e1
      from: tex.色
      to: mat.色
    - id: e2
      from: mat.表面
      to: sg.表面
    - id: e3
      from: sg.割当
      to: cube.割当
  steps:
    - short: 開く
      show:
        - tex
      verdict: Hypershadeではマテリアルとテクスチャがノードで並ぶ
    - short: マテリアル作成
      show:
        - mat
      values:
        mat.粗さ: '0.8'
      verdict: wallMatを作り、粗さ0.8など基本設定を入れる
    - short: テクスチャ接続
      connect:
        - e1
      flow:
        - e1
      verdict: 画像の色をマテリアルの色入力へつなぐ
    - short: 割り当てる
      show:
        - sg
        - cube
      connect:
        - e2
        - e3
      flow:
        - e2
        - e3
      verdict: シェーディンググループ経由でpCube1に割り当てて初めて見た目が変わる
    - short: 確認・調整
      flow:
        - e1
        - e2
        - e3
      state:
        tex: done
        mat: done
        sg: done
        cube: done
      focus:
        - cube
      verdict: ○ テクスチャ→マテリアル→SG→物体までつながって壁の質感になる
  summary: 作るだけでは変わらない。割り当てまでつながった経路だけが見た目に効く。
tips:
  - マテリアルを作ったら割り当てまで済ませ、ビューポートで変わったか確かめる
  - 使うレンダラーに対応したマテリアルを選ぶ。種類や名前は版とレンダラーで違う
  - 同名ノードが増えやすいので、用途の分かる名前を付けて整理する
---

## 概要

Hypershadeは、Mayaでマテリアル(質感)とテクスチャを管理・編集する画面。マテリアルとテクスチャを**ノード**として表示し、つなぎ合わせて見た目を作る。

## 基礎文法

| 要素                   | 役割                                     |
| ---------------------- | ---------------------------------------- |
| マテリアル(シェーダー) | 表面の色・粗さ・透明感などを決める       |
| テクスチャノード       | 画像や模様を作り、マテリアルの入力へ渡す |
| シェーディンググループ | マテリアルとオブジェクトを結びつける     |

## つまずきやすい点

- 使えるマテリアルの種類や名前は、Mayaのバージョンと、使うレンダラーで違う。使うレンダラーに対応したマテリアルを選ぶ
- マテリアルを作っても、オブジェクトに割り当てなければ、見た目は変わらない
- 同じ名前のノードが増えやすい。マテリアルには、分かりやすい名前を付けて整理する

## 実装例(コード)

```python
import maya.cmds as cmds

shader = cmds.shadingNode("aiStandardSurface", asShader=True, name="wallMat")
cmds.setAttr(shader + ".specularRoughness", 0.8)
tex = cmds.shadingNode("file", asTexture=True, name="wallTex")
cmds.connectAttr(tex + ".outColor", shader + ".baseColor", force=True)
sg = cmds.sets(renderable=True, noSurfaceShader=True, empty=True, name="wallMatSG")
cmds.connectAttr(shader + ".outColor", sg + ".surfaceShader", force=True)
cmds.sets("pCube1", edit=True, forceElement=sg)  # オブジェクトに割り当てる
```
