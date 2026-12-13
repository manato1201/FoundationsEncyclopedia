---
name: 参照と値渡し
category: プログラミング言語
subcategory: C++
summary: 参照は既存の変数への別名で、関数の引数に使うとコピーなしで元の値を書き換えられる。const参照は大きなオブジェクトをコピーせずに読むための定番。
operationSteps:
  - label: "2つの変数を用意する"
    note: "a は 1、b は 2"
  - label: "値渡しでは入れ替わらない"
    note: "コピーを交換しても元は変わらない"
  - label: "参照渡しで受け取る"
    note: "int& は元の変数そのものへの別名"
  - label: "参照経由で交換する"
    note: "a と b の中身が実際に入れ替わる"
  - label: "const参照で読む"
    note: "コピーせず、書き換えもできない形で渡す"
visual:
  kind: trace
  question: "値渡しと参照渡しでは、何が変わる?"
  language: cpp
  code: |
    #include <iostream>

    void swapVal(int a, int b) { int t = a; a = b; b = t; }
    void swapRef(int& a, int& b) { int t = a; a = b; b = t; }
    void show(const int& a, const int& b) {
        std::cout << a << " " << b << "\n";
    }

    int main() {
        int a = 1, b = 2;
        swapVal(a, b);  // 元は変わらない
        swapRef(a, b);  // 元が入れ替わる
        show(a, b);
    }
  vars:
    - { id: a, label: "a" }
    - { id: b, label: "b" }
  panes: [vars, output]
  steps:
    - { short: "用意", line: 10, set: { a: "1", b: "2" }, verdict: "a は 1、b は 2 から始まる" }
    - { short: "値渡し", line: 11, verdict: "swapVal はコピーを交換するだけなので、元の a・b は 1・2 のまま" }
    - { short: "参照", line: 4, verdict: "int& は元の変数への別名。引数の a・b は呼び出し側そのものを指す" }
    - { short: "交換", line: 12, set: { a: "2", b: "1" }, verdict: "参照経由の代入で、元の a・b の中身が入れ替わる" }
    - { short: "const参照", line: 13, output: "2 1", verdict: "○ show は const 参照で読み、出力は 2 1。コピーも書き換えも起きない" }
  summary: "参照は変数の別名。書き換えたい引数は参照、読むだけの大きな引数は const 参照が定番になる。"
tips:
  - 参照は初期化が必須で、後から別の変数を指し直すことはできない。再代入は値の書き換えになる。
  - 関数からローカル変数の参照を返すと、破棄済みの領域を指すため未定義動作になる。
  - 大きなオブジェクトの読み取り引数は const 参照にすると、コピーのコストを避けられる。
---

## 概要

参照(reference)は、既存の変数への別名。ポインタと違い、初期化が必須でヌルにはならず、指す先を後から変えることもできない。関数の引数に使うと、コピーなしで元の値を書き換えられる。

## 基礎文法

```cpp
#include <iostream>

void swapRef(int& a, int& b) {
    int t = a;
    a = b;
    b = t;
}

int main() {
    int a = 1, b = 2;
    swapRef(a, b);
    std::cout << a << " " << b << "\n"; // 2 1
}
```

- `int& r = a;`で`r`は`a`の別名になり、`r`への代入は`a`を書き換える
- `const std::string&`のようなconst参照は、コピーせずに読むための定番
- 右辺値参照(`T&&`)はムーブセマンティクスで使う別の仕組み

## つまずきやすい点

- 参照への再代入は、指す先の変更ではなく値の書き換えになる
- ローカル変数の参照を関数から返すと、破棄済みの領域を指して未定義動作になる
- 値渡しで大きなオブジェクトを渡すとコピーが発生する。読むだけならconst参照にする

## 実装例(コード)

```cpp
#include <cstddef>
#include <string>

std::size_t length(const std::string& s) {
    return s.size(); // コピーせずに読む
}
```
