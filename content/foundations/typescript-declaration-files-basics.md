---
name: 型宣言ファイル(.d.ts)の基礎
category: プログラミング言語
subcategory: TypeScript
summary: "実装を持たず型だけを宣言する.d.tsで、JavaScriptのライブラリや資産に型を付ける仕組み。"
operationSteps:
  - label: "JavaScriptの実装がある"
    note: "実行時のコードはJS側が担う"
  - label: ".d.tsで型だけを宣言する"
    note: "declareで実装なしの宣言を書く"
  - label: "TypeScript側が型を参照する"
    note: "importの型検査に宣言が使われる"
  - label: "誤った呼び出しが検出される"
    note: "引数の型違いはコンパイル時に分かる"
  - label: "実行時はJSだけが動く"
    note: ".d.tsは出力に含まれない"
visual:
  kind: nodes
  question: "型の情報は、実装から利用側へどう伝わる?"
  legend:
    - { key: impl, label: "実行時の実装", tone: blue, mark: "実" }
    - { key: types, label: "型の宣言", tone: violet, mark: "型" }
    - { key: check, label: "型検査", tone: green, mark: "検" }
  nodes:
    - { id: js, label: "greet.js", col: 0, row: 0, tag: "実装", tone: blue, outputs: ["実装"] }
    - { id: dts, label: "greet.d.ts", col: 0, row: 1, tag: "型だけ", tone: violet, outputs: ["型"] }
    - { id: main, label: "main.ts", col: 1, row: 0, tag: "利用側", tone: green, inputs: ["型", "実装"], outputs: ["結果"] }
  edges:
    - { id: e1, from: "dts.型", to: "main.型" }
    - { id: e2, from: "js.実装", to: "main.実装" }
  steps:
    - short: "JSの実装"
      show: [js]
      values: { "js.実装": "greet関数" }
      state: { js: impl }
      focus: [js]
      verdict: "実行時のコードはgreet.js側が担う"
    - short: "型を宣言"
      show: [dts]
      values: { "dts.型": "name: string" }
      state: { dts: types }
      focus: [dts]
      verdict: "declareで実装なしの型だけを宣言する"
    - short: "型を参照"
      show: [main]
      connect: [e1]
      flow: [e1]
      values: { "main.型": "参照" }
      focus: [main]
      verdict: "main.tsのimportの型検査に宣言が使われる"
    - short: "誤りを検出"
      flow: [e1]
      values: { "main.結果": "greet(42) ×" }
      state: { main: check }
      focus: [main]
      verdict: "宣言と合わない呼び出しは、実行前に型エラーになる"
    - short: "実行時"
      connect: [e2]
      flow: [e2]
      values: { "main.結果": "実行はJS" }
      state: { main: impl }
      focus: [js, main]
      verdict: "○ 実行されるのはJSだけで、.d.tsは型検査のためだけにある"
  summary: ".d.tsは実装と型を分けて持ち、型検査にだけ使われて実行時には残らない。"
tips:
  - "宣言と実装がずれると型検査が嘘になるので、ライブラリ更新時は.d.tsも合わせて見直す。"
  - "自作ライブラリを配るならpackage.jsonのtypesで宣言の場所を示し、利用側に見つけさせる。"
  - "型の無い資産にはdeclare moduleで最小限の型を付け、anyのまま広げないようにする。"
---

## 概要

型宣言ファイル(`.d.ts`)は、実装を持たずに型だけを宣言するファイル。TypeScriptで書かれていないJavaScriptのライブラリや、CSS・画像のような資産に型を付け、利用側で型検査と補完が効くようにするために使う。コンパイル後の出力には含まれず、実行時には存在しない。

## 基礎文法

```typescript
// greet.d.ts(型だけ。実装はgreet.js側)
export declare function greet(name: string): string;
```

```typescript
// main.ts(利用側)
import { greet } from "./greet.js";

const message: string = greet("A");
// greet(42); // 引数はstringのはずなので型エラー
console.log(message);
```

- `declare`は「実装は別の場所にある」という宣言で、関数や変数の型だけを示す
- ライブラリを配布する場合は、`package.json`の`types`フィールドなどで宣言ファイルの場所を示す
- 型定義だけを集めたパッケージ(`@types/...`など)も、実体は`.d.ts`の集合

## 実装例(コード)

```typescript
// assets.d.ts(CSSモジュールのような資産に型を付ける)
declare module "*.css" {
  const classes: Record<string, string>;
  export default classes;
}
```

## よくある誤解

- `.d.ts`を置いても実行時のコードは増えない。宣言だけあって実装が無ければ、実行時に見つからずエラーになる
- 宣言と実装がずれていても、コンパイラは実装の中身までは照合しない。型が「嘘」になると、型検査を通ったコードが実行時に壊れる
- 自分のTypeScriptコードについては、通常はコンパイラに`.d.ts`を生成させる。手書きが要るのは、型の無い外部のものに型を付けるとき

## まとめ

`.d.ts`は実装と型を分離し、型検査にだけ使われる宣言。外部ライブラリや資産へ型を付ける入口であり、宣言と実装のずれが最大の注意点になる。
