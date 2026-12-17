---
name: 状態管理の基礎(フロントエンド)
category: Framework
subcategory: Web(Next.js等)
summary: 状態を「その画面だけ・アプリ全体・サーバーの写し・URL」の4種類に分けて置き場所を決める考え方。何でも全体ストアに入れないことが要点である。
operationSteps:
- label: 状態を仕分ける
  note: 入力中の文字・テーマ・利用者情報・検索条件を分ける
- label: 画面だけの状態を置く
  note: 入力中の文字はそのコンポーネントに置く
- label: 全体で共有する状態を置く
  note: テーマのように離れた場所で使うものはストアへ
- label: サーバーの写しを分ける
  note: 取得したデータはキャッシュとして扱い、原本と区別する
- label: URLに残す状態を決める
  note: 検索条件など、共有したいものはURLへ
visual:
  kind: zones
  arrows: false
  question: この状態は、どこに置くのが正しい?
  legend:
    - { key: local, label: 画面だけ, tone: blue, mark: 画 }
    - { key: shared, label: 全体で共有, tone: violet, mark: 全 }
    - { key: server, label: サーバーの写し, tone: green, mark: 写 }
    - { key: url, label: URL, tone: amber, mark: U }
  zones:
    - { id: comp, label: コンポーネント, note: その画面だけ使う }
    - { id: store, label: ストア, note: 離れた画面でも共有 }
    - { id: cache, label: データキャッシュ, note: 原本はサーバー側 }
    - { id: addr, label: URL, note: 共有・再読み込みで残る }
  items:
    - { id: input, label: 入力中の文字 }
    - { id: menu, label: メニューの開閉 }
    - { id: hover, label: ホバー中の行 }
    - { id: theme, label: テーマ設定 }
    - { id: lang, label: 言語設定 }
    - { id: font, label: 文字サイズ }
    - { id: profile, label: 利用者情報 }
    - { id: products, label: 商品一覧 }
    - { id: posts, label: 投稿一覧 }
    - { id: query, label: "検索語 ?q=猫" }
    - { id: page, label: "ページ ?page=2" }
    - { id: sort, label: "並び順 ?sort=new" }
  steps:
    - short: 仕分ける
      place: { input: comp, theme: store, profile: cache, query: addr, menu: null, hover: null, lang: null, font: null, products: null, posts: null, page: null, sort: null }
      state: { input: local, theme: shared, profile: server, query: url }
      verdict: ○ 状態ごとに置き場所が違う。まず4種類に仕分ける
    - short: 画面だけ
      place: { menu: comp, hover: comp }
      state: { menu: local, hover: local }
      highlight: [input, menu, hover]
      zoneFocus: [comp]
      verdict: ○ 入力中・開閉・ホバーはその画面だけ。コンポーネントに置く
    - short: 全体で共有
      place: { lang: store, font: store }
      state: { lang: shared, font: shared }
      highlight: [theme, lang, font]
      zoneFocus: [store]
      verdict: ○ テーマ・言語・文字サイズのように離れた場所で使うものはストアへ
    - short: サーバーの写し
      place: { products: cache, posts: cache }
      state: { products: server, posts: server }
      highlight: [profile, products, posts]
      zoneFocus: [cache]
      verdict: △ 利用者情報・商品・投稿の原本はサーバー。古くなる前提で扱う
    - short: URLに残す
      place: { page: addr, sort: addr }
      state: { page: url, sort: url }
      highlight: [query, page, sort]
      zoneFocus: [addr]
      verdict: ○ 検索語・ページ・並び順のように共有したい条件はURLへ載せる
  summary: 画面だけはコンポーネント、全体共有はストア、サーバーの写しはキャッシュ、共有したい条件はURL。何でもストアに入れない。
tips:
- 状態を仕分けてから置き場所を決め、何でもストアに入れない
- サーバーから取得したデータは写しとして扱い、古さの扱いを決める
- 共有や再読み込みで残したい状態はURLに載せる
---

## 概要

フロントエンドの状態は、置き場所によって性質が異なる。「その画面だけの状態」「アプリ全体で共有する状態」「サーバーのデータの写し」「URLに残す状態」の4種類に仕分けると、管理の道具選びがしやすくなる。

## 仕組み

- 画面だけの状態: 入力中の文字、開閉など。コンポーネントのstateに置く
- 全体で共有する状態: テーマ、ログイン中の利用者の表示など。ストアやContextに置く
- サーバーの写し: 一覧や詳細データ。原本はサーバーにあり、古くなる前提でキャッシュとして扱う
- URLの状態: 検索条件、ページ番号など。共有や再読み込みで再現したいものを載せる

## 具体例(コード)

```tsx
// 仕分けの例(Reactの場合)
// 画面だけ: const [text, setText] = useState("");
// 全体共有: テーマ用のストアやContext
// サーバーの写し: データ取得ライブラリのキャッシュ
// URL: const [params, setParams] = useSearchParams(); // React Router等の例(Next.jsのuseSearchParamsは読み取り専用)
```

道具の名前はフレームワークごとに異なるが、仕分けの考え方は共通である。まず「誰が・いつまで・どこまで共有するか」を決めてから置き場所を選ぶ。仕分けは主たる置き場所の目安で、利用者情報のように「サーバーの写しであり全体で共有もする」重なりもある。

## よくある誤解

- 「状態管理ライブラリを入れれば整理できる」— 仕分けが無いまま入れると、置き場所が増えるだけになる
- 「取得したデータも自分の状態として自由に書き換える」— 原本とずれ、再取得で上書きされる。写しとして扱う
- 「URLは遷移のためだけのもの」— 検索条件を載せると、共有リンクや戻るボタンが自然に働く

## まとめ

状態を4種類に仕分けて置き場所を決めることが、状態管理の第一歩である。全体ストアは「本当に全体で共有するもの」だけに絞ると、変更の影響範囲が読みやすくなる。
