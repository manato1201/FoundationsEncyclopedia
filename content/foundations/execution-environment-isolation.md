---
name: 実行環境の分離(サンドボックス・コンテナ・仮想マシン)
category: IT知識
subcategory: コンテナ・仮想化
summary: 何が分離され、どんな手間がかかるかで6つの方式を比べ、目的に合う分離を選ぶ。
guide:
  watch: "表の「何が分離されるか」と「手間の目安」を並べて、守りたい範囲に対して過不足がない方式を探す。"
  caution: "表は一般的な整理。各ツールの最新仕様と一致するとは限らないので、公式ドキュメントで確認する。"
  misconception: "分離すれば絶対に安全になるわけではない。許可した共有範囲の中では、操作が実行される。"
claim: "分離は、守りたい範囲に合わせて、軽い層から順に重ねて選ぶ。"
quiz:
  - question: "分離の強さと手間の関係として、一般的に近いものはどれか"
    choices:
      - "分離が強いほど、準備や動作は重くなりやすい"
      - "分離が強いほど、必ず手間は小さくなる"
      - "分離の強さと手間は無関係である"
    answer: 0
    explanation: "仮想マシンのようにOSごと分けると強いが、準備と起動は重くなりやすい。"
  - question: "「同じ依存関係の環境をチームで再現したい」とき、まず検討しやすいのはどれか"
    choices:
      - "仮想マシンだけを使う"
      - "Devコンテナなど、環境をコードで定義できる方式"
      - "何も分離しない"
    answer: 1
    explanation: "コンテナは環境の定義をファイルにでき、再現しやすい。"
operationSteps:
  - label: 守りたい範囲を決める
    note: ファイル・ネットワーク・OSのどこまで切り離したいか
  - label: 軽い方式から候補を見る
    note: サンドボックス系はDocker不要で手間が小さい
  - label: 環境の再現ならコンテナを選ぶ
    note: Devコンテナは依存を含む開発環境をコードで定義できる
  - label: 強い隔離が要るなら仮想マシン
    note: OSごと分ける代わりに準備と起動は重い
  - label: 許可した共有範囲を確認する
    note: 分離しても、共有したフォルダやネットワークの中では操作が実行される
