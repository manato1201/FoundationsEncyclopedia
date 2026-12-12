---
name: Goroutineの基礎
category: プログラミング言語
subcategory: Go
masteryBadge: next
summary: goキーワード1つで起動できる軽量な並行処理単位。OSスレッドより遥かに軽く、大量に生成できる。
operationSteps:
  - label: "関数をgoで起動する"
    note: "go f() で、新しいGoroutineが始まる"
  - label: "並行して実行される"
    note: "呼び出し元は待たず、すぐに次へ進む"
  - label: "軽量なので大量に作れる"
    note: "OSのスレッドより、はるかに軽い"
  - label: "終了を待つ"
    note: "WaitGroupやチャネルで、完了を待つ"
  - label: "main終了で全体が終わる"
    note: "main関数が終わると、残りのGoroutineも終了する"
visual:
  kind: zones
  question: go で起動した5つの処理は、main とどう並行して進む?
  legend:
    - key: run
      label: 実行中
      tone: green
      mark: ▶
    - key: wait
      label: 完了待ち
      tone: amber
      mark: 待
    - key: done
      label: 完了
      tone: blue
      mark: 済
  zones:
    - id: main
      label: main
    - id: running
      label: 並行実行中
    - id: finished
      label: 完了
  items:
    - id: g0
      label: G0
    - id: g1
      label: G1
    - id: g2
      label: G2
    - id: g3
      label: G3
    - id: g4
      label: G4
  steps:
    - short: goで起動
      place:
        g0: running
        g1: null
        g2: null
        g3: null
        g4: null
      state:
        g0: run
      zoneFocus:
        - running
      verdict: go func(n int){...}(0) で G0 が別に走り出し、main は待たずに次へ進む
    - short: 並行実行
      place:
        g1: running
        g2: running
        g3: running
        g4: running
      state:
        g1: run
        g2: run
        g3: run
        g4: run
      zoneFocus:
        - running
      verdict: 5つ全部が並行して実行される。順序は決まっていない
    - short: 軽量
      callout:
        value: 数KB〜
        label: 初期スタック(目安)
      approx: true
      verdict: 初期スタックは数KB程度と軽く、数万〜数十万の同時生成も珍しくない
    - short: 終了を待つ
      place:
        g0: finished
        g1: finished
        g2: finished
        g3: finished
      state:
        g0: done
        g1: done
        g2: done
        g3: done
        g4: run
      zoneFocus:
        - finished
      verdict: wg.Wait() で待っているのはmain側。G4はまだ実行中で、終わるまではmainも進まない
    - short: main終了
      place:
        g4: finished
      state:
        g4: done
      verdict: △ 全員完了してから main が終わる。待たなければ、実行途中の G も強制終了される
  summary: go キーワードで軽量な Goroutine が並行に走る。完了を待ちたいときは WaitGroup やチャネルで明示的に同期する。
tips:
  - ループで起動するときは、ループ変数を引数で明示的に渡して共有の罠を避けるとよい
  - 起動した処理が途中で消える場合は、main の終了より先に WaitGroup で待っているか確かめる
  - 共有データを複数 Goroutine が触る箇所は、チャネルか Mutex で守られているか確かめる
---

## 概要

Goroutineは、Go言語における並行処理の基本単位。`go`キーワードを関数呼び出しの前に付けるだけで、その関数を新しいGoroutineとして非同期に実行できる。OSスレッドと比べて生成コストが非常に低く(初期スタックサイズが数KB程度)、数万〜数十万のGoroutineを同時に扱うプログラムも珍しくない。

## 基礎文法

```go
func fetchData(url string, ch chan<- string) {
    resp, _ := http.Get(url)
    body, _ := io.ReadAll(resp.Body)
    ch <- string(body) // チャネル経由で結果を返す
}

func main() {
    ch := make(chan string)
    go fetchData("https://example.com", ch) // 新しいGoroutineで実行
    result := <-ch // 結果を待つ
    fmt.Println(result)
}
```

## つまずきやすい点

- `go`で起動したGoroutineは、`main`関数が終了すると実行途中でも強制終了される。バックグラウンド処理の完了を待ちたい場合は`sync.WaitGroup`やチャネルで明示的に同期する必要がある
- ループの中でGoroutineを起動する際、ループ変数をクロージャで直接キャプチャすると(Go 1.22より前のバージョンでは)全てのGoroutineが同じ変数を共有してしまい、意図しない値になることがある。ループ変数を関数の引数として明示的に渡すのが安全な書き方
- Goroutineを大量に起動しても、それだけで自動的に安全に並行処理ができるわけではない。共有データへの同時アクセスは[チャネル](/foundations/go-channels-basics)や`sync.Mutex`で保護する必要がある

## 実装例(コード)

```go
var wg sync.WaitGroup
for i := 0; i < 5; i++ {
    wg.Add(1)
    go func(n int) { // 引数として明示的に渡す
        defer wg.Done()
        fmt.Println(n)
    }(i)
}
wg.Wait() // 全てのGoroutineの完了を待つ
```
