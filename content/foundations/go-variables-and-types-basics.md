---
name: 変数宣言と型の基礎
category: プログラミング言語
subcategory: Go
masteryBadge: done
summary: Goは静的型付けだが、:=という短縮記法による型推論を多用する、簡潔さを重視した文法を持つ。
operationSteps:
  - label: "varで宣言する"
    note: "var x int = 1 のように、型を書ける"
  - label: ":=で短く宣言する"
    note: "x := 1 で、型が推論される(関数の中で使える)"
  - label: "ゼロ値で初期化される"
    note: "宣言だけだと、型ごとの初期値(0、\"\" など)になる"
  - label: "型が合わない代入はエラー"
    note: "静的型付けなので、型の変換は明示する"
  - label: "使わない変数はエラー"
    note: "宣言したのに使わない変数は、コンパイルエラーになる"
visual:
  kind: trace
  question: var count int とだけ書くと、count には何が入る?
  language: go
  code: |-
    var score int = 100
    count := 10
    message := "Hello"
    fmt.Println(score, count, message)

    var hp int
    var name string
    var active bool
    fmt.Println(hp, name, active)

    // score = "100"  // 型が合わずエラー
    // unused := 1    // 使わない変数はエラー
  vars:
    - id: score
      label: score
    - id: count
      label: count
    - id: message
      label: message
    - id: hp
      label: hp
    - id: name
      label: name
    - id: active
      label: active
  panes:
    - vars
    - output
  steps:
    - short: varで宣言
      line: 1
      set:
        score: 100 (int)
      verdict: var score int = 100 と、型を明示して宣言できる
    - short: ':=で短く'
      line: 2
      set:
        count: 10 (int)
        message: '"Hello" (string)'
      verdict: count := 10 は型推論つきの短縮宣言。関数の中でのみ使える
    - short: ゼロ値
      line: 9
      set:
        hp: '0'
        name: '""'
        active: 'false'
      output: 0  false
      verdict: ○ 初期化しなくてもゼロ値が入る。int は 0、string は空、bool は false
    - short: 型違いはエラー
      line: 11
      verdict: × score = "100" は int に文字列を入れるのでコンパイルエラーになる
    - short: 未使用はエラー
      line: 12
      verdict: × 宣言したのに使わない変数もコンパイルエラー。消し忘れにすぐ気づける
  summary: Go は静的型付けで、:= による型推論を多用する。未初期化でもゼロ値が入り、型違いと未使用変数はコンパイルエラー。
tips:
  - パッケージレベルでは := が使えないので、関数の外では var で書いているか確かめる
  - 既存の変数へ := を使うと新しい変数を作ることがあるので、外側の変数が更新されるか確かめる
  - ゼロ値のまま使ってよいか迷う変数は、宣言と同時に初期値を書いて意図を示すとよい
---

## 概要

Goは静的型付け言語だが、`var`による明示的な宣言に加え、`:=`という短縮代入演算子で型推論を伴う変数宣言ができる。この`:=`はGo特有の記法で、関数内でのみ使え、パッケージレベル(関数の外)では使えないという制約がある。

## 基礎文法

```go
var score int = 100    // 明示的な型宣言
var name string = "Player"
var isActive bool = true

count := 10              // :=による短縮宣言(型推論、関数内でのみ使用可)
message := "Hello"

const MaxHp = 100         // 定数(再代入不可)
```

## つまずきやすい点

- Goでは宣言したのに使わない変数(未使用変数)はコンパイルエラーになる。C#やJavaでは警告止まりのことが多いこの挙動は、Go特有の「厳格さ」の1つであり、デバッグ用に一時的に追加した変数の消し忘れにすぐ気づける反面、初学者は最初戸惑うことが多い
- Goには「ゼロ値」という概念があり、明示的に初期化しなかった変数は型に応じたデフォルト値(数値なら0、文字列なら空文字、boolならfalse)で自動的に初期化される。C++のように「初期化しないと不定な値」ということはなく、常に予測可能な初期状態を持つ
- `:=`は「新しい変数の宣言」を意味するため、既に宣言済みの変数に対して使うとコンパイルエラーになる(ただし、複数代入の一部が新規変数であれば許容される)。`var`との使い分けを誤ると、意図せず新しい変数を作ってしまい、外側のスコープの変数が更新されないバグにつながることがある

## 実装例(コード)

```go
// ゼロ値の確認
var count int    // 0
var name string   // ""
var active bool    // false
fmt.Println(count, name, active)
```
