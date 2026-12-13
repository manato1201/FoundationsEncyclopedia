---
name: AI Perceptionの基礎
category: ツール別
subcategory: UnrealEngine
summary: 視覚や聴覚などの感覚で対象を検知し、AIへ「見えた・聞こえた」を通知する仕組み。
operationSteps:
- label: 感覚を設定する
  note: 視覚・聴覚など、使う感覚と検知範囲を決める
- label: 刺激の発生源を付ける
  note: 検知されたい側に刺激を出す部品を付ける
- label: 対象が範囲に入る
  note: 視界に入る、または音イベントが届くと刺激として届く
- label: 通知を受け取る
  note: 検知の開始と終了がイベントで知らされる
- label: 行動へつなげる
  note: 通知を受けて追跡や警戒など、次の行動を決める
visual:
  kind: zones
  question: "プレイヤーが視界に入ると、AIには何が届く?"
  legend:
    - { key: actor, label: "検知される対象", tone: cyan, mark: "対" }
    - { key: setting, label: "感覚の設定", tone: blue, mark: "設" }
    - { key: stim, label: "刺激", tone: amber, mark: "刺" }
    - { key: known, label: "検知の通知", tone: green, mark: "知" }
    - { key: act, label: "行動", tone: violet, mark: "行" }
    - { key: wait, label: "待機中", tone: gray, mark: "待" }
  zones:
    - { id: world, label: "ワールド", note: "プレイヤーがいる" }
    - { id: sense, label: "感覚の範囲", note: "視覚・聴覚" }
    - { id: ai, label: "AI", note: "行動を決める" }
  items:
    - { id: player, label: "プレイヤー" }
    - { id: source, label: "刺激の発生源" }
    - { id: setting, label: "視野角・距離の設定" }
    - { id: stim, label: "視覚・聴覚の刺激" }
    - { id: notice, label: "検知の通知（対象の情報）" }
    - { id: wait, label: "待機中" }
    - { id: act, label: "追跡・警戒" }
  steps:
    - short: "感覚を設定"
      place: { player: world, setting: sense, wait: ai }
      state: { player: actor, setting: setting, wait: wait }
      zoneFocus: [sense]
      verdict: "視覚なら視野角と距離、聴覚なら音イベントの届く範囲を設定する"
    - short: "発生源を付ける"
      place: { source: world }
      state: { source: stim }
      highlight: [player, source]
      verdict: "検知されたい側に刺激の発生源を付け、どの感覚で検知されるかを登録する"
    - short: "範囲に入る"
      place: { stim: sense }
      state: { stim: stim }
      highlight: [stim, setting]
      verdict: "プレイヤーが視界に入ると、刺激として感覚の範囲に届く"
    - short: "通知が届く"
      place: { notice: ai }
      state: { notice: known }
      highlight: [notice]
      verdict: "検知の通知と一緒に対象の情報がAIへ渡る。見失ったときも通知される"
    - short: "行動へ"
      place: { act: ai, wait: null }
      state: { act: act }
      highlight: [act, notice]
      zoneFocus: [ai]
      verdict: "○ 通知を受けて追跡や警戒を始める。検知と行動の判断は分けて書く"
  summary: "刺激を出す側と感覚を持つ側を分け、検知の開始・終了を通知で受けて行動につなげる。"
tips:
- 見えた瞬間だけでなく見失った通知も処理し、最後に見た位置へ向かうなどの行動を用意するとよい
- 検知されないときは発生源側の登録と、感覚側の対象チーム設定の両方を確かめる
- 毎フレーム全対象を調べる自作判定より、通知駆動に寄せると処理の無駄を減らしやすい
---

## 概要

AI Perceptionは、視覚・聴覚などの感覚をAIに持たせ、対象を検知したら通知する仕組み。AI側は`AIPerceptionComponent`に感覚を設定し、検知されたい側には刺激の発生源となる`AIPerceptionStimuliSourceComponent`を付ける。Behavior TreeやBlackboardと組み合わせて使うことが多い。

## 仕組み

- 感覚ごとに検知条件が違う。視覚は視野角と距離で判定し、聴覚は発生した音イベント(足音など)を範囲と大きさで判定する
- 検知の開始と終了は`OnTargetPerceptionUpdated`のような通知で受け取る。対象の情報(誰を、どの感覚で)も一緒に渡る
- 刺激を出す側は、どの感覚で検知されるかを登録する。登録していない感覚では検知されない
- 検知そのものと、検知後の行動判断は分けて書くのが基本形

## つまずきやすい点

- 発生源側の登録を忘れると、視界に入っても一切検知されない。感覚側の設定だけ見ても原因が分からない
- 「見えた」通知だけ処理して「見失った」通知を無視すると、対象がいなくなっても追跡し続ける
- 敵味方の区別はチーム設定に依存する。設定が合っていないと味方に反応したり敵を無視したりする

## 実装例(コード)

```cpp
// AI側: 感覚を設定したコンポーネントを持ち、通知を受け取る
PerceptionComponent->OnTargetPerceptionUpdated.AddDynamic(
    this, &AMyAIController::OnPerceptionUpdated);

void AMyAIController::OnPerceptionUpdated(AActor* Actor, FAIStimulus Stimulus)
{
    if (Stimulus.WasSuccessfullySensed())
    {
        // 見えた・聞こえた: 追跡や警戒を始める
    }
    else
    {
        // 見失った: 最後に見た位置へ向かうなど
    }
}
```
