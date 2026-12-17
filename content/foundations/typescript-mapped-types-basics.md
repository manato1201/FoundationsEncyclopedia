---
name: マップ型(Mapped Types)の基礎
category: プログラミング言語
subcategory: TypeScript
summary: "既存の型のプロパティを1つずつ変換して新しい型を作る仕組みで、PartialやReadonlyの正体。"
operationSteps:
  - label: "keyof Tでキーを取り出す"
    note: "元の型のプロパティ名の集合になる"
  - label: "[K in ...]で全キーを回す"
    note: "キーごとに新しいプロパティを定義する"
  - label: "修飾子を付け外しする"
    note: "readonlyや?を付け、-?や-readonlyで外す"
  - label: "値の型を変換する"
    note: "T[K]を別の型に置き換えられる"
  - label: "asでキー名を変える"
    note: "テンプレートリテラル型で名前を組み立てる"
visual:
  kind: grid
  question: "Userから、全部任意の型と全部必須の型はどう作る?"
  legend:
    - { key: orig, label: "元の型", tone: blue, mark: "元" }
    - { key: partial, label: "任意(?)", tone: amber, mark: "?" }
    - { key: required, label: "必須", tone: green, mark: "必" }
    - { key: flags, label: "真偽値化", tone: violet, mark: "真" }
  rows: ["id", "name", "email"]
  cols: ["元の型", "MyPartial", "Required", "Flags"]
  rowLabel: "キー"
  colLabel: "変換先の型"
  steps:
    - short: "キーを取る"
      cells: { "0,0": orig, "1,0": orig, "2,0": orig }
      values: { "0,0": "number", "1,0": "string", "2,0": "string?" }
      focus: ["0,0", "1,0", "2,0"]
      callout: { value: "keyof", label: "キーの集合" }
      verdict: "keyof Userはプロパティ名のユニオンになる"
    - short: "全キーを回す"
      cells: { "0,1": orig, "1,1": orig, "2,1": orig }
      values: { "0,1": "number", "1,1": "string", "2,1": "string?" }
      focus: ["0,1", "1,1", "2,1"]
      callout: { value: "[K in ...]", label: "キーごとに作る" }
      verdict: "[K in keyof T]でキーごとにプロパティを作り、T[K]で元の値の型を引く"
    - short: "修飾子"
      cells: { "0,1": partial, "1,1": partial, "2,1": partial, "0,2": required, "1,2": required, "2,2": required }
      values: { "0,1": "number?", "1,1": "string?", "2,1": "string?", "0,2": "number", "1,2": "string", "2,2": "string" }
      focus: ["2,1", "2,2"]
      verdict: "?を付けると全部任意、-?で任意を外して全部必須(emailも必須)になる"
    - short: "値を変換"
      cells: { "0,3": flags, "1,3": flags, "2,3": flags }
      values: { "0,3": "boolean", "1,3": "boolean", "2,3": "boolean" }
      focus: ["0,3", "1,3", "2,3"]
      verdict: "値の位置にbooleanと書けば、元の型によらず真偽値の型になる"
    - short: "キー名を変える"
      values: { "0,3": "has_id", "1,3": "has_name", "2,3": "has_email" }
      focus: ["0,3", "1,3", "2,3"]
      verdict: "○ asとテンプレートリテラル型で、キー名にhas_を付けた型になる"
  summary: "マップ型はキー集合を回して、修飾子・値の型・キー名を変換した新しい型を作る。"
tips:
  - "PartialやReadonlyで足りる変換は組み込みを使い、マップ型は独自の変換が要るときに書く。"
  - "任意を外す-?やreadonlyを外す-readonlyは付け忘れやすいので、必須化の意図を明示する。"
  - "変換後の型が想定と違うときは、キー集合とT[K]の対応を小さな型で切り分けて確かめる。"
---

## 概要

マップ型は、既存の型のプロパティを1つずつ変換して新しい型を作る仕組み。`Partial<T>`(全部任意)や`Readonly<T>`(全部読み取り専用)といった組み込みユーティリティ型も、この仕組みで定義されている。元の型が変わっても変換が追随するのが利点。

## 基礎文法

```typescript
type User = { id: number; name: string; email?: string };
type MyReadonly<T> = { readonly [K in keyof T]: T[K] };
type MyPartial<T> = { [K in keyof T]?: T[K] };
type RequiredUser = { [K in keyof User]-?: User[K] };

const patch: MyPartial<User> = { name: "B" }; // 一部だけでもよい
const full: RequiredUser = { id: 1, name: "A", email: "a@example.com" };
```

- `[K in keyof T]`が「全キーを回す」部分で、`T[K]`はそのキーの値の型
- `readonly`や`?`を付けると修飾子が付き、`-readonly`や`-?`で外せる
- `keyof T`を直接回す形では、元の`readonly`や任意の修飾子が引き継がれる。キー名を変える`as`付きでも任意と`readonly`は引き継がれるため、全キー必須にしたい`Flags`では`-?`で外している

## 実装例(コード)

```typescript
type User = { id: number; name: string; email?: string };
// キー名を変え、値の型もbooleanに置き換える
type Flags<T> = { [K in keyof T as `has_${string & K}`]-?: boolean };

const flags: Flags<User> = {
  has_id: true,
  has_name: false,
  has_email: true,
};
```

## よくある誤解

- マップ型は実行時の変換ではない。型だけが変わり、値そのものは書き換わらない。実行時にプロパティを増減する処理は別に書く
- `?`を付けた任意プロパティと、`| undefined`のプロパティは同じではない。任意は「キー自体が無くてよい」という意味になる
- 組み込みで足りる変換まで自作する必要はない。`Partial`・`Readonly`・`Required`・`Record`などで表せない変換のときにマップ型を書く

## まとめ

マップ型は「キー集合を回す・修飾子を付け外しする・値の型とキー名を変換する」の組み合わせ。元の型から派生型を機械的に作ることで、型の二重管理を避けられる。
