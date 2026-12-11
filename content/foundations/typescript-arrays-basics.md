---
name: 配列の基礎
category: プログラミング言語
subcategory: TypeScript
masteryBadge: done
summary: TypeScriptの配列は可変長で、要素の型を型注釈で固定できる。JavaScriptの緩さに型の安全性を追加している。
operationSteps:
  - label: 型を指定して宣言する
    note: number[] のように、要素の型を固定する
  - label: pushで末尾に追加する
    note: 可変長なので、後から要素を足せる
  - label: インデックスで読み書きする
    note: 0始まり。範囲外は undefined が返る
  - label: sliceで部分を取り出す
    note: 元の配列を変更せず、コピーを返す
  - label: filterとmapで変換する
    note: 条件で絞ってから、各要素を変換する
visual:
  kind: trace
  question: push・slice・filterのあと、scoresはどうなる?
  language: typescript
  code: |-
    const scores: number[] = [90, 80, 70];
    scores.push(60);
    scores[0] = 100;
    const sliced = scores.slice(1, 3);
    const doubled = scores
      .filter((s) => s >= 70)
      .map((s) => s * 2);
  vars:
    - id: scores
      label: scores
    - id: sliced
      label: sliced
    - id: doubled
      label: doubled
  panes:
    - vars
  steps:
    - short: 宣言
      line: 1
      set:
        scores: '[90, 80, 70]'
      verdict: number[]で要素は数値だけに固定される
    - short: push
      line: 2
      set:
        scores: '[90, 80, 70, 60]'
      verdict: ○ pushで末尾に60が足され、長さは4になる
    - short: 読み書き
      line: 3
      set:
        scores: '[100, 80, 70, 60]'
      verdict: △ 0始まりでscores[0]を100に書き換えた。範囲外はundefinedが返る
    - short: slice
      line: 4
      set:
        sliced: '[80, 70]'
      verdict: ○ slice(1,3)は[80,70]を返し、scoresは変わらない
    - short: filter/map
      line: 7
      set:
        doubled: '[200, 160, 140]'
      verdict: ○ 70以上を2倍した新しい配列ができ、元のscoresはそのまま
  summary: pushは元を変える破壊的、slice/filter/mapは新しい配列を返す非破壊的。
tips:
  - 元を変えたくない場面ではpushやspliceではなくsliceやmapなど新しい配列を返す側を選ぶとよい
  - 範囲外アクセスは例外にならずundefinedが返るので、添字が範囲内か使う前に確かめる
  - readonlyで受けた配列でも別の参照から変えられる場合があるため、不変の保証範囲を確かめる
---

## 概要

TypeScript(JavaScript)の配列はC#の`List<T>`に近い可変長のコレクション。JavaScriptの配列自体は要素の型を問わず何でも格納できる緩い仕様だが、TypeScriptでは型注釈(`number[]`のような形)によって、要素の型を静的にチェックできるようになる。

## 基礎文法

```typescript
const scores: number[] = [90, 80, 70]; // number[] または Array<number> と書ける
scores.push(60); // 末尾に追加(可変長)
scores[0] = 100; // インデックスは0始まり
const first = scores[0];

const mixed: (number | string)[] = [1, "two", 3]; // ユニオン型で複数の型を許容

const length = scores.length;
const sliced = scores.slice(1, 3); // 元の配列を変更せず、部分配列のコピーを返す
```

## つまずきやすい点

- `push`/`pop`/`splice`のようなメソッドは元の配列を直接変更する(破壊的)。一方`slice`/`map`/`filter`のようなメソッドは新しい配列を返し、元の配列を変更しない(非破壊的)。この区別を誤ると、意図せず元のデータを書き換えてしまうことがある
- 配列の要素にアクセスする際、範囲外のインデックスを指定してもC#のような例外は発生せず、`undefined`が返るだけになる。この「エラーにならずに黙って`undefined`が返る」挙動は、バグの発見を遅らせる原因になりやすい(TypeScriptの`noUncheckedIndexedAccess`オプションで緩和できる)
- TypeScriptの`readonly number[]`型は、配列の中身が本当に不変であることをコンパイル時に保証するが、実行時に別の場所から同じ配列への参照が`readonly`でない型でアクセスされると変更されてしまうことがある。完全な不変性を保証するものではない点に注意

## 実装例(コード)

```typescript
// 非破壊的なメソッドを使ってフィルタ・変換する典型パターン
const scores = [90, 80, 70, 60];
const passingDoubled = scores.filter((s) => s >= 70).map((s) => s * 2);
// scores自体は変更されない: [90, 80, 70, 60]
```
