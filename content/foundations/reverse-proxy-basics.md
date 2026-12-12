---
name: "リバースプロキシの基礎"
category: IT知識
subcategory: "ネットワーク"
summary: "サーバーの前に立って、クライアントからの通信を受け取り、裏側のサーバーへ振り分ける中継役。"
claim: "リバースプロキシは、サーバーの代わりに通信を受けて、裏のサーバーへ渡す。"
operationSteps:
  - label: "クライアントがプロキシへ接続する"
    note: "クライアントは、裏側のサーバーを知らず、プロキシのアドレスへ接続する"
  - label: "プロキシが通信を受け取る"
    note: "必要なら、ここで暗号化(TLS)を解いたり、認証を確認したりする"
  - label: "適切なサーバーへ振り分ける"
    note: "URLや負荷の状況に応じて、裏側のサーバーを選んで中継する"
  - label: "サーバーが応答を返す"
    note: "裏側のサーバーが処理して、結果をプロキシへ返す"
  - label: "プロキシがクライアントへ返す"
    note: "応答をクライアントへ返し、必要なら保存して次回に再利用する（キャッシュ）"
quiz:
  - question: "リバースプロキシが置かれる位置として近いものはどれか"
    choices:
      - "サーバーの前"
      - "クライアントのアプリの中"
      - "データベースの内部"
    answer: 0
    explanation: "サーバーの前に立って、クライアントからの通信を代わりに受け取る。"
visual:
  kind: sequence
  question: "クライアントは、裏側のサーバーを知らずに、どう応答を受け取る?"
  legend:
    - { key: "net", label: "通信", tone: "blue", mark: "→" }
    - { key: "proxy", label: "プロキシの処理", tone: "amber", mark: "P" }
    - { key: "reply", label: "応答", tone: "green", mark: "R" }
  actors:
    - { id: "client", label: "クライアント" }
    - { id: "proxy", label: "リバースプロキシ", note: "公開された入口" }
    - { id: "a", label: "サーバー A", note: "裏側" }
    - { id: "b", label: "サーバー B", note: "裏側" }
  messages:
    - { id: "conn", from: "client", to: "proxy", label: "リクエスト", note: "裏側のサーバーは知らず、プロキシのアドレスへ接続する", key: "net" }
    - { id: "tls", from: "proxy", to: "proxy", label: "TLS を解く・認証を確認", note: "必要なら、暗号化の終端や認証の確認をここで行う", key: "proxy" }
    - { id: "pick", from: "proxy", to: "proxy", label: "振り分け先を選ぶ", note: "URL や負荷の状況で、A か B かを決める", key: "proxy" }
    - { id: "fwd", from: "proxy", to: "a", label: "中継", note: "本当のクライアントの IP は、X-Forwarded-For などのヘッダーで渡す", key: "net" }
    - { id: "resA", from: "a", to: "proxy", label: "処理して応答", key: "reply" }
    - { id: "cache", from: "proxy", to: "proxy", label: "必要ならキャッシュ", note: "同じ応答を保存して、再利用する", key: "proxy" }
    - { id: "back", from: "proxy", to: "client", label: "応答を返す", note: "裏側のサーバーの存在は、クライアントに見えない", key: "reply" }
  steps:
    - short: "接続"
      send: ["conn"]
      verdict: "クライアントが話しかけるのは、プロキシだけ"
    - short: "受け取る"
      send: ["tls"]
      verdict: "プロキシが通信を受け、暗号化の処理や認証の確認を引き受けられる"
    - short: "振り分け"
      send: ["pick", "fwd"]
      verdict: "URL や負荷に応じて、裏側のサーバーを選んで中継する"
    - short: "サーバーの応答"
      send: ["resA"]
      verdict: "裏側のサーバーが処理して、プロキシへ返す。接続元はプロキシに見える"
    - short: "返す"
      send: ["cache", "back"]
      verdict: "○ 応答をクライアントへ返し、必要なら保存して次回に再利用する（キャッシュ）"
  summary: "リバースプロキシは、サーバーの前に立って通信を受け、裏側のサーバーへ渡す。TLS の終端・負荷分散・キャッシュを担う。止まると全体が止まるので、冗長化も考える。"
tips:
  - 裏側のサーバーのログで接続元が全部プロキシになっていたら、X-Forwarded-Forを受け取る設定か確かめる
  - プロキシが単一障害点にならないよう、止まったときにどうなるかを構成段階で確かめておくとよい
  - TLSの終端をプロキシに任せたら、証明書の更新もプロキシ側で管理されているか確かめる
---

## 概要

**リバースプロキシ**は、Webサーバーなどの前に置かれ、クライアントの代わりに通信を受け取って、裏側のサーバーへ中継する。暗号化の終端、負荷の分散、キャッシュ、裏側のサーバーを隠す、といった役割を持つ。

## 基礎文法

| 役割 | 内容 |
| --- | --- |
| TLSの終端 | 暗号化の処理を、プロキシが引き受ける |
| 負荷分散 | 複数のサーバーへ振り分ける |
| キャッシュ | 同じ応答を保存して、再利用する |

## つまずきやすい点

- リバースプロキシ(サーバー側)と、フォワードプロキシ(クライアント側)は別物。向いている側が違う
- 裏側のサーバーから見ると、接続元がプロキシになる。本当のクライアントのIPは、X-Forwarded-Forなどのヘッダーで受け取る
- プロキシが止まると、全体が止まる。冗長な構成を検討する

## 実装例(コード)

```nginx
server {
  listen 80;
  location / {
    proxy_pass http://127.0.0.1:3000;   # 裏側のサーバーへ中継する
  }
}
```
