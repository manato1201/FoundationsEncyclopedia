---
name: enumの基礎
category: プログラミング言語
subcategory: TypeScript
summary: 名前付きの定数集合を表現する機能。ユニオン型のリテラル型との使い分けが論点になりやすい。
operationSteps:
  - label: "enumで定数の集まりを定義する"
    note: "enum Color { Red, Green } のように書く"
  - label: "値は数値または文字列"
    note: "既定では、0から順に、数値が割り当てられる"
  - label: "名前で値を使う"
    note: "Color.Red のように、使う"
  - label: "ユニオン型のリテラルと比べる"
    note: "\"red\" | \"green\" という書き方も、選べる"
  - label: "用途で選ぶ"
    note: "実行時にオブジェクトが必要か、型だけで足りるかで決める"
visual:
  kind: grid
  question: enumとユニオン型では、実行時に何が残る?
  legend:
    - key: runtime
      label: 実行時の実体あり
      tone: amber
      mark: 実
    - key: typeonly
      label: 型だけ
      tone: blue
      mark: 型
    - key: value
      label: 値
      tone: green
      mark: 値
  rows:
    - Done
    - Review
    - Next
    - Advanced
  cols:
    - enumの値
    - ユニオンの値
    - 実行時の実体(enum/ユニオン)
  initial:
    - - '"done"'
      - '"done"'
      - ''
    - - '"review"'
      - '"review"'
      - ''
    - - '"next"'
      - '"next"'
      - ''
    - - '"advanced"'
      - '"advanced"'
      - ''
  steps:
    - short: 定義
      cells:
        0,0: value
        1,0: value
        2,0: value
        3,0: value
      verdict: MasteryBadgeEnumに4つの名前付き定数を定義した
    - short: 値
      cells:
        0,1: value
        1,1: value
        2,1: value
        3,1: value
      verdict: 文字列enumもユニオンも値は「done」などの文字列になるが、「done」はenum型へ代入できない
    - short: 名前で使う
      focus:
        - 0,0
        - 0,1
      verdict: enumはMasteryBadgeEnum.Done、ユニオンは"done"と直接書く
    - short: 比べる
      cells:
        0,2: runtime
        1,2: runtime
        2,2: runtime
        3,2: runtime
      values:
        0,2: 'enum: オブジェクト'
        1,2: 'enum: オブジェクト'
        2,2: 'enum: オブジェクト'
        3,2: 'enum: オブジェクト'
      verdict: △ enumは実行時にオブジェクトが残り、ユニオンは型だけになる
    - short: 用途で選ぶ
      cells:
        0,2: typeonly
        1,2: typeonly
        2,2: typeonly
        3,2: typeonly
      values:
        0,2: 'ユニオン: なし'
        1,2: 'ユニオン: なし'
        2,2: 'ユニオン: なし'
        3,2: 'ユニオン: なし'
      verdict: ○ 実行時の実体が要らなければ、追加コードのないユニオンで足りる
  summary: 実行時の値は同じ文字列でも型としては別物で「done」はenum型へ代入できない。enumは実行時の実体を持ち、ユニオン型は型だけで消える。
tips:
  - 数値enumを使うときは、双方向マッピングのオブジェクトが生成される前提でよいか確かめる
  - const enumはビルドツールで扱いが変わることがあるため、使う前に利用環境で対応しているか確かめる
  - Recordのキーとして使う定数集合は、ユニオン型のリテラルにするとキーと型をそのまま対応させやすい
---

## 概要

`enum`は、関連する定数の集合に名前を付けてグループ化する機能。数値enumと文字列enumがあり、`MasteryBadgeEnum.Done`のようにドット記法でアクセスできる。一方で近年のTypeScriptコミュニティでは、同じ目的をユニオン型のリテラル型(`"done" | "review" | ...`)で表現することも多い。

## 基礎文法

```typescript
enum MasteryBadgeEnum {
  Done = "done",
  Review = "review",
  Next = "next",
  Advanced = "advanced",
}

const badge: MasteryBadgeEnum = MasteryBadgeEnum.Done;

// ユニオン型のリテラル型による同等の表現
type MasteryBadgeUnion = "done" | "review" | "next" | "advanced";
const badge2: MasteryBadgeUnion = "done";
```

## つまずきやすい点

- 数値enum(値を指定しない`enum Status { Idle, Active }`のような書き方)は、コンパイル後のJavaScriptで双方向のマッピングオブジェクトが生成され、意図せずバンドルサイズが増えることがある
- `enum`は実行時に実体を持つ独自の構文であり、他のTypeScriptの型システムの機能(タグ付きユニオン等)とは異なる扱いになる。特に`const enum`はコンパイル時にインライン展開されるため挙動が変わり、ビルドツールによっては非対応のこともある
- ユニオン型のリテラル型は追加のランタイムコードを生成せず、既存のオブジェクト(`MASTERY_BADGE_META`のような`Record`)のキーとしてもそのまま使いやすい。本図鑑の`MasteryBadge`型もこの理由でenumではなくユニオン型を採用している

## 実装例(コード)

```typescript
// 本図鑑での実際の採用例(src/lib/mastery-badge.ts)
export type MasteryBadge = "done" | "review" | "next" | "advanced";
export const MASTERY_BADGE_META: Record<
  MasteryBadge,
  { emoji: string; label: string }
> = {
  done: { emoji: "🟢", label: "習得済み" },
  // ...
};
```
