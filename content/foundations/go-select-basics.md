---
name: select文
category: プログラミング言語
subcategory: Go
summary: selectは複数のチャネル操作のうち、準備できたものを1つ選んで実行する。defaultがあると待たずに進み、time.Afterと組み合わせるとタイムアウトになる。
operationSteps:
  - label: "2つのチャネルを用意する"
    note: "ch1 と ch2 のどちらかから受け取りたい"
  - label: "selectで待ち受ける"
    note: "準備できたケースが1つ選ばれる"
  - label: "値が届いたケースが進む"
    note: "ch1 に値があればそのケースを実行する"
  - label: "複数準備できたらランダムに選ぶ"
    note: "偏りを避けるため選択はランダムになる"
  - label: "defaultやタイムアウトを足す"
    note: "待たずに進む、または期限で打ち切る"
visual:
  kind: zones
  question: "select は、どのチャネルを選ぶ?"
  legend:
    - { key: val, label: "届いた値", tone: green, mark: "値" }
    - { key: wait, label: "待機・空", tone: amber, mark: "待" }
    - { key: pick, label: "選ばれたケース", tone: blue, mark: "選" }
  zones:
    - { id: ch1, label: "ch1" }
    - { id: main, label: "select(main)", note: "1つだけ選ぶ" }
    - { id: ch2, label: "ch2" }
  arrows: false
  items:
    - { id: empty1, label: "空" }
    - { id: empty2, label: "空" }
    - { id: wait, label: "待機中…" }
    - { id: v1, label: "値A" }
    - { id: v2, label: "値B" }
    - { id: dice, label: "どちらか1つをランダムに" }
    - { id: timer, label: "⏰ 期限切れ" }
  steps:
    - short: "用意"
      place: { empty1: ch1, empty2: ch2, wait: main }
      state: { empty1: wait, empty2: wait, wait: wait }
      verdict: "ch1とch2、どちらかから受け取りたい。両方まだ空"
    - short: "待受"
      highlight: [wait]
      zoneFocus: [main]
      callout: { value: "待機", label: "どちらも未着" }
      verdict: "どちらも準備できていなければ、select全体がブロックして待つ"
    - short: "受信"
      place: { empty1: null, wait: null, v1: main }
      state: { v1: pick }
      highlight: [v1]
      callout: { value: "ch1", label: "選ばれたケース" }
      verdict: "ch1に値Aが届いた。そのケースだけが実行される"
    - short: "競合"
      place: { v2: ch2, dice: main }
      state: { v2: val, dice: pick }
      highlight: [v1, v2, dice]
      verdict: "両方同時に準備できていたら、選ばれるのはランダムに1つだけ。もう一方は残る"
    - short: "期限"
      place: { v1: null, v2: null, dice: null, timer: main }
      state: { timer: wait }
      highlight: [timer]
      verdict: "○ time.Afterのケースを足すと、期限で打ち切るタイムアウトになる"
  summary: "selectは準備できたケースを1つだけ実行する。defaultで待たずに進み、time.Afterでタイムアウトを付けられる。"
tips:
  - default を付けると待たずに進むため、ループで回すと CPU を空回りさせることがある。
  - close されたチャネルは常に受信可能になるため、nil を代入してケースを無効化する。
  - タイムアウトは time.After を select のケースに入れるのが定石で、期限は呼び出しごとに作る。
---

## 概要

`select`文は、複数のチャネル操作のうち準備できたものを1つ選んで実行する。どのケースも準備できていなければ全体がブロックし、複数が同時に準備できていればランダムに1つが選ばれる。

## 基礎文法

```go
package main

import "fmt"

func main() {
	ch1 := make(chan string, 1)
	ch2 := make(chan string, 1)
	ch1 <- "A"

	select {
	case msg := <-ch1:
		fmt.Println("ch1:", msg) // こちらが選ばれる
	case msg := <-ch2:
		fmt.Println("ch2:", msg)
	default:
		fmt.Println("none")
	}
}
```

- `default`があると、どのケースも準備できていないときに待たずに進む
- `time.After`のケースを足すとタイムアウトになる
- 送信ケース(`case ch <- v:`)も書ける

## つまずきやすい点

- closeされたチャネルからの受信は常に成功する(ゼロ値が返る)ため、そのケースが選ばれ続ける。変数に`nil`を入れて無効化する
- `default`付きのselectをループで回すと、待機なしの空回りでCPUを消費する
- 選ばれなかったケースの受信は行われない。値はチャネルに残る

## 実装例(コード)

```go
select {
case msg := <-ch:
	fmt.Println(msg)
case <-time.After(3 * time.Second):
	fmt.Println("timeout")
}
```
