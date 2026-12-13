---
name: クロージャとキャプチャ
category: プログラミング言語
subcategory: Rust
summary: クロージャは定義した場所の変数をキャプチャできる無名関数。借用・可変借用・ムーブのどれで捕まえるかは使い方から推論される。
operationSteps:
  - label: "カウンタ変数を用意する"
    note: "count は 0 から始まる"
  - label: "クロージャを定義する"
    note: "inc は count を可変借用して捕まえる"
  - label: "1回目の呼び出し"
    note: "count が 1 になり、その値が返る"
  - label: "2回目の呼び出し"
    note: "同じ count が 2 になる。状態が残る"
  - label: "借用の期間を意識する"
    note: "inc が生きている間は count を直接使えない"
visual:
  kind: timeline
  question: "クロージャは、外の変数をどう捕まえる?"
  duration: 5
  unit: "段"
  tick: 1
  tracks:
    - { id: count, label: "count の値", curve: true, range: [0, 2], tone: blue }
    - { id: inc, label: "inc の借用", tone: amber }
  spans:
    - { id: borrow, from: 1, to: 4, label: "countを可変借用中", track: inc, tone: amber, hidden: true }
  events:
    - { id: call1, t: 2, label: "1回目 → 1", track: count, hidden: true }
    - { id: call2, t: 3, label: "2回目 → 2", track: count, hidden: true }
    - { id: release, t: 4, label: "借用が解ける", track: inc, hidden: true }
  steps:
    - short: "用意"
      keys: { count: [{ t: 0, v: 0, label: "0" }] }
      playhead: 0
      verdict: "カウンタcountは0から始まる"
    - short: "定義"
      reveal: [borrow]
      playhead: 1
      focus: [borrow]
      verdict: "incはcountを書き換えるので、ここから可変借用でキャプチャする"
    - short: "1回目"
      keys: { count: [{ t: 0, v: 0, label: "0" }, { t: 2, v: 1, label: "1" }] }
      reveal: [call1]
      playhead: 2
      verdict: "inc()の1回目でcountは1になり、1が返る。借用の帯は続いている"
    - short: "2回目"
      keys: { count: [{ t: 0, v: 0, label: "0" }, { t: 2, v: 1, label: "1" }, { t: 3, v: 2, label: "2" }] }
      reveal: [call2]
      playhead: 3
      verdict: "○ 2回目も同じcountを増やして2。可変借用した外の変数が更新される"
    - short: "期間"
      reveal: [release]
      playhead: 4
      focus: [release]
      verdict: "incを使い終われば借用の帯が終わり、countを直接読めるようになる"
  summary: "クロージャは外の変数を借用・可変借用・ムーブのいずれかで捕まえ、状態を持ち運べる。"
tips:
  - クロージャが生きている間に捕まえた変数を直接使うと借用エラーになる。呼び出しを前に寄せる。
  - スレッドへ渡すクロージャは寿命が問題になりやすい。参照で足りる範囲か、moveが要るかを確認する。
  - 引数や戻り値でクロージャを受け渡すときは Fn・FnMut・FnOnce のどれかで型を指定する。
---

## 概要

クロージャ(closure)は、定義した場所の変数をキャプチャできる無名関数。捕まえ方は使い方から推論され、読むだけなら不変借用、書き換えるなら可変借用、所有権ごと渡すならムーブになる。

## 基礎文法

```rust
fn main() {
    let mut count = 0;
    let mut inc = || {
        count += 1;
        count
    };
    println!("{} {}", inc(), inc()); // 1 2
}
```

- 書式は`|引数| 式`。引数の型は多くの場合推論される
- `move`を付けると参照ではなく所有権ごと捕まえる(Copy型はコピーされる)
- クロージャは呼び出し方に応じて`Fn`(共有参照で呼べる)・`FnMut`(可変参照で呼ぶ)・`FnOnce`(所有権を消費して呼ぶ)のトレイトを実装する

## つまずきやすい点

- 可変借用で捕まえた変数は、クロージャが最後に使われるまで直接触れない
- `move`なしで参照を捕まえたクロージャは、元の変数より長生きできない
- クロージャごとに型が異なるため、変数へ代入して差し替える用途には`Box<dyn Fn()>`などが要る

## 実装例(コード)

```rust
fn main() {
    let base = 10;
    let add = |x| x + base; // base を不変借用
    println!("{} {}", add(1), add(2)); // 11 12
}
```
