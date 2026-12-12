---
name: "原点(Origin)の設定の基礎(Blender)"
category: DCC
subcategory: "Blender"
summary: "オブジェクトの原点は、回転・拡大の中心になる点。メッシュを動かさずに、原点だけを置き直せる。"
claim: "原点は、そのオブジェクトの回転・拡大の中心。形を変えずに、原点だけを動かせる。"
operationSteps:
  - label: "原点の位置を確認する"
    note: "オブジェクトを選ぶと、小さなオレンジ色の点として、原点が表示される。回転・拡大は、この点を中心に行われる"
  - label: "原点をどこに置くか決める"
    note: "ジオメトリの中心・3Dカーソルの位置・足元など、動かしやすい位置を決める"
  - label: "3Dカーソルを置く(必要なら)"
    note: "Shift+右クリックで置く。Shift+S のメニューで、選択物へ移すこともできる"
  - label: "Set Originで設定する"
    note: "Object > Set Origin から、「Origin to Geometry」や「Origin to 3D Cursor」を選ぶ"
  - label: "回転・拡大で確かめる"
    note: "R や S を使い、期待した点を中心に動くか確かめる。形そのものは、動いていない"
quiz:
  - question: "Set Origin(Origin to Geometry など)を実行すると、メッシュの見た目の位置はどうなるか"
    choices:
      - "メッシュの見た目は、動かない"
      - "メッシュが原点に合わせて動く"
      - "メッシュが削除される"
    answer: 0
    explanation: "原点だけが動き、メッシュは、見た目の位置のまま。(メッシュの方を原点に合わせるのは、別の操作)"
visual:
  kind: mesh
  question: 原点を蝶番へ移すと、扉の回り方はどう変わる?
  view: front
  verts:
    a:
    - 0
    - 0
    - 0
    b:
    - 2
    - 0
    - 0
    c:
    - 2
    - 3
    - 0
    d:
    - 0
    - 3
    - 0
    o:
    - 1
    - 1.5
    - 0
    fa:
    - -0.35
    - -0.2
    - 0
    fb:
    - 2.35
    - -0.2
    - 0
    fc:
    - 2.35
    - 3.2
    - 0
    fd:
    - -0.35
    - 3.2
    - 0
    p1:
    - 0.35
    - 0.4
    - 0
    p2:
    - 1.65
    - 0.4
    - 0
    p3:
    - 1.65
    - 2.6
    - 0
    p4:
    - 0.35
    - 2.6
    - 0
    knob:
    - 1.8
    - 1.5
    - 0
  faces:
    door:
    - a
    - b
    - c
    - d
    panel:
    - p1
    - p2
    - p3
    - p4
  legend:
  - key: done
    label: 原点
    tone: amber
    mark: ●
  steps:
  - short: 原点を確認
    select:
      verts:
      - o
      faces:
      - door
    verdict: オレンジ色の点が原点。いまは扉の中心にあり、回転はここを中心に行われる
  - short: 置き場所を決める
    select:
      verts:
      - a
      - d
    verdict: 扉なら蝶番の辺、キャラなら足元と、動かしやすい位置を決める
  - short: カーソルを置く
    select:
      verts:
      - a
      - d
      - o
    verdict: Shift+右クリックで3Dカーソルを蝶番の辺に置く。原点はまだ中心のまま動かない
  - short: Set Origin
    move:
      o:
      - 0
      - 1.5
      - 0
    select:
      verts:
      - o
    verdict: Origin to 3D Cursor で原点だけが蝶番へ移る。扉の見た目の位置は動かない
  - short: 回転で確かめる
    move:
      b:
      - 1.4
      - 0
      - 1.4
      c:
      - 1.4
      - 3
      - 1.4
      p2:
      - 1.15
      - 0.4
      - 1.15
      p3:
      - 1.15
      - 2.6
      - 1.15
      knob:
      - 1.27
      - 1.5
      - 1.27
    verdict: ○ Rで回すと蝶番を中心に開く。中心が原点のままだと大きく振り回される
    view: iso
    select:
      verts:
      - o
      - a
      - d
      faces:
      - door
  summary: Set Originはメッシュを動かさず基準点だけを移す。名前の向き(A to B)で項目を選ぶ。
  lines:
  - - fa
    - fb
  - - fb
    - fc
  - - fc
    - fd
  - - fd
    - fa
tips:
  - 「メッシュを原点へ」か「原点をメッシュへ」かは、項目名のA to Bの向きで確認してから選ぶ。
  - 書き出し先では原点がモデルの基準になるので、足元や蝶番など意味のある位置に整えておく。
  - 原点を移したあとはRやSで実際に回して、期待した点を中心に動くか確かめる。
---

## 概要

Blenderのすべてのオブジェクトには**原点**(Origin)があり、位置・回転・拡大の基準になる。原点が形の中心から離れていると、回転すると大きく振り回され、拡大すると位置がずれて見える。原点の置き直しは、**メッシュそのものは動かさずに**、基準点だけを動かす操作。扉を蝶番の位置で回す、キャラクターの足元を原点にする、といった場面で使う。

## 基礎文法

| メニュー(Object > Set Origin) | 意味 |
| --- | --- |
| Geometry to Origin | メッシュを、原点の位置へ動かす(原点は動かない) |
| Origin to Geometry | 原点を、メッシュの中心へ動かす |
| Origin to 3D Cursor | 原点を、3Dカーソルの位置へ動かす |
| Origin to Center of Mass (Surface / Volume) | 原点を、重心に動かす |

- 3Dカーソルは、Shift+右クリックで置き、Shift+S のメニューで「Cursor to Selected」などにできる
- 編集モードで頂点を選び、そこへ3Dカーソルを移して、原点を置く方法もよく使う
- 親子関係([ペアレントの基礎](/foundations/blender-parenting-basics))がある場合は、親の原点が、子の動きの基準になる

## つまずきやすい点

- 「メッシュを原点に合わせたい」のか、「原点をメッシュに合わせたい」のかで、選ぶ項目が逆になる。名前の向き(A to B は、A を B へ動かす)で確認する
- 同じメッシュデータを共有する複数のオブジェクト(リンク複製)では、原点の操作が、他のオブジェクトにも影響することがある。ゲームエンジンへ書き出すときは、原点が、モデルの基準になる点なので、事前に整える
- 原点を移したあとにスケールが変わっていないかは、[トランスフォームの適用](/foundations/blender-apply-transform-basics)の章と合わせて確認する
- 操作の名称は、版によって違う場合がある

## 実装例(コード)

```python
import bpy

obj = bpy.context.active_object

# 原点を、ジオメトリの中心(中央値)へ置き直す(メッシュの見た目は動かない)
bpy.ops.object.origin_set(type="ORIGIN_GEOMETRY", center="MEDIAN")

# 3Dカーソルの位置へ置き直すなら
# bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
print(obj.location)
```
