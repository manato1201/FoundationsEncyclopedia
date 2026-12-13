---
name: パターンマッチング
category: プログラミング言語
subcategory: C#
summary: switch式とパターンで、型の判定と値の取り出しを1つの式にまとめる。whenで追加条件を付け、網羅性の不足は警告で知らされる。
operationSteps:
  - label: "object型の値を用意する"
    note: "中身は int の 42"
  - label: "switch式で振り分ける"
    note: "型パターンでケースを選ぶ"
  - label: "whenで条件を絞る"
    note: "int かつ正の数だけを対象にする"
  - label: "値が変数に取り出される"
    note: "n に 42 が入った状態で式が評価される"
  - label: "結果が返る"
    note: "positive int が選ばれる"
visual:
  kind: trace
  question: "型の判定と値の取り出しは、どう1つにまとまる?"
  language: csharp
  code: |
    using System;

    class Program {
        static void Main() {
            object o = 42;
            string s = o switch {
                int n when n > 0 => "positive int",
                string t => $"text:{t}",
                _ => "other"
            };
            Console.WriteLine(s);
        }
    }
  vars:
    - { id: o, label: "o" }
    - { id: n, label: "n" }
    - { id: s, label: "s" }
  panes: [vars, output]
  steps:
    - { short: "値", line: 5, set: { o: "42(int)" }, verdict: "object 型の o の中身は int の 42" }
    - { short: "振り分け", line: 6, verdict: "switch 式が上から順にパターンを試す" }
    - { short: "when", line: 7, set: { n: "42" }, verdict: "int 型に一致し、n に 42 が取り出され、n > 0 も真になる" }
    - { short: "取り出し", line: 7, set: { s: "\"positive int\"" }, verdict: "最初のケースが選ばれ、s に positive int が入る" }
    - { short: "結果", line: 11, output: "positive int", verdict: "○ 型判定・値の取り出し・条件が1つの式にまとまる" }
  summary: "パターンマッチングは型判定と値の取り出しを一体で行う。switch 式は値を返し、網羅性も検査される。"
tips:
  - ケースの順序が結果を決める。広いパターンを先に書くと、後のケースに到達しなくなる。
  - 網羅性が不足すると警告が出る。_ の破棄パターンで残りを受けるか、ケースを足す。
  - is パターンは if の中で型判定と変数宣言を同時に行えるため、キャストの重複を避けられる。
---

## 概要

パターンマッチング(pattern matching)は、値の型や形を判定しながら中身を変数に取り出す仕組み。`switch`式と組み合わせると、振り分け全体を値を返す1つの式として書ける。

## 基礎文法

```csharp
using System;

object o = 42;
string s = o switch {
    int n when n > 0 => "positive int",
    string t => $"text:{t}",
    _ => "other"
};
Console.WriteLine(s); // positive int
```

- `int n`が型パターンで、一致すると値が`n`に取り出される
- `when`で追加の条件を付けられる
- `_`は全てに一致する破棄パターン。網羅性が不足すると警告が出る

## つまずきやすい点

- ケースは上から順に試される。広いパターンを先に書くと、後のケースが到達不能になる
- `when`の条件が偽の場合、次のケースへ進む。型が一致しても確定しない
- `null`のパターンを書き忘れると、想定外のケースに落ちることがある

## 実装例(コード)

```csharp
if (o is int n && n > 0) {
    Console.WriteLine(n * 2); // 84
}
```
