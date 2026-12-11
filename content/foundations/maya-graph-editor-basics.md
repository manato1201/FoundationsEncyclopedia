---
name: グラフエディタでアニメーションを調整する(Maya)
category: DCC
subcategory: Maya
summary: グラフエディタは、アニメーションの値を時間ごとの曲線として見て、動きの緩急を調整する画面。
operationSteps:
  - label: キーフレームを打つ
    note: 位置や回転などに、時間ごとの値(キー)を設定する
  - label: グラフエディタを開く
    note: キーの間が、時間と値の曲線として表示される
  - label: 曲線の形を確認する
    note: 傾きが急なところは速く動き、緩やかなところは遅く動く
  - label: タンジェントを調整する
    note: キーの前後の接線(タンジェント)を操作して、曲線の滑らかさや、動きの緩急を変える
  - label: 再生して動きを確かめる
    note: 動きの勢いや止まり方が、意図どおりかを再生して確認する
visual:
  kind: timeline
  question: タンジェントを平らにすると、止まり方はどうなる?
  duration: 48
  tick: 12
  unit: フレーム
  tracks:
    - id: 'y'
      label: 位置Y
      curve: true
      range:
        - 0
        - 12
      tone: blue
  steps:
    - short: キーを打つ
      keys:
        'y':
          - t: 1
            v: 0
            label: Y=0
          - t: 24
            v: 10
            label: Y=10
      playhead: 1
      verdict: 1フレームでY=0、24フレームでY=10のキーを打つ
    - short: 開く
      playhead: 12
      interp:
        'y': ease
      verdict: グラフエディタでは、キーの間が時間と値の曲線で見える
    - short: 傾きを見る
      playhead: 12
      verdict: 傾きが急な中盤は速く、緩やかな両端は遅く動く
    - short: タンジェント
      interp:
        'y': ease
      playhead: 24
      verdict: 24フレームの接線をflatにすると、頂点で水平になって止まる
    - short: 再生確認
      playhead: 48
      verdict: ○ 勢いよく上がって、頂点でふわりと止まる動きになる
  summary: 曲線の傾きが速さ。止めたいところはタンジェントを水平にする。
tips:
  - 止めたいキーはタンジェントを水平にし、傾きが残っていないか曲線で確かめる
  - キーが多すぎると調整しにくいので、大事なポーズのキーに絞ってから間を直す
  - 補間の種類は目的で選ぶ。滑らか・直線・階段状で動きの性格が変わる
---

## 概要

グラフエディタは、アニメーションを**曲線**として扱う画面。横軸が時間、縦軸が値(位置・回転など)で、キーとキーの間の動きを、曲線の形で調整できる。

## 基礎文法

| 要素         | 意味                                   |
| ------------ | -------------------------------------- |
| キー         | ある時間での値を決める点               |
| 曲線         | キーの間をどう補間するかを表す線       |
| タンジェント | キーでの曲線の傾き。動きの緩急を決める |

## つまずきやすい点

- 曲線の傾きは、速さを表す。傾きが急なところほど速く動く。止めたいところは、傾きを水平にする
- タンジェントの種類(滑らか・直線・階段状など)で、補間のしかたが変わる。動きの目的に合わせて選ぶ
- キーが多すぎると、調整しにくい。大事なポーズのキーに絞ってから、間を調整する

## 実装例(コード)

```python
import maya.cmds as cmds

cmds.setKeyframe("pSphere1", attribute="translateY", time=1, value=0)
cmds.setKeyframe("pSphere1", attribute="translateY", time=24, value=10)
cmds.keyTangent("pSphere1", attribute="translateY", time=(24, 24), inTangentType="flat")
```
