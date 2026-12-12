---
name: Animation Blueprintの基礎
category: ツール別
subcategory: UnrealEngine
masteryBadge: review
summary: キャラクターのアニメーション状態遷移を、専用のブループリントグラフで管理するUnrealの仕組み。
operationSteps:
  - label: "Animation Blueprintを作る"
    note: "スケルトンに対応する、アニメーション用のBlueprintを作る"
  - label: "Event Graphで値を更新する"
    note: "速さなどの、アニメーションに必要な値を、毎フレーム更新する"
  - label: "ステートマシンを作る"
    note: "待機・歩く・走るなどを、状態として、作る"
  - label: "遷移の条件を設定する"
    note: "速さなどの値で、状態が切り替わる条件を決める"
  - label: "最終のポーズを出力する"
    note: "アニメーショングラフから、ポーズを出す"
visual:
  directed: true
  edges:
    - from: idle
      id: iw
      label: 速さ>0
      to: walk
    - from: walk
      id: wr
      label: 速さ>400
      to: run
    - from: walk
      id: wi
      label: 速さ=0
      to: idle
    - from: run
      id: rw
      label: 速さ≦400
      to: walk
    - from: machine
      id: out
      label: 出力
      to: pose
  kind: graph
  legend:
    - key: now
      label: いまの状態
      mark: 今
      tone: green
    - key: next
      label: 遷移先
      mark: 次
      tone: amber
  nodes:
    - id: idle
      label: 待機
      x: 15
      'y': 50
    - id: walk
      label: 歩く
      x: 50
      'y': 20
    - id: run
      label: 走る
      x: 85
      'y': 50
    - id: machine
      label: ステートマシン全体
      x: 50
      'y': 65
    - id: pose
      label: 最終ポーズ
      x: 50
      'y': 90
  question: 速さが変わると、待機・歩く・走るはどう切り替わる?
  steps:
    - nodes:
        idle: now
      notes:
        idle: 速さ 0
      short: 作成
      verdict: スケルトンに対応するAnimation Blueprintを作り、待機から始める
    - focus:
        - idle
      notes:
        idle: Speed=0 / 接地=true
      short: 値の更新
      verdict: Event Graphが毎フレーム速さと接地を更新する
    - nodes:
        run: next
        walk: next
      short: 状態を作る
      verdict: 待機・歩く・走るを状態として並べ、それぞれにアニメーションを割り当てる
    - edges:
        iw: now
      nodes:
        idle: next
        walk: now
      notes:
        walk: Speed=250
      short: 遷移条件
      verdict: Speedが250になると条件を満たし、待機から歩くへ遷移する
    - edges:
        out: now
        rw: next
        wr: now
      nodes:
        machine: now
        pose: now
        run: now
        walk: next
      notes:
        run: Speed=600
      short: ポーズ出力
      verdict: ○ Speed=600で走るへ移り、ステートマシン全体からAnim Graphが最終ポーズを出力する。速さが400以下に戻れば歩くへ戻る
  summary: Event Graph=値を更新、Anim Graph=状態と遷移でポーズを決める。役割を分けて読む。
tips:
  - アニメーションに反映されないときは、Event Graphの値とAnim Graphの条件のどちらが止まっているか切り分ける
  - 毎フレームの処理は軽く保ち、重い計算はC++側で事前に済ませるとよい
  - 遷移がカクつくときは、ブレンドスペースのパラメータ範囲と実際の速さが合っているか確かめる
---

## 概要

Animation Blueprintは、キャラクターのアニメーション再生ロジック(どの状態でどのアニメーションを再生するか)を専用のグラフで管理するUnreal Engineの仕組み。[Blueprintでのイベント駆動処理の基礎](/foundations/unreal-blueprint-basics)と同じノードベースの操作感を持ちながら、アニメーション専用の機能(ステートマシン、ブレンドスペース)が用意されている。

## 基礎文法

Animation Blueprintの主な構成要素:

- **Event Graph**: 毎フレーム変数を更新する処理(速度の取得、地面に接地しているか等)を記述する
- **Anim Graph**: 実際にどのアニメーションを再生するかを決定するグラフ(ステートマシンやブレンドスペースを組み合わせる)
- **State Machine**: [Unity Animator Controllerの基礎](/foundations/unity-animator-controller-basics)と同様に、状態ごとにアニメーションを割り当て、条件で遷移する仕組み

## つまずきやすい点

- Event Graphで変数を更新する処理と、Anim Graphでのアニメーション再生ロジックは別々のグラフとして分離されている。この役割分担を理解していないと、「変数を更新したのにアニメーションに反映されない」という状況で、どちらのグラフを確認すべきか迷いやすい
- Animation Blueprintの処理は毎フレーム実行されるため、重い計算(複雑な条件分岐や配列操作)を安易に書き込むと、キャラクター数が多いシーンでパフォーマンスに直結する。必要な計算は最小限に留め、可能ならC++側で事前計算しておく設計が望ましい
- ブレンドスペース(複数のアニメーションを、速度や方向のようなパラメータに応じて滑らかに混ぜ合わせる機能)の設定を誤ると、歩行から走行への遷移が不自然にカクついたり、意図しない中間のアニメーションが再生されたりすることがある

## 実装例(コード)

このエントリはビジュアルなアニメーション制御ツールが主題のため、コード例の代わりに上記の構成要素の説明で仕組みを整理しています。
