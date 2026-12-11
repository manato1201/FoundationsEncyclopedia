---
name: 二次元配列の基礎
category: プログラミング言語
subcategory: Rust
masteryBadge: advanced
summary: Rustの二次元配列も「配列の配列」やVecの入れ子で表現するが、所有権のルールが絡み扱いがやや複雑になる。
operationSteps:
  - label: "配列の配列で作る"
    note: "[[0; 3]; 2] で、固定長の二次元配列を作る"
  - label: "可変にしたいならVecの入れ子"
    note: "Vec<Vec<i32>> で、大きさを変えられる"
  - label: "grid[i][j]でアクセスする"
    note: "範囲外は、実行時にpanicする"
  - label: "所有権に注意する"
    note: "行を取り出すと、所有権や借用のルールが関わる"
  - label: "イテレータで全体をたどる"
    note: "iter() で、行と列を、順に取り出す"
visual:
  kind: grid
  question: grid[1][2] は、どのマスを指す? 行を入れ替えると、どうなる?
  legend:
    - key: zero
      label: 初期値0
      tone: gray
      mark: '0'
    - key: set
      label: 書き込んだ値
      tone: green
      mark: 値
    - key: borrow
      label: 借用中の行
      tone: amber
      mark: 借
    - key: panic
      label: 範囲外(panic)
      tone: pink
      mark: ×
  rows:
    - 行0
    - 行1
    - 行2
  cols:
    - 列0
    - 列1
    - 列2
    - 列3
  rowLabel: i
  colLabel: '[[i32; 4]; 3] は3行4列。grid[i][j] で i 行 j 列'
  steps:
    - short: 配列の配列
      cells:
        0,0: zero
        0,1: zero
        0,2: zero
        0,3: zero
        1,0: zero
        1,1: zero
        1,2: zero
        1,3: zero
        2,0: zero
        2,1: zero
        2,2: zero
        2,3: zero
      values:
        0,0: '0'
        0,1: '0'
        0,2: '0'
        0,3: '0'
        1,0: '0'
        1,1: '0'
        1,2: '0'
        1,3: '0'
        2,0: '0'
        2,1: '0'
        2,2: '0'
        2,3: '0'
      verdict: '[[0; 4]; 3] で3行4列すべて0。行も列も固定長'
    - short: Vecの入れ子
      cells:
        0,0: set
      values:
        0,0: '1'
      focus:
        - 0,0
      callout:
        value: Vec<Vec<i32>>
        label: 行ごとに独立したVec
      verdict: ○ vec![vec![0; 4]; 3] はCloneで独立した行を3つ作る。行同士は共有しない
    - short: アクセス
      focus:
        - 1,2
      callout:
        value: grid[1][2] = 0
        label: 1行2列
      verdict: grid[1][2] は真ん中の行の3列目。grid[3][0] のような範囲外は実行時にpanicする
    - short: 行の入れ替え
      cells:
        0,0: borrow
        0,1: borrow
        0,2: borrow
        0,3: borrow
        1,0: borrow
        1,1: borrow
        1,2: borrow
        1,3: borrow
      focus:
        - 0,0
        - 1,0
      verdict: △ 2行を同時に&mutで借りる単純な書き方は拒否される。split_at_mut(1)で分割してswapする
    - short: 全体をたどる
      cells:
        0,0: set
        0,1: set
        0,2: set
        0,3: set
        1,0: set
        1,1: set
        1,2: set
        1,3: set
        2,0: set
        2,1: set
        2,2: set
        2,3: set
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
      verdict: ○ iter() で行を順に取り出し、各行の中を列順にたどれる
  summary: 固定長は [[i32; 4]; 3]、可変長は Vec<Vec<i32>>。アクセスは grid[i][j] で、範囲外はpanic。2行同時の可変借用は split_at_mut で分ける。
tips:
  - 行の入れ替えで借用エラーが出たら、split_at_mutで分割してからswapするとよい。
  - 性能が要る場面では1次元Vecに i*列数+j でアクセスする疑似2次元を検討するとよい。
  - vec![vec![0; cols]; rows] は行が独立するので、Pythonの行共有の心配なく使える。
---

## 概要

Rustで2次元的なデータを扱う場合、[配列とVecの基礎](/foundations/rust-arrays-basics)を入れ子にした`[[i32; 4]; 3]`(固定長の二次元配列)や`Vec<Vec<i32>>`(可変長)を使う。[所有権](/foundations/rust-ownership-basics)のルールがあるため、[Pythonの二次元リスト](/foundations/python-2d-lists-basics)や[Goの二次元スライス](/foundations/go-2d-arrays-basics)で見た「行の参照共有」の罠は起きにくいが、別の種類の制約が生じる。

## 基礎文法

```rust
// 固定長の二次元配列
let grid: [[i32; 4]; 3] = [[0; 4]; 3]; // 3行4列、全要素0で初期化

// Vec<Vec<i32>>: 可変長の二次元配列
let rows = 3;
let cols = 4;
let mut dynamic_grid: Vec<Vec<i32>> = vec![vec![0; cols]; rows];
dynamic_grid[0][0] = 1;
```

## つまずきやすい点

- `vec![vec![0; cols]; rows]`という書き方は、一見[Pythonの罠](/foundations/python-2d-lists-basics)(`[[0] * cols] * rows`)と似ているが、Rustでは`vec![value; n]`マクロが`Clone`トレイトを使って「独立したコピー」をn個作るため、行同士が参照を共有する問題は起きない。ただし内部の値が複雑な型の場合、cloneのコストを意識する必要がある
- `dynamic_grid[0][0] = 1;`のように二次元Vecの要素を変更する際、[借用のルール](/foundations/rust-borrowing-basics)により、同時に複数の行を可変参照しようとするとコンパイルエラーになることがある(例えば「1行目と2行目を同時にスワップする」処理は、単純な書き方だと借用チェッカーに拒否されることがある)
- パフォーマンスが重要な場面では、[C++](/foundations/cpp-2d-arrays-basics)や[Go](/foundations/go-2d-arrays-basics)と同様、1次元の`Vec<i32>`にインデックス計算でアクセスする「疑似2次元配列」パターンがRustでもよく使われる

## 実装例(コード)

```rust
// 借用チェッカーの制約を回避する例: split_at_mutで2つの可変借用に分割する
let (first_half, second_half) = dynamic_grid.split_at_mut(1);
std::mem::swap(&mut first_half[0], &mut second_half[0]); // 1行目と2行目を安全に入れ替える
```
