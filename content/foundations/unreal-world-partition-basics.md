---
name: World Partitionの基礎
category: ツール別
subcategory: UnrealEngine
masteryBadge: advanced
summary: 広大なワールドを自動的にグリッド分割し、プレイヤーの周囲だけを動的にロード・アンロードする仕組み。
operationSteps:
  - label: "World Partitionを有効にする"
    note: "レベルを、World Partitionとして、設定する"
  - label: "ワールドがグリッドに分割される"
    note: "ワールドが、自動で、セルに分かれる"
  - label: "Actorがセルに割り当てられる"
    note: "配置したActorが、位置に応じたセルへ入る"
  - label: "プレイヤーの周囲だけ読み込まれる"
    note: "近いセルだけを、ロードし、離れたセルはアンロードする"
  - label: "データレイヤーで分ける"
    note: "必要に応じて、データを、レイヤーで切り替える"
visual:
  colLabel: ワールドの列
  cols:
    - 西2
    - 西1
    - 中央
    - 東1
    - 東2
  initial:
    - - ''
      - ''
      - ''
      - ''
      - ''
    - - ''
      - ''
      - ''
      - ''
      - ''
    - - ''
      - ''
      - ''
      - ''
      - ''
    - - ''
      - ''
      - ''
      - ''
      - ''
    - - ''
      - ''
      - ''
      - ''
      - ''
  kind: grid
  legend:
    - key: loaded
      label: ロード済みセル
      mark: 載
      tone: green
    - key: unloaded
      label: アンロード済みセル
      mark: 空
      tone: gray
    - key: player
      label: プレイヤーの位置
      mark: P
      tone: amber
    - key: layer
      label: データレイヤーで切替
      mark: 夜
      tone: violet
  question: 広大なワールドのうち、メモリに載っているのはどこ?
  rowLabel: ワールドの行
  rows:
    - 北1
    - 北2
    - 中央
    - 南1
    - 南2
  steps:
    - cells:
        2,2: player
      short: 有効にする
      values:
        2,2: P
      verdict: レベルをWorld Partitionとして設定する。手動でサブレベルに分ける必要はない
    - cells:
        0,0: unloaded
        0,1: unloaded
        0,2: unloaded
        0,3: unloaded
        0,4: unloaded
        1,0: unloaded
        1,1: unloaded
        1,2: unloaded
        1,3: unloaded
        1,4: unloaded
        2,0: unloaded
        2,1: unloaded
        2,3: unloaded
        2,4: unloaded
        3,0: unloaded
        3,1: unloaded
        3,2: unloaded
        3,3: unloaded
        3,4: unloaded
        4,0: unloaded
        4,1: unloaded
        4,2: unloaded
        4,3: unloaded
        4,4: unloaded
      short: グリッド分割
      verdict: ワールドが自動で5×5=25のグリッドセルに分かれる
    - short: Actorを割り当て
      values:
        0,4: 城
        1,1: 家
        1,3: 塔
        3,1: 店
        3,3: 橋
      verdict: 配置したActorが、位置に応じたセルへ入る。城は遠い北東のセル
    - callout:
        label: プレイヤー周囲だけロード
        value: 9/25 セル
      cells:
        1,1: loaded
        1,2: loaded
        1,3: loaded
        2,1: loaded
        2,3: loaded
        3,1: loaded
        3,2: loaded
        3,3: loaded
      focus:
        - 2,2
      short: 周囲だけロード
      verdict: ○ プレイヤーの周囲9セルだけロードし、離れたセルはアンロードする
    - cells:
        1,1: layer
        3,1: layer
      short: データレイヤー
      values:
        1,1: 家(夜)
        3,1: 店(夜)
      verdict: データレイヤーで、昼/夜など条件に応じて表示するActorの集合を切り替えられる
  summary: World Partitionはワールドを自動でグリッド分割し、プレイヤーの周囲のセルだけをロードする。データレイヤーで条件別の表示切替もできる。
tips:
  - 境界を行き来してちらつくときは、ロードとアンロードの距離をずらすヒステリシスを持たせるとよい
  - 特定のActorへの参照が取れないときは、参照先がまだロードされていない可能性を疑って確かめる
  - 小〜中規模のレベルでは複雑さが勝つことがあるので、本当に広大なワールドが要るか先に確かめる
---

## 概要

World Partitionは、オープンワールドのような広大なレベルを、あらかじめ複数のサブレベルに手動で分割しておく必要なく、自動的にグリッド状の領域に分割し、プレイヤーの位置に応じて必要な領域だけをロード・アンロードするUnreal Engineの仕組み。[仮想メモリの基礎](/foundations/virtual-memory-basics)が「実際に必要な分だけを物理メモリに載せる」発想であるのと同様に、「今見えている範囲だけをメモリに載せる」という考え方に基づく。

## 基礎文法

World Partitionの基本的な動作:

```
プレイヤーの位置 → 周囲のグリッドセルを特定 → 該当セルのアクターをロード
                                         → 範囲外のセルのアクターをアンロード
```

- 「データレイヤー」という仕組みで、特定の条件(昼/夜、シーズン等)に応じて表示するアクターの集合を切り替えることもできる

## つまずきやすい点

- World Partitionが有効なレベルでは、レベルブループリント([レベルブループリントの基礎](/foundations/unreal-level-blueprint-basics))から特定のActorへ直接参照を持つことが難しくなる場合がある。参照先のActorが、参照する側がロードされた時点でまだロードされていない可能性があるため、参照の持ち方に注意が必要になる
- ロード・アンロードの境界付近を頻繁に行き来すると、その都度アクターの生成・破棄が発生し、負荷やちらつきの原因になることがある。境界にヒステリシス(ロード開始とアンロード開始の距離をあえてずらす)を持たせる設計が一般的
- 小〜中規模のレベルでは、World Partitionの複雑さがメリットを上回ることがある。「本当に広大なワールドが必要か」を踏まえて導入を判断すべきという点は、[Kubernetesの学習コスト](/foundations/container-orchestration-basics)と同様の「規模に見合ったツール選定」の教訓に通じる

## 実装例(コード)

このエントリはレベル管理システムの概念が主題のため、コード例の代わりに上記の動作説明で仕組みを整理しています。
