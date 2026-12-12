---
name: "Character Movementコンポーネントの基礎"
category: ツール別
subcategory: "UnrealEngine"
summary: "歩く・走る・ジャンプ・落下などの動きを、キャラクターの設定で調整する。"
operationSteps:
  - label: "Characterクラスを使う"
    note: "Characterは、移動のためのコンポーネントを、あらかじめ持っている"
  - label: "入力を移動に変える"
    note: "入力を受け取り、Add Movement Inputで、移動の入力を与える"
  - label: "速さや加速を設定する"
    note: "最大の歩く速さ・加速・減速などを、設定する"
  - label: "ジャンプや重力を調整する"
    note: "ジャンプの高さや、重力の強さを調整する"
  - label: "移動モードを理解する"
    note: "歩行・落下・飛行・水泳などの、移動モードを使い分ける"
visual:
  duration: 2
  kind: timeline
  question: 入力を与えると、水平速度と高さはどう変わる?
  spans:
    - from: 0
      id: walk
      label: 歩行
      to: 1
      tone: cyan
      track: mode
    - from: 1
      hidden: true
      id: fall
      label: 落下
      to: 2
      tone: pink
      track: mode
  steps:
    - keys:
        height:
          - t: 0
            v: 0
          - t: 2
            v: 0
        speed:
          - t: 0
            v: 0
          - t: 2
            v: 0
      playhead: 0
      short: Characterを使う
      verdict: Characterは移動コンポーネントを最初から持ち、水平速度0で立っている
    - keys:
        speed:
          - t: 0
            v: 0
          - t: 0.5
            v: 300
          - t: 1
            v: 600
          - t: 2
            v: 600
      playhead: 0.5
      short: 入力を与える
      verdict: Add Movement Inputは入力を与えるだけで、実際の移動は部品が計算する
    - focus:
        - speed
      playhead: 1
      short: 速さと加速
      verdict: Max Walk Speed=600まで、加速しながら水平速度が上がる（ジャンプ中も水平成分は600のまま）
    - keys:
        height:
          - t: 0
            v: 0
          - t: 1
            v: 0
          - t: 1.5
            v: 180
          - t: 2
            v: 0
      playhead: 1.5
      reveal:
        - fall
      short: ジャンプと重力
      verdict: ジャンプの初速で高さ180まで上がり、重力で落ちてくる
    - focus:
        - mode
      playhead: 2
      short: モード切替
      verdict: ○ 歩行から落下へモードが切り替わり、着地で歩行に戻る
  summary: 入力は与えるだけ、移動の計算はコンポーネント。水平速度・加速・重力の設定で手応えが決まる。
  tick: 0.5
  tracks:
    - curve: true
      id: speed
      label: 水平速度
      range:
        - 0
        - 600
      tone: blue
    - curve: true
      id: height
      label: 高さ
      range:
        - 0
        - 200
      tone: green
    - id: mode
      label: 移動モード
      tone: amber
  unit: 秒
tips:
  - 思ったように動かないときは、入力が届いているかと移動モードのどちらか切り分けて確かめる
  - 手触りは最高速度だけでなく加速と減速でも変わるので、操作しながら調整するとよい
  - ジャンプの高さは初速と重力の組み合わせで決まるため、片方だけ変えて比べるとよい
---

## 概要

**Character Movement**は、キャラクターの**歩く・走る・ジャンプ・落下**などの動きを扱うコンポーネント。**Character**クラスに最初から付いており、速さや重力などの設定で、動きの手応えを調整できる。

## 基礎文法

| 設定 | 意味 |
| --- | --- |
| Max Walk Speed | 歩く最大の速さ |
| Jump Z Velocity | ジャンプの初速 |
| Gravity Scale | 重力の強さの倍率 |

## つまずきやすい点

- 入力は、移動の「入力」を与えるもの。実際の移動は、コンポーネントが計算する
- プレイヤーの感触は、加速や減速の設定でも大きく変わる。操作して、調整する
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```cpp
// 移動の入力を与える(Characterクラスの中で)
AddMovementInput(GetActorForwardVector(), 1.0f);
GetCharacterMovement()->MaxWalkSpeed = 600.f;
```
