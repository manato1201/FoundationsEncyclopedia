---
name: データフェッチングの基礎
category: Framework
subcategory: Web(Next.js等)
masteryBadge: review
summary: Server Component内でasync/awaitを使い、クライアント側のローディングState管理なしにデータを取得できる仕組み(待ち時間の見せ方はloading.tsx/Suspenseで別途決める)。
operationSteps:
  - label: "Server Componentを非同期関数にする"
    note: "コンポーネントを、async関数として書く"
  - label: "キャッシュと再検証を決める"
    note: "fetchを書く時点で決める。Next.js 15以降、fetchは既定ではキャッシュされず、force-cacheやnext.revalidateで明示的に有効化する"
  - label: "fetchやDBでデータを取得する"
    note: "awaitで、サーバー側でデータを取得する"
  - label: "取得したデータで画面を作る"
    note: "取得した値を使って、JSXを作る"
  - label: "HTMLとして返す"
    note: "完成したHTMLが、ブラウザへ送られる。クライアント側のローディングState管理は不要(待ち時間の見せ方はloading.tsx/Suspenseで別途決める)"
visual:
  actors:
    - id: browser
      label: ブラウザ
    - id: server
      label: Server Component
      note: async関数
    - id: source
      label: DB / API / fs
  kind: sequence
  legend:
    - key: wait
      label: 取得中
      mark: 待
      tone: amber
    - key: done
      label: 取得済み
      mark: 済
      tone: green
  messages:
    - from: browser
      id: req
      label: ページを要求
      to: server
    - from: server
      id: cache
      label: fetchのキャッシュ方針を決める
      note: Next.js 15以降、既定はキャッシュなし
      to: server
    - from: server
      id: fetch1
      key: wait
      label: await fetchEntries()
      to: source
    - from: server
      id: fetch2
      key: wait
      label: await fetchUpdates()
      note: Promise.allで並行
      to: source
    - from: source
      id: data
      key: done
      label: entriesとupdates
      to: server
    - from: server
      id: html
      key: done
      label: 完成したHTML
      note: クライアント側のローディングState管理は不要
      to: browser
  question: asyncなServer Componentは、データ取得から表示までどう進む?
  steps:
    - send:
        - req
      short: asyncにする
      verdict: ○ コンポーネント自体をasync関数として書く
    - send:
        - cache
      short: キャッシュ方針
      verdict: △ fetchを書く時点で決める。Next.js 15以降fetchは既定でキャッシュされない。必要ならforce-cacheやnext.revalidateで有効化する
    - send:
        - fetch1
        - fetch2
      short: データ取得
      state:
        source: wait
      verdict: ○ 独立した取得はPromise.allで並行に待つ
    - send:
        - data
      short: 画面を作る
      state:
        server: done
        source: done
      verdict: ○ 取得した値でそのままJSXを作る
    - send:
        - html
      short: HTMLを返す
      state:
        browser: done
      verdict: ○ クライアント側のローディングState管理は不要(待ち時間の見せ方はloading.tsx/Suspenseで別途決める)
  summary:
    columns:
      - 書き方
      - 向く場面
    note: '古く見える場合は静的生成(ビルド時の固定)や明示したキャッシュを疑い、常時最新が必要ならcache: "no-store"等で動的化する'
    rows:
      - cells:
          - ○ クライアント側の管理不要
          - ページの初期表示
        label: Serverでawait
      - cells:
          - △ 状態管理が要る
          - 操作に応じた再取得
        label: ClientでuseEffect等
    title: 取得場所の違い
tips:
  - 独立した取得が2つ以上あれば、直列awaitでなくPromise.allで並行化するとよい
  - データが古いままなら、静的生成の固定や明示キャッシュを疑って確かめる
  - Client側で再取得が要る場面だけuseEffectやSWR等に分けるとよい
---

## 概要

Next.js App Routerでは、[Server Components](/foundations/server-vs-client-components)の中で直接`async`/`await`を使ってデータを取得できる。従来のReactでよく見られた「`useEffect`でフェッチし、ローディング状態をStateで管理する」パターンが不要になり、コンポーネント自体が非同期関数として完結する。取得が遅ければ表示はその分待たされるため、待ち時間の見せ方は`loading.tsx`やSuspenseで別途決める。

## 基礎文法

```tsx
// Server Component内で直接データ取得を行う
export default async function EntryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const entry = foundationsLoader.getDetail(id); // ビルド時にfsから直接読み込む(本図鑑の場合)
  // 外部APIの場合は fetch() をそのままawaitできる
  return <div>{entry?.name}</div>;
}
```

## つまずきやすい点

- Next.js 15以降、サーバー側`fetch`は既定ではData Cacheに保存されない(既定キャッシュはNext.js 14までの挙動)。古いデータが残る主因は、静的レンダリングでビルド時の結果がFull Route Cacheに残ることや、`force-cache`/`next.revalidate`を明示した場合など。常時最新が必要なら`cache: "no-store"`等で動的化する
- 複数の独立したデータ取得を直列に`await`すると、本来並行して取得できるはずのデータが逐次実行になり、ページの表示が遅くなる。[Promiseの基礎](/foundations/javascript-promises-basics)で触れた`Promise.all`のような並行化が重要になる
- Client Component([Server Components](/foundations/server-vs-client-components)参照)の中では、この直接的な`async`コンポーネントの書き方はできない。Client Component側でデータを取得したい場合は、従来通り`useEffect`やライブラリ(SWR、React Query等)を使う必要がある

## 実装例(コード)

```tsx
// 複数のデータ取得を並行化する例
export default async function Page() {
  const [entries, updates] = await Promise.all([
    fetchEntries(),
    fetchUpdates(),
  ]);
  return <div>{/* ... */}</div>;
}
```
