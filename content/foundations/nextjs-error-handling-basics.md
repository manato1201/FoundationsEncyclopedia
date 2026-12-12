---
name: エラーハンドリング(error.tsx)の基礎
category: Framework
subcategory: Web(Next.js等)
masteryBadge: review
summary: ルートごとにエラー時の表示を差し込める、Next.js App Router特有の規約ファイル。
operationSteps:
  - label: レンダリング中に例外が発生する
    note: ページやコンポーネントの描画処理中にエラーが投げられる
  - label: 最も近いerror.tsxが捕捉する
    note: そのセグメントと配下の例外は最も近いerror.tsxが受ける。同階層のlayout.tsxの例外は親セグメントのerror.tsxが受ける(同階層のerror.tsxは捕捉しない)
  - label: フォールバックUIが表示される
    note: 通常の画面の代わりに、エラー内容とresetボタンを含む画面が表示される
  - label: resetで再試行できる
    menuPath: "reset()"
    note: 呼び出すと、エラーが起きたセグメントの再レンダリングを試みる
visual:
  items:
    - id: layout
      label: layout.tsx
      note: 共通レイアウト
    - id: segment
      label: '[id]/'
      parent: layout
    - id: page
      label: page.tsx
      parent: segment
    - id: errfile
      label: error.tsx
      note: '"use client"必須'
      parent: segment
    - hidden: true
      id: reset
      label: 再試行ボタン
      parent: errfile
  kind: tree
  legend:
    - key: ok
      label: 通常表示
      mark: ○
      tone: green
    - key: error
      label: 例外発生
      mark: ×
      tone: pink
    - key: fallback
      label: フォールバック
      mark: 替
      tone: amber
  mode: tree
  question: ページの描画で例外が起きたら、画面はどうなる?
  steps:
    - focus:
        - page
      short: 例外発生
      state:
        layout: ok
        page: error
      values:
        layout: 表示中
        page: 例外を投げた
      verdict: × page.tsxの描画中に例外が発生した
    - focus:
        - errfile
      short: error.tsxが捕捉
      state:
        errfile: fallback
      values:
        errfile: Error Boundary
      verdict: ○ 最も近いerror.tsxが例外を受け止める
    - focus:
        - segment
      reveal:
        - reset
      short: フォールバック表示
      state:
        segment: fallback
      values:
        layout: 表示中
        page: 差し替えられた
        segment: エラー画面
      verdict: ○ セグメントだけ替わりlayoutは残る
    - focus:
        - reset
        - page
      short: resetで再試行
      state:
        page: ok
        segment: ok
      values:
        page: 再レンダリング
        segment: 通常表示
      verdict: ○ reset()でそのセグメントだけ描き直す
  summary:
    columns:
      - 捕捉
      - 備考
    rows:
      - cells:
          - ○ error.tsx
          - 最も近いものが受ける
        label: 描画中の例外
      - cells:
          - × 捕捉されない
          - try/catchが要る場合がある
        label: イベント内の例外
      - cells:
          - △ global-error.tsx
          - 同階層のlayoutは親のerror.tsxが受ける
        label: ルートlayout自体の例外
      - cells:
          - △ not-found.tsx
          - 404相当の別仕組み
        label: 存在しないページ
    title: 捕捉できる範囲
  valueLabel: 表示状態
tips:
  - エラー画面が出ないときは、描画中かイベント内かで発生場所を切り分けるとよい
  - error.tsxには"use client"を忘れず付け、resetの動作まで確かめる
  - 本番では詳細が隠れるため、Sentry等の監視連携を早めに入れるとよい
---

## 概要

Next.js App Routerでは、`error.tsx`という特別な名前のファイルを配置することで、そのルート配下でエラーが発生した際の表示(フォールバックUI)を定義できる。Reactの「Error Boundary」という仕組みを、ファイルベースの規約として簡単に使えるようにしたもの。

## 基礎文法

```tsx
// src/app/foundations/[id]/error.tsx
"use client"; // error.tsxは必ずClient Componentである必要がある

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div>
      <p>エラーが発生しました: {error.message}</p>
      <button onClick={() => reset()}>再試行</button>
    </div>
  );
}
```

- `not-found.tsx`: 存在しないページ([HTTPステータスコード](/foundations/http-status-codes-basics)の404に相当)を表示するための、似た仕組みの別ファイル

## つまずきやすい点

- `error.tsx`はレンダリング中に発生したエラーだけを捕捉する。イベントハンドラの中で発生したエラーや、`async`関数内で明示的に`try/catch`していない非同期エラーの一部は捕捉されないことがあり、「エラー画面が出るはずなのに真っ白のまま」という状況の原因になりうる
- `error.tsx`は必ず`"use client"`が必要という制約があり、[Server Components](/foundations/server-vs-client-components)のメリット(サーバー側だけで完結する処理)を活かしたエラーハンドリングをそのまま書くことはできない
- 開発環境ではNext.jsが詳細なエラースタックを表示してくれるが、本番環境ではセキュリティ上の理由から詳細情報が隠される。本番でも問題を追跡できるよう、エラー監視サービス(Sentry等)との連携を検討する必要がある

## 実装例(コード)

```tsx
// ルートレベルの最上位エラーハンドラ(global-error.tsx)
// ルートlayout(app/layout.tsx)自体のエラーも捕捉したい場合に使う特別なファイル
"use client";
export default function GlobalError({ error }: { error: Error }) {
  return (
    <html>
      <body>致命的なエラーが発生しました</body>
    </html>
  );
}
```
