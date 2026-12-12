---
name: ユーティリティ型(Partial/Pick/Omit)の基礎
category: プログラミング言語
subcategory: TypeScript
masteryBadge: next
summary: 既存の型を元に「一部だけ変更した型」を作るための組み込み型。型定義の重複を避けられる。
operationSteps:
  - label: "元になる型を用意する"
    note: "User のような、基本の型を決める"
  - label: "Partialで全て任意にする"
    note: "すべてのプロパティを、省略可能にした型を作る"
  - label: "Pickで一部だけ取り出す"
    note: "必要なプロパティだけを、選んだ型を作る"
  - label: "Omitで一部を除く"
    note: "不要なプロパティを、除いた型を作る"
  - label: "元の型を変えずに派生できる"
    note: "型の重複を、避けられる"
visual:
  kind: compare
  question: Partial・Pick・Omitで、Frontmatterの形はどう変わる?
  columns:
    - id: base
      label: 元の型
      tag: BASE
      tone: gray
      units:
        count: 5
        cols: 5
    - id: partial
      label: Partial
      tag: ALL ?
      tone: blue
      units:
        count: 5
        cols: 5
    - id: pick
      label: Pick
      tag: 2 KEYS
      tone: green
      units:
        count: 5
        cols: 5
    - id: omit
      label: Omit
      tag: '-1 KEY'
      tone: amber
      units:
        count: 5
        cols: 5
  steps:
    - short: 元の型
      cells:
        base:
          lit: 5
          text: name/category/subcategory/summary/badge?
        partial:
          lit: 5
          text: まだ同じ
        pick:
          lit: 5
          text: まだ同じ
        omit:
          lit: 5
          text: まだ同じ
      verdict: 元は5つのプロパティを持つFoundationsFrontmatter
    - short: Partial
      cells:
        base:
          lit: 5
          text: 必須のまま
        partial:
          lit: 5
          text: 全て任意(?)になる
          mark: good
        pick:
          lit: 5
          text: まだ同じ
        omit:
          lit: 5
          text: まだ同じ
      verdict: ○ Partialで全プロパティが省略可能になり、更新用パッチに使える
    - short: Pick
      cells:
        base:
          lit: 5
          text: 必須のまま
        partial:
          lit: 5
          text: 全て任意
        pick:
          lit: 2
          text: nameとsummaryだけ
          mark: good
        omit:
          lit: 5
          text: まだ同じ
      verdict: ○ Pickで必要な2つだけを取り出した型が作れる
    - short: Omit
      cells:
        base:
          lit: 5
          text: 必須のまま
        partial:
          lit: 5
          text: 全て任意
        pick:
          lit: 2
          text: nameとsummaryだけ
        omit:
          lit: 4
          text: masteryBadgeを除く4つ
          mark: good
      verdict: ○ Omitで不要な1つを除いた型が作れる
    - short: 派生できる
      cells:
        base:
          lit: 5
          text: 元の型は不変
          mark: good
        partial:
          lit: 5
          text: 派生型
        pick:
          lit: 2
          text: 派生型
        omit:
          lit: 4
          text: 派生型
      verdict: ○ 元を変えずに派生でき、型定義の重複を避けられる
  summary: 既存の型を変形して使い回す。実行時の値には影響しない。
tips:
  - Partialを引数型に使うときは、必須であるべきプロパティまで省略可能になっていないか確かめる
  - Pickは存在しないキーでエラーになるがOmitは素通りするので、Omit側は目視で確かめる
  - ユーティリティ型は型だけの変形なので、値側の既定値埋めは別途実装が要ることを確かめる
---

## 概要

TypeScriptのユーティリティ型は、既存の型から新しい型を導出するための組み込みジェネリック型。同じ形のインターフェースを何度も手書きする代わりに、既存の型を変形して使い回せる。

## 基礎文法

```typescript
interface FoundationsFrontmatter {
  name: string;
  category: string;
  subcategory: string;
  summary: string;
  masteryBadge?: string;
}

// 全プロパティを任意(optional)にする
type DraftFrontmatter = Partial<FoundationsFrontmatter>;

// 指定したプロパティだけを取り出す
type FrontmatterPreview = Pick<FoundationsFrontmatter, "name" | "summary">;

// 指定したプロパティだけを除外する
type FrontmatterWithoutBadge = Omit<FoundationsFrontmatter, "masteryBadge">;
```

- `Partial<T>`: 全プロパティを`?`付き(任意)にする
- `Required<T>`: 全プロパティから`?`を外す(必須にする)
- `Pick<T, K>`: `T`から指定したキー`K`だけを取り出した型を作る
- `Omit<T, K>`: `T`から指定したキー`K`を除いた型を作る

## つまずきやすい点

- `Pick`はキーが`keyof T`に制約されるため、元のプロパティ名が変わるとコンパイルエラーになる。一方`Omit`は存在しないキーを渡してもエラーにならず素通りするため、名前変更に追従し忘れると除きたかったプロパティが黙って残る。`Omit`側は目視確認が要る
- `Partial<T>`で全プロパティを任意にした型をそのまま関数の引数型として使うと、必須であるべきプロパティまで省略可能になってしまうことがある。本当に必要な範囲だけに`Partial`を使う
- ユーティリティ型はあくまで「型」の変形であり、実行時の値には一切影響しない。値側のデフォルト値埋めなどは別途実装が必要

## 実装例(コード)

```typescript
function updateEntry(id: string, patch: Partial<FoundationsFrontmatter>): void {
  // patchはFoundationsFrontmatterの一部だけを含んでいてよい
}

updateEntry("csharp-linq-basics", { masteryBadge: "done" });
```
