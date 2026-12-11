---
name: 自作関数の基礎
category: プログラミング言語
subcategory: Go
masteryBadge: done
summary: Goの関数は複数の戻り値を返せる点が最大の特徴。エラーハンドリングの慣習と密接に結びついている。
operationSteps:
  - label: "funcで関数を定義する"
    note: "名前・引数・戻り値の型を書く"
  - label: "複数の戻り値を返す"
    note: "値とエラーなど、複数の値を、同時に返せる"
  - label: "呼び出し側で受け取る"
    note: "result, err := f() のように、複数の値を受ける"
  - label: "errorを確認する"
    note: "err が nil でなければ、失敗として扱う"
  - label: "使わない値は_で捨てる"
    note: "不要な戻り値は、空識別子 _ で無視する"
visual:
  kind: trace
  question: divide(10, 0) は、結果とエラーのどちらをどう返す?
  language: go
  code: |-
    func divide(a, b float64) (float64, error) {
        if b == 0 {
            return 0, errors.New("ゼロ除算はできません")
        }
        return a / b, nil
    }

    result, err := divide(10, 0)
    if err != nil {
        fmt.Println("失敗:", err)
    }

    _, max := minMax([]int{3, 1, 4, 1, 5})
    fmt.Println(max)
  vars:
    - id: result
      label: result
    - id: err
      label: err
    - id: max
      label: max
  panes:
    - vars
    - output
  steps:
    - short: 定義
      line: 1
      verdict: func divide(a, b float64) (float64, error) と、戻り値の型を2つ並べる
    - short: 2値返す
      line: 3
      verdict: b が 0 なので、結果 0 と error を同時に return する
    - short: 受け取る
      line: 8
      set:
        result: '0'
        err: '"ゼロ除算はできません"'
      verdict: result, err := divide(10, 0) で、2つの戻り値をそのまま受ける
    - short: err確認
      line: 10
      output: '失敗: ゼロ除算はできません'
      verdict: ○ err が nil でないので失敗として扱い、result は使わない
    - short: _で捨てる
      line: 14
      set:
        max: '5'
      output: '5'
      verdict: 使わない min は _ で捨て、max の 5 だけを受け取る
  summary: Go の関数は複数値を返せる。慣習として (結果, error) を返し、呼び出し側は err を必ず確認する。不要な値は _ で明示的に捨てる。
tips:
  - 同じ名前の関数を引数違いで増やせないので、名前を分けるか可変長引数で代用するとよい
  - 戻り値が増えてきたら、受け取り側で _ が並んでいないか見て、関数の責務を疑うとよい
  - err を _ で捨てる前に、その失敗を本当に無視してよいか一度確かめる
---

## 概要

Goの関数定義は`func`キーワードで始まる。最大の特徴は、[C#](/foundations/csharp-custom-functions-basics)や多くの言語と異なり、1つの関数が複数の値を同時に返せる点で、この機能は[Goのエラーハンドリング](/foundations/go-error-handling)の「`(結果, error)`を返す」という慣習の土台になっている。

## 基礎文法

```go
func add(a int, b int) int {
    return a + b
}

// 同じ型の引数はまとめて書ける
func multiply(a, b int) int {
    return a * b
}

// 複数の戻り値
func divide(a, b float64) (float64, error) {
    if b == 0 {
        return 0, errors.New("ゼロ除算はできません")
    }
    return a / b, nil
}

// 名前付き戻り値
func minMax(numbers []int) (min, max int) {
    min, max = numbers[0], numbers[0]
    for _, n := range numbers {
        if n < min { min = n }
        if n > max { max = n }
    }
    return // 名前付き戻り値は明示的な値なしでreturnできる
}
```

## つまずきやすい点

- Goには関数のオーバーロード(同じ名前で引数の型・数が異なる複数の関数を定義すること)がない。[C#](/foundations/csharp-custom-functions-basics)や[Java](/foundations/java-custom-functions-basics)に慣れていると不便に感じるが、関数名を変える、または可変長引数(`...int`)で代用するのがGoの流儀
- 複数の戻り値のうち一部だけを使いたい場合でも、Goでは基本的に全ての戻り値を受け取る必要がある(使わない値は`_`で明示的に無視する)。この省略できない設計により、「エラーを返す関数なのに、エラーチェックを忘れる」というミスを構造的に減らしている
- 関数自体も値として変数に代入したり、他の関数の引数として渡したりできる(第一級関数)。[Goroutineの基礎](/foundations/go-goroutines-basics)で`go func(...) { ... }()`のように無名関数を直接起動できるのは、この性質を利用している

## 実装例(コード)

```go
// 複数戻り値のうち一部だけを使う(_で明示的に無視する)
_, max := minMax([]int{3, 1, 4, 1, 5})
fmt.Println(max) // 5
```
