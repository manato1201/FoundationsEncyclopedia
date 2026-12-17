---
name: ActorのTick(毎フレーム更新)の基礎
category: ツール別
subcategory: UnrealEngine
summary: ActorやComponentが毎フレーム呼ばれるTickの有効化・間隔・実行順序を制御し、不要な更新を止める。
operationSteps:
  - label: "Tickを有効にする"
    note: "PrimaryActorTick.bCanEverTickなどで、毎フレーム更新を受けるか決める"
  - label: "DeltaTimeで進める"
    note: "Tick(DeltaTime)の経過秒数を掛け、フレームレートに依存しない動きにする"
  - label: "TickIntervalで間引く"
    note: "毎フレーム不要な処理は、実行間隔を空けて負荷を下げる"
  - label: "TickGroupで順序を決める"
    note: "物理の前後など、フレーム内の実行タイミングを指定する"
  - label: "不要なときは止める"
    note: "SetActorTickEnabled(false)で、見えない・待機中のActorの更新を止める"
visual:
  kind: timeline
  question: "TickIntervalを0.25秒にすると、1秒間に何回呼ばれる?"
  approx: "図のフレーム間隔は模式図で、実際のフレームレートとは異なる"
  duration: 1
  unit: 秒
  tick: 0.25
  tracks:
    - { id: every, label: "毎フレームのTick", tone: amber }
    - { id: quarter, label: "間隔0.25秒のTick", tone: green }
  steps:
    - playhead: 0
      keys: { every: [{ t: 0, label: "Tick" }] }
      short: "有効化"
      verdict: "Tickを有効にしたActorは、フレームごとにTick(DeltaTime)が呼ばれる"
    - playhead: 0.3
      keys: { every: [{ t: 0, label: "Tick" }, { t: 0.1 }, { t: 0.2 }, { t: 0.3, label: "DeltaTime" }] }
      short: "DeltaTime"
      verdict: "各回のDeltaTimeは前フレームからの経過秒数。速度に掛けると動きが一定になる"
    - playhead: 0.5
      keys:
        every: [{ t: 0 }, { t: 0.1 }, { t: 0.2 }, { t: 0.3 }, { t: 0.4 }, { t: 0.5 }]
        quarter: [{ t: 0, label: "Tick" }, { t: 0.25, label: "Tick" }, { t: 0.5, label: "Tick" }]
      focus: [quarter]
      short: "間引く"
      verdict: "間隔0.25秒なら呼ばれるのは約4回/秒。索敵のような処理はこれで足りることが多い"
    - playhead: 0.75
      keys:
        quarter: [{ t: 0 }, { t: 0.25 }, { t: 0.5 }, { t: 0.75, label: "物理の後" }]
      focus: [quarter]
      short: "TickGroup"
      verdict: "TickGroupで物理シミュレーションの前・後など、フレーム内の順序を指定できる"
    - playhead: 1
      keys:
        quarter: [{ t: 0 }, { t: 0.25 }, { t: 0.5 }, { t: 0.75 }]
      focus: [quarter]
      verdict: "○ 待機中はSetActorTickEnabled(false)で止め、必要になったら再開する"
      short: "止める"
  summary: "Tickは便利だが全Actorが毎フレーム動くと負荷になる。有効化・間隔・順序・停止を意識して使う。"
tips:
  - 動きがフレームレートで変わるなら、速度にDeltaTimeを掛け忘れていないか確かめる
  - 索敵や状態確認は毎フレームでなくTickIntervalやタイマーで間引けないか考える
  - Tickが呼ばれないときは、bCanEverTickとSetActorTickEnabledの両方を確かめる
---

## 概要

**Tick**は、ActorやComponentが**フレームごとに呼ばれる更新処理**。C++では`Tick(float DeltaTime)`、BlueprintではEvent Tickノードが入口になる。移動や追跡のように「少しずつ進める」処理に向くが、有効なActorの数だけ毎フレーム実行されるため、増やすほど負荷になる。

## 基礎文法

| 設定 | 役割 |
| --- | --- |
| `PrimaryActorTick.bCanEverTick` | このActorがTickを受けられるか |
| `PrimaryActorTick.TickInterval` | Tickの最小間隔(秒)。0なら毎フレーム |
| `PrimaryActorTick.TickGroup` | フレーム内の実行順序(物理の前・後など) |
| `SetActorTickEnabled(bool)` | 実行中にTickを開始・停止する |
| `DeltaTime` | 前フレームからの経過秒数 |

## つまずきやすい点

- 「1フレームで5進める」と書くと、60fpsと30fpsで速さが2倍違う。`速度 × DeltaTime`の形にすると、フレームレートによらず同じ速さになる
- よくある誤解は「Tickを止めるとActorが消える」こと。止まるのは更新処理だけで、描画や衝突はそのまま残る
- 一定時間ごとに1回でよい処理(索敵、回復、状態確認)までTickに書くと無駄が多い。[タイマーとDelay](/foundations/unreal-timers-delay-basics)やTickIntervalで間引く
- TickGroupを指定しないと、物理で動いた結果を読む処理が物理の前に走り、1フレーム古い位置を見ることがある

## 実装例(コード)

```cpp
// コンストラクタ: Tickを有効にし、間隔を0.25秒にする
PrimaryActorTick.bCanEverTick = true;
PrimaryActorTick.TickInterval = 0.25f;

void AEnemy::Tick(float DeltaTime)
{
    Super::Tick(DeltaTime);
    // 速度(cm/秒)×DeltaTimeで、フレームレートに依存しない移動
    AddActorWorldOffset(ForwardSpeed * DeltaTime * GetActorForwardVector());
}
```

## まとめ

Tickは「毎フレーム少しずつ進める」ための仕組み。DeltaTimeで速さを安定させ、間隔と停止で必要なActorだけを必要な頻度で動かすのが要点。
