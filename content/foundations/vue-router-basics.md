---
name: ルーティングの基礎(Vue Router)
category: Framework
subcategory: Web(Next.js等)
summary: URLと画面(コンポーネント)の対応表を作り、URLの変化に応じて表示を切り替える仕組み。パラメータや遷移の考え方を扱う。
operationSteps:
- label: 対応表を作る
  note: パスとコンポーネントの組を定義する
- label: URLが一致する
  note: /items/42 が /items/:id のパターンに一致する
- label: パラメータを受け取る
  note: id=42 を取り出して画面に渡す
- label: リンクで遷移する
  note: ページ全体を読み直さず、URLと表示が変わる
- label: 表示場所が差し替わる
  note: RouterViewの場所に新しい画面が出る
visual:
  kind: nodes
  question: /items/42 を開くと、どの画面が何を受け取る?
  legend:
    - { key: match, label: 一致した, tone: blue, mark: 合 }
    - { key: param, label: パラメータ, tone: amber, mark: 値 }
  nodes:
    - { id: url, label: URL, col: 0, row: 1, tag: ブラウザ, tone: cyan, outputs: [パス] }
    - { id: table, label: 対応表, col: 1, row: 1, tag: ルーター, tone: violet, inputs: [パス], outputs: [画面, params] }
    - { id: view, label: RouterView, col: 2, row: 1, tag: 表示場所, tone: green, inputs: [画面, params], outputs: [表示] }
  edges:
    - { id: e1, from: url.パス, to: table.パス }
    - { id: e2, from: table.画面, to: view.画面 }
    - { id: e3, from: table.params, to: view.params }
  steps:
    - short: 対応表を作る
      show: [url, table, view]
      connect: [e1, e2, e3]
      values: { table.画面: ItemDetail }
      focus: [table]
      verdict: パスと画面の組を定義する(/items/:id はItemDetail、/ はHome、/login はLogin)
    - short: URLが一致
      flow: [e1]
      values: { url.パス: "/items/42" }
      state: { table: match }
      focus: [url, table]
      verdict: /items/42 が /items/:id のパターンに一致する
    - short: パラメータ
      flow: [e3]
      values: { table.params: "id=42", view.params: "id=42" }
      state: { view: param }
      focus: [view]
      verdict: id=42を取り出して画面に渡す
    - short: リンクで遷移
      flow: [e1, e2, e3]
      values: { view.表示: 差し替え中 }
      focus: [url, view]
      verdict: ページ全体を読み直さず、URLと表示が変わる
    - short: 差し替わる
      flow: [e2, e3]
      values: { view.表示: ItemDetail }
      focus: [view]
      verdict: ○ RouterViewの場所に詳細画面が出る
  summary: URLと画面の対応表が、URLの変化に応じて表示を切り替える。
tips:
- パス定義と画面の対応を1箇所にまとめ、リンクは名前やパスで張る
- パラメータは文字列で届くので、数値として使う前に変換する
- 存在しないパス用の画面(404相当)も対応表に入れておく
---

## 概要

Vue Routerは、URLと画面(コンポーネント)の対応表を作り、URLの変化に応じて表示を切り替える仕組みである。ページ全体を読み直さずに画面が変わる、いわゆるSPAの遷移を担う。

## 仕組み

- パスとコンポーネントの組を定義し、表示場所に`RouterView`を置く
- `/items/:id`のように書くと、`:id`部分がパラメータとして取り出せる
- リンクは通常の`<a>`ではなく`RouterLink`を使うと、全体を読み直さずに遷移する
- パラメータは文字列で届く。数値として使う場合は変換する

## 具体例(コード)

```js
import { createRouter, createWebHistory } from "vue-router";
import Home from "./views/Home.vue";
import ItemDetail from "./views/ItemDetail.vue";
import Login from "./views/Login.vue";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: Home },
    { path: "/items/:id", component: ItemDetail },
    { path: "/login", component: Login },
    { path: "/:pathMatch(.*)*", component: () => import("./views/NotFound.vue") },
  ],
});
```

詳細画面では`useRoute().params.id`で`42`のような文字列を受け取り、データ取得に使う。同じ画面のままパラメータだけ変わる遷移では、コンポーネントが作り直されない場合がある点に注意する。

## よくある誤解

- 「リンクはaタグでよい」— 通常の遷移になり、SPAの状態が失われる場合がある
- 「パラメータは数値で届く」— 文字列である。比較や計算の前に変換する
- 「対応表に無いパスは自動で404になる」— 受け皿のルートを自分で定義する必要がある

## まとめ

URLと画面の対応表を作り、パラメータを受け取って表示を切り替えるのがルーティングの基本である。受け皿のルートまで含めて定義しておくと、想定外のURLにも対応できる。
