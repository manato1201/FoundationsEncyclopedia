---
name: フォワードプロキシの基礎
category: IT知識
subcategory: ネットワーク
summary: クライアントの代わりに外部へリクエストを送る中継役。社内ネットワークの出口管理やキャッシュに使われる。
operationSteps:
  - label: クライアントがプロキシへ要求する
    note: 接続先ではなく、プロキシに「代わりに取ってきて」と頼む
  - label: プロキシが可否とキャッシュを確かめる
    note: 許可された宛先か、手元に新しいコピーがあるかを見る
  - label: 無ければプロキシが宛先へ取りに行く
    note: 宛先からは、プロキシが接続してきたように見える
  - label: 応答をクライアントへ返す
    note: 必要ならコピーを保存し、次回の要求に使い回す
visual:
  kind: sequence
  question: "社内PCのWebアクセスは、なぜ直接外へ出ないのか?"
  legend:
    - { key: ask, label: "代行の依頼", tone: blue, mark: "?" }
    - { key: check, label: "プロキシの判断", tone: amber, mark: "判" }
    - { key: fetch, label: "代わりに取得", tone: violet, mark: "取" }
    - { key: reply, label: "応答", tone: green, mark: "○" }
  actors:
    - { id: pc, label: "社内PC", note: "クライアント" }
    - { id: proxy, label: "プロキシ", note: "中継役" }
    - { id: site, label: "外部サイト", note: "本来の宛先" }
  messages:
    - { id: req, from: pc, to: proxy, label: "example.com を取ってきて", note: "宛先のURLをプロキシに伝える", key: ask }
    - { id: check, from: proxy, to: proxy, label: "許可とキャッシュを確認", note: "禁止宛先ならここで止める", key: check }
    - { id: fetch, from: proxy, to: site, label: "GET /", note: "サイトにはプロキシのIPから来たように見える", key: fetch }
    - { id: siteReply, from: site, to: proxy, label: "200 OK + 本文", key: reply }
    - { id: deliver, from: proxy, to: pc, label: "本文を渡す", note: "コピーを保存すれば次回は外へ出ずに済む", key: reply }
  steps:
    - short: "プロキシへ依頼"
      send: [req]
      verdict: "PCは外部へ直接つながず、まずプロキシに代行を頼む"
    - short: "可否を確認"
      send: [check]
      state: { proxy: check }
      verdict: "△ 宛先の許可・認証・キャッシュの有無をここで判断できる"
    - short: "代わりに取得"
      send: [fetch, siteReply]
      verdict: "キャッシュに無い分はプロキシが取りに行く。外部サイトが見ている接続元はプロキシであり、個々のPCではない"
    - short: "応答を返す"
      send: [deliver]
      state: { pc: reply }
      verdict: "○ PCは本文を受け取る。保存したコピーは次の要求で再利用できる"
  summary: "フォワードプロキシはクライアント側の代理人。出口を1か所に集めることで、管理・記録・キャッシュができる。"
tips:
  - つながらないときは、プロキシ設定が環境に合っているかと、宛先が許可されているかを分けて確かめる
  - 社内サイトなどプロキシを通すべきでない宛先は、除外リストに入れて直接つなぐ
  - 認証つきプロキシでは、ブラウザ以外のツールにも資格情報の設定が要るか確認する
---

## 概要

フォワードプロキシは、クライアントの代理として外部サーバーへリクエストを送る中継役である。企業や学校のネットワークで、Webアクセスの出口を1か所に集めて管理するために使われることが多い。サーバー側に置く[リバースプロキシ](/foundations/reverse-proxy-basics)とは、守る相手が逆である。

## 仕組み

1. クライアントは宛先サイトではなく、プロキシへ「このURLを取ってきて」と依頼する。平文HTTPでは、リクエスト行に宛先のURL全体が書かれる
2. プロキシは宛先が許可されているか、利用者認証が通っているか、手元のキャッシュに新しいコピーがあるかを確かめる
3. 必要ならプロキシ自身が宛先へ接続して取得する。宛先から見た接続元IPはプロキシのものになる
4. 応答をクライアントへ返し、条件が合えばコピーを保存して次回に使い回す

HTTPSの場合は、クライアントがプロキシへCONNECTという依頼を送り、宛先までのトンネルを作ってもらう。この方式では、暗号化された中身はプロキシにも読めない。組織が中身の検査を行う場合は、専用の証明書を端末に入れたうえで復号する構成になる。

## つまずきやすい点

- よくある誤解: 「プロキシを通せば匿名になる」。社内プロキシはむしろ誰がどこへアクセスしたかを記録する仕組みであり、匿名化が目的ではない
- VPNとは役割が違う。VPNは通信経路そのものを暗号化して別ネットワークへつなぐもので、プロキシは主にWebなどのアプリケーション層の要求を代行する
- ブラウザでは開けるのにコマンドラインツールでは失敗する、という場合は、そのツールにプロキシ設定が渡っていないことが多い。環境変数 `http_proxy` や `https_proxy` を読むツールと読まないツールがある
- プロキシが止まると、その先の全員の外部アクセスが止まる。出口を集める便利さと引き換えに、単一障害点になりやすい

## 実装例(コード)

```bash
# curlでプロキシを指定して取得する
curl -x http://proxy.example.internal:8080 https://example.com/

# 環境変数で指定する(対応ツールが読み取る)
export https_proxy=http://proxy.example.internal:8080
export no_proxy=localhost,127.0.0.1,.example.internal
```

## まとめ

フォワードプロキシはクライアント側の代理人であり、出口の管理・記録・キャッシュを担う。リバースプロキシがサーバーを守るのに対し、こちらは利用者側の通信を束ねる点が違いである。
