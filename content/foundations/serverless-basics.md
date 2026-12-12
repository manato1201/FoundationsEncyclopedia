---
name: サーバーレスの基礎
category: IT知識
subcategory: クラウド
masteryBadge: review
summary: サーバーの存在を意識せず、関数単位でコードを実行できる実行モデル。実際にはサーバーは存在するが管理不要。
operationSteps:
  - label: リクエストが届く
  - label: 実行環境が起動する
    note: しばらく呼ばれていない関数は起動に追加の時間がかかる(コールドスタート)
  - label: 関数が実行される
  - label: 処理後は環境が残る前提にしない
    note: 環境は再利用されることもあるが、状態は残らない前提で設計する
visual:
  approx: 時間は説明用の目安
  duration: 10
  events:
    - hidden: true
      id: req
      label: リクエスト到着
      t: 1
      track: env
  kind: timeline
  legend:
    - key: cold
      label: 起動(コールドスタート)
      mark: 起
      tone: amber
    - key: run
      label: 関数の実行
      mark: 実
      tone: green
    - key: gone
      label: 環境の破棄
      mark: 消
      tone: gray
  question: しばらく呼ばれていない関数は、どう動く?
  spans:
    - from: 1
      hidden: true
      id: boot
      label: 環境を起動
      to: 4
      tone: amber
      track: env
    - from: 4
      hidden: true
      id: exec
      label: 関数を実行
      to: 6
      tone: green
      track: env
    - from: 4
      hidden: true
      id: execbill
      label: 実行時間に課金
      to: 6
      tone: amber
      track: bill
    - from: 6
      hidden: true
      id: dispose
      label: しばらく後に破棄されうる
      to: 8
      tone: gray
      track: env
  steps:
    - playhead: 1
      reveal:
        - req
      short: リクエスト
      verdict: リクエストが届く。サーバーの台数や場所は意識しない
    - focus:
        - boot
      playhead: 4
      reveal:
        - boot
      short: 起動
      verdict: △ しばらく呼ばれていない関数は、環境の起動に余分な時間がかかる
    - focus:
        - exec
      playhead: 6
      reveal:
        - exec
        - execbill
      short: 実行
      verdict: 関数が実行され、応答を返す。課金は呼び出しと実行時間の分
    - callout:
        label: 呼ばれない間の費用（常時確保のオプションを除く）
        value: ほぼ0円
      focus:
        - dispose
      playhead: 8
      reveal:
        - dispose
      short: 終了後
      verdict: ○ 環境は再利用されることもあるが、残る前提にしない。しばらく呼ばれないと破棄され、次回は起動からになる。状態は外部に保存しておく
  summary: 呼ばれたときに環境が起動して実行される。環境は再利用されても残る前提にせず、しばらく呼ばれないと破棄される。状態を持たない設計と、実行時間の上限が前提になる。
  tick: 2
  tracks:
    - id: env
      label: 実行環境
      tone: cyan
    - id: bill
      label: 課金の対象
      tone: amber
  unit: 秒
tips:
  - 応答の速さが要る関数は、間隔を空けて呼んだときの初回時間を測って確かめるとよい
  - 関数の中で作ったデータは次回残らない前提で、保存先を外部に決めてから書く
  - 長くかかる処理は、実行時間の上限に当たる前にキューで分ける形を検討する
---

## 概要

サーバーレス(Serverless)は、開発者がサーバーのプロビジョニングやスケーリングを意識することなく、コード(多くの場合は関数単位)をクラウドにデプロイして実行できる実行モデル。「サーバーがない」わけではなく、その管理をクラウド提供者が完全に肩代わりしてくれる、という意味合いが正確な理解に近い。

## 基礎文法

サーバーレス関数(AWS Lambda等)の典型的な特徴:

```javascript
// サーバーレス関数の例(Node.js)
exports.handler = async (event) => {
  const { id } = event.queryStringParameters;
  return {
    statusCode: 200,
    body: JSON.stringify({ id, message: "取得成功" }),
  };
};
```

- 実行環境は呼び出し間で再利用されることもあるが、しばらく呼ばれないと破棄され、次回は起動からになる(コールドスタート)。状態が残る前提では設計しない
- 実行時間・呼び出し回数に応じた従量課金が一般的で、リクエストがなければコストがほぼゼロになる

## つまずきやすい点

- 「コールドスタート」(しばらく呼ばれていない関数が初めて呼ばれる際に、実行環境の起動に追加の時間がかかる現象)は、レイテンシが重要なアプリケーションでは無視できない問題になることがある
- サーバーレス関数は基本的にステートレス(状態を保持しない)であることを前提に設計する必要がある。関数間でメモリ上の状態を共有したい場合は、外部のデータストア(データベース、キャッシュサービス)を介する必要がある
- 実行時間の上限(多くのプラットフォームで数分程度)があるため、長時間かかるバッチ処理のような用途には向かない。そのような処理は別のアーキテクチャ(常駐プロセス、キューイングによる分割処理等)を検討する必要がある

## 実装例(コード)

```typescript
// Next.jsのAPI RouteもVercel上でサーバーレス関数として実行される
export async function GET(request: Request) {
  return Response.json({ message: "Hello" });
}
```
