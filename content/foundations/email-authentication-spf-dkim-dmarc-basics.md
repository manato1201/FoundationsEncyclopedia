---
name: メール認証(SPF・DKIM・DMARC)の基礎
category: IT知識
subcategory: セキュリティ
summary: 送信ドメインのなりすましを減らす3つの仕組み。SPFは送信元、DKIMは署名、DMARCは方針と報告。
operationSteps:
  - label: SPFで送信元を宣言する
    note: DNSに、このドメインから送ってよいサーバーを書く
  - label: DKIMでメールに署名する
    note: 送信側が秘密鍵で署名し、公開鍵をDNSに置く
  - label: 受信側が両方を検証する
    note: 送信元IPと署名が、宣言や公開鍵と合うか確かめる
  - label: DMARCで失敗時の扱いを決める
    note: 隔離や拒否の方針と、レポートの送り先を宣言する
visual:
  kind: sequence
  question: なりすましメールは、どこで見分けられる?
  legend:
    - { key: dns, label: DNSの宣言, tone: blue, mark: 宣 }
    - { key: sign, label: 署名, tone: violet, mark: 署 }
    - { key: ok, label: 検証成功, tone: green, mark: ○ }
    - { key: ng, label: 方針で処理, tone: pink, mark: × }
  actors:
    - { id: sender, label: 送信サーバー, note: 正規の送信元 }
    - { id: dns, label: DNS, note: SPF・公開鍵・DMARC }
    - { id: receiver, label: 受信サーバー, note: 検証する側 }
  messages:
    - { id: spf, from: sender, to: dns, label: SPFレコードを公開, note: 送ってよいサーバーの一覧, key: dns }
    - { id: mail, from: sender, to: receiver, label: DKIM署名付きメール, note: 本文とヘッダーへの署名を添える, key: sign }
    - { id: lookup, from: receiver, to: dns, label: SPFと公開鍵を引く, key: dns }
    - { id: verify, from: receiver, to: receiver, label: 送信元と署名を検証, note: SPFかDKIMのどちらかがFromと整合すればDMARC合格になる, key: ok }
    - { id: dmarc, from: receiver, to: dns, label: DMARC方針を引く, note: 失敗時に隔離・拒否するか, key: ng }
    - { id: report, from: receiver, to: sender, label: 集計レポート(rua宛), note: 送信サーバーではなく、ruaで指定されたドメイン所有者の宛先へ送られる, key: ng }
  steps:
    - { short: SPF宣言, send: [spf], state: { dns: dns }, verdict: まずDNSに「このドメインから送ってよいサーバー」を宣言する }
    - { short: DKIM署名, send: [mail], state: { sender: sign }, verdict: メールには秘密鍵による署名が付き、署名対象のヘッダーや本文を書き換えると合わなくなる }
    - { short: 検証, send: [lookup, verify], state: { receiver: ok }, verdict: ○ 受信側は送信元IPと署名を、DNSの宣言と公開鍵で確かめる }
    - { short: DMARC, send: [dmarc, report], verdict: × 検証に失敗したメールの扱いをDMARCの方針で決め、レポートで状況を把握する }
  summary: SPFは送信元、DKIMは署名、DMARCは失敗時の方針と報告。
tips:
  - まずDMARCを監視のみで始め、レポートで正規の送信元を洗い出す。
  - 送信サービスを増やしたら、SPFとDKIMの設定漏れがないか確認する。
  - SPFレコードは長くなりがち。不要な送信元の記載は定期的に消す。
---

## 概要

メールの送信者表示(From)は、仕組み上は偽装しやすい。SPF・DKIM・DMARCは、ドメイン所有者がDNSに宣言を置き、受信側がそれと照らして「本当にそのドメインから送られたか」を確かめるための3点セットである。

## 仕組み

| 仕組み | 確かめること | 置き場所 |
| --- | --- | --- |
| SPF | 送信元サーバーが許可されたものか | DNSのTXTレコード |
| DKIM | 署名が正しく、内容が改ざんされていないか | 署名はメール、公開鍵はDNS |
| DMARC | SPF/DKIMの結果とFromドメインの整合、失敗時の方針 | DNSのTXTレコード |

DMARCの方針には、監視のみ(none)、隔離(quarantine)、拒否(reject)がある。いきなり拒否にすると、正規のメールまで止まる恐れがあるため、監視から始めてレポートを見ながら強める進め方が一般的である。

## つまずきやすい点

- よくある誤解: 「SPFを設定すればなりすましは防げる」。SPFが見るのは主に送信元であり、表示されるFromとの整合はDMARCが担う。3つをそろえて初めて効く。
- メーリングリストや転送を経由すると、SPFの送信元が変わったり本文が書き換わってDKIM署名が合わなくなったりすることがある。
- 外部の配信サービスを使う場合、そのサービス用のSPF記載やDKIM設定を忘れると、自社の正規メールが失敗扱いになる。

## 実装例(コード)

```dns
; SPF: このドメインから送ってよいサーバーの宣言(例)
example.com.        IN TXT "v=spf1 include:_spf.example.net -all"

; DMARC: 失敗時の方針とレポート送り先(例。まずは監視のみ)
_dmarc.example.com. IN TXT "v=DMARC1; p=none; rua=mailto:dmarc@example.com"
```

DKIMの公開鍵も、セレクタ名の下にTXTレコードとして公開する。

## まとめ

SPFで送信元を宣言し、DKIMで署名し、DMARCで失敗時の扱いと報告を決める。監視から始めて段階的に強めるのが安全な導入手順である。
