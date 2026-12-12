---
name: 文字列とchar配列の基礎
category: プログラミング言語
subcategory: C++
masteryBadge: review
summary: C++にはC言語由来のchar配列(Cスタイル文字列)と、より安全なstd::stringの2つの文字列表現がある。
operationSteps:
  - label: "2つの文字列表現を知る"
    note: "C言語由来のchar配列と、std::stringがある"
  - label: "char配列は終端が必要"
    note: "最後に '\\0' を置いて、文字列の終わりを表す"
  - label: "std::stringは長さを管理する"
    note: "サイズが自動で伸び縮みする"
  - label: "連結や比較をする"
    note: "std::string は、+ や == で、直感的に扱える"
  - label: "安全なstd::stringを選ぶ"
    note: "特別な理由がなければ、std::string を使う"
visual:
  kind: grid
  question: '"Hello" は、メモリに何文字分ある?'
  legend:
    - key: ch
      label: 文字
      tone: blue
      mark: 字
    - key: nul
      label: 終端 '\0'
      tone: amber
      mark: 終
    - key: str
      label: std::stringの中身
      tone: green
      mark: S
    - key: over
      label: 境界の外
      tone: pink
      mark: ×
  rows:
    - char配列
    - std::string
  cols:
    - '0'
    - '1'
    - '2'
    - '3'
    - '4'
    - '5'
    - '6'
    - '7'
    - '8'
    - '9'
    - '10'
    - '11'
    - '12'
  rowLabel: ''
  colLabel: 位置(添字)
  steps:
    - short: 2つの表現
      cells:
        0,0: ch
        0,1: ch
        0,2: ch
        0,3: ch
        0,4: ch
        1,0: str
        1,1: str
        1,2: str
        1,3: str
        1,4: str
      values:
        0,0: H
        0,1: e
        0,2: l
        0,3: l
        0,4: o
        1,0: H
        1,1: e
        1,2: l
        1,3: l
        1,4: o
      verdict: char配列とstd::string、どちらもHelloを持つ。違いは終わり方
    - short: 終端が必要
      cells:
        0,5: nul
      values:
        0,5: \0
      focus:
        - 0,5
      callout:
        value: 6要素
        label: char cStyle[] の実寸
      verdict: char配列は最後に'\0'が要る。Helloは5文字でも配列は6要素
    - short: 長さを管理
      focus:
        - 1,0
        - 1,4
      callout:
        value: length()=5
        label: std::stringが保持
      verdict: std::stringは長さを自分で管理する。終端を探して読み進めない
    - short: 連結と比較
      cells:
        1,5: str
        1,6: str
        1,7: str
        1,8: str
        1,9: str
        1,10: str
        1,11: str
        1,12: str
      values:
        1,5: ','
        1,6: ' '
        1,7: W
        1,8: o
        1,9: r
        1,10: l
        1,11: d
        1,12: '!'
      focus:
        - 1,5
        - 1,12
      verdict: modern += ", World!" で自動で伸びる。比較も==で中身同士になる
    - short: 選ぶ
      cells:
        0,6: over
      values:
        0,6: 読むな
      focus:
        - 1,0
      verdict: ○ 特別な理由がなければstd::string。終端忘れの範囲外読みを避けられる
  summary: char配列は'\0'終端で終わりを表す。std::stringは長さとメモリを自動管理し、+や==が中身に対して働く。
tips:
  - Cスタイル文字列の==はアドレス比較になるので、中身の比較はstrcmpかstd::string化で確かめるとよい
  - 連結を繰り返す前にreserve()で容量を確保し、再確保の回数を減らすとよい
  - char配列を作るときは終端'\0'の1要素分を数に入れているか確かめるとよい
---

## 概要

C++は、C言語から受け継いだ「ヌル終端されたchar配列」(Cスタイル文字列)と、C++標準ライブラリの`std::string`という2つの文字列表現を持つ。`std::string`はサイズ管理・メモリ管理を自動化しており、現代のC++コードでは基本的にこちらを使うのが推奨される。

## 基礎文法

```cpp
// Cスタイル文字列: char配列 + ヌル終端('\0')
char cStyle[] = "Hello"; // 実際には'H','e','l','l','o','\0'の6要素

// std::string: サイズ管理を自動化した安全な文字列型
#include <string>
std::string modern = "Hello";
modern += ", World!"; // 動的にサイズが変化する
size_t len = modern.length();
char firstChar = modern[0];
```

## つまずきやすい点

- Cスタイル文字列は「ヌル終端('\0')」で文字列の終わりを判断する。この終端文字を書き込む領域を確保し忘れると、文字列処理関数(`strlen`等)が配列の境界を超えて読み進めてしまい、未定義動作([配列の基礎](/foundations/cpp-arrays-basics)で触れた範囲外アクセス問題)を引き起こす典型的な脆弱性の原因になる
- `std::string`同士の連結や比較は演算子(`+`、`==`)で直感的に書けるが、Cスタイル文字列の比較に`==`を使うと、文字列の中身ではなくポインタ(アドレス)の比較になってしまう([ポインタの基礎](/foundations/cpp-pointers-basics)参照)。文字列の中身を比較したい場合は`strcmp`関数を使う必要がある
- `std::string`は内部でヒープメモリを確保することが多く、頻繁な連結操作([文字列とchar配列の基礎(C#)](/foundations/csharp-strings-basics)の`StringBuilder`と同様の課題)はパフォーマンスに影響しうる。`reserve()`で事前に容量を確保しておくと、再確保の回数を減らせる

## 実装例(コード)

```cpp
// Cスタイル文字列の比較の罠
const char* a = "hello";
const char* b = "hello";
// if (a == b) はアドレスの比較。同じリテラルが共有されるかは未規定なので、結果は環境次第でtrueにもfalseにもなる
if (strcmp(a, b) == 0) { // 正しくは中身を比較するstrcmpを使う
    std::cout << "同じ内容です" << std::endl;
}
```
