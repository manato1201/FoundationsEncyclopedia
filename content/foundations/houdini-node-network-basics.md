---
name: Houdiniのノードネットワークの基本構造
category: DCC
subcategory: Houdini
masteryBadge: review
summary: 上流から下流へデータが流れる有向グラフとして処理を組み立てる、Houdiniのプロシージャルモデリングの基礎。
operationSteps:
  - label: "入力のジオメトリを作る"
    note: "最初のノードで、元になる形を作る"
  - label: "ノードをつないで処理する"
    note: "上流から下流へ、データが流れるようにノードをつなぐ"
  - label: "各ノードのパラメーターを調整する"
    note: "ノードごとの設定で、処理の内容を変える"
  - label: "表示と出力のフラグを使う"
    note: "どのノードの結果を見るか、出力とするかを決める"
  - label: "上流を変えて結果を確認する"
    note: "上流を直すと、下流の結果も自動で更新される"
visual:
  kind: nodes
  question: 上流の箱を大きくすると、下流の結果はどうなる?
  legend:
    - key: flow
      label: データの流れ
      tone: blue
      mark: 流
    - key: changed
      label: 変更した上流
      tone: amber
      mark: 変
    - key: result
      label: 最終結果
      tone: green
      mark: 結
  nodes:
    - id: box
      label: Box
      col: 0
      inputs: []
      outputs:
        - geo
      tag: size 1
    - id: scatter
      label: Scatter
      col: 1
      inputs:
        - geo
      outputs:
        - pts
      tag: 点100
      row: 0
    - id: tree
      label: 木
      col: 1
      row: 1
      inputs: []
      outputs:
        - geo
      tag: 複製元
    - id: copy
      label: Copy
      col: 2
      inputs:
        - geo
        - pts
      outputs:
        - geo
      tag: 配置
    - id: out
      label: 'Null'
      col: 3
      inputs:
        - geo
      outputs: []
      tag: 表示
  edges:
    - id: e1
      from: box.geo
      to: scatter.geo
    - id: e2
      from: scatter.pts
      to: copy.pts
    - id: e3
      from: copy.geo
      to: out.geo
    - id: e4
      from: tree.geo
      to: copy.geo
  steps:
    - short: 入力を作る
      verdict: ○ Boxが最初のジオメトリを作る
      show:
        - box
      values:
        box.geo: 箱1
      focus:
        - box
    - short: つないで処理
      verdict: ○ データは上流から下流へ一方向に流れる
      show:
        - scatter
        - tree
        - copy
        - out
      connect:
        - e1
        - e2
        - e3
        - e4
      state:
        scatter: flow
        copy: flow
      flow:
        - e1
        - e2
        - e3
        - e4
    - short: パラメーター調整
      verdict: ○ Scatterの点数を100から200へ変える
      values:
        scatter.pts: 点200
      state:
        scatter: changed
      flow:
        - e2
        - e3
    - short: フラグ
      verdict: ○ Nullに表示フラグを付け、最終結果を見る
      state:
        out: result
      focus:
        - out
    - short: 上流を変更
      verdict: △ Boxを2倍にすると下流全部が再計算され、木の範囲も広がる
      values:
        box.geo: 箱2
        copy.geo: 広く配置
      state:
        box: changed
        out: result
      flow:
        - e1
        - e2
        - e3
  summary: ノードは入力を受けて1つの操作をし、下流へ渡す。上流の変更は下流へ伝わる。
tips:
  - 結果が意図と違う場合は、配線を上流へたどってデータの流れを確かめる
  - 重い再計算が走る場合は、どの上流変更が下流全体に効いているか確かめる
  - 見えている形とレンダリング結果が違う場合は、表示とレンダーのフラグを比べる
---

## 概要

Houdiniでの作業は、ノードを線で繋いだネットワーク(有向グラフ)としてジオメトリ処理を組み立てていく。1つ1つのノードは「入力ジオメトリに対して1つの操作を行い、結果を出力する」という単純な役割を持ち、それらを連結することで複雑な処理を構築する。

## 基礎文法

代表的なノードの役割:

- **SOP(Surface Operator)**: ジオメトリを生成・加工するノード群(Box、Point Wrangle等)。最もよく触るレベル
- **入力/出力**: 各ノードは上流ノードからジオメトリを受け取り(入力)、加工した結果を下流へ渡す(出力)
- **表示フラグ/レンダーフラグ**: ネットワーク内のどのノードの結果をビューポートに表示する・レンダリングするかを個別に指定できる

## つまずきやすい点

- 他のDCCツールの「レイヤーの重ね順」のような直感とは異なり、Houdiniでは「ノードの接続順・依存関係」が処理順序を決める。ネットワーク図を見て「データがどう流れているか」を追う癖をつけないと、意図した結果にならない
- 非破壊的な性質ゆえに、上流のノードのパラメータを変更すると下流のノード全てが再計算される。ネットワークが大きくなるほど、パラメータ変更のたびに重い再計算が走りやすくなる
- 「表示フラグ」と「レンダーフラグ」を混同すると、ビューポートで見えている形状と実際にレンダリングされる形状が食い違うことがある

## 実装例(コード)

このエントリはノードベースのプロシージャル処理が主題のため、コード例の代わりに上記のノードの役割説明で構造を整理しています。
