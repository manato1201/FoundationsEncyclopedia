---
name: Server ComponentsとClient Componentsの違い
category: Framework
subcategory: Web(Next.js等)
masteryBadge: done
summary: どこで実行され、何ができて何ができないかが異なる2種類のReactコンポーネント。App Routerの前提知識。
operationSteps:
  - label: "コンポーネントの役割を考える"
    note: "データ取得が中心か、操作への反応が中心かを考える"
  - label: "既定はServer Component"
    note: "サーバー側で動き、データの取得や、秘密の値を扱える"
  - label: "操作が必要ならClient Component"
    note: "`\"use client\"` を付けて、状態やイベントを扱う"
  - label: "ClientはJavaScriptがブラウザへ送られる"
    note: "Clientにすると、その分のコードが、ブラウザへ送られる"
  - label: "できるだけServerを使う"
    note: "Clientは、必要な部分に限り、全体を軽く保つ"
visual:
  columns:
    - id: server
      label: Server Component
      tag: 既定
      tone: blue
      units:
        cols: 8
        count: 8
        label: この部品分のJS
    - id: client
      label: Client Component
      tag: '"use client"'
      tone: amber
      units:
        cols: 8
        count: 8
        label: この部品分のJS
  kind: compare
  question: 同じ部品をServerとClientのどちらに置くと、何が変わる?
  steps:
    - cells:
        client:
          lit: 0
          note: 入力・クリック
          text: 操作への反応が中心
        server:
          lit: 0
          note: fs・DB・秘密の値
          text: データ取得が中心
      short: 役割を考える
      verdict: ○ 取得中心か操作中心かで置き場所を決める
    - cells:
        client:
          lit: 0
          text: まだ使わない
        server:
          lit: 0
          mark: good
          note: 結果（HTMLとRSC）を送る
          text: サーバーで実行
      short: 既定はServer
      verdict: ○ 何も書かなければServerで、この部品分のJSは送られない
    - cells:
        client:
          lit: 4
          mark: good
          note: '"use client"を付ける'
          text: useState・onClick可
        server:
          lit: 0
          mark: poor
          note: フックが使えない
          text: useState・onClick不可
      short: 操作はClient
      verdict: △ 状態やイベントが要る部品だけClientにする
    - cells:
        client:
          lit: 8
          mark: fair
          note: import先も巻き込む
          order: row
          text: 部品分のJSを送信
        server:
          lit: 0
          mark: good
          note: HTMLとRSCペイロード
          text: この部品分のJSは0
      short: JSが送られる
      verdict: △ Clientの境界が広いほど送るJSが増える
    - cells:
        client:
          lit: 2
          mark: good
          note: 必要な部分だけ
          text: 検索窓など最小限
        server:
          lit: 0
          mark: good
          note: propsで値を渡す
          text: ページの大半はこちら
      short: Serverを基本に
      verdict: ○ Clientは最小限にし全体を軽く保つ
  summary:
    columns:
      - Server
      - Client
    note: ServerからClientへpropsでデータを渡せる
    rows:
      - cells:
          - ○ 使える
          - × 持ち込むとエラー
        label: fs等のサーバー専用API
      - cells:
          - × 使えない
          - ○ 使える
        label: useState・onClick
      - cells:
          - ○ 送らない
          - △ 部品分を送る
        label: この部品分のJS
    title: できること
tips:
  - '"use client"はページ全体でなく、操作が要る末端の部品だけに付けるとよい'
  - ビルドエラーが出たら、fs等のサーバー専用APIをClientへ持ち込んでいないか確かめる
  - Clientからimportした部品もJSに含まれるため、境界の位置で確かめる
---

## 概要

Next.js App Routerでは、コンポーネントはデフォルトで**Server Component**として扱われる。サーバー側(ビルド時またはリクエスト時)でのみ実行され、その結果(HTMLとRSCペイロード)がブラウザに送られる。この部品自体のJSはクライアントバンドルに入らない。`"use client"`を先頭に書いたファイルは**Client Component**となり、ブラウザ側でも実行される。

## 基礎文法

```tsx
// Server Component(デフォルト)
// このファイルの実行はサーバー側で完結し、この部品のJSはブラウザに送られない
import { foundationsLoader } from "@/lib/content/foundations";

export default function HomePage() {
  const entries = foundationsLoader.getAllMeta(); // fsを使ったビルド時読み込みも可能
  return <FoundationsCatalog entries={entries} featuredId="for-loop-flow" />;
}
```

```tsx
"use client";
// Client Component
// useStateなどのフックやイベントハンドラが使える。ブラウザ側にJSとして送られる
import { useState } from "react";

export function SearchBox() {
  const [query, setQuery] = useState("");
  return <input value={query} onChange={(e) => setQuery(e.target.value)} />;
}
```

## つまずきやすい点

- Server Componentの中では`useState`/`useEffect`のようなフックやイベントハンドラ(`onClick`等)が使えない。「インタラクティブなUIが必要になったら初めてClient Componentに切り替える」という考え方が基本
- `fs`を使ったファイル読み込みのようなNode.js専用APIは、Server Componentでのみ実行できる。Client Componentの中に持ち込むとビルドエラーになる
- Client Componentの中から別のコンポーネントをimportすると、そのコンポーネントも(明示的に`"use client"`を付けていなくても)Client Componentのバンドルに含まれる。「どこにuse clientの境界線を引くか」次第でブラウザへ送られるJSの量が変わる

## 実装例(コード)

```tsx
// Server ComponentからClient Componentへ、propsとしてデータを渡すのは可能
// (逆にClient ComponentからServer Componentへ直接importするのは不可)
export default function Page() {
  const data = getServerOnlyData();
  return <ClientWidget initialData={data} />;
}
```
