---
name: TCPとUDPの違い
category: IT知識
subcategory: ネットワーク
masteryBadge: review
summary: 信頼性を優先するか速度を優先するかで使い分ける、トランスポート層の2大プロトコル。
operationSteps:
  - label: TCPは3ウェイハンドシェイクで接続を確立する
    note: 通信を始める前に、双方向の準備確認を行う
  - label: TCPは到達確認と再送で信頼性を保証する
    note: パケットが届かなければ再送する
  - label: UDPはいきなりデータを送る
    note: 接続確立の手順がなく、すぐに送信できる
  - label: UDPは到達確認をしない分高速
    note: 多少データが欠けても最新の状態が届けばよい用途(オンラインゲーム等)に向く
visual:
  kind: sequence
  question: "TCP と UDP は、データを送るまでの手順がどう違う?"
  legend:
    - { key: "hs", label: "TCP の接続確立", tone: "blue", mark: "H" }
    - { key: "rel", label: "TCP の到達確認・再送", tone: "green", mark: "✓" }
    - { key: "udp", label: "UDP", tone: "amber", mark: "U" }
  actors:
    - { id: "client", label: "クライアント" }
    - { id: "server", label: "サーバー" }
  messages:
    - { id: "syn", from: "client", to: "server", label: "SYN", note: "接続したい", key: "hs" }
    - { id: "synack", from: "server", to: "client", label: "SYN+ACK", note: "了解。こちらも準備できた", key: "hs" }
    - { id: "ack", from: "client", to: "server", label: "ACK", note: "接続の確立。ここからデータを送る", key: "hs" }
    - { id: "data", from: "client", to: "server", label: "データ", key: "rel" }
    - { id: "wait", from: "client", to: "client", label: "届いた印が来ない", note: "到達確認(ACK)がないので、届いていないと判断する", key: "rel" }
    - { id: "resend", from: "client", to: "server", label: "同じデータを再送", key: "rel" }
    - { id: "ack2", from: "server", to: "client", label: "ACK", note: "届いたことを知らせる", key: "rel" }
    - { id: "dgram", from: "client", to: "server", label: "データグラム(UDP)", note: "接続の手順なしで、いきなり送る", key: "udp" }
    - { id: "nocheck", from: "client", to: "client", label: "届いたかは確かめない", note: "到達確認も再送もない。欠けても、そのまま", key: "udp" }
  steps:
    - short: "TCP: 接続"
      send: ["syn", "synack", "ack"]
      verdict: "TCP は、通信の前に、双方向の準備確認をする(3 ウェイハンドシェイク)"
    - short: "TCP: 再送"
      send: ["data", "wait", "resend", "ack2"]
      verdict: "○ 届かなければ再送し、シーケンス番号で並べ替えるので、順序どおりに届く"
    - short: "UDP: すぐ送る"
      send: ["dgram"]
      verdict: "UDP は接続の手順がなく、すぐに送れる"
    - short: "UDP: 確認しない"
      send: ["nocheck"]
      verdict: "○ 確認がない分、速い。△ 欠けても気づけない"
  summary:
    title: "確実さか、速さか"
    columns: ["TCP", "UDP"]
    rows:
      - { label: "接続", cells: ["3 ウェイハンドシェイクで確立", "いきなり送る"] }
      - { label: "信頼性", cells: ["○ 到達確認・再送・順序保証", "× なし(アプリ側で補う)"] }
      - { label: "速さ", cells: ["△ 確認の分だけやや遅い", "○ オーバーヘッドが少ない"] }
      - { label: "向く用途", cells: ["Web・ファイル転送・チャット", "オンラインゲーム・動画配信・DNS"] }
    note: "TCP が上位とは限らない。多少欠けても最新の状態が届けばよい用途では、UDP のほうが応答性が高い。"
tips:
  - プロトコル選びでは、欠けても最新が大事か、一部も欠けられないかを先に決めるとよい
  - UDPで確実さが要る部分は、順序保証や再送をアプリ側で補う設計になっているか確かめる
  - Web通信の前提を語るときは、HTTP/3がUDPベースのQUICである点を確認してから話すとよい
---

## 概要

TCP(Transmission Control Protocol)とUDP(User Datagram Protocol)は、どちらもOSI参照モデルのトランスポート層(L4)に属するプロトコルだが、設計思想が正反対。TCPは「確実に届ける」ことを優先し、UDPは「速く送る」ことを優先する。

## 基礎文法

主な違い:

| 観点         | TCP                                         | UDP                                               |
| ------------ | ------------------------------------------- | ------------------------------------------------- |
| 接続         | コネクション型(3ウェイハンドシェイクで確立) | コネクションレス型(いきなり送る)                  |
| 信頼性       | 到達確認・再送・順序保証あり                | なし(届かなくても検知されない)                    |
| 速度         | 確認応答のオーバーヘッドがある分やや遅い    | オーバーヘッドが少なく速い                        |
| 代表的な用途 | Webページ取得(HTTP)、ファイル転送、チャット | オンラインゲームのリアルタイム通信、動画配信、DNS |

## つまずきやすい点

- 「TCPの方が優れている」わけではない。オンライン対戦ゲームのように「多少データが欠けても最新の状態さえ届けばよい」用途では、再送待ちで遅延するTCPよりUDPの方が体感的な応答性が高いことが多い
- UDPは信頼性を保証しないため、必要な信頼性(順序保証・再送等)はアプリケーション層側で独自に実装する必要がある。ゲームエンジンのネットワーク機能の多くはUDPをベースに独自の信頼性レイヤーを重ねている
- HTTP/3はUDPベースのQUICを採用しており、「WebはTCP」という前提が徐々に変わりつつある点にも注意

## 実装例(コード)

このエントリはプロトコルの比較が主題のため、コード例の代わりに上記の比較表で違いを整理しています。
