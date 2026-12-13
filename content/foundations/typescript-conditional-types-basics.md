---
name: 条件型の基礎(TypeScript)
category: プログラミング言語
subcategory: TypeScript
summary: "T extends U ? X : Yの形で、型の関係によって結果の型を切り替える仕組み。"
operationSteps:
  - label: "条件の形を書く"
    note: "T extends string ? 'yes' : 'no'"
  - label: "文字列を当てはめる"
    note: "条件を満たし、'yes'になる"
  - label: "数値を当てはめる"
    note: "条件を満たさず、'no'になる"
  - label: "inferで中身を取り出す"
    note: "配列の要素型を抜き出す"
  - label: "結果を確認する"
    note: "型検査の段階で決まり、実行時の値には影響しない"
visual:
  kind: graph
  question: "IsString<string>とIsString<number>は、それぞれ何型になる?"
  directed: true
  legend:
    - { key: input, label: "当てはめる型", tone: cyan, mark: "入" }
    - { key: cond, label: "条件", tone: blue, mark: "条" }
    - { key: yes, label: "条件を満たす", tone: green, mark: "○" }
    - { key: no, label: "条件を満たさない", tone: pink, mark: "×" }
    - { key: inf, label: "inferで取り出す", tone: violet, mark: "取" }
  nodes:
    - { id: str, label: "string", x: 13, y: 16 }
    - { id: num, label: "number", x: 13, y: 50 }
    - { id: arr, label: "number[]", x: 13, y: 84 }
    - { id: cond, label: "extends string?", x: 50, y: 33 }
    - { id: infer, label: "infer U", x: 50, y: 84, hidden: true }
    - { id: yes, label: "'yes'", x: 87, y: 16, hidden: true }
    - { id: no, label: "'no'", x: 87, y: 50, hidden: true }
    - { id: elem, label: "number", x: 87, y: 84, hidden: true }
  edges:
    - { from: str, to: cond }
    - { from: num, to: cond }
    - { from: cond, to: yes }
    - { from: cond, to: no }
    - { from: arr, to: infer }
    - { from: infer, to: elem }
  steps:
    - short: "条件"
      nodes: { str: input, num: input, arr: input, cond: cond }
      notes: { cond: "Tで分岐" }
      focus: [cond]
      verdict: "Tがstringに代入できるかどうかで、結果の型を切り替える分岐"
    - short: "文字列"
      nodes: { yes: yes }
      edges: { "str>cond": yes, "cond>yes": yes }
      notes: { yes: "A型" }
      focus: [str, yes]
      verdict: "stringは条件を満たし、上の枝へ進んでAは'yes'型になる"
    - short: "数値"
      nodes: { no: no }
      edges: { "num>cond": no, "cond>no": no }
      notes: { no: "B型" }
      focus: [num, no]
      verdict: "numberは条件を満たさず、下の枝へ進んでBは'no'型になる"
    - short: "infer"
      nodes: { infer: inf, elem: inf }
      edges: { "arr>infer": inf, "infer>elem": inf }
      notes: { elem: "要素型" }
      focus: [infer, elem]
      verdict: "infer Uは、配列の要素型をその場で取り出して名前を付ける"
    - short: "結果"
      focus: [yes, no, elem]
      callout: { value: "yes / no / 3", label: "実行時の出力" }
      verdict: "○ 型の計算は型検査の段階で終わり、実行時の値には影響しない"
  summary: "条件型は型同士の関係で結果を切り替え、inferで型の一部を取り出せる。"
tips:
  - 裸の型引数へユニオン型を渡すと、各要素へ分配されて結果もユニオンになる。
  - 分配を止めたいときは[T] extends [U]のように、両辺をタプルで包む。
  - 条件型を重ねすぎると読みにくくなるため、中間の型に名前を付けて分ける。
---

## 概要

条件型は `T extends U ? X : Y` の形で、「TがUに代入できるならX、そうでなければY」という型の計算を行う。`infer` を使うと、配列の要素型や戻り値の型のように、型の一部を取り出して名前を付けられる。

## 基礎文法

```typescript
type IsString<T> = T extends string ? "yes" : "no";
type A = IsString<string>; // "yes"
type B = IsString<number>; // "no"
const a: A = "yes";
const b: B = "no";
// @ts-expect-error Aは"yes"なので"no"は入らない
const bad: A = "no";

type Elem<T> = T extends (infer U)[] ? U : T;
const e: Elem<number[]> = 3;
console.log(a, b, e); // yes no 3
```

- 組み込みの `ReturnType<T>` や `Parameters<T>` も条件型と `infer` で作られている
- 裸の型引数（`T`そのもの）へユニオン型を渡すと、各要素へ分配されて結果もユニオンになる
- 分配を止めたいときは `[T] extends [U]` とタプルで包む

## つまずきやすい点

- `extends` は継承の宣言ではなく、「代入できるか」という関係の判定である
- 条件型の中では、絞り込みが効く範囲が限られる。取り出した型をそのまま使えない場面がある
- 入れ子が深くなると型エラーの文面が読みにくくなる。中間の型へ名前を付けて分ける

## 実装例(コード)

```typescript
type UnwrapPromise<T> = T extends Promise<infer U> ? U : T;
const value: UnwrapPromise<Promise<string>> = "done";
const plain: UnwrapPromise<number> = 42;
console.log(value, plain); // done 42
```
