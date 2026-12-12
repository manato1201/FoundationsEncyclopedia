---
name: structとclassの違い
category: プログラミング言語
subcategory: C#
masteryBadge: next
summary: 値型(struct)と参照型(class)の違い。コピーされ方とメモリ配置の違いがパフォーマンスに直結する。
operationSteps:
  - label: "値型か参照型かを知る"
    note: "struct は値型、class は参照型"
  - label: "代入するとコピーされる(struct)"
    note: "別の変数へ代入すると、中身が複製される"
  - label: "代入すると参照が共有される(class)"
    note: "同じオブジェクトを、2つの変数が指す"
  - label: "配置の違いを知る"
    note: "struct は、変数の場所に直接置かれやすく、class はヒープに置かれる"
  - label: "用途で選ぶ"
    note: "小さく不変の値は struct、共有して変更するものは class"
visual:
  kind: trace
  language: csharp
  question: b.X = 99 と d.X = 99 で、a と c はそれぞれどうなる?
  code: |-
    struct PointStruct { public int X, Y; }  // 値型
    class PointClass { public int X, Y; }    // 参照型
    var a = new PointStruct { X = 1, Y = 1 };
    var c = new PointClass { X = 1, Y = 1 };
    var b = a;   // 中身がコピーされる
    b.X = 99;    // a.X は 1 のまま
    var d = c;   // 参照がコピーされる
    d.X = 99;    // c.X も 99 になる
    // struct: 変数の場所に直接置かれやすい
    // class: 実体はヒープ、変数は参照を持つ
    // 小さく不変な値 -> struct
    // 共有して変更するもの -> class
  vars:
    - { id: a, label: "a (struct)" }
    - { id: b, label: "b (struct・コピー)" }
    - { id: c, label: "c (class)" }
    - { id: d, label: "d (class・参照コピー)" }
  steps:
    - short: 値型と参照型
      line: 4
      set:
        a: "{ X = 1, Y = 1 } 値そのもの"
        c: "→ ヒープの実体 { X = 1, Y = 1 }"
      verdict: struct の a は変数の場所に実体があり、class の c はヒープの実体を指す
    - short: structはコピー
      line: 6
      set:
        b: "{ X = 99, Y = 1 } 別の実体"
      verdict: b = a で中身が複製される。b.X = 99 でも a の X は1のまま
    - short: classは共有
      line: 8
      set:
        c: "→ ヒープの実体 { X = 99, Y = 1 }"
        d: "→ c と同じ実体 { X = 99, Y = 1 }"
      verdict: d = c は参照のコピーで同じ実体を指す。d.X = 99 で c の X も99になる
    - short: 配置の違い
      line: 10
      verdict: struct は変数の場所に直接置かれやすく、class の実体はヒープに置かれる
    - short: 選ぶ
      line: 12
      verdict: ○ 小さく不変の値は struct、共有して変更するものは class を選ぶ
  summary: struct は代入で中身がコピーされ、class は参照がコピーされて実体を共有する。配置とコピーの性質で選ぶ。
tips:
  - 大きな struct を値渡しで頻繁に渡すとコピー代が付くので、サイズと頻度を確かめるとよい。
  - struct は readonly にして不変にすると、コピー先を書き換えたつもりのバグを防げる。
  - structをobject・List<object>・インターフェース型経由で扱うとボックス化する。List<そのstruct>ではしない。
---

## 概要

C#の`struct`は値型、`class`は参照型。値型は変数に代入したり引数として渡したりするたびに値そのものがコピーされるのに対し、参照型は「その実体を指す参照」がコピーされる。`Vector3`のような数学的な値の集まりが`struct`で実装されているのは、この値型としての性質が適しているため。

## 基礎文法

```csharp
struct PointStruct { public int X, Y; }
class PointClass { public int X, Y; }

var a = new PointStruct { X = 1, Y = 1 };
var b = a; // 値がコピーされる。aとbは別の実体
b.X = 99;  // aのXは1のまま

var c = new PointClass { X = 1, Y = 1 };
var d = c; // 参照がコピーされる。cとdは同じ実体を指す
d.X = 99;  // cのXも99になる
```

## つまずきやすい点

- 大きなデータを持つ`struct`を値渡しで頻繁にコピーすると、そのコピーコスト自体がパフォーマンスの問題になりうる。逆に小さな`struct`(`Vector3`程度)はヒープ確保が発生しない分、GCの負荷軽減に有利
- `struct`を`object`や`List<object>`、インターフェース型の変数として扱うとボックス化(ヒープへのコピー)が発生し、値型のメリットが薄れることがある。`List<PointStruct>`のように型引数がその`struct`ならボックス化しない
- `struct`はデフォルトでは可変(mutable)にできるが、コピーされる性質と可変性を組み合わせると「どの変数を書き換えたつもりが実は別の実体だった」というバグを生みやすい。可能な限りイミュータブル(読み取り専用)な`struct`として設計するのが安全

## 実装例(コード)

```csharp
readonly struct Damage
{
    public readonly int Amount;
    public readonly bool IsCritical;

    public Damage(int amount, bool isCritical)
    {
        Amount = amount;
        IsCritical = isCritical;
    }
}
```
