---
name: "Animation Montageの基礎"
category: ツール別
subcategory: "UnrealEngine"
summary: "攻撃やジャンプなどの動きを、必要なときに、再生する。区間を分けて制御できる。"
operationSteps:
  - label: "再生したい動きを用意する"
    note: "攻撃などの、アニメーションを用意する"
  - label: "Montageを作る"
    note: "アニメーションから、Animation Montageを作る"
  - label: "セクションを分ける"
    note: "始まり・途中・終わりなど、区間(セクション)に分ける"
  - label: "コードやBlueprintから再生する"
    note: "Play Montageで、好きなタイミングで、再生する"
  - label: "通知で処理と同期する"
    note: "アニメーションの途中で、通知(Notify)を呼んで、ダメージ判定などを行う"
visual:
  duration: 1.2
  events:
    - hidden: true
      id: hit
      label: 'Notify: ダメージ判定'
      t: 0.6
      track: notify
  kind: timeline
  question: 攻撃Montageの途中で、ダメージ判定はいつ出る?
  spans:
    - from: 0
      id: windup
      label: 振りかぶり
      to: 0.4
      tone: cyan
      track: montage
    - from: 0.4
      hidden: true
      id: swing
      label: 振り下ろし
      to: 0.8
      tone: amber
      track: montage
    - from: 0.8
      hidden: true
      id: recover
      label: 戻り
      to: 1.2
      tone: gray
      track: montage
  steps:
    - playhead: 0
      short: 動きを用意
      verdict: 攻撃アニメーションは1.2秒の素材で、そのままでは再生の制御がしにくい
    - focus:
        - montage
      playhead: 0.1
      short: Montage化
      verdict: Montageという入れ物に入れると、好きなタイミングで再生できる
    - playhead: 0.4
      reveal:
        - swing
        - recover
      short: セクション分け
      verdict: 振りかぶり・振り下ろし・戻りの3区間に分け、区間ごとに制御できる
    - playhead: 0
      short: 再生
      verdict: 入力の瞬間にPlay Montageを呼ぶと、0秒から再生が始まる
    - focus:
        - hit
      playhead: 0.6
      reveal:
        - hit
      short: Notify同期
      verdict: ○ 0.6秒のNotifyで判定を出すと、剣が当たる見た目と処理が合う
  summary: Montage=再生制御できる入れ物、セクション=区間、Notify=途中で処理を呼ぶ印。
  tick: 0.2
  tracks:
    - id: montage
      label: AttackMontage
      tone: blue
    - id: notify
      label: Notify
      tone: pink
  unit: 秒
tips:
  - Montageが再生されないときは、Animation Blueprint側のスロット設定をまず確かめる
  - 同じスロットグループでは後の再生が前を中断する。並行はグループを分け、Anim Graphで合成する
  - 判定のタイミングはNotifyの位置で調整し、見た目と合っているか再生して確かめる
---

## 概要

**Animation Montage**は、アニメーションを、**好きなタイミングで再生**したり、**区間に分けて制御**したりできるアセット。攻撃・装備・ジャンプなどの動きを、入力に応じて、再生するときに使う。

## 基礎文法

| 要素 | 役割 |
| --- | --- |
| Montage | 再生を制御しやすい、アニメーションの入れ物 |
| セクション | Montageの区間 |
| Notify | 途中で処理を呼び出す印 |

## つまずきやすい点

- 再生するには、Animation Blueprint側で、Montageを再生できる設定が必要
- 同じスロットグループで複数のMontageを再生すると、後の再生が前の再生を中断する。並行させたい場合はスロットグループを分け、Anim Graph側で合成する（必要ならLayered Blendを使う）
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```cpp
if (UAnimInstance* Anim = GetMesh()->GetAnimInstance())
{
    Anim->Montage_Play(AttackMontage);
}
```
