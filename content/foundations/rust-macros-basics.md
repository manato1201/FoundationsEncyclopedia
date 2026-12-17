---
name: マクロ(macro_rules!)の基礎
category: プログラミング言語
subcategory: Rust
summary: コードのパターンを受け取って別のコードへ展開する仕組み。println!やvec!のような可変長引数の記法を作れる。
operationSteps:
  - label: "macro_rules!で定義する"
    note: "パターン => 展開先、の組を書く"
  - label: "$a:exprで式を受け取る"
    note: "断片指定子で、受け取るコードの種類を決める"
  - label: "呼び出すと展開される"
    note: "max_of!(3, 7)が、if式のコードに置き換わる"
  - label: "繰り返しパターンを使う"
    note: "$($x:expr),*で、任意個の引数を受け取る"
  - label: "関数との違いを知る"
    note: "型チェックは展開後のコードに対して行われる"
visual:
  kind: trace
  language: rust
  question: "max_of!(3, 7) と sum!(1, 2, 3) は、何に展開されて何になる?"
  code: |
    macro_rules! max_of {
        ($a:expr, $b:expr) => {{
            let a = $a;
            let b = $b;
            if a > b { a } else { b }
        }};
    }
    macro_rules! sum {
        ($($x:expr),*) => {{ 0 $(+ $x)* }};
    }
    fn main() {
        println!("{}", max_of!(3, 7));
        println!("{}", sum!(1, 2, 3));
        println!("{}", sum!());
    }
  vars:
    - { id: maxv, label: "max_of!(3, 7)" }
    - { id: sumv, label: "sum!(1, 2, 3)" }
  panes: [vars, output]
  steps:
    - short: "定義"
      line: 1
      verdict: "パターン(左)と展開先(右)の組として定義する"
    - short: "断片指定子"
      line: 2
      verdict: "$a:expr は「式を1つ受け取る」という指定。let a = $a で一度だけ評価する"
    - short: "展開"
      line: 12
      set: { maxv: "7" }
      output: "7"
      verdict: "呼び出しがif式に展開され、結果は7"
    - short: "繰り返し"
      line: 13
      set: { sumv: "6" }
      output: "6"
      verdict: "$($x:expr),* が3つの引数を受け取り、0 + 1 + 2 + 3 に展開される"
    - short: "関数との違い"
      line: 14
      output: "0"
      verdict: "○ 引数0個でも展開できる(sum!()は0)。型チェックは展開後のコードにかかる"
  summary: "マクロはコードを生成する仕組み。可変長引数や記法の拡張ができる代わり、読みにくさと引き換えになる。"
tips:
  - "関数で書けるものは関数にし、マクロは可変長引数など関数で無理な場合に限るとよい。"
  - "引数の式はletで一度だけ束縛し、二重評価による副作用の重複を避けるとよい。"
  - "展開結果が分からないときは、まず小さな呼び出しで型エラー文から展開先を推測するとよい。"
---

## 概要

マクロは、値ではなくコードそのものを受け取って別のコードへ展開する仕組み。`println!`や`vec!`、`format!`のように末尾に`!`が付くものがマクロで、関数では書けない可変長引数や専用の記法を実現している。`macro_rules!`はパターンマッチで定義する宣言的マクロで、ほかに`#[derive(...)]`のような手続き的マクロもある。

## 基礎文法

```rust
macro_rules! max_of {
    ($a:expr, $b:expr) => {{
        let a = $a;
        let b = $b;
        if a > b { a } else { b }
    }};
}
macro_rules! sum {
    ($($x:expr),*) => {{ 0 $(+ $x)* }};
}

max_of!(3, 7);     // 7
sum!(1, 2, 3);     // 6
sum!();            // 0
```

- `$a:expr`の`expr`は断片指定子で、受け取るコードの種類(式、型、識別子など)を指定する
- `$($x:expr),*`は「カンマ区切りの式を0個以上」という繰り返しパターン。展開側の`$(+ $x)*`で同じ回数だけ繰り返す
- 展開先を`{{ ... }}`と二重の波括弧で囲むと、式として使えるブロックになる

## つまずきやすい点

- 単なるテキスト置換ではない。マクロ内で定義した変数は呼び出し側の変数と混ざらない(衛生性)ため、名前の衝突は起きにくい
- 引数の式を展開先で複数回使うと、その式が複数回評価される。副作用のある式を渡されても安全なよう、上の`max_of!`のように`let`で一度だけ束縛する
- 型チェックは展開後のコードに対して行われる。エラー文が展開先のコードを指すため、原因が分かりにくいことがある。関数で書ける処理は関数に寄せるのが原則

## 実装例(コード)

```rust
macro_rules! max_of {
    ($a:expr, $b:expr) => {{
        let a = $a;
        let b = $b;
        if a > b { a } else { b }
    }};
}
macro_rules! sum {
    ($($x:expr),*) => {{ 0 $(+ $x)* }};
}
fn main() {
    println!("{}", max_of!(3, 7));      // 7
    println!("{}", sum!(1, 2, 3));      // 6
    println!("{}", sum!());             // 0
}
```

## まとめ

マクロはコードを生成する仕組みで、可変長引数や記法の拡張を可能にする。衛生性と二重評価に注意し、関数で書けるものは関数に書くのが使い分けの原則。
