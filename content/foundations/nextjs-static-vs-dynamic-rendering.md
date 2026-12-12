---
name: 静的レンダリングと動的レンダリングの違い
category: Framework
subcategory: Web(Next.js等)
masteryBadge: done
summary: ビルド時にHTMLを生成しておくか、リクエストのたびに生成するか。ページごとに選べるNext.jsの中核概念。
operationSteps:
  - label: "ページの性質を考える"
    note: "内容が、ほとんど変わらないか、リクエストごとに変わるかを考える"
  - label: "静的: ビルド時にHTMLを作る"
    note: "あらかじめ作ったHTMLを返すので、速い"
  - label: "動的: リクエストごとに作る"
    note: "リクエストの内容に応じて、その都度、HTMLを作る"
  - label: "使う機能で方式が決まる"
    note: "cookiesやheadersを使うと、動的になる"
  - label: "ページごとに選ぶ"
    note: "ページごとに、適した方式を使い分ける"
visual:
  columns:
    - id: static
      label: 静的
      tag: SSG
      tone: green
      units:
        cols: 8
        count: 8
        label: リクエストごとの生成
    - id: dynamic
      label: 動的
      tag: SSR
      tone: pink
      units:
        cols: 8
        count: 8
        label: リクエストごとの生成
    - id: isr
      label: ISR
      tag: revalidate=60
      tone: amber
      units:
        cols: 8
        count: 8
        label: リクエストごとの生成
  kind: compare
  question: 同じページを静的・動的・ISRで出すと、生成のタイミングはどう違う?
  steps:
    - cells:
        dynamic:
          lit: 0
          note: 在庫・スコア等
          text: 人ごとに変わる
        isr:
          lit: 0
          note: 鮮度は分単位で可
          text: たまに更新
        static:
          lit: 0
          note: 図鑑の詳細ページ
          text: 内容がほぼ不変
      short: 性質を考える
      verdict: ○ 更新頻度で方式の向き不向きが決まる
    - cells:
        dynamic:
          lit: 0
          text: まだ生成しない
        isr:
          lit: 0
          text: ビルド時に生成
        static:
          lit: 0
          mark: good
          note: 以降は使い回し
          text: ビルド時に1回生成
      short: 静的:ビルド時
      verdict: ○ 静的は作り置きを返すので速くCDN向き
    - cells:
        dynamic:
          lit: 8
          mark: fair
          note: 常に最新
          order: row
          text: 来るたび生成
        isr:
          lit: 1
          note: その回は古い表示も
          text: 60秒経過後のアクセスで再生成
        static:
          lit: 0
          mark: good
          text: 生成0回で返却
      short: 動的:都度生成
      verdict: △ 動的は最新だが毎回生成のコストがかかる
    - cells:
        dynamic:
          lit: 8
          mark: poor
          note: 1箇所でも全体に波及
          order: all
          text: headers()で全体が動的化
        isr:
          lit: 1
          text: revalidate=60を指定
        static:
          lit: 0
          text: cookies等を使わない
      short: 機能で決まる
      verdict: × 動的APIを1箇所使うと、通常はページ全体が動的になる(PPR有効時は静的シェル+動的部分に分けられる)
    - cells:
        dynamic:
          lit: 8
          mark: fair
          text: 個人向けは動的
        isr:
          lit: 1
          mark: good
          note: 速度と鮮度の両立
          text: 中間はISR
        static:
          lit: 0
          mark: good
          note: generateStaticParams
          text: 図鑑は静的
      short: ページごとに選ぶ
      verdict: ○ ページごとに方式を使い分けるのが正解
  summary:
    columns:
      - 生成タイミング
      - 向くページ
    rows:
      - cells:
          - ○ ビルド時1回
          - ほぼ不変の内容
        label: 静的
      - cells:
          - △ リクエストごと
          - 人・時刻で変わる内容
        label: 動的
      - cells:
          - ○ 経過後のアクセスで再生成
          - 分単位の鮮度でよい内容
        label: ISR
    title: 選び方
tips:
  - 静的にしたいページでは、cookiesやheaders等の動的APIを使っていないか確かめる
  - 在庫数など頻繁に変わる値はSuspense+PPRやクライアント側フェッチで分離し、他は静的に残す
  - 鮮度が分単位でよければ、revalidate付きISRで速度と両立させるとよい
---

## 概要

Next.jsのページは、「静的レンダリング」(ビルド時に一度だけHTMLを生成し、以降は同じ結果を使い回す)と「動的レンダリング」(リクエストが来るたびにサーバー側でHTMLを生成する)のどちらかで描画される。本図鑑のカタログ・詳細ページは全て静的レンダリング(`generateStaticParams`によるSSG)を採用している。

## 基礎文法

```tsx
// 静的レンダリング: ビルド時にどのIDの組み合わせを生成するか指定する
export function generateStaticParams() {
  return foundationsLoader.getAllIds().map((id) => ({ id }));
}

// 動的レンダリングになる典型的なパターン: リクエスト固有の情報を使う
export default async function Page() {
  const headersList = await headers(); // リクエストヘッダはビルド時には分からない
  // ...
}
```

## つまずきやすい点

- ページ内のどこか1箇所でも「リクエスト時にしか分からない情報」(Cookie、ヘッダ、検索クエリ等)を使うと、そのページ全体が動的レンダリングに切り替わる(Partial Prerenderingを有効にした構成では、静的なシェルを先に返し、動的な部分だけを後から流し込める)。静的にしたいページでは、そのような動的なAPIの使用を避ける必要がある
- 静的レンダリングは高速で[CDN](/foundations/cdn-basics)にキャッシュしやすい利点があるが、頻繁に更新されるデータ(在庫数、リアルタイムのスコア等)を表示するページには不向き。データの更新頻度に応じてレンダリング方式を選ぶ必要がある
- 「Incremental Static Regeneration(ISR)」という、静的生成と動的更新の中間のような仕組みもある。ビルド時に生成しつつ、一定時間経過後のアクセスをきっかけに再生成することで(そのアクセスには、まず古いキャッシュが返ることがある)。タイマーで定期的に再生成するわけではない、静的な速度と、ある程度の鮮度を両立できる

## 実装例(コード)

```tsx
// ISRの設定例: 60秒経過後のアクセスで再生成を許可する
export const revalidate = 60;
```
