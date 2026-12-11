---
name: "モーションパスの基礎(Maya)"
category: DCC
subcategory: "Maya"
summary: "曲線に沿って、オブジェクトを動かす。カメラや乗り物の移動に使う。"
operationSteps:
  - label: "カーブを描く"
    note: "移動の道筋になる、曲線を用意する"
  - label: "オブジェクトをカーブに結びつける"
    note: "オブジェクトを、モーションパスとして、カーブに結びつける"
  - label: "時間で進み具合を決める"
    note: "開始から終了のフレームで、カーブのどこにいるかを設定する"
  - label: "進行方向に向きを合わせる"
    note: "進む方向へ、オブジェクトが向くように設定する"
  - label: "再生して動きを確認する"
    note: "再生して、速さや向きが自然かを確かめる"
visual:
  kind: graph
  question: パスの値を進めると、カメラはどこへ向く?
  directed: true
  legend:
    - key: curve
      label: カーブ上の点
      tone: gray
      mark: ・
    - key: cam
      label: カメラ現在位置
      tone: cyan
      mark: ◎
    - key: dir
      label: 進行方向
      tone: amber
      mark: →
  nodes:
    - id: p0
      label: 始点
      x: 10
      'y': 80
    - id: p1
      label: 点1
      x: 35
      'y': 45
    - id: p2
      label: 点2
      x: 65
      'y': 30
    - id: p3
      label: 終点
      x: 90
      'y': 60
  edges:
    - from: p0
      to: p1
    - from: p1
      to: p2
    - from: p2
      to: p3
  steps:
    - short: カーブを描く
      nodes:
        p0: curve
        p1: curve
        p2: curve
        p3: curve
      verdict: 移動の道筋になる曲線を、始点から終点へ描く
    - short: 結びつける
      nodes:
        p0: cam
      notes:
        p0: パス値0
      verdict: カメラをモーションパスとしてカーブに結びつける
    - short: 進み具合
      nodes:
        p0: curve
        p2: cam
      notes:
        p2: パス値0.6
      verdict: 開始〜終了フレームでパス値が0→1に進み、位置が決まる
    - short: 向きを合わせる
      nodes:
        p2: dir
      notes:
        p2: 接線方向を向く
      verdict: フォローを入れると、カメラが進行方向を向く
    - short: 再生確認
      nodes:
        p2: curve
        p3: cam
      notes:
        p3: パス値1
      verdict: ○ 終点まで滑らかに進み、速さと向きが自然か再生で確かめる
  summary: 曲線が道筋、パス値が位置、フォローが向き。曲線を変えると軌道も変わる。
tips:
  - カーブの始点と終点が逆だと反対へ進むので、結びつける前に向きを確かめる
  - カーブの形を変えると速さの見え方も変わるので、再生して確認する
  - 向きが不自然なときはフォローの設定と、オブジェクトの正面の軸を確かめる
---

## 概要

**モーションパス**は、**曲線に沿って**オブジェクトを動かす機能。カメラの移動、乗り物の走行、飛ぶ物体の軌道などを作れる。曲線の形を変えると、動きの軌道も変わる。

## 基礎文法

| 設定 | 意味 |
| --- | --- |
| カーブ | 動きの道筋 |
| フォロー | 進行方向に向きを合わせる |
| パスの値 | カーブ上の位置(開始から終了) |

## つまずきやすい点

- カーブの向き(始点と終点)が逆だと、反対方向へ進む
- カーブの形を変えると、動きの速さも変わって見える。再生して確認する
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import maya.cmds as cmds

cmds.pathAnimation("camera1", curve="curve1", follow=True)  # カーブに沿って動かす
```
