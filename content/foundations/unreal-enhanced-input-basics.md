---
name: Enhanced Inputの基礎(Unreal Engine)
category: ツール別
subcategory: UnrealEngine
summary: 入力を「アクション」と「マッピング」に分けて、キーボードやパッドの操作を柔軟に割り当てる。
operationSteps:
  - label: Input Actionを作る
    note: 「ジャンプ」「移動」など、プレイヤーがしたい操作を、アクションとして作る
  - label: Input Mapping Contextを作る
    note: どのキーやボタンが、どのアクションに対応するかを、まとめて設定する
  - label: コンテキストを有効にする
    note: プレイヤーの操作を処理する側で、使うマッピングのコンテキストを追加する
  - label: アクションにイベントを結びつける
    note: アクションが入力されたときに実行する処理を、Blueprintやコードで結びつける
  - label: 状況に応じて切り替える
    note: 歩行中・乗り物に乗った状態など、状況ごとにコンテキストを切り替えられる
visual:
  edges:
    - from: space.押下
      id: k1
      to: walkctx.キー
    - from: pad.押下
      id: k2
      to: walkctx.キー
    - from: space.押下
      id: k3
      to: carctx.キー
    - from: walkctx.アクション
      id: a1
      to: jump.入力
    - from: carctx.アクション
      id: a2
      to: brake.入力
  kind: nodes
  legend:
    - key: 'off'
      label: 外した対応
      mark: 外
      tone: gray
    - key: 'on'
      label: 有効な対応
      mark: 有
      tone: green
  nodes:
    - col: 0
      id: space
      label: Spaceキー
      outputs:
        - 押下
      row: 0
      tag: KEY
      tone: gray
    - col: 0
      id: pad
      label: パッドA
      outputs:
        - 押下
      row: 1
      tag: KEY
      tone: gray
    - col: 1
      id: walkctx
      inputs:
        - キー
      label: 歩行用Context
      outputs:
        - アクション
      row: 0
      tag: MAPPING
      tone: cyan
    - col: 1
      id: carctx
      inputs:
        - キー
      label: 乗り物用Context
      outputs:
        - アクション
      row: 1
      tag: MAPPING
      tone: amber
    - col: 2
      id: jump
      inputs:
        - 入力
      label: Jumpアクション
      outputs: []
      row: 0
      tag: ACTION
      tone: green
    - col: 2
      id: brake
      inputs:
        - 入力
      label: Brakeアクション
      outputs: []
      row: 1
      tag: ACTION
      tone: pink
  question: 同じボタンで、歩行中と乗り物で違う操作にできる?
  steps:
    - short: アクションを作る
      show:
        - jump
        - brake
      verdict: ジャンプやブレーキなど、したい操作をアクションとして作る
    - connect:
        - k1
        - k2
        - k3
      short: 対応表を作る
      show:
        - space
        - pad
        - walkctx
        - carctx
      verdict: SpaceとパッドAを歩行用ContextでJumpに、Spaceは乗り物用ContextでBrakeにも対応させる
    - connect:
        - a1
      flow:
        - k1
        - a1
      short: 有効にする
      state:
        walkctx: 'on'
      verdict: 歩行用Contextを追加して有効にすると、押下がJumpに届く
    - flow:
        - k2
        - a1
      short: 処理を結ぶ
      values:
        jump.入力: 押された
      verdict: 押下イベント(Started等)に処理を結びつけると、押した瞬間にジャンプする
    - connect:
        - a2
      disconnect:
        - a1
      flow:
        - k3
        - a2
      short: 状況で切替
      state:
        carctx: 'on'
        walkctx: 'off'
      verdict: ○ 歩行用Contextを外して乗り物用を追加すると、同じSpaceがブレーキになる
  summary: アクション=操作の単位、マッピング=キーとの対応表。有効化と切替で状況に合わせる。
tips:
  - キーを押しても反応しないときは、Contextを追加する処理が実行されているかまず確かめる
  - アクションの値の種類が、押下か2次元の値かなど操作に合っているか確かめる
  - 状況ごとの操作はContextを分けておくと、切り替えと割り当て変更が楽になる
---

## 概要

Enhanced Inputは、Unreal Engineの入力システム。キーボードやゲームパッドの個々のキーを直接扱うのではなく、「ジャンプ」「移動」のような**アクション**と、それをどのキーに割り当てるかという**マッピング**に分ける。割り当ての変更や、状況ごとの切り替えがしやすい。

## 基礎文法

| 要素                  | 役割                                           |
| --------------------- | ---------------------------------------------- |
| Input Action          | プレイヤーの操作の単位(ジャンプ・移動など)     |
| Input Mapping Context | キーやボタンと、アクションの対応表             |
| 有効にする            | プレイヤーの入力処理に、コンテキストを追加する |

## つまずきやすい点

- コンテキストを有効にしていないと、キーを押しても反応しない。追加する処理が、実行されているかを確認する
- 使えるバージョンや、既定で有効かどうかは、エンジンのバージョンで変わる場合がある。使っている版のドキュメントで確認する
- アクションの値の種類(押した/押していない、2次元の値など)が、操作に合っているかを確認する

## 実装例(コード)

```cpp
// プレイヤーの操作を処理するクラスで、マッピングのコンテキストを追加する(関数名・型名は版によって異なる場合がある)
if (UEnhancedInputLocalPlayerSubsystem* Subsystem =
        ULocalPlayer::GetSubsystem<UEnhancedInputLocalPlayerSubsystem>(GetLocalPlayer()))
{
    Subsystem->AddMappingContext(DefaultMappingContext, 0);
}
```
