---
name: "表示フラグとレンダーフラグの基礎(Houdini)"
category: DCC
subcategory: "Houdini"
summary: "ノードの右端にある小さな印。どのノードの結果を画面に出すか(表示フラグ)、レンダリングに使うか(レンダーフラグ)を決める。"
claim: "ネットワークの最後のノードが結果とは限らない。表示フラグが付いたノードの結果が、画面に出る。"
operationSteps:
  - label: "ノードのフラグを見る"
    note: "SOPのノードには、表示・レンダー・バイパスなどのフラグが付いている。付いているノードの色が変わる"
  - label: "表示フラグを付ける"
    note: "ノードの青い印をクリックすると、そのノードの結果が、ビューポートに表示される"
  - label: "レンダーフラグを付ける"
    note: "紫の印をクリックすると、そのノードの結果が、レンダリングの対象になる。通常は、表示と同じノードに付ける"
  - label: "途中のノードを確認する"
    note: "表示フラグだけを途中のノードへ移すと、その時点の形を確かめられる。レンダーフラグは最終ノードに残す"
  - label: "バイパスで効果を外す"
    note: "黄色の印を有効にすると、そのノードの処理を飛ばして、入力をそのまま通す"
quiz:
  - question: "途中のノードの結果をビューポートで確認したい。どうするか"
    choices:
      - "そのノードに表示フラグを付ける"
      - "そのノードを削除する"
      - "ネットワークを最初から作り直す"
    answer: 0
    explanation: "表示フラグを移せば、そのノードまでの結果が画面に出る。ネットワークは変えずに済む。"
visual:
  kind: nodes
  question: 表示フラグを途中のノードへ移すと、画面はどうなる?
  legend:
    - key: disp
      label: 表示フラグ(青)
      tone: blue
      mark: 表
    - key: rend
      label: レンダーフラグ(紫)
      tone: violet
      mark: レ
    - key: byp
      label: バイパス(黄)
      tone: amber
      mark: 飛
  nodes:
    - id: box
      label: Box
      col: 0
      inputs: []
      outputs:
        - geo
      tag: 箱
    - id: xform
      label: Transform
      col: 1
      inputs:
        - geo
      outputs:
        - geo
      tag: 移動
    - id: bend
      label: Bend
      col: 2
      inputs:
        - geo
      outputs:
        - geo
      tag: 曲げ
    - id: out
      label: Null 出力
      col: 3
      inputs:
        - geo
      outputs: []
      tag: 最終
  edges:
    - id: e1
      from: box.geo
      to: xform.geo
    - id: e2
      from: xform.geo
      to: bend.geo
    - id: e3
      from: bend.geo
      to: out.geo
  steps:
    - short: フラグを見る
      verdict: ○ 青・紫・黄の印が、どのノードに付いているかを見る
      state:
        out: disp
      values:
        out.geo: 最終形
      focus:
        - out
    - short: 表示フラグ
      verdict: ○ 青い印のノードの結果だけがビューポートに出る
      state:
        out: disp
      focus:
        - out
    - short: レンダーフラグ
      verdict: ○ 紫の印がレンダリング対象。通常は表示と同じNullに付ける
      state:
        out: rend
      focus:
        - out
    - short: 途中を確認
      verdict: △ 表示だけBoxへ移すと箱のまま見える。確認後は戻す
      state:
        box: disp
        out: rend
      values:
        box.geo: 箱だけ
      focus:
        - box
    - short: バイパス
      verdict: ○ Bendを飛ばすと曲がっていない形が通る。削除ではない
      state:
        bend: byp
        out: disp
      values:
        bend.geo: 入力そのまま
      focus:
        - bend
  summary: 表示は青、レンダリングは紫、処理を飛ばすのは黄。ネットワークの最後が結果とは限らない。
tips:
  - 作ったのに表示されない場合は、表示フラグが別のノードに残っていないか確かめる
  - レンダリング前に、レンダーフラグが最終ノードにあるか確かめる
  - 効果の有無を見比べる場合は、削除ではなくバイパスの切り替えで比べるとよい
---

## 概要

Houdiniのジオメトリ(SOP)のネットワークでは、ノードが多数つながるが、画面に表示されるのは、**表示フラグ**(青)が付いた1つのノードの結果だけ。**レンダーフラグ**(紫)は、レンダリングに使うノードを決める。ネットワークの途中を確認する、複数の枝のうち1つだけを表示する、といった操作を、フラグで行う。[OBJレベルとSOPレベル](/foundations/houdini-obj-sop-levels-basics)を理解したあとに覚えると、整理しやすい。

## 基礎文法

| フラグ | 色(既定) | 役割 |
| --- | --- | --- |
| 表示(Display) | 青 | ビューポートに表示する |
| レンダー(Render) | 紫 | レンダリングの対象にする |
| バイパス(Bypass) | 黄 | ノードの処理を飛ばす |
| テンプレート(Template) | 薄い印 | 参照用に、薄く表示する(編集には影響しない) |

- 表示フラグとレンダーフラグは、各SOPのネットワークで、通常1つずつ
- ノードを新しく作ると、そのノードに両方のフラグが移る設定になっていることが多い(設定による)
- 色や位置は、版・設定で違う場合がある

## つまずきやすい点

- 「ノードを作ったのに何も表示されない」ときは、表示フラグが、別のノードに付いたままのことが多い
- レンダリング結果を決めるのはレンダーフラグ。表示フラグだけを移してもレンダリング結果は変わらないが、レンダーフラグを途中のノードに移したまま忘れると、最終結果とは違う形をレンダリングしてしまう
- バイパスは、ノードを削除するのではなく、処理を一時的に飛ばすだけ。入力が複数あるノードでは、通過させる入力が決まっている
- 表示フラグは、ネットワークの内側の話。OBJレベルの表示(オブジェクト自体の表示・非表示)とは、別に設定される

## 実装例(コード)

```python
import hou

geo = hou.node("/obj").createNode("geo", "flags_demo")
box = geo.createNode("box")
xform = geo.createNode("xform")
xform.setInput(0, box)

xform.setDisplayFlag(True)    # 画面に出す
xform.setRenderFlag(True)     # レンダリングに使う
box.setDisplayFlag(True)      # 途中のノードを確認する(表示フラグを移す)
xform.bypass(True)            # xform の処理を飛ばす
print(box.isDisplayFlagSet(), xform.isBypassed())
```
