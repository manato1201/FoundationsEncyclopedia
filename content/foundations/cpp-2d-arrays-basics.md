---
name: 二次元配列の基礎
category: プログラミング言語
subcategory: C++
masteryBadge: advanced
summary: C++の二次元配列は「配列の配列」として連続メモリに確保されるか、ポインタの配列として表現されるかで性質が異なる。
operationSteps:
  - label: "行と列の大きさを決める"
    note: "行数と列数を、宣言で決める。例: int grid[3][4]"
  - label: "連続したメモリに確保される"
    note: "行ごとに並べた、1本の連続した領域として配置される"
  - label: "[行][列]で要素にアクセスする"
    note: "grid[1][2] は、2行目の3列目の要素"
  - label: "二重ループで全体をたどる"
    note: "外側のループが行、内側のループが列を回る"
  - label: "vectorのvectorとの違いを知る"
    note: "行ごとに別に確保する方式では、行の長さを変えられるが、メモリは連続しない"
visual:
  kind: grid
  question: grid[1][2] は、メモリのどこにある?
  legend:
    - key: row0
      label: 0行目
      tone: blue
      mark: '0'
    - key: row1
      label: 1行目
      tone: green
      mark: '1'
    - key: row2
      label: 2行目
      tone: violet
      mark: '2'
    - key: hit
      label: アクセスした要素
      tone: amber
      mark: ◎
  rows:
    - 行0
    - 行1
    - 行2
  cols:
    - 列0
    - 列1
    - 列2
    - 列3
  rowLabel: 行
  colLabel: 列(メモリ上は行0→行1→行2の順に1本)
  steps:
    - short: 大きさ
      focus:
        - 0,0
        - 2,3
      verdict: int grid[3][4] は3行×4列、要素は全部で12個
    - short: 連続配置
      cells:
        0,0: row0
        0,1: row0
        0,2: row0
        0,3: row0
        1,0: row1
        1,1: row1
        1,2: row1
        1,3: row1
        2,0: row2
        2,1: row2
        2,2: row2
        2,3: row2
      values:
        0,0: '0'
        0,1: '1'
        0,2: '2'
        0,3: '3'
        1,0: '4'
        1,1: '5'
        1,2: '6'
        1,3: '7'
        2,0: '8'
        2,1: '9'
        2,2: '10'
        2,3: '11'
      callout:
        value: 12要素
        label: 1本の連続領域(番号は先頭からの位置)
      verdict: 行ごとに並んだ1本の連続メモリ。行1は位置4から始まる
    - short: '[1][2]'
      cells:
        1,2: hit
      values:
        1,2: '99'
      focus:
        - 1,2
      callout:
        value: 位置6
        label: 1×4+2
      verdict: ○ grid[1][2]=99と代入した要素は2行目の3列目。先頭から数えると位置6
    - short: 二重ループ
      cells:
        1,2: row1
      focus:
        - 0,0
        - 0,1
        - 0,2
        - 0,3
        - 1,0
        - 1,1
        - 1,2
        - 1,3
        - 2,0
        - 2,1
        - 2,2
        - 2,3
      verdict: 外側が行、内側が列を回ると、メモリの並び順どおりにたどれる
    - short: 行ごとの確保
      cells:
        0,0: row0
        0,1: row0
        0,2: row0
        0,3: row0
        1,0: row1
        1,1: row1
        1,2: row1
        2,0: row2
        2,1: row2
        2,2: row2
        2,3: row2
      values:
        1,3: なし
      focus:
        - 1,0
        - 1,1
        - 1,2
      verdict: △ vectorのvectorは行ごとに別確保。行の長さは変えられるが、連続しない
  summary:
    columns:
      - int grid[3][4]
      - vector<vector<int>>
    rows:
      - label: メモリ
        cells:
          - ○ 1本に連続
          - △ 行ごとに別々
      - label: 大きさ
        cells:
          - △ 宣言で固定
          - ○ 実行時に変更可
      - label: 行の長さ
        cells:
          - 全行同じ
          - 行ごとに変えられる
    note: 関数へ渡すときは列数4を型に書く。高速化では1次元配列+行×列数+列の計算も使う
tips:
  - 関数に渡すときは列数を型に明示し、行数だけを引数で受けるとよい
  - 大きなグリッドはvectorのvectorでなく1次元配列に平らに持ち、行×列数+列で引くとキャッシュに乗りやすい
  - 初期化は行ごとに漏れがないか確かめ、vectorならコンストラクタで初期値を渡すとよい
---

## 概要

C++で2次元的なデータを表現する方法は複数あり、性質が大きく異なる。生配列同士を組み合わせた`int grid[3][4]`は1つの連続したメモリブロックとして確保されるのに対し、`std::vector<std::vector<int>>`は「行ごとに独立したメモリ領域」を持つ、より柔軟だが断片化しやすい構造になる。

## 基礎文法

```cpp
// 固定サイズの二次元配列: 連続したメモリブロックとして確保される
int grid[3][4];
grid[0][0] = 1;
grid[2][3] = 99;

// std::vector<std::vector<int>>: 行ごとに独立した配列を持つ、可変長な二次元配列
std::vector<std::vector<int>> dynamicGrid(3, std::vector<int>(4, 0));
dynamicGrid[0][0] = 1;
```

## つまずきやすい点

- `int grid[3][4]`は[配列の基礎](/foundations/cpp-arrays-basics)で触れた「配列の減衰」の影響で、関数に渡す際に列数(4)を型情報として明示する必要がある(`void func(int grid[][4])`のような書き方)。行数・列数の両方を実行時に自由に変えたい場合は、`std::vector`ベースの構造の方が扱いやすい
- `std::vector<std::vector<int>>`は各行が独立したメモリ確保になるため、`int grid[3][4]`のような連続配列に比べて[キャッシュ効率](/foundations/cpu-memory-basics)が悪化しやすい。大規模なグリッドを高速に処理したい場合、1次元配列に「行×列数+列」のインデックス計算でアクセスする手法(疑似2次元配列)が使われることもある
- 二次元配列の初期化は行ごとに書く必要があり、初期化漏れの行があると不定な値が残ることがある。`std::vector`のコンストラクタ引数で初期値を指定する方が、初期化漏れを防ぎやすい

## 実装例(コード)

```cpp
// 1次元配列で疑似的な2次元配列を表現する例(キャッシュ効率重視)
std::vector<int> flatGrid(3 * 4, 0);
int row = 1, col = 2;
flatGrid[row * 4 + col] = 99; // grid[1][2] に相当
```
