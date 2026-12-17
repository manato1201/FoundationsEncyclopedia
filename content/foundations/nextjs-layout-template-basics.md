---
name: layoutとtemplateの違い(Next.js)
category: Framework
subcategory: Web(Next.js等)
summary: App Routerで共通の枠を作る2つのファイル。layoutは遷移しても状態を保ち、templateは遷移のたびに作り直される。
operationSteps:
  - label: 共通の枠を置く
    note: layout.tsxにヘッダーやナビを書く
  - label: 子ページを表示する
    note: childrenの位置にページが入る
  - label: 別ページへ遷移する
    note: layoutは再描画されず状態が残る
  - label: templateに置き換える
    note: 遷移のたびに新しい実体になる
  - label: 用途で選ぶ
    note: 保持したい枠はlayout、毎回初期化はtemplate
visual:
  kind: tree
  mode: tree
  question: ページ遷移のとき、枠の状態は残るか作り直されるか?
  legend:
    - { key: kept, label: 状態が残る, tone: green, mark: 残 }
    - { key: remade, label: 作り直される, tone: amber, mark: 新 }
    - { key: page, label: ページ本体, tone: blue, mark: 頁 }
  valueLabel: マウント回数
  items:
    - { id: root, label: app/layout.tsx, note: ルートの枠 }
    - { id: dash, label: dashboard/layout.tsx, parent: root }
    - { id: tmpl, label: dashboard/template.tsx, parent: dash }
    - { id: page, label: page.tsx(settings→profile), parent: tmpl }
  steps:
    - short: 枠を置く
      state: { root: kept, dash: kept }
      values: { root: "1回", dash: "1回" }
      focus: [root, dash]
      verdict: layoutが共通の枠になり、childrenに子が入る
    - short: ページ表示
      state: { page: page, tmpl: remade }
      values: { tmpl: "1回", page: settings }
      focus: [page]
      verdict: settingsページが枠の中で表示される
    - short: 遷移
      values: { root: "1回のまま", dash: "1回のまま", page: profile }
      focus: [dash, page]
      verdict: ○ profileへ遷移してもlayoutは作り直されず状態が残る
    - short: template
      values: { tmpl: "2回目(作り直し)" }
      focus: [tmpl]
      verdict: templateは遷移のたびに新しい実体になり、状態が初期化される
    - short: 選択
      focus: [dash, tmpl]
      verdict: 保持したい枠はlayout、毎回初期化したい枠はtemplateを選ぶ
  summary: layoutは保持、templateは作り直し。状態を残すかどうかで選ぶ。
tips:
  - ルートのlayoutにはhtmlとbodyを含める。templateでは不要である
  - 遷移アニメーションや毎回の初期化が要る枠はtemplateが向いている
  - layoutの中でページ固有の状態を持つと、遷移後も残って驚くことがある
---

## 概要

Next.jsのApp Routerでは、複数のページで共通する枠(ヘッダー、サイドバーなど)を `layout.tsx` に書く。子ページは `children` の位置に入り、ページ遷移してもlayout自体は作り直されず、内部の状態が保持される。似た役割の `template.tsx` は、遷移のたびに新しい実体が作られ、状態が初期化される点が違う。

## 基礎文法

```tsx
// app/dashboard/layout.tsx
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <section>
      <nav>ダッシュボードのナビ</nav>
      {children}
    </section>
  );
}
```

`template.tsx` も書き方は同じで、`children` を受け取って枠で包む。違いは振る舞いだけであり、ファイル名で選ぶ。layoutは入れ子にでき、`app/layout.tsx` が最上位の枠として `html` と `body` を含む。

## つまずきやすい点

- layout内の入力欄や開閉状態は、子ページを遷移しても残る。ページごとに初期化したい状態は、ページ側かtemplateに置く
- templateは遷移のたびに作り直されるため、中のeffectも毎回走る。遷移アニメーションの起点や、毎回の初期化処理に向く
- どちらも[App Routerのルーティング](/foundations/nextjs-app-router-basics)の規約ファイルであり、置いたフォルダ以下のページに適用される

## よくある誤解

「templateはlayoutの新しい書き方」ではない。両方とも現役の規約であり、状態を保持するか作り直すかという振る舞いの違いで使い分ける。

## まとめ

共通枠の状態を残したいならlayout、遷移ごとに初期化したいならtemplate。書き方は同じで、選ぶ基準は保持かどうかである。
