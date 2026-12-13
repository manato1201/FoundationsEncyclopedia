---
name: "loading.tsxとSuspenseの基礎(Next.js)"
category: "Framework"
subcategory: "Web(Next.js等)"
summary: "データ取得を待つ間、先に骨組み(フォールバック)を表示する仕組み。遅い部分だけを待たせ、画面全体を止めない。"
operationSteps:
  - label: "遅い取得を特定する"
    note: "画面のどの部分が待たされるか見る"
  - label: "loading.tsxを置く"
    note: "その階層のページと配下の待ち表示になる"
  - label: "Suspenseで部分を包む"
    note: "遅い部分だけを切り分ける"
  - label: "フォールバックを表示する"
    note: "骨組みを先に見せる"
  - label: "取得後に中身へ差し替わる"
    note: "待っていた部分だけが更新される"
visual:
  kind: timeline
  question: "遅い部分があるとき、画面はどう表示される?"
  duration: 10
  tick: 1
  unit: "時間(模式)"
  tracks:
    - { id: shell, label: "枠・見出し", tone: blue }
    - { id: slow, label: "遅い一覧", tone: amber }
  spans:
    - { id: shellspan, from: 0, to: 10, label: "先に表示される", track: shell, tone: blue }
    - { id: fallback, from: 0, to: 6, label: "フォールバック(骨組み)", track: slow, tone: amber, hidden: true }
    - { id: content, from: 6, to: 10, label: "本物の一覧", track: slow, tone: green, hidden: true }
  events:
    - { id: ready, t: 6, label: "取得完了", track: slow, hidden: true }
  steps:
    - short: "特定"
      playhead: 0
      focus: [shellspan]
      verdict: "見出しは速く、一覧の取得だけが遅いと切り分ける"
    - short: "loading"
      reveal: [fallback]
      focus: [fallback]
      playhead: 1
      verdict: "loading.tsxがあると、待ちの間は骨組みが表示される"
    - short: "Suspense"
      focus: [shellspan, fallback]
      playhead: 2
      verdict: "○ Suspenseで包んだ部分だけが待ち、枠や見出しは先に出る"
    - short: "表示"
      playhead: 4
      verdict: "利用者は画面の形を把握でき、操作できる部分から触れる"
    - short: "差し替え"
      reveal: [content, ready]
      focus: [content, ready]
      playhead: 7
      verdict: "取得が終わると、その部分だけが本物の中身に差し替わる"
  summary: "待つ範囲を切り分け、先に骨組みを見せて後から中身を差し替える。"
tips:
  - "フォールバックは本物と近い高さにすると、差し替え時のレイアウトの跳ねが減る"
  - "速い取得にまで骨組みを出すと、かえってちらつきが目立つことがある"
  - "エラー表示はerror.tsxの担当で、loadingとは役割を分けて考える"
---

## 概要

`loading.tsx` と Suspense は、データ取得を待つ間にフォールバック(骨組み表示)を先に見せる仕組み。Next.jsでは、フォルダに `loading.tsx` を置くとその階層のページ取得中に自動で表示され、Reactの `<Suspense>` で包むと部分ごとに待ち範囲を切り分けられる。

## 仕組み

```tsx
// app/posts/loading.tsx
export default function Loading() {
  return <p>読み込み中...</p>;
}
```

```tsx
// 部分だけを待たせる場合
<Suspense fallback={<p>一覧を読み込み中...</p>}>
  <PostList />
</Suspense>
```

- サーバー側で取得が終わった部分から順に送られ、画面が段階的に埋まる(ストリーミング)
- `loading.tsx` は同じ階層のレイアウトではなく、その下のページと配下が対象。`Suspense` は包んだ部分だけが対象
- エラー時の表示は[error.tsx](/foundations/nextjs-error-handling-basics)が担当する

## つまずきやすい点

- フォールバックと本物で高さが大きく違うと、差し替え時にレイアウトが跳ねる。骨組みの寸法を本物に近づける
- 取得が速い部分にまで骨組みを出すと、一瞬のちらつきがかえって目立つ
- `loading.tsx` を置いた階層より上(親レイアウト)は待ち表示の対象にならない。範囲を意識して置く

## 実装例(コード)

```tsx
import { Suspense } from "react";

export default function Page() {
  return (
    <main>
      <h1>記事一覧</h1>
      <Suspense fallback={<ListSkeleton />}>
        <PostList />
      </Suspense>
    </main>
  );
}
```
