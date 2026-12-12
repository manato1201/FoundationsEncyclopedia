---
name: "ループカットの基礎(Blender)"
category: DCC
subcategory: "Blender"
summary: "ループカットは、モデルを一周する辺を追加して、形の細かさを増やす。"
operationSteps:
  - label: "エディットモードに入る"
    note: "オブジェクトを編集モードにする"
  - label: "ループカットを呼び出す"
    note: "Ctrl+Rで、ループカットのツールを呼ぶ"
  - label: "切る位置にカーソルを合わせる"
    note: "辺の上にカーソルを置くと、切り込みの線が表示される"
  - label: "分割数と位置を調整する"
    note: "ホイールで分割数を、ドラッグで位置を調整して、確定する"
  - label: "新しい辺で形を整える"
    note: "追加した辺の輪を動かして、形を細かく整える"
visual:
  kind: mesh
  question: ループカットを1本入れると、面はいくつに割れる?
  view: iso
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
    - short: 編集モード
      callout:
        value: 6 面
      verdict: エディットモードに入る。立方体は6面で、辺の輪はまだない
    - short: Ctrl+R
      select:
        faces:
          - front
          - right
          - back
          - left
      verdict: Ctrl+Rでループカットを呼ぶ。側面を一周する切り込みが候補になる
    - short: 位置を合わせる
      select:
        edges:
          - - d
            - c
          - - c
            - g
          - - g
            - h
          - - h
            - d
      verdict: 辺の上にカーソルを置くと、切り込みの線がプレビュー表示される
    - short: 分割して確定
      add:
        verts:
          i:
            - 0
            - 0.5
            - 0
          j:
            - 1
            - 0.5
            - 0
          k:
            - 1
            - 0.5
            - 1
          l:
            - 0
            - 0.5
            - 1
        faces:
          front1:
            - d
            - c
            - k
            - l
          front2:
            - l
            - k
            - g
            - h
          back1:
            - a
            - b
            - j
            - i
          back2:
            - i
            - j
            - f
            - e
          left1:
            - a
            - d
            - l
            - i
          left2:
            - i
            - l
            - h
            - e
          right1:
            - b
            - c
            - k
            - j
          right2:
            - j
            - k
            - g
            - f
      remove:
        faces:
          - front
          - back
          - left
          - right
      select:
        verts:
          - i
          - j
          - k
          - l
      callout:
        value: +4 面
      verdict: ホイールで分割数を決めて確定すると、一周する辺の輪が入り側面が8面に割れる
    - short: 形を整える
      move:
        i:
          - -0.15
          - 0.5
          - -0.15
        j:
          - 1.15
          - 0.5
          - -0.15
        k:
          - 1.15
          - 0.5
          - 1.15
        l:
          - -0.15
          - 0.5
          - 1.15
      select:
        verts:
          - i
          - j
          - k
          - l
      verdict: ○ 新しい辺の輪を広げると、真ん中が膨らんだ形に整えられる
  summary: 一周する辺の輪を足して面を割り、その輪を動かして形を細かく整える。
tips:
  - 三角形や多角形がある場所では途中で止まるので、四角形の面が並ぶ流れを作っておく
  - 辺は必要な箇所に絞る。増やしすぎるとあとの編集が重くなる
  - Subdivision Surfaceで丸める形では、角の近い位置へループカットを入れると、その角を締める支持辺として使える
---

## 概要

**ループカット**は、モデルを**一周する辺の輪**を、新しく追加する機能。形を細かく作りたい場所に、辺を増やすときや、Subdivision Surfaceで丸める形の角を締める支持辺として使う。

## 基礎文法

| 操作 | 役割 |
| --- | --- |
| Ctrl+R | ループカットを呼び出す |
| ホイール | 分割する数を増やす |

## つまずきやすい点

- 四角形の面が並んでいる場所で、きれいに動く。三角形や多角形があると、途中で止まる場合がある
- 辺を増やしすぎると、編集しにくい。必要な箇所に絞る
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```text
# 画面での操作
エディットモード → Ctrl+R → 位置を決めてクリック → 動かして確定する
```
