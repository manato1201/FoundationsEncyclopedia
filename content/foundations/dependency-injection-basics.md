---
name: "依存性の注入(DI)の基礎"
category: IT知識
subcategory: "ソフトウェア工学・開発プロセス"
summary: "クラスが使う部品を、自分で作らず外から渡してもらうことで、差し替えやテストをしやすくする。"
claim: "使う部品は、自分で作らず、外から渡してもらう。"
operationSteps:
  - label: "依存を見つける"
    note: "クラスの中で、ほかのクラスを直接作っている箇所(new など)を探す"
  - label: "インターフェースを決める"
    note: "部品に求める動き(メソッド)を、インターフェースとして定める"
  - label: "コンストラクタで受け取る"
    note: "クラスは、部品を自分で作らず、外から引数で受け取る"
  - label: "組み立てる場所で渡す"
    note: "アプリの起動部分などで、本物の部品を作って、渡す"
  - label: "テストでは偽物を渡す"
    note: "テストでは、本物の代わりに、動きを確かめられる偽物(モック)を渡す"
quiz:
  - question: "依存性の注入の利点として近いものはどれか"
    choices:
      - "部品を差し替えやすく、テストしやすくなる"
      - "コードが必ず短くなる"
      - "実行が必ず速くなる"
    answer: 0
    explanation: "本物の部品の代わりに、偽物を渡してテストできる。"
visual:
  kind: graph
  question: メール送信部品は、誰が作って誰に渡す?
  legend:
    - key: svc
      label: 使う側
      tone: blue
      mark: 注
    - key: bad
      label: 中で直接作る(固定)
      tone: pink
      mark: ×
    - key: iface
      label: インターフェース
      tone: amber
      mark: 口
    - key: real
      label: 本物の部品
      tone: green
      mark: 本
    - key: fake
      label: 偽物(モック)
      tone: violet
      mark: 偽
  directed: true
  nodes:
    - id: service
      label: 注文処理
      x: 50
      'y': 20
    - id: real
      label: 本物メール
      x: 85
      'y': 75
    - id: iface
      label: 送信の口
      x: 50
      'y': 55
      hidden: true
    - id: boot
      label: 起動部
      x: 15
      'y': 75
      hidden: true
    - id: fake
      label: 偽メール
      x: 85
      'y': 20
      hidden: true
  edges:
    - from: service
      to: real
    - from: service
      to: iface
      hidden: true
    - from: boot
      to: real
      hidden: true
    - from: boot
      to: service
      hidden: true
    - from: fake
      to: service
      hidden: true
  steps:
    - short: 依存を見つける
      nodes:
        service: svc
        real: real
      edges:
        service>real: bad
      focus:
        - service
        - real
      verdict: × 注文処理が中で本物メールを直接作ると、差し替えられない
    - short: 口を決める
      nodes:
        iface: iface
      edges:
        service>iface: iface
      focus:
        - iface
      verdict: 送信に求める動きをインターフェースとして定める
    - short: 受け取る
      nodes:
        service: svc
      edges:
        service>iface: iface
        service>real: svc
      notes:
        service: 引数で受け取る
      verdict: 注文処理は部品を作らず、コンストラクタで外から受け取る
    - short: 組み立てる
      nodes:
        boot: iface
        real: real
      edges:
        boot>real: real
        boot>service: real
      focus:
        - boot
      verdict: ○ 起動部が本物メールを作って渡す。本番はこれで動く
    - short: 偽物を渡す
      nodes:
        fake: fake
      edges:
        fake>service: fake
      focus:
        - fake
      verdict: ○ テストでは偽メールを渡し、実際に送らずに動きを確かめる
  summary: 使う部品は中で作らず外から渡す。本番は本物を、テストは偽物を渡せる。
tips:
  - DIコンテナがなくても、コンストラクタで渡すだけで差し替え可能になる
  - 何でもインターフェースにせず、差し替える必要がある部分に絞ると複雑にならない
  - 引数が増えすぎたら、クラスの責務が多すぎないか分割を検討するとよい
---

## 概要

**依存性の注入**(Dependency Injection)は、クラスが使う部品(依存)を、クラスの中で作らず、**外から渡してもらう**設計。部品の差し替えやテストがしやすくなり、クラスどうしの結びつきが弱くなる。

## 基礎文法

| 書き方 | 特徴 |
| --- | --- |
| 中で作る | 具体的な部品に固定される。テストしにくい |
| 外から渡す(DI) | 差し替えやすい。テストしやすい |

## つまずきやすい点

- フレームワークのDIコンテナを使わなくても、コンストラクタで渡すだけでDIになる
- 何でもインターフェースにすると、複雑になる。差し替える必要がある部分に絞る
- 依存が多すぎるクラスは、責務が多すぎるサイン。分割を検討する

## 実装例(コード)

```python
class OrderService:
    def __init__(self, mailer):   # 外から受け取る
        self.mailer = mailer

    def complete(self, order):
        self.mailer.send(order.email, "ご注文ありがとうございます")

service = OrderService(RealMailer())      # 本番
# テストでは FakeMailer() を渡す
```
