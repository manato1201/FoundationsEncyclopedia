---
name: STLコンテナの選び方
category: プログラミング言語
subcategory: C++
summary: std::vector・std::map・std::unordered_mapなど、用途で選ぶ標準コンテナ群。順序が要るか、キーで引くか、挿入位置がどこかで選択が決まる。
operationSteps:
  - label: "要素を並べて持つ"
    note: "vector は連続領域に要素を並べる"
  - label: "末尾への追加は速い"
    note: "push_back は平均して定数時間"
  - label: "キーで引くならmap系"
    note: "map はキー順、unordered_map はハッシュで引く"
  - label: "順序の要否で選ぶ"
    note: "キー順に走査したいなら map を選ぶ"
  - label: "迷ったらvectorから始める"
    note: "多くの場面で最も速く単純な選択になる"
visual:
  kind: zones
  question: "vector・map・unordered_map は、形がどう違う?"
  approx: "チップの並びは構造の模式"
  legend:
    - { key: vec, label: "vectorの要素", tone: green, mark: "列" }
    - { key: map, label: "mapの節", tone: blue, mark: "木" }
    - { key: umap, label: "バケット", tone: amber, mark: "箱" }
  zones:
    - { id: vec, label: "vector", note: "1列に連続" }
    - { id: map, label: "map", note: "木・キー順" }
    - { id: umap, label: "unordered_map", note: "バケット列" }
  arrows: false
  items:
    - { id: v10, label: "[10]" }
    - { id: v20, label: "[20]" }
    - { id: v30, label: "[30]" }
    - { id: v40, label: "[40] 末尾に追加" }
    - { id: ml, label: "① 10" }
    - { id: mr, label: "② 20(根)" }
    - { id: mrr, label: "③ 30" }
    - { id: u0, label: "箱0: 10" }
    - { id: u1, label: "箱1: 30" }
    - { id: u2, label: "箱2: 20" }
  steps:
    - short: "並べる"
      place: { v10: vec, v20: vec, v30: vec, ml: map, mr: map, mrr: map, u0: umap, u1: umap, u2: umap }
      state: { v10: vec, v20: vec, v30: vec, ml: map, mr: map, mrr: map, u0: umap, u1: umap, u2: umap }
      highlight: [v10, v20, v30]
      verdict: "vectorは1列、mapは根から枝分かれする木、unordered_mapは箱(バケット)の列"
    - short: "追加"
      place: { v40: vec }
      state: { v40: vec }
      highlight: [v40]
      zoneFocus: [vec]
      verdict: "末尾への追加はvectorが速い(平均定数時間)。途中の挿入は要素の移動が起きる"
    - short: "検索"
      highlight: [mr, u1]
      verdict: "キーで引くならmap系。mapは根から辿り、unordered_mapはhashで箱を絞ってキーを照合する"
    - short: "順序"
      highlight: [ml, mr, mrr]
      zoneFocus: [map]
      verdict: "mapは①10→②20→③30とキー順に走査できる。unordered_mapの箱の順は不定"
    - short: "選択"
      highlight: [v10, v20, v30, v40]
      zoneFocus: [vec]
      verdict: "○ 迷ったらまずvector。キー検索やキー順が要るときだけmap系を選ぶ"
  summary: "並べて持つならvector、キー順が要るならmap、順序不要で高速に引くならunordered_map。"
tips:
  - vector の再確保で要素へのポインタや参照が無効になる。reserve で容量を先に確保する。
  - unordered_map の走査順序は不定のため、出力の再現性が要る場面では map を選ぶ。
  - キー検索が主目的でないのに map を使うと、vector より遅くなることが多い。
---

## 概要

STLコンテナは、要素の持ち方とアクセス方法が異なる標準の入れ物群。連続領域に並べる`std::vector`、キー順を保つ`std::map`、ハッシュで引く`std::unordered_map`が代表で、要件に応じて選ぶ。

## 基礎文法

```cpp
#include <iostream>
#include <map>
#include <string>
#include <unordered_map>
#include <vector>

int main() {
    std::vector<int> v{3, 1, 2};
    std::map<std::string, int> m{{"b", 2}, {"a", 1}};
    std::unordered_map<std::string, int> u{{"a", 1}};
    std::cout << v.size() << " " << m.begin()->first << " " << u["a"] << "\n";
    // 3 a 1(map はキー順なので先頭は a)
}
```

- `vector`は添字アクセスと末尾追加が速く、検索は線形走査になる
- `map`はキー順を保ち、検索・挿入は対数時間
- `unordered_map`はハッシュ表で、検索・挿入は平均定数時間。走査順序は不定

## つまずきやすい点

- `vector`が再確保されると、要素へのポインタ・参照・イテレータが無効になる
- `map`や`unordered_map`の`operator[]`は、キーが無ければ既定値で要素を作ってしまう
- 計算量の表記だけで選ぶと外すことがある。要素数が少ない場合は`vector`の線形走査が速い場合も多い

## 実装例(コード)

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v;
    v.reserve(100); // 再確保を避ける
    for (int i = 0; i < 100; ++i) {
        v.push_back(i);
    }
    std::cout << v.size() << "\n";  // 100
}
```
