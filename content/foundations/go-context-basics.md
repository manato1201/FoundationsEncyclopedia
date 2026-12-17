---
name: contextによるキャンセルと期限
category: プログラミング言語
subcategory: Go
summary: context.Contextを関数へ渡し、キャンセルや期限切れを呼び出し先へ伝える仕組み。終わるべき処理を止めるための合図になる。
operationSteps:
  - label: "親contextを作る"
    note: "context.Background()が起点になる"
  - label: "期限付きcontextを作る"
    note: "WithTimeoutで子contextとcancel関数を得る"
  - label: "処理へ渡す"
    note: "第一引数ctxとして関数へ渡すのが慣習"
  - label: "Doneで待つ"
    note: "selectでctx.Done()と通常の完了を待つ"
  - label: "cancelで片付ける"
    note: "defer cancel()で資源を解放する"
visual:
  kind: graph
  directed: true
  question: "期限が切れたら、処理中の関数はどう止まる?"
  legend:
    - { key: pass, label: "渡す", tone: blue, mark: "渡" }
    - { key: cancel, label: "キャンセル", tone: pink, mark: "止" }
    - { key: done, label: "片付け", tone: green, mark: "終" }
  nodes:
    - { id: caller, label: "呼び出し側", x: 16, y: 20 }
    - { id: ctx, label: "ctx", x: 50, y: 82, hidden: true }
    - { id: worker, label: "処理", x: 84, y: 20, hidden: true }
  edges:
    - { id: e1, from: caller, to: ctx, label: "WithTimeout" }
    - { id: e2, from: caller, to: worker, label: "ctxを渡す" }
    - { id: e3, from: ctx, to: worker, label: "Done" }
  steps:
    - short: "親を作る"
      nodes: { caller: pass }
      notes: { caller: "Background()" }
      focus: [caller]
      verdict: "Background()はキャンセルされない起点のcontext"
    - short: "期限付き"
      nodes: { ctx: pass }
      edges: { e1: pass }
      notes: { caller: "cancel取得", ctx: "期限2秒" }
      focus: [ctx]
      verdict: "WithTimeoutは子contextとcancel関数の組を返す"
    - short: "処理へ渡す"
      nodes: { worker: pass }
      edges: { e2: pass }
      notes: { worker: "待機中" }
      focus: [worker]
      verdict: "処理はselectで結果とctx.Done()の両方を待つ"
    - short: "Doneで止まる"
      nodes: { ctx: cancel, worker: cancel }
      edges: { e3: cancel }
      notes: { ctx: "Done閉じた", worker: "Err返却" }
      focus: [worker]
      verdict: "○ Done()が閉じたら処理をやめ、ctx.Err()(DeadlineExceeded)を返せる"
    - short: "片付ける"
      nodes: { caller: done, ctx: done }
      edges: { e1: done }
      notes: { caller: "", ctx: "解放済み", worker: "終了" }
      focus: [caller, ctx]
      verdict: "○ 期限前に終わってもdefer cancel()で片付ける"
  summary: "contextは強制終了ではなく合図。受け取った側がDone()を見て自分で止まることで初めて効く。"
tips:
  - "ctxは第一引数で渡し、構造体に保存せず、nilを渡さないのがGoの慣習"
  - "cancelは必ず呼ぶ。defer cancel()をWithTimeoutの直後に書くと漏れにくい"
  - "WithValueはリクエスト範囲の値だけに使い、通常の引数の代わりにしない"
---

## 概要

`context.Context`は、キャンセル・期限・リクエスト範囲の値を、呼び出しの連鎖へ伝えるための型。HTTPリクエストが切断された、全体の期限が来た、といった「もう続けなくてよい」事情を、深い階層の関数まで届ける。

重要なのは、contextが処理を強制的に止めるわけではないこと。受け取った側が`ctx.Done()`チャネルや`ctx.Err()`を確認し、自分で処理を中断して初めて効く。

## 基礎文法

```go
ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
defer cancel() // 期限前に終わっても必ず呼ぶ

select {
case result := <-resultCh:
    fmt.Println(result)
case <-ctx.Done():
    fmt.Println("中止:", ctx.Err()) // DeadlineExceeded など
}
```

- `context.Background()`: 起点になる親context。キャンセルされない
- `WithCancel` / `WithTimeout` / `WithDeadline`: 子contextと`cancel`関数を返す。親がキャンセルされると子もキャンセルされる
- `ctx.Done()`: キャンセル時に閉じるチャネル。`select`で待つのが定石
- `ctx.Err()`: キャンセル後は`context.Canceled`か`context.DeadlineExceeded`、それ以前は`nil`

## よくある誤解

- 「contextを渡せば自動で止まる」わけではない。`Done()`を見ない処理は止まらない
- `cancel`は「失敗したときだけ呼ぶもの」ではない。呼ばないと、期限までタイマーなどの資源が残る

## つまずきやすい点

- `ctx`を構造体のフィールドに保存すると、どの呼び出しの期限なのか分かりにくくなる。原則として引数で渡す
- `WithValue`で通常のパラメータまで運ぶと、関数の入力が型から読めなくなる。リクエストIDのような横断的な値に限る
- キーの衝突を避けるため、`WithValue`のキーには非公開の独自型を使うのが慣習

## 実装例(コード)

```go
package main

import (
    "context"
    "fmt"
    "time"
)

func work(ctx context.Context) error {
    select {
    case <-time.After(5 * time.Second):
        return nil // 本来の処理が終わったつもり
    case <-ctx.Done():
        return ctx.Err()
    }
}

func main() {
    ctx, cancel := context.WithTimeout(context.Background(), time.Second)
    defer cancel()
    fmt.Println(work(ctx)) // context deadline exceeded
}
```

## まとめ

contextは「止めてよい」という合図を運ぶ仕組みで、止まるかどうかは受け手次第。期限付きで作ったら`defer cancel()`、処理側は`select`で`Done()`を待つ、の2点が基本形。
