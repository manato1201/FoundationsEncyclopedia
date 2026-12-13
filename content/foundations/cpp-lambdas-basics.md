---
name: ラムダ式とキャプチャ
category: プログラミング言語
subcategory: C++
summary: ラムダ式はその場で定義できる無名関数で、キャプチャ指定で外の変数を値・参照のどちらで捕まえるかを決める。STLアルゴリズムへ渡す用途が中心。
operationSteps:
  - label: "外の変数を用意する"
    note: "x は 10 から始まる"
  - label: "値キャプチャで捕まえる"
    note: "[x] は定義時点の値をコピーする"
  - label: "参照キャプチャで捕まえる"
    note: "[&x] は元の変数そのものを参照する"
  - label: "元の変数を書き換える"
    note: "x を 20 に変える"
  - label: "結果の違いを確認する"
    note: "値の方は 10、参照の方は 20 を返す"
visual:
  kind: trace
  question: "値キャプチャと参照キャプチャでは、何が違う?"
  language: cpp
  code: |
    #include <iostream>

    int main() {
        int x = 10;
        auto byVal = [x] { return x; };
        auto byRef = [&x] { return x; };
        x = 20;
        std::cout << byVal() << " " << byRef() << "\n";
    }
  vars:
    - { id: x, label: "x" }
    - { id: byVal, label: "byVal" }
    - { id: byRef, label: "byRef" }
  panes: [vars, output]
  steps:
    - { short: "用意", line: 4, set: { x: "10" }, verdict: "外の変数 x は 10 から始まる" }
    - { short: "値", line: 5, set: { byVal: "x=10 のコピーを持つ" }, verdict: "[x] は定義時点の値 10 をコピーして捕まえる" }
    - { short: "参照", line: 6, set: { byRef: "x そのものを参照" }, verdict: "[&x] は元の変数への参照を捕まえる" }
    - { short: "変更", line: 7, set: { x: "20" }, verdict: "元の x を 20 に書き換える" }
    - { short: "確認", line: 8, output: "10 20", verdict: "○ byVal は 10 のまま、byRef は 20 を返す。捕まえ方で結果が変わる" }
  summary: "値キャプチャは定義時点のコピー、参照キャプチャは元の変数そのもの。寿命を超える参照キャプチャは危険。"
tips:
  - 参照キャプチャしたラムダを関数の外へ返すと、破棄済みの変数を指して未定義動作になる。
  - 既定キャプチャ [=] と [&] は捕まえる範囲が分かりにくいため、明示指定が安全である。
  - 値キャプチャした変数を書き換えたいときは mutable を付け、コピー側を変更する。
---

## 概要

ラムダ式(lambda expression)は、その場で定義できる無名関数。キャプチャ指定で外の変数を値・参照のどちらで捕まえるかを決め、`std::sort`などのSTLアルゴリズムへ振る舞いを渡す用途が中心になる。

## 基礎文法

```cpp
#include <iostream>

int main() {
    int x = 10;
    auto byVal = [x] { return x; };  // 値キャプチャ
    auto byRef = [&x] { return x; }; // 参照キャプチャ
    x = 20;
    std::cout << byVal() << " " << byRef() << "\n"; // 10 20
}
```

- `[x]`は値、`[&x]`は参照、`[=]`は使う変数すべてを値、`[&]`はすべてを参照で捕まえる
- 引数は`(int a, int b)`のように書き、戻り値の型は推論される
- `mutable`を付けると、値キャプチャしたコピーを書き換えられる

## つまずきやすい点

- 参照キャプチャしたラムダが変数の寿命を超えて呼ばれると、未定義動作になる
- 既定キャプチャ`[&]`は、意図しない変数まで参照で捕まえることがある
- ラムダ式の型は名前を持たないため、変数には`auto`で受けるか`std::function`を使う

## 実装例(コード)

```cpp
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{3, 1, 2};
    std::sort(v.begin(), v.end(), [](int a, int b) { return a > b; });
    std::cout << v[0] << v[1] << v[2] << "\n";  // 321(v は {3, 2, 1})
}
```
