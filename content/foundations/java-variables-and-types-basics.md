---
name: 変数宣言と型の基礎
category: プログラミング言語
subcategory: Java
masteryBadge: done
summary: Javaは静的型付けで、プリミティブ型と参照型を明確に区別する。全ての変数は必ずどちらかに属する。
operationSteps:
  - label: "型を指定して宣言する"
    note: "例: int count = 0;"
  - label: "プリミティブ型と参照型を区別する"
    note: "int・double などの値と、オブジェクトへの参照がある"
  - label: "初期化してから使う"
    note: "ローカル変数は、初期化しないと使えない"
  - label: "型が合わない代入はエラー"
    note: "静的型付けで、コンパイル時に検出される"
  - label: "キャストで型を変える"
    note: "縮小変換(doubleからintなど)には明示のキャストが要り、小数は切り捨て"
visual:
  kind: compare
  question: intの100とStringの"Player"は、変数の中にどう入っている?
  columns:
    - id: prim
      label: プリミティブ型
      tag: int / double / boolean / char
      tone: blue
      units:
        count: 4
        cols: 4
        label: 変数の中身
    - id: ref
      label: 参照型
      tag: String / クラス
      tone: violet
      units:
        count: 4
        cols: 4
        label: 変数の中身(参照)
  steps:
    - short: 宣言
      cells:
        prim:
          lit: 1
          order: row
          text: int score = 100
        ref:
          lit: 1
          order: row
          text: String name = "Player"
      verdict: どちらも型を指定して宣言し、型はコンパイル時に確定する
    - short: 区別
      cells:
        prim:
          lit: 4
          order: all
          text: 値そのものを保持する
        ref:
          lit: 1
          order: row
          text: オブジェクトへの参照を保持する
          note: 実体は別の場所
      verdict: プリミティブは値、参照型は参照を持つ。Stringはクラスなので参照型
    - short: 初期化
      cells:
        prim:
          lit: 1
          order: row
          mark: poor
          text: 未初期化のローカル変数は使えない
        ref:
          lit: 1
          order: row
          mark: poor
          text: 参照型も初期化が要る
      verdict: × ローカル変数は初期化しないとコンパイルエラーになる
    - short: 型不一致
      cells:
        prim:
          lit: 1
          order: row
          mark: poor
          text: intに文字列は入らない
        ref:
          lit: 1
          order: row
          mark: poor
          text: '==は参照の比較になる'
          note: 内容はequalsで比べる
      verdict: 型が合わない代入はコンパイル時に検出される。Stringの内容比較はequals
    - short: キャスト
      cells:
        prim:
          lit: 2
          order: row
          text: doubleからintへは明示キャスト
          note: 小数部分は切り捨て
        ref:
          lit: 2
          order: row
          text: intはIntegerへ自動変換される
          note: オートボクシング
      verdict: ○ 縮小変換には明示のキャストが要る。varは型推論で動的型ではない
  summary:
    title: 値か、参照か
    columns:
      - プリミティブ型
      - 参照型
    rows:
      - label: 中身
        cells:
          - 値そのもの
          - オブジェクトへの参照
      - label: 例
        cells:
          - int, double, boolean, char
          - String, 自作クラス
      - label: 比較
        cells:
          - '==で値'
          - String等は内容をequals(既定は同一性)
tips:
  - Stringの比較で==を見つけたら、内容を比べたい場面でないか確かめてequalsに直す
  - 大量のループでIntegerなどラッパークラスを使うと変換コストが出るので、intで済むか見直す
  - varで書くときは、右辺から型が読み取れる場合に限ると読み手が迷わない
---

## 概要

Javaは[C#](/foundations/csharp-variables-and-types-basics)と同じ静的型付け言語で、変数は宣言時に型が確定する。Javaの型は「プリミティブ型」(`int`、`boolean`等、値そのものを保持する)と「参照型」(クラスのインスタンスへの参照を保持する)に明確に分かれており、この区別がJavaの設計の随所に影響している。

## 基礎文法

```java
int score = 100;          // プリミティブ型
double health = 99.5;
boolean isActive = true;
char grade = 'A';

String name = "Player";    // 参照型(Stringはプリミティブではなくクラス)

final int MAX_HP = 100;     // 再代入不可(C#のconstに近い)

var count = 10;              // 型推論(Java 10以降)。varは動的型ではない
```

## つまずきやすい点

- `String`は見た目こそプリミティブのように使えるが、実際には参照型(クラス)。`==`でStringを比較すると、内容ではなく参照(同一オブジェクトかどうか)を比較してしまうことがあり、内容を比較したい場合は`.equals()`を使う必要がある
- プリミティブ型には対応する「ラッパークラス」(`int`に対する`Integer`等)が存在し、[Collectionsフレームワーク](/foundations/java-collections-basics)のようにプリミティブを直接扱えない場面で自動的に変換される(オートボクシング)。この変換にはわずかなコストがあり、大量のループの中で意識せず発生すると性能に影響することがある
- Javaには「符号なし整数型」が(一部を除き)標準では存在しない。C++やC#の`unsigned int`に慣れていると、Javaで負にならない値を扱いたい場合の対処法(`Integer.toUnsignedLong`等)に戸惑うことがある

## 実装例(コード)

```java
// Stringの==比較の罠と正しい比較方法
String a = new String("hello");
String b = new String("hello");
System.out.println(a == b);        // false (別オブジェクト)
System.out.println(a.equals(b));   // true (内容は同じ)
```
