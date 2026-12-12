---
name: Control Rigの基礎(Unreal Engine)
category: ツール別
subcategory: UnrealEngine
summary: Control Rigは、エンジンの中でキャラクターの操作用リグを作り、アニメーションに使える機能。
operationSteps:
  - label: Control Rigアセットを作る
    note: 対象のスケルトンに対して、Control Rigのアセットを作る
  - label: コントロールを配置する
    note: ボーンを動かすための、操作用のコントロールを作って配置する
  - label: コントロールとボーンをつなぐ
    note: IKを使って肘も含めて解くなど、コントロールを動かすとボーンが追従するよう、グラフで結びつける
  - label: Sequencerで操作してアニメーションを作る
    note: SequencerのなかでControl Rigを操作して、キーを打ち、アニメーションを作る
  - label: アニメーションとして使う
    note: ベイクしてAnim Sequenceにすればゲーム内で再生できる。Sequencerのまま再生する方法もある
visual:
  kind: mesh
  labels: true
  legend:
    - key: ctrl
      label: コントロール
      mark: 操
      tone: amber
    - key: bone
      label: ボーン
      mark: 骨
      tone: blue
  lines:
    - - hip
      - chest
    - - chest
      - head
    - - chest
      - shoulder
    - - shoulder
      - elbow
    - - elbow
      - hand
    - - ctrl
      - hand
  question: コントロールを引くと、どのボーンがどう動く?
  steps:
    - select:
        verts:
          - hip
          - chest
          - head
      short: アセットを作る
      verdict: 対象スケルトンの階層を確認して、Control Rigアセットを作る
    - select:
        verts:
          - ctrl
      short: コントロール配置
      verdict: 手の上に、操作用のコントロールを配置する
    - select:
        edges:
          - - ctrl
            - hand
          - - elbow
            - hand
      short: ボーンとつなぐ
      verdict: リググラフでコントロールと手のボーンを結びつけ、IKで肘も含めて解く
    - move:
        ctrl:
          - 2.1
          - 4.2
          - 0
        elbow:
          - 1.576
          - 2.796
          - 0
        hand:
          - 2.1
          - 3.4
          - 0
      short: Sequencerで操作
      verdict: IKで解くので、コントロールを上に引くと肘も含めて腕全体が上がる（ボーン長は保たれる）
    - move:
        ctrl:
          - 2.2
          - 4.0
          - 0
        elbow:
          - 1.596
          - 2.675
          - 0
        hand:
          - 2.2
          - 3.2
          - 0
      select:
        verts:
          - hand
          - ctrl
      short: アニメーション化
      verdict: ○ ベイクしてAnim Sequenceにすればゲーム内で再生できる。Sequencerのまま再生する方法もある
  summary: コントロール=アニメーターが動かす部品、リググラフ=IKなどボーンとの関係、Sequencer=キー打ち。
  verts:
    chest:
      - 0
      - 2
      - 0
    ctrl:
      - 2.4
      - 3.4
      - 0
    elbow:
      - 1.6
      - 2.6
      - 0
    hand:
      - 2.4
      - 2.6
      - 0
    head:
      - 0
      - 3.2
      - 0
    hip:
      - 0
      - 0
      - 0
    shoulder:
      - 0.8
      - 2.6
      - 0
  view: front
tips:
  - 作る前にスケルトンのボーン階層と名前を確認し、結びつけの前提をそろえるとよい
  - 実行中に使うリグは評価の負荷を確認し、複雑さに見合うか確かめる
  - 名前や使い方は版で変わるので、使っている版のドキュメントで確かめるとよい
---

## 概要

Control Rigは、Unreal Engineの中で、**リグ(骨の操作装置)を作って使う**ための機能。DCCツール(Mayaなど)に戻らずに、エンジンの中で、ポーズをつけたりアニメーションを作ったりできる。

## 基礎文法

| 要素         | 役割                                   |
| ------------ | -------------------------------------- |
| Control Rig  | リグを組む、グラフ付きのアセット       |
| コントロール | アニメーターが動かす、操作用の部品     |
| リググラフ   | コントロールとボーンの関係を作るグラフ |
| Sequencer    | 時間に沿って、コントロールにキーを打つ |

## つまずきやすい点

- 作る前に、対象のスケルトンの階層(ボーンの構造)を確認する。名前や構造が違うと、結びつけがうまくいかない
- 複雑なリグは、評価の負荷が大きくなる場合がある。ゲーム内の実行で使うなら、負荷を確認する
- 機能の名前や使い方は、エンジンのバージョンで変わる場合がある。使っている版のドキュメントで確認する

## 実装例(コード)

```cpp
// 実際の設定は、エディタのリググラフで行うのが基本。
// コードからは、リグのアセットを参照して、評価に使う(クラス名は版によって異なる場合がある)
UPROPERTY(EditAnywhere)
TSubclassOf<UControlRig> ControlRigClass;
```
