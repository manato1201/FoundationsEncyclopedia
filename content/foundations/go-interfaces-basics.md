---
name: インターフェースの基礎
category: プログラミング言語
subcategory: Go
summary: 「このメソッド群を実装していればOK」という暗黙的な契約。implementsキーワードを持たないGo独自の設計。
operationSteps:
  - label: "メソッドの集まりを定義する"
    note: "interface に、必要なメソッドを並べる"
  - label: "型にメソッドを実装する"
    note: "implements は書かず、メソッドを実装するだけでよい"
  - label: "自動的に満たしたことになる"
    note: "メソッドが揃っていれば、その型は、インターフェースを満たす"
  - label: "インターフェース型として受け取る"
    note: "関数の引数を、インターフェース型にする"
  - label: "異なる型を同じように扱う"
    note: "実装の違う型を、同じ呼び出しで扱える"
visual:
  kind: graph
  question: implements と書かない Point は、Stringer として渡せる?
  directed: true
  legend:
    - key: iface
      label: インターフェース
      tone: violet
      mark: 契
    - key: impl
      label: メソッド実装済み
      tone: green
      mark: 実
    - key: use
      label: 受け取る関数
      tone: blue
      mark: 受
  nodes:
    - id: stringer
      label: Stringer
      x: 50
      'y': 10
      hidden: true
    - id: point
      label: Point
      x: 20
      'y': 55
    - id: label
      label: Label
      x: 80
      'y': 55
      hidden: true
    - id: printit
      label: printIt
      x: 50
      'y': 95
      hidden: true
  edges:
    - from: point
      to: stringer
      hidden: true
    - from: label
      to: stringer
      hidden: true
    - from: point
      to: printit
      hidden: true
    - from: label
      to: printit
      hidden: true
  steps:
    - short: 契約を定義
      nodes:
        stringer: iface
      focus:
        - stringer
      callout:
        value: String() string
        label: 要求するメソッドは1つ
      verdict: Stringer は String() string というメソッドの集まりだけを定義する
    - short: メソッド実装
      nodes:
        point: impl
      focus:
        - point
      verdict: Point に String() を実装する。implements のような宣言は書かない
    - short: 自動で満たす
      edges:
        point>stringer: impl
      focus:
        - point
        - stringer
      verdict: ○ メソッドが揃った時点で、Point は自動的に Stringer を満たす
    - short: 型として受ける
      nodes:
        printit: use
      edges:
        point>printit: use
      focus:
        - printit
      verdict: printIt(s Stringer) は、具体的な型を知らなくても s.String() を呼べる
    - short: 同じ扱い
      nodes:
        label: impl
      edges:
        label>stringer: impl
        label>printit: use
      focus:
        - label
        - printit
      verdict: String() を持つ Label も同じ printIt に渡せる。実装が違っても呼び出しは同じ
  summary: Go のインターフェースは暗黙的で、要求メソッドを全て実装すれば自動的に満たす。小さな契約ほど多くの型が満たせる。
tips:
  - インターフェースは使う側で最小限に定義し、io.Reader のようにメソッド1つから始めるとよい
  - any で受けたくなったら、具体的なインターフェースで置き換えられないか先に確かめる
  - 満たしているか不安な型は、代入してみてコンパイラの判定で確かめるとよい
---

## 概要

Goのインターフェースは、メソッドのシグネチャの集合を定義する型。他の多くの言語と異なり、Goには`implements`のような明示的な宣言がなく、そのインターフェースが要求するメソッドを全て実装していれば、自動的にそのインターフェースを満たしたことになる(構造的部分型、structural typing)。

## 基礎文法

```go
type Stringer interface {
    String() string
}

type Point struct{ X, Y int }

// implementsという宣言なしに、Stringメソッドを実装するだけでStringerを満たす
func (p Point) String() string {
    return fmt.Sprintf("(%d, %d)", p.X, p.Y)
}

func printIt(s Stringer) {
    fmt.Println(s.String())
}

printIt(Point{1, 2}) // Pointは暗黙的にStringerを満たしている
```

## つまずきやすい点

- 「実装していれば自動的に満たされる」という性質上、そのインターフェースを満たしているかどうかはコンパイラが構造を見て判定する。ある型が意図せず別のインターフェースを満たしてしまう(あるいは満たしていないつもりが実は満たしている)ことに気づきにくい場合がある
- 巨大なインターフェース(メソッドが多数)を定義すると、それを満たすために不要な実装を強制されがちになる。Go標準ライブラリの`io.Reader`(メソッド1つ)のように「小さなインターフェースを組み合わせる」設計が推奨される
- 空のインターフェース`interface{}`(Go 1.18以降は`any`)は「どんな型でも受け入れる」ため便利だが、型安全性を失う。可能な限り具体的なインターフェースやジェネリクスで置き換える方が、コンパイル時にミスを検出できる

## 実装例(コード)

```go
// 標準ライブラリの小さなインターフェースの例
type Writer interface {
    Write(p []byte) (n int, err error)
}
// io.Writerを満たす型は、ファイル・ネットワーク接続・バッファなど非常に多岐にわたる
```
