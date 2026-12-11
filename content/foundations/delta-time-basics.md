---
name: デルタタイムの基礎
category: Framework
subcategory: ゲームエンジン基盤
masteryBadge: done
summary: 前フレームからの経過時間。フレームレートに関わらず一定の速度でオブジェクトを動かすための鍵になる値。
operationSteps:
  - label: "フレームごとの時間を測る"
    note: "前のフレームから、今のフレームまでの経過時間を測る"
  - label: "そのままの移動量の問題を知る"
    note: "フレームごとに、同じ距離を動かすと、フレームレートで速さが変わる"
  - label: "速さにデルタタイムを掛ける"
    note: "移動量 = 速さ × デルタタイム"
  - label: "どの環境でも同じ速さになる"
    note: "フレームレートが違っても、1秒あたりの移動量が同じになる"
  - label: "極端に大きな値に備える"
    note: "処理が止まったあとなどは、デルタタイムが大きくなる。上限を設ける場合がある"
visual:
  kind: bars
  question: 同じ速さで進ませたいのに、60fpsと30fpsで1秒後の位置はどうなる?
  legend:
    - key: fast
      label: 60fpsの移動量
      tone: blue
      mark: '60'
    - key: slow
      label: 30fpsの移動量
      tone: amber
      mark: '30'
    - key: same
      label: そろった移動量
      tone: green
      mark: ○
  bars:
    - id: fps60
      label: 60fps
    - id: fps30
      label: 30fps
  max: 60
  unit: ''
  scaleLabel: 1秒あたりの移動量(目安)
  steps:
    - short: 時間を測る
      values:
        fps60: 1
        fps30: 2
      labels:
        fps60: 約0.0167秒
        fps30: 約0.033秒
      state:
        fps60: fast
        fps30: slow
      verdict: 60fpsでは1フレーム約0.0167秒。30fpsではその2倍の時間が空く
    - short: 掛けない問題
      values:
        fps60: 60
        fps30: 30
      labels:
        fps60: 60回×1
        fps30: 30回×1
      focus:
        - fps60
        - fps30
      verdict: × 毎フレーム同じ距離を動かすと、1秒で60と30、速さが2倍違う
    - short: dtを掛ける
      values:
        fps60: 10
        fps30: 10
      labels:
        fps60: 10×0.0167×60回
        fps30: 10×0.033×30回
      state:
        fps60: same
        fps30: same
      verdict: 移動量=速さ10×デルタタイム。1回分は小さいが回数が多い
    - short: 同じ速さ
      values:
        fps60: 10
        fps30: 10
      labels:
        fps60: 1秒で10
        fps30: 1秒で10
      focus:
        - fps60
        - fps30
      verdict: ○ どちらも1秒あたり10進む。フレームレートに依存しない
    - short: 大きなdt
      values:
        fps60: 10
        fps30: 50
      labels:
        fps60: 通常
        fps30: 止まった直後
      state:
        fps30: slow
      verdict: △ フリーズ明けの大きなdtは一気に進んで壁をすり抜けるので、上限を設ける
  summary: 速さにデルタタイムを掛ければ1秒あたりの移動量がそろう。極端に大きな値には上限を付ける。
tips:
  - 移動や回転を書いたら、フレームレートを30と60に切り替えて1秒後の位置が同じか確かめるとよい
  - デバッガ停止明けの大きなデルタタイムに備え、上限でクランプしてすり抜けを防ぐとよい
  - 物理演算の処理では通常のデルタタイムではなく固定デルタタイムを使うと挙動が安定する
---

## 概要

デルタタイム(Delta Time)は、直前のフレームから今のフレームまでに経過した実時間(秒)を表す値。[ゲームループの基礎](/foundations/game-loop-basics)の中で、位置や速度のようなパラメータをこの値に応じて変化させることで、フレームレートが変動しても一定の速度でオブジェクトを動かせるようになる。

## 基礎文法

```csharp
// デルタタイムを使わない(誤った)例: フレームレートに移動速度が依存してしまう
transform.position += Vector3.forward * speed; // 60fpsと30fpsで移動速度が2倍違う

// デルタタイムを使う(正しい)例: フレームレートによらず一定の速度になる
transform.position += Vector3.forward * speed * Time.deltaTime;
```

60fpsで実行されている場合、1フレームあたりのデルタタイムは約0.0167秒(1/60秒)になる。

## つまずきやすい点

- デルタタイムを掛け忘れると、高性能なPC(高フレームレート)ではゲームが早送りのように進み、低性能な環境(低フレームレート)では逆にスローモーションのように進んでしまう。フレームレート依存のバグの多くはこの掛け忘れが原因
- 一時的に非常に大きなデルタタイム(デバッガでの一時停止からの復帰、読み込みの一瞬のフリーズ等)が発生すると、その1フレームだけ極端に大きく移動してしまい、当たり判定のすり抜けのような不具合を招くことがある。デルタタイムの値に上限を設ける(クランプする)対策が使われることもある
- 物理演算(Rigidbody等)は、通常のフレーム更新とは別の固定間隔で計算される([Unity物理エンジンの基礎](/foundations/unity-physics-basics)参照)ため、物理関連の処理では通常のデルタタイムではなく「固定デルタタイム」を使う必要がある

## 実装例(コード)

```csharp
void FixedUpdate()
{
    // 物理関連の処理では Time.deltaTime ではなく Time.fixedDeltaTime を使う
    rb.MovePosition(rb.position + velocity * Time.fixedDeltaTime);
}
```
