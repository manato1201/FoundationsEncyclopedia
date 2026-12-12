---
name: CORS(オリジン間リソース共有)の基礎
category: IT知識
subcategory: Webの基礎
masteryBadge: next
summary: 異なるオリジン(スキーム+ホスト+ポート)間のリクエスト結果の読み取りを、ブラウザがデフォルトで制限する同一オリジンポリシーの緩和策。
operationSteps:
  - label: ブラウザがプリフライトリクエストを送る
    menuPath: "OPTIONS メソッド"
    note: 単純なリクエスト以外では、本番のリクエストの前に事前確認が送られる
  - label: サーバーが許可を返す
    menuPath: "Access-Control-Allow-Origin / Allow-Headers"
    note: このオリジンとカスタムヘッダを許可するという意思表示
  - label: ブラウザが許可を確認する
    note: 許可されていなければ、ここでリクエスト自体がブロックされる
  - label: 本番のリクエストを送信する
    note: 許可されていれば実際のリクエストが送信され、本番レスポンスにも許可ヘッダがあれば読み取れる
visual:
  kind: sequence
  question: 別オリジンのAPIは、なぜ本番の前に確認が入る?
  legend:
    - key: ask
      label: プリフライト
      tone: blue
      mark: '?'
    - key: allow
      label: 許可の返答
      tone: green
      mark: ○
    - key: check
      label: ブラウザの確認
      tone: amber
      mark: 確
    - key: data
      label: 本番の通信
      tone: violet
      mark: →
  actors:
    - id: page
      label: ページ
      note: app.example.com
    - id: api
      label: APIサーバー
      note: api.example.com
  messages:
    - id: pre
      from: page
      to: api
      label: OPTIONS(プリフライト)
      note: カスタムヘッダ付きPOSTの事前確認
      key: ask
    - id: allow
      from: api
      to: page
      label: Access-Control-Allow-Origin / Allow-Headers
      note: app.example.comとカスタムヘッダを許可
      key: allow
    - id: check
      from: page
      to: page
      label: 許可を確認
      note: 無ければここでブロック
      key: check
    - id: post
      from: page
      to: api
      label: POST(本番)
      note: 実際のリクエスト
      key: data
    - id: resp
      from: api
      to: page
      label: レスポンス
      note: JSから読み取れる
      key: data
  steps:
    - short: プリフライト
      verdict: 単純でないリクエストでは、本番の前にOPTIONSで事前確認が送られる
      send:
        - pre
    - short: 許可を返す
      verdict: ○ サーバーは許可するオリジンとヘッダを明示する
      send:
        - allow
      state:
        api: allow
    - short: ブラウザ確認
      verdict: 許可が無ければ、ブラウザがここでブロックする
      send:
        - check
      state:
        page: check
    - short: 本番送信
      verdict: ○ 許可されていれば本番が送られる。本番レスポンスにも許可ヘッダがあれば読み取れる
      send:
        - post
        - resp
  summary: CORSはブラウザ側の制約。サーバー間通信には関係せず、本番では許可オリジンを明示的に列挙する。
tips:
  - '開発用に付けたAllow-Origin: *が本番設定に残っていないか、デプロイ前に検索する'
  - 認証情報を送る場合は、ワイルドカードでなく具体的なオリジンとAllow-Credentialsをそろえる
  - CORSエラー時は、サーバー到達ではなくブラウザの読み取りブロックかを切り分ける
---

## 概要

ブラウザは「同一オリジンポリシー」というセキュリティルールにより、あるオリジン(プロトコル+ドメイン+ポートの組み合わせ)で読み込まれたページから、別のオリジンへのリクエスト結果を、デフォルトでは読み取れないよう制限している。CORS(Cross-Origin Resource Sharing)は、サーバー側が「このオリジンからのアクセスは許可する」と明示することで、この制限を意図的に緩和する仕組み。

## 基礎文法

```
# サーバー側のレスポンスヘッダで許可するオリジンを指定する
Access-Control-Allow-Origin: https://app.example.com
Access-Control-Allow-Methods: GET, POST, PUT, DELETE
Access-Control-Allow-Headers: Content-Type, Authorization
```

- 単純なリクエスト以外(カスタムヘッダを使う、GET/POST以外のメソッドを使う等)では、ブラウザは本番のリクエストを送る前に「プリフライトリクエスト」(`OPTIONS`メソッド)を自動的に送信し、サーバーが許可するかどうかを事前確認する

## つまずきやすい点

- CORSはあくまで「ブラウザ側の制約」であり、サーバー間の直接通信(バックエンド同士のAPI呼び出し等)には関係しない。「CORSエラーが出た=セキュリティが破られた」わけではなく、単にブラウザがJavaScriptからのレスポンス読み取りをブロックしただけであることが多い
- 開発中に「とりあえず`Access-Control-Allow-Origin: *`(全てのオリジンを許可)にして動かす」対応をそのまま本番環境に持ち込むと、意図しないサイトからのAPI呼び出しを許してしまう脆弱性になりうる。本番では許可するオリジンを明示的に列挙するのが安全
- CookieやAuthorizationヘッダのような認証情報を含むリクエストをCORS越しに送りたい場合、`Access-Control-Allow-Credentials: true`の設定に加え、`Access-Control-Allow-Origin`を`*`ではなく具体的なオリジンにする必要がある(仕様上、認証情報付きリクエストではワイルドカードは許可されない)

## 実装例(コード)

```typescript
// Next.jsのAPI RouteでCORSヘッダを設定する例
export async function GET(request: Request) {
  return new Response(JSON.stringify({ data: "..." }), {
    headers: { "Access-Control-Allow-Origin": "https://app.example.com" },
  });
}
```
