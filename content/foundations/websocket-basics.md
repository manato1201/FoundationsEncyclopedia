---
name: WebSocketの基礎
category: IT知識
subcategory: Webの基礎
summary: 1本のTCP接続を維持したまま、クライアントとサーバーが双方向にいつでもメッセージを送り合える通信方式。
operationSteps:
  - label: 通常のHTTPリクエストとして開始する
    menuPath: "Upgrade: websocket ヘッダ"
    note: WebSocketへの切り替えを要求するハンドシェイクを送る
  - label: サーバーが切り替えを許可する
    note: 成功するとHTTP接続がWebSocket接続へ切り替わる
  - label: 1本の接続を維持したまま通信する
    note: 以後どちらからでも自由なタイミングでメッセージを送信できる
  - label: 接続が切断される
    note: どちらかが明示的に閉じるか、ネットワーク断で切断される
visual:
  kind: timeline
  question: チャットの新着は、聞きに行かなくてもどう届く?
  duration: 10
  unit: 秒
  tick: 2
  tracks:
    - id: conn
      label: 接続
      tone: cyan
    - id: msg
      label: メッセージ
      tone: violet
  spans:
    - id: ws
      from: 1
      to: 9
      label: 1本の接続を維持
      track: conn
      tone: green
      hidden: true
  events:
    - id: hs
      t: 0
      label: 'Upgrade: websocket'
      track: conn
      hidden: true
    - id: open
      t: 1
      label: 切り替え許可
      track: conn
      hidden: true
    - id: c1
      t: 3
      label: クライアント→こんにちは
      track: msg
      hidden: true
    - id: s1
      t: 5
      label: サーバー→新着
      track: msg
      hidden: true
    - id: c2
      t: 7
      label: クライアント→返信
      track: msg
      hidden: true
    - id: close
      t: 9
      label: 切断
      track: conn
      hidden: true
  steps:
    - short: HTTPで開始
      verdict: 通常のHTTPリクエストにUpgradeヘッダを付け、切り替えを要求する
      playhead: 0
      reveal:
        - hs
      focus:
        - hs
    - short: 切り替え許可
      verdict: ○ 成功すると、同じ接続がWebSocket接続に切り替わる
      playhead: 1
      reveal:
        - open
        - ws
      focus:
        - ws
    - short: 双方向に送る
      verdict: ○ 接続を維持したまま、どちらからでも自由なタイミングで送れる
      playhead: 7
      reveal:
        - c1
        - s1
        - c2
      focus:
        - s1
      callout:
        value: 双方向
        label: 聞きに行かなくても届く
    - short: 切断される
      verdict: 明示的な終了かネットワーク断で切れる。再接続は自前で用意する
      playhead: 9
      reveal:
        - close
      focus:
        - close
  summary: ハンドシェイク後は1本の接続を維持し、双方向に送り合える。切断の検知と再接続はアプリ側の仕事。
tips:
  - 切断時に自動で再接続する処理を入れ、通信が止まったままにしない
  - ロードバランサーやプロキシがWebSocketに対応しているか先に確かめる
  - 接続が状態を持つため、同じクライアントを同じサーバーへ寄せる設計にする
---

## 概要

通常のHTTPは「クライアントがリクエストを送り、サーバーが応答する」という1往復のやり取りが基本だが、WebSocketは最初のハンドシェイクの後、1本のコネクションを維持したまま、クライアント・サーバーのどちらからでも自由にメッセージを送信できる双方向通信を実現する。チャットアプリやオンラインゲームのリアルタイム通信などで使われる。

## 基礎文法

```javascript
const socket = new WebSocket("wss://example.com/chat");

socket.onopen = () => {
  socket.send("こんにちは"); // サーバーへメッセージを送信
};

socket.onmessage = (event) => {
  console.log("受信:", event.data); // サーバーから任意のタイミングでメッセージが届く
};
```

## つまずきやすい点

- WebSocketは通常のHTTPリクエストとして開始され(Upgradeヘッダを使ったハンドシェイク)、成功すると別のプロトコルに切り替わる。ロードバランサーやプロキシがWebSocketに対応していないと、接続がうまく確立できないことがある
- HTTPと違い、WebSocketの接続はステートフル(接続そのものが状態を持つ)であり、[ロードバランシング](/foundations/load-balancing-basics)構成では「同じクライアントは常に同じサーバーへ接続を維持する」設計が必要になることが多い
- ネットワークが不安定な環境では接続が切断されることがあり、アプリケーション側で再接続の処理を実装しておかないと、ユーザーが気づかないうちに通信が止まっていることがある。[TCPとUDPの違い](/foundations/tcp-vs-udp)で触れたように、WebSocketはTCPベースであるため、パケットの到達順序や再送はTCP層が保証するが、接続自体の切断は自前で検知・復旧する必要がある

## 実装例(コード)

```javascript
function connectWithRetry(url) {
  const socket = new WebSocket(url);
  socket.onclose = () => {
    setTimeout(() => connectWithRetry(url), 3000); // 切断されたら再接続を試みる
  };
  return socket;
}
```
