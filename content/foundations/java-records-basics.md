---
name: レコード
category: プログラミング言語
subcategory: Java
summary: Java 16で正式化されたrecordは、値の保持に特化した不変クラスを1行で定義する。コンストラクタ・アクセサ・equals・hashCode・toStringが自動生成される。
operationSteps:
  - label: "値だけを持つクラスが欲しい"
    note: "座標のような単純なデータの入れ物"
  - label: "recordで1行定義する"
    note: "record Point(int x, int y) と書く"
  - label: "アクセサで読み取る"
    note: "p.x() のようにメソッド形式で読む"
  - label: "equalsが値で比較される"
    note: "同じ座標同士は等しいと判定される"
  - label: "不変であることを確認する"
    note: "フィールドは final で書き換えられない"
visual:
  kind: zones
  question: "record は、何を自動で作ってくれる?"
  arrows: false
  legend:
    - { key: write, label: "自分で書く", tone: blue, mark: "書" }
    - { key: auto, label: "自動生成", tone: green, mark: "自" }
    - { key: fixed, label: "不変(final)", tone: amber, mark: "固" }
  zones:
    - { id: mine, label: "自分で書くのは1行", note: "定義だけ" }
    - { id: gen, label: "自動生成されるもの", note: "書かなくてよい" }
    - { id: use, label: "使う側", note: "値として扱う" }
  items:
    - { id: def, label: "record Point(int x, int y)" }
    - { id: ctor, label: "コンストラクタ" }
    - { id: ax, label: "x() アクセサ" }
    - { id: ay, label: "y() アクセサ" }
    - { id: eq, label: "equals(値で比較)" }
    - { id: hash, label: "hashCode" }
    - { id: str, label: "toString" }
    - { id: p, label: "p = (3, 4)" }
  steps:
    - short: "入れ物"
      place: { def: mine, ctor: null, ax: null, ay: null, eq: null, hash: null, str: null, p: null }
      state: { def: write }
      verdict: "座標のような値の入れ物には、定型コードが大量に必要だった"
    - short: "定義"
      place: { ctor: gen, ax: gen, ay: gen, eq: gen, hash: gen, str: gen }
      state: { ctor: auto, ax: auto, ay: auto, eq: auto, hash: auto, str: auto }
      highlight: [def]
      callout: { value: "1行→6つ", label: "自動生成の数" }
      verdict: "recordの1行(Java 16以降)から、右の6つが自動生成される"
    - short: "読取"
      place: { p: use }
      highlight: [ax, ay, p]
      callout: { value: "3 4", label: "p.x() p.y()" }
      verdict: "p.x()・p.y() のアクセサで読み取る。フィールド直接ではない"
    - short: "比較"
      highlight: [eq, hash]
      callout: { value: "true", label: "同じ座標同士" }
      verdict: "equals は値で比較され、同じ座標同士は true になる"
    - short: "不変"
      state: { p: fixed }
      highlight: [str, p]
      verdict: "○ toString も自動生成。フィールドは final で書き換えられない"
  summary: "record は値の保持専用の不変クラス。コンストラクタ・アクセサ・equals・hashCode・toString が自動生成される。"
tips:
  - 検証を入れたいときはコンパクトコンストラクタに条件を書き、不正な値を弾く。
  - アクセサは getX() ではなく x() 形式。既存の Bean 規約とは異なる点に注意する。
  - 可変な状態や継承が必要なクラスには使えない。値の入れ物に限定して使う。
---

## 概要

レコード(record)はJava 16で正式化された、値の保持に特化した不変クラスの記法。ヘッダーにコンポーネントを並べるだけで、コンストラクタ・アクセサ・`equals`・`hashCode`・`toString`が自動生成される。

## 基礎文法

```java
record Point(int x, int y) {}

Point p = new Point(3, 4);
System.out.println(p.x() + " " + p.y());      // 3 4
System.out.println(p.equals(new Point(3, 4))); // true
System.out.println(p);                          // Point[x=3, y=4]
```

- フィールドは`private final`になり、書き換えられない
- コンパクトコンストラクタで引数の検証ができる
- メソッドや静的フィールドは追加できるが、インスタンスフィールドは追加できない

## つまずきやすい点

- アクセサは`getX()`ではなく`x()`形式。JavaBeans規約を前提とするライブラリでは注意が要る
- 他のクラスを継承できない(暗黙に`java.lang.Record`を継承する)
- コンポーネントが参照型の場合、中身の可変性までは守られない

## 実装例(コード)

```java
record Range(int min, int max) {
    Range {
        if (min > max) {
            throw new IllegalArgumentException("min > max");
        }
    }
}
```
