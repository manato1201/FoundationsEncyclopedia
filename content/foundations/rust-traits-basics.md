---
name: トレイトの基礎
category: プログラミング言語
subcategory: Rust
summary: 型が実装すべき振る舞いの集合を定義する仕組み。他言語のインターフェースに近いが、既存の型に後から実装を追加できる。
operationSteps:
  - label: "振る舞いの集まりを定義する"
    note: "trait で、メソッドの宣言を並べる"
  - label: "型にトレイトを実装する"
    note: "impl トレイト for 型 で、中身を書く"
  - label: "トレイト境界で受け取る"
    note: "T: トレイト で、その振る舞いを持つ型だけを受け取る"
  - label: "異なる型を同じように扱う"
    note: "トレイトを実装した型を、同じ呼び出しで扱える"
  - label: "既定の実装を持てる"
    note: "トレイトの中で、既定の動きを書ける"
visual:
  kind: graph
  directed: true
  question: Enemy と Slime を、同じ print_description で扱えるのはなぜ?
  legend:
    - key: trait
      label: トレイト(振る舞いの約束)
      tone: violet
      mark: 約
    - key: impl
      label: 実装した型
      tone: green
      mark: 型
    - key: func
      label: トレイト境界の関数
      tone: blue
      mark: fn
    - key: dyn
      label: dyn Traitで混ぜる
      tone: amber
      mark: dyn
  nodes:
    - id: desc
      label: Describable
      x: 50
      'y': 8
    - id: enemy
      label: Enemy
      x: 18
      'y': 48
    - id: slime
      label: Slime
      x: 82
      'y': 48
      hidden: true
    - id: print
      label: print
      x: 50
      'y': 92
  edges:
    - from: enemy
      to: desc
      hidden: true
    - from: slime
      to: desc
      hidden: true
    - from: print
      to: desc
      hidden: true
  steps:
    - short: 振る舞いを定義
      nodes:
        desc: trait
      focus:
        - desc
      verdict: trait Describable は describe(&self) -> String という約束だけを並べる
    - short: 型に実装
      nodes:
        enemy: impl
      edges:
        enemy>desc: impl
      focus:
        - enemy
      verdict: 'impl Describable for Enemy で中身を書く。describe() は「名前(HP: 値)」を返す'
    - short: 境界で受け取る
      nodes:
        print: func
      edges:
        print>desc: func
      focus:
        - print
      verdict: print_description(&impl Describable) は、約束を守る型だけを受け取る
    - short: 同じように扱う
      nodes:
        slime: impl
      edges:
        slime>desc: impl
      focus:
        - enemy
        - slime
      verdict: ○ EnemyもSlimeも同じ呼び出しで扱える。違う型を同じVecに入れるなら dyn Trait
    - short: 既定の実装
      focus:
        - desc
      verdict: △ トレイト側に既定の動きも書ける。型に合わないまま使っていないか確かめる
  summary: トレイトは振る舞いの約束。implで型ごとに中身を書き、トレイト境界の関数が同じ呼び出しで扱う。
tips:
  - 外部の型に外部のトレイトは実装できないので、孤児ルールに当たったら自前の型で包むとよい。
  - 実行時に型を混ぜる必要があるときは dyn Trait、それ以外は impl Trait をまず検討するとよい。
  - 既定メソッドを使うときは、その型にとって正しい動きか一度確かめるとよい。
---

## 概要

トレイト(trait)は、型が実装すべきメソッドの集合を定義する仕組みで、他言語のインターフェースに相当する。Rust特有の点として、自分が定義していない既存の型(標準ライブラリの型など)に対しても、自分で定義したトレイトを実装できる(ただし孤児ルールという制約がある)。

## 基礎文法

```rust
trait Describable {
    fn describe(&self) -> String;
}

struct Enemy {
    name: String,
    hp: i32,
}

impl Describable for Enemy {
    fn describe(&self) -> String {
        format!("{}(HP: {})", self.name, self.hp)
    }
}

struct Slime {
    hp: i32,
}

impl Describable for Slime {
    fn describe(&self) -> String {
        format!("Slime(HP: {})", self.hp)
    }
}

fn print_description(item: &impl Describable) { // トレイトを実装した型なら何でも受け取れる
    println!("{}", item.describe());
}
```

## つまずきやすい点

- 「孤児ルール(orphan rule)」により、外部クレートで定義された型に対して、外部クレートで定義されたトレイトを実装することはできない(自分のクレートで定義したトレイトか型のどちらかが必要)。既存の型に機能を足したいだけなのに、この制約に阻まれることがある
- トレイトのデフォルトメソッド(実装済みのメソッド)は便利だが、実装する型側で意図せずそのままにしてしまい、その型にとって不適切な挙動になっていることに気づきにくい場合がある
- `dyn Trait`(トレイトオブジェクト、実行時多態性)と`impl Trait`(コンパイル時に型が確定するジェネリクス)は似た書き方に見えるが、内部の仕組みとパフォーマンス特性が異なる。動的ディスパッチが必要な場面(異なる型を同じコレクションに入れたい等)以外では`impl Trait`やジェネリクスの方が高速

## 実装例(コード)

```rust
// 異なる型を同じVecに入れたい場合はdyn Traitが必要
let items: Vec<Box<dyn Describable>> = vec![
    Box::new(Enemy { name: "Goblin".to_string(), hp: 20 }),
    Box::new(Slime { hp: 10 }),
];
```
