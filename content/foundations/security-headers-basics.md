---
name: セキュリティヘッダーの基礎
category: IT知識
subcategory: セキュリティ
summary: サーバーが応答ヘッダーでブラウザに安全側の振る舞いを指示する仕組み。HSTSやX-Content-Type-Optionsなど。
operationSteps:
  - label: サーバーが応答にヘッダーを付ける
    note: HTMLやAPIの応答に、振る舞いの指示を添える
  - label: ブラウザが指示を解釈する
    note: HTTPS強制や埋め込み禁止などの規則として扱う
  - label: 危険な読み込みや埋め込みを止める
    note: 指示に反する動作はブラウザ側でブロックされる
  - label: 設定を点検して維持する
    note: 全応答に付いているか、値が古くなっていないか確認する
visual:
  kind: zones
  question: 付けたヘッダーは、どこで何を止める?
  legend:
    - { key: set, label: 設定済み, tone: blue, mark: 付 }
    - { key: active, label: ブラウザで有効, tone: green, mark: ○ }
    - { key: blocked, label: 止められた動作, tone: pink, mark: × }
  zones:
    - { id: server, label: サーバー, note: 応答を作る }
    - { id: browser, label: ブラウザ, note: 指示に従う }
    - { id: attack, label: 攻撃者のページ, note: 埋め込みを試みる }
  items:
    - { id: hsts, label: "Strict-Transport-Security" }
    - { id: nosniff, label: "X-Content-Type-Options: nosniff" }
    - { id: frame, label: "X-Frame-Options / frame-ancestors" }
    - { id: embed, label: iframe埋め込みの試み }
  steps:
    - place: { hsts: server, nosniff: server, frame: server, embed: attack }
      state: { hsts: set, nosniff: set, frame: set }
      verdict: サーバーは応答に指示を添えるだけ。まだ何も止まっていない
    - place: { hsts: browser, nosniff: browser, frame: browser }
      state: { hsts: active, nosniff: active, frame: active }
      highlight: [hsts, nosniff, frame]
      verdict: ブラウザが指示を規則として適用する(HSTSは期間中覚える)
    - place: { embed: browser }
      state: { embed: blocked }
      highlight: [embed, frame]
      verdict: × 他サイトへの埋め込みは指示に反するため、ブラウザが表示を止める
    - zoneFocus: [server]
      verdict: ○ 全ての応答に付いているか点検する。欠けた応答ではその指示が効かない
  summary: ヘッダーはサーバーの指示、実行するのはブラウザ。付け忘れが穴になる。
tips:
  - HSTSはHTTPSが安定してから付け、まず短い期間で様子を見る。
  - ヘッダーは多層防御の一枚。入力検証や認可の代わりにはならない。
  - エラー応答や静的ファイルにも付いているか、実際の応答で確認する。
---

## 概要

セキュリティヘッダーは、サーバーがHTTP応答に付ける指示で、ブラウザに安全側の振る舞いをさせる仕組み。アプリのコードを変えなくても、クリックジャッキングやMIME推測などの攻撃面を狭められることが多い。

## 仕組み

| ヘッダー | 指示の内容 |
| --- | --- |
| Strict-Transport-Security(HSTS) | 以後はHTTPSでだけ接続する |
| X-Content-Type-Options: nosniff | Content-Typeを推測で読み替えない |
| X-Frame-Options / CSPのframe-ancestors | 他サイトのiframeへの埋め込みを制限する |
| Referrer-Policy | リンク先へ送る参照元情報の範囲を絞る |
| Content-Security-Policy(CSP) | 読み込んでよいスクリプト等の出所を制限する |

CSPは強力だが、既存ページの読み込みを壊しやすい。まず報告だけのモード(Content-Security-Policy-Report-Only)で影響を見てから有効化する進め方がある。

## つまずきやすい点

- よくある誤解: 「ヘッダーを付ければXSSは防げる」。CSPは被害を狭める助けになるが、出力時のエスケープなど根本対策の代わりにはならない。
- HSTSは一度ブラウザに覚えられると、その期間はHTTPで接続できなくなる。証明書の運用が不安定なうちに長い期間を設定すると、復旧が難しくなる。
- フレームワークやCDN、リバースプロキシのどこで付けるかを決めないと、応答によって付いたり付かなかったりする。

## 実装例(コード)

```http
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Content-Security-Policy: frame-ancestors 'self'
```

## まとめ

セキュリティヘッダーは、ブラウザ側の防御をサーバーから指示する安価な一枚。代表的なものを全応答に付け、実際の応答で確認する運用まで含めて初めて効く。
