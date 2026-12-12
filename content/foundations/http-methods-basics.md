---
name: HTTPメソッドの基礎(GET/POST/PUT/DELETE)
category: IT知識
subcategory: Webの基礎
masteryBadge: done
summary: リクエストが「何をしたいのか」を表す動詞。それぞれ安全性・冪等性という性質の違いを持つ。
operationSteps:
  - label: GET でデータを取得する
    note: 安全(データを変更しない)かつ冪等(何度送っても結果が同じ)
  - label: POST で新規作成する
    note: 非冪等。2回送ると2つのリソースが作られうる
  - label: PUT でリソース全体を置き換える
    note: 冪等。何度送っても最終結果は同じになる
  - label: DELETE で削除する
    note: 冪等。既に削除済みでも結果は変わらない
visual:
  kind: bars
  question: GET・PUT・DELETEは既存1件、POSTは0件から、同じリクエストを2回送ると何件になる?
  max: 3
  unit: 件
  scaleLabel: 2回送った後のリソース数(GET・PUT・DELETEは既存1件、POSTは0件から)
  legend:
    - key: idem
      label: 冪等(結果が同じ)
      tone: green
      mark: 冪
    - key: nonidem
      label: 非冪等(増える)
      tone: amber
      mark: 非
  bars:
    - id: get
      label: GET×2
      tone: cyan
    - id: post
      label: POST×2
      tone: amber
    - id: put
      label: PUT×2
      tone: blue
    - id: del
      label: DELETE×2
      tone: pink
  steps:
    - short: GETで取得
      verdict: ○ 安全かつ冪等。2回読んでも1件のまま変わらない
      values:
        get: 1
        post: 0
        put: 0
        del: 0
      labels:
        get: 1件(不変)
      state:
        get: idem
      focus:
        - get
    - short: POSTで作成
      verdict: × 非冪等。2回送ると2件作られうる
      values:
        post: 2
      labels:
        post: 2件に増える
      state:
        post: nonidem
      focus:
        - post
    - short: PUTで置換
      verdict: ○ 全体置き換えは冪等。何度送っても最終結果は同じ1件
      values:
        put: 1
      labels:
        put: 1件(同じ内容)
      state:
        put: idem
      focus:
        - put
    - short: DELETEで削除
      verdict: ○ 削除も冪等。2回目でも結果は0件のまま
      values:
        del: 0
      labels:
        del: 0件
      state:
        del: idem
      focus:
        - del
  summary:
    title: 安全性と冪等性
    columns:
      - GET
      - POST
      - PUT
      - DELETE
    rows:
      - label: 用途
        cells:
          - 取得
          - 新規作成
          - 全体置換
          - 削除
      - label: 安全
        cells:
          - ○
          - ×
          - ×
          - ×
      - label: 冪等
        cells:
          - ○
          - ×
          - ○
          - ○
    note: PATCHは部分更新で、冪等性は実装依存。非冪等な操作の自動リトライは二重登録を招く。
tips:
  - リンクを踏むだけで削除されるGETを作らない。プリフェッチで誤作動する
  - 自動リトライは冪等なメソッドに限定し、POSTは二重登録の対策を入れる
  - 全体置換か部分更新かで、PUTとPATCHを使い分ける
---

## 概要

HTTPメソッドは、[HTTPリクエスト](/foundations/http-request-response-basics)が「取得したいのか」「作成したいのか」「更新したいのか」といった意図を表す動詞。GET・POST・PUT・DELETEをはじめ複数の種類があり、それぞれ「安全性」(データを変更しないか)と「冪等性」(同じリクエストを何度送っても結果が同じか)という性質が定義されている。

## 基礎文法

| メソッド | 用途                       | 安全 | 冪等        |
| -------- | -------------------------- | ---- | ----------- |
| GET      | データの取得               | ✓    | ✓           |
| POST     | 新規作成、副作用のある操作 | ✗    | ✗           |
| PUT      | リソース全体の置き換え     | ✗    | ✓           |
| PATCH    | リソースの部分更新         | ✗    | ✗(実装依存) |
| DELETE   | リソースの削除             | ✗    | ✓           |

## つまずきやすい点

- 「安全」とは「データを変更しない」という意味であり、GETリクエストで意図的にデータを変更する処理(例: リンクを踏むだけで削除される機能)を実装すると、ブラウザのプリフェッチ機能やクローラーが意図せずデータを変更してしまう事故につながる
- 「冪等」とは「同じリクエストを何度送っても結果が変わらない」という意味。PUTは「このIDのリソースをこの内容に置き換える」という操作のため、何度送っても最終結果は同じで冪等だが、POSTは「新しいリソースを作成する」ため、2回送ると2つのリソースが作られてしまい冪等ではない
- ネットワークが不安定な環境では、リクエストが実際にはサーバーに届いていたのに、レスポンスが返ってこず失敗と誤認してリトライしてしまうことがある。冪等なメソッドであれば安全に再送できるが、POSTのような非冪等なメソッドを安易に自動リトライすると、二重登録のような問題を引き起こしうる

## 実装例(コード)

```typescript
// REST APIでのメソッドの使い分けの例
fetch(`/api/entries/${id}`, { method: "PUT", body: JSON.stringify(fullData) }); // 全体置き換え
fetch(`/api/entries/${id}`, {
  method: "PATCH",
  body: JSON.stringify({ name }),
}); // 部分更新
```
