---
name: ジェネリクスの基礎
category: プログラミング言語
subcategory: TypeScript
masteryBadge: advanced
summary: 型を引数として受け取ることで、型安全性を保ったまま再利用可能な関数・型を書くための機能。
operationSteps:
  - label: "型パラメータを宣言する"
    note: "function identity<T>(x: T): T"
  - label: "Tを使って処理を書く"
    note: "型に依存しない、共通の処理を書く"
  - label: "呼び出し時に型が決まる"
    note: "引数から、Tが推論される"
  - label: "型安全に使える"
    note: "入力と出力の型が、結びつく"
  - label: "制約で範囲を絞る"
    note: "T extends ... で、使える型を限定する"
visual:
  kind: trace
  question: firstElementに数値と文字列を渡すと、戻り値の型はどうなる?
  language: typescript
  code: |-
    function firstElement<T>(list: T[]): T | undefined {
      return list[0];
    }
    const firstNumber = firstElement([1, 2, 3]);
    const firstName = firstElement(["Alice", "Bob"]);
    function getName<T extends { name: string }>(item: T) {
      return item.name;
    }
  vars:
    - id: t
      label: T(呼び出しごと)
    - id: fn
      label: firstNumber
    - id: fs
      label: firstName
  panes:
    - vars
  steps:
    - short: 型引数
      line: 1
      set:
        t: firstElementのTは未定
      verdict: <T>は呼び出しごとに決まる型パラメータとして宣言される
    - short: 処理を書く
      line: 2
      verdict: list[0]を返す処理は、要素の型に依存しない共通の書き方になる
    - short: 型が決まる
      line: 4
      set:
        t: firstElementのT=number
        fn: 1 (number|undefined)
      verdict: ○ [1,2,3]からこの呼び出しのTはnumberと推論され、結果は1になる
    - short: 型安全
      line: 5
      set:
        t: firstElementの別呼び出しのT=string
        fs: '"Alice" (string|undefined)'
      verdict: ○ 別の呼び出しではTが独立にstringと決まり、入力と出力が結びつく
    - short: 制約
      line: 6
      set:
        t: 'getName側のTは{name:string}を満たす型に限られる'
      verdict: △ getName側のT extends制約で、nameを持つ型だけに限定して安全に触れる
  summary: 型を引数として受け取り、anyに頼らず入力と出力の型を結びつける。
tips:
  - ジェネリック関数の中でプロパティに触れないときは、T extendsで必要な形の制約を足すとよい
  - 型パラメータを増やして推論が効かなくなったら、呼び出し側で明示指定が要る形になっていないか確かめる
  - 実行時の型分岐が要る場面では型消去を思い出し、タグ付きユニオンなど別の手段と組み合わせるとよい
---

## 概要

ジェネリクスは、関数やインターフェースが扱う型を呼び出し側で指定できるようにする機能。`any`で型検査を諦めることなく、複数の型に対応する共通ロジックを1つの定義で表現できる。`createContentLoader<T>`のような、コンテンツ種別に依存しない共通処理の型付けにも使われる。

## 基礎文法

```typescript
function firstElement<T>(list: T[]): T | undefined {
  return list[0];
}

const firstNumber = firstElement([1, 2, 3]); // number | undefined
const firstName = firstElement(["Alice", "Bob"]); // string | undefined
```

- `<T>` は型パラメータで、呼び出し時に実際の型に置き換わる
- `T extends 制約` で「Tはこの形を満たす型に限る」という制約をかけられる
- インターフェースやクラスにもジェネリクスは適用できる(`interface Box<T> { value: T }`)

## つまずきやすい点

- 型パラメータを増やしすぎると、呼び出し側で型推論が効かなくなり明示的な型引数の指定を強いられることがある
- `T extends ContentFrontmatterBase` のような制約を忘れると、ジェネリック関数の内部でプロパティに安全にアクセスできない
- ジェネリクスは実行時には消える(型消去)。実行時の型分岐が必要な場合は別途タグ付きユニオンなどの手段が必要

## 実装例(コード)

```typescript
interface ContentFrontmatterBase {
  name: string;
  category: string;
}

function getName<T extends ContentFrontmatterBase>(item: T): string {
  return item.name;
}
```
