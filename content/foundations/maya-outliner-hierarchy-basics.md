---
name: "アウトライナと階層の基礎(Maya)"
category: DCC
subcategory: "Maya"
summary: "親子関係で、オブジェクトをまとめて動かす。アウトライナで、階層を整理する。"
operationSteps:
  - label: "オブジェクトを一覧で確認する"
    note: "アウトライナに、シーンの中のオブジェクトが、階層として表示される"
  - label: "グループにまとめる"
    note: "関連するオブジェクトを、グループにして、1つのまとまりにする"
  - label: "親子関係を作る"
    note: "親を動かすと、子も一緒に動くように、親子を設定する"
  - label: "名前を付けて整理する"
    note: "分かりやすい名前を付けて、探しやすくする"
  - label: "階層を使ってアニメーションする"
    note: "親を動かして全体を動かし、子で細かい動きを加える"
visual:
  kind: tree
  mode: tree
  question: 親の車を動かすと、子の車輪の値はどう見える?
  valueLabel: 位置の値
  items:
    - id: car
      label: car
      tag: 親
    - id: wheels
      label: wheels
      tag: グループ
      hidden: true
    - id: wl
      label: wheelL
      tag: 子
    - id: wr
      label: wheelR
      tag: 子
    - id: body
      label: body
      tag: 子
  steps:
    - short: 一覧で確認
      values:
        car: (0,0,0)
        wl: (-1,0,2)
        wr: (1,0,2)
        body: (0,1,0)
      verdict: アウトライナに車・車輪・車体が階層として並ぶ
    - short: グループ化
      parent:
        wl: wheels
        wr: wheels
      reveal:
        - wheels
      focus:
        - wheels
      verdict: 左右の車輪をwheelsグループにまとめる
    - short: 親子を作る
      parent:
        wheels: car
        body: car
      values:
        wheels: carから見て(0,0,0)
        wl: wheelsから見て(-1,0,2)
      verdict: 直接の親wheelsから見た相対値になり、wheels自体はcarから見て(0,0,0)
    - short: 名前を整える
      focus:
        - car
        - wheels
        - body
      verdict: pCube1のような初期名を、役割の分かる名前に変える
    - short: 階層で動かす
      values:
        car: (10,0,0)
        wl: wheelsから見て(-1,0,2)のまま
        wr: wheelsから見て(1,0,2)のまま
      verdict: ○ 親をX=10へ動かすと全体が動き、子で細かい動きを足せる
  summary: 親を動かせば子も動く。子の値は直接の親から見た相対値で、アウトライナで整理する。
tips:
  - 子の値は親から見た相対値なので、世界での位置と取り違えないよう確かめる
  - 初期名のまま増やすと探しにくいので、作った時点で役割の分かる名前に変える
  - アニメーションを付けた後の親子の組み替えは動きに影響するので、階層は先に決める
---

## 概要

Mayaのオブジェクトは、**親子関係**(階層)を持てる。親を動かすと、子も一緒に動く。**アウトライナ**は、その階層を一覧で見て、整理する画面。名前を整えておくと、大きなシーンでも、目的のものを探しやすい。

## 基礎文法

| 用語 | 意味 |
| --- | --- |
| 親 | 上位のオブジェクト。動くと子も動く |
| 子 | 親に従って動くオブジェクト |
| グループ | 複数のオブジェクトをまとめる入れ物 |

## つまずきやすい点

- 親の位置・回転・拡大は、子に影響する。子の値は、親から見た相対の値になる
- 名前に、`pCube1` のような初期の名前が残ると、分かりにくい。役割が分かる名前に変える
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import maya.cmds as cmds

cmds.parent("wheel", "car")        # wheelをcarの子にする
cmds.group("wheelL", "wheelR", name="wheels")  # まとめてグループにする
```
