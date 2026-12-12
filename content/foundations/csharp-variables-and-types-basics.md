---
name: 変数宣言と型の基礎
category: プログラミング言語
subcategory: C#
masteryBadge: done
summary: C#は静的型付け言語。変数は宣言時に型が確定し、以降は変換できない型の値を代入できない。
operationSteps:
  - label: "型を指定して宣言する"
    note: "例: int count = 0;"
  - label: "varで型推論を使う"
    note: "右辺から、型が決まる(型が決まった変数であることは変わらない)"
  - label: "値型と参照型を区別する"
    note: "int などの値型と、string などの参照型がある"
  - label: "変換できない代入はエラー"
    note: "静的型付けなので、コンパイル時に検出される"
  - label: "明示的に型を変換する"
    note: "キャストや、Parse で、型を変える"
visual:
  kind: trace
  language: csharp
  question: var count = 10 のあと、count に文字列を入れられる?
  code: |-
    int score = 100;
    var count = 10;
    string name = "Player";
    bool isActive = true;
    // count = "ten"; はコンパイルエラー
    int parsed = int.Parse("42");
  vars:
    - id: score
      label: score(int)
    - id: count
      label: count(var)
    - id: name
      label: name(string)
    - id: parsed
      label: parsed(int)
  panes:
    - vars
    - output
  steps:
    - short: 型を指定
      line: 1
      set:
        score: '100'
      verdict: int score = 100 と型を指定して宣言し、型はこの時点で確定する
    - short: varで推論
      line: 2
      set:
        count: '10'
      verdict: var count = 10 は右辺から int と推論される。動的型ではなく型は固定される
    - short: 値型と参照型
      line: 4
      set:
        name: '"Player"'
      verdict: int や bool は値型、string は参照型で、コピー時の挙動が異なる
    - short: 型違いはエラー
      line: 5
      verdict: × count に文字列を入れようとすると、実行前にコンパイルエラーになる
    - short: 型を変換
      line: 6
      set:
        parsed: '42'
      verdict: ○ 文字列 "42" は int.Parse で明示的に変換してから int に入れる
  summary: C# は静的型付けで、var もコンパイル時に型が確定する。変換できない型の代入は実行前にエラーになり、必要な変換はキャストや Parse などで明示的に行う。
tips:
  - var を使った変数でも型は固定されるので、後から別の型を入れる前提で書かないとよい。
  - コンパイル時に決まる値は const、コンストラクタで決める値は readonly と使い分けるとよい。
  - 文字列からの変換は Parse の前に、失敗しうる入力かどうかを確かめるとよい。
---

## 概要

C#は「静的型付け」言語で、変数は宣言された時点で型が確定し、コンパイル時に変換できない型の値の代入がエラーとして検出される(暗黙変換が定義された型同士はそのまま代入できる)。Pythonのような「動的型付け」言語(実行時に型が決まる)とは対照的な設計思想を持つ。

## 基礎文法

```csharp
int score = 100;        // 明示的に型を書く
string name = "Player";
bool isActive = true;

var count = 10;          // varは型推論。コンパイル時にintと確定する(動的型ではない)
const double Pi = 3.14;  // constは再代入不可(コンパイル時定数)
readonly int maxHp = 100; // readonlyはコンストラクタでのみ設定可能な実行時定数
```

- `int`/`double`/`bool`のような値型と、`string`/クラスのような参照型がある([structとclassの違い](/foundations/csharp-struct-vs-class)参照)
- `var`は「型を書かなくてよい」だけで、動的型付けではない。一度推論された型は固定される

## つまずきやすい点

- `var`をPythonのような動的型付けと誤解しやすいが、C#の`var`はあくまでコンパイル時に型が確定する「型推論」であり、後から別の型の値を代入しようとするとコンパイルエラーになる
- `const`と`readonly`はどちらも「変更不可」だが、`const`はコンパイル時に値が確定していなければならず、`readonly`は実行時(コンストラクタ内)に値を決められるという違いがある
- 値型(`int`等)と参照型(`class`等)では、変数のコピー時の挙動が異なる([structとclassの違い](/foundations/csharp-struct-vs-class)を参照)。この違いを意識せずに代入すると、意図しない共有・非共有の挙動に驚くことがある

## 実装例(コード)

```csharp
// 型推論が実際の型を固定することを示す例
var items = new List<string>(); // List<string>型として確定する
items.Add("Sort");
// items.Add(42); // コンパイルエラー: intはstringに変換できない
```
