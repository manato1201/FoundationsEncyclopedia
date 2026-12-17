---
name: TCPの3ウェイハンドシェイクの基礎
category: IT知識
subcategory: ネットワーク
summary: データを送る前にSYNとACKを3回やり取りし、双方が送受信できることと開始番号を確認して接続を確立する仕組み。
operationSteps:
  - label: クライアントがSYNを送る
    note: 接続したいことと、自分の開始シーケンス番号を伝える
  - label: サーバーがSYN-ACKを返す
    note: サーバー側の開始番号と、クライアントのSYNへの確認応答を返す
  - label: クライアントがACKを返す
    note: サーバーのSYNも受け取れたことを伝え、接続が確立する
  - label: データとACKをやり取りする
    note: シーケンス番号で順序と欠落を確認しながら送る
  - label: FINとACKで接続を閉じる
    note: 送るものがなくなった側から終了を伝え、相手も閉じる
visual:
  kind: graph
  directed: true
  question: "データの前に、なぜ3回も挨拶するのか?"
  legend:
    - { key: none, label: 未接続, tone: gray, mark: "—" }
    - { key: syn, label: "接続の申し出(SYN)", tone: blue, mark: S }
    - { key: ack, label: "受け取った確認(ACK)", tone: green, mark: A }
    - { key: data, label: データ, tone: violet, mark: D }
    - { key: fin, label: "終了の申し出(FIN)", tone: amber, mark: F }
  nodes:
    - { id: start, label: 未接続, x: 12, y: 20 }
    - { id: syn, label: SYN送信, x: 50, y: 20 }
    - { id: synack, label: SYN-ACK, x: 88, y: 20 }
    - { id: estab, label: 接続確立, x: 88, y: 80 }
    - { id: data, label: データ送信, x: 50, y: 80 }
    - { id: close, label: FINで終了, x: 12, y: 80 }
  edges:
    - { from: start, to: syn, label: "seq=100" }
    - { from: syn, to: synack, label: "seq=500" }
    - { from: synack, to: estab, label: "ack=501" }
    - { from: estab, to: data, label: "seq=101" }
    - { from: data, to: close, label: "FIN・ACK" }
  steps:
    - short: "SYN"
      nodes: { start: none, syn: syn }
      edges: { "start>syn": syn }
      notes: { syn: クライアント→サーバー }
      focus: [syn]
      callout: { value: "seq=100", label: クライアントの開始番号 }
      verdict: "クライアントが開始番号100を添えて接続を申し出る"
    - short: "SYN-ACK"
      nodes: { synack: ack }
      edges: { "syn>synack": ack }
      notes: { synack: サーバー→ ack=101 }
      focus: [synack]
      callout: { value: "seq=500", label: サーバーの開始番号 }
      verdict: "サーバーは自分の開始番号500と、100を受け取った確認を1つにまとめて返す"
    - short: "ACK"
      nodes: { estab: ack }
      edges: { "synack>estab": ack }
      notes: { estab: ACK ack=501 }
      focus: [estab]
      verdict: "○ 双方が「送れる・受け取れる」を確認でき、接続が確立する"
    - short: "データ"
      nodes: { data: data }
      edges: { "estab>data": data }
      notes: { data: 100バイト・ack=201で確認 }
      focus: [data]
      verdict: "ACKの番号は「次に欲しい番号」。欠けがあれば、その番号から再送を求める形になる"
    - short: "FINで終了"
      nodes: { close: fin }
      edges: { "data>close": fin }
      notes: { close: FINとACKが2組 }
      focus: [close]
      verdict: "終了は方向ごとに伝えるため、基本はFINとACKが2組になる"
  summary: "3回の挨拶で双方の開始番号と送受信の可否を確認し、その後は番号付きデータとACKで順序と欠落を管理する。"
tips:
  - 接続に時間がかかるときは、往復遅延が大きいほどハンドシェイクの待ちも増える点を思い出す
  - SYNだけ送って応答がない場合は、ポートが閉じているか経路で落とされているかを切り分ける
  - 短い通信を何度も作るより、接続を使い回す方が挨拶の往復を減らせることが多い
---

## 概要

TCPは、データを送る前に接続を確立するプロトコルである。確立の手順が3ウェイハンドシェイクで、SYN、SYN-ACK、ACKの3つのパケットをやり取りする。目的は単なる挨拶ではなく、双方が送信と受信の両方をできることの確認と、データの順序管理に使う開始シーケンス番号の交換である。

## 仕組み

図の例では、クライアントの開始番号が100、サーバーが500である。実際の開始番号は予測されにくい値が選ばれる。

1. クライアントがSYN(seq=100)を送る。SYN自体も1バイト分の番号を消費する
2. サーバーがSYN-ACK(seq=500, ack=101)を返す。ack=101は「100まで受け取った。次は101から欲しい」という意味
3. クライアントがACK(ack=501)を返し、接続が確立する
4. 以後はデータにシーケンス番号を付け、受け手はACKで「次に欲しい番号」を返す。途中のデータが欠けるとACKがその番号で止まり、送り手は再送する
5. 終了時は、送り終えた側がFINを送り、相手がACKを返す。逆方向も同じことをするため、基本は4つのパケットになる

なお、HTTPSではTCPの確立のあとにTLSのハンドシェイクが続くため、最初のデータが流れるまでに往復がさらに増える。

## つまずきやすい点

- よくある誤解: 「3回も挨拶するのは無駄で、2回で十分なはず」。2回では、サーバーは自分のSYNがクライアントに届いたか確認できない。また、古い接続の遅れて届いたSYNを新しい接続と誤認しないためにも、双方の確認が必要になる
- ACKの番号は「受け取った最後の番号」ではなく「次に欲しい番号」である。ここを取り違えるとパケットキャプチャが読めなくなる
- 接続先のポートで誰も待ち受けていない場合は、SYNに対してRST(リセット)が返り、すぐ失敗する。応答が何も返らない場合は、ファイアウォールで落とされているなど経路の問題を疑う
- ハンドシェイクの往復は、距離が遠いほど時間がかかる。APIを呼ぶたびに接続を作り直す設計は、この待ち時間を毎回払うことになる

## 実装例(コード)

接続の様子は、パケットキャプチャやOSのツールで確認できる。

```bash
# 接続済み・接続待ちのTCPソケットを表示する(Linux)
ss -tan

# 特定のポートへ接続できるかだけを確かめる
nc -vz example.com 443
```

プログラム側では、通常この手順はOSが自動で行い、開発者は接続完了後の読み書きだけを書く。詳しくは[ソケットプログラミングの基礎](/foundations/socket-programming-basics)を参照。

## まとめ

3ウェイハンドシェイクは、双方の送受信の可否と開始シーケンス番号を確認する手順である。確立後は番号とACKで順序・欠落・再送を管理し、終了は方向ごとにFINとACKで伝える。[TCPとUDPの違い](/foundations/tcp-vs-udp)の「信頼性」の土台がこの仕組みである。
