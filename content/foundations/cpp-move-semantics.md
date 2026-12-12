---
name: ムーブセマンティクス
category: プログラミング言語
subcategory: C++
summary: コピーの代わりに「所有権の移動」でリソースを受け渡し、不要なコピーコストを避けるC++11以降の機能。
operationSteps:
  - label: "コピーのコストを確認する"
    note: "大きなオブジェクトをコピーすると、中身も複製されて、重い"
  - label: "ムーブで中身を渡す"
    note: "std::moveでムーブ可能にし、ムーブコンストラクタ等が所有権を移す"
  - label: "元のオブジェクトは未規定の状態になる"
    note: "移動したあとの元は、有効だが、中身が不定の状態になる"
  - label: "コピーを避けて速くなる"
    note: "ポインタの付け替えだけで済み、複製が起きない"
  - label: "ムーブ後の値は使わない"
    note: "移動したあとの変数には、再代入するまで、中身に頼らない"
visual:
  kind: zones
  question: 100万要素のvectorを渡すとき、中身は複製される?
  legend:
    - key: data
      label: ヒープ上の実データ
      tone: green
      mark: 実
    - key: copy
      label: 複製されたデータ
      tone: amber
      mark: 複
    - key: empty
      label: 未規定の状態(中身に頼れない)
      tone: gray
      mark: 未
    - key: owner
      label: 所有している
      tone: blue
      mark: 所
  zones:
    - id: a
      label: a
      note: 元のvector
    - id: b
      label: b
      note: 受け取るvector
    - id: heap
      label: ヒープ
      note: 実データの置き場
  items:
    - id: data
      label: 100万要素
    - id: copy
      label: 100万要素のコピー
    - id: aState
      label: 所有権
    - id: aEmpty
      label: aの中身
  steps:
    - short: コピーの重さ
      place:
        data: heap
        copy: heap
        aState: a
      state:
        data: data
        copy: copy
        aState: owner
      highlight:
        - copy
      zoneFocus:
        - heap
      verdict: △ コピーすると100万要素を丸ごと複製する。メモリ使用量が倍になり、時間も要素数に比例してかかる
    - short: ムーブ
      place:
        copy: null
        aState: b
      state:
        aState: owner
      highlight:
        - data
        - aState
      zoneFocus:
        - b
      verdict: std::move(a)を使ったムーブ構築で所有権だけがbへ移る。実データはヒープに残ったまま
    - short: 元は未規定
      place:
        aEmpty: a
      state:
        aEmpty: empty
      highlight:
        - aEmpty
      zoneFocus:
        - a
      verdict: 移動後のaは有効だが中身は未規定。大きさに頼ってはいけない
    - short: 速くなる
      highlight:
        - data
      zoneFocus:
        - heap
      callout:
        value: 複製0個
        label: 付け替えたのはポインタだけ
      verdict: ○ ポインタの付け替えだけで済み、100万要素の複製は起きない
    - short: 使わない
      highlight:
        - aEmpty
      zoneFocus:
        - a
      verdict: × ムーブ後のaは再代入するまで中身を使わない。int等小さい型では効果もない
  summary: ムーブは所有権の移動で、実データは複製されない。std::move自体はキャストで、実際の移動はムーブコンストラクタが行う。
tips:
  - std::moveした変数はその行以降使わないと決め、再代入してから使うとよい
  - 自作クラスはデストラクタ等を書くとムーブが自動生成されない場合があるので確かめるとよい
  - intのような小さい値にstd::moveを付けても速くならないので、付けないとよい
---

## 概要

ムーブセマンティクスは、一時オブジェクト(もう使われないことが分かっている値)からリソース(ヒープ上のメモリ等)を「コピーではなく移動」して受け渡す仕組み。`std::vector`のような大きなデータを持つオブジェクトを関数から返す際、従来はコピーが発生していたが、ムーブによりポインタの付け替えだけで済むようになる。

## 基礎文法

```cpp
std::vector<int> createLargeVector() {
    std::vector<int> v(1'000'000, 0);
    return v; // ムーブされる(C++11以降、コピー省略が働くことも多い)
}

std::vector<int> a = createLargeVector(); // コピーではなくムーブ
std::vector<int> b = std::move(a);        // 明示的にムーブ。以後aは「有効だが未規定の状態」
```

- `std::move`は実際には何も移動しない。対象を「ムーブ可能な右辺値」として扱うようキャストするだけで、実際のムーブ処理はムーブコンストラクタ/ムーブ代入演算子が行う

## つまずきやすい点

- `std::move`した後の元のオブジェクト(上記の`a`)は「有効だが未規定の状態」になる。ムーブ後に元のオブジェクトの中身を読み取って使おうとすると、意図しない値になっていることがある
- 自作クラスがムーブコンストラクタ/ムーブ代入演算子を定義していない場合、コンパイラが自動生成する条件(デストラクタやコピーコンストラクタを自前定義していない等)を満たさないと、ムーブのはずがコピーにフォールバックしてしまう
- 小さな値型(`int`等)には`std::move`を使ってもメリットがない。コピーとムーブのコストが変わらないため、意味のある最適化にならない

## 実装例(コード)

```cpp
class Buffer {
public:
    Buffer(Buffer&& other) noexcept : data_(other.data_), size_(other.size_) {
        other.data_ = nullptr; // 元のオブジェクトを安全な状態にする
        other.size_ = 0;
    }
private:
    int* data_;
    size_t size_;
};
```
