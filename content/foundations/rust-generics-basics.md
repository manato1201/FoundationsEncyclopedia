---
name: ジェネリクスの基礎
category: プログラミング言語
subcategory: Rust
summary: 型をパラメータとして受け取ることで、i32でもcharでも同じ関数・構造体を使い回せる仕組み。境界で必要な能力を指定する。
operationSteps:
  - label: "型パラメータTを宣言する"
    note: "fn largest<T>(...)のTは、使うときに決まる型"
  - label: "トレイト境界で能力を指定する"
    note: "T: PartialOrdで、比較できる型だけを受け付ける"
  - label: "i32の列で使う"
    note: "largest(&numbers)は、最大値50への参照を返す"
  - label: "charの列でも使う"
    note: "同じ定義で、最大値'y'への参照を返す"
  - label: "型ごとに単相化される"
    note: "コンパイル時に型ごとのコードが生成され、実行時の振り分けは無い"
visual:
  kind: trace
  language: rust
  question: "同じlargestが、数値の列と文字の列の両方で使えるのはなぜ?"
  code: |
    fn largest<T: PartialOrd>(
        list: &[T],
    ) -> &T {
        let mut largest = &list[0];
        for item in list {
            if item > largest {
                largest = item;
            }
        }
        largest
    }
    fn main() {
        let numbers =
            vec![34, 50, 25];
        let chars =
            vec!['y', 'm', 'a'];
        println!("{}", largest(
            &numbers));
        println!("{}", largest(
            &chars));
    }
  vars:
    - { id: nmax, label: "numbersの最大" }
    - { id: cmax, label: "charsの最大" }
  panes: [vars, output]
  steps:
    - short: "Tを宣言"
      line: 1
      verdict: "Tは「あとで決まる型」の置き場所。引数も戻り値もTで書く"
    - short: "境界"
      line: 6
      verdict: "item > largest と比べるため、T: PartialOrd(比較できる)という境界が要る"
    - short: "i32で使う"
      line: 16
      set: { nmax: "50" }
      output: "50"
      verdict: "T=i32として使われ、最大値50が出力される"
    - short: "charで使う"
      line: 18
      set: { cmax: "'y'" }
      output: "y"
      verdict: "同じ定義がT=charでも使え、最大値'y'が出力される"
    - short: "単相化"
      line: 1
      verdict: "○ コンパイル時に型ごとのコードが生成されるので、実行時の型振り分けコストは無い"
  summary: "ジェネリクスは型をパラメータ化し、トレイト境界で必要な能力だけを要求する。生成はコンパイル時。"
tips:
  - "境界は必要最小限にし、使う操作に必要なトレイトだけをTに要求するとよい。"
  - "境界が長くなったらwhere節に移すと、関数シグネチャが読みやすくなるとよい。"
  - "空の列を渡すとlist[0]でpanicするため、Optionを返す設計も検討するとよい。"
---

## 概要

ジェネリクスは、関数や構造体が扱う型をパラメータ(`T`)として受け取る仕組み。「最大値を探す」処理を`i32`用と`char`用に書き分ける代わりに、1つの定義で両方に使える。ただし`T`が何でもありうる型のままでは比較すらできないため、トレイト境界(`T: PartialOrd`)で「比較できる型だけ」と受け付ける範囲を絞る。

## 基礎文法

```rust
fn largest<T: PartialOrd>(list: &[T]) -> &T {
    let mut largest = &list[0];
    for item in list {
        if item > largest {
            largest = item;
        }
    }
    largest
}
```

構造体にも同じ書き方が使える:

```rust
struct Point<T> { x: T, y: T }
let p = Point { x: 1, y: 2 };        // Point<i32>
let q = Point { x: 1.5, y: 2.5 };    // Point<f64>
```

- 境界は`where T: PartialOrd + Clone`のように`where`節へ書くこともでき、条件が増えたときに読みやすい
- 型は呼び出し側の引数から推論されることが多く、`largest::<i32>(&numbers)`のような明示は通常不要

## つまずきやすい点

- 境界に無い操作はできない。`T`に`+`を使いたければ`std::ops::Add`などの境界が別途必要で、「何でもできる型」として扱うことはできない
- 実行時に型を振り分ける仕組みではない。コンパイル時に使われた型ごとのコードが生成される(単相化)ため、実行時コストは無い代わりに、型の種類が多いと生成コードが増える
- 上の`largest`は空のスライスを渡すと`list[0]`でpanicする。実務では`Option<&T>`を返すなど、空の場合の扱いを型に含める設計が望ましい

## 実装例(コード)

```rust
fn largest<T: PartialOrd>(list: &[T]) -> &T {
    let mut largest = &list[0];
    for item in list {
        if item > largest {
            largest = item;
        }
    }
    largest
}
fn main() {
    let numbers = vec![34, 50, 25];
    let chars = vec!['y', 'm', 'a'];
    println!("{}", largest(&numbers)); // 50
    println!("{}", largest(&chars));   // y
}
```

## まとめ

ジェネリクスは型をパラメータ化して再利用し、トレイト境界で必要な能力だけを要求する。単相化により実行時コストは無いが、境界に無い操作はできず、空入力のような境界条件は設計側で扱う。
