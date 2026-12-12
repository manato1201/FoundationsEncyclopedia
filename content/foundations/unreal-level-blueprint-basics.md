---
name: レベルブループリントの基礎
category: ツール別
subcategory: UnrealEngine
summary: 特定のレベル(マップ)専用のイベント処理を記述する、そのレベルに紐づいた特別なブループリント。
operationSteps:
  - label: "レベルブループリントを開く"
    note: "そのレベル専用の、Blueprintを開く"
  - label: "レベル内のActorを参照する"
    note: "配置したActorを、選んで、ノードとして使う"
  - label: "イベントを書く"
    note: "トリガーに入ったときなど、そのレベル固有の処理を書く"
  - label: "レベルの進行を制御する"
    note: "演出や、ゲームの流れの切り替えを組む"
  - label: "再利用が必要なら別のBlueprintへ"
    note: "ほかのレベルでも使う処理は、通常のBlueprintにする"
visual:
  edges:
    - from: doorref.参照
      id: e0
      to: door.参照
    - from: begin.開始
      id: e1
      to: door.開く
    - from: trigger.接触
      id: e2
      to: branch.接触
    - from: branch.True
      id: e3
      to: event.発火
    - from: event.完了
      id: e4
      to: common.共通処理
  kind: nodes
  legend:
    - key: active
      label: 実行中
      mark: ○
      tone: green
    - key: reuse
      label: 再利用へ分離
      mark: 分
      tone: violet
  nodes:
    - col: 0
      id: begin
      label: Event BeginPlay
      outputs:
        - 開始
      tag: EVENT
      row: 0
    - col: 1
      id: doorref
      label: 配置済みドア
      outputs:
        - 参照
      tag: ACTOR
      row: 0
    - col: 2
      id: door
      inputs:
        - 参照
        - 開く
      label: ドアを開く
      tag: FUNCTION
      row: 0
    - col: 0
      id: trigger
      label: Trigger Overlap
      outputs:
        - 接触
      row: 1
      tag: EVENT
    - col: 1
      id: branch
      inputs:
        - 接触
      label: Branch
      outputs:
        - 'True'
        - 'False'
      row: 1
      tag: 判定
    - col: 2
      id: event
      inputs:
        - 発火
      label: イベント発火
      row: 1
      tag: 演出
      outputs:
        - 完了
    - col: 2
      id: common
      inputs:
        - 共通処理
      label: 通常Blueprint
      row: 2
      tag: 再利用
  question: トリガーに入ったのがプレイヤーなら、イベントはどうなる?
  steps:
    - connect: []
      focus:
        - begin
      short: 開く
      show:
        - begin
      verdict: このレベル専用のレベルブループリントを開く
    - focus:
        - doorref
        - trigger
      short: 参照
      show:
        - doorref
        - trigger
      values:
        doorref.参照: 配置済みドアへの参照
      verdict: レベル内のドアとTrigger Boxを参照ノードとして置く(開く処理は別)
    - connect:
        - e0
        - e1
        - e2
        - e3
      focus:
        - branch
      short: イベント
      show:
        - branch
        - door
        - event
      values:
        branch.False: 敵なら止める
        branch.True: プレイヤー
      verdict: ○ プレイヤーだけがTrueへ進み、敵の接触では発火しない
    - flow:
        - e1
        - e2
        - e3
      focus:
        - door
        - event
      short: 進行制御
      state:
        door: active
        event: active
      verdict: 開始でドアを開き、トリガーで演出へ切り替える
    - connect:
        - e4
      focus:
        - common
      short: 分離
      show:
        - common
      state:
        common: reuse
      values:
        common.共通処理: 他レベルでも使う処理
      verdict: ○ 共通処理は通常Blueprintへ出し、レベル側は連携の起点に留める
  summary: レベル固有の連携はレベルブループリント、使い回す処理は通常のBlueprintへ分ける。
tips:
  - 他レベルでも使う処理を見つけたら、レベル側へ写さず通常のBlueprintへ切り出すとよい
  - レベルブループリントは連携の起点に留め、複雑な処理は別クラスへ委譲して見通しを保つ
  - 直接参照したActorが非同期ロードで無効になる時期を、ストリーミングと合わせて確かめる
---

## 概要

レベルブループリントは、[Blueprintでのイベント駆動処理の基礎](/foundations/unreal-blueprint-basics)で扱った通常のBlueprint(特定のActorクラスに紐づく)とは異なり、特定のレベル(マップ)自体に紐づいた特別なブループリント。「このレベルに入ったらドアを開ける」「このトリガーに触れたらイベントを発生させる」といった、そのレベル固有の演出やロジックを記述するのに使われる。

## 基礎文法

レベルブループリントでよく使われる仕組み:

```
[Event BeginPlay] --> [ドアを開くアニメーションを再生]

[Trigger Box: Overlap] --> [Branch: プレイヤーか?] --> [イベントを発火]
```

- レベル内に配置したActorへの参照を、レベルブループリント上で直接ドラッグ&ドロップして取得できる

## つまずきやすい点

- レベルブループリントはそのレベル専用のロジックであるため、複数のレベルで使い回したい処理を書いてしまうと、レベルごとに同じロジックを重複して実装する羽目になる。再利用したいロジックは通常のActor Blueprintやコンポーネントとして切り出すべき
- レベルブループリントに大量のロジックを詰め込みすぎると、[デザインパターンの分類](/foundations/design-patterns-overview)で触れた「単一責任の原則」から外れ、そのレベルの見通しが著しく悪くなる。複雑な処理は別のBlueprintクラスに委譲し、レベルブループリントは「連携の起点」に留めるのが望ましい設計
- レベルブループリントで直接参照しているActorが、レベルの一部を非同期にロード・アンロードする仕組み([World Partitionの基礎](/foundations/unreal-world-partition-basics))と組み合わさると、参照が無効になるタイミングの管理が複雑になることがある

## 実装例(コード)

このエントリはレベル固有のビジュアルスクリプティングが主題のため、コード例の代わりに上記の説明で仕組みを整理しています。
