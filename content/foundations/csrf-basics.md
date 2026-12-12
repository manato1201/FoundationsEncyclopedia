---
name: CSRF(クロスサイトリクエストフォージェリ)の基礎
category: IT知識
subcategory: セキュリティ
summary: ログイン中のユーザーに、意図しないリクエストを別サイト経由で送信させてしまう攻撃。
operationSteps:
  - label: ユーザーがサイトAにログインする
    note: 認証Cookieがブラウザに保存される
  - label: ユーザーが悪意あるサイトBを開く
    note: 攻撃者が用意した自動送信フォームが仕込まれている
  - label: サイトBがサイトAへリクエストを送信する
    note: ブラウザはサイトAのCookieを自動的に付与して送信してしまう
  - label: サイトAが正当なリクエストと誤認する
    note: CSRFトークンやSameSite Cookieがなければ、本人の意図しない操作が実行される
visual:
  kind: sequence
  question: "本人が頼んでいない送金を、サイト A はなぜ受け付けてしまう?"
  legend:
    - { key: "auth", label: "ログイン・Cookie", tone: "blue", mark: "C" }
    - { key: "has", label: "Cookie あり", tone: "violet", mark: "鍵" }
    - { key: "trap", label: "罠のページ", tone: "amber", mark: "!" }
    - { key: "forged", label: "偽のリクエスト", tone: "pink", mark: "×" }
  actors:
    - { id: "siteA", label: "サイト A", note: "銀行など" }
    - { id: "browser", label: "ブラウザ", note: "ログイン中の本人" }
    - { id: "siteB", label: "サイト B", note: "悪意あるページ" }
  messages:
    - { id: "login", from: "browser", to: "siteA", label: "ログイン", key: "auth" }
    - { id: "cookie", from: "siteA", to: "browser", label: "認証 Cookie を保存", note: "A への送信に自動で付く", key: "auth" }
    - { id: "open", from: "browser", to: "siteB", label: "サイト B を開く", note: "罠と気づかずに開く", key: "trap" }
    - { id: "trap", from: "siteB", to: "browser", label: "自動送信フォーム入りのページ", note: "A へ送るフォームが入っている", key: "trap" }
    - { id: "forged", from: "browser", to: "siteA", label: "POST /transfer(Cookie つき)", note: "A の Cookie を自動で付ける", key: "forged" }
    - { id: "exec", from: "siteA", to: "siteA", label: "本人の依頼と誤認して実行", note: "トークン検証がなく、SameSiteでもCookie送信を止められないと、本人の操作と見分けがつかない", key: "forged" }
  steps:
    - short: "A にログイン"
      send: ["login", "cookie"]
      state: { browser: "has" }
      verdict: "A は、Cookie でログイン中の本人だと判断する"
    - short: "B を開く"
      send: ["open", "trap"]
      verdict: "罠のページを開く。自動送信のフォームが仕込まれている"
    - short: "A へ送信"
      send: ["forged"]
      verdict: "× 偽のリクエストでも、ブラウザは A の Cookie を付けて送る"
    - short: "誤認"
      send: ["exec"]
      verdict: "× A には、本人の操作と見分けがつかない"
  summary: "対策は、フォームごとの CSRF トークンの検証と、SameSite Cookie の属性。データを変える操作は、GET で行わない。"
tips:
  - データを変える操作を一覧にし、GETで実行できるものが残っていないか確かめるとよい。
  - SameSiteを設定しても安心せず、フォームのCSRFトークン検証を併用するとよい。
  - トークンの有無だけでなく、予測不可能な値をサーバー側で検証しているかで確かめる。
---

## 概要

CSRF(Cross-Site Request Forgery)は、あるサイトにログイン中のユーザーを悪意あるページへ誘導し、そのユーザーのブラウザに(本人の意図に反して)ログイン先サイトへのリクエストを送信させる攻撃。ブラウザが自動的に[Cookie](/foundations/cookie-vs-session)を送信する性質を悪用する。

## 基礎文法

攻撃の典型的な流れ:

1. ユーザーが銀行のサイトAにログインし、Cookieがブラウザに保存される
2. ユーザーが悪意あるサイトBを開く
3. サイトBに仕込まれた自動送信フォームが、サイトAへ送金リクエストを送信する
4. ブラウザはサイトAのCookieを自動的に付与してリクエストを送るため、サイトAはこれを「本人からの正当なリクエスト」と誤認する

## つまずきやすい点

- CSRF対策として広く使われる「CSRFトークン」は、フォームごとに予測不可能なランダムな値を埋め込み、サーバー側でその値を検証する仕組み。攻撃者はこのトークンの値を知る手段がないため、偽のリクエストを作れなくなる
- `SameSite`Cookie属性(`Strict`/`Lax`/`None`)を適切に設定することでも、異なるサイトからのCookie送信を制限しCSRFの緩和になる。ただし全てのブラウザ・全ての状況を完全にカバーするわけではなく、他の対策と併用するのが安全
- 本来は副作用を持たないはずのGETで状態変更を実装してしまうと、URLを開かせるだけの単純なCSRFで実行できてしまう。データを変更する操作は必ずPOST等の副作用を伴うメソッドに限定し、GETでは絶対に状態変更を行わない設計が前提になる

## 実装例(コード)

```html
<form method="POST" action="/transfer">
  <input type="hidden" name="csrf_token" value="{{ csrf_token }}" />
  <!-- サーバーはこのトークンがセッションに紐づく正しい値か検証する -->
</form>
```
