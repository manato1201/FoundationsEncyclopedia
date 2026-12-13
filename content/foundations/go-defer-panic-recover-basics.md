---
name: defer・panic・recover
category: プログラミング言語
subcategory: Go
summary: deferは関数の終了時に後始末を実行する予約で、後から登録したものが先に動く。panicは異常終了の伝播、recoverはそれを受け止める仕組み。
operationSteps:
  - label: "deferを2つ登録する"
    note: "登録した時点ではまだ実行されない"
  - label: "関数本体を実行する"
    note: "本体の出力が先に出る"
  - label: "panicが起きる"
    note: "異常が起きると関数の実行が巻き戻る"
  - label: "deferが逆順に実行される"
    note: "後から登録したものが先に動く(LIFO)"
  - label: "recoverで受け止める"
    note: "deferの中でrecoverするとpanicを止められる"
visual:
  kind: tree
  mode: stack
  question: "defer は、どの順で実行される?"
  valueLabel: "実行順"
  legend:
    - { key: done, label: "実行済み", tone: green, mark: "✓" }
    - { key: waiting, label: "予約済み", tone: amber, mark: "待" }
  items:
    - { id: d1, label: "defer 1つ目", note: "先に登録" }
    - { id: d2, label: "defer 2つ目", note: "後に登録" }
    - { id: body, label: "関数本体", note: "通常の処理" }
    - { id: rec, label: "recover(defer内)", note: "defer の中で呼ぶ" }
  steps:
    - { short: "登録", state: { d1: waiting, d2: waiting }, verdict: "defer は登録だけされ、その場では実行されない" }
    - { short: "本体", run: [body], state: { body: done }, values: { body: "1番目" }, verdict: "関数本体が先に実行される" }
    - { short: "panic", focus: [body], verdict: "panic が起きると本体は中断され、巻き戻しが始まる" }
    - { short: "逆順", run: [d2, d1], state: { d2: done, d1: done }, values: { d2: "2番目", d1: "3番目" }, verdict: "○ defer は後から登録したものが先に実行される(LIFO)" }
    - { short: "recover", run: [rec], state: { rec: done }, verdict: "巻き戻し中のいずれかの defer の中で recover すると panic を受け止め、プログラムを続けられる" }
  summary: "defer は関数の終了時に LIFO で実行される。panic の巻き戻し中も defer は動き、recover で受け止められる。"
tips:
  - defer の引数は登録した時点で評価される。ループ変数を渡すときは値が固定される点に注意する。
  - ファイルの Close は開いた直後に defer すると、早期 return でも閉じ忘れを避けやすい。
  - recover は defer の中から直接呼んだときだけ効く。通常の関数呼び出しでは受け止められない。
---

## 概要

`defer`は、関数の終了時に実行する処理を予約する仕組み。ファイルのクローズやロックの解放など、後始末を確保した場所の近くに書ける。`panic`は回復不能な異常で実行を巻き戻し、`recover`はその巻き戻しを受け止める。

## 基礎文法

```go
package main

import "fmt"

func main() {
	defer fmt.Println("defer1")
	defer fmt.Println("defer2")
	fmt.Println("body")
}
// 出力: body / defer2 / defer1 の順
```

```go
func safe() {
	defer func() {
		if r := recover(); r != nil {
			fmt.Println("recovered:", r)
		}
	}()
	panic("bad")
}
```

- deferは後から登録したものが先に実行される(LIFO)
- deferの引数は登録時点で評価される
- panicが起きても、巻き戻しの途中でdeferは実行される

## つまずきやすい点

- 通常のエラー処理にpanicを使わない。Goではerrorを返すのが基本で、panicは回復不能な場合に限る
- `recover`はdeferした関数の中から直接呼んだときだけ有効になる
- ループの中でdeferを積み続けると、関数が終わるまで解放が遅れる

## 実装例(コード)

```go
f, err := os.Open("data.txt")
if err != nil {
	return err
}
defer f.Close() // 関数の終了時に必ず閉じる
```
