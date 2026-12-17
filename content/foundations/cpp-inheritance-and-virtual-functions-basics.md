---
name: 継承と仮想関数の基礎
category: プログラミング言語
subcategory: C++
summary: 基底クラスのインターフェースを派生クラスが引き継ぎ、virtual関数で実行時の実型に応じた処理を呼ぶ仕組み。
operationSteps:
  - label: "基底にvirtual関数を宣言する"
    note: "= 0の純粋仮想関数にすると、基底は抽象クラスになる"
  - label: "派生クラスでoverrideする"
    note: "CircleやSquareが、それぞれのarea()を実装する"
  - label: "基底ポインタ・参照で指す"
    note: "Shape*で、どの派生オブジェクトも指せる"
  - label: "実行時に派生の実装が呼ばれる"
    note: "ポインタの型でなく、実オブジェクトの型で決まる"
  - label: "仮想デストラクタを用意する"
    note: "基底ポインタでdeleteしても派生側が片付くようにする"
visual:
  kind: tree
  mode: tree
  question: "Shape* で指したとき、area()は誰の実装が呼ばれる?"
  valueLabel: "area()の結果"
  legend:
    - { key: base, label: "基底(抽象)", tone: violet, mark: "基" }
    - { key: derived, label: "派生", tone: cyan, mark: "派" }
    - { key: called, label: "実際に呼ばれる", tone: green, mark: "呼" }
  items:
    - { id: shape, label: "Shape", note: "area() = 0" }
    - { id: circle, label: "Circle", parent: shape, note: "r=2", hidden: true }
    - { id: square, label: "Square", parent: shape, note: "一辺2", hidden: true }
  steps:
    - short: "基底を宣言"
      state: { shape: base }
      values: { shape: "未定(= 0)" }
      focus: [shape]
      verdict: "Shapeはarea()の約束だけを決める。単体では生成できない(抽象クラス)"
    - short: "派生で実装"
      reveal: [circle, square]
      state: { circle: derived, square: derived }
      values: { circle: "12.56", square: "4" }
      focus: [circle, square]
      verdict: "CircleとSquareが、それぞれの計算でarea()をoverrideする"
    - short: "基底で指す"
      state: { circle: called }
      values: { circle: "pが指す先" }
      focus: [circle]
      verdict: "Shape* p = &c; と基底ポインタでCircleを指す"
    - short: "実行時に決定"
      values: { circle: "12.56を返す" }
      focus: [circle]
      callout: { value: "12.56", label: "p->area()" }
      verdict: "○ pの型はShape*でも、呼ばれるのは実型Circleのarea()"
    - short: "片付け"
      state: { shape: called }
      values: { shape: "仮想デストラクタ必須" }
      focus: [shape]
      verdict: "基底ポインタ経由のdeleteでも派生が片付くよう、デストラクタもvirtualにする"
  summary: "virtual関数は、呼び出し先を実行時の実型で決める。基底は約束、派生が実装を持つ。"
tips:
  - "overrideと書くと、基底に無い関数名や引数の違いをコンパイル時に検出できるとよい。"
  - "基底クラスには仮想デストラクタを付け、基底ポインタ経由のdeleteに備えるとよい。"
  - "派生を値で基底変数へ代入するとスライスが起きるため、参照かポインタで扱うとよい。"
---

## 概要

継承は、基底クラスの性質を引き継いだ派生クラスを作る仕組み。`virtual`を付けた関数は、基底ポインタや基底参照経由で呼んでも、実行時の実オブジェクトの型に応じた派生側の実装が呼ばれる(動的ディスパッチ)。これにより「図形の面積」のような共通の約束だけを決めて、具体的な計算は各派生クラスに任せられる。

## 基礎文法

```cpp
struct Shape {
    virtual double area() const = 0;   // 純粋仮想関数(抽象クラス)
    virtual ~Shape() = default;        // 仮想デストラクタ
};
struct Circle : Shape {
    double r;
    explicit Circle(double r_) : r(r_) {}
    double area() const override { return 3.14 * r * r; }
};

Circle c(2.0);
Shape* p = &c;
p->area();   // Circle::areaが呼ばれる -> 12.56
```

- `= 0`の純粋仮想関数を持つクラスは抽象クラスで、単体では生成できない。派生クラスが全て実装して初めて生成できる
- `override`は「基底の仮想関数を上書きしている」宣言。名前や引数がずれているとコンパイルエラーになるため、付け忘れない方がよい
- `virtual`でない関数は、ポインタや参照の宣言型で呼び出し先が決まる(静的束縛)。派生で同名関数を書いても「隠す」だけで、基底経由では基底の実装が呼ばれる

## つまずきやすい点

- スライス: 派生オブジェクトを基底型の変数へ値で代入すると、派生部分が切り落とされる。ポリモーフィズムを使うときは参照かポインタ(スマートポインタ含む)で扱う
- 仮想デストラクタが無い基底ポインタで`delete`すると、派生側のデストラクタが呼ばれず未定義動作になりうる。基底クラスには原則`virtual ~基底() = default;`を付ける
- 継承は「is-a(〜の一種)」の関係に使うもの。再利用したいだけなら、メンバとして持つ合成の方が結合が弱く済むことが多い

## 実装例(コード)

```cpp
#include <iostream>
struct Shape {
    virtual double area() const = 0;
    virtual ~Shape() = default;
};
struct Circle : Shape {
    double r;
    explicit Circle(double r_) : r(r_) {}
    double area() const override { return 3.14 * r * r; }
};
int main() {
    Circle c(2.0);
    Shape* p = &c;
    std::cout << p->area() << "\n";    // 12.56
}
```

## まとめ

`virtual`関数は呼び出し先を実行時の実型で決め、純粋仮想関数で基底を「約束だけ」の抽象クラスにできる。`override`の明記、仮想デストラクタ、値渡しによるスライス回避が3つの要。
