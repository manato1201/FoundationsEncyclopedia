---
name: イテレータと遅延評価
category: プログラミング言語
subcategory: Rust
summary: iter・filter・mapを連ねて要素を変換する仕組み。アダプタは遅延評価で、collectやsumなどの消費側が呼ばれて初めて要素が流れる。
operationSteps:
  - label: "元のベクタを用意する"
    note: "vec![1, 2, 3, 4] が変換の出発点"
  - label: "iterで借用して走査する"
    note: "所有権を移さず、要素への参照を順に取り出す"
  - label: "filterで偶数だけ残す"
    note: "述語が真の要素だけが次へ進む"
  - label: "mapで10倍に変換する"
    note: "残った要素ごとに新しい値を計算する"
  - label: "collectで集めて合計する"
    note: "消費側が呼ばれた時点で初めて全体が実行される"
visual:
  kind: zones
  question: "filter と map は、いつ実行される?"
  legend:
    - { key: num, label: "要素", tone: blue, mark: "数" }
    - { key: plan, label: "計画だけ・未実行", tone: amber, mark: "計" }
    - { key: done, label: "結果", tone: green, mark: "済" }
  zones:
    - { id: vec, label: "vec![1, 2, 3, 4]", note: "元のベクタ" }
    - { id: plan, label: "計画", note: "つないだだけでは動かない" }
    - { id: collect, label: "collect", note: "消費して初めて流れる" }
  items:
    - { id: n1, label: "1" }
    - { id: n2, label: "2" }
    - { id: n3, label: "3" }
    - { id: n4, label: "4" }
    - { id: iter, label: "iter(借用)" }
    - { id: filter, label: "filter(偶数だけ)" }
    - { id: map, label: "map(×10)" }
    - { id: r20, label: "20" }
    - { id: r40, label: "40" }
    - { id: sum, label: "[20, 40] 合計60" }
  steps:
    - short: "元"
      place: { n1: vec, n2: vec, n3: vec, n4: vec }
      state: { n1: num, n2: num, n3: num, n4: num }
      highlight: [n1, n2, n3, n4]
      verdict: "出発点は4要素のベクタ"
    - short: "iter"
      place: { iter: plan }
      state: { iter: plan }
      highlight: [iter]
      verdict: "iterは所有権を移さず参照を渡す計画。数字はまだ動かない"
    - short: "filter"
      place: { filter: plan }
      state: { filter: plan }
      highlight: [filter, n1, n3]
      verdict: "偶数だけ残す計画を重ねる。1と3が落ちるのは実行時で、まだ落ちていない"
    - short: "map"
      place: { map: plan }
      state: { map: plan }
      highlight: [map]
      zoneFocus: [plan]
      verdict: "×10の計画も重なった。ここまで実行は一切されていない"
    - short: "collect"
      place: { r20: collect, r40: collect, sum: collect }
      state: { r20: done, r40: done, sum: done }
      highlight: [r20, r40, sum]
      callout: { value: "[20, 40]", label: "collectで初めて流れる" }
      verdict: "○ collectが消費して初めて全体が流れ、2,4が20,40になる(遅延評価)。元のベクタは借用のまま残る"
  summary: "filter・map は計画を立てるだけ。collect・sum などの消費側が呼ばれて初めて要素が流れる。"
tips:
  - filter の述語は参照を受け取るので、|&&x| のように参照を剥がす書き方を確認するとよい。
  - collect の型が決まらないエラーは、左辺に Vec<i32> など集める先の型を書くと解消する。
  - 副作用を map の中に入れると消費されるまで実行されないため、for_each か for 文を使う。
---

## 概要

イテレータ(iterator)は、要素を1つずつ順に取り出す仕組み。`filter`や`map`のようなアダプタを連ねて変換の計画を組み立て、`collect`・`sum`・`for`文などの消費側が要素を要求した時点で初めて処理が流れる。これを遅延評価という。

## 基礎文法

```rust
fn main() {
    let v = vec![1, 2, 3, 4];
    let result: Vec<i32> = v.iter()
        .filter(|&&x| x % 2 == 0)
        .map(|&x| x * 10)
        .collect();
    println!("{:?} {}", result, result.iter().sum::<i32>()); // [20, 40] 60
}
```

- `iter()`は要素への参照を、`into_iter()`は所有権ごと要素を渡す
- `filter`は述語が真の要素だけを通し、`map`は各要素を変換する
- `collect`は結果を`Vec`などに集める。集める先の型は型注釈で決まる

## つまずきやすい点

- アダプタを書いただけでは何も実行されない。消費側を書き忘れると、副作用も出力も起きないまま終わる
- `iter()`の要素は参照なので、クロージャの引数に`&&x`のような参照の剥がし方が必要になることがある
- `collect`の集める先が型推論できないとエラーになる。左辺に型を書いて決める

## 実装例(コード)

```rust
fn main() {
    let words = vec!["a", "bb", "ccc"];
    let total: usize = words.iter().map(|w| w.len()).sum();
    println!("{}", total); // 6
}
```
