---
name: URLの構造とパーセントエンコーディング
category: IT知識
subcategory: Webの基礎
summary: URLはスキーム・ホスト・ポート・パス・クエリ・フラグメントに分かれ、使えない文字は%XXの形に符号化して運ぶ。
operationSteps:
  - label: URL全体を受け取る
    note: "例: https://example.com:8443/search?q=日本#top"
  - label: スキームとホストを切り分ける
    note: httpsが方式、example.comが接続先、8443がポート
  - label: パスとクエリを切り分ける
    note: /searchが資源の場所、?以降が条件の受け渡し
  - label: フラグメントはブラウザ内で使う
    note: #topはページ内の位置で、サーバーへは送られない
visual:
  kind: zones
  question: "1本のURLは、どの部分に分かれて使われる?"
  legend:
    - { key: conn, label: "接続先を決める", tone: blue, mark: "接" }
    - { key: req, label: "サーバーへ送る", tone: green, mark: "送" }
    - { key: local, label: "ブラウザ内だけ", tone: amber, mark: "内" }
  zones:
    - { id: raw, label: "URL文字列", note: "区切りで分ける" }
    - { id: scheme, label: "接続先", note: "方式+ホスト+ポート" }
    - { id: path, label: "要求の中身", note: "パス+クエリ" }
    - { id: frag, label: "ブラウザ内", note: "ページ内の位置" }
  items:
    - { id: scheme_part, label: "https" }
    - { id: host_part, label: "example.com:8443" }
    - { id: path_part, label: "/search" }
    - { id: query_part, label: "?q=日本" }
    - { id: frag_part, label: "#top" }
  steps:
    - short: "全体"
      place: { scheme_part: raw, host_part: raw, path_part: raw, query_part: raw, frag_part: raw }
      verdict: "URLは区切り文字(: // / ? #)で役割の違う部分に分かれる"
    - short: "接続先"
      place: { scheme_part: scheme, host_part: scheme }
      state: { scheme_part: conn, host_part: conn }
      zoneFocus: [scheme]
      verdict: "httpsで接続し、example.comの8443番ポートへつなぐ(省略時はhttpsなら443)"
    - short: "パスとクエリ"
      place: { path_part: path, query_part: path }
      state: { path_part: req, query_part: req }
      zoneFocus: [path]
      verdict: "パスとクエリはサーバーへ送られる。日本語は%E6%97%A5%E6%9C%ACのように符号化される"
    - short: "フラグメント"
      place: { frag_part: frag }
      state: { frag_part: local }
      zoneFocus: [frag]
      verdict: "○ #以降はブラウザ内の位置指定で、サーバーへは送られない"
  summary: "スキーム・ホスト・ポートが接続先、パス・クエリが要求の中身、フラグメントはブラウザ内だけの位置指定。"
tips:
  - クエリに日本語や記号を入れるときはencodeURIComponentで符号化してから組み立てるとよい
  - URL全体を符号化すると区切りの/や?まで%2F等に変わるので、部品ごとに符号化する
  - パスワードやトークンをURLに入れると履歴やログに残るため、ヘッダー等で渡す
---

## 概要

URL(Uniform Resource Locator)は、Web上の資源の場所を1本の文字列で表す。`https://example.com:8443/search?q=日本#top`は、スキーム(`https`)、ホスト(`example.com`)、ポート(`8443`)、パス(`/search`)、クエリ(`q=日本`)、フラグメント(`top`)に分かれる。それぞれ役割が違い、接続先を決める部分、サーバーへ送る部分、ブラウザ内だけで使う部分がある。

## 仕組み

- スキーム: 通信方式。`https`ならTLSで暗号化してHTTPを話す。ポート省略時の既定はhttpsが443、httpが80
- ホスト: 接続先の名前(DNSでIPアドレスに変換される)またはIPアドレスそのもの
- パス: サーバー内の資源の場所。`/`で階層を表す
- クエリ: `?`以降の`キー=値`の並び。検索条件やページ番号など、資源への条件を渡す
- フラグメント: `#`以降。ページ内の見出し位置などで、サーバーへは送られない

URLにそのまま書けない文字(日本語、空白、`/`や`?`を値として使いたい場合など)は、UTF-8のバイト列を`%`+16進数2桁で書くパーセントエンコーディングで表す。例えば「日」は`%E6%97%A5`になる。

## つまずきやすい点

- フラグメントはサーバーに届かない。`#`以降の値でサーバー側の処理を分けることはできない
- クエリの値に`&`や`=`をそのまま入れると区切りと誤解される。値ごとに符号化が必要
- `+`はクエリの中では空白を表すことがある一方、パスの中では文字通りの`+`。場所で意味が変わる
- 大文字小文字はスキームとホストでは区別されないが、パスやクエリでは区別されるのが普通

## 実装例(コード)

```javascript
const u = new URL("https://example.com:8443/search?q=%E6%97%A5%E6%9C%AC#top");
console.log(u.protocol); // "https:"
console.log(u.hostname); // "example.com"
console.log(u.port);     // "8443"
console.log(u.pathname); // "/search"
console.log(u.search);   // "?q=%E6%97%A5%E6%9C%AC"
console.log(u.hash);     // "#top"

// 値をクエリに入れる前に符号化する
console.log(encodeURIComponent("日本語 a/b"));
// "%E6%97%A5%E6%9C%AC%E8%AA%9E%20a%2Fb"
```
