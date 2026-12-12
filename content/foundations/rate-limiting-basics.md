---
name: "レート制限の基礎"
category: IT知識
subcategory: "セキュリティ"
summary: "一定の時間に受け付けるリクエストの数を制限して、過負荷や不正な連続アクセスを防ぐ。"
claim: "レート制限は、決めた回数を超えたリクエストを、止める。"
operationSteps:
  - label: "制限の単位を決める"
    note: "ユーザー・IPアドレス・APIキーなど、何ごとに数えるかを決める"
  - label: "上限と期間を決める"
    note: "たとえば「1分あたり60回まで」のように決める"
  - label: "リクエストを数える"
    note: "来るたびに、期間内の回数を数える"
  - label: "上限以内なら処理する"
    note: "回数が上限以内なら、通常どおり処理する"
  - label: "超えたら429を返す"
    note: "上限を超えたら、429 Too Many Requestsを返し、待つ時間をRetry-Afterで伝える"
quiz:
  - question: "レート制限の上限を超えたときに返すHTTPステータスコードはどれか"
    choices:
      - "429"
      - "404"
      - "200"
    answer: 0
    explanation: "429 Too Many Requestsは、リクエストが多すぎることを表す。"
visual:
  kind: sequence
  question: "上限を超えたリクエストは、どうなる?"
  legend:
    - { key: "cfg", label: "設定", tone: "gray", mark: "設" }
    - { key: "req", label: "リクエスト", tone: "blue", mark: "→" }
    - { key: "count", label: "数える", tone: "amber", mark: "#" }
    - { key: "ok", label: "処理する", tone: "green", mark: "○" }
    - { key: "block", label: "止める(429)", tone: "pink", mark: "×" }
  actors:
    - { id: "client", label: "クライアント" }
    - { id: "api", label: "API サーバー", note: "レート制限つき" }
  messages:
    - { id: "unit", from: "api", to: "api", label: "数える単位を決める", note: "ユーザー・IP アドレス・API キーなど", key: "cfg" }
    - { id: "limit", from: "api", to: "api", label: "上限と期間を決める", note: "例: 1 分あたり 60 回まで", key: "cfg" }
    - { id: "req", from: "client", to: "api", label: "リクエスト", key: "req" }
    - { id: "count", from: "api", to: "api", label: "回数を数える", note: "期間内の回数: 1 / 60", key: "count" }
    - { id: "ok", from: "api", to: "client", label: "200 OK", note: "上限以内なので、通常どおり処理する", key: "ok" }
    - { id: "over", from: "client", to: "api", label: "61 回目のリクエスト", note: "同じ 1 分の間に、上限を超えた", key: "req" }
    - { id: "limited", from: "api", to: "client", label: "429 Too Many Requests", note: "Retry-After で、待つ時間を伝える", key: "block" }
  steps:
    - short: "単位"
      send: ["unit"]
      verdict: "何ごとに数えるかを決める"
    - short: "上限と期間"
      send: ["limit"]
      verdict: "たとえば「1 分あたり 60 回まで」のように決める"
    - short: "数える"
      send: ["req", "count"]
      verdict: "リクエストが来るたびに、期間内の回数を数える"
    - short: "処理する"
      send: ["ok"]
      verdict: "○ 上限以内なら、通常どおり処理する"
    - short: "429"
      send: ["over", "limited"]
      verdict: "× 上限を超えたら、429 を返して止める"
  summary: "決めた単位ごとに回数を数え、上限を超えたら 429 を返す。Retry-After を付けると、いつ再試行してよいかを伝えられる。"
tips:
  - IPアドレスだけで数える前に、同じ回線の利用者がまとめて止まらないかで確かめる
  - 429を返すときはRetry-Afterを付け、クライアントが適切に待てる形にするとよい
  - サーバーを増やす前に、回数を共通のデータストアで共有できているかで確かめる
---

## 概要

**レート制限**は、一定の時間に受け付けるリクエストの数に上限を設ける仕組み。総当たりでのパスワード試行や、過剰なアクセスによる負荷を防ぐ。上限を超えたリクエストには、HTTPの**429**を返す。

## 基礎文法

| 方式 | 特徴 |
| --- | --- |
| 固定ウィンドウ | 決まった時間枠ごとに数える。単純だが、枠の境目に集中しやすい |
| トークンバケット | 一定の速さでトークンを補充し、使うたびに減らす。短い集中を許せる |

## つまずきやすい点

- 利用者ごとの識別を、IPアドレスだけにすると、同じ回線の多数の利用者がまとめて止まる場合がある
- 制限に達したとき、いつ再試行してよいかを伝えると、クライアントが適切に待てる
- 複数のサーバーで動かすときは、回数を共有する仕組み(共通のデータストアなど)が要る

## 実装例(コード)

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 30
```
