---
name: 認証連携の基礎(フロントエンド)
category: Framework
subcategory: Web(Next.js等)
summary: ログイン状態をサーバーが確認し、画面側は結果に応じて表示を切り替える連携の考え方。画面の出し分けは安全対策の代わりにならない。
operationSteps:
- label: ログイン情報を送る
  note: 資格情報をサーバーへ送り、確認してもらう
- label: サーバーが発行する
  note: 確認できたら、セッションなどの証明を返す
- label: 証明を添えて要求する
  note: 以降の要求に証明を自動で添える
- label: サーバーが権限を判定する
  note: 要求ごとに、本人か・権限があるかを確認する
- label: 結果に応じて表示する
  note: 未ログインならログイン画面へ、権限不足なら理由を表示する
visual:
  kind: sequence
  question: ログイン状態は、誰が・どう確認する?
  legend:
  - key: cred
    label: 資格情報・証明
    tone: amber
  - key: check
    label: サーバーの判定
    tone: green
  actors:
  - id: browser
    label: ブラウザ(画面)
  - id: server
    label: サーバー(API)
  messages:
  - id: m1
    from: browser
    to: server
    label: ログイン情報を送信
    key: cred
  - id: m2
    from: server
    to: browser
    label: セッションCookieを発行
    key: cred
  - id: m3
    from: browser
    to: server
    label: Cookie付きでデータを要求
    key: cred
  - id: m4
    from: server
    to: server
    label: 本人と権限を判定
    key: check
  - id: m5
    from: server
    to: browser
    label: データ、または401/403
    key: check
  steps:
  - send:
    - m1
    short: 情報を送る
    verdict: ○ 確認はサーバーに任せる
  - send:
    - m2
    short: 証明を発行
    verdict: ○ 証明の発行もサーバーの仕事
  - send:
    - m3
    short: 証明を添える
    verdict: ○ 以降は自動で添えられる
  - send:
    - m4
    short: 権限を判定
    verdict: ○ 要求ごとにサーバーが判定する
  - send:
    - m5
    short: 結果を表示
    verdict: △ 画面の出し分けは案内であり防御ではない
tips:
- 画面でボタンを隠しても、サーバー側の権限判定は必ず行う
- 未ログイン(401)と権限不足(403)で、表示する案内を分ける
- 証明の保存場所と期限は、漏れた場合の影響を考えて選ぶ
---

## 概要

フロントエンドの認証連携では、ログインの確認と権限の判定はサーバーが行い、画面はその結果に応じて表示を切り替える。画面側でボタンを隠すことは案内であって、安全対策の代わりにはならない。

## 仕組み

- ログイン情報をサーバーへ送り、確認できたらセッションCookieなどの証明を受け取る
- 以降の要求には証明が添えられ、サーバーが本人と権限を判定する
- 未ログインの要求には401、ログイン済みでも権限が無ければ403、といった区別がよく使われる
- 画面側は、401ならログイン画面へ誘導し、403なら権限不足の理由を表示する
- 証明をどこに保存するか(自動送信されるCookieか、スクリプトから読める場所か)で、漏れた場合の影響が変わる

## 具体例(コード)

```js
async function loadProfile() {
  const res = await fetch("/api/profile", { credentials: "same-origin" });
  if (res.status === 401) {
    location.href = "/login"; // 未ログイン: ログイン画面へ
    return null;
  }
  if (res.status === 403) {
    throw new Error("この情報を表示する権限がありません");
  }
  if (!res.ok) throw new Error(`取得に失敗しました(${res.status})`);
  return res.json();
}
```

具体的な方式(セッション、トークン、外部の認証サービスなど)は構成によって異なるが、「判定はサーバー、表示は画面」という役割分担は共通である。

## よくある誤解

- 「管理画面へのリンクを隠せば安全」— URLを直接叩かれれば届く。サーバー側の判定が必須である
- 「ログイン済みなら何でもできる」— 本人確認(認証)と、操作の許可(認可)は別の判定である
- 「証明は長く持つほど便利で安全」— 期限が長いほど、漏れた場合に使える期間も長くなる

## まとめ

認証と認可の判定はサーバーが担い、画面は結果に応じた案内を出す。401と403の区別、証明の保存場所と期限が、連携設計の確認点になる。
