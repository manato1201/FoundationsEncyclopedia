---
name: JWTの基礎
category: IT知識
subcategory: セキュリティ
summary: 署名つきの小さなデータ。改ざんは検知できるが、中身は暗号化されておらず、誰でも読める。
claim: "JWTの署名は改ざんを見つけるためのもので、中身を隠すものではない。"
operationSteps:
  - label: ログインして、サーバーが認証する
    note: ID・パスワードなどで本人確認を行う
  - label: サーバーがJWTを発行する
    note: "ユーザーの情報(ID・有効期限など)を入れたデータに、署名を付けて返す"
  - label: クライアントがJWTを送る
    note: "以降のリクエストで、JWTを付けて送る(例: Authorizationヘッダー)"
  - label: サーバーが署名を検証する
    note: 署名が正しいか、有効期限が切れていないかを確かめる
  - label: 検証できたら、処理を進める
    note: 改ざんや期限切れは、拒否する
quiz:
  - question: "JWTの中身(ペイロード)について正しい説明はどれか"
    choices:
      - "署名があるので、誰にも読めない"
      - "署名で改ざんは検知できるが、中身は読める。秘密の情報は入れない"
      - "サーバーしか読めない暗号文である"
    answer: 1
    explanation: "ペイロードはBase64URLで符号化されているだけで、暗号化されていない。"
visual:
  kind: sequence
  question: "サーバーは、送られてきた JWT を、なぜ信用できる?"
  legend:
    - { key: "auth", label: "ログイン", tone: "blue", mark: "ID" }
    - { key: "jwt", label: "JWT(署名つき)", tone: "violet", mark: "JWT" }
    - { key: "check", label: "検証", tone: "amber", mark: "?" }
    - { key: "ok", label: "処理を進める", tone: "green", mark: "○" }
  actors:
    - { id: "client", label: "クライアント", note: "ブラウザ・アプリ" }
    - { id: "server", label: "サーバー" }
  messages:
    - { id: "login", from: "client", to: "server", label: "ID・パスワード", key: "auth" }
    - { id: "authn", from: "server", to: "server", label: "本人確認", note: "ID・パスワードなどで確かめる", key: "auth" }
    - { id: "sign", from: "server", to: "server", label: "署名つきの JWT を作る", note: "ユーザー ID・有効期限などのデータに、署名を付ける", key: "jwt" }
    - { id: "issue", from: "server", to: "client", label: "JWT", note: "ヘッダー.ペイロード.署名 の 3 つを、ドットでつないだ文字列", key: "jwt" }
    - { id: "call", from: "client", to: "server", label: "リクエスト + JWT", note: "例: Authorization ヘッダーに付けて送る", key: "jwt" }
    - { id: "verify", from: "server", to: "server", label: "署名と有効期限を検証", note: "正しい鍵で署名を確かめ、期限切れでないかを見る", key: "check" }
    - { id: "ok", from: "server", to: "client", label: "処理して応答", note: "改ざんや期限切れなら、拒否する", key: "ok" }
  steps:
    - short: "ログイン"
      send: ["login", "authn"]
      verdict: "まず、通常の方法で本人確認をする"
    - short: "JWT を発行"
      send: ["sign", "issue"]
      state: { client: "jwt" }
      verdict: "ユーザーの情報に署名を付けて返す。中身は暗号化されていない"
    - short: "JWT を送る"
      send: ["call"]
      verdict: "以降のリクエストに、JWT を付けて送る"
    - short: "検証"
      send: ["verify"]
      verdict: "○ サーバーは、毎回データベースを調べなくても確かめやすい"
    - short: "処理を進める"
      send: ["ok"]
      verdict: "検証できたら処理する。改ざんや期限切れは拒否する"
  summary: "署名は、改ざんを見つけるためのもの。ペイロードは誰でも読めるので、パスワードなどの秘密の情報は入れない。"
tips:
  - ペイロードに入れる項目は、誰でも読める前提で秘密が混ざっていないか確かめるとよい。
  - 有効期限は短くし、盗まれた場合に備えた更新の仕組みも合わせて用意するとよい。
  - 検証では許可するアルゴリズムを明示し、「なし」を受け入れていないかで確かめる。
---

## 概要

JWT(JSON Web Token)は、ユーザーの情報などを入れたデータに**署名**を付けたもの。ログイン後に発行し、以降のリクエストで送ってもらうことで、サーバーが毎回データベースを調べなくても、本人であることを確かめやすくなる。

## 基礎文法

JWTは、ドット(`.`)で区切られた3つの部分からできている。

| 部分 | 内容 |
| --- | --- |
| ヘッダー | 署名のアルゴリズムなど |
| ペイロード | ユーザーID、有効期限(exp)などの情報 |
| 署名 | ヘッダーとペイロードから計算した、改ざん検知用の値 |

## つまずきやすい点

- ペイロードは暗号化されていない。**誰でも読めるので、パスワードなどの秘密の情報は入れない**
- 一度発行したJWTは、有効期限まで有効になりやすい。盗まれたときに備えて、有効期限を短くする、更新の仕組みを用意する、といった対策を考える
- 署名の検証は、サーバーが正しい鍵で必ず行う。「アルゴリズムなし」を受け入れる実装などは危険なので、ライブラリの推奨設定に従う
- 保存場所(ブラウザのどこに置くか)でも、安全性が変わる。用途に合わせて選ぶ

## 実装例(コード)

```python
import jwt  # PyJWT

token = jwt.encode({"sub": "user-1", "exp": 1893456000}, "secret-key", algorithm="HS256")
data = jwt.decode(token, "secret-key", algorithms=["HS256"])  # 署名と期限を検証する
```
