---
name: 所有権の基礎
category: プログラミング言語
subcategory: Rust
masteryBadge: advanced
summary: 各値には所有者が1つだけ存在し、所有者がスコープを抜けると値が破棄される、Rustのメモリ安全性の根幹。
operationSteps:
  - label: 所有者は1つだけ
    note: Stringの値を持つ変数は、同時に1つだけ
  - label: 代入でムーブする
    note: let s2 = s1; で所有権が移り、s1は使えなくなる
  - label: Copy型はコピーされる
    note: i32のようなプリミティブ型は、元の変数も使える
  - label: 関数へ渡すと移る
    note: 参照でなければ、所有権も関数へムーブする
  - label: スコープを抜けると破棄
    note: 所有者が消えると値もドロップされ、メモリが解放される
visual:
  kind: zones
  question: let s2 = s1; のあと、s1 はまだ使える?
  legend:
    - key: owner
      label: 所有者(使える)
      tone: green
      mark: 所有
    - key: moved
      label: ムーブ済み(使えない)
      tone: pink
      mark: ×
    - key: copy
      label: コピー(両方使える)
      tone: blue
      mark: 写
    - key: dropped
      label: 破棄済み
      tone: gray
      mark: 終
  zones:
    - id: main
      label: mainのスコープ
      note: s1、s2、x、y
    - id: func
      label: takes_ownership
      note: 引数sが所有者になる
    - id: gone
      label: スコープの外
      note: ドロップで解放
  items:
    - id: s1
      label: s1
    - id: s2
      label: s2
    - id: x
      label: 'x: i32'
    - id: 'y'
      label: 'y: i32'
    - id: s
      label: s
  steps:
    - short: 所有者は1つ
      place:
        s1: main
      state:
        s1: owner
      highlight:
        - s1
      verdict: String::from("hello") の所有者は s1 だけ
    - short: ムーブ
      place:
        s2: main
      state:
        s1: moved
        s2: owner
      highlight:
        - s1
        - s2
      verdict: × let s2 = s1; で所有権が移る。s1を使うとコンパイルエラー
    - short: Copy型
      place:
        x: main
        'y': main
      state:
        x: copy
        'y': copy
      highlight:
        - x
        - 'y'
      verdict: ○ i32はCopyなので代入はコピー。xもyも両方使える
    - short: 関数へ渡す
      place:
        s: func
        s2: null
      state:
        s: owner
      highlight:
        - s
      zoneFocus:
        - func
      verdict: takes_ownership(s2) で所有権が引数sへムーブ。呼び出し元ではs2はもう使えない
    - short: 破棄
      place:
        s: gone
      state:
        s: dropped
      highlight:
        - s
      zoneFocus:
        - gone
      verdict: ○ 関数を抜けるとsがドロップされ、メモリが解放される。GCは要らない
  summary: 各値の所有者は1つだけ。Copy型は代入でコピーされ、それ以外はムーブする（明示的なcloneは別）。所有者がスコープを抜けると破棄される。
tips:
  - ムーブ済みエラーが出たら、渡す前に & で借りるか clone するか決めるとよい。
  - 関数に渡した後も値を使うなら、引数を参照にして所有権を移さないとよい。
  - 代入で両方使えるかどうかは、その型がCopyかどうかで確かめるとよい。
---

## 概要

所有権(ownership)は、Rustがガベージコレクションなしにメモリ安全性を保証するための中核ルール。「各値は常にちょうど1つの所有者を持つ」「所有者がスコープを抜けると値は破棄される」「所有権は移動(move)できるが、コピーされない限り複数の変数が同時に同じ値を所有することはない」という3つのルールに基づく。

## 基礎文法

```rust
fn main() {
    let s1 = String::from("hello");
    let s2 = s1; // s1の所有権がs2へムーブされる。s1はもう使えない

    println!("{}", s2); // OK
    // println!("{}", s1); // コンパイルエラー: s1はムーブ済み
}
```

- `i32`のようなプリミティブ型は`Copy`トレイトを実装しているため、代入時にムーブではなくコピーされる(元の変数も引き続き使える)
- `String`のようなヒープを使う型は、デフォルトでは代入時にムーブが起きる

## つまずきやすい点

- 他の言語(C#/Javaの参照型代入、Pythonの変数束縛)に慣れていると、「代入したら両方使えるはず」という直感が裏切られる。ムーブ後の変数を使おうとするコンパイルエラーは、Rust初学者が最も頻繁に遭遇するエラーの1つ
- 関数に値を渡すと、参照でない限り所有権もその関数にムーブされる。呼び出し元で値を使い続けたい場合は、[借用(参照)](/foundations/rust-borrowing-basics)を使うか、値を明示的にクローンする必要がある
- 所有権システムは実行時コストなしにメモリ安全性を保証する代わりに、コンパイル時の学習コストが高い。「なぜこのコードがコンパイルを通らないのか」を所有権のルールに沿って読み解く訓練が必要になる

## 実装例(コード)

```rust
fn takes_ownership(s: String) {
    println!("{}", s);
} // sはここでスコープを抜けドロップされる(メモリが解放される)

fn main() {
    let s = String::from("hello");
    takes_ownership(s); // sの所有権が関数にムーブされる
    // ここでsはもう使えない
}
```
