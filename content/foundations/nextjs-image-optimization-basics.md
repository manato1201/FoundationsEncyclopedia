---
name: next/imageによる画像最適化の基礎
category: Framework
subcategory: Web(Next.js等)
masteryBadge: next
summary: 画像の自動リサイズ・フォーマット変換・遅延読み込みをまとめて行ってくれる、Next.js標準の画像コンポーネント。
operationSteps:
  - label: "next/imageを読み込む"
    note: "Imageコンポーネントを、読み込んで使う"
  - label: "幅と高さを指定する"
    note: "レイアウトのずれを防ぐため、大きさを指定する"
  - label: "自動でリサイズ・変換される"
    note: "画面に合う大きさと、軽い形式に変換される"
  - label: "遅延読み込みされる"
    note: "画面に入るまで、読み込みを遅らせる"
  - label: "表示を確認する"
    note: "ネットワークで、画像の大きさと形式を確認する"
visual:
  approx: true
  columns:
    - id: img
      label: 通常のimg
      tag: IMG
      tone: gray
      units:
        cols: 8
        count: 16
        label: 転送量の目安
    - id: nextimage
      label: next/image
      tag: IMAGE
      tone: green
      units:
        cols: 8
        count: 16
        label: 転送量の目安
  kind: compare
  question: 同じ画像をimgとnext/imageで出すと、何が変わる?
  steps:
    - cells:
        img:
          lit: 16
          note: 400×300表示でも原寸
          text: 原寸PNGをそのまま
        nextimage:
          lit: 16
          note: srcを指定
          text: Imageコンポーネント
      short: 読み込む
      verdict: △ imgは表示サイズによらず原寸を送る
    - cells:
        img:
          lit: 16
          mark: poor
          note: width/heightで確保できる
          text: 寸法を書かないと場所が確保されない
        nextimage:
          lit: 16
          note: 場所を先に確保
          text: width=400 height=300
      short: 幅と高さ
      verdict: ○ 幅と高さでレイアウトのずれを防ぐ
    - cells:
        img:
          lit: 16
          mark: poor
          note: 重い形式のまま
          text: 変換なし
        nextimage:
          lit: 5
          mark: good
          note: 転送量は目安
          order: row
          text: 表示幅へ縮小+WebP
      short: リサイズ・変換
      verdict: ○ 画面に合う大きさと軽い形式へ自動変換
    - cells:
        img:
          lit: 16
          note: loading指定で遅延できる
          text: 既定では即読み込み
        nextimage:
          lit: 0
          mark: good
          note: ヒーローはpreload(15以前はpriority)
          text: 画面に入るまで待つ
      short: 遅延読み込み
      verdict: ○ 画面外の画像は遅延し初期表示を軽くする
    - cells:
        img:
          lit: 16
          mark: poor
          note: ネットワークで確認
          text: 原寸・原形式
        nextimage:
          lit: 5
          mark: good
          note: ネットワークで確認
          text: 縮小済み・WebP
      short: 表示を確認
      verdict: ○ ネットワーク欄で大きさと形式を確かめる
  summary:
    columns:
      - 扱い
      - 理由
    rows:
      - cells:
          - △ preloadを付ける(15以前はpriority)
          - 遅延すると表示が遅く見える
        label: ヒーロー画像
      - cells:
          - △ remotePatternsで許可
          - 無条件には最適化しない
        label: 外部ドメイン
      - cells:
          - × 標準の最適化は使えない
          - 'output: exportではunoptimizedかカスタムローダーが必要'
        label: 静的エクスポート
    title: 注意点
tips:
  - ヒーロー画像だけpreload(Next.js 15以前はpriority)を付け、他は遅延読み込みに任せる
  - 外部画像がエラーなら、next.config.tsのremotePatterns許可を確かめる
  - widthとheightは元画像の縦横比に合わせ、表示枠への調整はCSSのobject-fit等で行う
---

## 概要

`next/image`は、通常の`<img>`タグの代わりに使う、画像表示を最適化するNext.js標準のコンポーネント。表示サイズに応じた自動リサイズ、WebPのような効率的なフォーマットへの変換、画面外の画像の遅延読み込み(Lazy Loading)などをまとめて行ってくれる。

## 基礎文法

```tsx
import Image from "next/image";

export function EntryThumbnail() {
  return (
    <Image
      src="/images/entry-thumbnail.png"
      alt="エントリのサムネイル"
      width={400}
      height={300}
      preload={false} // ヒーロー画像はtrueにする(Next.js 15以前はpriority)
    />
  );
}
```

- `width`/`height`を指定することで、画像読み込み前でもレイアウトのズレ(Cumulative Layout Shift)を防げる

## つまずきやすい点

- `next/image`はデフォルトで遅延読み込みが有効なため、ページの最初に表示される最も重要な画像(ヒーロー画像等)にまでこの挙動を適用すると、かえって表示が遅く見えることがある。そのような画像には`preload`(Next.js 15以前は`priority`)を付けて優先的に読み込ませる
- 外部ドメインの画像を扱う場合、`next.config.ts`で許可するドメインを明示的に設定しないと、最適化の対象として扱われずエラーになる。セキュリティ上の理由から、任意のドメインの画像を無条件には最適化しない設計になっている
- 画像最適化はサーバー側(または[エッジ](/foundations/cdn-and-edge-basics))での処理を伴うため、[サーバーレス](/foundations/serverless-basics)環境によっては追加のコストや制約が発生することがある。静的エクスポート(`output: "export"`)では標準の最適化(既定ローダー)は使えず、`images.unoptimized`で素通しするか、カスタムローダーで外部CDN等の最適化に委ねる必要がある

## 実装例(コード)

```typescript
// next.config.tsで外部ドメインを許可する例
const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "example.com" }],
  },
};
```
