---
name: メタデータAPIの基礎
category: Framework
subcategory: Web(Next.js等)
summary: ページのタイトルやOGP情報を、型安全なオブジェクトとして宣言的に定義できるNext.jsの仕組み。
operationSteps:
  - label: "metadataを定義する"
    note: "page.tsxやlayout.tsxで、metadataオブジェクトを書く"
  - label: "タイトルと説明を設定する"
    note: "title・descriptionを書く"
  - label: "OGPなどを設定する"
    note: "共有時に使う、画像やタイトルを設定する"
  - label: "動的なメタデータを作る"
    note: "generateMetadataで、データから値を作る"
  - label: "HTMLのheadに反映される"
    note: "レンダリング結果のHTMLのheadにタグとして出力される(静的生成ならビルド時、動的生成ならリクエスト時)"
visual:
  items:
    - id: title
      label: title
    - id: description
      label: description
    - id: og
      label: openGraph画像
  kind: zones
  legend:
    - key: static
      label: 静的に定義
      mark: 静
      tone: blue
    - key: dynamic
      label: データから生成
      mark: 動
      tone: pink
  question: metadataオブジェクトに書いた値は、どこへ出力される?
  steps:
    - highlight:
        - title
      place:
        description: code
        og: code
        title: code
      short: metadataを定義
      state:
        description: static
        og: static
        title: static
      verdict: ○ headを直接書かず型付きオブジェクトで宣言する
    - highlight:
        - title
        - description
      short: タイトルと説明
      verdict: ○ titleとdescriptionがページの顔になる
    - highlight:
        - og
      place:
        og: head
      short: OGPを設定
      verdict: ○ openGraphのogタグもheadに出力され、クローラーが読んで共有プレビューを作る
      zoneFocus:
        - head
        - share
    - highlight:
        - title
      short: 動的に作る
      state:
        description: dynamic
        og: dynamic
        title: dynamic
      verdict: ○ generateMetadataで記事名からtitleなどを作る(同一ファイルでは静的metadataと併用不可)
    - highlight:
        - title
        - description
        - og
      place:
        description: head
        og: head
        title: head
      short: headへ反映
      verdict: ○ レンダリング結果のheadにタグとして出力される(静的はビルド時、動的はリクエスト時)
      zoneFocus:
        - head
  summary:
    columns:
      - 使い分け
      - 注意
    note: 共有プレビューはSNSのデバッグツールで確認する
    rows:
      - cells:
          - ○ 固定の値
          - generateMetadataと併用不可
        label: export const metadata
      - cells:
          - ○ 内容で変える
          - データ取得して返す
        label: generateMetadata
      - cells:
          - △ 自動でマージ
          - 上書き・欠落に注意
        label: layoutとpage両方
    title: 定義の仕方
  zones:
    - id: code
      label: page / layout
      note: metadataを書く場所
    - id: head
      label: HTMLのhead
      note: タグとして出力
    - id: share
      label: SNSの共有プレビュー
      note: クローラーが読む
tips:
  - タイトルが記事ごとに変わるなら、静的metadataでなくgenerateMetadataに寄せるとよい
  - 意図しない上書きを避けるため、layoutとpageのどちらで定義したかで確かめる
  - OGPは各SNSのデバッグツールで実際のプレビューを確かめるとよい
---

## 概要

Next.js App RouterのメタデータAPIは、`<title>`タグやOGP(SNSでシェアされた際のプレビュー情報)のようなメタ情報を、`<head>`タグを直接書く代わりに、型付けされたオブジェクト(`Metadata`型)として定義できる仕組み。本図鑑の`layout.tsx`でも`export const metadata`としてこの仕組みを使っている。

## 基礎文法

```tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "基礎学習図鑑 | FoundationsEncyclopedia",
  description: "プログラミング言語・IT知識・DCC・ツール別・Frameworkの基礎知識を体系化した学習図鑑。",
};

// 動的なメタデータ(ページの内容に応じて変える場合)
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const entry = foundationsLoader.getDetail(id);
  return { title: entry?.name ?? "エントリが見つかりません" };
}
```

## つまずきやすい点

- 静的な`export const metadata`と、動的な`generateMetadata`関数は同時に同じファイルで使えない。ページの内容に応じてタイトルを変えたい場合は`generateMetadata`を使う必要がある
- レイアウト(`layout.tsx`)とページ(`page.tsx`)の両方でメタデータを定義すると、Next.jsが自動的にマージする。この挙動を理解していないと、意図しないメタデータの上書き・欠落に気づきにくい
- OGP画像のようなメタデータは、SNS等のクローラーがどう解釈するかに依存する部分がある。実際にシェアされた際のプレビューがどう表示されるかは、各SNSのデバッグツールで確認するのが確実

## 実装例(コード)

```tsx
export const metadata: Metadata = {
  openGraph: {
    title: "基礎学習図鑑",
    images: ["/og-image.png"],
  },
};
```
