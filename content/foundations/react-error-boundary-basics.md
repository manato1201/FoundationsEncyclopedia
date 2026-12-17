---
name: Error Boundaryの基礎(React)
category: Framework
subcategory: Web(Next.js等)
summary: 子コンポーネントの描画時エラーを捕まえ、画面全体が白くなる代わりに代替表示を出す仕組み。クラスコンポーネントで実装する。
operationSteps:
  - label: 境界で子を囲む
    note: 守りたい範囲をError Boundaryで包む
  - label: 通常時は子を表示する
    note: エラーが無ければそのまま描画される
  - label: 子で描画エラーが起きる
    note: 例外が境界まで伝わる
  - label: 代替表示に切り替わる
    note: 境界の外側は動き続ける
  - label: 再試行で復帰する
    note: 原因が解消していれば、状態を戻して子を再描画して復帰する
visual:
  kind: tree
  mode: tree
  question: 子でエラーが起きたとき、画面のどこまでが止まる?
  legend:
    - { key: ok, label: 正常に表示, tone: green, mark: ○ }
    - { key: failed, label: エラーで代替表示, tone: pink, mark: × }
    - { key: boundary, label: 境界, tone: blue, mark: 境 }
  valueLabel: 表示
  items:
    - { id: app, label: App, note: 画面全体 }
    - { id: header, label: Header, parent: app }
    - { id: boundary, label: ErrorBoundary, parent: app }
    - { id: chart, label: Chart(子), parent: boundary }
    - { id: footer, label: Footer, parent: app }
  steps:
    - short: 囲む
      state: { boundary: boundary, chart: ok, header: ok, footer: ok }
      values: { chart: 通常表示, header: 通常表示 }
      focus: [boundary]
      verdict: 守りたい範囲だけを境界で囲む
    - short: 通常時
      values: { chart: グラフ表示中 }
      focus: [chart]
      verdict: エラーが無ければ子がそのまま表示される
    - short: エラー発生
      state: { chart: failed }
      values: { chart: 描画で例外 }
      focus: [chart, boundary]
      verdict: 子の描画時例外が境界まで伝わる
    - short: 代替表示
      values: { chart: 代替メッセージ, header: 表示継続, footer: 表示継続 }
      focus: [boundary, header, footer]
      verdict: ○ 境界の中だけ代替表示になり、外側は動き続ける
    - short: 再試行
      state: { chart: ok }
      values: { chart: 再描画して復帰 }
      focus: [chart]
      verdict: 原因が解消していれば、状態をリセットして子を再描画し復帰できる
  summary: 境界で囲んだ範囲だけを代替表示にし、画面全体の停止を防ぐ。
tips:
  - イベントハンドラや非同期処理のエラーは捕まらない。try/catchと使い分ける
  - 境界は画面全体に1つより、部品ごとに置く方が影響範囲を狭くできる
  - Next.jsではerror.tsxがルート単位の境界として働く
---

## 概要

Error Boundaryは、子コンポーネントの描画中に起きた例外を捕まえ、その範囲だけを代替表示(フォールバック)に切り替える仕組みである。境界が無いと、1つの部品のエラーで画面全体が白くなることがある。React標準ではクラスコンポーネントで実装する。Next.jsで自前実装する場合はClient Componentに置く。

## 基礎文法

```tsx
import { Component, type ReactNode } from "react";

class ErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error(error); // 監視サービスへ送るならここ
  }

  render() {
    if (this.state.hasError) {
      return (
        <div>
          <p>表示できませんでした。</p>
          <button onClick={() => this.setState({ hasError: false })}>
            再試行
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
```

使う側では、守りたい範囲を囲むだけである。

```tsx
<>
  <Header />
  <ErrorBoundary>
    <Chart />
  </ErrorBoundary>
  <Footer />
</>
```

## つまずきやすい点

- 捕まえられるのは描画・ライフサイクル中の例外である。クリックなどのイベントハンドラ内や、`setTimeout`・通信の非同期エラーは捕まらないため、そちらは `try/catch` で扱う
- 一度エラー状態になると、状態をリセットするまで代替表示のままになる。再試行ボタンを置く場合は、キーや状態で境界を初期化する。原因が残っていれば再描画で再び例外になり、代替表示に戻る
- Next.jsのApp Routerでは `error.tsx` がルート単位の境界になる。部品単位で細かく守りたい場合は自前の境界と併用する

## よくある誤解

「Error Boundaryを置けばすべてのエラーを処理できる」わけではない。対象は描画時の例外に限られ、非同期やイベントのエラーは別途処理が要る。

## まとめ

境界で囲んだ範囲だけを代替表示にして、画面全体の停止を防ぐ。捕まえられないエラーの種類を把握して使い分ける。
