---
name: constアサーション(as const)の基礎
category: プログラミング言語
subcategory: TypeScript
summary: "リテラルを広い型に広げず、読み取り専用のリテラル型として固定するas constの使い方。"
operationSteps:
  - label: "通常の配列は型が広がる"
    note: "['north', 'south']はstring[]になる"
  - label: "as constでリテラルに固定する"
    note: "要素がリテラル型の読み取り専用タプルになる"
  - label: "typeofと[number]で型を取り出す"
    note: "値の一覧からユニオン型を作れる"
  - label: "オブジェクトにも効く"
    note: "入れ子まで読み取り専用のリテラル型になる"
  - label: "実行時は凍結されない"
    note: "型だけの話で、Object.freezeとは別"
visual:
  kind: trace
  question: "as constを付けると、directionsの型はどう変わる?"
  language: typescript
  code: |
    const plain = ["north", "south"];
    const directions = ["north", "south"] as const;
    type Direction = (typeof directions)[number];
    const d: Direction = "north";
    const config = { mode: "dark", nested: { level: 1 } } as const;
    console.log(Object.isFrozen(config));
  vars:
    - { id: plain, label: "plainの型" }
    - { id: directions, label: "directionsの型" }
    - { id: direction, label: "Direction" }
    - { id: config, label: "configの型" }
  panes: [vars, output]
  steps:
    - short: "型が広がる"
      line: 1
      set: { plain: "string[]" }
      verdict: "通常の配列リテラルは、要素がstringに広がった型になる"
    - short: "固定する"
      line: 2
      set: { directions: "readonly ['north', 'south']" }
      verdict: "as constで、リテラル型の読み取り専用タプルに固定される"
    - short: "型を取り出す"
      line: 3
      set: { direction: "'north' | 'south'" }
      verdict: "typeofと[number]で、値の一覧からユニオン型を取り出せる"
    - short: "オブジェクト"
      line: 5
      set: { config: "{ readonly mode: 'dark'; readonly nested: { readonly level: 1 } }" }
      verdict: "オブジェクトでは入れ子まで読み取り専用のリテラル型になる"
    - short: "凍結ではない"
      line: 6
      output: "false"
      verdict: "○ 実行時の値は凍結されていない。as constは型だけの指定"
  summary: "as constはリテラル型と読み取り専用を型の世界で固定し、実行時の値は変えない。"
tips:
  - "値の一覧と型を二重に書かず、as constの配列からtypeofと[number]で型を取り出す。"
  - "実行時にも変えられたくない値はObject.freezeを併用する。ただし凍結は浅いので、入れ子は別途凍結が要る。"
  - "後から要素を足す予定の配列にas constを付けない。読み取り専用タプルとして固定される。"
---

## 概要

`as const`(constアサーション)は、リテラル式の型を「広げずに」固定する指定。通常の配列リテラルは`string[]`のように広い型になるが、`as const`を付けると要素がリテラル型の読み取り専用タプルになる。値の一覧から型を導く書き方と組み合わせると、定数と型の二重管理を避けられる。

## 基礎文法

```typescript
const plain = ["north", "south"];            // string[]
const directions = ["north", "south"] as const;
// readonly ["north", "south"]
type Direction = (typeof directions)[number]; // "north" | "south"

const d: Direction = "north";
// const bad: Direction = "east";      // 型エラー
// directions.push("east");            // 読み取り専用なので型エラー
```

- `typeof directions`で値の型を取り、`[number]`で要素の型のユニオンが得られる
- オブジェクトリテラルでは、入れ子まで再帰的に読み取り専用のリテラル型になる
- 付けられるのはリテラル式などで、任意の式に付けられるわけではない

## 実装例(コード)

```typescript
const config = { mode: "dark", nested: { level: 1 } } as const;
// config.nested.level = 2; // 型エラー(読み取り専用)
console.log(Object.isFrozen(config)); // false(実行時は凍結されていない)
```

## よくある誤解

- `as const`は実行時の値を凍結しない。型の上では書き換えられないが、`Object.freeze`とは別物で、型を迂回すれば実行時には書き換わる
- `const`宣言だけでは型は固定されない。`const plain = ["north"]`の型は`string[]`に広がる
- 列挙型(enum)の代わりになる場面は多いが、値の一覧を後から増やす設計では、読み取り専用タプルが邪魔になることもある

## まとめ

`as const`はリテラル型と読み取り専用を型の世界で固定する指定。値の一覧から型を導くことで定数と型を一元化でき、実行時の凍結が要る場合は`Object.freeze`を併用する(ただし浅い凍結で、入れ子は別途凍結が要る)。
