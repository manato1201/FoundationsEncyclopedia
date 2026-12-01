---
name: 借用とライフタイム
category: プログラミング言語
subcategory: Rust
summary: 所有権を移動せずに値を一時的に参照する仕組みと、その参照が有効な期間をコンパイラが検証する仕組み。
operationSteps:
  - label: "値には所有者がいる"
    note: "1つの値を、所有する変数が、1つだけある"
  - label: "&で不変の借用をする"
    note: "読むだけなら、複数の参照を、同時に持てる"
  - label: "&mutで可変の借用をする"
    note: "書き換える参照は、同時に1つだけ"
  - label: "ライフタイムで有効期間を守る"
    note: "参照が、元の値より長生きしないよう、コンパイラが確認する"
  - label: "違反はコンパイルエラーになる"
    note: "実行前に、メモリの安全性が、保証される"
visual:
  kind: trace
  question: "& と &mut は、同時にいくつ持てる?"
  language: rust
  code: |
    fn main() {
        let mut s = String::from("hi");
        let r1 = &s;
        let r2 = &s;
        println!("{} {}", r1, r2);
        let m = &mut s;
        m.push('!');
        println!("{}", s);
    }
  vars:
    - { id: s, label: "s(所有者)" }
    - { id: r1, label: "r1" }
    - { id: r2, label: "r2" }
    - { id: m, label: "m" }
  panes: [vars, output]
  steps:
    - short: "所有者"
      line: 2
      set: { s: "\"hi\"" }
      verdict: "String の値を持つのは s だけ(所有者は 1 つ)"
    - short: "&"
      line: 5
      set: { r1: "&s(読むだけ)", r2: "&s(読むだけ)" }
      output: "hi hi"
      verdict: "○ 読むだけの参照(&)は、同時にいくつでも持てる"
    - short: "&mut"
      line: 7
      set: { r1: null, r2: null, m: "&mut s(書き換え)", s: "\"hi!\"" }
      verdict: "r1・r2 は 5 行目で使い終わった。書き換える参照(&mut)は、この 1 つだけ"
    - short: "期間"
      line: 8
      set: { m: null }
      output: "hi!"
      verdict: "m も 7 行目で使い終わったので、s をまた読める"
    - short: "違反"
      line: 6
      output: "もし 6 行目のあとで r1 を使うと:\nerror[E0502]: cannot borrow `s` as mutable because it is also borrowed as immutable"
      verdict: "× 読む参照が生きている間に &mut を作ると、コンパイルエラー(実行前に止まる)"
  summary: "同時に持てるのは「& をいくつでも」か「&mut を 1 つだけ」。破るとコンパイルが通らない。"
---

## 概要

借用(borrowing)は、値の所有権を渡さずに一時的に参照(`&`)する仕組み。所有権をムーブし続けると不便なため、Rustでは「読み取り専用の参照(`&T`)を複数」または「書き込み可能な参照(`&mut T`)を1つだけ」のいずれかしか同時に存在できない、というルールでデータ競合をコンパイル時に防ぐ。

## 基礎文法

```rust
fn calculate_length(s: &String) -> usize { // 参照を受け取る(借用)。所有権は移動しない
    s.len()
}

fn main() {
    let s = String::from("hello");
    let len = calculate_length(&s); // &sで借用を渡す
    println!("{}の長さは{}", s, len); // sはまだ使える
}
```

- ライフタイム注釈(`'a`のような表記)は、「この参照は少なくともこの期間は有効である」という関係をコンパイラに伝えるためのもの。多くの場合はコンパイラが自動推論するため明示不要だが、複数の参照の関係が曖昧な場合に明示が必要になる

## つまずきやすい点

- 同じスコープ内で不変参照(`&T`)と可変参照(`&mut T`)を同時に持つことはできない。「読み取り中に書き換えられる」という状況をコンパイル時に排除するためのルールだが、初学者は「もう使っていないはずの参照」がエラーになる理由が分かりにくいことが多い
- 借用した値の元(所有者)がスコープを抜けて破棄されると、その参照は「ダングリング参照」になりうる。Rustのコンパイラはライフタイムを追跡してこれを検出し、コンパイルエラーとして防ぐ
- 関数から参照を返す場合、その参照が指す値がどこから来たものかをライフタイム注釈で明示する必要が生じることがある。「借用チェッカーを黙らせる」ためだけに闇雲に`'static`を付けると、意図しない長寿命化(メモリを解放しない設計)になることがある

## 実装例(コード)

```rust
// ライフタイム注釈が必要になる例: 戻り値の参照が引数のどちらに由来するか明示する
fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() > y.len() { x } else { y }
}
```
