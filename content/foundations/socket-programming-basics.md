---
name: ソケットプログラミングの基礎
category: IT知識
subcategory: ネットワーク
summary: OSが提供する通信の窓口であるソケットを使い、接続の待ち受けからデータの送受信までを行う基本手順。
operationSteps:
  - label: ソケットを作る
    note: 通信の窓口を用意する。まだ誰ともつながっていない
  - label: アドレスに結びつけて待ち受ける
    note: bindでIPとポートを決め、listenで接続受付を始める
  - label: 接続を受け付ける
    note: acceptが、相手専用の新しいソケットを返す
  - label: データを受け取る
    note: recvでバイト列として読み取る
  - label: 返事を送って閉じる
    note: sendallで送り切り、closeで接続を終える
visual:
  kind: trace
  question: "サーバーは、接続を受けて返事を返すまでに何をするのか?"
  language: python
  code: |
    import socket

    srv = socket.socket()
    srv.bind(("127.0.0.1", 5000))
    srv.listen()
    conn, addr = srv.accept()
    data = conn.recv(1024)
    conn.sendall(data.upper())
    conn.close()
  vars:
    - { id: srv, label: "srv" }
    - { id: conn, label: "conn" }
    - { id: data, label: "data" }
  panes: [vars]
  steps:
    - short: "ソケットを作る"
      line: 3
      set: { srv: "未接続" }
      verdict: "待ち受け用srvを作っただけでは、まだ誰とも通信できない"
    - short: "待ち受ける"
      line: 5
      set: { srv: "受付中 :5000" }
      verdict: "bindで住所(127.0.0.1:5000)を決め、listenで接続の受付を始める"
    - short: "接続を受ける"
      line: 6
      set: { conn: "接続済み" }
      verdict: "○ acceptは相手専用のconnを返す。srvは受付中のまま次の接続を待ち続けられる"
    - short: "受け取る"
      line: 7
      set: { data: "b'hello'" }
      verdict: "recvはバイト列を返す。文字列への変換は自分で行う"
    - short: "返して閉じる"
      line: 8
      set: { data: "b'HELLO' 送信", conn: "close済み" }
      verdict: "sendallで送り切り、closeで接続を終える"
  summary: "待ち受け用ソケットと接続ごとのソケットを使い分け、bind・listen・accept・recv・sendの順に進めるのが基本形である。"
tips:
  - recvの戻り値が空のバイト列なら、相手が接続を閉じた合図として扱う
  - 送った回数とrecvで受け取る回数は一致しないので、区切り方を先に決める
  - 待ち受けポートが使用中だとbindで失敗するので、前のプロセスが残っていないか確かめる
---

## 概要

ソケットは、OSがプログラムに提供する通信の窓口である。Webサーバーもチャットアプリも、内部ではソケットを開いてデータを読み書きしている。TCPの[3ウェイハンドシェイク](/foundations/tcp-handshake-basics)など細部はOSが処理し、プログラムは接続の受付とバイト列の送受信を書く。

## 仕組み

サーバー側の基本手順は次のとおり。

1. `socket()` でソケットを作る。既定ではTCP用になる
2. `bind()` でIPアドレスとポートに結びつけ、`listen()` で接続受付を始める
3. `accept()` が接続してきた相手専用の新しいソケットを返す。待ち受け用ソケットはそのまま次の接続を待てる
4. `recv()` でバイト列を受け取り、`sendall()` でバイト列を送る
5. `close()` で接続を閉じる

クライアント側はもっと単純で、ソケットを作って `connect()` で相手のIPとポートへつなぎ、あとは同じく読み書きするだけである。

UDPの場合は接続という概念がなく、`sendto()` と `recvfrom()` で宛先を指定しながらデータグラムを送り合う。

## つまずきやすい点

- よくある誤解: 「1回sendしたら、相手は1回のrecvでその分を受け取る」。TCPはバイトの流れであり、区切りは保存されない。送った2回分が1回のrecvでまとめて届くことも、1回分が分かれて届くこともある。長さを先に送る、区切り文字を決めるなど、メッセージの境界は自分で設計する
- `recv()` が空のバイト列を返したら、相手が接続を閉じたという意味である。無限ループで読み続けるコードでは、この判定を忘れると空回りする
- `accept()` や `recv()` は、相手が来るまで待つ(ブロッキング)動きが既定である。複数相手を同時に扱うには、スレッドや非同期I/Oの仕組みが別途必要になる
- ソケットで扱うのはバイト列であり、文字列ではない。テキストを送るならUTF-8などへの変換を両側でそろえる

## 実装例(コード)

受け取った文字列を大文字にして返す、最小のエコーサーバーとクライアントである。

```python
# server.py
import socket

with socket.socket() as srv:
    srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    srv.bind(("127.0.0.1", 5000))
    srv.listen()
    conn, addr = srv.accept()
    with conn:
        data = conn.recv(1024)
        conn.sendall(data.upper())
```

```python
# client.py
import socket

with socket.create_connection(("127.0.0.1", 5000)) as sock:
    sock.sendall(b"hello")
    print(sock.recv(1024))   # b'HELLO'
```

## まとめ

ソケットプログラミングは、待ち受け用と接続ごとのソケットを使い分け、バイト列を読み書きするのが基本形である。TCPではメッセージの区切りが保存されない点が、最初の設計上の注意になる。
