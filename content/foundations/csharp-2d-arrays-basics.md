---
name: 二次元配列の基礎
category: プログラミング言語
subcategory: C#
masteryBadge: next
summary: C#には「多次元配列」と「配列の配列(ジャグ配列)」という2種類の二次元配列表現があり、性質が異なる。
operationSteps:
  - label: "2種類の表現を知る"
    note: "多次元配列(int[,])と、ジャグ配列(int[][])がある"
  - label: "多次元配列は長方形"
    note: "すべての行が、同じ長さで、1つの塊として確保される"
  - label: "ジャグ配列は配列の配列"
    note: "行ごとに別の配列で、長さが違ってもよい"
  - label: "要素にアクセスする"
    note: "多次元は [i, j]、ジャグは [i][j] と書く"
  - label: "用途で選ぶ"
    note: "行の長さが同じなら多次元、違うならジャグ配列を使う"
visual:
  kind: grid
  question: int[,] と int[][] は、形がどう違う?
  legend:
    - key: rect
      label: 多次元配列のマス
      tone: green
      mark: 矩
    - key: jag
      label: ジャグ配列のマス
      tone: amber
      mark: ギ
    - key: none
      label: マス自体がない
      tone: gray
      mark: −
    - key: access
      label: アクセス先
      tone: blue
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
    - - '1'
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
      - '99'
  steps:
    - short: 2種類
      cells:
        0,0: rect
        2,3: rect
      focus:
        - 0,0
        - 2,3
      callout:
        value: 3行×4列
        label: int[3, 4] の形
      verdict: 2次元データの表現は int[,] と int[][] の2種類。まず形の違いを見る
    - short: 長方形
      cells:
        0,0: rect
        0,1: rect
        0,2: rect
        0,3: rect
        1,0: rect
        1,1: rect
        1,2: rect
        1,3: rect
        2,0: rect
        2,1: rect
        2,2: rect
        2,3: rect
      callout:
        value: Length = 12
        label: 全要素数(3×4)
      verdict: ○ 多次元配列は全行が同じ長さの長方形で、1つの塊として確保される
    - short: ジャグ
      values:
        0,0: '1'
        0,1: '2'
        0,2: ''
        0,3: ''
        1,0: '1'
        1,1: '2'
        1,2: '3'
        1,3: '4'
        2,0: '1'
        2,1: ''
        2,2: ''
        2,3: ''
      cells:
        0,0: jag
        0,1: jag
        0,2: none
        0,3: none
        1,0: jag
        1,1: jag
        1,2: jag
        1,3: jag
        2,0: jag
        2,1: none
        2,2: none
        2,3: none
      callout:
        value: 2 / 4 / 1
        label: 行ごとの長さ
      verdict: ジャグ配列は行ごとに別の配列。長さが 2・4・1 と違ってもよい
    - short: アクセス
      cells:
        1,3: access
      focus:
        - 1,3
      callout:
        value: jagged[1][3] = 4
        label: ジャグ配列の書き方
      verdict: 多次元は grid[2, 3]、ジャグは jagged[1][3]。角括弧の書き方が違う
    - short: 選ぶ
      values:
        0,0: '1'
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
        2,3: '99'
      cells:
        0,0: rect
        0,1: rect
        0,2: rect
        0,3: rect
        1,0: rect
        1,1: rect
        1,2: rect
        1,3: rect
        2,0: rect
        2,1: rect
        2,2: rect
        2,3: rect
      verdict: ○ タイルマップのように必ず矩形なら多次元、行の長さが変わるならジャグを選ぶ
  summary: int[,] は全行同じ長さの長方形で [i, j]、int[][] は行ごとに長さが違ってもよい配列の配列で [i][j]。データの形で選ぶ。
tips:
  - 走査の二重ループは GetLength(0) が行数、GetLength(1) が列数と声に出して確かめると取り違えにくい。
  - Length は行数ではなく全要素数なので、行数が必要な場面では GetLength(0) を使うとよい。
  - 大きなグリッドで速度が要るなら、連続した塊になる多次元配列を候補に入れて測るとよい。
---

## 概要

C#で2次元的なデータ(グリッド、マップ等)を表現する方法には、`int[,]`(多次元配列、矩形配列)と`int[][]`(配列の配列、ジャグ配列)の2種類がある。前者は全ての行が同じ長さの「四角い」配列、後者は各行が独立した配列で、行ごとに長さが異なってもよい「ギザギザ(jagged)」な配列。

## 基礎文法

```csharp
// 多次元配列(矩形配列): 全ての行が同じ長さ
int[,] grid = new int[3, 4]; // 3行4列
grid[0, 0] = 1;
grid[2, 3] = 99;

// ジャグ配列(配列の配列): 行ごとに長さが異なってもよい
int[][] jagged = new int[3][];
jagged[0] = new int[] { 1, 2 };
jagged[1] = new int[] { 1, 2, 3, 4 };
jagged[2] = new int[] { 1 };
```

## つまずきやすい点

- `int[,]`(カンマ区切り、多次元配列)と`int[][]`(角括弧の連続、ジャグ配列)は見た目が似ているが全く別の型であり、構文も内部のメモリレイアウトも異なる。地形やタイルマップのように「必ず矩形」なデータには多次元配列、行ごとに要素数が変わりうるデータにはジャグ配列が向く
- 多次元配列は要素へのアクセスが単一の連続したメモリブロックへの計算で済むため、一般的にジャグ配列よりキャッシュ効率が良い([CPUキャッシュとメモリ階層の基礎](/foundations/cpu-memory-basics)参照)。パフォーマンスが重要な大きなグリッドを扱う場合はこの違いを意識する価値がある
- 多次元配列の`GetLength(0)`(行数)と`GetLength(1)`(列数)を混同しやすい。`Length`プロパティは「全要素数」(行数×列数)を返す点にも注意が必要

## 実装例(コード)

```csharp
// 多次元配列を全走査する典型例
for (int row = 0; row < grid.GetLength(0); row++)
{
    for (int col = 0; col < grid.GetLength(1); col++)
    {
        Debug.Log(grid[row, col]);
    }
}
```
