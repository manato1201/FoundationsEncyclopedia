---
name: "トランスフォームの適用の基礎(Blender)"
category: DCC
subcategory: "Blender"
summary: "スケールや回転の値を、形に反映して、0や1に整理する。書き出しやモディファイアの前に行う。"
operationSteps:
  - label: "オブジェクトの値を確認する"
    note: "スケールが1でない、回転が0でないなどを確認する"
  - label: "適用する項目を選ぶ"
    note: "位置・回転・スケールの、どれを適用するかを選ぶ"
  - label: "Ctrl+Aで適用する"
    note: "Ctrl+Aから、スケールなどを選んで適用する"
  - label: "値が整理されたことを確認する"
    note: "スケールが1、回転が0になり、形はそのまま保たれる"
  - label: "モディファイアや書き出しを行う"
    note: "整理された状態で、次の作業へ進む"
visual:
  kind: zones
  question: スケール2・回転30°の箱に適用すると、値はどこへ行く?
  legend:
    - key: val
      label: オブジェクトの値として保持
      tone: amber
      mark: 値
    - key: shape
      label: 形(メッシュ)に反映済み
      tone: green
      mark: 形
    - key: clean
      label: 整理された値
      tone: cyan
      mark: '1'
  zones:
    - id: obj
      label: オブジェクトの値
      note: スケール・回転・位置の数値
    - id: mesh
      label: 形(メッシュ)
      note: 頂点の座標そのもの
  items:
    - id: scale
      label: スケール 2.0
    - id: rot
      label: 回転 30°
    - id: scale1
      label: スケール 1.0
    - id: rot0
      label: 回転 0°
  steps:
    - short: 値を確認
      place:
        scale: obj
        rot: obj
      state:
        scale: val
        rot: val
      zoneFocus:
        - obj
      verdict: 箱は大きく傾いて見えるが、形ではなくスケール2.0・回転30°という値でそうなっている
    - short: 項目を選ぶ
      highlight:
        - scale
        - rot
      verdict: 適用する項目を選ぶ。ここでは回転とスケールの両方を対象にする
    - short: Ctrl+A
      place:
        scale: mesh
        rot: mesh
      state:
        scale: shape
        rot: shape
      highlight:
        - scale
        - rot
      zoneFocus:
        - mesh
      verdict: Ctrl+Aで適用すると、値が頂点の座標に焼き込まれる。見た目は変わらない
    - short: 整理を確認
      place:
        scale1: obj
        rot0: obj
      state:
        scale1: clean
        rot0: clean
      highlight:
        - scale1
        - rot0
      verdict: ○ スケールは1.0、回転は0°に整理された。形は適用前と同じ
    - short: 次の作業へ
      zoneFocus:
        - mesh
      verdict: ○ 値が整理された状態でモディファイアや書き出しを行うと、効き方が意図とずれない
  summary: 適用は「値→形」への移し替え。見た目はそのままで、スケール1・回転0に整理される。
tips:
  - モディファイアの効きが左右や軸で偏るときは、まずスケールが1かどうかを確かめる
  - 書き出し前にスケールを適用し、回転は軸変換の設定と合わせて確認すると、大きさや向きのずれを防げる
  - リンク複製したオブジェクトは適用できない場合があるので、複製の関係を先に確かめる
---

## 概要

オブジェクトを拡大したり回転したりすると、**形ではなく、オブジェクトの値**として保存される。**トランスフォームの適用**(Ctrl+A)は、その値を形に反映して、スケールを1、回転を0に整理する。モディファイアや書き出しでの不具合を防ぐ。

## 基礎文法

| 項目 | 適用後の値 |
| --- | --- |
| 位置 | 原点へ(形はそのまま) |
| 回転 | 0 |
| スケール | 1 |

## つまずきやすい点

- スケールが1でないまま、モディファイアや物理を使うと、効き方が意図とずれる
- リンク複製したオブジェクトなど、適用できない場合がある。複製の関係を確認する
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import bpy

bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
```
