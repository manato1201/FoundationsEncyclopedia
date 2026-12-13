---
name: ジェネリクス
category: プログラミング言語
subcategory: Java
summary: List<String>のように型引数で要素の型を指定し、コンパイル時に型の誤りを検出する。実行時には型情報が消える(型消去)点が特徴。
operationSteps:
  - label: "生の型では何でも入る"
    note: "List に文字列も数値も混ざってしまう"
  - label: "型引数で要素型を指定する"
    note: "List<String> は文字列専用になる"
  - label: "誤った型はコンパイルエラーになる"
    note: "Integer を入れようとすると通らない"
  - label: "取り出し時のキャストが不要になる"
    note: "get の戻り値が String として扱える"
  - label: "型消去を意識する"
    note: "実行時には型引数の情報は残らない"
visual:
  kind: zones
  question: "生のListとList<String>では、誤りはいつ見つかる?"
  legend:
    - { key: str, label: "文字列", tone: green, mark: "文" }
    - { key: num, label: "数値・誤り", tone: pink, mark: "数" }
    - { key: rule, label: "型の約束", tone: blue, mark: "約" }
  zones:
    - { id: compile, label: "コンパイル時", note: "実行前の検査" }
    - { id: list, label: "Listの中身" }
    - { id: runtime, label: "実行時" }
  items:
    - { id: s, label: "\"abc\" String" }
    - { id: n, label: "123 Integer" }
    - { id: rule, label: "約束: Stringだけ" }
    - { id: err, label: "✗ コンパイルエラー" }
    - { id: get, label: "Stringとして取れる" }
    - { id: plain, label: "ただのList" }
  steps:
    - short: "混入"
      place: { s: list, n: list }
      state: { s: str, n: num }
      highlight: [s, n]
      verdict: "生のListには文字列も数値も混ざる。取り出すまで気づけない"
    - short: "指定"
      place: { rule: compile, n: null }
      state: { rule: rule }
      highlight: [rule]
      zoneFocus: [compile]
      verdict: "List<String>と宣言すると「Stringだけ」という約束が付く"
    - short: "誤り"
      place: { err: compile }
      state: { err: num }
      highlight: [err]
      verdict: "○ 123を入れようとすると、実行前(コンパイル時)に弾かれる"
    - short: "取り出し"
      place: { err: null, get: runtime }
      state: { get: str }
      highlight: [get, s]
      verdict: "getの戻り値はStringとして扱え、キャストが不要になる"
    - short: "型消去"
      place: { rule: null, get: null, s: runtime, plain: runtime }
      state: { plain: rule }
      highlight: [plain]
      zoneFocus: [runtime]
      verdict: "実行時には約束が消え、ただのListになる(型消去)。検査はコンパイル時だけ"
  summary: "ジェネリクスは型の誤りをコンパイル時に検出する。実行時には型引数が消えるため、instanceof List<String>のような判定は書けない。"
tips:
  - List<?> のワイルドカードは読み取り専用に近い。要素の追加は null 以外できない。
  - 型引数に int などのプリミティブ型は書けない。Integer などのラッパー型を使う。
  - new T() や instanceof T は型消去のため書けない。Class<T> を渡して代替する。
---

## 概要

ジェネリクス(generics)は、クラスやメソッドに型引数を持たせる仕組み。`List<String>`のように要素の型を宣言することで、誤った型の混入をコンパイル時に検出できる。

## 基礎文法

```java
import java.util.ArrayList;
import java.util.List;

List<String> names = new ArrayList<>();
names.add("Aki");
names.add("Ren");
// names.add(42); // コンパイルエラー

String first = names.get(0); // キャスト不要
```

- 自作クラスにも`class Box<T> { T value; }`のように型引数を付けられる
- `List<? extends Number>`のようなワイルドカードで、受け入れる型の範囲を指定できる
- ダイヤモンド演算子`<>`で右辺の型引数を省略できる

## つまずきやすい点

- 実行時には型引数が消える(型消去)ため、`instanceof List<String>`や`new T()`は書けない
- 型引数にはプリミティブ型を書けない。`List<Integer>`のようにラッパー型を使う
- 生の型(`List`だけ)を残すと型検査が効かなくなる。警告を放置しない

## 実装例(コード)

```java
class Box<T> {
    private T value;
    void set(T value) { this.value = value; }
    T get() { return value; }
}

Box<String> box = new Box<>();
box.set("hello");
String s = box.get();
```
