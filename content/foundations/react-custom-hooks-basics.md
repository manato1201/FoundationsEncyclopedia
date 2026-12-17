---
name: カスタムフックの基礎(React)
category: Framework
subcategory: Web(Next.js等)
summary: useStateやuseEffectを組み合わせたロジックを、useで始まる関数に切り出して再利用する方法。状態そのものは共有されない。
operationSteps:
- label: 繰り返しを見つける
  note: 開閉の状態と切り替えが複数箇所に出てくる
- label: useで始まる関数に切る
  note: useToggleとして、状態と操作をまとめる
- label: コンポーネントで呼ぶ
  note: 戻り値を受け取り、表示に使う
- label: 操作で状態が変わる
  note: toggleを呼ぶと開閉が反転し、再描画される
- label: 別の場所でも使う
  note: 同じフックを呼んでも、状態は場所ごとに独立する
visual:
  kind: trace
  language: tsx
  question: 切り出したロジックは、使う場所ごとにどう振る舞う?
  code: |-
    import { useState } from "react";

    function useToggle(initial = false) {
      const [open, setOpen] = useState(initial);
      const toggle = () => setOpen((v) => !v);
      return { open, toggle };
    }

    export function Panel() {
      const { open, toggle } = useToggle();
      return <button onClick={toggle}>{open ? "閉じる" : "開く"}</button>;
    }

    export function OtherPanel() {
      const { open, toggle } = useToggle();
      return <button onClick={toggle}>{open ? "閉じる" : "開く"}</button>;
    }
  panes:
  - vars
  vars:
  - id: open
    label: open
  - id: screen
    label: ボタンの表示
  steps:
  - line: 3
    set:
      open: (まだ無い)
    short: 繰り返しを見つける
    verdict: ○ 開閉ロジックが複数箇所にある
  - line: 3
    set:
      open: (まだ無い)
    short: 関数に切る
    verdict: ○ useToggleを定義する。状態は呼んだときに作られる
  - line: 11
    set:
      open: 'false'
      screen: '"開く"'
    short: 呼んで使う
    verdict: ○ 戻り値を表示に使う
  - line: 5
    set:
      open: 'true'
      screen: '"閉じる"'
    short: 状態が変わる
    verdict: ○ toggleで反転し再描画される
  - line: 15
    set:
      open: 'false(OtherPanel側。Panel側はtrueのまま)'
      screen: '"開く"(OtherPanel側)'
    short: 別の場所でも使う
    verdict: ○ OtherPanelの状態はPanelと独立し、初期値のまま
tips:
- フック名はuseで始め、フックのルールが適用されることを示す
- カスタムフックは状態を共有せず、ロジックだけを共有する
- 戻り値は使う側が読みやすい形(オブジェクトか配列か)で返す
---

## 概要

`useState`や`useEffect`を組み合わせた処理が複数のコンポーネントに現れたら、`use`で始まる関数に切り出せる。これを**カスタムフック**と呼ぶ。共有されるのはロジックであり、状態そのものではない。

## 仕組み

- 名前は`use`で始める。フックのルール(最上位で呼ぶ等)が適用される合図になる
- 中で他のフックを呼べる。戻り値で値と操作を返す
- 呼ぶ場所ごとに状態は独立する。2つのコンポーネントが同じフックを使っても、値は別々に持つ
- 状態を共有したい場合は、親に持ち上げるか、Contextやストアを使う

## 具体例(コード)

```tsx
import { useState } from "react";

function useToggle(initial = false) {
  const [open, setOpen] = useState(initial);
  const toggle = () => setOpen((v) => !v);
  return { open, toggle };
}

export function Panel() {
  const { open, toggle } = useToggle();
  return <button onClick={toggle}>{open ? "閉じる" : "開く"}</button>;
}
```

データ取得の「読み込み中・エラー・結果」の3点セットなども、カスタムフックに切り出すと各画面の記述が短くなる。

## よくある誤解

- 「カスタムフックで状態が共有される」— 共有されるのは手順だけである。状態の共有には別の仕組みが要る
- 「普通の関数と変わらない」— フックを呼べる点と、呼ばれる順序が固定される点が異なる
- 「何でもフック化すべき」— 1箇所でしか使わない処理は、その場に書いた方が読みやすいことが多い

## まとめ

繰り返す状態ロジックは`use`で始まる関数に切り出すと再利用できる。ただし状態は呼ぶ場所ごとに独立するので、共有したい場合は持ち上げやストアと組み合わせる。
