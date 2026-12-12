---
name: Playblastでプレビュー動画を作る(Maya)
category: DCC
subcategory: Maya
summary: Playblastは、ビューポートの表示をそのまま動画にして、動きを素早く確認する機能。
operationSteps:
  - label: アニメーションを用意する
    note: 確認したい動きと、再生範囲を決める
  - label: カメラとビューを整える
    note: 確認したいカメラを選び、表示したい要素(グリッドなど)を整える
  - label: Playblastを実行する
    note: 範囲を再生しながら、ビューポートの画面を連続して記録して、動画にする
  - label: 動画を再生して確認する
    note: 動きのタイミングや、ポーズを確認する。レンダリングより、ずっと速く確認できる
  - label: 修正して、繰り返す
    note: 直して、再びPlayblastで確認する。仕上げの品質が必要なときだけ、レンダリングする
visual:
  kind: timeline
  question: 動きの確認は、どこまでを動画にする?
  duration: 48
  unit: フレーム
  tick: 12
  tracks:
    - id: anim
      label: 動き(高さ)
      curve: true
      range:
        - 0
        - 10
    - id: out
      label: Playblast
  spans:
    - id: range
      from: 1
      to: 48
      label: 再生範囲 1〜48
      track: out
      tone: blue
      hidden: true
  steps:
    - short: 範囲を決める
      keys:
        anim:
          - t: 1
            v: 0
            label: 開始
          - t: 24
            v: 10
            label: 頂点
          - t: 48
            v: 0
            label: 終了
      playhead: 1
      verdict: 確認したい動きは1〜48フレーム、頂点は24フレーム目
    - short: カメラを整える
      playhead: 24
      focus:
        - anim
      verdict: カメラと表示要素を整え、頂点のポーズが見える画にする
    - short: 実行
      reveal:
        - range
      playhead: 48
      focus:
        - range
      verdict: ○ 1〜48フレームを連続記録して動画にする
    - short: 再生して確認
      playhead: 24
      verdict: 頂点が24フレーム目にあるか、タイミングを動画で確かめる
    - short: 修正して繰り返す
      keys:
        anim:
          - t: 1
            v: 0
            label: 開始
          - t: 20
            v: 10
            label: 頂点
          - t: 48
            v: 0
            label: 終了
      playhead: 20
      verdict: ○ 頂点を20フレーム目へ早め、再びPlayblastで比べる
  summary: Playblastはビューポート表示をそのまま動画にし、レンダリングより速くタイミングを確認できる。
tips:
  - 実行前に再生範囲の開始と終了を確かめると、長すぎる動画を防げる
  - グリッドやUIを消してから撮ると、動きだけに集中して確認できる
  - 最終的な見た目はレンダリングで確かめ、Playblastはタイミング確認に絞るとよい
---

## 概要

Playblastは、ビューポートに表示されている映像を、そのまま動画にして記録する機能。レンダリングよりずっと速く、動きのタイミングやポーズを確認できる。アニメーション制作の途中確認や、共有に向く。

## 基礎文法

| 設定         | 意味                                           |
| ------------ | ---------------------------------------------- |
| 再生範囲     | 動画にするフレームの範囲                       |
| 解像度       | 動画のサイズ                                   |
| 表示する要素 | ビューポートに出すもの(グリッド、UIなど)を選ぶ |

## つまずきやすい点

- Playblastの画質は、ビューポートの表示品質で決まる。最終的な見た目の確認には、レンダリングが必要
- 再生範囲の設定を忘れると、意図したより長い、または短い動画になる
- 出力先やコーデックの設定は、環境によって使えるものが違う。動画が再生できないときは、形式を変えてみる

## 実装例(コード)

```python
import maya.cmds as cmds

# formatは環境で使える動画形式に合わせる(例: "qt" / "avi")。format="image"は連番画像になる
cmds.playblast(startTime=1, endTime=48, format="qt", filename="preview.mov", forceOverwrite=True, percent=100)
```
