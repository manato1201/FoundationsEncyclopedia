---
name: 構造体と impl
category: プログラミング言語
subcategory: Rust
summary: structでフィールドをまとめ、implブロックにメソッドを定義する。&selfは読むだけ、&mut selfは書き換えるメソッドになる。
operationSteps:
  - label: "structでフィールドを定義する"
    note: "Point は x と y の2つのフィールドを持つ"
  - label: "値を作る"
    note: "Point { x: 3, y: 4 } でインスタンスを作る"
  - label: "&selfのメソッドで読む"
    note: "len2 は書き換えずに x²+y² を返す"
  - label: "&mut selfのメソッドで書き換える"
    note: "translate は座標をその場で動かす"
  - label: "結果を確認する"
    note: "(4, 3) でも長さの2乗は 25 のまま"
visual:
  kind: grid
  question: "&selfと&mut selfで、点pはどう変わる?"
  legend:
    - { key: point, label: "点p", tone: amber, mark: "p" }
    - { key: read, label: "読むだけ", tone: green, mark: "読" }
    - { key: write, label: "書き換える", tone: violet, mark: "書" }
    - { key: old, label: "移動前", tone: gray, mark: "旧" }
  rows: ["y=4", "y=3", "y=2", "y=1", "y=0"]
  cols: ["x=0", "x=1", "x=2", "x=3", "x=4"]
  rowLabel: "Pointの座標"
  colLabel: "x"
  steps:
    - { short: "定義", focus: ["4,0"], callout: { value: "Point { x, y }" }, verdict: "struct Pointはxとyの2フィールドの型を定義する" }
    - { short: "生成", cells: { "0,3": point }, values: { "0,3": "p" }, focus: ["0,3"], callout: { value: "(3, 4)" }, verdict: "Point { x: 3, y: 4 }で値を作る。書き換えるのでmutが要る" }
    - { short: "&self 読む", cells: { "0,3": read }, focus: ["0,3"], callout: { value: "len2 = 25" }, verdict: "len2(&self)は読むだけ。3²+4²=25でpは動かない" }
    - { short: "&mut self 書く", cells: { "0,3": old, "1,4": write }, values: { "0,3": "旧", "1,4": "p" }, focus: ["1,4"], callout: { value: "(4, 3)" }, verdict: "translate(&mut self, 1, -1)で座標そのものが動く" }
    - { short: "確認", cells: { "1,4": read }, focus: ["1,4"], callout: { value: "len2 = 25" }, verdict: "○ (4, 3)でも4²+3²=25。読む/書くが型で分かれる" }
  summary: "&selfは読むだけ、&mut selfは書き換え可能。呼び出し側のmutと対応する。"
tips:
  - 書き換えるメソッドを呼ぶ変数には mut が要る。エラーが出たらまず宣言側を確認する。
  - 初期化漏れはコンパイルエラーになる。型がDefaultを実装していれば ..Default::default() で残りを埋められる。
  - Debug 出力を使いたい構造体には #[derive(Debug)] を付けると {:?} で表示できる。
---

## 概要

構造体(struct)は、関連するフィールドを1つの型にまとめる仕組み。メソッドは型の外の`impl`ブロックに定義し、第1引数の`self`の受け取り方で「読むだけ」か「書き換える」かが決まる。

## 基礎文法

```rust
#[derive(Debug)]
struct Point { x: i32, y: i32 }

impl Point {
    fn len2(&self) -> i32 { self.x * self.x + self.y * self.y }
    fn translate(&mut self, dx: i32, dy: i32) {
        self.x += dx;
        self.y += dy;
    }
}

fn main() {
    let mut p = Point { x: 3, y: 4 };
    println!("{}", p.len2());        // 25
    p.translate(1, -1);
    println!("{:?} {}", p, p.len2()); // Point { x: 4, y: 3 } 25
}
```

- `&self`は不変借用で読むだけ、`&mut self`は可変借用で書き換えられる
- `self`を値で受け取ると所有権がメソッドへ移る(Copy型ではコピーが渡り、元の変数も使える)
- 関連関数(`Self::new()`のようなコンストラクタ相当)も`impl`に書く

## つまずきやすい点

- `&mut self`のメソッドは、`mut`で宣言した変数からしか呼べない
- 全フィールドを初期化しないとコンパイルエラーになる。残りを既存の値や`Default`で埋める`..`記法はあるが、埋める元が要る
- フィールドやメソッドは既定で非公開。別モジュールから使うには`pub`が要る

## 実装例(コード)

```rust
struct Counter { n: i32 }
impl Counter {
    fn new() -> Self { Counter { n: 0 } }
    fn bump(&mut self) { self.n += 1; }
}
fn main() {
    let mut c = Counter::new();
    c.bump();
    c.bump();
    println!("{}", c.n); // 2
}
```
