---
name: 変数宣言と型の基礎
category: プログラミング言語
subcategory: C++
masteryBadge: done
summary: C++は静的型付けで、変数は宣言時に型とメモリ領域が確定する。型のサイズを明確に意識する必要がある言語。
operationSteps:
  - label: "型を指定して変数を宣言する"
    note: "例: int count = 0;"
  - label: "型に応じてメモリが確保される"
    note: "型ごとに、必要な大きさの領域が確保される"
  - label: "初期化する"
    note: "初期化しないと、値が不定になる場合がある"
  - label: "代入は型に合う値か、変換できる値だけ"
    note: "静的型付けなので、型が合わない代入は、エラーまたは変換になる"
  - label: "sizeofで大きさを確認する"
    note: "型の大きさは、環境によって異なる場合がある"
visual:
  kind: bars
  approx: true
  question: int と double と char は、メモリをどれだけ使う?
  max: 8
  unit: バイト
  scaleLabel: 型の大きさ(目安)
  legend:
    - key: ok
      label: 初期化済み
      tone: green
      mark: ○
    - key: undef
      label: 未初期化(不定)
      tone: pink
      mark: '?'
    - key: fixed
      label: サイズ保証つき
      tone: blue
      mark: 固
  bars:
    - id: grade
      label: char grade
    - id: score
      label: int score
    - id: health
      label: double health
    - id: count
      label: auto count
  steps:
    - short: 宣言する
      values:
        grade: 1
        score: 4
        health: 8
        count: 4
      labels:
        grade: '''A'''
        score: '100'
        health: '99.5'
        count: '10'
      verdict: 型を指定して宣言する。auto count=10はintと推論される
    - short: メモリ確保
      focus:
        - health
      callout:
        value: 8バイト
        label: double health(目安)
      verdict: 型ごとに領域が確保される。doubleはintのおよそ2倍
    - short: 初期化
      state:
        grade: ok
        score: undef
        health: ok
        count: ok
      labels:
        score: 'int score; のまま使うと不定'
      verdict: △ 初期化しないローカル変数は不定な値になる。宣言と同時に初期化する
    - short: 型の一致
      state:
        score: ok
        count: ok
      labels:
        score: '100'
        count: 10(int)
      verdict: 静的型付けなので、合わない型の代入はエラーか変換になる
    - short: sizeof
      state:
        score: fixed
      labels:
        score: int32_t=4
      focus:
        - score
      verdict: ○ 大きさは環境で変わりうる。保証が要る場面はint32_t等の型を使う
  summary: 変数は宣言時に型とメモリ領域が確定する。大きさは型と環境で決まるため、移植性が要る場面ではサイズ保証つき型を使う。
tips:
  - ローカル変数は宣言と同時に初期化し、不定な値を使う事故を防ぐとよい
  - 大きさが決まってほしい整数はint32_tやuint8_tなど<cstdint>の型で書くとよい
  - autoは型推論であって動的型付けではないので、推論結果の型を意識するとよい
---

## 概要

C++の変数は、宣言された型に応じたサイズのメモリ領域がその場で確保される、静的型付け言語。C#やJavaのようなマネージド言語と異なりガベージコレクションを持たないため、変数がどこにどれだけのメモリを占めるかを意識する場面が多い。

## 基礎文法

```cpp
int score = 100;         // 4バイト程度の整数
double health = 99.5;    // 8バイト程度の浮動小数点数
bool isActive = true;
char grade = 'A';        // 1文字(1バイト)

const int MaxHp = 100;   // 再代入不可
auto count = 10;         // 型推論(C++11以降)。コンパイル時にintと確定する
```

- `auto`はC#の`var`と同様、型推論であって動的型付けではない
- 整数型には`int`/`short`/`long`/`long long`のようにサイズの異なる複数の種類があり、扱う値の範囲に応じて選ぶ

## つまずきやすい点

- C++の整数型のサイズ(`int`が何バイトか等)は、C#やJavaのように言語仕様で完全に固定されているわけではなく、プラットフォーム・コンパイラによって変わりうる。移植性が重要な場面では`int32_t`のようなサイズが保証された型([<cstdint>](https://en.cppreference.com/w/cpp/header/cstdint)由来)を使うのが安全
- ローカル変数を初期化せずに使うと、[未定義動作](https://en.cppreference.com/w/cpp/language/ub)(不定な値が入っている)になる。C#やJavaのようにコンパイラがデフォルト値で初期化してくれる保証はなく、明示的な初期化が実務上のルールとして重要
- `const`は変数だけでなく、ポインタの指し先やメンバー関数にも付けられる([const正しさの基礎](/foundations/cpp-const-correctness)参照)。「何にconstが付いているか」を正確に読み取る訓練が必要になる

## 実装例(コード)

```cpp
#include <cstdint>

int32_t score = 100;     // サイズが保証された32ビット整数
uint8_t hp = 255;         // 符号なし8ビット整数(0〜255)
```
