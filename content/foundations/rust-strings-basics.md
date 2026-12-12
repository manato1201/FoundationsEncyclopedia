---
name: StringとStrの基礎
category: プログラミング言語
subcategory: Rust
masteryBadge: advanced
summary: Rustには所有権を持つStringと、借用した文字列スライスstrという2つの文字列型があり、この使い分けが最初の壁になる。
operationSteps:
  - label: "2つの文字列型を知る"
    note: "所有するString と、借用のstrがある"
  - label: "&strは借用した文字列スライス"
    note: "文字列リテラルは、&str"
  - label: "Stringは所有して伸び縮みする"
    note: "String::from で作り、push_str で追加できる"
  - label: "相互に変換する"
    note: "&str から String は to_string()、String は & で借り、&strが要る場面で自動変換される"
  - label: "文字単位で扱う"
    note: "chars() で、文字ごとに、取り出す"
visual:
  kind: zones
  question: String と &str では、文字列の持ち主は誰になる?
  legend:
    - key: owned
      label: String(所有する)
      tone: green
      mark: 所有
    - key: borrow
      label: '&str(借用)'
      tone: amber
      mark: 借
    - key: literal
      label: リテラル(&str)
      tone: blue
      mark: 文
    - key: chars
      label: chars()の1文字
      tone: violet
      mark: 字
  zones:
    - id: heap
      label: ヒープ(String)
      note: 伸び縮みできる。持ち主がいる
    - id: borrowed
      label: 借用(&str)
      note: 持ち主は別。読むだけ
    - id: program
      label: プログラム埋め込み
      note: 文字列リテラルの置き場
  items:
    - id: owned
      label: owned
    - id: s2
      label: '"Hello"'
    - id: view
      label: '&owned'
    - id: ch
      label: こ
  steps:
    - short: 2つの型
      place:
        owned: heap
        s2: program
      state:
        owned: owned
        s2: literal
      highlight:
        - owned
        - s2
      verdict: Stringは所有権を持つ型、&strは借用した文字列スライス。別の型として区別される
    - short: リテラルは&str
      highlight:
        - s2
      zoneFocus:
        - program
      verdict: '"Hello" というリテラルは &str。プログラムに埋め込まれたデータへの借用'
    - short: Stringは伸びる
      highlight:
        - owned
      zoneFocus:
        - heap
      callout:
        value: '"Hello, World!"'
        label: push_str後
      verdict: ○ mutなStringは push_str(", World!") で伸ばせる。&strにはできない
    - short: 相互に変換
      place:
        view: borrowed
      state:
        view: borrow
      highlight:
        - view
        - owned
      verdict: '&owned自体は&Stringで、&strが要る場面では自動変換される（明示するならowned.as_str()）。逆は to_string() で作る'
    - short: 文字単位
      place:
        ch: borrowed
      state:
        ch: chars
      highlight:
        - ch
      callout:
        value: 5文字 / 15バイト
        label: 「こんにちは」
      verdict: ○ s[0] では取れない。chars() はUnicodeスカラー値単位で取り出し（結合文字等は複数に数える）、この例では5つ
  summary: Stringは所有して伸び縮みし、&strは借用して読むだけ。引数は &str が柔軟。文字単位は chars() で扱う。
tips:
  - 関数の引数は &str にすると、Stringもリテラルも同じ関数で受け取れる。
  - 文字数は len() でなく chars().count() で確かめる。結合文字等は複数に数える。
  - '&strからStringを作る変換はコピーが起きるので、必要な場所だけで行うとよい。'
---

## 概要

Rustの文字列は、[所有権の基礎](/foundations/rust-ownership-basics)の考え方が最も色濃く表れる部分の1つ。ヒープ上に確保され所有権を持つ`String`型と、どこか(多くは`String`やプログラム自体)が所有するデータを「借用」した`&str`(文字列スライス)型の、2つの異なる型が存在する。

## 基礎文法

```rust
let s1: String = String::from("Hello"); // 所有権を持つ、可変長の文字列
let s2: &str = "Hello";                  // 文字列スライス(多くはプログラムに埋め込まれた不変のデータへの借用)

let mut owned = String::from("Hello");
owned.push_str(", World!"); // Stringは可変(mutが必要)

fn print_greeting(name: &str) { // &strを引数に取ると、StringでもリテラルでもOK
    println!("こんにちは、{}", name);
}
print_greeting(&owned); // Stringは&strへ自動的に借用される
print_greeting("Bob");   // 文字列リテラルはそのまま渡せる
```

## つまずきやすい点

- 「なぜ2つの文字列型があるのか」は、[所有権とムーブ](/foundations/rust-ownership-basics)を理解して初めて腑に落ちることが多い。`&str`は所有権を持たない「借用」であるため、関数の引数としては`String`より`&str`を使う方が、呼び出し元の所有権を奪わずに済み柔軟性が高い
- Rustの文字列はUTF-8でエンコードされており、[Goの文字列](/foundations/go-strings-basics)と同様、インデックス(`s[0]`)で直接1文字を取り出すことができない(バイト境界と文字境界が一致しない場合があるため)。文字単位で処理したい場合は`.chars()`メソッドでイテレータを取得する必要がある
- `String`から`&str`への変換(借用)は自動的に行われることが多いが、逆に`&str`から`String`を作るには`.to_string()`や`String::from()`のような明示的な変換が必要。この非対称性(片方向は自動、もう片方は手動)に最初は戸惑いやすい

## 実装例(コード)

```rust
// UTF-8の文字境界を意識した文字単位の走査
let s = "こんにちは";
for c in s.chars() {
    println!("{}", c); // 1文字ずつ正しく取得できる(バイト単位のインデックスとは異なる)
}
println!("{}", s.chars().count()); // 5 (Unicodeスカラー値の数)
println!("{}", s.len());            // 15 (バイト数、日本語は1文字3バイト)
```
