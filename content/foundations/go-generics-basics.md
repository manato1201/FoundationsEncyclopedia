---
name: ジェネリクス
category: プログラミング言語
subcategory: Go
summary: Go 1.18で導入された型パラメータにより、型ごとに同じ関数を複製せずに済む。制約(constraint)で使える型の範囲を指定する。
operationSteps:
  - label: "型ごとに複製していた"
    note: "int用とstring用で同じ処理を2つ書く"
  - label: "型パラメータを導入する"
    note: "Map[T, U any] のように型を引数化する"
  - label: "制約で範囲を決める"
    note: "any は制限なし、comparable は比較可能など"
  - label: "呼び出し時に型が決まる"
    note: "引数から型が推論されることが多い"
  - label: "1つの定義で使い回す"
    note: "intからstringへの変換も同じ関数で書ける"
visual:
  kind: graph
  directed: true
  question: 型引数T・Uは、複製した2定義をどう1つにする?
  legend:
  - key: dup
    label: 型ごとに複製
    tone: amber
    mark: 複
  - key: gen
    label: ジェネリクス
    tone: green
    mark: 型
  - key: call
    label: 呼び出し
    tone: blue
    mark: 呼
  nodes:
  - id: dupint
    label: int用Map
    x: 14
    y: 22
  - id: dupstr
    label: string用Map
    x: 14
    y: 78
  - id: inint
    label: intの入力
    x: 48
    y: 18
  - id: instr
    label: stringの入力
    x: 48
    y: 82
  - id: generic
    label: Map[T, U]
    x: 72
    y: 50
  - id: out
    label: 変換結果
    x: 92
    y: 50
  edges:
  - from: inint
    to: generic
  - from: instr
    to: generic
  - from: generic
    to: out
  steps:
  - short: 複製
    nodes:
      dupint: dup
      dupstr: dup
    focus:
    - dupint
    - dupstr
    verdict: 同じ処理でも、型が違えば関数を2つ複製していた
  - short: 型引数
    nodes:
      generic: gen
    focus:
    - generic
    notes:
      generic: 定義は1つ
    verdict: 型パラメータT・Uで型そのものを引数化し、定義は1つになる
  - short: 制約
    focus:
    - generic
    notes:
      generic: any / comparable
    verdict: anyは制限なし、comparableは==で比較できる型だけに絞れる
  - short: 呼び出し
    nodes:
      inint: call
      instr: call
      out: call
    edges:
      inint>generic: call
      instr>generic: call
      generic>out: call
    focus:
    - inint
    - instr
    - generic
    verdict: 呼び出し側は引数から型が推論され、明示は多くの場合不要
  - short: 使い回し
    focus:
    - generic
    callout:
      value: 定義 2 → 1
      label: 複製が消える
    verdict: ○ 1つの定義で使い回せ、型の安全性はコンパイル時に保たれる
  summary: ジェネリクスは型を引数化し、複製なしで型安全な汎用関数を書ける。制約で許す型の範囲を決める。
tips:
  - 制約は必要な操作だけに絞る。any のままでは == や + などの演算が使えない。
  - 型推論できない呼び出しでは Map[int, string] のように型引数を明示する。
  - ジェネリクスが要るのは型だけが違う複製がある場合で、単一の型なら通常の関数でよい。
---

## 概要

ジェネリクス(generics)はGo 1.18で導入された仕組みで、関数や型に型パラメータを持たせられる。型だけが違う同じ処理を複製せずに済み、型の安全性はコンパイル時に検査される。

## 基礎文法

```go
package main

import "fmt"

func Map[T, U any](s []T, f func(T) U) []U {
	out := make([]U, len(s))
	for i, v := range s {
		out[i] = f(v)
	}
	return out
}

func main() {
	words := Map([]int{1, 2, 3}, func(x int) string {
		return fmt.Sprintf("#%d", x)
	})
	fmt.Println(words) // [#1 #2 #3]
}
```

- `[T, U any]`が型パラメータの宣言で、`any`は制約(制限なし)を表す
- `comparable`は`==`で比較できる型、`cmp.Ordered`(Go 1.21以降)は大小比較できる型の制約
- 型引数は引数から推論されることが多く、明示は必要な場合だけ書く

## つまずきやすい点

- 制約が`any`の型パラメータには、演算やメソッド呼び出しができない。必要な操作を制約に書く
- メソッドには型パラメータを追加できない。型に付けるか、通常の関数にする
- 何でもジェネリクス化すると読みにくくなる。複製が実在する場合に使う

## 実装例(コード)

```go
func Contains[T comparable](s []T, target T) bool {
	for _, v := range s {
		if v == target {
			return true
		}
	}
	return false
}
```
