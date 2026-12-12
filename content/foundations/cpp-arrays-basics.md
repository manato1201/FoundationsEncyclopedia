---
name: 配列の基礎
category: プログラミング言語
subcategory: C++
masteryBadge: review
summary: C++の生配列の型は要素数を含むが、関数へ渡すとポインタに減衰して失われる。実務ではstd::arrayやstd::vectorが推奨される。
operationSteps:
  - label: 生配列を宣言する
    note: int scores[5] のように要素数を決める。ローカルでは初期化されない
  - label: 初期値を入れてアクセスする
    note: インデックスは0始まり。scores[0] が先頭
  - label: 関数に渡すと減衰する
    note: 先頭要素へのポインタになり、サイズ情報が失われる
  - label: 範囲外アクセスの危険を知る
    note: 境界チェックがなく、未定義動作になりやすい
  - label: array / vector を選ぶ
    note: 固定長はstd::array、可変長はstd::vectorが推奨
visual:
  kind: compare
  question: 要素数5の配列を関数に渡すと、サイズはどうなる?
  columns:
    - id: raw
      label: 生配列 int[5]
      tag: C由来
      tone: amber
      units:
        count: 5
        cols: 5
        label: 要素(連続領域)
    - id: arr
      label: std::array<int,5>
      tag: 固定長
      tone: blue
      units:
        count: 5
        cols: 5
        label: 要素(型にサイズ含む)
    - id: vec
      label: std::vector<int>
      tag: 可変長
      tone: green
      units:
        count: 5
        cols: 5
        label: 要素(push_backで増える)
  steps:
    - short: 宣言
      cells:
        raw:
          lit: 5
          order: all
          text: 要素5個分を確保
          note: 中身は初期化されない(ローカルの場合)
        arr:
          lit: 5
          order: all
          text: 要素5個(サイズ5は型に含む)
        vec:
          lit: 0
          order: all
          text: 最初は空でよい
      verdict: 生配列の型int[5]は要素数を含むが、関数へ渡すとポインタに減衰して失われる
    - short: アクセス
      cells:
        raw:
          lit: 1
          order: row
          text: scores[0]=100
          note: 0始まり
        arr:
          lit: 1
          order: row
          text: safeScores[0]=100
        vec:
          lit: 5
          order: all
          text: push_backを繰り返して5個
      verdict: どれも先頭は[0]。vectorは後から要素を足せる
    - short: 関数へ渡す
      cells:
        raw:
          lit: 1
          order: row
          mark: poor
          text: 先頭へのポインタに減衰
          note: sizeofはポインタの大きさ
        arr:
          lit: 5
          order: all
          mark: good
          text: サイズごと渡せる
        vec:
          lit: 5
          order: all
          mark: good
          text: 要素数を保持したまま渡せる
      verdict: × 生配列は関数に渡すと要素数5が消え、先頭ポインタだけが残る
    - short: 範囲外
      cells:
        raw:
          lit: 5
          order: all
          mark: poor
          text: scores[5]も止まらない
          note: 未定義動作
        arr:
          lit: 5
          order: all
          mark: good
          text: .at(5)は例外で止まる
        vec:
          lit: 5
          order: all
          mark: good
          text: .at(5)は例外で止まる
      verdict: △ 生配列の範囲外アクセスは検出されず、壊れたメモリを触りかねない
    - short: 選ぶ
      cells:
        raw:
          lit: 5
          order: all
          mark: fair
          text: 新規コードでは避ける
        arr:
          lit: 5
          order: all
          mark: good
          text: 固定長ならこちら
        vec:
          lit: 5
          order: all
          mark: good
          text: 可変長ならこちら
      verdict: ○ 固定長はstd::array、可変長はstd::vector。サイズと安全を型が持つ
  summary:
    columns:
      - 生配列
      - std::array
      - std::vector
    rows:
      - label: 要素数の保持
        cells:
          - △ 型に含むが減衰で失われる
          - ○ 型に含む
          - ○ 実行時に保持
      - label: 関数へ渡す
        cells:
          - × ポインタに減衰
          - ○ そのまま
          - ○ そのまま
      - label: 範囲チェック
        cells:
          - × なし
          - ○ .at()
          - ○ .at()
    note: 生配列のsizeofがポインタの大きさを返すのは、減衰の典型的な罠
tips:
  - 関数の中でsizeof(arr)を見たら減衰を疑い、要素数は別の引数で渡すとよい
  - 範囲外が心配なアクセスは[]でなく.at()を使い、例外で気づけるようにするとよい
  - 新規コードは固定長ならstd::array、可変長ならstd::vectorから選ぶとよい
---

## 概要

C++の伝統的な配列(生配列、`int arr[5]`のような形式)は、型自体は要素数を含むが、配列名は多くの文脈でポインタ(先頭要素へのポインタ)に減衰し、その時点で要素数の情報が失われる。この密接な関係がC++特有の落とし穴を生む。

## 基礎文法

```cpp
int scores[5];                    // 要素数5の生配列(ローカルでは初期化されない)
int fixedScores[3] = {90, 80, 70}; // 初期値付き

scores[0] = 100; // インデックスは0始まり

// C++11以降推奨: 固定長ならstd::array、可変長ならstd::vector
#include <array>
#include <vector>
std::array<int, 5> safeScores{};   // サイズ情報を持つ固定長配列
std::vector<int> dynamicScores;    // 可変長配列
dynamicScores.push_back(100);
```

## つまずきやすい点

- 生配列を関数に渡すと、配列全体ではなく「先頭要素へのポインタ」として渡される(サイズ情報が失われる、「配列の減衰」と呼ばれる現象)。関数側で`sizeof(arr)`のようにサイズを求めようとすると、意図とは異なる値(ポインタ自体のサイズ)が返ってくる典型的な罠がある
- 生配列は範囲外アクセス([境界チェック](/foundations/array-vs-linked-list)の欠如)をコンパイラも実行時も検出してくれないことが多く、未定義動作(不正なメモリアクセス)を引き起こしやすい。`std::array`や`std::vector`の`.at()`メソッドは範囲チェック付きのアクセスを提供し、より安全
- モダンC++(C++11以降)のスタイルガイドの多くは、生配列よりも`std::array`(固定長)・`std::vector`(可変長)の使用を推奨している。[スマートポインタの基礎](/foundations/cpp-smart-pointers)と同じく、「生のC言語由来の機能より、安全性を組み込んだ標準ライブラリの型を使う」という設計思想の一貫

## 実装例(コード)

```cpp
// サイズ情報を失わずに関数へ渡せるstd::vectorの例
void printAll(const std::vector<int>& scores) {
    for (int score : scores) {
        std::cout << score << std::endl;
    }
}
```
