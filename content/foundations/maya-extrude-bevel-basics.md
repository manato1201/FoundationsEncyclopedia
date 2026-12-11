---
name: "押し出しとベベルの基礎(Maya)"
category: DCC
subcategory: "Maya"
summary: "面を押し出して形を作り、角にベベルを付けて、硬すぎない見た目に整える。"
operationSteps:
  - label: "面や辺を選ぶ"
    note: "押し出したい面、角を丸めたい辺を、コンポーネントモードで選ぶ"
  - label: "Extrudeで押し出す"
    note: "選んだ面を、法線の方向へ押し出して、新しい面を作る"
  - label: "移動・回転・拡大で形を整える"
    note: "押し出した面を、動かしたり、小さくしたりして、段差や突起を作る"
  - label: "角にベベルを付ける"
    note: "ベベルで、鋭い角に細い面を作り、光が当たったときに、角が自然に見えるようにする"
  - label: "分割数と幅を調整する"
    note: "ベベルの幅と分割数を調整して、丸みの大きさと、滑らかさを決める"
visual:
  kind: mesh
  question: 面を押し出して角をベベルすると、面はいくつ増える?
  view: 3d
  verts:
    a:
      - 0
      - 0
      - 0
    b:
      - 1
      - 0
      - 0
    c:
      - 1
      - 0
      - 1
    d:
      - 0
      - 0
      - 1
    e:
      - 0
      - 1
      - 0
    f:
      - 1
      - 1
      - 0
    g:
      - 1
      - 1
      - 1
    h:
      - 0
      - 1
      - 1
  faces:
    bottom:
      - a
      - b
      - c
      - d
    top:
      - e
      - f
      - g
      - h
    front:
      - d
      - c
      - g
      - h
    back:
      - a
      - b
      - f
      - e
    left:
      - a
      - d
      - h
      - e
    right:
      - b
      - c
      - g
      - f
  steps:
    - short: 面を選ぶ
      select:
        faces:
          - top
      callout:
        value: 6 面
      verdict: 立方体の上面を選ぶ
    - short: 押し出す
      add:
        verts:
          i:
            - 0
            - 1.5
            - 0
          j:
            - 1
            - 1.5
            - 0
          k:
            - 1
            - 1.5
            - 1
          l:
            - 0
            - 1.5
            - 1
        faces:
          top2:
            - i
            - j
            - k
            - l
          s1:
            - e
            - f
            - j
            - i
          s2:
            - f
            - g
            - k
            - j
          s3:
            - g
            - h
            - l
            - k
          s4:
            - h
            - e
            - i
            - l
      remove:
        faces:
          - top
      select:
        faces:
          - top2
      callout:
        value: +4 面
      verdict: 法線方向へ0.5押し出すと、側面が4つ増えて段になる
    - short: 形を整える
      move:
        i:
          - 0.2
          - 1.5
          - 0.2
        j:
          - 0.8
          - 1.5
          - 0.2
        k:
          - 0.8
          - 1.5
          - 0.8
        l:
          - 0.2
          - 1.5
          - 0.8
      verdict: 押し出した面を小さくすると、突起が台形にすぼまる
    - short: ベベル
      add:
        verts:
          c1:
            - 1
            - 0
            - 0.8
          c2:
            - 1
            - 0.2
            - 1
          d1:
            - 0
            - 0
            - 0.8
          d2:
            - 0
            - 0.2
            - 1
        faces:
          bev:
            - d1
            - c1
            - c2
            - d2
          bottom2:
            - a
            - b
            - c1
            - d1
          front2:
            - d2
            - c2
            - g
            - h
          right2:
            - b
            - c1
            - c2
            - g
            - f
          left2:
            - a
            - d1
            - d2
            - h
            - e
      remove:
        faces:
          - bottom
          - front
          - right
          - left
        verts:
          - c
          - d
      select:
        faces:
          - bev
      callout:
        value: +1 面
      verdict: 手前下の角を面取りすると、細い面が1つできて光を受ける
    - short: 幅と分割
      select:
        faces:
          - bev
      verdict: ○ 幅と分割数を調整し、丸みの大きさと滑らかさを決める
  summary: 押し出しで形を作り、ベベルで角に細い面を足すと、光の当たり方が自然になる。
tips:
  - 押し出し後に重なった面や見えない面が残っていないか、形を回して確かめる
  - ベベルの幅が大きすぎると隣の辺と重なって崩れるので、小さい幅から広げる
  - 角は完全には鋭くないので、硬い物にも小さいベベルを入れると自然に見える
---

## 概要

ポリゴンモデリングの基本は、**面を押し出して形を作る**こと。さらに、**ベベル**で角を面取りすると、光が当たったときに、角が自然に光る。実物の角は、完全には鋭くないため、少しのベベルが、リアルさを増す。

## 基礎文法

| 操作 | 役割 |
| --- | --- |
| Extrude | 選んだ面や辺から、新しい面を押し出す |
| Bevel | 角を面取りして、細い面を作る |
| 分割数 | ベベルの丸みの滑らかさ |

## つまずきやすい点

- 押し出しを重ねたあと、重なった面や、見えない面が残る場合がある。形を確認して、不要な面を削除する
- ベベルの幅が大きすぎると、ほかの辺と重なって、形が崩れる
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import maya.cmds as cmds

cmds.polyExtrudeFacet("pCube1.f[0]", localTranslateZ=0.5)   # 面を押し出す
cmds.polyBevel3("pCube1.e[*]", fraction=0.3, segments=2)     # 辺をベベルする(フラグは版で異なる場合がある)
```
