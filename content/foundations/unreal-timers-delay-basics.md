---
name: "タイマーとDelayの基礎"
category: ツール別
subcategory: "UnrealEngine"
summary: "一定の時間のあとや、一定の間隔で、処理を実行する。"
operationSteps:
  - label: "実行したい処理を決める"
    note: "時間が経ってから、または、繰り返し実行したい処理を決める"
  - label: "一度だけ遅らせるならDelayを使う"
    note: "Delayノードで、指定した秒数のあとに、続きを実行する"
  - label: "繰り返すならSet Timerを使う"
    note: "Set Timer by Eventで、一定の間隔で、イベントを実行する"
  - label: "タイマーを止める"
    note: "Clear and Invalidate Timerで、タイマーを止める"
  - label: "対象が破棄される場合を考える"
    note: "実行時に対象が存在しないと、問題になる。存在の確認や、タイマーの解除を行う"
visual:
  duration: 4
  kind: timeline
  question: DelayとSet Timerは、処理を何回・いつ実行する?
  steps:
    - playhead: 0
      short: 処理を決める
      verdict: あとで実行したい処理を決める。Tickで毎フレーム確認するより効率がよい
    - keys:
        delay:
          - label: 続きを実行
            t: 2
            v: 1
      playhead: 2
      short: Delay
      verdict: Delayは指定した2秒のあとに、続きを1回だけ実行する
    - keys:
        timer:
          - label: Pulse
            t: 1
            v: 1
          - label: Pulse
            t: 2
            v: 1
          - label: Pulse
            t: 3
            v: 1
      playhead: 3
      short: Set Timer
      verdict: Set Timerは1.0秒間隔でPulseを繰り返し呼ぶ。Delayと違い何度も実行される
    - keys:
        timer:
          - label: Pulse
            t: 1
            v: 1
          - label: Pulse
            t: 2
            v: 1
          - label: Pulse
            t: 3
            v: 1
          - label: 停止
            t: 4
            v: 0
      playhead: 3
      short: タイマーを止める
      verdict: Clear and Invalidate Timerで止めると、4秒目のPulseは呼ばれない
    - playhead: 4
      short: 破棄を考える
      verdict: × 対象が破棄されるとDelayの先は実行されない場合がある。存在確認やタイマー解除を行う
  summary: Delayは一定時間のあとに1回だけ、Set Timerは一定間隔で繰り返し。不要になったタイマーは止め、対象の破棄にも備える。
  tick: 1
  tracks:
    - id: delay
      label: Delay(1回だけ)
      range:
        - 0
        - 1
      tone: amber
    - id: timer
      label: Set Timer(1秒ごと)
      range:
        - 0
        - 1
      tone: green
  unit: 秒
tips:
  - 繰り返し処理が止まらないときは、Clear and Invalidate Timerを呼ぶ場所が用意されているか確かめる
  - 1回だけ遅らせたい処理にタイマーを使っていないか、Delayで足りるかを見直すとよい
  - 対象が消えたあとに処理が走って困る場合は、実行前に対象が存在するか確かめる形にするとよい
---

## 概要

時間に関する処理には、**Delay**と**タイマー**がある。**Delay**は、指定した秒数のあとに、続きを実行する。**Set Timer**は、一定の間隔で、繰り返し処理を実行できる。Tickで毎フレーム確認するより、効率がよい。

## 基礎文法

| 方法 | 用途 |
| --- | --- |
| Delay | 一定時間のあとに、1回だけ続きを実行する |
| Set Timer by Event | 一定間隔で繰り返す(または1回) |
| Clear Timer | タイマーを止める |

## つまずきやすい点

- Delayの途中で、対象が破棄されると、その先は実行されない場合がある
- タイマーを、設定したまま止め忘れると、不要な処理が続く。必要がなくなったら、止める
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```cpp
FTimerHandle Handle;
GetWorldTimerManager().SetTimer(Handle, this, &AMyActor::Pulse, 1.0f, true);  // 1秒ごとにPulseを呼ぶ
```
