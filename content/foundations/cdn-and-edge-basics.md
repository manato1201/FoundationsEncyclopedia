---
name: エッジコンピューティングの基礎
category: IT知識
subcategory: クラウド
summary: データの発生源やユーザーに近い場所(エッジ)で処理を行い、中央のサーバーへの往復を減らす考え方。
operationSteps:
  - label: 利用者がリクエストを送る
  - label: 最寄りのエッジサーバーへ振り分けられる
    note: 中央のデータセンターより地理的に近い場所で処理される
  - label: エッジ上でコードが実行される
    menuPath: "Edge Functions 等"
  - label: 往復の遅延が減りやすい
    note: 中央サーバーまでの距離による遅延を避けられる
visual:
  approx: 距離と遅延は桁の目安
  columns:
    - id: center
      label: 中央で処理
      tag: CENTER
      tone: violet
      units:
        cols: 5
        count: 10
        label: 往復の長さ(マス=距離の目安)
    - id: edge
      label: エッジで処理
      tag: EDGE
      tone: cyan
      units:
        cols: 5
        count: 10
        label: 往復の長さ(マス=距離の目安)
  kind: compare
  question: 利用者の近くで処理すると、往復はどうなる?
  steps:
    - cells:
        center:
          lit: 10
          note: 地理的な距離がそのまま遅延になる
          order: row
          text: 遠い中央へ送る
        edge:
          lit: 2
          note: 利用者に近い場所が受け付ける
          order: row
          text: 最寄りのエッジへ送る
      short: リクエスト
      verdict: 同じリクエストでも、行き先までの距離が違う
    - cells:
        center:
          lit: 10
          order: all
          text: 中央の1か所に集まる
        edge:
          lit: 2
          mark: good
          note: 日本からのアクセスは近くのエッジへ
          order: all
          text: 地域ごとに分散する
      short: 振り分け
      verdict: 利用者の場所ごとに、最寄りのエッジへ振り分けられる
    - cells:
        center:
          lit: 10
          mark: fair
          note: 使えるAPIやライブラリが多い
          order: all
          text: 通常の実行環境が使える
        edge:
          lit: 2
          mark: fair
          note: 国コードで表示を出し分ける等
          order: all
          text: 軽量な環境で実行
      short: 実行
      verdict: △ エッジは近い代わりに、実行環境の制約が強い
    - cells:
        center:
          lit: 10
          mark: poor
          order: row
          text: 往復が長く応答が遅い
        edge:
          lit: 2
          mark: good
          note: ただしDBが中央ならその往復は残る
          order: row
          text: 往復が短く速い
      short: 応答
      verdict: ○ 近くで処理すれば往復の遅延は減りやすい。ただし中央のDBへの往復など、別の遅延が残れば全体は速くならない
  summary:
    columns:
      - 中央で処理
      - エッジで処理
    note: 在庫の同時更新のような強い一貫性が要る処理は、中央に置く方が整合性を保ちやすい。
    rows:
      - cells:
          - × 遠いと遅い
          - ○ 近くて速い
        label: 距離・遅延
      - cells:
          - ○ 制約が少ない
          - △ 軽量で制約あり
        label: 実行環境
      - cells:
          - ○ 中央でそろえやすい
          - △ 分散すると難しい
        label: 一貫性
tips:
  - エッジへ移す前に、使うライブラリが軽量な実行環境で動くか小さく試すとよい
  - 速くならないときは、エッジから中央のDBへの往復が残っていないか内訳で確かめる
  - 地域で表示を出し分ける処理など、利用者に近い情報だけを使うものから移すと効果が出やすい
---

## 概要

エッジコンピューティングは、全ての処理を中央のデータセンターに集約するのではなく、ユーザーやデータの発生源に地理的に近い「エッジ」(CDNのエッジサーバー等)で計算処理の一部を行う考え方。[CDNの基礎](/foundations/cdn-basics)が静的コンテンツの配信を高速化する仕組みであるのに対し、エッジコンピューティングはそこにプログラムの実行まで持ち込む発展形といえる。

## 基礎文法

```typescript
// Vercel Edge Functionsの例: 中央のリージョンではなく、利用者に近いエッジで実行される
export const config = { runtime: "edge" };

export default function handler(request: Request) {
  const country = request.headers.get("x-vercel-ip-country");
  return new Response(`こんにちは、${country}からのアクセスですね`);
}
```

## つまずきやすい点

- エッジ環境は多くの場合、通常のサーバー実行環境(Node.js等)よりも制限された実行環境(軽量なJavaScriptランタイム等)であり、使えるAPIやライブラリに制約がある。「エッジで動くと思って実装したら、依存しているライブラリが対応していなかった」というつまずきが起きやすい
- エッジで処理を行う分、中央のデータベースへのアクセスは依然として地理的に遠い場合がある。エッジ側の処理を高速化しても、データベースへの往復がボトルネックのままでは全体の速度は改善しない
- 全ての処理をエッジに寄せればよいわけではない。強い一貫性が必要な処理(在庫の同時更新等)は、地理的に分散した環境よりも中央集権的な処理の方が整合性を保ちやすい場合がある

## 実装例(コード)

```typescript
// リクエスト元の地域によって表示を出し分ける、エッジならではの用途
const locale =
  request.headers.get("x-vercel-ip-country") === "JP" ? "ja" : "en";
```
