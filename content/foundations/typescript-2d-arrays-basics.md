---
name: 二次元配列の基礎
category: プログラミング言語
subcategory: TypeScript
masteryBadge: next
summary: TypeScriptの二次元配列は「配列の配列」として表現する。行ごとに独立した配列を作る必要がある。
operationSteps:
  - label: "型を指定して宣言する"
    note: "number[][] のように、配列の配列として書く"
  - label: "行ごとに配列を作る"
    note: "Array.from で、行ごとに別の配列を作る"
  - label: "同じ配列の参照に注意する"
    note: "fill で、同じ配列を、複数回入れると、共有されてしまう"
  - label: "grid[i][j]でアクセスする"
    note: "i行j列の要素を読み書きする"
  - label: "二重ループで全体をたどる"
    note: "外側が行、内側が列を回る"
visual:
  kind: grid
  question: fillで作った行を1つ変えると、他の行はどうなる?
  legend:
    - key: ok
      label: 独立した行
      tone: green
      mark: 独
    - key: shared
      label: 共有された行
      tone: pink
      mark: 共
    - key: focusv
      label: アクセス中
      tone: amber
      mark: 今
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
  colLabel: j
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
        0,0: ok
        1,0: ok
        2,0: ok
      verdict: number[][]は配列の配列で、3行×4列を表す
    - short: 行を作る
      cells:
        0,0: ok
        0,1: ok
        0,2: ok
        0,3: ok
        1,0: ok
        1,1: ok
        1,2: ok
        1,3: ok
        2,0: ok
        2,1: ok
        2,2: ok
        2,3: ok
      verdict: ○ Array.fromなら行ごとに別の配列が作られる
    - short: fillの罠
      clear: true
      cells:
        0,0: shared
        0,1: shared
        0,2: shared
        0,3: shared
        1,0: shared
        1,1: shared
        1,2: shared
        1,3: shared
        2,0: shared
        2,1: shared
        2,2: shared
        2,3: shared
      values:
        0,0: '1'
        1,0: '1'
        2,0: '1'
      verdict: × fillで同じ配列を共有すると、行0の変更が全行に現れる
    - short: アクセス
      clear: true
      cells:
        0,0: ok
        2,2: focusv
      values:
        0,0: '1'
        2,2: '9'
      focus:
        - 2,2
      verdict: ○ grid[2][2]=9のようにi行j列へ直接読み書きできる
    - short: 二重ループ
      cells:
        0,0: ok
        0,1: ok
        0,2: ok
        0,3: ok
        1,0: ok
        1,1: ok
        1,2: ok
        1,3: ok
        2,0: ok
        2,1: ok
        2,2: ok
        2,3: ok
      focus:
        - 0,0
        - 0,1
        - 0,2
        - 0,3
      verdict: 外側が行、内側が列を回って全体をたどる
  summary: 二次元配列は配列の配列。行ごとに新しい配列を作らないと参照が共有される。
tips:
  - 初期化でfillに配列を渡していないか確かめ、行ごとに作るArray.fromの形にするとよい
  - number[][]でも行の長さは保証されないので、行ごとに長さが揃っているか必要な場面で確かめる
  - コピーするときは外側だけでなく行ごとに[...row]で複製し、内側が共有されていないか確かめる
---

## 概要

TypeScriptには専用の多次元配列構文はなく、[配列の基礎](/foundations/typescript-arrays-basics)を入れ子にした「配列の配列」(`number[][]`)で2次元的なデータを表現する。[Pythonの二次元リストの基礎](/foundations/python-2d-lists-basics)と同様、行ごとに独立した配列を作らないと、参照が共有されてしまう罠がある。

## 基礎文法

```typescript
const grid: number[][] = [
  [0, 0, 0],
  [0, 0, 0],
  [0, 0, 0],
];
grid[0][0] = 1;
grid[2][2] = 9;

// 正しい初期化方法: 行ごとに新しい配列を作る
const rows = 3,
  cols = 4;
const correctGrid: number[][] = Array.from({ length: rows }, () =>
  Array(cols).fill(0),
);
```

## つまずきやすい点

- `Array(rows).fill(Array(cols).fill(0))`のような書き方は、全ての行が同じ配列オブジェクトへの参照を共有してしまい、1つの行を変更すると全ての行が変わってしまう。[Pythonの二次元リスト](/foundations/python-2d-lists-basics)の`[[0] * cols] * rows`と全く同じ性質の罠であり、行ごとに新しい配列を生成する`Array.from`のようなパターンで回避する必要がある
- `number[][]`という型注釈は「全ての行が同じ長さの配列である」ことまでは保証しない。行ごとに異なる長さの配列(ジャグ配列に相当)を許容してしまうため、意図しない長さの行が紛れ込んでも型チェックでは検出できない
- 二次元配列を`JSON.stringify`でシリアライズしたりコピーしたりする際、浅いコピー(`[...grid]`)では内側の行の配列は共有されたままになる。深いコピーが必要な場合は、行ごとに明示的にコピーする必要がある

## 実装例(コード)

```typescript
// 浅いコピーと深いコピーの違い
const shallowCopy = [...grid]; // 外側の配列だけコピー、内側の行は共有される
const deepCopy = grid.map((row) => [...row]); // 行ごとに新しい配列を作る、完全なコピー
```
