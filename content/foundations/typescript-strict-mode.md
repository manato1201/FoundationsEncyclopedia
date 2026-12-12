---
name: strictモードとは
category: プログラミング言語
subcategory: TypeScript
masteryBadge: done
summary: tsconfig.jsonの1オプションで、型検査の厳格さを一括で引き上げる設定群。
operationSteps:
  - label: "tsconfig.jsonでstrictを有効にする"
    note: "\"strict\": true を設定する"
  - label: "複数の検査が一度に有効になる"
    note: "noImplicitAny や strictNullChecks などが、まとめて有効になる"
  - label: "暗黙のanyがエラーになる"
    note: "型が決まらない値を、許さない"
  - label: "nullの扱いが厳しくなる"
    note: "null や undefined の可能性があれば、確認が要る"
  - label: "バグを早く見つける"
    note: "実行前に、問題を、検出できる"
visual:
  kind: grid
  question: strictを有効にすると、どのコードがエラーになる?
  legend:
    - key: 'on'
      label: 有効
      tone: green
      mark: 有
    - key: err
      label: エラーになる
      tone: pink
      mark: ×
    - key: 'off'
      label: 無効
      tone: gray
      mark: 無
  rows:
    - noImplicitAny
    - strictNullChecks
    - strictFunctionTypes
    - alwaysStrict
  cols:
    - 検査内容
    - 引っかかる例
  initial:
    - - 暗黙のanyを禁止
      - ''
    - - nullの代入を制限
      - ''
    - - 関数の引数を厳密に
      - ''
    - - '"use strict"を付与'
      - ''
  steps:
    - short: 有効化
      cells:
        0,0: 'on'
        1,0: 'on'
        2,0: 'on'
        3,0: 'on'
      verdict: 'tsconfig.jsonの"strict": trueで検査群をまとめて有効にする'
    - short: 一括有効
      focus:
        - 0,0
        - 1,0
        - 2,0
        - 3,0
      verdict: ○ 主な検査が一度に有効になり個別に並べなくてよい。alwaysStrictは「use strict」付与で検査ではない
    - short: 暗黙any
      cells:
        0,1: err
      values:
        0,1: 型注釈なしの引数
      verdict: × 型が決まらない暗黙のanyはエラーになる
    - short: null厳格
      cells:
        1,1: err
      values:
        1,1: value.length (nullかも)
      verdict: × string|nullのlengthは、null確認なしではエラーになる
    - short: 早く見つける
      cells:
        2,1: err
        3,1: 'on'
      values:
        2,1: 引数の型違い
        3,1: 出力JSに付与
      verdict: ○ 実行前に問題を検出できる。ただし実行時の安全性までは保証しない
  summary: strictは厳格な検査の一括スイッチ。型の抜けをコンパイル時に見つける。
tips:
  - 既存プロジェクトへ後から入れる場合は、noImplicitAnyだけ先に有効化するなど段階的に進めるとよい
  - strictでもasやanyを多用すると型安全性は失われるので、キャストの箇所を洗い出して減らすとよい
  - 有効化で大量にエラーが出たら、自分のコードか依存ライブラリの型定義との不整合かを切り分けるとよい
---

## 概要

`tsconfig.json`の`"strict": true`は、複数の厳格な型検査オプション(`noImplicitAny`、`strictNullChecks`等)を一括で有効化するフラグ。新規プロジェクトでは有効にするのが強く推奨されており、本図鑑を含むThe-Algorithm-Illustrated系譜のプロジェクトも全て`strict: true`を採用している。

## 基礎文法

```json
{
  "compilerOptions": {
    "strict": true
  }
}
```

`strict: true`が束ねている主なオプション:

- `noImplicitAny`: 型注釈がなく`any`と推論される箇所をエラーにする
- `strictNullChecks`: `null`/`undefined`を明示的に許可した型以外では代入できなくする
- `strictFunctionTypes`: 関数の引数の型チェックをより厳密にする
- `alwaysStrict`: 出力するJSに`"use strict"`を付与する

## つまずきやすい点

- 既存プロジェクトに後から`strict: true`を導入すると、大量のエラーが一度に噴出することが多い。個別のフラグ(`noImplicitAny`だけ先に有効化する等)を段階的に有効化していく方が現実的な移行パスになる
- `strict: true`はあくまでコンパイル時の型検査を厳しくするだけで、実行時の安全性を保証しない。`as`によるキャストや`any`への型アサーションを多用すると、strictモードでも実質的に型安全性は失われる
- ライブラリ側の型定義(`.d.ts`)が古い・不正確だと、strictモードを有効にした瞬間に大量のエラーが自分のコード側ではなく依存ライブラリの型定義との不整合として現れることがある

## 実装例(コード)

```typescript
// strictNullChecksがない場合はコンパイルが通ってしまうが、strict: trueでは弾かれる
function getLength(value: string | null): number {
  return value.length; // エラー: 'value' is possibly 'null'
}
```
