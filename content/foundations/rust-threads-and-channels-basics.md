---
name: スレッドとチャネルの基礎
category: プログラミング言語
subcategory: Rust
summary: thread::spawnで並行処理を始め、mpscチャネルで所有権ごと値を送り合うことで、共有メモリなしに連携する仕組み。
operationSteps:
  - label: "チャネルを作る"
    note: "mpsc::channel()で、送信側txと受信側rxを得る"
  - label: "spawnでスレッドを始める"
    note: "moveクロージャで、txの所有権をスレッドへ渡す"
  - label: "sendで値を送る"
    note: "値の所有権ごと、チャネルへ送られる"
  - label: "recvで受け取る"
    note: "値が届くまで待ち、届いたら取り出す"
  - label: "joinで終了を待つ"
    note: "スレッドの完了を待ち、panicも検知できる"
visual:
  kind: sequence
  question: "別スレッドで作った値は、どうやってメインへ渡る?"
  legend:
    - { key: setup, label: "準備", tone: blue }
    - { key: sent, label: "値を送る", tone: green }
    - { key: done, label: "完了", tone: violet }
  actors:
    - { id: main, label: "メインスレッド" }
    - { id: worker, label: "ワーカースレッド" }
  messages:
    - { id: make, from: main, to: main, label: "channel()でtxとrxを作る", key: setup }
    - { id: spawn, from: main, to: worker, label: "spawn(move || ...)", note: "txの所有権を渡す", key: setup }
    - { id: send, from: worker, to: main, label: "tx.send(String)", note: "所有権ごと送る", key: sent }
    - { id: recv, from: main, to: main, label: "rx.recv()で受け取る", key: sent }
    - { id: join, from: worker, to: main, label: "スレッド終了(joinで待つ)", key: done }
  steps:
    - short: "チャネル"
      send: [make]
      verdict: "送信側txと受信側rxの組を作る。まだスレッドは1つ"
    - short: "spawn"
      send: [spawn]
      verdict: "新しいスレッドが始まり、moveでtxの所有権がそちらへ移る"
    - short: "send"
      send: [send]
      verdict: "Stringの所有権ごとチャネルへ送られる。送った側はもう使えない"
    - short: "recv"
      send: [recv]
      verdict: "recvは値が届くまで待ち、届いたら取り出す"
    - short: "join"
      send: [join]
      verdict: "○ joinでスレッドの終了を待つ。出力は received: hello のあと done"
  summary: "共有メモリでなくメッセージで連携する。値の所有権が移動するので、データ競合が型で防がれる。"
tips:
  - "送信側を増やしたいときはtxをcloneし、複数の生産者から1つの受信側へ送るとよい。"
  - "スレッドのpanicはjoinの戻り値Errで検知できるため、joinの結果を捨てないとよい。"
  - "状態を共有したい場合は、チャネルでなくArc<Mutex<T>>が向くか比較して選ぶとよい。"
---

## 概要

`std::thread::spawn`で新しいスレッドを始め、`std::sync::mpsc`のチャネルで値を送り合うのがRustの並行処理の基本形。mpscは「multiple producer, single consumer(生産者は複数可、消費者は1つ)」の略。`String` のような値はコピーでなく所有権ごと移動するため(`Copy` 型の値はコピーされる)、送った側と受け取った側が同じデータを同時に触ることがなく、データ競合をコンパイル時に防げる。

## 基礎文法

```rust
use std::sync::mpsc;
use std::thread;

let (tx, rx) = mpsc::channel();
let handle = thread::spawn(move || {
    tx.send("hello".to_string()).unwrap(); // 所有権ごとチャネルへ送る
});
let msg = rx.recv().unwrap();    // 届くまで待つ
println!("received: {}", msg);
handle.join().unwrap();          // スレッドの終了を待つ
```

- `move`クロージャにより、キャプチャした変数(`tx`など)の所有権がスレッドへ移る。メイン側ではもう使えない
- `recv`は値が届くまでブロックする。送信側が全て消えてチャネルが閉じると`Err`を返す
- `join`はスレッドの終了を待ち、スレッド内でpanicが起きていれば`Err`を返す

## つまずきやすい点

- スレッドへ渡せる型には制限がある(`Send`トレイト)。`Rc`のようなスレッド安全でない型を渡そうとするとコンパイルエラーになり、代わりに`Arc`を使うよう促される
- `join`を呼ばずにメインスレッドが終了すると、プログラム全体が終わってワーカースレッドは途中で打ち切られる。完了を待つ必要がある処理は`join`する
- チャネルは「値を渡す」連携向きで、共有状態の更新には向かない。複数スレッドで同じ状態を読み書きする場合は`Arc<Mutex<T>>`を検討する

## 実装例(コード)

```rust
use std::sync::mpsc;
use std::thread;
fn main() {
    let (tx, rx) = mpsc::channel();
    let handle = thread::spawn(move || {
        tx.send("hello".to_string()).unwrap();
    });
    let msg = rx.recv().unwrap();
    println!("received: {}", msg);  // received: hello
    handle.join().unwrap();
    println!("done");               // done
}
```

## まとめ

`spawn`で処理を分け、チャネルで所有権ごと値を渡し、`join`で完了を待つ。共有メモリを介さないこの形が、データ競合を型で防ぐRustらしい並行処理の基本。
