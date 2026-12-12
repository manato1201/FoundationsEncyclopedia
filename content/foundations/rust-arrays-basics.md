---
name: 配列とVecの基礎
category: プログラミング言語
subcategory: Rust
masteryBadge: review
summary: Rustの配列は固定長でスタック上に確保される。可変長が必要な場合はヒープ確保のVec<T>を使う。
operationSteps:
  - label: 固定長配列を作る
    note: '[i32; 3] のように、サイズが型の一部になる'
  - label: インデックスで読む
    note: scores[0] は0始まり。範囲外は検出されて止まる
  - label: Vecにpushで増やす
    note: Vec<i32> はヒープ上で伸び縮みする
  - label: スライスで渡す
    note: '&[i32] なら配列もVecも同じ関数で受け取れる'
  - label: 取り出し方を選ぶ
    note: pop()は所有権ごと、get()は参照で覗くだけ
visual:
  kind: zones
  question: 要素を増やしたいとき、配列とVecでは何が違う?
  legend:
    - key: fixed
      label: 固定長配列の要素
      tone: blue
      mark: 固
    - key: vec
      label: Vecの要素
      tone: green
      mark: V
    - key: panic
      label: 範囲外(panic)
      tone: pink
      mark: ×
    - key: slice
      label: スライスとして借用
      tone: amber
      mark: '&'
  zones:
    - id: stack
      label: スタック
      note: '[i32; 3] サイズは型の一部'
    - id: heap
      label: ヒープ
      note: Vec<i32> 伸び縮みできる
    - id: func
      label: sum(&[i32])
      note: スライスを受ける関数
  items:
    - id: a90
      label: '90'
    - id: a80
      label: '80'
    - id: a70
      label: '70'
    - id: v100
      label: '100'
    - id: v90
      label: '90'
    - id: bad
      label: scores[10]
  steps:
    - short: 固定長配列
      place:
        a90: stack
        a80: stack
        a70: stack
      state:
        a90: fixed
        a80: fixed
        a70: fixed
      verdict: '[90, 80, 70] は [i32; 3]。要素数3が型の一部で、[i32; 4] とは別の型'
    - short: インデックス
      place:
        bad: stack
      state:
        bad: panic
      highlight:
        - a90
        - bad
      verdict: scores[0] は90。定数のscores[10]はコンパイル時に検出され、変数の添字が実行時に範囲外になれば未定義動作ではなくpanicする
    - short: Vecにpush
      place:
        bad: null
        v100: heap
        v90: heap
      state:
        v100: vec
        v90: vec
      highlight:
        - v100
        - v90
      zoneFocus:
        - heap
      verdict: ○ Vecはpush(100)、push(90) と末尾に増やせる。配列にはこの操作がない
    - short: スライスで渡す
      state:
        a90: slice
        a80: slice
        a70: slice
        v100: slice
        v90: slice
      highlight:
        - a90
        - v100
      zoneFocus:
        - func
      verdict: ○ sum(&arr) も sum(&v) も &[i32] として渡せる。サイズに縛られない
    - short: 取り出し方
      place:
        v90: null
      highlight:
        - v100
      verdict: pop() は値を所有権ごと取り出し、get() は参照で覗くだけ。どちらか意識して選ぶ
  summary: 固定長は [T; N]（サイズが型の一部）、可変長は Vec<T>。関数には &[T] で渡すと両方受け取れる。範囲外アクセスは未定義動作にならず、定数ならコンパイル時、変数なら実行時にpanicで止まる。
tips:
  - 関数の引数は [i32; 3] ではなく &[i32] にすると、配列もVecも渡せるようになる。
  - 範囲外で落としたくない読み取りは、添字ではなく get() で確かめるとよい。
  - 要素数が決まっているなら配列、増減するならVecと、作る前に決めると迷わない。
---

## 概要

Rustには2つの配列的な型がある。`[T; N]`(固定長配列、サイズが型の一部でありコンパイル時に決まる)と`Vec<T>`(可変長ベクタ、[C++のstd::vector](/foundations/cpp-arrays-basics)に相当)。[所有権の基礎](/foundations/rust-ownership-basics)の考え方の通り、どちらもメモリ安全性がコンパイル時に保証される。

## 基礎文法

```rust
let scores: [i32; 3] = [90, 80, 70]; // 固定長配列(サイズ3が型の一部)
let first = scores[0];                 // インデックスは0始まり
let length = scores.len();

let mut dynamic_scores: Vec<i32> = Vec::new(); // 可変長ベクタ
dynamic_scores.push(100);                        // 末尾に追加
dynamic_scores.push(90);

let vec_literal = vec![90, 80, 70]; // vec!マクロでの初期化
```

## つまずきやすい点

- `[i32; 3]`のようにサイズが型の一部であるため、要素数の異なる配列同士は「別の型」として扱われる。関数の引数にサイズ固定の配列をそのまま使うと、特定のサイズの配列しか受け付けられなくなり、柔軟性が低い(スライス`&[i32]`を引数にすることでこの制約を回避できる)
- Rustの配列アクセス(`scores[10]`のような範囲外アクセス)は、[C++の未定義動作](/foundations/cpp-arrays-basics)とは異なり、実行時に必ずパニック(検出可能なクラッシュ)を起こす。「安全性を保ちながらもチェックのコストがかかる」という設計判断であり、パフォーマンスが極めて重要な箇所では`get_unchecked`のような安全性を犠牲にしたAPIも用意されている
- `Vec<T>`から要素を取り出す際、[所有権](/foundations/rust-ownership-basics)のルールにより、値を直接取り出す(`pop()`等)操作と、参照で覗き見る(`get()`等)操作が明確に区別される。「今、値の所有権を奪いたいのか、ただ見たいだけなのか」を意識してメソッドを選ぶ必要がある

## 実装例(コード)

```rust
// スライスを引数にすることで、配列サイズに依存しない関数を書く
fn sum(numbers: &[i32]) -> i32 {
    numbers.iter().sum()
}

let arr = [1, 2, 3];
let v = vec![1, 2, 3, 4];
sum(&arr); // 配列もVecも、スライスとして渡せる
sum(&v);
```
