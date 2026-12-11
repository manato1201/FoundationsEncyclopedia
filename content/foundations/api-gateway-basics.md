---
name: "APIゲートウェイの基礎"
category: IT知識
subcategory: "クラウド"
summary: "複数のAPIの前に置く共通の入口。認証・レート制限・ルーティングをまとめて受け持つ。"
claim: "APIゲートウェイは、複数のAPIへの共通の入口として、共通の処理をまとめる。"
operationSteps:
  - label: "クライアントがゲートウェイへリクエストする"
    note: "クライアントは、個々のサービスではなく、ゲートウェイの1つの入口を使う"
  - label: "認証と権限を確認する"
    note: "ゲートウェイで、共通の認証や権限の確認を行う"
  - label: "レート制限などを適用する"
    note: "リクエストの数の制限や、不正なリクエストの拒否を行う"
  - label: "適切なサービスへ振り分ける"
    note: "URLなどに応じて、裏側のサービスへ中継する"
  - label: "応答を返す"
    note: "サービスの応答を、必要なら形式を整えて、クライアントへ返す"
quiz:
  - question: "APIゲートウェイがまとめて受け持つ処理として適切なものはどれか"
    choices:
      - "認証やレート制限などの共通処理"
      - "データベースの物理的な保存"
      - "画像の描画"
    answer: 0
    explanation: "各サービスに共通する処理を、入口でまとめる。"
visual:
  actors:
    - id: client
      label: クライアント
      note: 入口は1つだけ知る
    - id: gw
      label: ゲートウェイ
      note: 共通処理の入口
    - id: user
      label: user-service
      note: /users/* の担当
    - id: order
      label: order-service
      note: /orders/* の担当
  kind: sequence
  legend:
    - key: req
      label: リクエスト
      mark: →
      tone: blue
    - key: check
      label: 入口での確認
      mark: 確
      tone: amber
    - key: ok
      label: 通過・応答
      mark: ○
      tone: green
    - key: idle
      label: 関与しない
      mark: ・
      tone: gray
  messages:
    - from: client
      id: req
      key: req
      label: GET /users/42
      note: 宛先はゲートウェイだけ
      to: gw
    - from: gw
      id: auth
      key: check
      label: 認証・権限を確認
      note: トークンが有効か
      to: gw
    - from: gw
      id: rate
      key: check
      label: 回数を数える
      note: 上限 60/min の内側か
      to: gw
    - from: gw
      id: route
      key: req
      label: /users/* へ中継
      note: URLで振り分け
      to: user
    - from: user
      id: res
      key: ok
      label: ユーザー情報
      to: gw
    - from: gw
      id: back
      key: ok
      label: 応答を返す
      note: 形式を整えて
      to: client
  question: クライアントの /users へのリクエストは、どうなる?
  steps:
    - send:
        - req
      short: リクエスト
      state:
        order: idle
      verdict: クライアントは裏側のサービスの数も場所も知らず、入口1つに送る
    - send:
        - auth
      short: 認証
      state:
        gw: check
      verdict: 認証・権限の確認は各サービスでなく入口でまとめて行う
    - callout:
        label: 設定例の上限
        value: 60/min
      send:
        - rate
      short: レート制限
      verdict: △ 上限を超えた分はここで止める。裏側まで届かせない
    - send:
        - route
      short: 振り分け
      state:
        user: req
      verdict: /users/* は user-service へ。order-service は関与しない
    - send:
        - res
        - back
      short: 応答
      state:
        client: ok
        gw: ok
      verdict: ○ 応答も入口を通って返る。ログもここに集まる
  summary: 入口で認証・レート制限・振り分けをまとめるので、各サービスは自分の処理に集中できる。ただし入口が止まると全APIが止まるため冗長化が要る。
tips:
  - 新しいサービスを足すときは、認証をそのサービスに書かず、入口の設定に経路を1行足す形にするとよい
  - 障害時に切り分けるため、入口で付けたリクエストIDを裏側のログにも残すと追跡しやすい
  - 入口に業務ロジックを足したくなったら、共通処理かどうかで止めるか決めると重くならない
---

## 概要

**APIゲートウェイ**は、多数のAPIやサービスの前に置く、共通の入口。認証・レート制限・ルーティング・ログの記録など、各サービスに共通する処理をまとめて受け持つ。クライアントは、裏側のサービスの数や場所を知らなくてよい。

## 基礎文法

| 役割 | 内容 |
| --- | --- |
| ルーティング | URLに応じて、サービスを選ぶ |
| 認証・認可 | 共通の本人確認と権限の確認 |
| レート制限 | リクエストの数を制御する |
| ログ・監視 | アクセスの記録を集める |

## つまずきやすい点

- ゲートウェイが止まると、すべてのAPIが使えなくなる。冗長な構成にする
- 処理を詰め込みすぎると、ゲートウェイが重くなり、変更もしにくくなる。共通の処理にとどめる
- リバースプロキシや、ロードバランサーと役割が重なる部分がある。目的に合うものを選ぶ

## 実装例(コード)

```yaml
# 擬似的な設定の例(製品によって書き方は異なる)
routes:
  - path: /users/*
    service: user-service
  - path: /orders/*
    service: order-service
plugins:
  - rate-limit: 60/min
```
