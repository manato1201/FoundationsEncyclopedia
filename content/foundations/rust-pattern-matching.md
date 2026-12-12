---
name: パターンマッチング(match式)
category: プログラミング言語
subcategory: Rust
masteryBadge: review
summary: 値の形に応じて分岐する強力な制御構文。網羅性がコンパイラによって強制される点が大きな特徴。
operationSteps:
  - label: "matchで値を調べる"
    note: "match 値 { ... } で、形に応じて分岐する"
  - label: "各パターンに処理を書く"
    note: "パターン => 式 の形で、並べる"
  - label: "上から順に照合される"
    note: "最初に合ったパターンの処理が、実行される"
  - label: "網羅性が強制される"
    note: "すべての場合を書かないと、コンパイルエラー"
  - label: "値を取り出して使う"
    note: "パターンの中で、中身を、変数に束縛できる"
visual:
  kind: compare
  question: FetchState が Error のとき、describe は何を返す?
  columns:
    - id: loading
      label: Loading
      tag: FETCHSTATE
      tone: gray
      units:
        count: 2
        cols: 2
        label: 値の枠
    - id: error
      label: Error(String)
      tag: FETCHSTATE
      tone: pink
      units:
        count: 2
        cols: 2
        label: 値の枠
    - id: ready
      label: Ready(Vec<String>)
      tag: FETCHSTATE
      tone: green
      units:
        count: 2
        cols: 2
        label: 値の枠
  steps:
    - short: matchで調べる
      cells:
        loading:
          lit: 0
          order: row
          text: 値を持たない場合
        error:
          lit: 1
          order: row
          text: 理由の文字列を持つ
        ready:
          lit: 1
          order: row
          text: 一覧を持つ
      verdict: match state で、値の形に応じて分岐する
    - short: 各パターン
      cells:
        loading:
          lit: 0
          order: row
          text: '=> "読み込み中"'
        error:
          lit: 1
          order: row
          text: '=> format!("エラー: {}", message)'
        ready:
          lit: 1
          order: row
          text: '=> format!("{}件", items.len())'
      verdict: パターン => 式 を並べる。match全体が式として値を返す
    - short: 上から照合
      cells:
        loading:
          lit: 0
          order: all
          mark: fair
          text: Errorには合わない
        error:
          lit: 1
          order: all
          mark: good
          text: 最初に合ったここが実行
        ready:
          lit: 1
          order: row
          text: ここまで来ない
      verdict: '○ Error("接続失敗") は2番目のアームに合い、「エラー: 接続失敗」を返す'
    - short: 網羅性
      cells:
        loading:
          lit: 0
          order: all
          text: 書いてある
        error:
          lit: 1
          order: all
          text: 書いてある
        ready:
          lit: 1
          order: all
          mark: poor
          text: 消すとコンパイルエラー
      verdict: × 全場合を書かないとコンパイルエラー。バリアント追加時の漏れも見つかる
    - short: 値を取り出す
      cells:
        loading:
          lit: 0
          order: row
          text: 取り出すものなし
        error:
          lit: 1
          order: all
          mark: good
          text: messageに束縛される
        ready:
          lit: 1
          order: all
          mark: good
          text: itemsに束縛される
      verdict: ○ パターンの中で中身を変数に束縛できる。Some(v)/Noneも同じ形
  summary: matchは上から照合し、最初に合ったアームの式が値になる。全場合の網羅がコンパイラに強制される。
tips:
  - 残りを _ で受ける前に、将来増えるバリアントを見逃さないか確かめるとよい。
  - 1パターンだけ見たいときは if let、それ以外はmatchと使い分けるとよい。
  - enumにバリアントを足したら、コンパイルエラーの出たmatchから直すとよい。
---

## 概要

`match`式は、値がどのパターンに合致するかで分岐するRustの制御構文。他言語の`switch`と似ているが、値の分解(デストラクチャリング)と組み合わせられる点、そして**全てのパターンを網羅していないとコンパイルエラーになる**点が大きく異なる。

## 基礎文法

```rust
enum FetchState {
    Loading,
    Error(String),
    Ready(Vec<String>),
}

fn describe(state: &FetchState) -> String {
    match state {
        FetchState::Loading => "読み込み中".to_string(),
        FetchState::Error(message) => format!("エラー: {}", message), // 値を取り出せる
        FetchState::Ready(items) => format!("{}件", items.len()),
    }
}
```

- `match`は式であり、各アームの評価結果が`match`全体の値になる
- 全パターンを網羅していない場合、コンパイラがエラーを出す(TypeScriptのタグ付きユニオンでの網羅性チェックが言語仕様として強制されるイメージ)

## つまずきやすい点

- `enum`に新しいバリアントを追加すると、それを網羅していない既存の`match`式が全てコンパイルエラーになる。一見面倒に思えるが、これにより「新しいケースへの対応漏れ」を実行前に確実に検出できる
- `_`(ワイルドカードパターン)で残りを全て一括で受けると、網羅性チェックの恩恵が薄れる。将来バリアントが増えても`_`が黙って吸収してしまい、対応漏れに気づけなくなることがある
- `if let`は`match`の「1パターンだけに興味がある」場合の簡潔な代替構文だが、多用すると本来`match`の網羅性チェックで防げたはずのケース漏れを見逃しやすくなる

## 実装例(コード)

```rust
// Option<T>に対するmatchはRustで非常に頻出するパターン
fn print_value(value: Option<i32>) {
    match value {
        Some(v) => println!("値: {}", v),
        None => println!("値なし"),
    }
}
```
