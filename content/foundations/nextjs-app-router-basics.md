---
name: App Routerのファイルベースルーティング
category: Framework
subcategory: Web(Next.js等)
masteryBadge: review
summary: ディレクトリ構造がそのままURLパスに対応する、Next.js App Routerの基本規約。
operationSteps:
  - label: "appフォルダを用意する"
    note: "ルーティングの起点となる、appフォルダを作る"
  - label: "フォルダがURLになる"
    note: "フォルダ名が、URLパスの部品になる(page.tsxが無いフォルダ自体は画面として開けない)"
  - label: "page.tsxでページを作る"
    note: "フォルダの中の、page.tsxが、そのURLの画面になる"
  - label: "layout.tsxで共通部分を作る"
    note: "ヘッダーなど、共通のレイアウトを、layout.tsxに書く"
  - label: "動的なパスを作る"
    note: "[id]のような、角括弧のフォルダで、可変のパスを作る"
visual:
  items:
    - id: app
      label: src/app/
      note: ルーティングの起点
    - hidden: true
      id: rootpage
      label: page.tsx
      parent: app
    - hidden: true
      id: foundations
      label: foundations/
      parent: app
    - hidden: true
      id: id
      label: '[id]/'
      parent: foundations
    - hidden: true
      id: idpage
      label: page.tsx
      parent: id
    - hidden: true
      id: layout
      label: layout.tsx
      parent: app
  kind: tree
  legend:
    - key: route
      label: URLの部品になる
      mark: U
      tone: blue
    - key: page
      label: 画面(page.tsx)
      mark: P
      tone: green
    - key: shared
      label: 共通(layout.tsx)
      mark: L
      tone: amber
    - key: dynamic
      label: 動的セグメント
      mark: '[]'
      tone: pink
  mode: tree
  question: app配下のフォルダ構成は、どのURLになる?
  steps:
    - focus:
        - app
      reveal:
        - app
      short: appを用意
      state:
        app: route
      values:
        app: (起点)
      verdict: ○ src/app配下がルーティングの起点になる
    - focus:
        - foundations
      reveal:
        - foundations
      short: フォルダ=URL
      state:
        foundations: route
      values:
        foundations: /foundations/<id>の前半
      verdict: ○ foundationsフォルダはURLの部品になり、/foundations/<id>の前半になる。page.tsxがないので/foundations自体は開けない
    - focus:
        - rootpage
      reveal:
        - rootpage
        - idpage
      short: page.tsx
      state:
        idpage: page
        rootpage: page
      values:
        idpage: 配下の画面
        rootpage: / の画面
      verdict: ○ page.tsxがある場所だけが画面として開ける
    - focus:
        - layout
      reveal:
        - layout
      short: layout.tsx
      state:
        layout: shared
      values:
        layout: 全ページ共通
      verdict: ○ layout.tsxのヘッダー等が配下全体に共通する
    - focus:
        - id
        - idpage
      reveal:
        - id
      short: 動的パス
      state:
        id: dynamic
      values:
        id: /foundations/<id>
        idpage: 1ファイルで多数
      verdict: ○ [id]1つで/foundations/csharp-linq-basics等に対応
  summary:
    columns:
      - 役割
      - URLとの関係
    note: generateStaticParamsで静的生成する[id]の組み合わせを指定できる
    rows:
      - cells:
          - ○ パスになる
          - foundations/ → /foundations/…の部品(page.tsxなしでは開けない)
        label: フォルダ
      - cells:
          - ○ 画面になる
          - 無いフォルダは開けない
        label: page.tsx
      - cells:
          - ○ 共通部分
          - 配下全体に適用
        label: layout.tsx
      - cells:
          - ○ 動的セグメント
          - 1ファイルで無数のURL
        label: '[id]/'
    title: ファイルと役割
  valueLabel: 対応するURL
tips:
  - URLが404のときは、フォルダの有無より先にpage.tsxがあるかで確かめる
  - useStateを使う部品だけに"use client"を付け、ページ全体はServerのままにするとよい
  - 完全静的出力にしたいなら、[id]にはgenerateStaticParamsを必ず添えて確かめる
---

## 概要

Next.js App Router(`src/app`配下)は、ディレクトリ構造がそのままURLのパス構造に対応するファイルベースルーティングを採用している。`app/foundations/[id]/page.tsx`のような動的セグメント(`[id]`)を使うと、1つのファイルで無数のURLパターンに対応できる。

## 基礎文法

```
src/app/
├── page.tsx              → "/"
├── foundations/
│   └── [id]/
│       └── page.tsx      → "/foundations/csharp-linq-basics" など
```

- `page.tsx`: そのルートで実際に表示されるUIを定義する
- `layout.tsx`: 配下のページ全体に共通するレイアウト(ヘッダー等)を定義する
- `[id]`のような角括弧ディレクトリは動的セグメントを表す
- `generateStaticParams()`を定義すると、ビルド時にどの`[id]`の組み合わせを静的生成するかを指定できる

## つまずきやすい点

- App Router配下のコンポーネントはデフォルトでServer Componentとして扱われる。`useState`等のクライアント専用機能を使うには`"use client"`を明示する必要がある
- `generateStaticParams()`を書かずに動的セグメントを使うと、静的サイト生成(SSG)ではなくオンデマンドでのレンダリングになり、`output: "export"`のような完全静的出力ができなくなる
- `fs`を使ったファイル読み込み(Markdownのビルド時ロード等)はServer Componentやビルド時処理でのみ実行可能で、クライアントコンポーネントには持ち込めない

## 実装例(コード)

```tsx
// src/app/foundations/[id]/page.tsx
export function generateStaticParams() {
  return foundationsLoader.getAllIds().map((id) => ({ id }));
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const entry = foundationsLoader.getDetail(id);
  // ...
}
```
