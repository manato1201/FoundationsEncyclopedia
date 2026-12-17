---
name: enum classの基礎
category: プログラミング言語
subcategory: C++
summary: 名前付き定数の集合を型として定義し、修飾名の必須化と整数への暗黙変換の禁止で取り違えを防ぐ仕組み。
operationSteps:
  - label: "enum classを定義する"
    note: "Colorの選択肢を、Red・Green・Blueと列挙する"
  - label: "基底型を指定できる"
    note: "enum class Status : unsigned charで、大きさを決める"
  - label: "修飾名で使う"
    note: "Color::Blueのように、型名を付けて書く"
  - label: "整数へは暗黙変換されない"
    note: "int x = c;はコンパイルエラーになる"
  - label: "必要なら明示的に変換する"
    note: "static_cast<int>(c)で、値6を取り出す"
visual:
  kind: trace
  language: cpp
  question: "Color::Blue の中身の数値は、いつどうやって取り出せる?"
  code: |
    #include <iostream>
    enum class Color { Red, Green = 5, Blue };
    enum class Status : unsigned char { Ok, Ng };
    int main() {
        Color c = Color::Blue;
        // int x = c;                       // コンパイルエラー
        int n = static_cast<int>(c);
        std::cout << n << " " << sizeof(Status) << "\n";
    }
  vars:
    - { id: c, label: "c" }
    - { id: n, label: "n" }
  panes: [vars, output]
  steps:
    - short: "定義"
      line: 2
      verdict: "Red=0、Green=5、Blueはその次で6という値を持つ"
    - short: "基底型"
      line: 3
      verdict: "Statusはunsigned charを基底型に指定し、大きさは1バイト"
    - short: "修飾名"
      line: 5
      set: { c: "Color::Blue" }
      verdict: "Blue単体では書けず、Color::Blueと型名付きで書く"
    - short: "暗黙変換なし"
      line: 6
      verdict: "× int x = c; はエラー。Colorとintの取り違えを型が防ぐ"
    - short: "明示変換"
      line: 8
      set: { n: "6" }
      output: "6 1"
      verdict: "○ static_castで明示すれば6を取り出せる。出力は 6 1"
  summary: "enum classは、選択肢を型として閉じ込める。数値が欲しいときだけ明示的に変換する。"
tips:
  - "新しいコードでは素のenumでなくenum classを使い、名前の衝突と暗黙変換を避けるとよい。"
  - "switchでenum classを分岐するときは、コンパイラ警告を有効にして全選択肢の書き漏らしを確認するとよい。"
  - "ファイルや通信に保存する値は、列挙子に明示的な数値を割り当てて固定するとよい。"
---

## 概要

`enum class`は、「色は赤・緑・青のどれか」のような選択肢の集合を1つの型として定義する仕組み。古い素の`enum`と違い、列挙子は型名で修飾しなければならず(`Color::Blue`)、整数へ暗黙変換もされないため、別のenumや数値との取り違えをコンパイル時に防げる。

## 基礎文法

```cpp
enum class Color { Red, Green = 5, Blue };   // Blueは6
enum class Status : unsigned char { Ok, Ng }; // 基底型を指定

Color c = Color::Blue;
// int x = c;                       // コンパイルエラー(暗黙変換なし)
int n = static_cast<int>(c);        // 明示的に変換すれば取り出せる -> 6
```

- 列挙子の値は、指定がなければ0から順に1ずつ増える。途中で`= 5`と指定すると、次はその+1になる
- `: unsigned char`のように基底型を指定でき、メモリ上の大きさを決められる(既定は`int`)
- `switch`文と組み合わせると、選択肢ごとの処理を網羅しやすい。列挙子を追加したときに書き漏らした`switch`を、コンパイラ警告で見つけられる場合がある

## つまずきやすい点

- 素の`enum`は列挙子が周囲のスコープに漏れ、`Red`のような名前が他と衝突しやすい。また整数へ暗黙変換されるため、`Color`と`Status`の比較のような無意味なコードも通ってしまう
- 数値として保存・送信するenumは、列挙子の並び替えで値が変わると互換性が壊れる。外部に出る値は明示的に数値を割り当てる
- ビットフラグのように組み合わせて使う場合は、値に2の累乗を割り当て、`|`や`&`の演算子を自分で定義する必要がある(`enum class`では自動では使えない)

## 実装例(コード)

```cpp
#include <iostream>
enum class Color { Red, Green = 5, Blue };
enum class Status : unsigned char { Ok, Ng };
int main() {
    Color c = Color::Blue;
    int n = static_cast<int>(c);
    std::cout << n << " " << sizeof(Status) << "\n";  // 6 1
}
```

## まとめ

`enum class`は選択肢を型として閉じ込め、修飾名の必須化と暗黙変換の禁止で取り違えを防ぐ。数値が必要な場面だけ`static_cast`で明示的に変換し、外部に出る値は明示的に固定する。
