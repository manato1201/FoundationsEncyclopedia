---
name: Parallel Routesの基礎(Next.js)
category: Framework
subcategory: Web(Next.js等)
summary: "@で始まるスロットフォルダを使い、1つの画面に複数のページ領域を並行して表示する仕組み。ダッシュボードの複数パネルなどに使う。"
operationSteps:
  - label: スロットフォルダを作る
    note: "@teamや@analyticsのように@で始める"
  - label: layoutで受け取る
    note: スロット名がpropsとして渡る
  - label: 並べて表示する
    note: 1画面に複数領域が同時に描かれる
  - label: 片方だけ遷移する
    note: 同じURLに対して、スロットごとに表示状態を保持できる
  - label: defaultを用意する
    note: 対応ページが無いときの表示を決める
visual:
  kind: tree
  mode: tree
  question: 1つの画面の中に、複数のページ領域はどう並ぶ?
  legend:
    - { key: slot, label: スロット領域, tone: cyan, mark: 枠 }
    - { key: active, label: 表示中・遷移した領域, tone: green, mark: ○ }
    - { key: fallback, label: default表示, tone: amber, mark: 代 }
  valueLabel: 表示内容
  items:
    - { id: layout, label: dashboard/layout.tsx, note: propsで受け取る }
    - { id: children, label: children(通常のページ), parent: layout }
    - { id: team, label: "@team/page.tsx", parent: layout }
    - { id: analytics, label: "@analytics/page.tsx", parent: layout }
    - { id: def, label: "@analytics/default.tsx", parent: layout, hidden: true }
  steps:
    - short: スロット作成
      state: { team: slot, analytics: slot, children: slot }
      values: { team: "@team", analytics: "@analytics" }
      focus: [team, analytics]
      verdict: "@で始まるフォルダが、名前付きの表示領域になる"
    - short: 受け取る
      focus: [layout]
      values: { layout: "props: children, team, analytics" }
      verdict: layoutはスロット名と同じpropsで各領域を受け取る
    - short: 並べて表示
      state: { team: active, analytics: active, children: active }
      values: { children: 概要, team: メンバー一覧, analytics: グラフ }
      focus: [children, team, analytics]
      verdict: ○ 3つの領域が1画面に同時に表示される
    - short: 片方遷移
      values: { team: メンバー詳細へ遷移, analytics: グラフのまま }
      focus: [team]
      verdict: ソフトナビゲーションでは対応スロットだけ更新され、他の領域の表示が保持されることがある
    - short: default
      reveal: [def]
      state: { def: fallback }
      values: { analytics: 対応が無いときはdefault }
      focus: [def]
      verdict: △ 直接アクセス時など対応ページが無い場合に備えdefaultを用意する
  summary: "@スロットで画面を分割し、同じURLに対して領域ごとに表示状態を保持できる。"
tips:
  - スロット名はURLには現れない。フォルダ名の@は領域の名前付けである
  - 直接アクセスや再読み込みで対応が無いスロットにはdefault.tsxが要る
  - 領域ごとにloadingやerrorを置けるため、読み込み状態も分けて扱える
---

## 概要

Parallel Routesは、Next.jsのApp Routerで1つの画面に複数のページ領域を並行表示する仕組みである。`@team` のように `@` で始まるフォルダ(スロット)を作ると、その中身がlayoutへ名前付きのpropsとして渡され、ダッシュボードの複数パネルや、モーダルと背景のような構成に使える。

## 基礎文法

```text
app/dashboard/
  layout.tsx
  page.tsx            childrenとして表示される
  @team/page.tsx      teamスロット
  @analytics/page.tsx analyticsスロット
  @analytics/default.tsx
```

```tsx
// app/dashboard/layout.tsx
export default function DashboardLayout({
  children,
  team,
  analytics,
}: {
  children: React.ReactNode;
  team: React.ReactNode;
  analytics: React.ReactNode;
}) {
  return (
    <main>
      <section>{children}</section>
      <section>{team}</section>
      <section>{analytics}</section>
    </main>
  );
}
```

スロット名はURLには現れない。画面遷移(ソフトナビゲーション)では、対応するスロットだけが更新され、他のスロットの表示が保持されることがある。領域ごとに `loading.tsx` を置くこともできる。ただしURLは画面全体で1つであり、直接アクセスや再読み込みでは各スロットに対応ページが要る。

## つまずきやすい点

- 再読み込みや直接アクセスでは、現在のURLに対応するページがスロット内に無い場合がある。そのときの表示として `default.tsx` を用意しておく
- スロットを増やすほど、URLと各領域の組み合わせが複雑になる。領域ごとに表示状態を保持したい場合に使う
- 単に部品を並べるだけなら通常のコンポーネント分割で足りる。Parallel Routesは、同じURLに対して領域ごとに表示状態を保持したい場合の道具である

## よくある誤解

「@teamはURLの/teamに対応する」わけではない。`@` で始まるフォルダ名はURLに含まれず、表示領域の名前としてだけ使われる。

## まとめ

`@` スロットで画面を領域に分け、layoutのpropsで並べる。対応が無い場合の `default.tsx` まで用意するのが型である。
