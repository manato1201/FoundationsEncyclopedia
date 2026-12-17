---
name: 演算子オーバーロードの基礎
category: プログラミング言語
subcategory: C++
summary: 自作クラスに対して+や==などの演算子の意味を定義し、組み込み型と同じ書き方で使えるようにする仕組み。
operationSteps:
  - label: "operator+を定義する"
    note: "Vec2同士の足し算の意味を、メンバ関数として書く"
  - label: "operator==も定義する"
    note: "比較の意味も、型ごとに自分で決める"
  - label: "a + bと書く"
    note: "a.operator+(b)への呼び出しに置き換わる"
  - label: "比較も同じ書き方で使う"
    note: "c == Vec2{4, 6}が、定義した意味で評価される"
  - label: "変えられない決まりを知る"
    note: "優先順位や引数の数は変えられず、新しい演算子も作れない"
visual:
  kind: trace
  language: cpp
  question: "a + b は、実際には何が呼ばれて何になる?"
  code: |
    #include <iostream>
    struct Vec2 {
        double x, y;
        Vec2 operator+(
            const Vec2& o) const {
            return {x + o.x, y + o.y};
        }
        bool operator==(
            const Vec2& o) const {
            return x == o.x
                && y == o.y;
        }
    };
    int main() {
        Vec2 a{1, 2}, b{3, 4};
        Vec2 c = a + b;
        std::cout << c.x << " "
                  << c.y << " ";
        std::cout
            << (c == Vec2{4, 6})
            << std::endl;
    }
  vars:
    - { id: a, label: "a" }
    - { id: b, label: "b" }
    - { id: c, label: "c" }
  panes: [vars, output]
  steps:
    - short: "operator+"
      line: 4
      verdict: "Vec2の足し算は「成分同士を足す」と定義する"
    - short: "operator=="
      line: 8
      verdict: "等しさは「xもyも等しい」と定義する"
    - short: "a + b"
      line: 16
      set: { a: "(1, 2)", b: "(3, 4)", c: "(4, 6)" }
      verdict: "a + b は a.operator+(b) の呼び出し。cは(4, 6)になる"
    - short: "比較"
      line: 20
      output: "4 6 1"
      verdict: "○ c == Vec2{4, 6} は真(1)。出力は 4 6 1"
    - short: "決まり"
      line: 4
      verdict: "× 演算子の優先順位・引数の数・新しい記号の発明はできない"
  summary: "演算子オーバーロードは、既存の記号に自作型の意味を与えるだけ。記号の文法そのものは変えられない。"
tips:
  - "演算子の意味は直感どおりにし、足し算で状態を書き換えるような驚きのある定義は避けるとよい。"
  - "左辺が自作型でない演算子(<<など)は、friendや通常の関数として定義するとよい。"
  - "C++20以降はoperator<=>や==のdefault指定で、比較演算子の手書きを減らせるとよい。"
---

## 概要

演算子オーバーロードは、自作クラスに対して`+`や`==`などの演算子の意味を定義する仕組み。ベクトルや複素数のように「足し算」の意味が直感的に決まる型では、関数呼び出しより数式に近い読みやすいコードになる。`std::string`の`+`や`std::cout`の`<<`も、この仕組みで定義されている。

## 基礎文法

```cpp
struct Vec2 {
    double x, y;
    Vec2 operator+(const Vec2& o) const { return {x + o.x, y + o.y}; }
    bool operator==(const Vec2& o) const { return x == o.x && y == o.y; }
};

Vec2 a{1, 2}, b{3, 4};
Vec2 c = a + b;              // a.operator+(b)と同じ
bool same = (c == Vec2{4, 6});  // true
```

- メンバ関数として定義すると、左辺が`this`、右辺が引数になる。`a + b`は`a.operator+(b)`への置き換え
- 左辺が自作型でない演算子は通常の関数で定義する。出力の`<<`は左辺が`std::ostream`なので、`friend`関数として書くのが定番:

```cpp
friend std::ostream& operator<<(std::ostream& os, const Vec2& v) {
    return os << "(" << v.x << ", " << v.y << ")";
}
```

- C++20以降は`bool operator==(const Vec2&) const = default;`と書けば、メンバ同士の比較が自動生成される

## つまずきやすい点

- 変えられないもの: 演算子の優先順位、結合規則、引数の数(単項・二項の区別)。新しい記号を発明することも、組み込み型同士の意味を変えることもできない
- `&&`や`||`、カンマ演算子をオーバーロードすると、短絡評価や評価順序の保証が失われる。定義しないのが原則
- 意味が直感とずれる定義(例: `+`でファイルに書き込む)は読み手の誤解を招く。「その記号から誰もが想像する意味」があるときだけ使う

## 実装例(コード)

```cpp
#include <iostream>
struct Vec2 {
    double x, y;
    Vec2 operator+(const Vec2& o) const { return {x + o.x, y + o.y}; }
    bool operator==(const Vec2& o) const { return x == o.x && y == o.y; }
};
int main() {
    Vec2 a{1, 2}, b{3, 4};
    Vec2 c = a + b;
    std::cout << c.x << " " << c.y << " " << (c == Vec2{4, 6}) << "\n";  // 4 6 1
}
```

## まとめ

演算子オーバーロードは「既存の記号に自作型の意味を与える」仕組みで、`a + b`は関数呼び出しに置き換わる。文法は変えられないため、直感どおりの意味がある型にだけ使うのが原則。
