---
name: 構造体とメソッド
category: プログラミング言語
subcategory: Go
summary: structでフィールドをまとめ、レシーバ付き関数としてメソッドを定義する。ポインタレシーバは元の値を書き換え、値レシーバはコピーを操作する。
operationSteps:
  - label: "structでフィールドを定義する"
    note: "Point は X と Y を持つ"
  - label: "リテラルで値を作る"
    note: "Point{X: 3, Y: 4} で初期化する"
  - label: "値レシーバで読む"
    note: "Len2 はコピーを受け取り、元を変えない"
  - label: "ポインタレシーバで書き換える"
    note: "Move は *Point を受け取り、その場で動かす"
  - label: "結果を確認する"
    note: "p は {4 3} になっている"
visual:
  kind: graph
  question: "値レシーバとポインタレシーバで、何が変わる?"
  directed: true
  legend:
    - { key: typ, label: "型の定義", tone: blue, mark: "型" }
    - { key: val, label: "値レシーバ（コピー）", tone: amber, mark: "値" }
    - { key: ptr, label: "ポインタレシーバ（本体）", tone: violet, mark: "指" }
    - { key: done, label: "書き換わった本体", tone: green, mark: "書" }
  nodes:
    - { id: point, label: "Point", x: 16, y: 16 }
    - { id: p, label: "p", x: 50, y: 52, hidden: true }
    - { id: copy, label: "コピー", x: 84, y: 16, hidden: true }
    - { id: addr, label: "&p", x: 16, y: 86, hidden: true }
  edges:
    - { from: point, to: p, label: "型" }
    - { from: p, to: copy, label: "Len2" }
    - { from: addr, to: p, label: "Move" }
  steps:
    - short: "定義"
      nodes: { point: typ }
      notes: { point: "XとYを持つ" }
      focus: [point]
      verdict: "type Point struct で X・Y の2フィールドを定義する"
    - short: "生成"
      nodes: { p: val }
      edges: { "point>p": typ }
      notes: { p: "{3, 4}" }
      focus: [p]
      verdict: "Point{X: 3, Y: 4} で本体pを作る"
    - short: "値レシーバ"
      nodes: { copy: val }
      edges: { "p>copy": val }
      notes: { copy: "{3, 4} を読むだけ", p: "{3, 4} 不変" }
      focus: [copy]
      callout: { value: "25", label: "Len2の戻り値" }
      verdict: "Len2は値レシーバ。コピーが作られ、本体pは変わらない"
    - short: "ポインタ"
      nodes: { addr: ptr }
      edges: { "addr>p": ptr }
      notes: { addr: "本体を指す", p: "{4, 3} 書き換わる" }
      focus: [addr, p]
      verdict: "Moveは *Point レシーバ。p.Move が自動で &p になり、本体がその場で書き換わる"
    - short: "確認"
      nodes: { p: done }
      notes: { p: "{4, 3}" }
      focus: [p]
      callout: { value: "p = {4, 3}", label: "出力" }
      verdict: "○ 書き換えたいメソッドはポインタレシーバにする"
  summary: "値レシーバはコピーを操作し、ポインタレシーバは元の値を書き換える。書き換えるメソッドはポインタにする。"
tips:
  - 書き換えが反映されないときは、メソッドが値レシーバになっていないか確認する。
  - 大きな構造体はコピーのコストを避けるためポインタレシーバに寄せることが多い。
  - フィールド名を小文字にすると他パッケージから見えなくなる。公開範囲は名前で決まる。
---

## 概要

構造体(struct)はフィールドをまとめる型で、メソッドはレシーバ付きの関数として定義する。クラスや継承はなく、構造体の埋め込み(embedding)で振る舞いを合成するのがGoの流儀になる。

## 基礎文法

```go
package main

import "fmt"

type Point struct{ X, Y int }

func (p Point) Len2() int        { return p.X*p.X + p.Y*p.Y }
func (p *Point) Move(dx, dy int) { p.X += dx; p.Y += dy }

func main() {
	p := Point{X: 3, Y: 4}
	fmt.Println(p.Len2()) // 25
	p.Move(1, -1)
	fmt.Println(p) // {4 3}
}
```

- 値レシーバはコピーを受け取るため、元の値は変わらない
- ポインタレシーバは元の値を書き換える。アドレス可能な変数なら`p.Move`と書ける
- フィールド名の大文字・小文字で、他パッケージへの公開・非公開が決まる

## つまずきやすい点

- 書き換えるつもりのメソッドが値レシーバだと、変更が捨てられて反映されない
- 値レシーバとポインタレシーバを混在させると、インターフェースを満たすかどうかが変わる
- 構造体の比較は全フィールドが比較可能な場合だけ`==`が使える

## 実装例(コード)

```go
type Named struct {
	Point // 埋め込み。X・Y・Len2・Move をそのまま使える
	Name  string
}
```