visual:
  approx: true
  columns:
    extra: Docker
    value: 手間
  gaps:
    - after: runtime
      id: g1
      label: ここから環境一式の分離になる
    - after: custom
      id: g2
      label: OSごと分けるのは仮想マシンだけ
  kind: tiers
  legend:
    - key: light
      label: 手間が小さい
      mark: 小
      tone: green
    - key: mid
      label: 手間が中くらい
      mark: 中
      tone: blue
    - key: heavy
      label: 手間が大きい
      mark: 大
      tone: amber
    - key: chosen
      label: 目的に合う候補
      mark: ○
      tone: cyan
  question: 分離を強くすると、手間はどうなる?
  scale:
    label: 手間の目安
    ticks:
      - 小
      - 中
      - 大
  steps:
    - reveal:
        - bash
        - runtime
        - cloud
        - dev
        - custom
        - vm
      short: 範囲を決める
      verdict: 守りたいのがコマンドの範囲か、開発環境一式か、OSごとかで、候補が変わる
    - focus:
        - bash
        - runtime
      short: 軽い方式
      state:
        bash: chosen
        runtime: chosen
      verdict: ○ コマンド実行のファイル・ネットワーク範囲だけなら、Docker不要のサンドボックス系で手間は小さい
    - focus:
        - dev
      gaps:
        - g1
      short: 環境の再現
      state:
        bash: light
        dev: chosen
        runtime: light
      verdict: 同じ依存関係をチームで再現したいなら、環境をコードで定義できるDevコンテナが候補になる
    - focus:
        - vm
      gaps:
        - g2
      short: 強い隔離
      state:
        dev: mid
        vm: chosen
      verdict: △ OSごと分ける仮想マシンは隔離が強い代わりに、準備と起動の手間が一番大きい
    - focus:
        - cloud
      short: 共有範囲
      state:
        cloud: chosen
        vm: heavy
      verdict: × どの方式でも、共有を許可したフォルダやネットワークの中では操作が実行される。分離=絶対安全ではない
  summary:
    columns:
      - 分離されるもの
      - 手間
      - 向く場面
    note: 表は一般的な整理。各ツールの最新仕様は公式ドキュメントで確認する。
    rows:
      - cells:
          - コマンド・プロセスの範囲
          - 小
          - 手軽に切り離したい
        label: サンドボックス系
      - cells:
          - 依存を含む環境一式
          - 中〜大
          - 環境を再現・共有したい
        label: コンテナ系
      - cells:
          - OSごと
          - 大
          - 強い隔離が要る
        label: 仮想マシン
      - cells:
          - 手元とは別の環境
          - 小〜中
          - 手元を汚したくない
        label: クラウドセッション
  tiers:
    - bar: 12
      extra: 不要
      id: bash
      key: light
      label: サンドボックス化Bash
      value: 小
    - bar: 18
      extra: 不要
      id: runtime
      key: light
      label: サンドボックスランタイム
      value: 小
    - bar: 35
      extra: 不要
      id: cloud
      key: mid
      label: クラウドセッション
      value: 小〜中
    - bar: 50
      extra: 通常必要
      id: dev
      key: mid
      label: Devコンテナ
      value: 中
    - bar: 68
      extra: 通常必要
      id: custom
      key: heavy
      label: カスタムコンテナ
      value: 中〜大
    - bar: 92
      extra: 別の仮想化ソフト
      id: vm
      key: heavy
      label: 仮想マシン
      value: 大
tips:
  - 方式を選ぶ前に、守りたいのがファイルかネットワークかOSかを書き出すと過不足なく選べる
  - 共有フォルダやネットワークの許可範囲を確かめ、要らない共有は切っておくとよい
  - 比較表の手間の目安は環境で変わるので、採用前に公式ドキュメントで仕様を確かめる
---

## 概要

コードやAIエージェントが動く環境を、本体から切り離して安全に動かしたいとき、分離の方法はいくつもある。「何が分離されるか」「Dockerが要るか」「手間はどれくらいか」で比べると選びやすい。

## 基礎文法

| 方式 | 何が分離されるか | Docker要否 | 手間の目安 |
| --- | --- | --- | --- |
| サンドボックス化したBashツール | コマンド実行のファイル・ネットワーク範囲 | 不要 | 小 |
| サンドボックスランタイム | プロセスのファイル・ネットワーク範囲 | 不要 | 小 |
| Devコンテナ | 依存を含む開発環境一式 | 通常必要 | 中 |
| カスタムコンテナ | 自分で定義した環境一式 | 通常必要 | 中〜大 |
| 仮想マシン | OSごと | 不要(別の仮想化ソフトが必要) | 大 |
| クラウドセッション | 手元とは別のクラウド上の環境 | 不要 | 小〜中 |

## つまずきやすい点

- **この表は、出典の比較表を参考にした一般的な整理であり、各方式の最新の仕様と一致しているとは限らない**。具体的な動作や設定は、各ツールの公式ドキュメントで確認が必要
- 「手間の目安」は相対的な傾向で、環境や慣れによって変わる
- 分離すれば絶対に安全になるわけではない。許可した範囲(共有するフォルダやネットワーク)の中では、操作が実行される

## 実装例(コード)

```bash
# コンテナの例: 現在のフォルダだけを共有して、使い捨ての環境でコマンドを実行する
docker run --rm -it -v "$PWD":/work -w /work ubuntu:24.04 bash
```

## 出典について

方式の分類は、公開されていた比較表を参考にした一般的な整理。表の内容は、公式ドキュメントでの確認を前提に参照すること。
