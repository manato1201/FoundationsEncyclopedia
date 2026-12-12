---
name: 二次元配列・二次元スライスの基礎
category: プログラミング言語
subcategory: Go
masteryBadge: next
summary: Goには固定長の二次元配列と、可変長のスライスを入れ子にした二次元スライスの2つの表現がある。
operationSteps:
  - label: "2種類の表現を知る"
    note: "固定長の二次元配列と、スライスのスライスがある"
  - label: "二次元配列は大きさが固定"
    note: "[3][4]int のように、型の一部として大きさが決まる"
  - label: "二次元スライスは行ごとに作る"
    note: "外側のスライスを作り、行ごとに内側を作る"
  - label: "要素へアクセスする"
    note: "grid[i][j] と書く"
  - label: "可変にしたいならスライス"
    note: "大きさを変えたいときは、スライスを使う"
visual:
  kind: grid
  question: '[3][4]int と [][]int は、行の作り方がどう違う?'
  legend:
    - key: fixed
      label: 固定長配列
      tone: blue
      mark: 固
    - key: row
      label: 行スライス
      tone: green
      mark: 行
    - key: hit
      label: アクセス先
      tone: amber
      mark: →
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
  colLabel: 列
  initial:
    - - '0'
      - '0'
      - '0'
      - '0'
    - - '0'
      - '0'
      - '0'
      - '0'
    - - '0'
      - '0'
      - '0'
      - '0'
  steps:
    - short: 2種類
      callout:
        value: '[3][4]int / [][]int'
        label: 固定長と可変長の2表現
      verdict: 同じ3行4列でも、型に大きさが入る配列と、スライスの入れ子がある
    - short: 固定長
      cells:
        0,0: fixed
        0,1: fixed
        0,2: fixed
        0,3: fixed
        1,0: fixed
        1,1: fixed
        1,2: fixed
        1,3: fixed
        2,0: fixed
        2,1: fixed
        2,2: fixed
        2,3: fixed
      values:
        0,0: '1'
      focus:
        - 0,0
      verdict: '[3][4]int は大きさが型の一部。grid[0][0]=1 と書けるが、行は増やせない'
    - short: 行を作る
      cells:
        0,0: row
        0,1: row
        0,2: row
        0,3: row
        1,0: row
        1,1: row
        1,2: row
        1,3: row
        2,0: row
        2,1: row
        2,2: row
        2,3: row
      focus:
        - 0,0
        - 1,0
        - 2,0
      callout:
        value: make × 3行
        label: 内側を1行ずつ確保
      verdict: ○ [][]int は外側だけでは各行が nil。行ごとに make(またはリテラル代入・append)で初期化してから添字で書く
    - short: アクセス
      cells:
        1,2: hit
      values:
        1,2: '99'
      focus:
        - 1,2
      verdict: grid[1][2]=99 のように、行→列の順にたどって要素へ届く
    - short: 可変なら
      focus:
        - 2,0
        - 2,1
        - 2,2
        - 2,3
      callout:
        value: '[][]int'
        label: 大きさを変えたいときの選択
      verdict: 行数や列数を変えたいなら二次元スライス。固定でよいなら配列が単純
  summary: '[3][4]int は大きさ固定で値としてコピーされる。[][]int は行ごとの初期化が要る代わりに可変で、実務ではこちらが多い。'
tips:
  - make([][]int, rows) の直後は各行が nil なので、書き込む前に全行を初期化したか確かめる
  - 大きなグリッドを関数へ渡すときは、値コピーになる配列よりスライスを選ぶとよい
  - 走査が重い場面では、1次元スライスに row*cols+col で置く形も候補に入れるとよい
---

## 概要

Goで2次元的なデータを扱う方法には、固定サイズの`[3][4]int`(二次元配列)と、[スライスと配列の違い](/foundations/go-slices-vs-arrays)で扱った可変長のスライスを入れ子にした`[][]int`(二次元スライス)の2種類がある。実務では柔軟性の高い二次元スライスが使われることが多い。

## 基礎文法

```go
// 固定サイズの二次元配列
var grid [3][4]int
grid[0][0] = 1

// 二次元スライス: 行ごとに独立したスライスを作る必要がある
rows, cols := 3, 4
dynamicGrid := make([][]int, rows)
for i := range dynamicGrid {
    dynamicGrid[i] = make([]int, cols) // 各行を個別に確保する
}
dynamicGrid[0][0] = 1
```

## つまずきやすい点

- `make([][]int, rows)`だけでは「行のスライス」しか作られておらず、各行自体(内側のスライス)はまだ`nil`の状態。[Pythonの二次元リスト](/foundations/python-2d-lists-basics)や[TypeScriptの二次元配列](/foundations/typescript-2d-arrays-basics)と同様、各行を個別に`make`しないと、`nil`スライスへの書き込みでパニック(実行時エラー)になる
- 二次元配列(`[3][4]int`)は値型として扱われ、関数への引数渡しや代入のたびにコピーされる。二次元スライスは[スライスと配列の違い](/foundations/go-slices-vs-arrays)で触れた通り、内部的にポインタを持つ参照的な性質があり、コピーのコストが小さい。大きなグリッドを扱う場合はこの違いがパフォーマンスに影響する
- 行ごとに`make`で確保した二次元スライスは、各行のメモリが連続していない(バラバラに確保される)ことが多く、[C++のstd::vector<std::vector<int>>](/foundations/cpp-2d-arrays-basics)と同様の理由でキャッシュ効率が良くない

## 実装例(コード)

```go
// 1次元スライスで疑似的な2次元配列を表現する例(キャッシュ効率重視)
flatGrid := make([]int, rows*cols)
row, col := 1, 2
flatGrid[row*cols+col] = 99 // grid[1][2] に相当
```
