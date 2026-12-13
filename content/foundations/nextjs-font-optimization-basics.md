---
name: "next/fontによるフォント最適化の基礎"
category: "Framework"
subcategory: "Web(Next.js等)"
summary: "フォントをビルド時に取り込んで自サイトから配信し、表示のずれや外部への追加リクエストを減らす仕組み。"
operationSteps:
  - label: "フォントを読み込む宣言を書く"
    note: "next/font/google等で指定する"
  - label: "ビルド時に取り込まれる"
    note: "外部CSSへの参照が残らない"
  - label: "classNameで適用する"
    note: "生成されたクラスを付ける"
  - label: "代替フォントとの差を抑える"
    note: "表示のずれを小さくする調整が入る"
  - label: "表示を確認する"
    note: "読み込み前後で崩れないか見る"
visual:
  kind: sequence
  question: "フォントは、いつ・どこから届く?"
  legend:
    - { key: external, label: "外部への取得", tone: amber, mark: "外" }
    - { key: build, label: "ビルド時", tone: violet, mark: "築" }
    - { key: runtime, label: "表示時", tone: green, mark: "表" }
  actors:
    - { id: code, label: "コード", note: "宣言を書く" }
    - { id: google, label: "Google", note: "Fonts・外部" }
    - { id: build, label: "ビルド", note: "next build" }
    - { id: site, label: "自サイト", note: "配信元" }
    - { id: browser, label: "ブラウザ", note: "表示する" }
  messages:
    - { id: decl, from: code, to: build, label: "Interを指定", note: "next/font/googleで宣言", key: build }
    - { id: fetch, from: build, to: google, label: "フォントを取得", note: "ビルド時だけ外部へ", key: external }
    - { id: font, from: google, to: build, label: "フォント本体", key: external }
    - { id: embed, from: build, to: site, label: "取り込んで同梱", note: "外部CSSへの参照を残さない", key: build }
    - { id: klass, from: site, to: browser, label: "className付きHTML", note: "生成されたクラスで適用", key: runtime }
    - { id: fallback, from: site, to: browser, label: "代替との寸法調整", note: "差し替え時のずれを抑える", key: runtime }
    - { id: req, from: browser, to: site, label: "フォント要求", note: "外部ではなく自サイトへ", key: runtime }
    - { id: deliver, from: site, to: browser, label: "自サイトから配信", key: runtime }
    - { id: check, from: browser, to: browser, label: "ずれを確認", note: "読み込み前後で崩れないか", key: runtime }
  steps:
    - short: "宣言"
      send: [decl]
      state: { build: build }
      verdict: "コードで使うフォントと太さを宣言する"
    - short: "取り込み"
      send: [fetch, font, embed]
      state: { site: build }
      verdict: "取得はビルド時だけ。取り込んだ本体を自サイトに同梱する"
    - short: "適用"
      send: [klass]
      state: { browser: runtime }
      verdict: "生成されたclassNameを付けた要素にフォントが当たる"
    - short: "ずれ抑制"
      send: [fallback]
      verdict: "代替フォントとの寸法差を抑える調整で、差し替え時のずれが減る"
    - short: "確認"
      send: [req, deliver, check]
      verdict: "○ 表示時の要求先は自サイトで、外部へ取りに行かない。読み込み前後で崩れないか確認する"
  summary: "フォントをビルド時に取り込んで自サイトから配り、外部依存と表示のずれを減らす。"
tips:
  - "使う太さとサブセットを絞ると、取り込むフォントの容量を抑えられる"
  - "日本語フォントは容量が大きいため、太さを絞り、preloadの要否も実測で決めるとよい"
  - "CSS変数として渡す形にすると、既存のCSS側からも参照しやすくなる"
---

## 概要

`next/font` は、Next.jsでフォントを読み込むための仕組み。Google Fontsなどのフォントをビルド時に取り込んで自サイトから配信するため、表示時に外部サーバーへフォントを取りに行く追加リクエストが無くなる。代替フォントから本物へ差し替わる際のレイアウトのずれを抑える調整も自動で行われる。

## 仕組み

```tsx
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
```

- `next/font/google` はGoogle Fonts、`next/font/local` は手元のフォントファイル用
- 読み込んだフォントは `className` として適用する。CSS変数として渡す指定もできる
- 使う太さやサブセットを絞るほど、配信する容量は小さくなる

## つまずきやすい点

- 日本語フォントは文字数が多く容量が大きくなりやすい。必要な範囲に絞れるか、そもそもWebフォントが要るかを検討する
- フォント宣言はビルド時に解決されるため、実行時に動的にフォント名を組み立てる書き方はできない
- 画像の最適化は[next/image](/foundations/nextjs-image-optimization-basics)が担当で、フォントとは別の仕組みである

## 実装例(コード)

```tsx
import { Noto_Sans_JP } from "next/font/google";

const notoSansJp = Noto_Sans_JP({
  weight: ["400", "700"],
  variable: "--font-noto-sans-jp",
});

// bodyに notoSansJp.variable を付け、CSS側で var(--font-noto-sans-jp) を参照する
```
