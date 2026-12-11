---
name: Blueprintでのイベント駆動処理の基礎
category: ツール別
subcategory: UnrealEngine
masteryBadge: next
summary: ノードベースのビジュアルスクリプティングで、イベント発火からアクション実行までの流れを組む。
operationSteps:
  - label: イベントノードを配置
    menuPath: 右クリック > Add Event > Event BeginPlay 等
    note: ゲーム開始・オーバーラップ発生など「きっかけ」になるノード
  - label: 処理ノードを接続する
    note: 白い実行ピン(Exec Pin)同士をつなぐことで処理の順序が決まる
  - label: 変数・関数ノードでデータを受け渡す
    note: 実行ピンとは別に、値を渡すためのデータピン(色付き)が存在する
  - label: コンパイル・実行して動作確認
    menuPath: Compile ボタン > Play
visual:
  kind: nodes
  question: "処理の順番の線と、値を渡す線はどう違う?"
  legend:
    - { key: done, label: "実行された", tone: green, mark: "✓" }
  nodes:
    - { id: begin, label: "Event BeginPlay", col: 0, tag: "EVENT", tone: pink, outputs: [実行] }
    - { id: greet, label: "Greeting(変数)", col: 0, row: 1, tag: "GET", tone: violet, outputs: [値] }
    - { id: print, label: "Print String", col: 1, tag: "FUNCTION", tone: blue, inputs: [実行, In String], outputs: [実行] }
  edges:
    - { id: x1, from: "begin.実行", to: "print.実行" }
    - { id: d1, from: "greet.値", to: "print.In String" }
  steps:
    - short: "イベント"
      show: [begin]
      verdict: "ゲームが始まると、ここから実行の流れが始まる"
    - short: "実行ピン"
      show: [print]
      connect: [x1]
      flow: [x1]
      verdict: "白い実行ピンどうしをつなぐと、処理の順番が決まる"
    - short: "データピン"
      show: [greet]
      connect: [d1]
      flow: [d1]
      values: { "greet.値": "\"Hello\"" }
      verdict: "色のついたデータピンで値を渡す。実行の順番とは別の線"
    - short: "実行"
      flow: [x1, d1]
      state: { begin: done, print: done }
      verdict: "○ コンパイルして再生すると、画面の左上に Hello が出る"
  summary: "実行ピン(白)= いつ動くか、データピン(色)= 何を渡すか。2 種類の線を分けて読む。"
tips:
  - ノードが繋がっているのに動かないときは、実行ピンとデータピンのどちらが欠けているか確かめる
  - グラフが広がったら関数やマクロに分けて、処理の流れを追える大きさに保つとよい
  - Tickに重い処理を直接つながず、必要なときだけ実行される形にするとよい
---

## 概要

BlueprintはUnreal Engineのビジュアルスクリプティングシステムで、ノードを繋いでゲームロジックを組み立てる。「何かが起きたら(イベント)」「何をするか(アクション)」という流れを、コードを書かずにグラフとして表現できる。

## 操作手順(OperationSteps)

frontmatterの`operationSteps`に記載した4手順が、詳細ページのCSSステップアニメーションと連動して表示されます。

## つまずきやすい点

- 白い実行ピン(処理の順序)と、色付きのデータピン(値の受け渡し)は役割が異なる。両方を混同すると「ノードは繋がっているのに動かない」という状態になりやすい
- グラフが複雑化すると視覚的に処理順序を追いにくくなる。関数やマクロに分割して整理することが推奨される
- Tick(毎フレーム実行)イベントに重い処理を直接繋ぐと、フレームごとにコストがかかり続けパフォーマンスに直結する

## 実装例(コード)

このエントリはノードベースのビジュアルスクリプティングが主題のため、コード例の代わりに`operationSteps`のCSSステップアニメーションで手順を可視化しています。
