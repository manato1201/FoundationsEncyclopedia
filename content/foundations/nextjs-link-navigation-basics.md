---
name: Linkとクライアント遷移の基礎(Next.js)
category: Framework
subcategory: Web(Next.js等)
summary: next/linkによる画面遷移は、ページ全体を読み直さず必要な部分だけ差し替える。表示前の先読みで遷移も速く感じられる。
operationSteps:
  - label: Linkでリンクを置く
    note: aタグの代わりにnext/linkを使う
  - label: 画面に入ると先読みする
    note: 本番では表示範囲のリンクをprefetchする
  - label: クリックで遷移する
    note: 全体を読み直さず差し替える
  - label: 共通の枠は残る
    note: layoutの状態が保持される
  - label: コードから遷移する
    note: router.pushでプログラム的に移る
visual:
  kind: sequence
  question: Linkをクリックしたとき、画面全体は読み直される?
  legend:
    - { key: prefetch, label: 先読み, tone: cyan, mark: 先 }
    - { key: swap, label: 部分的な差し替え, tone: green, mark: 差 }
  actors:
    - { id: user, label: 利用者 }
    - { id: browser, label: ブラウザ, note: 現在のページ }
    - { id: server, label: サーバー }
  messages:
    - { id: render, from: browser, to: browser, label: Linkを表示する }
    - { id: prefetch, from: browser, to: server, label: 遷移先を先読み(prefetch), key: prefetch }
    - { id: click, from: user, to: browser, label: リンクをクリック }
    - { id: fetchpage, from: browser, to: server, label: 必要な部分だけ取得, key: swap }
    - { id: swap, from: browser, to: browser, label: ページ部分を差し替え, note: layoutは残る, key: swap }
    - { id: push, from: browser, to: browser, label: router.pushでも同じ遷移, key: swap }
  steps:
    - short: Linkを置く
      send: [render]
      verdict: next/linkのLinkで内部リンクを置く
    - short: 先読み
      send: [prefetch]
      state: { server: prefetch }
      verdict: 本番では表示範囲に入ったリンクの遷移先を先読みする
    - short: クリック
      send: [click, fetchpage]
      verdict: クリック時はページ全体ではなく必要な部分を取得する
    - short: 差し替え
      send: [swap]
      state: { browser: swap }
      verdict: ○ layoutなど共通部分は残り、ページ部分だけ差し替わる
    - short: コード遷移
      send: [push]
      verdict: router.pushによる遷移も同じ仕組みで動く
  summary: Linkは先読みと部分差し替えで、全体を読み直さない遷移を実現する。
tips:
  - 外部サイトへのリンクは通常のaタグでよい。Linkはアプリ内遷移のためのもの
  - 先読みは本番ビルドで働く。開発時の挙動だけで判断しない
  - 遷移後にスクロール位置が先頭へ戻るのが既定。止めたい場合は指定で変えられる
---

## 概要

Next.jsでアプリ内のページへリンクするには、通常の `<a>` ではなく `next/link` の `Link` を使う。クリック時にページ全体を読み直すのではなく、必要な部分だけを取得して差し替えるため、共通の枠([layout](/foundations/nextjs-layout-template-basics))やその状態が保持され、遷移が速く感じられる。

## 基礎文法

```tsx
import Link from "next/link";

export default function Nav() {
  return (
    <nav>
      <Link href="/posts">記事一覧</Link>
      <Link href="/about">このサイトについて</Link>
    </nav>
  );
}
```

コードから遷移したい場合は、Client Componentで `useRouter` を使う。

```tsx
"use client";

import { useRouter } from "next/navigation";

export default function GoButton() {
  const router = useRouter();
  return <button onClick={() => router.push("/posts")}>記事へ</button>;
}
```

本番ビルドでは、表示範囲に入ったLinkの遷移先が先読み(prefetch)されるため、クリック時には取得済みの内容へすぐ切り替わることが多い。

## つまずきやすい点

- 外部サイトへのリンクや、ファイルのダウンロードには通常の `<a>` を使う。Linkはアプリ内遷移のためのものである
- 先読みは本番で働く仕組みであり、開発サーバーでの体感とは違う。本番ビルドで確認する
- 遷移先が動的なページの場合、先読みで取得できる範囲は版や設定で変わる。速さの前提にしすぎない

## よくある誤解

「Linkは見た目を整えるための部品」ではない。先読みと部分的な差し替えという、遷移の仕組みそのものを担っている。

## まとめ

アプリ内リンクはLink、コードからの遷移は `router.push`。全体を読み直さず、共通部分を残したまま差し替えるのが要点である。
