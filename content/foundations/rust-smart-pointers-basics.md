---
name: スマートポインタの基礎(Box・Rc・RefCell)
category: プログラミング言語
subcategory: Rust
summary: ヒープ確保のBox、参照カウントで共有所有するRc、実行時チェックで内部可変性を得るRefCellの役割分担。
operationSteps:
  - label: "Boxでヒープに置く"
    note: "値はヒープ、所有者はBox1つだけ"
  - label: "Rcで共有所有する"
    note: "Rc::newで作り、strong_countは1から始まる"
  - label: "cloneで所有者を増やす"
    note: "中身は複製されず、カウントが2になる"
  - label: "RefCellで中身を書き換える"
    note: "borrow_mutで、共有したまま変更できる"
  - label: "スコープを抜けてカウントが戻る"
    note: "所有者が0になったとき、中身が破棄される"
visual:
  kind: trace
  language: rust
  question: "Rcをcloneして書き換えると、カウントと中身はどう変わる?"
  code: |-
    use std::cell::RefCell;
    use std::rc::Rc;
    fn main() {
        let b = Box::new(5);
        let a =
            Rc::new(RefCell::new(10));
        println!(
            "{} {}",
            b,
            Rc::strong_count(&a)
        );
        {
            let c = Rc::clone(&a);
            *c.borrow_mut() += 1;
            println!(
                "{}",
                Rc::strong_count(&a)
            );
        }
        println!(
            "{} {}",
            a.borrow(),
            Rc::strong_count(&a)
        );
    }
  vars:
    - { id: b, label: "b(Box)" }
    - { id: inner, label: "aの中身" }
    - { id: count, label: "参照カウント" }
  panes: [vars, output]
  steps:
    - short: "Box"
      line: 4
      set: { b: "5(ヒープ)" }
      verdict: "5はヒープに置かれ、所有者はbだけ。スコープを抜けると解放される"
    - short: "Rc"
      line: 11
      set: { inner: "10", count: "1(aのみ)" }
      output: "5 1"
      verdict: "Rcの中身は10、所有者はaだけでカウント1"
    - short: "clone"
      line: 13
      set: { count: "2(aとc)" }
      verdict: "Rc::cloneは中身を複製せず、所有者を増やしてカウント2になる"
    - short: "RefCell"
      line: 18
      set: { inner: "11" }
      output: "2"
      verdict: "borrow_mut経由で共有したまま10→11に書き換えられる"
    - short: "戻る"
      line: 24
      set: { count: "1(aのみ)" }
      output: "11 1"
      verdict: "○ cが消えてカウントは1に戻る。0になった時点で中身が破棄される"
  summary: "Boxは単独所有のヒープ確保、Rcは参照カウントによる共有所有、RefCellは実行時チェック付きの内部可変性。"
tips:
  - "スレッドをまたいで共有する場合は、RcでなくArc(とMutexなど)を選ぶとよい。"
  - "Rc同士が循環参照するとカウントが0にならないため、弱参照Weakで輪を断つとよい。"
  - "RefCellのborrowとborrow_mutが重なるとpanicするため、借用の範囲を短く保つとよい。"
---

## 概要

スマートポインタは、ポインタのように振る舞いながら所有や後片付けのルールを持つ型。`Box<T>`は値をヒープに置く単独所有、`Rc<T>`は参照カウントで複数の所有者を許す共有所有、`RefCell<T>`は借用チェックをコンパイル時でなく実行時に行うことで「共有したまま中身を書き換える」内部可変性を与える。組み合わせて`Rc<RefCell<T>>`とすると、複数箇所から共有しつつ変更できる値になる。

## 基礎文法

```rust
use std::cell::RefCell;
use std::rc::Rc;

let b = Box::new(5);             // 値はヒープ、bが所有
let a = Rc::new(RefCell::new(10));
{
    let c = Rc::clone(&a);       // 共有所有者が増える(カウント2)
    *c.borrow_mut() += 1;        // RefCell経由で中身を変更
}                                // cが消えてカウントが1に戻る
println!("{}", a.borrow());      // 11
```

- `Box`は再帰的な型(木構造など、大きさが静的に決まらない型)を定義するときにも使う
- `Rc::clone`は中身の複製ではなくカウントの増加。安い操作であることを明示するため、`.clone()`でなく`Rc::clone(&a)`と書く慣習がある
- スレッド間で共有する場合は、カウントを原子的に数える`Arc<T>`を使う。`Rc`はスレッドをまたげないことが型で保証される

## つまずきやすい点

- `Rc`同士が互いを指す循環参照を作ると、カウントが0にならずメモリが解放されない。親への参照など「所有しない向き」は`Weak`を使う
- `RefCell`の借用ルール違反(読んでいる最中に`borrow_mut`するなど)はコンパイルエラーでなく実行時panicになる。借用の範囲を短く保つことが重要
- `Box`や`Rc`は通常の参照の代わりではない。単に借りるだけなら`&T`で足りる場面が多く、所有の形が本当に必要なときだけ使う

## 実装例(コード)

```rust
use std::cell::RefCell;
use std::rc::Rc;
fn main() {
    let b = Box::new(5);
    let a = Rc::new(RefCell::new(10));
    println!("{} {}", b, Rc::strong_count(&a)); // 5 1
    {
        let c = Rc::clone(&a);
        *c.borrow_mut() += 1;
        println!("{}", Rc::strong_count(&a));   // 2
    }
    println!("{} {}", a.borrow(), Rc::strong_count(&a)); // 11 1
}
```

## まとめ

`Box`は単独所有のヒープ確保、`Rc`はカウントによる共有所有、`RefCell`は実行時チェック付きの内部可変性。循環参照は`Weak`で断ち、スレッド間共有は`Arc`に切り替える。
