---
name: "押し出し・インセット・ベベルの基礎(Blender)"
category: DCC
subcategory: "Blender"
summary: "エディットモードで、面を押し出し、内側へ縮め、角を面取りして、形を作る。"
operationSteps:
  - label: "エディットモードに入る"
    note: "オブジェクトを選んで、編集モードへ切り替える"
  - label: "面や辺を選ぶ"
    note: "変えたい部分を選ぶ"
  - label: "押し出しで形を伸ばす"
    note: "Eキーで、面を押し出す"
  - label: "インセットで内側に面を作る"
    note: "Iキーで、面の内側に、新しい面を作る"
  - label: "ベベルで角を整える"
    note: "Ctrl+Bで、辺を面取りして、角に細い面を作る"
visual:
  kind: mesh
  question: "押し出し・インセット・ベベルで、面はいくつ増える?"
  view: 3d
  verts:
    a: [0, 0, 0]
    b: [1, 0, 0]
    c: [1, 0, 1]
    d: [0, 0, 1]
    e: [0, 1, 0]
    f: [1, 1, 0]
    g: [1, 1, 1]
    h: [0, 1, 1]
  faces:
    bottom: [a, b, c, d]
    top: [e, f, g, h]
    front: [d, c, g, h]
    back: [a, b, f, e]
    left: [a, d, h, e]
    right: [b, c, g, f]
  steps:
    - short: "編集モード"
      callout: { value: "6 面" }
      verdict: "Tab で編集モードへ。頂点・辺・面を選んで形を変えられる"
    - short: "選ぶ"
      select: { faces: [top] }
      verdict: "上の面を選ぶ(面選択)"
    - short: "押し出し E"
      add:
        verts: { i: [0, 1.6, 0], j: [1, 1.6, 0], k: [1, 1.6, 1], l: [0, 1.6, 1] }
        faces: { top2: [i, j, k, l], s1: [e, f, j, i], s2: [f, g, k, j], s3: [g, h, l, k], s4: [h, e, i, l] }
      remove: { faces: [top] }
      select: { faces: [top2] }
      callout: { value: "+4 面" }
      verdict: "E で面を引き出すと、側面が 4 つ増える"
    - short: "インセット I"
      add:
        verts: { m: [0.25, 1.6, 0.25], n: [0.75, 1.6, 0.25], o: [0.75, 1.6, 0.75], p: [0.25, 1.6, 0.75] }
        faces: { inner: [m, n, o, p], t1: [i, j, n, m], t2: [j, k, o, n], t3: [k, l, p, o], t4: [l, i, m, p] }
      remove: { faces: [top2] }
      select: { faces: [inner] }
      callout: { value: "+4 面" }
      verdict: "I で面の内側に一回り小さい面を作る(縁に 4 つの面)"
    - short: "ベベル Ctrl+B"
      add:
        verts: { c1: [1, 0, 0.78], c2: [1, 0.22, 1], d1: [0, 0, 0.78], d2: [0, 0.22, 1] }
        faces: { bev: [d1, c1, c2, d2], bottom2: [a, b, c1, d1], front2: [d2, c2, g, h], right2: [b, c1, c2, g, f], left2: [a, d1, d2, h, e] }
      remove: { faces: [bottom, front, right, left], verts: [c, d] }
      select: { faces: [bev] }
      callout: { value: "+1 面" }
      verdict: "手前下の辺を面取りすると、角に細い面が 1 つできる"
  summary: "押し出し = 側面を足す、インセット = 内側に面を足す、ベベル = 角に細い面を足す。"
tips:
  - 押し出した直後に動かさず確定すると重なった面ができるので、確定前に位置を確かめる
  - ベベルは角を締めるだけでなく、光の反射を自然に見せるためにも使う
  - キーが効かないときはキーマップの設定を疑い、メニューからも実行できることを覚えておく
---

## 概要

Blenderのモデリングでは、**押し出し**(E)・**インセット**(I)・**ベベル**(Ctrl+B)をよく使う。この3つを組み合わせるだけで、多くの形を作れる。

## 基礎文法

| 操作 | キー | 役割 |
| --- | --- | --- |
| 押し出し | E | 面や辺を、伸ばして新しい面を作る |
| インセット | I | 面の内側に、小さい面を作る |
| ベベル | Ctrl+B | 角を面取りする |

## つまずきやすい点

- キー操作は、キーマップの設定で変わる場合がある。メニューからも実行できる
- 押し出したあと、動かさずに確定すると、重なった面ができる。意図しない面がないかを確認する
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import bpy

bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.extrude_region_move(TRANSFORM_OT_translate={"value": (0, 0, 1)})  # 面を押し出す
```
