---
name: "enumとOption型の基礎"
category: プログラミング言語
subcategory: "Rust"
summary: "Rustの enum は、場合ごとに異なる値を持てる。「値があるかもしれない」を表す Option も、標準の enum。"
claim: "Rust には null がない。値がないかもしれないときは、Option で表し、match で両方の場合を扱う。"
operationSteps:
  - label: "enumで場合を定義する"
    note: "`enum Shape { Circle(f64), Rect(f64, f64) }` のように、場合ごとに持つ値を決める"
  - label: "値を作る"
    note: "`Shape::Circle(2.0)` のように、場合の名前で作る"
  - label: "matchで場合ごとに処理する"
    note: "`match s { Shape::Circle(r) => ..., Shape::Rect(w, h) => ... }` で、中身を取り出す"
  - label: "Optionで「ない」を表す"
    note: "`Some(値)` か `None`。null の代わりで、型の上で区別される"
  - label: "両方の場合を扱う"
    note: "`match` か `if let` で Some と None を扱う。`unwrap_or(0)` で、既定値を使う方法もある"
quiz:
  - question: "Option<i32> の値から、中身の i32 を取り出すには、どうする必要があるか"
    choices:
      - "None の場合も考えて、match などで取り出す"
      - "そのまま整数として使える"
      - "キャストするだけでよい"
    answer: 0
    explanation: "Option<i32> と i32 は別の型。None の可能性を扱ったうえで、中身を取り出す必要がある。"
visual:
  kind: compare
  question: Shape::Circle(2.0) と None は、それぞれ何を持っている?
  columns:
    - id: circle
      label: Circle(f64)
      tag: SHAPE
      tone: blue
      units:
        count: 2
        cols: 2
        label: 値の枠
    - id: rect
      label: Rect(f64, f64)
      tag: SHAPE
      tone: cyan
      units:
        count: 2
        cols: 2
        label: 値の枠
    - id: some
      label: Some(3)
      tag: OPTION
      tone: green
      units:
        count: 2
        cols: 2
        label: 値の枠
    - id: none
      label: None
      tag: OPTION
      tone: gray
      units:
        count: 2
        cols: 2
        label: 値の枠
  steps:
    - short: 場合を定義
      cells:
        circle:
          lit: 1
          order: row
          text: 半径を1つ持つ場合
        rect:
          lit: 2
          order: row
          text: 幅と高さを持つ場合
        some:
          lit: 1
          order: row
          text: 値がある場合
        none:
          lit: 0
          order: row
          text: 値がない場合
      verdict: enumは場合ごとに持つ値が違う。Optionも標準のenum
    - short: 値を作る
      cells:
        circle:
          lit: 1
          order: all
          text: Shape::Circle(2.0)
        rect:
          lit: 2
          order: all
          text: Shape::Rect(2.0, 3.0)
        some:
          lit: 1
          order: all
          text: Some(3)
        none:
          lit: 0
          order: all
          text: None
      verdict: 場合の名前で作る。いま持っているのは、どれか1つの場合だけ
    - short: matchで処理
      cells:
        circle:
          lit: 1
          order: all
          mark: good
          text: r=2.0 → 面積12.566
        rect:
          lit: 2
          order: all
          mark: good
          text: w=2.0,h=3.0 → 面積6
        some:
          lit: 1
          order: all
          text: 中身3を取り出せる
        none:
          lit: 0
          order: all
          text: 取り出す中身がない
      verdict: ○ matchで中身を変数に束縛して計算する。場合を書き漏らすとコンパイルエラー
    - short: Optionで表す
      cells:
        circle:
          lit: 1
          order: row
          text: 形は必ずある
        rect:
          lit: 2
          order: row
          text: 形は必ずある
        some:
          lit: 1
          order: all
          mark: good
          text: first_even(&[1,3,4])
        none:
          lit: 0
          order: all
          mark: fair
          text: first_even(&[1,3])
      verdict: nullはない。「ないかもしれない」は Option<i32> と型に現れる
    - short: 両方を扱う
      cells:
        circle:
          lit: 1
          order: row
          text: 面積の式は場合ごと
        rect:
          lit: 2
          order: row
          text: 面積の式は場合ごと
        some:
          lit: 1
          order: all
          mark: good
          text: Some(4) → 4
        none:
          lit: 0
          order: all
          mark: good
          text: unwrap_or(0) → 0
      verdict: ○ SomeとNoneの両方を扱って初めて中身が使える。unwrap() はNoneでpanicする
  summary: enumは場合ごとに値を持てる。Optionは Some/None の2場合で、nullの代わり。matchで全場合を扱うことが強制される。
tips:
  - Optionを受けたら、まずNoneのときに何をするかを決めてから中身を使うとよい。
  - unwrap() は試作だけにし、本番では unwrap_or や if let に置き換えるとよい。
  - 失敗の理由も伝えたいときは、OptionではなくResultを選ぶとよい。
---

## 概要

Rustの`enum`は、「いくつかの場合のうち、いずれか1つ」を表す型で、場合ごとに別の種類のデータを持てる。この性質を使った標準の型が**`Option<T>`**で、「`T`の値がある(`Some`)」か「ない(`None`)」かを表す。多くの言語の`null`の代わりで、「ない」可能性が型に現れるので、扱い忘れをコンパイラが指摘してくれる。値の分岐は[パターンマッチング](/foundations/rust-pattern-matching)で行う。

## 基礎文法

```rust
enum Shape {
    Circle(f64),
    Rect(f64, f64),
}

fn area(s: &Shape) -> f64 {
    match s {
        Shape::Circle(r) => 3.14159 * r * r,
        Shape::Rect(w, h) => w * h,
    }
}

let found: Option<i32> = Some(3);
let none: Option<i32> = None;
```

| メソッド・構文 | 意味 |
| --- | --- |
| `unwrap_or(x)` | `None`のとき、既定値`x`を使う |
| `if let Some(v) = opt` | `Some`のときだけ、中身を`v`で使う |
| `opt.map(\|v\| v + 1)` | `Some`のときだけ、中身を変換する |
| `unwrap()` | `None`だとパニックする。試作用 |

## つまずきやすい点

- `Option<i32>`と`i32`は別の型なので、足し算などはできない。中身を取り出す必要がある
- `unwrap()`は、`None`のとき、プログラムを異常終了させる。本番のコードでは、`match`・`if let`・`unwrap_or`などで扱う
- `enum`の`match`は、すべての場合を書かないと、コンパイルエラー。場合を追加したときに、扱い漏れが見つかる
- 失敗の理由まで持たせたいときは、`Option`ではなく`Result`を使う([Result型によるエラーハンドリング](/foundations/rust-error-handling))

## 実装例(コード)

```rust
enum Shape {
    Circle(f64),
    Rect(f64, f64),
}

fn area(s: &Shape) -> f64 {
    match s {
        Shape::Circle(r) => 3.14159 * r * r,
        Shape::Rect(w, h) => w * h,
    }
}

fn first_even(nums: &[i32]) -> Option<i32> {
    nums.iter().copied().find(|n| n % 2 == 0)
}

fn main() {
    println!("{}", area(&Shape::Rect(2.0, 3.0))); // 6
    println!("{}", area(&Shape::Circle(1.0)));    // 3.14159

    println!("{:?}", first_even(&[1, 3, 4]));     // Some(4)
    println!("{:?}", first_even(&[1, 3]));        // None
    println!("{}", first_even(&[1, 3]).unwrap_or(0)); // 0
}
```
