---
name: interfaceとtypeの違い
category: プログラミング言語
subcategory: TypeScript
summary: オブジェクトの形を定義する2つの方法。多くの場合置き換え可能だが、いくつかの機能差がある。
operationSteps:
  - label: "オブジェクトの形を定義する"
    note: "interface と type の、どちらでも書ける"
  - label: "interfaceは宣言のマージができる"
    note: "同じ名前を、複数回宣言すると、結合される"
  - label: "typeはユニオンなどを表せる"
    note: "ユニオン型や、タプルなど、幅広い型に使える"
  - label: "拡張のしかたが違う"
    note: "interface は extends、type は &(交差型)"
  - label: "使い分ける"
    note: "オブジェクトの形は interface、それ以外は type、と決めるチームも多い"
visual:
  kind: compare
  question: interfaceとtypeは、どこで差が出る?
  columns:
    - id: iface
      label: interface
      tag: IFACE
      tone: blue
      units:
        count: 4
        cols: 2
    - id: type
      label: type
      tag: TYPE
      tone: amber
      units:
        count: 4
        cols: 2
  steps:
    - short: 形を定義
      cells:
        iface:
          lit: 2
          text: name・categoryを持つ形
        type:
          lit: 2
          text: 同じ形を書ける
      verdict: オブジェクトの形はどちらでもほぼ同じに書ける
    - short: マージ
      cells:
        iface:
          lit: 3
          text: 同名宣言でsummaryが足される
          mark: good
        type:
          lit: 2
          text: 同名の再宣言はできない
          mark: poor
      verdict: ○ interfaceは同名で複数回宣言すると自動で結合される
    - short: ユニオン
      cells:
        iface:
          lit: 2
          text: ユニオンは書けない
          mark: poor
        type:
          lit: 4
          text: '"done"|"review"が書ける'
          mark: good
      verdict: ○ ユニオンやタプルなど幅広い型はtypeで表す
    - short: 拡張
      cells:
        iface:
          lit: 3
          text: extendsで拡張
        type:
          lit: 3
          text: '&(交差型)で拡張'
      verdict: 拡張の書き方は違うが、どちらでも形を足せる
    - short: 使い分け
      cells:
        iface:
          lit: 4
          text: オブジェクトの形に
          mark: good
        type:
          lit: 4
          text: それ以外に
          mark: good
      verdict: ○ 形はinterface、それ以外はtypeと決めると一貫性が保てる
  summary: 差は宣言のマージと表せる型の幅。チームで使い分けを決めるのが実務的。
tips:
  - プロジェクト内で混在して迷ったら、オブジェクトの形はinterface、それ以外はtypeという決め方に寄せるとよい
  - ライブラリの型を利用側で拡張したい場面では、宣言のマージができるinterfaceかどうかを確かめる
  - ユニオン型やタプルを表す必要が出たら、interfaceに寄せずtypeで書く形に切り替えるとよい
---

## 概要

TypeScriptでオブジェクトの形を定義する方法には`interface`と`type`(型エイリアス)の2種類がある。単純なオブジェクト型の定義では見た目も挙動もほぼ同じだが、細かい機能差がいくつか存在する。

## 基礎文法

```typescript
interface FoundationsFrontmatterI {
  name: string;
  category: string;
}

type FoundationsFrontmatterT = {
  name: string;
  category: string;
};

// interfaceは同名の再宣言でマージされる(宣言のマージ)
interface FoundationsFrontmatterI {
  summary: string; // 上のinterfaceに追加される
}
```

- `interface`は同名で複数回宣言すると自動的にマージされる
- `type`はユニオン型(`"a" | "b"`)やプリミティブ型のエイリアスなど、`interface`では表現できない形も定義できる

## つまずきやすい点

- `type`はユニオン型・タプル型・条件型など柔軟な表現ができる一方、`interface`は宣言のマージができるため「後からプロパティを拡張する」設計(ライブラリの型定義を利用側が拡張する等)に向く。どちらが優れているというより用途が異なる
- クラスが実装すべき「契約」を表す場合は`interface`が伝統的に使われてきたが、`type`でも`implements`できるため、この点だけでは決定打にならない
- プロジェクト内で`interface`と`type`が無秩序に混在すると、レビュー時の一貫性チェックのコストが上がる。多くのスタイルガイド(Next.js公式サンプル含む)は「オブジェクトの形はinterface、それ以外(ユニオン等)はtype」のように使い分けを決めている

## 実装例(コード)

```typescript
// ユニオン型はtypeでしか書けない
type MasteryBadge = "done" | "review" | "next" | "advanced";

// オブジェクトの形はinterfaceでもtypeでも書ける
interface ContentFrontmatterBase {
  name: string;
  category: string;
  subcategory: string;
  summary: string;
}
```
