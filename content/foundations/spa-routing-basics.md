---
name: SPAルーティングの基礎
category: Framework
subcategory: Web(Next.js等)
summary: 1枚のHTMLの中でURLと表示を切り替えるSPAの遷移の仕組み。履歴API、戻るボタン、直接アクセス時のサーバー設定を扱う。
operationSteps:
- label: 最初のHTMLを受け取る
  note: サーバーはアプリの土台となるHTMLを返す
- label: ルーターがURLを読む
  note: 現在のパスから、表示すべき画面を決める
- label: リンクを横取りする
  note: クリックを止めて、履歴に新しいURLを積む
- label: 画面だけ差し替える
  note: ページ全体ではなく、表示部分だけが変わる
- label: 戻るボタンに対応する
  note: 履歴の変化を検知して、前の画面に戻す
visual:
  kind: sequence
  question: ページを読み直さずに、URLと画面はどう変わる?
  legend:
  - key: net
    label: 通信
    tone: blue
  - key: local
    label: ブラウザ内
    tone: green
  actors:
  - id: user
    label: 利用者
  - id: browser
    label: ブラウザ(アプリ)
  - id: server
    label: サーバー
  messages:
  - id: m1
    from: browser
    to: server
    label: GET /items/42
    key: net
  - id: m2
    from: server
    to: browser
    label: 土台のHTML+JS
    key: net
  - id: m3
    from: browser
    to: browser
    label: パスから画面を決定
    key: local
  - id: m4
    from: user
    to: browser
    label: リンクをクリック
  - id: m5
    from: browser
    to: browser
    label: 履歴に積み、画面を差し替え
    key: local
  - id: m6
    from: user
    to: browser
    label: 戻るボタンを押す
  steps:
  - send:
    - m1
    - m2
    short: 土台を受け取る
    verdict: ○ 最初に土台のHTMLとJSが届く
  - send:
    - m3
    short: URLを読む
    verdict: ○ パスから表示する画面を決める
  - send:
    - m4
    short: クリック
    verdict: ○ リンクの既定動作を止める
  - send:
    - m5
    short: 差し替える
    verdict: ○ 通信なしでURLと画面が変わる
  - send:
    - m6
    state:
      browser: local
    short: 戻るボタン
    verdict: ○ 履歴の変化を検知して戻す
tips:
- 直接アクセスや再読み込みでも土台が返るようサーバー側を設定する
- 戻る・進むボタンで画面が追随するか、履歴の変化を確認する
- URLに残すべき状態(検索条件など)と、残さない状態を分ける
---

## 概要

SPA(シングルページアプリケーション)では、最初に土台のHTMLとJavaScriptを受け取り、その後はブラウザの中でURLと表示を切り替える。遷移のたびにページ全体を読み直さないため、操作が滑らかになる。

## 仕組み

- ルーターが現在のパスを読み、対応する画面を表示する
- リンクのクリックを横取りし、履歴APIでURLを積んでから画面を差し替える
- 戻る・進むボタンでは履歴の変化を検知し、表示を追随させる
- `/items/42`へ直接アクセスした場合も土台のHTMLが返るよう、サーバー側で受け皿の設定が要る

## 具体例(コード)

```js
// 履歴APIの素の動き(フレームワークはこれを包んでいる)
document.querySelectorAll("a[data-link]").forEach((a) => a.addEventListener("click", (e) => {
  e.preventDefault();
  const path = a.pathname + a.search; // リンク先のパス(例: /items/42)
  history.pushState({}, "", path);
  render(path); // パスに応じた画面を描く
}));

window.addEventListener("popstate", () => {
  render(location.pathname); // 戻る・進むに追随する
});
```

React RouterやVue Routerは、この履歴操作と画面の対応付けをまとめて提供する。開発者が書くのは、パスと画面の対応表が中心になる。

## よくある誤解

- 「URLが変われば必ずサーバーへ行く」— SPA内遷移では通信が起きない。データ取得は別途行う
- 「再読み込みしても同じ画面が出るのは当然」— サーバーがそのパスに土台を返す設定をしていないと404になる
- 「状態は全部URLに入れるべき」— 共有や再読み込みで残したいものだけをURLに載せる

## まとめ

SPAルーティングは、履歴APIでURLを管理し、表示だけを差し替える仕組みである。直接アクセス時のサーバー設定と、戻るボタンへの追随が欠かせない確認点になる。
