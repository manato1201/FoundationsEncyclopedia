---
name: "アセットブラウザの基礎(Blender)"
category: DCC
subcategory: "Blender"
summary: "よく使うモデルやマテリアルを、アセットとして登録して、あとから探して使い回す。"
operationSteps:
  - label: "再利用したいものを選ぶ"
    note: "モデル・マテリアル・ポーズなど、何度も使いたいものを決める"
  - label: "アセットとして登録する"
    note: "アセットとしてマークして、検索できる状態にする"
  - label: "ライブラリに保存する"
    note: "ファイルへ保存し、アセットのライブラリとして、参照できるようにする"
  - label: "アセットブラウザで探す"
    note: "一覧から、目的のものを探す"
  - label: "ドラッグして使う"
    note: "シーンへドラッグして、追加する"
visual:
  kind: zones
  question: 椅子をアセット登録すると、別のファイルからも使える?
  legend:
    - key: plain
      label: ただのオブジェクト
      tone: gray
      mark: 物
    - key: marked
      label: アセットとしてマーク済み
      tone: amber
      mark: 印
    - key: lib
      label: ライブラリに保存済み
      tone: green
      mark: 庫
    - key: used
      label: 別シーンで使用中
      tone: cyan
      mark: 使
  zones:
    - id: scene
      label: いまのシーン
      note: 作っているファイル
    - id: library
      label: ライブラリ
      note: アセットを保存した場所
    - id: other
      label: 別のファイル
      note: あとで作るシーン
  items:
    - id: chair
      label: 椅子モデル
    - id: mat
      label: 木目マテリアル
    - id: chair2
      label: 椅子(複製)
  steps:
    - short: 選ぶ
      place:
        chair: scene
        mat: scene
      state:
        chair: plain
        mat: plain
      highlight:
        - chair
        - mat
      verdict: 何度も使う椅子と木目マテリアルを選ぶ。まだこのファイルの中だけの物
    - short: マークする
      state:
        chair: marked
        mat: marked
      highlight:
        - chair
        - mat
      verdict: アセットとしてマークすると検索できる状態になる。ただし場所はまだこのファイル
    - short: ライブラリへ
      place:
        chair: library
        mat: library
      state:
        chair: lib
        mat: lib
      zoneFocus:
        - library
      verdict: △ 登録しただけでは別のファイルから見えない。ライブラリの場所に保存して初めて共有できる
    - short: 探す
      zoneFocus:
        - library
      highlight:
        - chair
      verdict: アセットブラウザの一覧から、名前やタグで椅子を探す
    - short: ドラッグして使う
      place:
        chair2: other
      state:
        chair2: used
      highlight:
        - chair2
      zoneFocus:
        - other
      verdict: ○ 別のシーンへドラッグするだけで椅子が入る。元の椅子はライブラリに残る
  summary: マーク→ライブラリ保存までやって、初めて別ファイルから探して使い回せる。
tips:
  - マークしたあとは必ずライブラリの場所にファイルを保存し、別ファイルを開いて見えるか確かめる
  - 登録のときに名前とタグを付けておくと、数が増えてから探す手間が大きく減る
  - よく使う部品は最初からアセット前提で名前を付けると、使い回しのときに迷わない
---

## 概要

**アセットブラウザ**は、モデルやマテリアルなどを**アセットとして登録**し、一覧から探して、ドラッグで使い回せる機能。よく使う部品を整理して、制作を速くできる。

## 基礎文法

| 操作 | 役割 |
| --- | --- |
| アセットとしてマーク | 検索できる状態にする |
| ライブラリ | アセットを保存した場所 |

## つまずきやすい点

- 登録しただけでは、別のファイルから見えない。ライブラリとして登録した場所に保存する
- 名前やタグを付けておくと、あとから探しやすい
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import bpy

obj = bpy.context.active_object
obj.asset_mark()  # アセットとして登録する
```
