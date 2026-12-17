---
name: ハイドレーションの基礎
category: Framework
subcategory: Web(Next.js等)
summary: サーバーが作ったHTMLをブラウザが受け取り、JavaScriptが後からイベントや状態を結び付けて操作可能にする過程。表示と操作可能になる時点がずれる。
operationSteps:
- label: サーバーがHTMLを作る
  note: 中身の入ったHTMLが先に届く
- label: ブラウザが表示する
  note: JavaScriptが無くても、内容は読める状態になる
- label: JavaScriptが届く
  note: アプリのコードが読み込まれる
- label: 結び付けが行われる
  note: 既存のHTMLにイベントや状態が結び付く
- label: 操作できるようになる
  note: クリックなどの操作に反応するようになる
visual:
  kind: zones
  question: 届いたHTMLは、いつ操作できるようになる?
  legend:
  - key: static
    label: 表示のみ
    tone: gray
    mark: 表
  - key: loading
    label: 結び付け中
    tone: amber
    mark: 結
  - key: live
    label: 操作可能
    tone: green
    mark: 操
  zones:
  - id: server
    label: サーバー
    note: HTMLを作る
  - id: browser
    label: ブラウザ
    note: 表示する
  - id: app
    label: アプリ
    note: 操作を受ける
  items:
  - id: html
    label: 中身入りのHTML
  - id: handler
    label: クリック処理
  steps:
  - place:
      html: server
      handler: server
    state:
      html: static
      handler: static
    short: HTMLを作る
    verdict: ○ サーバーで中身入りのHTMLを作る
  - place:
      html: browser
    highlight:
    - html
    short: 表示する
    verdict: ○ JSが無くても内容は読める
  - place:
      handler: browser
    state:
      handler: loading
    highlight:
    - handler
    short: JSが届く
    verdict: △ 表示できても操作はまだ受け付けない
  - state:
      html: loading
    zoneFocus:
    - browser
    short: 結び付け
    verdict: ○ 既存HTMLに処理を結び付ける
  - place:
      html: app
      handler: app
    state:
      html: live
      handler: live
    short: 操作可能
    verdict: ○ クリックに反応するようになる
  summary: 表示できる時点と操作できる時点は別。結び付けが終わって初めて操作に反応する。
tips:
- 表示された時点と操作できる時点は別だと考えて案内する
- サーバーとブラウザで表示が食い違うと結び付けに失敗しやすい
- 時刻や乱数など、両側で値が変わる表示の置き場所に注意する
---

## 概要

**ハイドレーション**は、サーバーが作ったHTMLをブラウザが表示した後、JavaScriptがイベント処理や状態を結び付けて操作可能にする過程である。SSRやSSGで中身入りのHTMLを先に届ける方式で必要になる。

## 仕組み

- サーバー(またはビルド時)が、内容の入ったHTMLを作る
- ブラウザはHTMLを受け取り、JavaScriptの到着前でも内容を表示できる
- JavaScriptが読み込まれると、既存のHTML要素に処理を結び付ける
- 結び付けが終わるまでは、ボタンが見えていても反応しない時間がありうる
- サーバー側の表示とブラウザ側の初回表示が食い違うと、警告や描き直しが起きやすい

## 具体例(コード)

```tsx
// サーバーとブラウザで値が変わりやすい例
export function Clock() {
  // 現在時刻は、サーバーで作る時点とブラウザで結び付ける時点で異なる
  return <p>{new Date().toLocaleTimeString()}</p>;
}
```

このような表示は、結び付け後にブラウザ側で更新する、初期表示では出さない、といった工夫で食い違いを避ける。乱数や利用者の環境に依存する値も同様である。

## よくある誤解

- 「HTMLが表示されれば操作できる」— 結び付けが終わるまでは反応しない場合がある
- 「ハイドレーションはCSRでも起きる」— ブラウザだけで画面を作る場合は、結び付けではなく新規作成になる
- 「食い違いの警告は無視してよい」— 表示のちらつきや、意図しない描き直しの原因になる

## まとめ

ハイドレーションにより、表示の速さと操作の滑らかさを両立できる。表示と操作可能になる時点のずれ、サーバーとブラウザの表示の一致が確認点になる。
