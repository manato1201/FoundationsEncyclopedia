---
name: "Timelineノードの基礎"
category: ツール別
subcategory: "UnrealEngine"
summary: "時間の経過に沿って値を変える。扉の開閉や、光の変化などを滑らかに動かす。"
operationSteps:
  - label: "動かしたい対象を決める"
    note: "扉の回転、ライトの明るさなど、時間で変えたい値を決める"
  - label: "Timelineノードを追加する"
    note: "Blueprintのグラフに、Timelineを追加する"
  - label: "曲線で値の変化を作る"
    note: "時間と値を結ぶ曲線を作って、変化の形を決める"
  - label: "再生や逆再生を制御する"
    note: "Play・Reverseなどで、動きを始めたり、戻したりする"
  - label: "更新のたびに値を反映する"
    note: "Updateのピンから、現在の値を、対象に反映する"
visual:
  duration: 2
  kind: timeline
  question: Playを押すと、扉の角度は時間とともにどう変わる?
  steps:
    - playhead: 0
      short: 対象を決める
      verdict: 時間で変えたい値は扉の回転。閉じた状態の0度から始める
    - keys:
        door:
          - label: 0度
            t: 0
            v: 0
      playhead: 0
      short: Timeline追加
      verdict: ActorのグラフにTimelineノードを追加する(関数の中では使えない)
    - interp:
        door: ease
      keys:
        door:
          - label: 0度
            t: 0
            v: 0
          - label: 70度
            t: 1
            v: 70
          - label: 90度
            t: 2
            v: 90
      short: 曲線を作る
      verdict: 2秒で0度から90度へ。前半で大きく開き、後半はゆっくりになる曲線にした
    - playhead: 1
      short: Play・Reverse
      verdict: Playで再生が進み1秒時点で70度。Reverseなら同じ曲線を逆向きに戻る
    - playhead: 2
      short: Updateで反映
      verdict: ○ Updateが毎フレーム現在の値を出し、扉の回転へ反映して90度でFinishedが出る
  summary: Timelineは時間と値を結ぶ曲線。Playで進み、Updateの値を毎フレーム対象へ反映し、終わるとFinishedが出る。曲線の形で動きの緩急が決まる。
  tick: 0.5
  tracks:
    - curve: true
      id: door
      label: 扉の角度(度)
      range:
        - 0
        - 90
      tone: blue
  unit: 秒
tips:
  - 扉が機械的に感じるなら、曲線を直線から緩急のある形に変えて、開き始めと閉じ際の速さを確かめるとよい
  - Timelineを置く場所に迷ったら、関数の中ではなくActorのグラフに置けているか先に確かめる
  - 開閉の両方に同じ曲線を使い回すと、閉じる動きもPlayではなくReverseで戻せるか確かめるとよい
---

## 概要

**Timeline**は、Blueprintで、**時間に沿って値を変える**ノード。時間と値を結んだ曲線を作り、扉の開閉、ライトの明滅、オブジェクトの移動などを滑らかに動かせる。

## 基礎文法

| ピン | 役割 |
| --- | --- |
| Play / Reverse | 再生 / 逆再生 |
| Update | 再生中に毎フレーム出る |
| Finished | 終わったときに出る |

## つまずきやすい点

- Timelineは、Actorの中のグラフで使える。関数の中では使えない
- 曲線の形で、動きの緩急が決まる。直線だと、一定の速さになる
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```text
# 流れ
Playで開始 → Updateの値を扉の回転へ反映 → Finishedで終了処理
```
