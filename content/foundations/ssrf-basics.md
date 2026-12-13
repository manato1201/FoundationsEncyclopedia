---
name: SSRF(サーバーサイドリクエストフォージェリ)の基礎
category: IT知識
subcategory: セキュリティ
summary: サーバーに任意のURLへリクエストさせる脆弱性。内部ネットワークへの踏み台にされる。
operationSteps:
  - label: URL入力を受け付ける機能がある
    note: 画像取得・Webhook・リンクプレビュー等が入口
  - label: 攻撃者が内部アドレスを指定する
    note: 外部からは届かない管理画面やメタデータ等を指す
  - label: サーバーが内部へリクエストする
    note: サーバーは内部ネットワークの内側にいるため届いてしまう
  - label: 応答が攻撃者へ漏れる
    note: 内部情報の取得や、内部操作の実行につながる
visual:
  kind: zones
  question: "外部から届かないはずの内部に、なぜ攻撃が届く?"
  legend:
    - { key: attack, label: "攻撃者の指定", tone: amber, mark: "!" }
    - { key: feature, label: "URL取得機能", tone: cyan, mark: "機" }
    - { key: inside, label: "内部の情報", tone: blue, mark: "内" }
    - { key: bad, label: "脆弱な処理", tone: pink, mark: "×" }
    - { key: leak, label: "漏れた応答", tone: violet, mark: "漏" }
  zones:
    - { id: outside, label: "外部", note: "内部へは直接届かない" }
    - { id: server, label: "公開サーバー", note: "遮断の境界の内側にいる" }
    - { id: internal, label: "内部サービス", note: "外部からは遮断" }
  items:
    - { id: attacker, label: "攻撃者" }
    - { id: feature, label: "画像取得・Webhook等" }
    - { id: url, label: "指定された内部URL" }
    - { id: fetch, label: "サーバーからの取得" }
    - { id: svc, label: "管理画面・メタデータ" }
    - { id: resp, label: "内部の応答" }
  steps:
    - short: "URL入力"
      place: { attacker: outside, feature: server, url: server, svc: internal }
      state: { attacker: attack, feature: feature, url: attack, svc: inside }
      highlight: [url, feature]
      verdict: "URLを受け取って取得する機能が入口。攻撃者が内部アドレスを指定する"
    - short: "内部へ到達"
      place: { fetch: internal }
      state: { fetch: bad }
      highlight: [fetch, svc]
      zoneFocus: [internal]
      verdict: "× サーバーは内部ネットワークの内側にいるため、遮断をすり抜けて届く"
    - short: "応答取得"
      place: { resp: server }
      state: { resp: bad }
      highlight: [resp]
      verdict: "内部サービスは「内側からの正規アクセス」とみなして応答してしまう"
    - short: "情報漏えい"
      place: { resp: outside }
      state: { resp: leak }
      highlight: [resp, attacker]
      verdict: "× 応答が攻撃者へ渡り、内部情報の取得や操作につながる"
  summary: "サーバーを踏み台に内部へ届かせる攻撃。宛先の許可リストと内部アドレス遮断で防ぐ。"
tips:
  - 取得先URLは許可リスト方式で制限し、内部アドレス帯への接続を明示的に遮断する
  - リダイレクト先も検証しないと、外部URL経由で内部へ誘導される抜け道になる
  - クラウドのメタデータサービスへの到達可否は、SSRF対策の重点確認項目になる
---

## 概要

SSRF(Server-Side Request Forgery)は、サーバーに攻撃者の指定したURLへリクエストさせる脆弱性。画像URLの取得、Webhook送信、リンクプレビューのような「URLを受け取ってサーバーが取りに行く」機能が入口になる。サーバーは内部ネットワークの内側にいるため、外部から遮断された内部サービスへ届いてしまう。

## 仕組み

- 攻撃者は取得先URLとして、内部の管理画面やクラウドのメタデータサービス等のアドレスを指定する
- サーバーは検証なしにそのURLへリクエストし、応答を攻撃者へ返す、あるいは処理に使う
- 内部サービス側は「内側からのアクセス」として信頼してしまうことが多い
- 結果として内部情報の漏えい、内部APIの操作、さらなる侵入の足がかりになる

## つまずきやすい点

- 「外部から内部は遮断してあるから安全」という前提が崩れる。踏み台は公開サーバー自身
- 文字列チェックだけでは抜け道が多い。リダイレクト、DNSの名前解決結果、URL表記のゆれまで含めて検証が必要
- 応答を返さない機能でも、到達の有無や応答時間から内部の様子を推測されることがある
- 対策は許可リスト方式が基本。宛先ホストを限定し、内部アドレス帯への接続を遮断する

## 実装例(コード)

```python
from urllib.parse import urlparse
import ipaddress, socket

ALLOWED_HOSTS = {"images.example.com"}

def is_safe_url(url: str) -> bool:
    p = urlparse(url)
    if p.scheme not in ("http", "https"):
        return False
    if p.hostname not in ALLOWED_HOSTS:
        return False
    # 名前解決した先が内部アドレスでないことも確かめる
    # (is_privateだけでは100.64.0.0/10のような共有アドレス帯を拾えない)
    try:
        infos = socket.getaddrinfo(p.hostname, None)
    except socket.gaierror:
        return False
    for info in infos:
        ip = ipaddress.ip_address(info[4][0])
        if not ip.is_global or ip.is_multicast:
            return False
    return True
```

あわせて、リダイレクトを追う場合は遷移先でも同じ検証を行う。上の検証だけでは、検証後に名前解決結果が変わるDNSリバインディングを防げない。実際の取得では検証済みIPへ接続するか、出口プロキシ等で宛先を固定する。ポートも許可範囲に限る。
