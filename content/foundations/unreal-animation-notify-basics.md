---
name: Animation Notifyの基礎
category: ツール別
subcategory: UnrealEngine
summary: アニメーションの特定の瞬間や区間に印を付け、足音や攻撃判定のような処理を再生に同期させる。
operationSteps:
  - label: "アニメーションを開く"
    note: "対象のアニメーションシーケンスやモンタージュを開く"
  - label: "Notifyを置く"
    note: "足が地面に着く瞬間など、処理を起こしたい位置に印を置く"
  - label: "受け取る処理を書く"
    note: "Animation Blueprint側で、Notifyに対応するイベントを実装する"
  - label: "区間にはNotify Stateを使う"
    note: "攻撃判定が有効な間など、長さのある区間はStateで表す。中断時の後始末も用意する"
  - label: "再生して同期を確かめる"
    note: "見た目の瞬間と、音や判定の発生が合っているか確認する"
visual:
  kind: timeline
  question: "足音と攻撃判定は、アニメーションのどこに印を付ける?"
  duration: 2
  unit: 秒
  tick: 0.5
  tracks:
    - { id: motion, label: "体の動き(高さ)", curve: true, range: [0, 10], tone: blue }
    - { id: notify, label: "Notify", tone: amber }
  events:
    - { id: stepL, t: 0.5, label: "左足の足音", track: notify, hidden: true }
    - { id: stepR, t: 1.5, label: "右足の足音", track: notify, hidden: true }
  spans:
    - { id: attack, from: 1.0, to: 1.4, label: "攻撃判定が有効", track: notify, tone: pink, hidden: true }
  steps:
    - playhead: 0
      interp: { motion: ease }
      keys:
        motion:
          - { t: 0, v: 5 }
          - { t: 0.5, v: 2, label: "左足が着地" }
          - { t: 1.0, v: 8, label: "振りかぶり" }
          - { t: 1.5, v: 2, label: "右足が着地" }
          - { t: 2, v: 5 }
      short: "開く"
      verdict: "2秒のアニメーションを開く。着地の瞬間は0.5秒と1.5秒"
    - playhead: 0.5
      reveal: [stepL, stepR]
      focus: [stepL]
      short: "Notifyを置く"
      verdict: "着地の瞬間にNotifyを置く。再生がその位置を通ると発火する"
    - playhead: 1.5
      focus: [stepR]
      short: "受け取る"
      verdict: "Animation Blueprint側のイベントで足音を鳴らす。左右で音を変えられる"
    - playhead: 1.2
      reveal: [attack]
      focus: [attack]
      short: "Notify State"
      verdict: "攻撃判定のような区間はNotify Stateで表し、開始と終了を受け取る。中断時は終了通知が来ない場合もある"
    - playhead: 2
      focus: [stepL, stepR, attack]
      short: "同期確認"
      verdict: "○ 見た目の着地と足音、振りの区間と判定が合っているか再生して確かめる"
  summary: "瞬間はNotify、区間はNotify State。処理の発生をアニメーションの再生位置に同期させる。"
tips:
  - 足音がずれるなら、Notifyの位置と実際の着地フレームが合っているか確かめる
  - 区間の対になる処理はNotify Stateで表し、中断時にも後始末できるようにする
  - 判定のような重要な処理は、Notifyだけに頼らずサーバー側の確認も検討する
---

## 概要

**Animation Notify**は、アニメーションの再生位置に付ける印。再生がその位置を通った瞬間にイベントが発火し、足音、武器の振り音、エフェクトの発生などを、見た目の動きに同期させられる。長さのある区間には**Notify State**を使い、区間の開始と終了を受け取る。

## 基礎文法

| 種類 | 表すもの | 受け取り方 |
| --- | --- | --- |
| Notify | 一瞬の出来事(着地、発射) | 対応するイベントが1回呼ばれる |
| Notify State | 区間(攻撃判定、無敵時間) | 開始・継続中・終了を受け取る(中断時は終了が来ない場合あり) |

Animation Blueprint側では、Notifyの名前に対応するイベント(例: `AnimNotify_Footstep`)を実装して受け取る。専用のNotifyクラスを作れば、音の種類のようなパラメーターも持たせられる。

## つまずきやすい点

- Notifyは「再生がその位置を通ったとき」に発火する。アニメーションを途中で切り替えたり、再生速度を大きく変えたりすると、想定した瞬間とずれることがある
- よくある誤解は「Notifyで攻撃判定を出せば正確」だということ。見た目との同期には向くが、ネットワーク対戦の判定のような正確さが要る処理は、サーバー側の確認と組み合わせる
- 区間の処理をNotify2つ(開始用と終了用)で代用すると、中断時に終了側が呼ばれず状態が残ることがある。区間はNotify Stateで表すのが基本だが、Stateでも中断の仕方によっては終了通知が来ない場合があるため、状態の後始末は中断側でも行う
- [アニメーションモンタージュ](/foundations/unreal-anim-montage-basics)の中のNotifyも同じ仕組みで、セクションの切り替えと合わせて設計する

## 実装例(コード)

```text
# 流れ(Animation Blueprint側)
AnimNotify_Footstep イベント
  → 足元の地面の種類を調べる
  → 種類に応じた足音を再生する
```

## まとめ

瞬間はNotify、区間はNotify State。音やエフェクト、判定の発生を見た目の再生位置に同期させるための印であり、正確さが要る処理では単独で頼らない。
