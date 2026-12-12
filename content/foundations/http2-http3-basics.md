---
name: "HTTP/2とHTTP/3の基礎"
category: IT知識
subcategory: "ネットワーク"
summary: "HTTP/2は1本の接続で複数のやり取りを同時に流し、HTTP/3は TCP の代わりに QUIC(UDP 上)を使って、通信の遅れを減らす。"
claim: "HTTP/2とHTTP/3は、同じ意味(メソッド・ステータス)のまま、運び方だけを速くしたもの。"
operationSteps:
  - label: "HTTP/1.1は順番に処理する"
    note: "ブラウザでは通常、1つの接続で1つずつ処理され、レスポンスも順番に返る。接続を複数開いて補う"
  - label: "HTTP/2は多重化する"
    note: "1本の接続に複数のストリームを流す。リクエストを細かいフレームに分け、並行で運ぶ。ヘッダーも圧縮する"
  - label: "TCPの欠けが全体を止める"
    note: "HTTP/2は TCP の上にあるので、パケットが1つ失われると、欠落以降の全ストリームが再送を待たされやすい"
  - label: "HTTP/3は、QUIC(UDP上)に乗せる"
    note: "ストリームごとに独立して再送できるため、1つの損失が他のストリームを止めにくい。暗号化(TLS 1.3)も組み込まれている"
  - label: "使う版を決める"
    note: "HTTPS接続の確立時に、HTTP/2を使うかを交渉する。HTTP/3は、サーバーが応答で案内する"
quiz:
  - question: "HTTP/3が土台にしているプロトコルはどれか"
    choices:
      - "TCP"
      - "QUIC(UDP上)"
      - "FTP"
    answer: 1
    explanation: "HTTP/3は、UDPの上に作られたQUICで動く。HTTP/2はTCPの上で動く。"
visual:
  kind: compare
  question: "6 つのファイルを運ぶとき、版によって何が違う?"
  columns:
    - { id: "h1", label: "HTTP/1.1", tag: "TCP", tone: "gray", units: { count: 6, cols: 3, label: "動いているファイル(6 つ中)" } }
    - { id: "h2", label: "HTTP/2", tag: "TCP", tone: "blue", units: { count: 6, cols: 3, label: "動いているファイル(6 つ中)" } }
    - { id: "h3", label: "HTTP/3", tag: "QUIC (UDP)", tone: "green", units: { count: 6, cols: 3, label: "動いているファイル(6 つ中)" } }
  steps:
    - short: "1.1"
      cells:
        h1: { lit: 6, order: "row", mark: "fair", text: "1 接続で 1 つずつ", note: "接続を複数開いて補う" }
      verdict: "ブラウザでは通常、1接続で1つずつ処理される"
    - short: "多重化"
      cells:
        h1: { lit: 6, order: "row", mark: "fair", text: "1 つずつ" }
        h2: { lit: 6, order: "all", mark: "good", text: "1 接続で並行(多重化)", note: "ヘッダーも圧縮する" }
      verdict: "○ 1 本の接続に複数のストリームを流す"
    - short: "TCP の欠け"
      cells:
        h1: { lit: 6, order: "row", mark: "fair", text: "1 つずつ" }
        h2: { lit: 0, mark: "poor", text: "欠落以降は、全部が再送待ちになりやすい", note: "TCP の上にあるため" }
      verdict: "× パケットが 1 つ失われると、欠落以降の全ストリームが待たされやすい"
    - short: "QUIC"
      cells:
        h1: { lit: 6, order: "row", mark: "fair", text: "1 つずつ" }
        h2: { lit: 0, mark: "poor", text: "欠落以降が再送待ち" }
        h3: { lit: 5, order: "all", mark: "good", text: "原則、待つのは欠けたストリームだけ", note: "ストリームごとに再送。TLS 1.3 も組み込み" }
      verdict: "○ HTTP/3 は QUIC(UDP 上)で、ストリームごとに独立して再送する"
    - short: "版の決定"
      cells:
        h1: { lit: 6, order: "all", text: "対応していなければ、ここに戻る" }
        h2: { lit: 6, order: "all", text: "接続の確立時に交渉する" }
        h3: { lit: 6, order: "all", text: "サーバーが応答で案内する", note: "UDP が通らなければ HTTP/2 や HTTP/1.1 へ戻る" }
      verdict: "使う版は、ブラウザとサーバーが自動で選ぶ"
  summary:
    title: "同じ意味を、どう運ぶか"
    columns: ["HTTP/1.1", "HTTP/2", "HTTP/3"]
    rows:
      - { label: "土台", cells: ["TCP", "TCP", "QUIC(UDP 上)"] }
      - { label: "同時に運ぶ", cells: ["△ 1 接続で 1 つずつ", "○ 多重化", "○ 多重化"] }
      - { label: "パケットの損失", cells: ["△ その接続が再送を待つ", "△ 欠落以降の全ストリームが待つ", "○ 原則、欠けたストリームだけ待つ"] }
      - { label: "暗号化", cells: ["任意", "ブラウザでは HTTPS が前提", "必須(TLS 1.3 を内蔵)"] }
    note: "メソッド・ステータスの意味は、どの版でも同じ。変わるのは運び方だけ。"
tips:
  - 速くならないときは、開発者ツールやcurlで実際に使われたHTTPの版を確かめてから原因を探るとよい
  - HTTP/3を有効化したら、UDPが制限された環境でもHTTP/2やHTTP/1.1へ戻って表示できるか確かめる
  - 版の対応はサーバーやCDN側の設定で決まるので、アプリのコードより配信側の設定を先に確かめる
---

## 概要

HTTPのメソッドやステータスコード、ヘッダーの意味([HTTPリクエスト/レスポンスの基礎](/foundations/http-request-response-basics))は、HTTP/1.1・HTTP/2・HTTP/3のどれでも同じ。違うのは、**データを回線に乗せる運び方**。ページには画像・CSS・スクリプトなど多数のファイルが含まれるため、運び方の効率が表示速度に効く。

## 基礎文法

| 版 | 土台 | 特徴 |
| --- | --- | --- |
| HTTP/1.1 | TCP | 1接続で1つずつ処理する。接続を複数開いて並行させる |
| HTTP/2 | TCP | 1接続で多重化、ヘッダー圧縮、バイナリ形式 |
| HTTP/3 | QUIC(UDP) | ストリームごとに再送、接続の確立が速い、暗号化が必須 |

- HTTP/2・HTTP/3は、ブラウザではHTTPS(暗号化)での利用が前提になっている
- 利用する版は、ブラウザとサーバーが自動で選ぶので、アプリのコードを書き換える必要は、通常ない

## つまずきやすい点

- HTTP/2・HTTP/3は、サーバーやCDNが対応して初めて使える。クライアントだけ新しくしても、サーバーが古ければ HTTP/1.1 になる
- HTTP/2は「多重化されるから速い」が、パケットの損失が多い回線では、TCP全体の待ちが響き、差が縮むことがある。この弱点が、HTTP/3の動機の1つ
- HTTP/3は UDP を通すため、一部の企業ネットワークでは、UDPが制限されて使えない。その場合は、自動的にHTTP/2やHTTP/1.1へ戻る
- 実際にどの版で通信したかは、ブラウザの開発者ツールのネットワーク欄(プロトコルの列)か、curlで確かめられる

## 実装例(コード)

```bash
# 使われた HTTP の版を表示する(例: 2)
curl -s -o /dev/null -w "%{http_version}\n" https://example.com

# HTTP/2 を明示的に指定して、レスポンスヘッダーを見る
curl -sI --http2 https://example.com
```
