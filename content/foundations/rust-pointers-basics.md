---
name: ポインタと参照の基礎
category: プログラミング言語
subcategory: Rust
masteryBadge: advanced
summary: Rustは通常「参照」という安全なポインタ相当の機能を使う。生ポインタも存在するが、その逆参照はunsafeブロックの中でのみ行える。
operationSteps:
  - label: 参照は安全なポインタ
    note: '&T / &mut T は借用チェッカーが安全性を保証する'
  - label: nullは表現できない
    note: 値が無いかもしれないときは Option<&T> を使う
  - label: '&mutは同時に1つだけ'
    note: 複数箇所からの同時書き込みをコンパイル時に禁止する
  - label: 生ポインタの逆参照はunsafeの中だけ
    note: '*const T / *mut T の逆参照にはunsafeが必須'
  - label: unsafeの責任は開発者
    note: ダングリングや範囲外の危険は、unsafeの中で復活する
visual:
  kind: graph
  directed: true
  question: value = 42 を指す参照と生ポインタでは、何が保証される?
  legend:
    - key: value
      label: 値そのもの
      tone: green
      mark: 値
    - key: safe
      label: 参照(保証あり)
      tone: blue
      mark: '&'
    - key: mut
      label: 可変参照(1つだけ)
      tone: amber
      mark: '&mut'
    - key: raw
      label: 生ポインタ(保証なし)
      tone: pink
      mark: '*'
    - key: opt
      label: Option<&T>
      tone: violet
      mark: '?'
  nodes:
    - id: value
      label: value
      x: 50
      'y': 55
    - id: ref
      label: '&value'
      x: 15
      'y': 15
    - id: mutref
      label: '&mut'
      x: 50
      'y': 10
    - id: opt
      label: Option
      x: 85
      'y': 15
    - id: raw
      label: '*const'
      x: 85
      'y': 90
      hidden: true
  edges:
    - from: ref
      to: value
      hidden: true
    - from: mutref
      to: value
      hidden: true
    - from: opt
      to: value
      hidden: true
    - from: raw
      to: value
      hidden: true
  steps:
    - short: 参照は安全
      nodes:
        value: value
        ref: safe
      edges:
        ref>value: safe
      focus:
        - ref
        - value
      verdict: '&value は借用チェッカーにより、ダングリング参照にならないことが保証される'
    - short: nullはない
      nodes:
        opt: opt
      edges:
        opt>value: opt
      focus:
        - opt
      verdict: 参照にnullはない。無いかもしれない値は Option<&T> で表す
    - short: '&mutは1つ'
      nodes:
        mutref: mut
      edges:
        mutref>value: mut
      focus:
        - mutref
      verdict: △ 書き換える参照は同時に1つだけ。複数箇所からの同時書き込みを防ぐ
    - short: 生ポインタ
      nodes:
        raw: raw
      edges:
        raw>value: raw
      focus:
        - raw
      verdict: '*const i32 の逆参照は unsafe ブロックの中でだけ書ける。*raw_ptr は42'
    - short: 責任は開発者
      focus:
        - raw
        - value
      verdict: × unsafeの中ではダングリングや範囲外アクセスの危険が復活する。正しさは開発者が保証する
  summary: 通常は参照（&T / &mut T）を使い、nullの代わりは Option<&T>。生ポインタの逆参照はunsafeの中だけで行い、保証はなくなる。
tips:
  - 生ポインタを使う前に、参照やOption<&T>で書けないか確かめるとよい。
  - unsafeブロックはできるだけ小さくし、なぜ安全かをコメントに残すとよい。
  - 値が無い場合を表したいときは、nullではなく Option<&T> を使うとよい。
---

## 概要

Rustの[借用とライフタイム](/foundations/rust-borrowing-basics)で扱った「参照(`&T`/`&mut T`)」は、実質的に安全性が保証されたポインタ。[C++の生ポインタ](/foundations/cpp-pointers-basics)や[Goのポインタ](/foundations/go-pointers-basics)と異なり、参照は借用チェッカーによって「ダングリング参照が絶対に発生しない」ことがコンパイル時に保証される。ただし、この保証を持たない「生ポインタ」(`*const T`/`*mut T`)も存在し、その逆参照は`unsafe`ブロックの中でのみ行える。

## つまずきやすい点

- 通常の参照(`&T`)は、[C++の生ポインタ](/foundations/cpp-pointers-basics)のように`nullptr`を表現できない。「値が存在しないかもしれない」ことを表現したい場合は、`Option<&T>`のように`Option`型と組み合わせる、というのがRustの慣習であり、null安全性が言語の型システムに組み込まれている
- `unsafe`ブロックの中で生ポインタを使う場合、[C++のポインタの基礎](/foundations/cpp-pointers-basics)と同じ危険性(ダングリングポインタ、範囲外アクセス等)がそのまま復活する。Rustが「安全」と言われるのは、あくまで`unsafe`を使わない範囲においてであり、`unsafe`ブロックの中身は開発者自身が正しさを保証する責任を負う
- 可変参照(`&mut T`)は、同時に1つしか存在できないという[借用のルール](/foundations/rust-borrowing-basics)がある。C++やGoのポインタでは複数のポインタから同じデータを自由に書き換えられるが、Rustはこの「複数箇所からの同時書き込み」をコンパイル時に構造的に禁止することで、データ競合を防いでいる

## 実装例(コード)

```rust
// unsafeブロックでの生ポインタの利用例(通常のコードでは推奨されない)
let value = 42;
let raw_ptr: *const i32 = &value;
unsafe {
    println!("{}", *raw_ptr); // 生ポインタの逆参照にはunsafeが必須
}
```
