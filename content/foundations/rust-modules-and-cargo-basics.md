---
name: モジュールと Cargo
category: プログラミング言語
subcategory: Rust
summary: modで名前空間を分け、pubで公開範囲を決める。Cargoはビルド・依存管理・テストを担う標準ツールで、クレートが配布とコンパイルの単位になる。
operationSteps:
  - label: "クレートが単位になる"
    note: "パッケージにはバイナリ・ライブラリのクレートを含められる"
  - label: "modで名前空間を分ける"
    note: "mod math の中身は math:: の接頭辞で参照する"
  - label: "pubで公開する"
    note: "pub の付いた項目だけがモジュールの外から見える"
  - label: "非公開項目は内部で使う"
    note: "secret は math とその子モジュールからだけ呼べる"
  - label: "cargoでビルドと実行をする"
    note: "cargo run がコンパイルして実行する"
visual:
  kind: tree
  mode: tree
  question: "pub のない関数は、どこから呼べる?"
  legend:
    - { key: public, label: "公開(pub)", tone: green, mark: "公" }
    - { key: private, label: "非公開", tone: gray, mark: "秘" }
  items:
    - { id: crate, label: "クレート(main.rs)", note: "コンパイルの単位" }
    - { id: math, label: "mod math", parent: crate, note: "名前空間" }
    - { id: double, label: "pub fn double", parent: math }
    - { id: secret, label: "fn secret", parent: math }
    - { id: reveal, label: "pub fn reveal", parent: math }
    - { id: main, label: "fn main", parent: crate }
  steps:
    - { short: "クレート", focus: [crate], verdict: "この例ではmain.rsがバイナリクレートの入口になる" }
    - { short: "mod", focus: [math], verdict: "mod math の中身は math::double のように接頭辞付きで参照する" }
    - { short: "pub", state: { double: public, reveal: public }, focus: [double], verdict: "pub の付いた double と reveal はモジュールの外から呼べる" }
    - { short: "非公開", state: { secret: private }, focus: [secret], verdict: "× secret は pub がないので main からは呼べない。math の中からだけ呼べる" }
    - { short: "cargo", focus: [main], verdict: "○ cargo run でビルドして実行すると 6 42 が出る。reveal 経由なら secret の値も使える" }
  summary: "公開範囲は pub で決まる。非公開の項目は定義したモジュールとその子から使え、外には公開関数経由で見せる。"
tips:
  - ファイルを追加しただけではモジュールにならない。親ファイルに mod 宣言を書く必要がある。
  - use でパスを短縮できるが、同名の項目が衝突したら as で別名を付けて区別する。
  - 依存クレートは Cargo.toml の [dependencies] に書き、cargo build が取得とビルドを行う。
---

## 概要

モジュール(mod)は名前空間を分ける仕組みで、項目は既定で非公開、`pub`を付けたものだけが外から見える。CargoはRust標準のビルドツール兼パッケージマネージャで、クレート(crate)がコンパイルの単位になる。1つのパッケージにライブラリと複数のバイナリを含めることもできる。

## 基礎文法

```rust
mod math {
    pub fn double(x: i32) -> i32 { x * 2 }
    fn secret() -> i32 { 42 }
    pub fn reveal() -> i32 { secret() }
}

fn main() {
    println!("{} {}", math::double(3), math::reveal()); // 6 42
}
```

- `mod math;`と書くと`math.rs`または`math/mod.rs`を読み込む
- `use math::double;`でパスを短縮できる
- `cargo new`で雛形、`cargo run`でビルドと実行、`cargo test`でテストを行う

## つまずきやすい点

- ファイルを作っただけではモジュールにならない。親側の`mod`宣言が要る
- 構造体のフィールドは、構造体自体が`pub`でも個別に`pub`が要る
- `pub(crate)`のように公開範囲をクレート内に限る指定もある

## 実装例(コード)

```toml
# Cargo.toml の例
[package]
name = "sample"
version = "0.1.0"
edition = "2021"

[dependencies]
```
