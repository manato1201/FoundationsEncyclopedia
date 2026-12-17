---
name: 認証と認可の違い
category: IT知識
subcategory: セキュリティ
summary: 認証は「誰か」を確かめること、認可は「何をしてよいか」を決めること。順番も失敗時の応答も違う。
operationSteps:
  - label: 資格情報を提示する
    note: パスワードやトークンなど、本人である証拠を送る
  - label: 認証で本人を特定する
    note: 証拠が正しければ、利用者IDなどの主体が決まる
  - label: 認可で操作の可否を判定する
    note: ロールや所有関係を見て、その操作を許すか決める
  - label: 失敗の種類で応答を分ける
    note: 未認証は401、権限不足などは403が目安。403は認証の有無によらず返ることもある
visual:
  kind: sequence
  question: ログインできたのに、なぜ削除だけ拒否される?
  legend:
    - { key: cred, label: 資格情報, tone: blue, mark: 認 }
    - { key: ok, label: 許可, tone: green, mark: ○ }
    - { key: ng, label: 拒否, tone: pink, mark: × }
  actors:
    - { id: user, label: 利用者, note: viewerロール }
    - { id: app, label: アプリ, note: 認証と認可を行う }
    - { id: data, label: データ, note: 記事レコード }
  messages:
    - { id: login, from: user, to: app, label: ログイン情報を送る, note: パスワード等, key: cred }
    - { id: who, from: app, to: app, label: 本人を特定, note: 利用者IDとロールが決まる, key: cred }
    - { id: read, from: user, to: app, label: 記事を読む, key: ok }
    - { id: readok, from: app, to: data, label: 読み取りを許可, note: viewerにread権限あり, key: ok }
    - { id: del, from: user, to: app, label: 記事を削除する, key: ng }
    - { id: delng, from: app, to: user, label: 403 Forbidden, note: 本人は分かっているが権限がない, key: ng }
  steps:
    - { short: 提示, send: [login], verdict: まず本人である証拠を提示する。まだ誰かは決まっていない }
    - { short: 認証, send: [who], state: { app: cred }, verdict: ○ 認証で「誰か」が決まる。ここでは操作の可否は決めていない }
    - { short: 認可, send: [read, readok], state: { data: ok }, verdict: ○ 認可で操作ごとに判定する。読む操作はviewerにも許される }
    - { short: 拒否, send: [del, delng], state: { user: ng }, verdict: × 削除は権限不足で403。ログインし直しても解決しない }
  summary: 認証は主体の特定、認可は操作の可否。両方を各リクエストで確認する。
tips:
  - 画面でボタンを隠すだけにせず、サーバー側でも必ず認可を判定する。
  - 他人のIDを指定した取得も認可で止める。所有関係の確認を忘れない。
  - 401と403を使い分けると、利用者も開発者も原因を切り分けやすい。
---

## 概要

**認証(Authentication)**は「相手が誰か」を確かめること、**認可(Authorization)**は「その人が何をしてよいか」を決めること。ログインは認証であり、ログインできたからといって全ての操作が許されるわけではない。管理者だけが削除できる、自分の記事だけ編集できる、といった判定が認可に当たる。

## 仕組み

| 観点 | 認証 | 認可 |
| --- | --- | --- |
| 問い | 誰か | 何をしてよいか |
| 手段の例 | パスワード、パスキー、トークン | ロール、権限、所有関係 |
| 失敗時の応答 | 401 Unauthorized | 403 Forbidden(権限不足など) |
| タイミング | ログイン時や各リクエスト | 操作のたび |

HTTPの401は名前こそUnauthorizedだが、実際は「認証が必要・失敗した」という意味で使われる。403は、認証済みでも権限がない場合などに使われる(認証の有無にかかわらず返ることもある)。

認可の方式には、ロールに権限を束ねるRBAC(例: admin / viewer)や、属性の組み合わせで判定するABAC(例: 部署と時間帯)などがある。まずはロールと所有関係の確認から始めることが多い。

## つまずきやすい点

- よくある誤解: 「ログイン画面を通したから安全」。認証だけでは、一般利用者が管理用APIを直接呼ぶことを止められない。
- 画面側でボタンを非表示にしても、APIを直接呼べば操作できてしまう。認可判定はサーバー側で行う。
- URLのIDを差し替えて他人のデータが見える問題は、認証の失敗ではなく認可(所有関係の確認)の漏れである。

## 実装例(コード)

```python
ROLES = {"admin": {"read", "write", "delete"}, "viewer": {"read"}}

def can(user, action):
    return action in ROLES.get(user["role"], set())

print(can({"role": "viewer"}, "read"))    # True
print(can({"role": "viewer"}, "delete"))  # False -> 403を返す
```

## まとめ

認証で「誰か」を決め、認可で「何をしてよいか」を操作ごとに決める。どちらか一方だけでは不十分で、失敗時の応答(401/403)も分けて考えると設計が明確になる。
