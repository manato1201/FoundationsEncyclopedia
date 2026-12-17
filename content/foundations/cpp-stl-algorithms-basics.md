---
name: STLアルゴリズムの基礎
category: プログラミング言語
subcategory: C++
summary: sortやfindなどの標準アルゴリズムにイテレータの範囲を渡して、ループを書かずに並べ替え・検索・集計を行う仕組み。
operationSteps:
  - label: "範囲[begin, end)を渡す"
    note: "v.begin()からv.end()の手前までが、処理対象の範囲"
  - label: "sortで並べ替える"
    note: "5 2 8 2が、2 2 5 8になる"
  - label: "countで個数を数える"
    note: "値2が何個あるかを数える"
  - label: "findで位置を探す"
    note: "8の場所をイテレータで受け取り、距離に直す"
  - label: "accumulateで合計する"
    note: "初期値0から、要素を順に足し込む"
visual:
  kind: trace
  language: cpp
  question: "ループを書かずに、並べ替え・数える・探す・合計はどう進む?"
  code: |
    #include <algorithm>
    #include <iostream>
    #include <numeric>
    #include <vector>
    int main() {
        std::vector<int> v{5, 2, 8, 2};
        std::sort(v.begin(), v.end());
        auto twos = std::count(v.begin(), v.end(), 2);
        auto it = std::find(v.begin(), v.end(), 8);
        auto pos = std::distance(v.begin(), it);
        int sum = std::accumulate(v.begin(), v.end(), 0);
        for (int x : v) std::cout << x << " ";
        std::cout << "\n" << twos << " " << pos << " " << sum << "\n";
    }
  vars:
    - { id: v, label: "v" }
    - { id: twos, label: "twos" }
    - { id: pos, label: "pos" }
    - { id: sum, label: "sum" }
  panes: [vars, output]
  steps:
    - short: "範囲"
      line: 6
      set: { v: "[5, 2, 8, 2]" }
      verdict: "処理対象はv.begin()からv.end()の手前まで(end自体は含まない)"
    - short: "sort"
      line: 7
      set: { v: "[2, 2, 5, 8]" }
      verdict: "sortで昇順に並ぶ。v自体が書き換わる"
    - short: "count"
      line: 8
      set: { twos: "2" }
      verdict: "値2は2個あるので、twosは2"
    - short: "find"
      line: 10
      set: { pos: "3" }
      verdict: "8は4番目の要素で、先頭からの距離posは3"
    - short: "accumulate"
      line: 11
      set: { sum: "17" }
      output: "2 2 5 8 \n2 3 17"
      verdict: "○ 合計は17。出力は並び替え結果と 2 3 17"
  summary: "STLアルゴリズムは「範囲+処理」の形で、コンテナの種類によらず同じ書き方で使える。"
tips:
  - "手書きループの前に、sort・find・count_ifなど標準アルゴリズムで書けないか探すとよい。"
  - "findの結果はend()と比べて、見つからなかった場合を必ず処理するとよい。"
  - "同値要素の元の順序を保ちたいときは、sortでなくstable_sortを選ぶとよい。"
---

## 概要

STLアルゴリズムは、`sort`(並べ替え)、`find`(検索)、`count`(数える)のような汎用処理を、コンテナそのものではなくイテレータの範囲`[begin, end)`を受け取る形で提供する仕組み。範囲の渡し方が共通なので、`vector`でも配列でも同じ書き方で使え、手書きループより意図が読み取りやすくなる。

## 基礎文法

```cpp
#include <algorithm>
#include <numeric>
#include <vector>

std::vector<int> v{5, 2, 8, 2};
std::sort(v.begin(), v.end());                       // 2 2 5 8
auto twos = std::count(v.begin(), v.end(), 2);       // 2
auto it = std::find(v.begin(), v.end(), 8);
auto pos = std::distance(v.begin(), it);             // 3
int sum = std::accumulate(v.begin(), v.end(), 0);    // 17
```

- 範囲は「`begin`を含み、`end`を含まない」半開区間。`end()`は末尾要素の次を指す番兵で、指す先の値を読んではいけない
- 条件はラムダ式で渡せる。例: `std::count_if(v.begin(), v.end(), [](int x){ return x % 2 == 0; })`で偶数の個数を数える
- `accumulate`は`<numeric>`、それ以外の大半は`<algorithm>`に入っている。C++20以降は`std::ranges::sort(v)`のように範囲を直接渡す書き方もある

## つまずきやすい点

- `find`で見つからない場合、戻り値は`end()`になる。確認せずに`*it`と読むと未定義動作になるため、必ず`it != v.end()`を確かめる
- `sort`は安定ソートではない。同値要素の元の順序が保たれる保証はないため、順序が意味を持つ場合は`stable_sort`を使う
- `accumulate`の初期値の型が結果の型を決める。`int`の範囲を超える合計では、初期値を`0LL`のように広い型で渡す

## 実装例(コード)

```cpp
#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>
int main() {
    std::vector<int> v{5, 2, 8, 2};
    std::sort(v.begin(), v.end());
    auto twos = std::count(v.begin(), v.end(), 2);
    auto it = std::find(v.begin(), v.end(), 8);
    auto pos = std::distance(v.begin(), it);
    int sum = std::accumulate(v.begin(), v.end(), 0);
    for (int x : v) std::cout << x << " ";
    std::cout << "\n" << twos << " " << pos << " " << sum << "\n";
    // 2 2 5 8
    // 2 3 17
}
```

## まとめ

STLアルゴリズムは「イテレータ範囲+処理」の共通形で、並べ替え・検索・集計をループなしで書ける。半開区間の約束、`find`の`end()`確認、安定性や初期値の型といった細部が使いこなしの要点。
