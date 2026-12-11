---
name: テンプレートの基礎
category: プログラミング言語
subcategory: C++
masteryBadge: review
summary: 型をパラメータ化してコンパイル時に具体化する、C++のジェネリックプログラミングの中核機能。
operationSteps:
  - label: "型をパラメータにする"
    note: "template<typename T> で、型を引数にできる"
  - label: "テンプレートの関数やクラスを書く"
    note: "Tを使って、型に依存しない処理を書く"
  - label: "使うときに型を指定する"
    note: "呼び出す型に応じて、型が決まる"
  - label: "コンパイラが具体的なコードを作る"
    note: "使われる型ごとに、コンパイル時に、コードが生成される"
  - label: "型に合わない使い方はエラーになる"
    note: "必要な操作がない型を渡すと、コンパイルエラーになる"
visual:
  kind: trace
  language: cpp
  question: maxValue(3, 7) と maxValue(1.5, 2.5) で、コードはいくつ作られる?
  code: |-
    template <typename T>
    T maxValue(T a, T b) {
        return (a > b) ? a : b;
    }

    int i = maxValue(3, 7);
    double d = maxValue(1.5, 2.5);
  vars:
    - id: T
      label: T
    - id: i
      label: i
    - id: d
      label: d
    - id: gen
      label: 生成された関数
  panes:
    - vars
  steps:
    - short: 型をパラメータに
      line: 1
      set:
        T: 未定
      verdict: template<typename T>で、型そのものを引数にする
    - short: 本体を書く
      line: 3
      verdict: '本体は(a > b) ? a : b。Tが何型かはまだ決まっていない'
    - short: 型が決まる
      line: 6
      set:
        T: int
        i: '7'
      verdict: maxValue(3, 7)でT=intと決まり、i=7になる
    - short: 具体化
      line: 7
      set:
        T: double
        d: '2.5'
        gen: int版とdouble版の2つ
      verdict: ○ 使われた型ごとにコードが生成される。d=2.5で、関数は2つできた
    - short: 合わない型
      line: 3
      set:
        T: '> が無い型'
      verdict: × >で比べられない型を渡すとコンパイルエラー。定義はヘッダに置く
  summary: テンプレートは型をパラメータ化し、使われた型ごとにコンパイル時にコードを生成する。定義は原則ヘッダに書く。
tips:
  - テンプレートの定義はヘッダに置き、リンクエラーになったらまず置き場所を確かめるとよい
  - エラーが長大なときは、実体化された型と最初の一行に絞って読むとよい
  - 型を増やすほどコードが膨らむので、必要な型だけに絞るとよい
---

## 概要

テンプレートは、関数やクラスが扱う型をパラメータ化する仕組み。呼び出し時に指定された型ごとに、コンパイラがコードを生成する(テンプレートの実体化)。C++標準ライブラリの`std::vector<T>`や`std::sort`は全てテンプレートで実装されている。

## 基礎文法

```cpp
template <typename T>
T maxValue(T a, T b) {
    return (a > b) ? a : b;
}

int i = maxValue(3, 7);         // T = int で実体化
double d = maxValue(1.5, 2.5);  // T = double で実体化
```

## つまずきやすい点

- テンプレートは呼び出された型ごとにコードが生成される(コード膨張)。多数の型で同じテンプレートを使うと、実行ファイルのサイズが想定以上に増えることがある
- テンプレートのエラーメッセージは、実体化された箇所まで遡って表示されるため長大で読みにくくなりがち。C++20の`concept`は、テンプレート引数に満たすべき条件を明示することでこの問題を緩和する
- テンプレートの定義は原則としてヘッダファイルに書く必要がある(実体化のタイミングでコンパイラが定義全体を必要とするため)。通常の関数のようにヘッダ(宣言)とソース(実装)を分離する慣習とは異なる点に注意

## 実装例(コード)

```cpp
template <typename T>
class Stack {
public:
    void push(const T& value) { data_.push_back(value); }
    T pop() {
        T value = data_.back();
        data_.pop_back();
        return value;
    }
private:
    std::vector<T> data_;
};
```
