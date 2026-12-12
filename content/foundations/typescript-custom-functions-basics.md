---
name: 自作関数の基礎
category: プログラミング言語
subcategory: TypeScript
masteryBadge: done
summary: function宣言・関数式・アロー関数という3つの書き方があり、アロー関数だけthisの挙動が異なる。
operationSteps:
  - label: "引数と戻り値に型を付ける"
    note: "function add(a: number, b: number): number"
  - label: "3つの書き方を知る"
    note: "function宣言・関数式・アロー関数"
  - label: "thisの扱いが違う"
    note: "アロー関数は、外側の this を使う"
  - label: "省略可能な引数を使う"
    note: "引数名に ? を付ける"
  - label: "型が合わない呼び出しはエラー"
    note: "コンパイル時に、検出される"
visual:
  kind: trace
  language: typescript
  question: 3つの書き方で、thisと巻き上げはどうなる?
  panes:
    - vars
  code: |-
    add(1, 2); // 定義前でも呼べる
    function add(
      a: number, b: number
    ): number {
      return a + b;
    }
    const subtract = function (
      a: number, b: number
    ): number {
      return a - b;
    };
    const multiply = (
      a: number, b: number
    ): number => a * b;
    function greet(
      name = "名無し",
      title?: string
    ) { return name; }
    const obj = {
      name: "x",
      show() {
        return this.name;
      },
      showArrow: () => this,
    };
    // add("1", 2); は型エラー
  vars:
    - id: add
      label: add(function宣言)
    - id: subtract
      label: subtract(関数式)
    - id: multiply
      label: multiply(アロー)
    - id: this
      label: this
  steps:
    - short: 型を付ける
      line: 2
      set:
        add: (number, number) => number
        subtract: 同じ型
        multiply: 同じ型
      verdict: 引数と戻り値に型を付け、呼び出し側も検査される
    - short: 3つの書き方
      line: 1
      set:
        add: 定義前でも呼べる
        subtract: 代入前は呼べない
        multiply: 代入前は呼べない
      verdict: ○ function宣言だけ巻き上げられ、定義前でも呼び出せる
    - short: this
      line: 24
      set:
        this: アローは外側のthis
      verdict: △ アロー関数はthisを持たず、定義時の外側のthisを使う
    - short: 省略可能
      line: 15
      set:
        add: 既定値・?で省略可
      verdict: 既定値や?で、省略できる引数を表せる
    - short: 型エラー
      line: 26
      set:
        add: 文字列を渡すと型エラー
      verdict: ○ 型が合わない呼び出しはコンパイル時に検出される
  summary: 書き方の違いは巻き上げとthis。型注釈は3つとも同じように付けられる。
tips:
  - イベントハンドラでthisがずれる不具合は、通常のfunctionかアロー関数かでthisの決まり方を確かめる
  - 定義より前で呼んでエラーになるときは、関数式やアロー関数を巻き上げ前提で使っていないか確かめる
  - 省略可能な引数は必須引数の後ろに置き、既定値で受ける形にすると呼び出し側が読みやすくなる
---

## 概要

TypeScript(JavaScript)の関数は「function宣言」「関数式」「アロー関数」という3つの主要な書き方を持つ。単に見た目が違うだけでなく、特に`this`(呼び出し元のコンテキストを指すキーワード)の挙動が、アロー関数とそれ以外で大きく異なる。

## 基礎文法

```typescript
// function宣言: 巻き上げられる(定義前でも呼び出せる)
function add(a: number, b: number): number {
  return a + b;
}

// 関数式: 変数への代入。巻き上げられない
const subtract = function (a: number, b: number): number {
  return a - b;
};

// アロー関数: より簡潔。thisを自分では持たず、外側のthisをそのまま使う
const multiply = (a: number, b: number): number => a * b;

// デフォルト引数・オプショナル引数
function greet(name: string, greeting: string = "こんにちは"): string {
  return `${greeting}、${name}さん`;
}
```

## つまずきやすい点

- 通常の`function`で定義したメソッドの中の`this`は、呼び出し方によって指すものが変わる(呼び出し時に決まる)。一方アロー関数は`this`を自分で持たず、定義された時点の外側の`this`をそのまま使う(レキシカルスコープ)。イベントハンドラの中でコールバックを書く際、この違いに起因するバグが非常に多い
- `function`宣言は「巻き上げ(hoisting)」により、コード中でその定義より前の行から呼び出すことができる。関数式・アロー関数は変数への代入なので巻き上げられず、定義前に呼び出すとエラーになる
- [JavaScript](/foundations/javascript-prototype-basics)は引数の過不足をエラーにしないが、TypeScriptは型注釈の有無によらず、既知の関数への呼び出しの引数の数を検査する。型注釈は引数や戻り値の型の誤りを検出する点で価値がある

## 実装例(コード)

```typescript
// thisの挙動の違いを示す例
class Counter {
  count = 0;

  incrementArrow = () => {
    this.count++;
  }; // thisは常にCounterインスタンスを指す
  incrementFunction() {
    this.count++;
  } // 呼び出し方次第でthisが変わりうる
}
```
