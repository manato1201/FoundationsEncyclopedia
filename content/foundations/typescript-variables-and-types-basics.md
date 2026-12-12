---
name: 変数宣言と型の基礎
category: プログラミング言語
subcategory: TypeScript
masteryBadge: done
summary: JavaScriptに型注釈を追加した言語。let/constという変数宣言はJS由来、型の部分がTypeScript独自。
operationSteps:
  - label: "let・constで宣言する"
    note: "JavaScriptと同じ。constは再代入できない"
  - label: "型注釈を付ける"
    note: "let x: number = 1 のように書く"
  - label: "型推論に任せる"
    note: "初期値から、型が決まるので、書かなくてもよい"
  - label: "型が合わない代入はエラー"
    note: "コンパイル時に、検出される"
  - label: "実行時にはJavaScriptになる"
    note: "型は、コンパイルで取り除かれる"
visual:
  kind: trace
  question: 型注釈なしのitemsに数値を入れると、どうなる?
  language: typescript
  code: |-
    let score: number = 100;
    let name = "Player";
    const isActive: boolean = true;
    let items = ["Sort", "Search"];
    items.push("Tree");
    items.push(42); // エラー
  vars:
    - id: score
      label: score
    - id: name
      label: name
    - id: items
      label: items
  panes:
    - vars
    - output
  steps:
    - short: 宣言
      line: 1
      set:
        score: 100 (number)
      verdict: letとconstはJavaScriptと同じで、constは再代入できない
    - short: 型注釈
      line: 3
      set:
        name: '"Player"'
      verdict: 'let x: numberのように、変数名の後ろに型を書く'
    - short: 型推論
      line: 4
      set:
        items: '["Sort","Search"] (string[])'
      verdict: ○ 初期値からstring[]と推論され、注釈は省略できる
    - short: 型エラー
      line: 6
      output: 'error: numberはstringに割り当てられない'
      verdict: × items.push(42)はコンパイル時にエラーとして検出される
    - short: JSになる
      line: 5
      set:
        items: '["Sort","Search","Tree"]'
      verdict: △ 実行時には型が消えてJavaScriptになる。外部データの保証にはならない
  summary: 型注釈と型推論でコンパイル時に守り、実行時には型情報が消える。
tips:
  - 初期値で型が決まる宣言では注釈を省き、意図が読み取りにくい場所にだけ注釈を足すとよい
  - constのオブジェクトは中身を変更できるため、不変にしたい範囲が再代入だけか中身までか確かめる
  - anyが増えると型安全性が失われるので、型が決まらない箇所はunknownと絞り込みで受ける形を検討するとよい
---

## 概要

TypeScriptは、JavaScriptの変数宣言(`let`/`const`)の文法をそのまま引き継ぎつつ、そこに型注釈を追加できるようにした言語。[C#の変数宣言](/foundations/csharp-variables-and-types-basics)と似た静的型付けの恩恵を受けられるが、実行時には型情報が全て消去され(型消去)、最終的にJavaScriptとして実行される点が異なる。

## 基礎文法

```typescript
let score: number = 100; // 型注釈は省略も可能(型推論が働く)
let name = "Player"; // 型注釈なしでもstring型と推論される
const isActive: boolean = true; // constは再代入不可

let count: number; // 宣言だけして後で代入することも可能
count = 10;
```

- `let`: 再代入可能な変数
- `const`: 再代入不可能な変数(オブジェクトの中身自体は変更可能な点に注意)
- 古い`var`はスコープの挙動に問題があり([クロージャの基礎(JavaScript)](/foundations/javascript-closures-basics)参照)、現在は`let`/`const`の使用が推奨される

## つまずきやすい点

- `const`で宣言したオブジェクトや配列は、「変数の再代入」ができないだけで、中身(プロパティや要素)は変更できる。`const obj: { x: number } = { x: 0 }; obj.x = 1;`はエラーにならない、という点をC#の`readonly`と混同しやすい
- TypeScriptの型チェックはあくまでコンパイル時(正確にはトランスパイル時)のものであり、実行時には型情報が完全に消去される。実行時に外部から来たデータ(API応答等)の型を保証するものではなく、[型の絞り込み(Type Narrowing)](/foundations/typescript-type-narrowing)のような実行時チェックと組み合わせる必要がある
- `any`型は事実上「型チェックを放棄する」型であり、多用すると[strictモード](/foundations/typescript-strict-mode)を有効にしていても型安全性の恩恵が失われる

## 実装例(コード)

```typescript
// 型注釈なしでも型推論が働くことを確認する例
let items = ["Sort", "Search"]; // string[] と推論される
items.push("Tree"); // OK
// items.push(42);                // エラー: numberはstringに割り当てられない
```
