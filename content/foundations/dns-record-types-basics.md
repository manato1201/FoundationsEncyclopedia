---
name: DNSレコードの種類の基礎
category: IT知識
subcategory: ネットワーク
summary: AやMXなど、ドメイン名に紐づく情報の種類ごとに分かれたDNSの登録項目。用途ごとに引くレコードが違う。
operationSteps:
  - label: AレコードでIPv4アドレスを引く
    note: Webサイトへ接続するときの基本
  - label: AAAAレコードでIPv6アドレスを引く
    note: IPv6で接続できる環境ではこちらも候補になる
  - label: CNAMEで別名の行き先を辿る
    note: 別ドメイン名へ読み替えて、そちらを改めて引く
  - label: MXレコードでメールサーバーを知る
    note: 優先度つきで、配送先のホスト名が返る
  - label: TXTレコードで認証情報を読む
    note: SPFやドメイン所有確認など、自由な文字列を置く
visual:
  kind: grid
  question: "example.com配下でも、名前と聞き方で答えはどう変わる?"
  legend:
    - { key: addr, label: アドレス, tone: blue, mark: IP }
    - { key: alias, label: 別名, tone: violet, mark: "→" }
    - { key: mail, label: メール用, tone: amber, mark: M }
    - { key: text, label: 文字列, tone: green, mark: T }
  rows: ["www", "blog", "example.com"]
  cols: ["A", "AAAA", "CNAME", "MX", "TXT"]
  rowLabel: 名前
  colLabel: レコードの種類
  steps:
    - short: A
      cells: { "0,0": addr }
      values: { "0,0": "192.0.2.10" }
      focus: ["0,0"]
      verdict: wwwのAを引くと、接続先のIPv4アドレス192.0.2.10が返る
    - short: AAAA
      cells: { "0,1": addr }
      values: { "0,1": "2001:db8::10" }
      focus: ["0,1"]
      verdict: 同じwwwでもAAAAはIPv6アドレス用。両方登録すれば両対応になる
    - short: CNAME
      cells: { "1,2": alias }
      values: { "1,2": "→ blog.example.net" }
      focus: ["1,2"]
      verdict: blogのCNAMEはアドレスでなく別の名前を返す。その名前を改めて引く
    - short: MX
      cells: { "2,3": mail }
      values: { "2,3": "10 mail" }
      focus: ["2,3"]
      verdict: MXは優先度とホスト名の組(例 10 mail.example.com)。数字が小さいサーバーから配送を試みる
    - short: TXT
      cells: { "2,4": text }
      values: { "2,4": "v=spf1 ..." }
      focus: ["2,4"]
      verdict: TXTは自由な文字列置き場。SPFや所有権確認のトークンが置かれる
  summary: 名前(行)と種類(列)の交点に答えがある。接続先はA/AAAA、別名はCNAME、メールはMX、認証情報はTXT。
tips:
  - レコードを変更する前にTTLを短くしておくと、古い答えがキャッシュに残る時間を縮められる
  - メールが届かないときは、MXの宛先ホスト名自体のAやAAAAが引けるかも合わせて確かめる
  - CNAMEの行き先を変えると、その別名を使う全サービスに影響するので範囲を先に洗い出す
---

## 概要

[DNSの基礎](/foundations/dns-basics)で見た名前解決は、実は「名前」と「種類」の組で問い合わせている。同じ `example.com` でも、Aを聞けばIPv4アドレス、MXを聞けばメールサーバーが返る。この種類ごとの登録項目をDNSレコードと呼ぶ。

## 仕組み

代表的なレコードは次のとおり。図のIPアドレスは文書用の例示アドレスである。

| 種類 | 返すもの | 主な用途 |
| --- | --- | --- |
| A | IPv4アドレス | Webサーバー等への接続 |
| AAAA | IPv6アドレス | IPv6での接続 |
| CNAME | 別のドメイン名 | 別名を本名へ読み替える |
| MX | 優先度とメールサーバーのホスト名 | メール配送先の決定 |
| TXT | 自由な文字列 | SPF・DKIM・所有権確認など |
| NS | そのドメインを管理する権威サーバー | 委任先の案内 |
| SRV | サービスの提供ホストとポート | 特定サービスの接続先 |
| CAA | 証明書を発行してよい認証局 | 不正な証明書発行の抑制 |

各レコードにはTTL(キャッシュしてよい秒数)が付く。問い合わせた側はTTLの間、答えを使い回す。

## つまずきやすい点

- よくある誤解: 「CNAMEはドメインの転送」。CNAMEは名前の読み替えであり、ブラウザのURLは元の名前のまま変わらない。HTTPのリダイレクトとは別物である
- CNAMEを置いた名前には、原則として他の種類のレコードを併記できない。そのため、MXやTXTが必要なドメインの頂点(apex)には通常CNAMEを置けず、AやAAAAを直接書く
- MXの値にIPアドレスは書けない。ホスト名を書き、そのホスト名のAやAAAAが別途必要になる
- TXTに置くSPFやDKIMは、書式が少しでも違うと認証に失敗する。サービスの案内どおりに一字一句写す
- レコードを消しても、TTLの間は古い答えがキャッシュから返り続ける。「消したのにまだ繋がる」は異常ではない

## 実装例(コード)

種類を指定して問い合わせると、返ってくる答えの違いを確認できる。

```bash
dig example.com A
dig example.com AAAA
dig example.com MX
dig example.com TXT
```

## まとめ

DNSレコードは、名前に対して種類ごとに答えを用意する仕組みである。接続先はAとAAAA、別名はCNAME、メールはMX、認証情報はTXTという対応を押さえると、ドメイン設定画面の項目が読めるようになる。
