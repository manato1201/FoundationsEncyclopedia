---
name: const正しさ(const correctness)
category: プログラミング言語
subcategory: C++
summary: 「変更しない」という意図を型システムで表明し、コンパイラに保証させる設計習慣。
operationSteps:
  - label: "変更しない値にconstを付ける"
    note: "変えるつもりのない変数や引数に、constを付ける"
  - label: "参照渡しでコピーを避ける"
    note: "大きなオブジェクトは、const参照で受け取る"
  - label: "メンバ関数をconstにする"
    note: "オブジェクトの状態を変えない関数に、constを付ける"
  - label: "コンパイラが違反を検出する"
    note: "constの値を書き換えようとすると、コンパイルエラーになる"
  - label: "意図が型に表れる"
    note: "読む人が、変更されるかどうかを、型から判断できる"
visual:
  kind: trace
  language: cpp
  question: constを付けた関数は、どこまで変更できなくなる?
  code: |-
    #include <iostream>

    class Player {
    public:
        int getHp() const { return hp_; }
        void takeDamage(int amount) { hp_ -= amount; }
    private:
        int hp_ = 100;
    };

    void printHp(const Player& player) {
        std::cout << player.getHp();
        // player.takeDamage(10);  // エラー
    }

    int main() {
        Player p;
        printHp(p);
    }
  vars:
    - id: hp
      label: p.hp_
    - id: out
      label: 表示
  panes:
    - vars
    - stack
    - output
  steps:
    - short: 生成と呼び出し
      line: 18
      set:
        hp: '100'
      stack:
        - fn: main
      verdict: mainでPlayer pを作り、printHp(p)を呼ぶ。ここから実行が始まる
    - short: const参照
      line: 11
      stack:
        - fn: printHp
          note: const Player&で受ける
        - fn: main
      verdict: 定義側の宣言どおり、大きなオブジェクトはconst参照で受ける。コピーせず、変更もできない
    - short: constメソッド
      line: 12
      set:
        out: '100'
      output: '100'
      stack:
        - fn: printHp
        - fn: main
      verdict: const参照からは、定義側でconstと宣言したgetHp()だけ呼べる。hp_は100のまま
    - short: 違反検出
      line: 13
      verdict: × takeDamage(10)を書くとコンパイルエラー。実行前に止まる
    - short: 意図が型に
      line: 5
      verdict: ○ 定義側の宣言(getHp() constやconst Player&)を見れば変更されるかどうかが分かる。意図をコンパイラが保証する
  summary: 変更しない値・引数・メソッドにconstを付けると、意図しない変更がコンパイルエラーになる。大きな引数はconst参照でコピーも避ける。
tips:
  - まず全部にconstを付け、コンパイラに怒られた所だけ外すと付け忘れが減る
  - const int*とint* constは、constの右側にあるものが固定と読むと区別できる
  - 大きな引数を値渡しにしていないか、const T&にできないか確かめるとよい
---

## 概要

const正しさとは、変更されるべきでないデータやメソッドに`const`を一貫して付ける設計習慣のこと。単なるスタイルの問題ではなく、`const`を付けることでコンパイラが「意図しない変更」をコンパイルエラーとして検出できるようになる。

## 基礎文法

```cpp
class Player {
public:
    int getHp() const { return hp_; } // constメソッド: メンバー変数を変更しない
    void takeDamage(int amount) { hp_ -= amount; } // 非constメソッド: 変更する

private:
    int hp_;
};

void printHp(const Player& player) { // const参照: playerを変更しないという契約
    std::cout << player.getHp(); // constメソッドしか呼べない
}
```

## つまずきやすい点

- `const`メソッドの中から非`const`メソッドを呼ぶとコンパイルエラーになる。「このメソッドは本当にオブジェクトを変更しないか」を機械的に検証してくれる一方、後から`const`を付け忘れたメソッドが混在すると連鎖的に修正が必要になることがある
- ポインタの`const`には「ポインタ自体がconst」と「指し先がconst」の2種類があり、`const int* p`(指し先がconst)と`int* const p`(ポインタ自体がconst)は意味が異なる。この読み方の違いはC++初学者がつまずきやすい典型例
- 大きなオブジェクトを関数に渡す際、`const T&`(const参照)ではなく値渡しにしてしまうと、意図せずコピーが発生しパフォーマンスに影響する

## 実装例(コード)

```cpp
// 引数はconst参照で受け取り不要なコピーを避け、戻り値もconstにして誤った代入を防ぐ
const std::string& getName() const { return name_; }
```
