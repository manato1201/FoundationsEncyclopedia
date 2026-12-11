---
name: 自作関数の基礎
category: プログラミング言語
subcategory: C++
masteryBadge: done
summary: C++の関数は戻り値の型・引数の型を明示する。値渡し・参照渡し・ポインタ渡しの3通りの引数の渡し方がある。
operationSteps:
  - label: "戻り値と引数の型を決める"
    note: "宣言で、戻り値の型と、引数の型を明示する"
  - label: "関数の本体を書く"
    note: "処理を書いて、return で値を返す"
  - label: "呼び出して引数を渡す"
    note: "値渡し・参照渡し・ポインタ渡しから、渡し方を選ぶ"
  - label: "値渡しはコピーされる"
    note: "呼び出し先で変更しても、呼び出し元の値は変わらない"
  - label: "参照渡しは元の値を操作できる"
    note: "参照やポインタを使うと、呼び出し元の値を変更できる"
visual:
  kind: trace
  language: cpp
  question: 関数の中で+1したら、呼び出し元のxはどうなる?
  code: |-
    int add(int a, int b) {
        return a + b;
    }
    void tryInc(int value) { value += 1; }
    void increment(int& value) { value += 1; }

    int x = 10;
    int sum = add(3, 7);
    tryInc(x);
    increment(x);
  vars:
    - id: x
      label: x
    - id: sum
      label: sum
    - id: value
      label: value(引数)
  panes:
    - vars
    - stack
    - output
  steps:
    - short: 型を決める
      line: 1
      stack:
        - fn: main
      verdict: 戻り値int、引数int aとint b。型を宣言で明示する
    - short: 本体
      line: 2
      set:
        x: '10'
      verdict: 本体はreturn a + b。呼び出し元ではx=10を用意する
    - short: 呼び出す
      line: 8
      set:
        sum: '10'
      stack:
        - fn: add
          note: a=3, b=7
        - fn: main
      verdict: add(3, 7)は10を返し、sum=10になる
    - short: 値渡し
      line: 9
      set:
        value: '11'
      stack:
        - fn: tryInc
          note: コピーを+1
        - fn: main
      verdict: △ tryIncの中ではvalue=11でも、コピーなのでxは10のまま
    - short: 参照渡し
      line: 10
      set:
        x: '11'
        value: xそのもの
      stack:
        - fn: increment
          note: xへの参照
        - fn: main
      verdict: ○ increment(int&)はxそのものを操作し、xは11になる
  summary: 値渡しはコピーで元は変わらない。参照渡し・ポインタ渡しは元の値を変えられる。変更不要な大きな引数はconst参照が定石。
tips:
  - 変更しない大きな引数はconst T&で受け、コピーと誤変更を同時に避けるとよい
  - 「無いかもしれない値」を渡したいときだけポインタにし、通常は参照を選ぶとよい
  - デフォルト引数はヘッダ側の宣言だけに書き、定義側に重ねないよう確かめるとよい
---

## 概要

C++の関数定義は戻り値の型・関数名・引数リストを明示する静的型付けの文法を持つ点はC#と共通するが、引数の渡し方に「値渡し」「参照渡し」「ポインタ渡し」という3つの選択肢があり、それぞれコピーの有無や呼び出し元への影響が異なる。

## 基礎文法

```cpp
// 値渡し: 引数のコピーが渡される。関数内での変更は呼び出し元に影響しない
int add(int a, int b) {
    return a + b;
}

// 参照渡し: 呼び出し元の変数そのものを扱う。コピーが発生しない
void increment(int& value) {
    value += 1;
}

// ポインタ渡し: アドレスを渡す。nullを渡せる点が参照と異なる
void incrementPtr(int* value) {
    if (value != nullptr) {
        *value += 1;
    }
}
```

## つまずきやすい点

- 大きな構造体やクラスを値渡しにすると、呼び出しのたびにコピーのコストが発生する。変更が不要なら`const T&`(const参照)で受け取るのが、コピーを避けつつ意図しない変更も防げる定石(この考え方は[const正しさの基礎](/foundations/cpp-const-correctness)にも通じる)
- 参照渡しとポインタ渡しはどちらも「呼び出し元に変更を反映できる」という点で似ているが、参照は必ず有効な値を指す(nullを表現できない)のに対し、ポインタはnullを取りうる。「値が存在しないかもしれない」ことを表現したい場合はポインタ(または`std::optional`)を使う
- 関数のデフォルト引数は宣言(ヘッダファイル)側にのみ書く。[ヘッダファイルとソースファイルの分離](/foundations/cpp-header-vs-source)の慣習に沿って定義側にもデフォルト値を書いてしまうと、コンパイルエラーになる

## 実装例(コード)

```cpp
// デフォルト引数の宣言(ヘッダ側)
void takeDamage(int amount, bool isCritical = false);

// 実装側(ソース)にはデフォルト値を書かない
void takeDamage(int amount, bool isCritical) {
    // ...
}
```
