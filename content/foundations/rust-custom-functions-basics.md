---
name: 自作関数の基礎
category: プログラミング言語
subcategory: Rust
masteryBadge: review
summary: Rustの関数はfnで定義し、最後の式がセミコロンなしで書かれていれば、それが暗黙的な戻り値になる。
operationSteps:
  - label: "fnで関数を定義する"
    note: "引数の型は必ず書き、値を返す関数では戻り値の型も書く（()を返す場合は省略できる）"
  - label: "最後の式が戻り値になる"
    note: "セミコロンを付けない式が、値として返る"
  - label: "returnで早期に返す"
    note: "途中で返すときは、return を使う"
  - label: "引数の所有権に注意する"
    note: "値を渡すと、所有権が移る。参照で借りれば移らない"
  - label: "Resultでエラーを返す"
    note: "失敗しうる処理は、Result型で返す"
visual:
  kind: trace
  language: rust
  question: 最後の行にセミコロンを付けると、戻り値はどうなる?
  code: |-
    fn add(a: i32, b: i32) -> i32 {
        a + b
    }

    fn classify(score: i32) -> &'static str {
        if score < 0 {
            return "無効なスコア";
        }
        if score >= 90 { "優秀" } else { "普通" }
    }

    fn main() {
        let total = add(3, 4);
        let name = String::from("松浦");
        let label = classify(95);
        println!("{} {} {}", total, name, label);
    }
  vars:
    - id: a
      label: a
    - id: b
      label: b
    - id: total
      label: total
    - id: name
      label: name(所有者)
    - id: label
      label: label
  panes:
    - vars
    - output
  steps:
    - short: fnで定義
      line: 1
      set:
        a: '3'
        b: '4'
      verdict: 引数の型は必ず書き、値を返す関数では戻り値の型も書く（()なら省略可）。add(3, 4) で a=3、b=4
    - short: 最後の式
      line: 2
      set:
        a: null
        b: null
        total: '7'
      verdict: ○ セミコロンなしの a + b が戻り値。total は7。付けると () を返す文になりエラー
    - short: 早期return
      line: 6
      verdict: score < 0 なら return で途中で返す。今回は95なので通らない
    - short: 所有権
      line: 14
      set:
        name: '"松浦"'
      verdict: '（仮にgreet(&name)のように）&strで借りる引数なら所有権は移らない。Stringで受けると呼び出し元では使えなくなる'
    - short: if式の戻り値
      line: 9
      set:
        label: '"優秀"'
      output: 7 松浦 優秀
      verdict: ○ if式自体が値を返し label は「優秀」。失敗しうる処理はResult型で返すのが約束
  summary: 最後のセミコロンなしの式が戻り値。早期returnも使える。引数は &str のように借りると所有権を奪わない。
tips:
  - 戻り値の型エラーが出たら、最後の行のセミコロンを疑って確かめるとよい。
  - 文字列の引数は String ではなく &str にすると、リテラルもStringも渡せる。
  - 引数のパターンが増えたら、オーバーロードを探さず Option や別関数名で分けるとよい。
---

## 概要

Rustの関数は`fn`キーワードで定義する。[C#](/foundations/csharp-custom-functions-basics)や[Go](/foundations/go-custom-functions-basics)のように`return`で明示的に戻り値を返すこともできるが、Rust独自の性質として、関数本体(ブロック)の最後の式がセミコロンなしで書かれていれば、それが自動的に戻り値になる。

## 基礎文法

```rust
fn add(a: i32, b: i32) -> i32 {
    a + b // セミコロンなし: これが暗黙的な戻り値になる
}

fn add_explicit(a: i32, b: i32) -> i32 {
    return a + b; // returnを明示することもできる(早期returnで特に使われる)
}

fn greet(name: &str) -> String { // &str: 借用した文字列スライス(引数として一般的)
    format!("こんにちは、{}さん", name)
}
```

## つまずきやすい点

- 関数の最後の行にうっかりセミコロンを付けてしまうと、その式は「文」として扱われ、値を返さなくなる(戻り値が`()`、いわゆるunit型になる)。戻り値の型を`-> i32`のように宣言しているのにセミコロンを付けてしまうと、コンパイルエラーになる。「式と文の違い」を理解することがRustの関数を書く上で重要になる
- Rustにはデフォルト引数や関数のオーバーロードが(直接的には)ない。[Goに関数オーバーロードがない](/foundations/go-custom-functions-basics)のと同様の設計判断で、複数のパターンに対応したい場合は、引数を`Option<T>`にする、トレイトを使う、複数の関数名を使い分けるといった方法で対処する
- 引数として`&str`(文字列スライス、借用)を受け取るか、`String`(所有権を持つ文字列)を受け取るかで、呼び出し元への影響が変わる。[所有権の基礎](/foundations/rust-ownership-basics)を理解していないと、なぜ多くの関数が`String`ではなく`&str`を引数に取るのか(呼び出し元の所有権を奪わずに済むため)が分かりにくい

## 実装例(コード)

```rust
// 早期returnとブロック末尾の暗黙の戻り値を組み合わせる例
fn classify(score: i32) -> &'static str {
    if score < 0 {
        return "無効なスコア"; // 早期returnには明示的なreturnが必要
    }
    if score >= 90 { "優秀" } else { "普通" } // if式自体が値を返す
}
```
