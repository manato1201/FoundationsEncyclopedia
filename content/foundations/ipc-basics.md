---
name: "プロセス間通信(IPC)の基礎"
category: IT知識
subcategory: "OS・アーキテクチャ"
summary: "別々のメモリ空間を持つプロセス同士がデータをやり取りする仕組みの総称。パイプ・共有メモリ・ソケットなど、速度と扱いやすさの違う手段がある。"
operationSteps:
  - label: "パイプ経由でデータを送る"
    note: "カーネルのバッファを通る"
  - label: "共有メモリを両プロセスに割り当てる"
    note: "同じ物理メモリを両方の空間に見せる"
  - label: "共有メモリへ直接書き込む"
    note: "同期の仕組みは別途必要"
  - label: "ソケットで別マシンとも通信する"
    note: "同一マシン内でもネットワーク越しでも使える"
visual:
  kind: nodes
  question: "プロセス同士のデータは、どの経路を通る?"
  legend:
    - { key: flow, label: "データが流れている", tone: green, mark: "→" }
  nodes:
    - { id: pa, label: "プロセスA", col: 0, outputs: ["pipe", "shm", "sock"], tag: "送信側" }
    - { id: pipe, label: "パイプ", col: 1, inputs: ["in"], outputs: ["out"], tag: "カーネル経由" }
    - { id: shm, label: "共有メモリ", col: 1, inputs: ["in"], outputs: ["out"], tag: "直接読み書き" }
    - { id: sock, label: "ソケット", col: 1, inputs: ["in"], outputs: ["out"], tag: "ネットワーク可" }
    - { id: pb, label: "プロセスB", col: 2, inputs: ["pipe", "shm", "sock"], tag: "受信側" }
  edges:
    - { id: e1, from: "pa.pipe", to: "pipe.in" }
    - { id: e2, from: "pipe.out", to: "pb.pipe" }
    - { id: e3, from: "pa.shm", to: "shm.in" }
    - { id: e4, from: "shm.out", to: "pb.shm" }
    - { id: e5, from: "pa.sock", to: "sock.in" }
    - { id: e6, from: "sock.out", to: "pb.sock" }
  steps:
    - show: [pa, pipe, pb]
      connect: [e1, e2]
      flow: [e1, e2]
      state: { pipe: flow }
      values: { "pipe.out": "バイト列" }
      verdict: "パイプはカーネルのバッファを介してバイト列を渡す"
    - show: [shm]
      verdict: "共有メモリは同じ物理メモリを両プロセスの空間に割り当てる"
    - connect: [e3, e4]
      flow: [e3, e4]
      state: { shm: flow }
      values: { "shm.out": "直接読める" }
      verdict: "○ 書き込めば相手からすぐ見える。ただし同期は自分で用意する"
    - show: [sock]
      connect: [e5, e6]
      flow: [e5, e6]
      state: { sock: flow }
      verdict: "ソケットは同一マシン内でも、ネットワーク越しでも同じ形で使える"
  summary: "手軽さはパイプ、速度は共有メモリ、到達範囲はソケット。用途で選ぶ。" 
tips:
  - "共有メモリは速い反面、書き込み途中のデータを読まない同期が必須"
  - "パイプは一方向のバイト列で、メッセージの区切りは自分で決める"
  - "プロセスをまたぐとデバッグが難しくなるため、まず同一プロセスで済むか考える"
---

## 概要

プロセスはそれぞれ独立したメモリ空間を持つため、変数を直接共有できない。プロセス間通信(IPC)は、その境界を越えてデータを渡す仕組みの総称で、代表的なものにパイプ、共有メモリ、ソケット、メッセージキューなどがある。

## 仕組み

- パイプ: カーネル内のバッファを介してバイト列を渡す。一方向で、親子プロセス間の受け渡しやシェルの `|` で使われる
- 共有メモリ: 同じ物理メモリを複数プロセスのアドレス空間に割り当てる。コピーが不要で最速だが、読み書きのタイミングを合わせる同期(セマフォ等)は利用側の責任
- ソケット: 同一マシン内でもネットワーク越しでも同じAPIで通信できる。到達範囲が最も広い
- メッセージキュー: 区切りのあるメッセージ単位で受け渡す

## つまずきやすい点

- 共有メモリは「書けば相手に見える」だけであり、書き込み途中の不完全なデータを読んでしまう問題は別途防ぐ必要がある
- パイプやソケットのバイト列にはメッセージの区切りがない。長さや区切り文字を決める設計が要る
- 相手プロセスが落ちた場合の扱い(パイプの破断、ソケットの切断)を考えていないと、送信側が止まったままになる

## 実装例(コード)

```python
from multiprocessing import Pipe, Process

def child(conn):
    conn.send("hello from child")
    conn.close()

if __name__ == "__main__":
    parent_conn, child_conn = Pipe()
    p = Process(target=child, args=(child_conn,))
    p.start()
    print(parent_conn.recv())  # hello from child
    p.join()
```

子プロセスから親へ、パイプ経由で文字列を渡す例。なお`multiprocessing.Pipe`は既定で双方向で、上のOSのパイプ(一方向)とは扱いが少し違う。プロセスが分かれているため、変数の直接共有ではなく通信で受け渡している。
