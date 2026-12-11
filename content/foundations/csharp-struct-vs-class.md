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
  kind: zones
  arrows: false
  question: b.X = 99 と d.X = 99 で、a と c はそれぞれどうなる?
  legend:
    - key: value
      label: struct の実体(値)
      tone: green
      mark: 値
    - key: copy
      label: コピーされた実体
      tone: amber
      mark: 複
    - key: changed
      label: X を99に変更
      tone: pink
      mark: '99'
    - key: ref
      label: class への参照
      tone: blue
      mark: →
    - key: heap
      label: ヒープ上の実体
      tone: violet
      mark: 実
  zones:
    - id: vars
      label: 変数の場所
      note: a・b・c・d
    - id: heap
      label: ヒープ
      note: class の実体
  items:
    - id: a
      label: a (1, 1)
    - id: b
      label: b (1, 1)
    - id: c
      label: c →
    - id: d
      label: d →
    - id: obj
      label: PointClass (1, 1)
  steps:
    - short: 値型と参照型
      place:
        a: vars
        c: vars
        obj: heap
      state:
        a: value
        c: ref
        obj: heap
      verdict: struct の a は変数の場所に実体があり、class の c はヒープの実体を指す
    - short: structはコピー
      place:
        b: vars
      state:
        b: changed
      highlight:
        - a
        - b
      verdict: b = a で中身が複製される。b.X = 99 でも a の X は1のまま
    - short: classは共有
      place:
        d: vars
      state:
        d: ref
        obj: changed
      highlight:
        - c
        - d
        - obj
      verdict: d = c は参照のコピーで同じ実体を指す。d.X = 99 で c の X も99になる
    - short: 配置の違い
      zoneFocus:
        - heap
      verdict: struct は変数の場所に直接置かれやすく、class の実体はヒープに置かれる
    - short: 選ぶ
      highlight:
        - a
        - obj
      verdict: ○ 小さく不変の値は struct、共有して変更するものは class を選ぶ
  summary: struct は代入で中身がコピーされ、class は参照がコピーされて実体を共有する。配置とコピーの性質で選ぶ。
tips:
  - 大きな struct を値渡しで頻繁に渡すとコピー代が付くので、サイズと頻度を確かめるとよい。
  - struct は readonly にして不変にすると、コピー先を書き換えたつもりのバグを防げる。
  - struct を object や List<T> 経由で扱うとボックス化するので、頻繁な生成箇所では確かめるとよい。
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
- `struct`を`List<T>`や`object`として扱うとボックス化(ヒープへのコピー)が発生し、値型のメリットが薄れることがある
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
