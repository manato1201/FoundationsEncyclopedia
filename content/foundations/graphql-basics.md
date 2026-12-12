---
name: "GraphQLの基礎"
category: IT知識
subcategory: "Webの基礎"
summary: "必要なデータの形をクライアントが指定して、1回のリクエストでまとめて取得できるAPIの方式。"
claim: "GraphQLは、必要なフィールドだけを、クライアントが指定して取得する。"
operationSteps:
  - label: "スキーマで取れるデータを定義する"
    note: "サーバーが、データの型と、取得できる項目を定義する"
  - label: "クライアントがクエリを書く"
    note: "欲しい項目だけを、入れ子の形で指定する"
  - label: "1つのエンドポイントへ送る"
    note: "REST APIのように複数のURLを使い分けず、通常は1つのURLへ送る"
  - label: "サーバーが指定どおりに返す"
    note: "指定した項目だけが、同じ形のJSONで返る"
  - label: "不要なデータを受け取らずに済む"
    note: "過剰な取得や、複数回の取得を避けられる"
quiz:
  - question: "GraphQLの特徴として近いものはどれか"
    choices:
      - "クライアントが必要な項目を指定して取得する"
      - "必ず複数のURLを呼ぶ"
      - "データを取得できない"
    answer: 0
    explanation: "指定した項目だけを、まとめて取得できる。"
visual:
  kind: compare
  approx: true
  question: 画面に要るのは名前と記事タイトルだけ。何が返ってくる?
  columns:
    - id: rest
      label: REST
      tag: PER RESOURCE
      tone: amber
      units:
        count: 8
        cols: 4
        label: 返ってくる項目(模式)
    - id: gql
      label: GraphQL
      tag: ONE ENDPOINT
      tone: violet
      units:
        count: 8
        cols: 4
        label: 返ってくる項目(模式)
  steps:
    - short: スキーマ定義
      verdict: GraphQLはサーバーが型と取得できる項目をスキーマで定義する
      cells:
        rest:
          lit: 0
          text: 項目はサーバー側で決まる
        gql:
          lit: 0
          text: スキーマで型を定義
          note: user / posts / title
    - short: クエリを書く
      verdict: クライアントが欲しい項目だけを入れ子で指定する
      cells:
        rest:
          lit: 0
          text: 通常はサーバー側で決まる
        gql:
          lit: 3
          order: row
          text: user { name posts { title } }
          note: userの下でname・posts・titleを指定
    - short: 1つの入口へ
      verdict: RESTはリソースごとのURL、GraphQLは通常1つのURLへ送る
      cells:
        rest:
          lit: 8
          order: row
          text: 複数のURLを呼ぶ
          note: /users/1 と /users/1/posts
        gql:
          lit: 3
          order: all
          text: 1回のリクエスト
    - short: 指定どおり返る
      verdict: ○ 指定したnameとtitleを含む入れ子JSONが、同じ形で返る
      cells:
        rest:
          lit: 8
          order: all
          mark: fair
          text: 不要な項目も含めて返る
        gql:
          lit: 3
          order: all
          mark: good
          text: nameとtitleを含む入れ子で返る
    - short: 過剰取得なし
      verdict: 過剰な取得と複数回の取得を避けられる。ただし重いクエリの制限は要る
      cells:
        rest:
          lit: 8
          order: all
          mark: fair
          text: 画面ごとに複数回になりやすい
        gql:
          lit: 3
          order: all
          mark: good
          text: 必要な分だけ1回で
  summary:
    title: RESTとの違い
    columns:
      - REST
      - GraphQL
    rows:
      - label: 入口
        cells:
          - リソースごとのURL
          - 通常は1つのURL
      - label: 取得項目
        cells:
          - サーバー側で決まる
          - クライアントが指定
      - label: 型の定義
        cells:
          - 別途(OpenAPIなど)
          - スキーマが標準
    note: キャッシュはURLごとのRESTより工夫が要る。用途に合うほうを選ぶ。
tips:
  - 公開前に、深い入れ子クエリへの深さ・量の制限があるか確かめる
  - 画面で使う項目だけをクエリに書き、返ってきたJSONと見比べる
  - 単純な取得だけのAPIは、RESTのままのほうが運用しやすいか比べる
---

## 概要

**GraphQL**は、APIのクエリ言語。クライアントが「どの項目がほしいか」を指定して、**1回のリクエスト**で必要なデータをまとめて取得できる。RESTでは、画面に必要なデータの取得に、複数のURLを呼ぶ必要が生じやすいが、GraphQLでは1回で済む。

## 基礎文法

| 比較 | REST | GraphQL |
| --- | --- | --- |
| 入口 | リソースごとのURL | 通常は1つのURL |
| 取得する項目 | サーバー側で決まる | クライアントが指定する |
| 型の定義 | 別途(OpenAPIなど) | スキーマが標準で持つ |

## つまずきやすい点

- クライアントが自由にクエリを書けるため、重いクエリで、サーバーに負荷をかけられる場合がある。深さや量の制限を考える
- キャッシュは、URLごとに行うRESTより、工夫が必要になる
- すべてのAPIをGraphQLにする必要はない。用途に合うほうを選ぶ

## 実装例(コード)

```graphql
query {
  user(id: 1) {
    name
    posts {
      title
    }
  }
}
```
