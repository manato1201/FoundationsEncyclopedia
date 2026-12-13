---
name: タプル型の基礎(TypeScript)
category: プログラミング言語
subcategory: TypeScript
summary: 要素数と各位置の型を固定するタプル型で、座標やキーと値の組を正確に表す。
operationSteps:
  - label: "位置ごとに型を書く"
    note: "[string, number]は順序まで決まる"
  - label: "値を入れる"
    note: "名前と数値の組が入る"
  - label: "readonlyで固定する"
    note: "要素への代入を禁止できる"
  - label: "分割代入で取り出す"
    note: "labelとvalueに分かれる"
  - label: "配列と使い分ける"
    note: "長さが決まる組はタプルが向く"
visual:
  kind: grid
  question: '[string, number]の位置ごとに、型はどう固定される?'
  legend:
  - key: str
    label: string
    tone: blue
    mark: 文
  - key: num
    label: number
    tone: green
    mark: 数
  - key: fixed
    label: readonly
    tone: amber
    mark: 錠
  rows:
  - pair
  - point
  - 分割後
  cols:
  - 位置0
  - 位置1
  rowLabel: 組
  colLabel: 位置
  initial:
  - - '"age" : string'
    - '20 : number'
  - - '1 : number'
    - '2 : number'
  - - ''
    - ''
  steps:
  - short: 型を書く
    cells:
      0,0: str
      0,1: num
    focus:
    - 0,0
    - 0,1
    verdict: 1つ目はstring、2つ目はnumberと、位置ごとに型が決まる
  - short: 入れる
    focus:
    - 0,0
    - 0,1
    verdict: 順序を入れ替えたり、要素を増減したりすると型エラーになる
  - short: 固定
    cells:
      1,0: fixed
      1,1: fixed
    focus:
    - 1,0
    - 1,1
    verdict: readonlyを付けると、point[0]への代入が禁止される
  - short: 取り出す
    cells:
      2,0: str
      2,1: num
    values:
      2,0: label = "age"
      2,1: value = 20
    focus:
    - 2,0
    - 2,1
    verdict: 分割代入でも位置の型が保たれ、labelはstring、valueはnumberになる
  - short: 結果
    focus:
    - 0,0
    - 0,1
    - 1,0
    - 1,1
    callout:
      value: age 20 [ 1, 2 ]
      label: 実行時の出力
    verdict: ○ 実行時は普通の配列で、型の固定は型検査の段階で効く
  summary: タプル型は要素数と位置ごとの型を固定し、組の意味を型で表す。
tips:
  - "ラベル付きタプル[x: number, y: number]と書くと、各位置の意味が読み取れる。"
  - 戻り値の組が増えてきたら、位置の意味が伝わるオブジェクト型への移行を検討する。
  - as constで作った配列はreadonlyタプルになり、要素の型もリテラルに固定される。
---

## 概要

タプル型は、要素数と各位置の型を固定した配列型。`[string, number]` は「文字列と数値の組」を表し、順序の入れ替えや要素数の違いを型検査で止められる。実行時は普通の配列である。

## 基礎文法

```typescript
const pair: [string, number] = ["age", 20];
const point: readonly [number, number] = [1, 2];
const [label, value] = pair;
console.log(label, value, point); // age 20 [ 1, 2 ]
// @ts-expect-error readonlyタプルへは代入できない
point[0] = 9;
```

- `[x: number, y: number]` のように、各位置へラベルを付けられる
- `[string, ...number[]]` のように、残りを可変長にもできる
- `readonly` を付けると、要素への代入や `push` が禁止される

## つまずきやすい点

- 型注釈なしで `const pair = ["age", 20]` と書くと、`(string | number)[]` という配列型に推論される
- タプル型でも `push` 自体は型検査をすり抜ける場合があるため、固定したいときは `readonly` を付ける
- 位置の意味が増えるほど読みにくくなる。3つ以上ならオブジェクト型を検討する

## 実装例(コード)

```typescript
function minMax(values: number[]): [number, number] {
  if (values.length === 0) throw new Error("空の配列では最小値・最大値が決まらない");
  return [Math.min(...values), Math.max(...values)];
}
const [min, max] = minMax([3, 1, 4]);
console.log(min, max); // 1 4
```
