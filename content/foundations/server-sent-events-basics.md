---
name: Server-Sent Events(SSE)の基礎
category: IT知識
subcategory: Webの基礎
summary: サーバーからブラウザへHTTP接続を開いたまま一方向にイベントを流す仕組み。再接続も標準で備える。
operationSteps:
  - label: EventSourceで接続する
    note: ブラウザがGETリクエストを送り、接続を開いたままにする
  - label: サーバーがイベントを流す
    note: text/event-stream形式でdata行を少しずつ送る
  - label: ブラウザがイベントを受け取る
    note: onmessageやaddEventListenerで種類ごとに処理する
  - label: 切断時は自動で再接続する
    note: Last-Event-IDで続きから受け取れる設計にできる
visual:
  kind: timeline
  question: "接続を開いたまま、更新はどう届き続ける?"
  approx: "時刻は説明用の例"
  duration: 60
  tick: 10
  unit: 秒
  tracks:
    - { id: "conn", label: "接続", curve: true, range: [0, 1], tone: "blue" }
    - { id: "events", label: "イベント" }
  events:
    - { id: "e1", t: 10, label: "更新1", track: "events", hidden: true }
    - { id: "e2", t: 25, label: "更新2", track: "events", hidden: true }
    - { id: "cut", t: 40, label: "切断", track: "events", hidden: true }
    - { id: "e3", t: 50, label: "更新3(続き)", track: "events", hidden: true }
  steps:
    - short: "接続"
      keys: { conn: [{ t: 0, v: 0 }, { t: 2, v: 1, label: "接続中" }, { t: 60, v: 1 }] }
      playhead: 2
      verdict: "EventSourceがGETで接続し、応答を閉じずに開いたままにする"
    - short: "配信"
      reveal: ["e1", "e2"]
      playhead: 25
      focus: ["e1", "e2"]
      verdict: "サーバーは更新のたびにdata行を流す。ブラウザが即座に受け取る"
    - short: "受信処理"
      playhead: 30
      verdict: "イベント名ごとにリスナーを分け、画面の該当部分だけ更新する"
    - short: "再接続"
      keys: { conn: [{ t: 0, v: 0 }, { t: 2, v: 1 }, { t: 40, v: 1 }, { t: 42, v: 0, label: "切断" }, { t: 47, v: 1, label: "再接続" }, { t: 60, v: 1 }] }
      reveal: ["cut", "e3"]
      playhead: 50
      verdict: "○ 切れても自動で再接続する。サーバーがLast-Event-IDを見て続きを送れば取りこぼしを補える"
  summary: "開いたままのHTTP接続でサーバー→ブラウザの一方向配信。双方向が要るならWebSocket。"
tips:
  - 通知や進捗表示のような一方向配信はSSE、チャットのような双方向はWebSocketが向く
  - プロキシやサーバー側のバッファリングでイベントが溜まらないか、実環境で確認する
  - イベントにidを付けると再接続時にLast-Event-IDが送られ、取りこぼしを補える
---

## 概要

Server-Sent Events(SSE)は、サーバーからブラウザへ更新を押し出すための仕組み。ブラウザがHTTP接続を開いたままにし、サーバーが必要なときにイベントを少しずつ流す。通知、進捗表示、株価のような一方向の更新に向く。

## 仕組み

- ブラウザ側は`EventSource`で接続する。送信はGETのみで、通常のHTTPとして扱える
- サーバーは`Content-Type: text/event-stream`で応答し、`data: ...`の行を空行区切りで送り続ける。`event:`行で種類、`id:`行で通し番号を付けられる
- 接続が切れるとブラウザが自動で再接続する。再接続時には最後に受け取った`id`が`Last-Event-ID`ヘッダーで送られるが、続きを送る処理はサーバー側の実装が要る
- クライアントからサーバーへの送信はできない。必要なら通常のfetch等を併用する

## つまずきやすい点

- 双方向のやり取りやバイナリ送信が要る用途には向かない。その場合はWebSocketを選ぶ
- 経路上のプロキシやWebサーバーが応答をバッファリングすると、イベントがまとまって遅れて届くことがある
- HTTP/1.1ではブラウザの同時接続数に上限があり、SSE接続が枠を占有する。HTTP/2では多重化で緩和される
- 認証ヘッダーを自由に付けられないため、Cookie認証か、URLに短期トークンを含める等の工夫が要る

## 実装例(コード)

サーバーが流す形式:

```text
event: update
id: 42
data: {"count": 3}

```

ブラウザ側:

```javascript
const es = new EventSource("/events");
es.addEventListener("update", (e) => {
  const data = JSON.parse(e.data);
  console.log("更新", data.count);
});
es.onerror = () => console.log("エラー(ブラウザが再接続を試みる場合がある)");
```
