---
name: パスキー(WebAuthn)の基礎
category: IT知識
subcategory: セキュリティ
summary: 端末内の秘密鍵で署名してログインする方式。パスワードを送らず、フィッシングにも強い。
operationSteps:
  - label: 登録時に鍵ペアを作る
    note: 秘密鍵は認証器側に残し、公開鍵だけをサーバーへ登録する
  - label: サーバーがチャレンジを送る
    note: 毎回違うランダムな値で、使い回しを防ぐ
  - label: 端末が秘密鍵で署名する
    note: 生体認証やPINで本人の確認をしてから署名する
  - label: サーバーが公開鍵で検証する
    note: 正しければログイン成立。パスワードは流れない
visual:
  kind: sequence
  question: "パスワードを送らずに、本人だとどう確かめる?"
  legend:
    - { key: "challenge", label: "チャレンジ", tone: "amber", mark: "問" }
    - { key: "sign", label: "署名", tone: "violet", mark: "署" }
    - { key: "ok", label: "検証OK", tone: "green", mark: "○" }
  actors:
    - { id: "device", label: "端末", note: "秘密鍵を保管" }
    - { id: "server", label: "サーバー", note: "公開鍵を登録済み" }
  messages:
    - { id: "register", from: "device", to: "server", label: "公開鍵を登録", note: "秘密鍵はサーバーへ送られない", key: "sign" }
    - { id: "chal", from: "server", to: "device", label: "チャレンジ(ランダム値)", key: "challenge" }
    - { id: "bio", from: "device", to: "device", label: "生体認証・PINで確認", key: "sign" }
    - { id: "signed", from: "device", to: "server", label: "署名", note: "オリジン情報も含めて署名する", key: "sign" }
    - { id: "verify", from: "server", to: "server", label: "公開鍵で検証", key: "ok" }
  steps:
    - short: "登録"
      send: ["register"]
      verdict: "鍵ペアを作り、公開鍵だけをサーバーへ。秘密鍵は認証器側に残る(同期型では暗号化されて他端末へ同期される場合がある)"
    - short: "チャレンジ"
      send: ["chal"]
      verdict: "毎回違うランダム値への署名を求めるので、盗んだ署名は使い回せない"
    - short: "署名"
      send: ["bio", "signed"]
      verdict: "生体認証等で本人確認をしてから、秘密鍵で署名する"
    - short: "検証"
      send: ["verify"]
      verdict: "○ 公開鍵で検証できれば本人。偽サイトでは署名対象が違い成立しない"
  summary: "秘密鍵は認証器側、署名で本人確認。パスワード漏えいとフィッシングの両方に強い。"
tips:
  - パスキーはRP ID(通常はドメイン)ごとに鍵が分かれ、オリジンも検証されるため、偽サイトでは署名が成立しない
  - 端末を失った場合の回復手段を、登録時にあわせて用意しておく必要がある
  - サーバー側に保存するのは公開鍵だけなので、漏えいしてもなりすましには使えない
---

## 概要

パスキーは、WebAuthnという標準に基づくパスワードレス認証。端末の中で鍵ペアを作り、ログイン時はサーバーからのチャレンジ(ランダム値)に秘密鍵で署名して本人であることを示す。パスワードそのものを送らないため、漏えいや使い回しの心配がない。

## 仕組み

- 登録: 端末がRP IDごとに鍵ペアを生成し、公開鍵だけをサーバーへ登録する。秘密鍵は認証器側に保管され、同期型パスキーではプラットフォーム経由で暗号化されて同期される場合がある
- ログイン: サーバーが毎回違うチャレンジを送り、端末は、求められれば生体認証やPINで本人確認をしてから署名する
- 署名にはサイトのオリジン情報も含まれるため、偽サイトで署名させても本物のサイトでは検証に失敗する(フィッシング耐性)
- サーバーが保存するのは公開鍵だけ。データベースが漏れても、なりすましの材料にならない

## つまずきやすい点

- 端末を紛失・故障したときの回復手段(別の端末、回復コード等)を用意しないと、アカウントに入れなくなる
- パスキーの同期(クラウド経由で複数端末へ共有)はプラットフォームの仕組みに依存する
- 対応していない古い環境では使えないため、移行期はパスワード等の代替手段と併用する
- 「生体認証の情報がサーバーへ送られる」わけではない。生体認証は端末内で鍵を使う許可に使われる

## 実装例(コード)

ブラウザ側の概念的な流れ(実際のパラメータはサーバーから受け取る):

```javascript
// サーバーからチャレンジ等を受け取り、署名を要求する
const credential = await navigator.credentials.get({
  publicKey: {
    challenge: challengeFromServer,   // サーバー生成のランダム値
    allowCredentials: [{ id: credentialId, type: "public-key" }],
    userVerification: "preferred",    // 可能なら生体認証・PINを使う(必須ならrequired)
  },
});
// credential.response の署名をサーバーへ送り、公開鍵で検証してもらう
```
