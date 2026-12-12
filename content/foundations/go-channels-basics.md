---
name: チャネルによる通信
category: プログラミング言語
subcategory: Go
summary: Goroutine間でデータを安全にやり取りするための通信路。「共有メモリを使わずに通信することで状態を共有する」という設計思想の中核。
operationSteps:
  - label: "チャネルを作る"
    note: "make(chan int) で、値を受け渡す通り道を作る"
  - label: "送る側が値を送る"
    note: "ch <- 値 で送る"
  - label: "受ける側が値を受け取る"
    note: "値 := <-ch で受け取る"
  - label: "同期される"
    note: "バッファがないチャネルは、送受信が揃うまで待つ"
  - label: "closeで終わりを知らせる"
    note: "送り終えたら close し、受け側は range で終わりまで受ける"
visual:
  kind: sequence
  question: バッファなしチャネルで 42 を送ると、送る側はどうなる?
  legend:
    - key: local
      label: 手元の処理
      tone: gray
      mark: ・
    - key: send
      label: 送信
      tone: blue
      mark: →
    - key: recv
      label: 受信
      tone: green
      mark: 受
    - key: wait
      label: ブロック中
      tone: amber
      mark: 待
  actors:
    - id: sender
      label: 送る側
      note: goroutine
    - id: ch
      label: ch
      note: chan int
    - id: receiver
      label: 受ける側
      note: main
  messages:
    - id: make
      from: receiver
      to: receiver
      label: make(chan int)
      note: バッファなし
      key: local
    - id: send42
      from: sender
      to: ch
      label: ch <- 42
      note: 受信側が来るまで待つ
      key: send
    - id: recv42
      from: ch
      to: receiver
      label: value := <-ch
      note: 42 を受け取る
      key: recv
    - id: sync
      from: sender
      to: sender
      label: 送信完了
      note: 受け渡しが揃った瞬間に進める
      key: local
    - id: close
      from: sender
      to: ch
      label: close(ch)
      note: もう送らない合図
      key: send
    - id: zero
      from: ch
      to: receiver
      label: range 終了
      note: close後は、残りを受け切るとrangeが終了する(通常受信ではゼロ値が返る)
      key: recv
  steps:
    - short: 作る
      send:
        - make
      verdict: make(chan int) で、int を受け渡す通り道 ch ができる
    - short: 送る
      send:
        - send42
      state:
        sender: wait
      verdict: △ ch <- 42 は、受信側がいなければその場でブロックする
    - short: 受ける
      send:
        - recv42
      state:
        receiver: recv
      verdict: value := <-ch で 42 が渡り、受ける側が進めるようになる
    - short: 同期
      send:
        - sync
      state:
        sender: send
      verdict: ○ バッファなしでは送受信が揃った時点で両方が進む。受け渡し自体が同期になる
    - short: close
      send:
        - close
        - zero
      state:
        ch: recv
      verdict: close(ch) で終わりを知らせ、受け側は range で最後まで受け切れる
  summary: チャネルは値の受け渡しと同期を同時に行う。バッファなしは送受信が揃うまで待ち、close は「もう来ない」の合図。
tips:
  - 送信が止まって見えたら、受信側が本当に待っているか、バッファ容量の指定漏れがないか確かめる
  - close は送る側だけが行い、close 後の送信が起きない順序になっているか確かめるとよい
  - 複数チャネルを待つときは time.After を select に入れて、無期限ブロックを避けるとよい
---

## 概要

チャネル(channel)は、Goroutine同士がデータを送受信するための型付きの通信路。Go言語の並行処理の哲学は "Don't communicate by sharing memory; share memory by communicating"(メモリを共有して通信するな、通信することでメモリを共有せよ)という言葉に集約され、チャネルはその中核をなす。

## 基礎文法

```go
ch := make(chan int)       // バッファなしチャネル
bufferedCh := make(chan int, 10) // バッファ付き(容量10)チャネル

go func() {
    ch <- 42 // チャネルへ送信(受信側がいなければブロックする)
}()

value := <-ch // チャネルから受信(送信されるまでブロックする)
```

- バッファなしチャネル: 送信と受信が同時に揃わないとブロックする(同期的な受け渡し)
- バッファ付きチャネル: バッファが埋まるまでは送信側がブロックしない(非同期的な受け渡し)

## つまずきやすい点

- 受信者がいないチャネルに送信し続けたり、送信者がいないチャネルから受信しようとしたりすると、Goroutineが永久にブロックされる(デッドロック)。特にバッファなしチャネルはこの罠にはまりやすい
- チャネルを`close()`した後にさらに送信しようとするとpanicになる。一方、`close()`されたチャネルからの受信はゼロ値を即座に返すため、`close`の意味(「もうデータは来ない」という合図)を正しく理解しておく必要がある
- `select`文で複数のチャネルを待つ際、どのケースも準備できていない場合は全体がブロックする。タイムアウトを設けたい場合は`time.After`をケースの1つとして組み込むのが定石

## 実装例(コード)

```go
select {
case msg := <-ch:
    fmt.Println("受信:", msg)
case <-time.After(3 * time.Second):
    fmt.Println("タイムアウト")
}
```
