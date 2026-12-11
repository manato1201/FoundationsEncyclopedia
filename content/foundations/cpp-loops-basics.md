---
name: for/whileループの基礎
category: プログラミング言語
subcategory: C++
masteryBadge: done
summary: C++はC言語由来のfor/while/do-whileに加え、範囲ベースfor文(range-based for)を持つ。
operationSteps:
  - label: "ループの種類を選ぶ"
    note: "for・while・do-while・範囲ベースforから、目的に合うものを選ぶ"
  - label: "初期化と条件を決める"
    note: "forでは、開始・継続の条件・更新を書く"
  - label: "本体を実行する"
    note: "条件が真のあいだ、処理を繰り返す"
  - label: "カウンターを更新する"
    note: "1回ごとに、値を進める"
  - label: "条件が偽になったら抜ける"
    note: "break で途中で抜けることもできる"
visual:
  kind: trace
  language: cpp
  question: for (i = 0; i < 5; i++) は、何回まわって何が出る?
  code: |-
    for (int i = 0; i < 5; i++) {
        std::cout << i;
    }
    // 出力: 01234

    std::vector<int> scores = {90, 80, 70};
    for (const auto& score : scores) {
        std::cout << score << " ";
    }
  vars:
    - id: i
      label: i
    - id: cond
      label: i < 5
    - id: score
      label: score
  panes:
    - vars
    - output
  steps:
    - short: 種類を選ぶ
      line: 1
      verdict: 回数が決まればfor、条件で続けるならwhile、要素を巡るなら範囲ベースfor
    - short: 初期化と条件
      line: 1
      set:
        i: '0'
        cond: 真
      verdict: i=0から始め、i<5が真のあいだ続ける
    - short: 本体
      line: 2
      output: '0'
      verdict: 本体が0を出す。次にi++で進む
    - short: 更新
      line: 1
      set:
        i: '4'
        cond: 真
      output: '123'
      verdict: iは1、2、3、4と進み、出力は01234に育つ
    - short: 抜ける
      line: 7
      set:
        i: '5'
        cond: 偽
        score: 90→80→70
      output: '4'
      verdict: ○ i=5で条件が偽になり終了。要素巡りは範囲ベースforで90 80 70と出せる
  summary: forは初期化・条件・更新の3点で回る。コレクションの走査は範囲ベースforをconst auto&で受けるとコピーを避けられる。
tips:
  - 要素を変えない走査はconst auto&で受け、値渡しのコピーを避けるとよい
  - 範囲ベースforの途中で要素を足したり消したりせず、変更はループの外で行うとよい
  - for(;;)を見たら無限ループの意図か書き忘れか、抜ける条件を確かめるとよい
---

## 概要

C++は伝統的な`for`・`while`・`do-while`に加え、C++11以降は「範囲ベースfor文」という、コレクションの各要素を簡潔に走査できる構文を持つ。[forループの実行フロー](/foundations/for-loop-flow)で扱った基本構造そのままの`for`文と、コレクション向けの範囲ベースfor文を使い分ける。

## 基礎文法

```cpp
// 伝統的なfor: インデックスを明示的に管理する
for (int i = 0; i < 5; i++) {
    std::cout << i << std::endl;
}

// while: 条件が満たされる間繰り返す
int hp = 100;
while (hp > 0) {
    hp -= 10;
}

// 範囲ベースfor: コレクションの各要素を順に処理する(C++11以降)
std::vector<int> scores = {90, 80, 70};
for (int score : scores) {
    std::cout << score << std::endl;
}

// 参照で受け取ればコピーを避けられる
for (const auto& score : scores) {
    std::cout << score << std::endl;
}
```

## つまずきやすい点

- 範囲ベースfor文で要素を値渡し(`for (int score : scores)`)にすると、各要素がコピーされる。大きなオブジェクトのコレクションを走査する場合、`const auto&`(参照)で受け取らないと不必要なコピーコストがかかる
- `for`文の3つの部分(初期化、条件、更新)のいずれかを省略できるが、全て省略した`for (;;)`は無限ループになる。意図的な無限ループなのか、書き忘れなのかがコードから読み取りにくくなることがある
- 範囲ベースfor文で走査中にコレクション自体へ要素を追加・削除すると、[イテレータ](https://en.cppreference.com/w/cpp/iterator)が無効化され、未定義動作を引き起こすことがある。走査中の変更は避けるべき

## 実装例(コード)

```cpp
// インデックスが必要な場合は伝統的なforを使う
std::vector<std::string> items = {"Sort", "Search", "Tree"};
for (size_t i = 0; i < items.size(); i++) {
    std::cout << i << ": " << items[i] << std::endl;
}
```
