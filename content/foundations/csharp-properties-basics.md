---
name: プロパティ
category: プログラミング言語
subcategory: C#
summary: プロパティはフィールドへのアクセスを get・set のメソッド経由にする仕組み。自動プロパティで短く書き、検証が要る場合だけ本体を書く。
operationSteps:
  - label: "自動プロパティを宣言する"
    note: "Name は get と init で読み取り専用にできる"
  - label: "オブジェクト初期化子で設定する"
    note: "名前と年齢を初期化子で設定する"
  - label: "getで読み取る"
    note: "フィールドのように読めるが、実体はメソッド"
  - label: "setで検証する"
    note: "負の年齢は例外で弾く"
  - label: "不正な代入が防がれる"
    note: "Age に -1 を入れると例外になる"
visual:
  kind: trace
  question: "プロパティは、フィールドと何が違う?"
  language: csharp
  code: |
    using System;

    class Person {
        private int age;
        public int Age {
            get => age;
            set => age = value < 0
                ? throw new ArgumentException("age")
                : value;
        }
        public string Name { get; init; } = "";
    }

    class Program {
        static void Main() {
            var p = new Person { Name = "Aki", Age = 20 };
            Console.WriteLine($"{p.Name} {p.Age}");
            try { p.Age = -1; }
            catch (ArgumentException) {
                Console.WriteLine("rejected");
            }
        }
    }
  vars:
    - { id: p, label: "p" }
  panes: [vars, output]
  steps:
    - { short: "宣言", line: 11, verdict: "Name は自動プロパティ。init なので初期化時だけ設定できる" }
    - { short: "初期化", line: 16, set: { p: "Aki, Age=20" }, verdict: "オブジェクト初期化子で Name と Age を設定する" }
    - { short: "get", line: 17, output: "Aki 20", verdict: "p.Age はフィールドのように読めるが、実体は get メソッド" }
    - { short: "set検証", line: 18, verdict: "Age への代入は set を通り、負の値は例外で弾かれる" }
    - { short: "拒否", line: 20, output: "rejected", verdict: "○ -1 の代入は rejected となり、Age は 20 のまま守られる" }
  summary: "プロパティはアクセスをメソッド経由にし、検証や読み取り専用化を後から足せる。呼び出し側の書き方は変わらない。"
tips:
  - 公開フィールドを後からプロパティに変えると、バイナリ互換性が壊れる。最初からプロパティにする。
  - init アクセサを使うと、初期化時だけ設定できる読み取り専用プロパティになる。
  - set の中で例外を投げる設計は呼び出し側を驚かせるため、検証方針を揃えておく。
---

## 概要

プロパティ(property)は、フィールドへのアクセスを`get`・`set`のメソッド経由にする仕組み。呼び出し側からはフィールドのように見えるが、検証や計算を挟める。自動プロパティを使えば短く宣言できる。

## 基礎文法

```csharp
using System;

var p = new Person { Name = "Aki", Age = 20 };
Console.WriteLine($"{p.Name} {p.Age}"); // Aki 20

class Person {
    private int age;
    public int Age {
        get => age;
        set => age = value < 0
            ? throw new ArgumentException("age")
            : value;
    }
    public string Name { get; init; } = "";
}
```

- `{ get; set; }`が自動プロパティで、裏側のフィールドは自動生成される
- `init`は初期化時だけ設定可能、`private set`はクラス内だけ書き換え可能になる
- `value`は`set`に渡された代入値

## つまずきやすい点

- 公開フィールドを後からプロパティに変えると、コンパイル済みの利用側との互換性が壊れる
- `get`の中で重い計算や副作用を入れると、読み取りのつもりが予期しないコストになる
- 自動プロパティの裏側フィールドには直接アクセスできない。検証が要る場合は明示的に書く

## 実装例(コード)

```csharp
class Rect {
    public double Width { get; init; }
    public double Height { get; init; }
    public double Area => Width * Height; // 計算プロパティ
}
```
