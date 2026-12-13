---
name: レコード型
category: プログラミング言語
subcategory: C#
summary: recordは値の等価性を持つ不変寄りの型で、with式による非破壊コピーができる。同じ値同士は == で等しいと判定される。
operationSteps:
  - label: "recordを定義する"
    note: "record Point(int X, int Y) と書く"
  - label: "値を作る"
    note: "new Point(3, 4) で生成する"
  - label: "withで一部だけ変えたコピーを作る"
    note: "元の値は変わらない"
  - label: "値で等価判定される"
    note: "同じ座標同士は == が真になる"
  - label: "表示も自動生成される"
    note: "Point { X = 3, Y = 4 } の形式で出る"
visual:
  kind: grid
  question: "class と record では、同じ値の2個をどう比べる?"
  legend:
    - { key: cls, label: "class（参照で比べる）", tone: amber, mark: "参" }
    - { key: rec, label: "record（値で比べる）", tone: green, mark: "値" }
    - { key: poor, label: "偽・別物", tone: pink, mark: "×" }
    - { key: good, label: "真・同じ", tone: blue, mark: "○" }
  rows: ["class", "record"]
  cols: ["1個目", "2個目", "比べると"]
  rowLabel: "型"
  initial:
    - ["(3, 4)", "(3, 4)", "参照が別"]
    - ["(3, 4)", "(3, 4)", "値が同じ"]
  steps:
    - short: "定義"
      cells: { "0,0": cls, "1,0": rec }
      focus: ["0,0", "1,0"]
      verdict: "recordは record Point(int X, int Y) の1行で定義できる"
    - short: "生成"
      cells: { "0,1": cls, "1,1": rec }
      focus: ["0,1", "1,1"]
      verdict: "どちらも同じ値 (3, 4) を2個作る"
    - short: "コピー"
      cells: { "0,2": cls, "1,1": rec, "1,2": rec }
      values: { "0,2": "コピーは手書き", "1,2": "(3, 5) with" }
      focus: ["1,1", "1,2"]
      verdict: "recordは with で一部だけ変えたコピーを作れる。元は変わらない"
    - short: "等価"
      cells: { "0,2": poor, "1,2": good }
      values: { "1,1": "(3, 4)", "0,2": "== は偽 ×", "1,2": "== は真 ○" }
      focus: ["0,2", "1,2"]
      verdict: "classの既定の == は参照比較で偽、recordの == は値の比較で真"
    - short: "表示"
      cells: { "0,2": cls, "1,2": rec }
      values: { "0,2": "型名だけ表示", "1,2": "Point { X = 3, Y = 4 }" }
      focus: ["1,2"]
      verdict: "○ recordはToStringも自動生成され、値まで表示される"
  summary: "record は値の等価性と with による非破壊コピーを持つ。データの入れ物には class より向く。"
tips:
  - record のプロパティは既定で init 専用になる。書き換え可能にしたい場合は明示的に宣言する。
  - 参照型のプロパティを含む record では、等価判定がその参照先の等価性に依存する。
  - record struct は値型版で、コピーの意味合いが変わるため用途に応じて選ぶ。
---

## 概要

レコード(record)は、値の等価性を持つ型を短く定義する仕組み。位置パラメータからプロパティ・コンストラクタ・`Equals`・`GetHashCode`・`ToString`が自動生成され、`with`式で非破壊コピーができる。

## 基礎文法

```csharp
using System;

var a = new Point(3, 4);
var b = a with { X = 4 };
Console.WriteLine($"{a} {b} {a == new Point(3, 4)}");
// Point { X = 3, Y = 4 } Point { X = 4, Y = 4 } True

record Point(int X, int Y);
```

- プロパティは既定で`init`専用になり、生成後は書き換えられない
- `==`は値の比較になり、同じ値同士は等しい
- `record struct`は値型版、`record class`は参照型版の明示

## つまずきやすい点

- 参照型のプロパティを含む場合、等価判定はその型の`Equals`に依存する
- `with`は浅いコピーであり、参照先の中身までは複製されない
- 継承はrecord同士でのみ可能で、通常のclassとは混ぜられない

## 実装例(コード)

```csharp
record Person(string Name, int Age);

var p = new Person("Aki", 20);
var older = p with { Age = 21 };
```
