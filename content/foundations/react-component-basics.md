---
name: コンポーネントの基礎(React)
category: Framework
subcategory: Web(Next.js等)
summary: 画面を部品(コンポーネント)に分け、組み合わせて作る考え方。部品は入力を受け取り、見た目を返す関数として書く。
operationSteps:
- label: 画面を部品に分ける
  note: ヘッダー・一覧・行のように、意味のまとまりで分ける
- label: 部品を組み合わせる
  note: 親コンポーネントの中に子コンポーネントを置く
- label: 値を渡して表示する
  note: 同じ部品でも、渡す値が違えば違う表示になる
- label: 一部だけ変わる
  note: 表示の差分は変わった部品の範囲に絞られる(親や兄弟の関数が呼び直されることはある)
- label: 部品を使い回す
  note: 同じ行部品を並べれば、一覧が作れる
visual:
  kind: tree
  mode: tree
  question: 画面は、どの部品の組み合わせでできている?
  valueLabel: 表示
  legend:
  - key: active
    label: 描画中
    tone: blue
  - key: changed
    label: 値が変わった
    tone: amber
  items:
  - id: app
    label: App
    tag: ROOT
  - id: header
    label: Header
    parent: app
    hidden: true
  - id: list
    label: ItemList
    parent: app
    hidden: true
  - id: itemA
    label: ItemRow
    parent: list
    hidden: true
  - id: itemB
    label: ItemRow
    parent: list
    hidden: true
  steps:
  - reveal:
    - app
    state:
      app: active
    values:
      app: 画面全体
    focus:
    - app
    short: 分ける
    verdict: ○ まず画面全体を1つの部品として見る
  - reveal:
    - header
    - list
    state:
      header: active
      list: active
    focus:
    - header
    - list
    short: 組み合わせる
    verdict: ○ 親の中に子を置いて木を作る
  - reveal:
    - itemA
    - itemB
    values:
      itemA: りんご
      itemB: みかん
    state:
      itemA: active
      itemB: active
    short: 値を渡す
    verdict: ○ 同じ部品でも渡す値で表示が変わる
  - state:
      itemA: changed
    values:
      itemA: りんご(売切)
    focus:
    - itemA
    short: 一部が変わる
    verdict: ○ 変わったのは行1つ分の表示だけ
  - run:
    - app
    - header
    - list
    - itemA
    - itemB
    short: 使い回す
    verdict: ○ 部品を並べるだけで一覧になる
tips:
- 部品名は大文字で始め、HTMLタグと区別できるようにする
- 1つの部品に役割を詰め込みすぎず、意味のまとまりで分ける
- 部品の中で外部の値を直接書き換えず、入力から表示を作る
---

## 概要

Reactでは画面を**コンポーネント**という部品に分けて作る。コンポーネントは、入力(props)を受け取り、画面の記述(JSX)を返す関数として書くのが基本形である。大きな画面も、ヘッダー・一覧・行といった小さな部品の組み合わせで表せる。

## 仕組み

- コンポーネント名は大文字で始める。小文字はHTMLタグとして扱われる
- 親コンポーネントが子コンポーネントを置き、木構造になる
- 同じコンポーネントを複数置いても、それぞれ独立した表示・状態を持つ
- JSXはHTMLに似た記法だが、実体はJavaScriptの式である。`class`ではなく`className`と書くなど、属性名が一部異なる

## 具体例(コード)

```tsx
type ItemRowProps = { name: string; soldOut?: boolean };

function ItemRow({ name, soldOut = false }: ItemRowProps) {
  return <li>{name}{soldOut ? "(売切)" : ""}</li>;
}

export function ItemList() {
  return (
    <ul>
      <ItemRow name="りんご" soldOut />
      <ItemRow name="みかん" />
    </ul>
  );
}
```

`ItemRow`は「名前と売切かどうか」だけを受け取り、行の表示に専念する。データの取得や並び替えは親の仕事にすると、部品を別の画面でも使い回しやすい。

## よくある誤解

- 「コンポーネントはクラスで書くもの」— 現在の書き方の主流は関数であり、状態や副作用はフックで扱う
- 「細かく分けるほどよい」— 分けすぎると値の受け渡しが増えて読みにくくなる。意味のまとまりが目安である
- 「JSXはHTMLそのもの」— 式を`{}`で埋め込めるなど、JavaScriptとして評価される

## まとめ

画面を部品に分け、親が子を組み合わせるのがReactの基本である。部品は入力から表示を作ることに専念させると、再利用と修正がしやすくなる。
