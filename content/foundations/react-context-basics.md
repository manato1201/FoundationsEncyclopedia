---
name: "Contextの基礎(React)"
category: "Framework"
subcategory: "Web(Next.js等)"
summary: "propsを何段も中継せずに、木の深い場所へ値を届ける仕組み。テーマやログイン情報のような広く使う値に向く。"
operationSteps:
  - label: "Contextを作る"
    note: "createContextで器を作る"
  - label: "Providerで値を配る"
    note: "配りたい範囲を包む"
  - label: "深い子がuseContextで読む"
    note: "中間のコンポーネントは関与しない"
  - label: "値が変わると読む側が再描画される"
    note: "Providerの値の変化が伝わる"
  - label: "範囲を絞って使う"
    note: "何でも入れると影響範囲が読めなくなる"
visual:
  kind: tree
  mode: tree
  question: "テーマの値は、木のどこからどこへ届く?"
  valueLabel: "テーマ"
  legend:
    - { key: provider, label: "Provider", tone: violet, mark: "配" }
    - { key: consumer, label: "読む側", tone: green, mark: "読" }
    - { key: bypass, label: "中継しない", tone: gray, mark: "—" }
  items:
    - { id: app, label: "App", tag: "Provider" }
    - { id: layout, label: "Layout", parent: app }
    - { id: sidebar, label: "Sidebar", parent: layout }
    - { id: header, label: "Header", parent: layout }
    - { id: toggle, label: "ThemeToggle", parent: header }
  steps:
    - short: "作る"
      focus: [app]
      verdict: "createContextでテーマ用の器を作る"
    - short: "配る"
      state: { app: provider }
      values: { app: "dark" }
      focus: [app]
      verdict: "Providerで包んだ範囲にdarkという値が配られる"
    - short: "読む"
      state: { layout: bypass, header: bypass, toggle: consumer, sidebar: consumer }
      values: { toggle: "dark", sidebar: "dark" }
      focus: [toggle, sidebar]
      verdict: "○ 中間のLayoutやHeaderを経由せず、深い子が直接読める"
    - short: "変化"
      values: { app: "light", toggle: "light", sidebar: "light" }
      focus: [app, toggle, sidebar]
      verdict: "Providerの値が変わると、読んでいる側が再描画される"
    - short: "絞る"
      focus: [app]
      verdict: "△ 配る範囲と値の種類を絞らないと、再描画の範囲が読みにくくなる"
  summary: "Providerから深い子へ直接届ける仕組み。中継のpropsを省ける代わりに範囲の管理が要る。"
tips:
  - "頻繁に変わる値を大きな範囲に配ると、読む側全体が再描画されやすい"
  - "Providerの付け忘れに気づきたい場合は、既定値をnullにして読む側で例外にする形が確実"
  - "親子が近い値の受け渡しはpropsのままの方が、流れを追いやすい"
---

## 概要

Contextは、[props](/foundations/react-props-basics)を何段も中継することなく、コンポーネントの木の深い場所へ値を届ける仕組み。テーマ、表示言語、ログイン中の利用者のように、多くの場所で必要になる値に向く。

## 仕組み

```tsx
import { createContext, useContext } from "react";

const ThemeContext = createContext<"light" | "dark">("light");

function App() {
  return (
    <ThemeContext.Provider value="dark">
      <Layout />
    </ThemeContext.Provider>
  );
}

function ThemeToggle() {
  const theme = useContext(ThemeContext); // "dark"
  return <button>{theme}</button>;
}
```

- `createContext` で器を作り、Providerが値を配る範囲を決める
- 子は `useContext` で、最も近い祖先のProviderの値を読む
- Providerの値が変わると、その値を読んでいるコンポーネントが再描画される

Next.jsのApp Routerでは、Contextを使うコンポーネントはClient Componentになる。ProviderもClient Componentとして切り出すのが定石である。

## つまずきやすい点

- 何でもContextに入れると、値の出所と再描画の範囲が追えなくなる。用途ごとにContextを分け、配る範囲を絞る
- 頻繁に変わる値を大きな範囲に配ると、読む側が広く再描画される
- Providerの外で読むと既定値が返る。意図しない既定値で動いていないか確認する

## 実装例(コード)

```tsx
import { createContext, useMemo, useState } from "react";

// 値と更新関数をセットで配る例
const CountContext = createContext<{ count: number; inc: () => void } | null>(null);

function CounterProvider({ children }: { children: React.ReactNode }) {
  const [count, setCount] = useState(0);
  const value = useMemo(
    () => ({ count, inc: () => setCount((c) => c + 1) }),
    [count],
  );
  return (
    <CountContext.Provider value={value}>
      {children}
    </CountContext.Provider>
  );
}
```
