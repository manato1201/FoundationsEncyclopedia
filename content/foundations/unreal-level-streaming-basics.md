---
name: "レベルストリーミングの基礎"
category: ツール別
subcategory: "UnrealEngine"
summary: "大きなマップを、複数のレベルに分けて、必要なときだけ読み込む。"
operationSteps:
  - label: "マップを分割する"
    note: "大きなマップを、領域ごとに、サブレベルに分ける"
  - label: "ストリーミングの設定をする"
    note: "どのレベルを、いつ読み込むかを、設定する"
  - label: "近づいたら読み込む"
    note: "プレイヤーが近づいたとき、または、イベントのときに、読み込む"
  - label: "離れたら解放する"
    note: "不要になったレベルを外して、メモリを空ける"
  - label: "切り替えを滑らかにする"
    note: "読み込みの瞬間のカクつきを、確認して調整する"
visual:
  colLabel: サブレベル
  cols:
    - 西A
    - 中央B
    - 東C
    - 東端D
  initial:
    - - A
      - B
      - C
      - D
    - - A
      - B
      - C
      - D
    - - A
      - B
      - C
      - D
  kind: grid
  legend:
    - key: loaded
      label: 読み込み済み
      mark: 読
      tone: green
    - key: near
      label: 次に読む範囲
      mark: 次
      tone: amber
    - key: unloaded
      label: 解放済み
      mark: 空
      tone: gray
  question: プレイヤーが東へ進むと、読み込むサブレベルはどうなる?
  rowLabel: 南北
  rows:
    - 北
    - 中
    - 南
  steps:
    - focus:
        - 1,0
        - 1,1
        - 1,2
        - 1,3
      short: 分割
      verdict: 大きなマップを西A・中央B・東C・東端Dの4つに分ける
    - cells:
        0,0: loaded
        0,1: near
        1,0: loaded
        1,1: near
        2,0: loaded
        2,1: near
      focus:
        - 1,0
        - 1,1
      short: 設定
      values:
        1,0: A・現在地
      verdict: 現在地Aだけ読み込み、隣のBを近づいたら読む設定にする
    - cells:
        0,1: loaded
        0,2: near
        1,1: loaded
        1,2: near
        2,1: loaded
        2,2: near
      focus:
        - 1,1
        - 1,2
      short: 読み込む
      values:
        1,0: A
        1,1: B・現在地
      verdict: ○ Bへ近づくと読み込まれ、現在地はBへ移る
    - cells:
        0,0: unloaded
        0,2: loaded
        0,3: near
        1,0: unloaded
        1,2: loaded
        1,3: near
        2,0: unloaded
        2,2: loaded
        2,3: near
      focus:
        - 1,0
        - 1,2
      short: 解放
      values:
        1,1: B
        1,2: C・現在地
      verdict: ○ Cへ進んだら遠いAを解放してメモリを空ける
    - cells:
        0,1: unloaded
        0,3: loaded
        1,1: unloaded
        1,3: loaded
        2,1: unloaded
        2,3: loaded
      focus:
        - 1,3
      short: 滑らかに
      values:
        1,2: C
        1,3: D・現在地
      verdict: 非同期で先読みし、Dへ入る瞬間のカクつきを抑える
  summary: 現在地と隣だけを読み込み、離れたサブレベルは解放する。全部を一度に持たないのが要点。
tips:
  - 読み込みの瞬間にカクつく場合は、非同期読み込みと先読み範囲を広げる調整を確かめる
  - 広大な世界では手作業の分割だけでなく、World Partitionのような自動分割も候補に入れるとよい
  - 解放する境界と読み込む境界を近づけすぎず、往復で読み直しが繰り返されないか確かめる
---

## 概要

**レベルストリーミング**は、大きなマップを**複数のレベルに分け**、必要なときだけメモリに読み込む仕組み。広い世界を、一度にすべて読み込まずに済む。

## 基礎文法

| 操作 | 意味 |
| --- | --- |
| Load Stream Level | レベルを読み込む |
| Unload Stream Level | レベルを外す |
| Streaming Volume | 近づいたときに読み込む範囲 |

## つまずきやすい点

- 読み込みの瞬間に、処理が重くなり、カクつくことがある。非同期の読み込みを使う
- 広大なオープンワールドには、World Partitionのような、自動で分割する仕組みもある
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```text
# Blueprintでの流れ
トリガーに入る → Load Stream Level → 離れたら Unload Stream Level
```
