---
name: HTTPステータスコードの基礎
category: IT知識
subcategory: Webの基礎
masteryBadge: done
summary: レスポンスの結果を3桁の数字で表す規約。先頭の桁で大まかな分類(成功/リダイレクト/エラー等)が分かる。
operationSteps:
  - label: 2xxなら成功を確認する
    menuPath: "200 OK, 201 Created"
  - label: 3xxなら移動先か保存分を使う
    menuPath: "301は移動先へ、304は保存分を使う"
  - label: 4xxならクライアント側の問題を確認する
    menuPath: "400, 401, 403, 404"
  - label: 5xxならサーバー側の問題を確認する
    menuPath: "500, 503"
visual:
  kind: grid
  question: 返ってきた3桁の数字で、次に何をすべきかどう決める?
  legend:
    - key: ok
      label: 成功
      tone: green
      mark: ○
    - key: redir
      label: リダイレクト
      tone: cyan
      mark: →
    - key: client
      label: クライアント側
      tone: amber
      mark: 客
    - key: server
      label: サーバー側
      tone: pink
      mark: サ
  rows:
    - 2xx
    - 3xx
    - 4xx
    - 5xx
  cols:
    - 代表例
    - 意味
    - 次の一手
  rowLabel: 先頭の桁
  colLabel: 読み方
  initial:
    - - 200・201・204
      - 成功
      - 結果を使う
    - - 301・304
      - リダイレクト
      - 移動先・保存分を使う
    - - 400・401・403・404
      - クライアント側
      - リクエストを直す
    - - 500・503
      - サーバー側
      - 一時的なら再試行を検討
  steps:
    - short: 2xx成功
      verdict: ○ 200 OK、201 Created。成功として結果を使う
      cells:
        0,0: ok
        0,1: ok
        0,2: ok
      focus:
        - 0,0
    - short: 3xxリダイレクト
      verdict: 301は移動先へ、304は保存した内容を使う
      cells:
        1,0: redir
        1,1: redir
        1,2: redir
      focus:
        - 1,0
    - short: 4xxクライアント
      verdict: 401は未認証、403は権限なし。リクエスト側を直す
      cells:
        2,0: client
        2,1: client
        2,2: client
      focus:
        - 2,0
    - short: 5xxサーバー
      verdict: 500や503はサーバー側。502・503・504など一時的で、冪等性やRetry-Afterを確認できれば再試行を検討する
      cells:
        3,0: server
        3,1: server
        3,2: server
      focus:
        - 3,0
  summary: 先頭の桁で切り分ける。4xxは直してから、5xxは一時的なものだけ条件を確認して再試行を検討する。
tips:
  - 401と403を分け、未認証はログインへ、権限なしは案内表示へ振り分ける
  - 入力不正に500を返さない。4xxにして原因の切り分けを誤らせない
  - リトライは502・503・504など一時的な5xxやタイムアウトに限り、冪等性とRetry-Afterを確認する
---

## 概要

HTTPステータスコードは、[HTTPレスポンス](/foundations/http-request-response-basics)の結果を表す3桁の数字。先頭の桁によって5つのカテゴリに分類され、コードを見ただけで「おおまかに何が起きたか」を判断できるようになっている。

## 基礎文法

| 範囲 | カテゴリ           | 代表例                                                          |
| ---- | ------------------ | --------------------------------------------------------------- |
| 1xx  | 情報               | 100 Continue                                                    |
| 2xx  | 成功               | 200 OK、201 Created、204 No Content                             |
| 3xx  | リダイレクト       | 301 Moved Permanently、304 Not Modified                         |
| 4xx  | クライアントエラー | 400 Bad Request、401 Unauthorized、403 Forbidden、404 Not Found |
| 5xx  | サーバーエラー     | 500 Internal Server Error、503 Service Unavailable              |

## つまずきやすい点

- `401 Unauthorized`(未認証)と`403 Forbidden`(認可されているが権限がない)は混同しやすい。401は「あなたが誰か分からない(ログインが必要)」、403は「あなたが誰かは分かるが、その操作をする権限がない」という意味の違いがある
- 4xx(クライアント側の問題)と5xx(サーバー側の問題)の区別を誤ると、原因の切り分けを誤ることがある。例えば入力値が不正なのに500エラーを返してしまうと、クライアント側の問題であるにもかかわらず「サーバーが壊れている」ように見えてしまう
- ステータスコードだけを見て安易にリトライ処理を組むと、4xx(クライアント側のリクエスト自体が誤っている)のようにリトライしても解決しないエラーまで無駄に再送してしまうことがある。5xxやタイムアウトのような「一時的な問題である可能性が高いエラー」に限定してリトライを行うのが定石

## 実装例(コード)

```typescript
// ステータスコードに応じた処理の分岐例
if (response.status === 401) {
  redirectToLogin();
} else if (response.status >= 500) {
  retryWithBackoff();
} else if (!response.ok) {
  showErrorMessage();
}
```
