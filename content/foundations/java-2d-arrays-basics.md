---
name: 二次元配列の基礎
category: プログラミング言語
subcategory: Java
masteryBadge: next
summary: Javaの二次元配列は「配列の配列」として実装されており、C#の多次元配列(int[,])とは内部構造が異なる。
operationSteps:
  - label: "配列の配列として宣言する"
    note: "int[][] grid = new int[3][4];"
  - label: "外側の配列が行を持つ"
    note: "各行は、別の配列への参照"
  - label: "行ごとに長さを変えられる"
    note: "各行を別々に作れば、長さが異なる配列(ジャグ配列)になる"
  - label: "grid[i][j]でアクセスする"
    note: "i行j列の要素を読み書きする"
  - label: "二重ループで全体をたどる"
    note: "grid.length と grid[i].length で、範囲を決める"
visual:
  kind: grid
  question: jagged[1][3] は、どの行の何番目を指す?
  legend:
    - key: row
      label: 行(内側の配列)
      tone: blue
      mark: 行
    - key: hit
      label: アクセス先
      tone: amber
      mark: →
    - key: done
      label: 走査済み
      tone: green
      mark: 済
    - key: none
      label: その行には無い
      tone: gray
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
  rowLabel: grid[i]
  colLabel: grid[i][j]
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
    - short: 宣言
      cells:
        0,0: row
        0,1: row
        0,2: row
        0,3: row
      callout:
        value: new int[3][4]
        label: 3行4列、全要素0で初期化
      verdict: 3行4列の表に見えるが、実体は配列の配列
    - short: 外側の配列
      cells:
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
      verdict: 外側の配列の要素3個が、それぞれ別の行配列を指す
    - short: ジャグ配列
      values:
        0,0: '1'
        0,1: '2'
        1,0: '1'
        1,1: '2'
        1,2: '3'
        1,3: '4'
        2,0: '1'
      cells:
        0,2: none
        0,3: none
        2,1: none
        2,2: none
        2,3: none
      clear:
        - 0,2
        - 0,3
        - 2,1
        - 2,2
        - 2,3
      callout:
        value: 2・4・1
        label: 行ごとの長さ(grid[i].length)
      verdict: 行ごとに別々に作れば長さ2・4・1のジャグ配列になる
    - short: アクセス
      cells:
        1,3: hit
      focus:
        - 1,3
      callout:
        value: jagged[1][3] = 4
        label: 行1の列3
      verdict: ○ jagged[1][3]は行1の4番目で値は4。長さ1の行2では[2][3]は範囲外
    - short: 二重ループ
      cells:
        0,0: done
        0,1: done
        1,0: done
        1,1: done
        1,2: done
        1,3: done
        2,0: done
      focus:
        - 2,0
      verdict: ○ 内側はgrid[row].lengthまで回すので、行の長さが違っても範囲外にならない
  summary: Javaの二次元配列は配列の配列。行ごとに長さが違いうるので、列数はgrid[i].lengthで確かめる。
tips:
  - 列数を決め打ちせず、内側ループの上限は毎回grid[row].lengthで書くとジャグ配列でも壊れない
  - 行を丸ごと差し替えられる性質を使うときは、他の行と長さが変わる前提で参照側も確かめる
  - 大きな表を頻繁に走査するなら、行が別配列でキャッシュに乗りにくい点を見て一次元化も検討する
---

## 概要

Javaの二次元配列(`int[][]`)は、[C#の二次元配列の基礎](/foundations/csharp-2d-arrays-basics)にある`int[,]`(真の多次元配列)とは異なり、実際には「配列の配列」として実装されている。これはC#の`int[][]`(ジャグ配列)に相当し、Javaには真の多次元配列という選択肢自体が存在しない。

## 基礎文法

```java
int[][] grid = new int[3][4]; // 3行4列(全行同じ長さで初期化される)
grid[0][0] = 1;
grid[2][3] = 99;

// 行ごとに異なる長さにすることもできる(ジャグ配列)
int[][] jagged = new int[3][];
jagged[0] = new int[]{1, 2};
jagged[1] = new int[]{1, 2, 3, 4};
jagged[2] = new int[]{1};
```

## つまずきやすい点

- `new int[3][4]`という書き方は一見C#の多次元配列と同じ見た目だが、Javaの内部実装は「3個の要素を持つ配列、その各要素がさらに4個の要素を持つ配列」という入れ子構造。C#の[真の多次元配列(int[,])](/foundations/csharp-2d-arrays-basics)のような単一の連続したメモリブロックではないため、[キャッシュ効率](/foundations/cpu-memory-basics)の面で不利になることがある
- 二次元配列の各要素(内側の配列)の長さは、`grid[0].length`のように「行ごとに」確認する必要がある。ジャグ配列の性質上、行によって長さが異なりうるため、`grid.length`(行数)と`grid[i].length`(i行目の列数)を混同しないよう注意が必要
- `new int[3][4]`のように両方のサイズを指定して初期化した場合でも、内部的には「配列の配列」であることに変わりはなく、後から特定の行だけを別の長さの配列に差し替えることも技術的には可能

## 実装例(コード)

```java
// 二次元配列の全走査(行ごとに長さが異なりうることを考慮する)
for (int row = 0; row < grid.length; row++) {
    for (int col = 0; col < grid[row].length; col++) {
        System.out.println(grid[row][col]);
    }
}
```
