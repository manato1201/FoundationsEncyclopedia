---
name: "カメラシーケンサーの基礎(Maya)"
category: DCC
subcategory: "Maya"
summary: "カメラシーケンサーは、複数のカット(ショット)を、時間軸に並べて、つなぎを確認する機能。"
operationSteps:
  - label: "カメラを用意する"
    note: "カットごとに、カメラを作って配置する"
  - label: "ショットを作る"
    note: "各カメラを割り当てて、開始と終了のフレームを持つショットを作る"
  - label: "ショットを並べる"
    note: "時間軸の上で、ショットを並べて、順序と長さを決める"
  - label: "再生してつなぎを確認する"
    note: "ショットの切り替わりを再生して、テンポを確かめる"
  - label: "ショットごとに調整する"
    note: "長さやカメラの位置を直し、全体の流れを整える"
visual:
  kind: timeline
  question: 3つのショットを並べると、再生では何が切り替わる?
  duration: 72
  tick: 12
  unit: フレーム
  tracks:
    - id: before
      label: 調整前
      tone: blue
    - id: after
      label: 調整後
      tone: green
  steps:
    - short: カメラ用意
      playhead: 1
      verdict: 引き・寄り・横移動の3台のカメラを配置する
    - short: ショット作成
      reveal:
        - b1
      focus:
        - b1
      playhead: 1
      verdict: カメラ1に1〜24フレームのショットを割り当てる
    - short: 並べる
      reveal:
        - b2
        - b3
      focus:
        - b1
        - b2
        - b3
      playhead: 25
      verdict: 3ショットをすき間なく並べ、全体72フレームになる
    - short: 再生確認
      reveal:
        - cut1
        - cut2
      focus:
        - cut1
        - cut2
      playhead: 49
      verdict: 25と49フレームでカメラが切り替わり、つなぎのテンポが見える
    - short: 調整する
      reveal:
        - a1
        - a2
        - a3
      focus:
        - a1
        - a2
      playhead: 19
      verdict: ○ 引きを18フレームに詰め、その分寄りが長くなる。切り替えが早くなり流れが締まる
  summary: ショットはカメラと開始・終了フレームの組。並べて再生し、長さでテンポを整える。
  spans:
    - id: b1
      track: before
      from: 1
      to: 24
      label: 引き
      hidden: true
    - id: b2
      track: before
      from: 25
      to: 48
      label: 寄り
      hidden: true
    - id: b3
      track: before
      from: 49
      to: 72
      label: 横移動
      hidden: true
    - id: a1
      track: after
      from: 1
      to: 18
      label: 引き
      tone: green
      hidden: true
    - id: a2
      track: after
      from: 19
      to: 48
      label: 寄り
      tone: green
      hidden: true
    - id: a3
      track: after
      from: 49
      to: 72
      label: 横移動
      tone: green
      hidden: true
  events:
    - id: cut1
      track: before
      t: 25
      label: 切替
      hidden: true
    - id: cut2
      track: before
      t: 49
      label: 切替
      hidden: true
tips:
  - ショット同士の範囲が重なる・すき間が空くと意図しないつなぎになるので境界を確かめる
  - ショットごとにアニメーションの開始位置がずれていないか、切り替わりで確認する
  - まず全体を通して再生し、長すぎるショットから詰めるとテンポを整えやすい
---

## 概要

**カメラシーケンサー**は、複数のカメラのカット(**ショット**)を、時間軸に並べて管理する機能。映像の編集のように、ショットの順序と長さを決め、つなぎを再生して確認できる。

## 基礎文法

| 用語 | 意味 |
| --- | --- |
| ショット | 1つのカメラの、開始から終了までの区間 |
| シーケンス | ショットを並べた全体 |

## つまずきやすい点

- ショットのフレーム範囲が重なる、または、すき間ができると、意図しないつなぎになる
- ショットごとに、アニメーションの開始位置が異なる場合がある。確認して合わせる
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```text
# 操作の流れ(画面で行う)
カメラを作る → ショットを作る → 時間軸に並べる → 再生して確認する
```
