---
name: モジュールとパッケージ
category: プログラミング言語
subcategory: Go
summary: go.modがモジュール(依存管理の単位)を、ディレクトリがパッケージ(コードの単位)を決める。大文字で始まる名前だけが外から見える。
operationSteps:
  - label: "go.modでモジュールを宣言する"
    note: "module行がモジュールのパスになる"
  - label: "ディレクトリがパッケージになる"
    note: "同じフォルダのファイルは同じpackage名"
  - label: "大文字で公開する"
    note: "大文字始まりの名前だけ外から使える"
  - label: "importパスで読み込む"
    note: "モジュールパス+フォルダの相対位置"
  - label: "依存をgo.modとgo.sumで固定する"
    note: "版とチェックサムが記録される"
visual:
  kind: graph
  question: "mainから、どのパッケージの何が見える?"
  directed: true
  legend:
    - { key: visible, label: "見える", tone: green, mark: "○" }
    - { key: hidden, label: "見えない", tone: gray, mark: "×" }
    - { key: dep, label: "依存", tone: blue, mark: "依" }
  nodes:
    - { id: main, label: "main", x: 10, y: 50 }
    - { id: calc, label: "calc", x: 45, y: 25 }
    - { id: add, label: "Add", x: 82, y: 12 }
    - { id: helper, label: "helper", x: 82, y: 40 }
    - { id: ext, label: "外部lib", x: 45, y: 78 }
  edges:
    - { from: main, to: calc }
    - { from: calc, to: add }
    - { from: calc, to: helper }
    - { from: main, to: ext }
  steps:
    - { nodes: { main: dep }, focus: [main], verdict: "go.modのmodule行が、このコード全体のモジュールパスを決める" }
    - { nodes: { calc: dep }, edges: { "main>calc": dep }, focus: [calc], verdict: "calcフォルダのファイルはpackage calc。フォルダ=パッケージ" }
    - { nodes: { add: visible, helper: hidden }, edges: { "calc>add": visible, "calc>helper": hidden }, verdict: "○ 大文字のAddは公開、小文字のhelperはパッケージ内だけ" }
    - { edges: { "main>calc": visible }, focus: [main, calc], verdict: "importはモジュールパスにフォルダ位置を続けたパスで書く" }
    - { nodes: { ext: dep }, edges: { "main>ext": dep }, focus: [ext], verdict: "外部依存の版はgo.mod、チェックサムはgo.sumに記録される" }
  summary: "モジュールは依存の単位、パッケージは公開範囲の単位。公開は名前の大文字・小文字で決まる。"
tips:
  - "go mod tidyで、使っていない依存の削除と不足の追加をまとめて行える"
  - "internalフォルダ配下は、その親を起点とする範囲からしかimportできない"
  - "公開したいものだけ大文字にする。小文字のままなら後から公開に変えられる"
---

## 概要

Goのコード構成は2つの単位で決まる。モジュールは依存関係を管理する単位で、`go.mod`ファイルのある場所が起点になる。パッケージはコードをまとめる単位で、原則として1つのディレクトリが1つのパッケージに対応する。

## 基礎文法

```text
example.com/myapp/        <- go.mod のある場所(モジュールの起点)
  go.mod                  <- module example.com/myapp と宣言
  main.go                 <- package main
  calc/
    calc.go               <- package calc
```

```go
package calc

// Add は公開される(大文字始まり)
func Add(a, b int) int { return helper(a, b) }

// helper はパッケージ内だけ(小文字始まり)
func helper(a, b int) int { return a + b }
```

```go
import "example.com/myapp/calc" // モジュールパス + フォルダ位置

sum := calc.Add(1, 2)
```

## よくある誤解

- `public`のようなキーワードはない。名前の先頭が大文字かどうかだけで公開・非公開が決まる
- パッケージ名はフォルダ名と一致させるのが慣習だが、宣言するのはファイル側の`package`行である

## つまずきやすい点

- 同じフォルダに異なる`package`名のファイルを置くとエラーになる(テスト用の`xxx_test`パッケージは例外)
- `internal`という名前のフォルダ配下は、その親ディレクトリを起点とする範囲からしかimportできない。公開範囲を絞る仕組みとして使える
- 依存の版は`go.mod`、内容のチェックサムは`go.sum`に記録される。両方をリポジトリに含めるのが通常

## 実装例(コード)

```go
// go.mod
// module example.com/myapp
//
// go 1.22   <- 想定するGoの版(例)

package main

import (
    "fmt"

    "example.com/myapp/calc"
)

func main() {
    fmt.Println(calc.Add(1, 2)) // 3
    // calc.helper(1, 2) は小文字なのでコンパイルエラー
}
```

## まとめ

モジュール(`go.mod`)が依存の単位、パッケージ(フォルダ)が公開範囲の単位。公開は大文字始まり、importはモジュールパスからの位置で書く。
