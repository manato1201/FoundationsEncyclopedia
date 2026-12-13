---
name: "動的ルート([slug])の基礎(Next.js)"
category: "Framework"
subcategory: "Web(Next.js等)"
summary: "フォルダ名を[slug]のように書くと、URLの一部をパラメータとして受け取れる仕組み。記事ページのような可変URLを作る。"
operationSteps:
  - label: "[slug]フォルダを作る"
    note: "角括弧でパラメータ名を表す"
  - label: "paramsで値を受け取る"
    note: "URLの該当部分が入る"
  - label: "値でデータを引く"
    note: "見つからなければ404にする"
  - label: "静的生成するなら値を列挙する"
    note: "generateStaticParamsで一覧を返す"
  - label: "リンクから遷移する"
    note: "具体的なURLでアクセスする"
visual:
  kind: tree
  mode: tree
  question: "フォルダ構成は、どんなURLに対応する?"
  valueLabel: "対応するURL"
  legend:
    - { key: fixed, label: "固定パス", tone: blue, mark: "固" }
    - { key: dyn, label: "動的パラメータ", tone: amber, mark: "変" }
  items:
    - { id: app, label: "app/" }
    - { id: posts, label: "posts/", parent: app }
    - { id: slug, label: "[slug]/", parent: posts, tag: "動的" }
    - { id: page, label: "page.tsx", parent: slug }
    - { id: about, label: "about/", parent: app }
    - { id: aboutpage, label: "page.tsx", parent: about }
  steps:
    - short: "作る"
      state: { slug: dyn }
      values: { slug: "/posts/<slug>" }
      focus: [slug]
      verdict: "角括弧のフォルダ名が、URLの可変部分になる"
    - short: "受け取る"
      values: { page: "slug='hello'" }
      focus: [page]
      verdict: "/posts/helloならparamsにslug='hello'が入る"
    - short: "引く"
      focus: [page]
      verdict: "slugで記事を引く。無ければnotFound()で404にする"
    - short: "列挙"
      values: { slug: "hello, world, ..." }
      focus: [slug]
      verdict: "generateStaticParamsで、事前に作るslugの一覧を返す"
    - short: "遷移"
      state: { about: fixed }
      values: { about: "/about" }
      focus: [about, slug]
      verdict: "○ 固定パスの/aboutと、動的な/posts/<slug>は、別の枝として共存できる"
  summary: "[slug]フォルダでURLの一部をパラメータ化し、値ごとにページを作る。"
tips:
  - "paramsはPromiseとして渡る版があるため、awaitしてから使う書き方にそろえる"
  - "存在しないslugはnotFound()で404にし、空のページを返さないようにする"
  - "複数階層を受けたい場合は[...slug]、省略可なら[[...slug]]の形を使う"
---

## 概要

動的ルートは、Next.js App Routerでフォルダ名を `[slug]` のように角括弧で書くことで、URLの一部をパラメータとして受け取る仕組み。ブログ記事や商品ページのように、値ごとにURLが変わるページを1つの `page.tsx` でまかなえる。[App Routerの基礎](/foundations/nextjs-app-router-basics)のファイルベースルーティングの拡張にあたる。

## 仕組み

```tsx
// app/posts/[slug]/page.tsx
export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  return <article>{post.title}</article>;
}
```

- `/posts/hello` へのアクセスでは `slug` に `"hello"` が入る
- `[...slug]` は複数階層(`/docs/a/b/c`)を配列で受け取るキャッチオール
- `[[...slug]]` は階層が無くても一致する任意キャッチオール
- 静的生成したい値の一覧は `generateStaticParams` で返す

## つまずきやすい点

- `params` の受け取り方はNext.jsの版で変わってきた。新しい版ではPromiseとして渡るため、`await` してから使う書き方にそろえる
- 存在しない値でも200で空ページを返すと、検索エンジンや利用者に誤解を与える。`notFound()` で404にする
- 固定フォルダと動的フォルダが同じ階層にある場合、固定パスが優先される

## 実装例(コード)

```tsx
export async function generateStaticParams() {
  const posts = await listPosts();
  return posts.map((post) => ({ slug: post.slug }));
}
```
