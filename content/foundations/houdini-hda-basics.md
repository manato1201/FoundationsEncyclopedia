---
name: HDA(Houdini Digital Asset)の基礎
category: DCC
subcategory: Houdini
masteryBadge: advanced
summary: 複雑なノードネットワークを1つの再利用可能なカスタムノードとしてパッケージ化する仕組み。
operationSteps:
  - label: "パッケージ化したいネットワークを作る"
    note: "まとめたい処理を、ノードで作る"
  - label: "ノードをサブネットにまとめる"
    note: "複数のノードを、1つのサブネットにする"
  - label: "HDAとして保存する"
    note: "サブネットを、デジタルアセットとして保存する"
  - label: "パラメーターを公開する"
    note: "外から調整したい値を、パラメーターとして公開する"
  - label: "ほかのシーンで再利用する"
    note: "別のシーンでも、同じノードとして使える"
  - label: "更新して配布する"
    note: "HDAを更新して再ロードすると、使っている場所の内部処理にも反映される(設定済みの値は保たれる)"
visual:
  kind: nodes
  question: 3個のノードの処理は、1個のカスタムノードにどうなる?
  legend:
    - key: inside
      label: 内部の処理
      tone: blue
      mark: 内
    - key: public
      label: 公開パラメーター
      tone: amber
      mark: 公
    - key: reuse
      label: 再利用
      tone: green
      mark: 再
  nodes:
    - id: scatter
      label: Scatter
      col: 0
      inputs: []
      outputs:
        - pts
      tag: 点まき
    - id: copy
      label: Copy
      col: 1
      inputs:
        - pts
      outputs:
        - geo
      tag: 複製
    - id: rand
      label: Wrangle
      col: 2
      inputs:
        - geo
      outputs:
        - geo
      tag: ばらつき
    - id: hda
      label: 森HDA
      col: 3
      inputs:
        - 密度
        - 木の形
      outputs:
        - geo
      tag: 1ノード
    - id: sceneA
      label: シーンA
      col: 4
      inputs:
        - geo
      outputs: []
      tag: 使用
      row: 0
    - id: sceneB
      label: シーンB
      col: 4
      inputs:
        - geo
      outputs: []
      tag: 使用
      row: 1
  edges:
    - id: e1
      from: scatter.pts
      to: copy.pts
    - id: e2
      from: copy.geo
      to: rand.geo
    - id: e3
      from: hda.geo
      to: sceneA.geo
    - id: e4
      from: hda.geo
      to: sceneB.geo
  steps:
    - short: ネットワーク
      verdict: ○ 点まき→複製→ばらつきの処理を作る
      show:
        - scatter
        - copy
        - rand
      connect:
        - e1
        - e2
      state:
        scatter: inside
        copy: inside
        rand: inside
      flow:
        - e1
        - e2
    - short: サブネット
      verdict: ○ 3ノードを1つのサブネットにまとめる
      focus:
        - scatter
        - copy
        - rand
    - short: HDA保存
      verdict: ○ デジタルアセットとして保存し、森HDAという名前を付ける
      show:
        - hda
      state:
        hda: inside
      focus:
        - hda
    - short: パラメーター公開
      verdict: ○ 密度と木の形だけを外に出す。内部の配線は触らせない
      values:
        hda.密度: '200'
        hda.木の形: 松
      state:
        hda: public
      focus:
        - hda
    - short: 再利用
      verdict: ○ 別シーンでも同じ1ノードとして置ける
      show:
        - sceneA
        - sceneB
      connect:
        - e3
        - e4
      state:
        sceneA: reuse
        sceneB: reuse
      flow:
        - e3
        - e4
    - short: 更新・配布
      verdict: △ 定義を更新し再ロードすると内部処理が使用先に反映される。設定済みの密度200はそのまま
      values:
        hda.密度: '200'
      focus:
        - hda
        - sceneA
        - sceneB
  summary: HDAはネットワークを1ノードに包み、公開パラメーターだけを外へ出す再利用の仕組み。
tips:
  - 公開する値は、使う人が調整したいものだけに絞ると内部を壊されにくい
  - 共有HDAを更新する前に、使用しているシーンへの影響を確かめるとよい
  - 版の管理方法をチームで決めておくと、差分が見えない問題を避けやすい
---

## 概要

HDA(Houdini Digital Asset)は、複数のノードで構成された[ノードネットワーク](/foundations/houdini-node-network-basics)を、1つの独立したカスタムノードとしてパッケージ化する仕組み。パラメータを外部に公開し、内部のネットワークの詳細を隠蔽したまま、チーム内で再利用可能なツールとして配布できる。

## 基礎文法

HDA化の典型的な流れ:

1. 目的の処理を実現するノードネットワークを作成する
2. 関連するノード群を選択し、「サブネットワーク」としてまとめる
3. サブネットワークを右クリックし「Digital Asset」として保存する
4. 内部のパラメータ(半径、密度等)を、外部から操作できるインターフェースとして公開する

## つまずきやすい点

- HDAの内部ロジックを更新した場合、それを使用している既存のシーンファイル側にも変更を反映させる「同期」の仕組み(HDAの再ロード)が必要になる。チームで共有しているHDAをうかつに変更すると、他のメンバーのシーンに予期しない影響が出ることがある
- 公開するパラメータの設計(何を外部から調整可能にするか)を誤ると、HDAの利用者が本来触るべきでない内部の詳細まで操作できてしまったり、逆に必要な調整ができなかったりする。「誰が」「何を」調整したいかを想定してインターフェースを設計する必要がある
- HDAはバージョン管理(Gitでの[バージョン管理](/foundations/git-branch-workflow))と相性が良くないバイナリファイル形式で保存されることもある。差分の確認やマージが難しく、チーム開発では専用の運用ルールを設けることが多い

## 実装例(コード)

このエントリはツール化のワークフローが主題のため、コード例の代わりに上記の手順説明で流れを整理しています。
