---
name: for/whileループの基礎
category: プログラミング言語
subcategory: TypeScript
masteryBadge: done
summary: JavaScript由来のfor/while/do-whileに加え、for...ofとfor...inという2種類の反復専用構文を持つ。
operationSteps:
  - label: "ループの種類を選ぶ"
    note: "for・while・do-while・for...of・for...in から選ぶ"
  - label: "for...ofで値を取り出す"
    note: "配列などの、要素の値を、順に取り出す"
  - label: "for...inでキーを取り出す"
    note: "オブジェクトの、キーを取り出す"
  - label: "配列にfor...inは避ける"
    note: "インデックスが文字列で取れて、意図と違う場合がある"
  - label: "forEachやmapも使う"
    note: "配列のメソッドで、繰り返しや変換を書く"
visual:
  kind: trace
  question: for...ofとfor...inでは、取り出されるものはどう違う?
  language: typescript
  code: |-
    const scores = [90, 80, 70];
    for (const score of scores) {
      console.log(score);
    }
    const player = { name: "Alice", hp: 100 };
    for (const key in player) {
      console.log(key);
    }
    for (const k in scores) { /* kは文字列 */ }
    const doubled = scores.map((s) => s * 2);
  vars:
    - id: score
      label: score
    - id: key
      label: key
    - id: k
      label: k
    - id: d
      label: doubled
  panes:
    - vars
    - output
  steps:
    - short: 種類を選ぶ
      line: 1
      verdict: 値が欲しいかキーが欲しいかで、ofとinを使い分ける
    - short: for...of
      line: 3
      set:
        score: 90 → 80 → 70
      output: |-
        90
        80
        70
      verdict: ○ for...ofは要素の値を順に取り出す
    - short: for...in
      line: 7
      set:
        key: '"name" → "hp"'
      output: |-
        name
        hp
      verdict: ○ for...inはオブジェクトのキーを取り出す
    - short: 配列にinは避ける
      line: 9
      set:
        k: '"0" (文字列)'
      verdict: × 配列にfor...inを使うと添字が文字列で返り、意図とずれる
    - short: mapも使う
      line: 10
      set:
        d: '[180, 160, 140]'
      verdict: ○ 変換が目的ならmapで新しい配列を作る形も選べる
  summary: ofは値、inはキー。配列の値を回すならfor...ofが基本。
tips:
  - 配列を回して値が文字列の添字になっていたら、for...inではなくfor...ofに直すとよい
  - プレーンなオブジェクトにfor...ofが使えないときは、Object.entriesで変換してから回すとよい
  - ループ変数はvarではなくletで宣言し、各回で新しいスコープが作られる形にするとよい
---

## 概要

TypeScript(JavaScript)は、C系言語と同じ`for`・`while`・`do-while`に加え、コレクションを反復するための`for...of`(値を反復)と`for...in`(キー/インデックスを反復)という2つの専用構文を持つ。似た名前だが挙動が大きく異なり、初学者が混同しやすい代表例。

## 基礎文法

```typescript
// for: 伝統的な形式
for (let i = 0; i < 5; i++) {
  console.log(i);
}

// while
let hp = 100;
while (hp > 0) {
  hp -= 10;
}

// for...of: 配列やイテラブルの「値」を順に取り出す
const scores = [90, 80, 70];
for (const score of scores) {
  console.log(score);
}

// for...in: オブジェクトの「キー」を順に取り出す(配列ではインデックスが文字列で返る)
const player = { name: "Alice", hp: 100 };
for (const key in player) {
  console.log(key, player[key as keyof typeof player]);
}
```

## つまずきやすい点

- `for...of`と`for...in`の使い分けを誤ると、意図しない結果になる。配列に`for...in`を使うと、インデックスが文字列型として返り、かつ配列に独自に追加したプロパティまで列挙されてしまうことがある。配列の値を反復したい場合は`for...of`を使うのが基本
- `for`文のループ変数を`var`で宣言すると、[クロージャの基礎](/foundations/javascript-closures-basics)で触れた「全てのコールバックが同じ変数を共有する」問題が起きる。`let`を使えばループの各回で新しいスコープが作られ、この問題を回避できる
- `for...of`は`Symbol.iterator`を実装したオブジェクト(配列、Map、Set等)にしか使えない。プレーンなオブジェクト(`{}`)には直接使えず、`Object.entries()`等で変換する必要がある

## 実装例(コード)

```typescript
// Mapやentriesと組み合わせたfor...ofの例
const scoreMap = new Map([
  ["Alice", 90],
  ["Bob", 80],
]);
for (const [name, score] of scoreMap) {
  console.log(`${name}: ${score}`);
}
```
