---
name: ラムダ式
category: プログラミング言語
subcategory: Java
summary: ラムダ式は関数型インターフェースの実装を短く書く記法。ComparatorやStreamの操作など、振る舞いを引数として渡す場面で使う。
operationSteps:
  - label: "並べ替えの基準を渡したい"
    note: "文字列を長さ順に並べたい"
  - label: "匿名クラスでは冗長になる"
    note: "Comparator の実装を丸ごと書く必要がある"
  - label: "ラムダ式で短く書く"
    note: "(a, b) -> a.length() - b.length() と書ける"
  - label: "sortに渡して実行する"
    note: "比較のたびにラムダ式が呼ばれる"
  - label: "メソッド参照でさらに短くする"
    note: "既存メソッドを :: で渡せる"
visual:
  kind: bars
  question: "ラムダ式は、何を短く書いている?"
  approx: "行数は書き方の模式"
  bars:
    - { id: anon, label: "匿名クラス", tone: amber }
    - { id: lambda, label: "ラムダ式", tone: green }
    - { id: ref, label: "メソッド参照", tone: cyan }
  max: 6
  unit: "行"
  scaleLabel: "比較の基準を書く行数（短いほどよい）"
  steps:
    - short: "基準"
      values: { anon: 0, lambda: 0, ref: 0 }
      labels: { anon: "—", lambda: "—", ref: "—" }
      callout: { value: "[bb, a, ccc]", label: "長さ順に並べ替えたい" }
      verdict: "文字列を長さ順に並べる基準を、sortに渡したい"
    - short: "匿名クラス"
      values: { anon: 6 }
      labels: { anon: "約6行" }
      focus: [anon]
      verdict: "従来はComparatorを実装する匿名クラスを丸ごと書いていた"
    - short: "ラムダ"
      values: { lambda: 1 }
      labels: { lambda: "1行" }
      focus: [lambda]
      verdict: "(a, b) -> a.length() - b.length() の1行が比較の振る舞いそのもの"
    - short: "実行"
      focus: [lambda]
      callout: { value: "[a, bb, ccc]", label: "長さ順の結果" }
      verdict: "sortが比較のたびにラムダ式を呼び、長さ順に並ぶ"
    - short: "参照"
      values: { ref: 1 }
      labels: { ref: "1行" }
      focus: [ref]
      callout: { value: "String::length", label: "メソッド参照" }
      verdict: "○ 既存メソッドは Comparator.comparingInt(String::length) とも書ける"
  summary: "ラムダ式は関数型インターフェースの実装を短く書く記法。振る舞いを引数として渡せるようになる。"
tips:
  - ラムダ式が捕まえるローカル変数は実質的finalでなければならない。再代入するとエラーになる。
  - 型が推論できない場合は (String a, String b) のように引数の型を明示する。
  - 既存メソッドをそのまま渡すだけなら、メソッド参照 :: の方が意図が読み取りやすい。
---

## 概要

ラムダ式(lambda expression)は、抽象メソッドを1つだけ持つ関数型インターフェースの実装を短く書く記法。Java 8で導入され、並べ替えの基準やStreamの操作など、振る舞いを引数として渡す場面で使う。

## 基礎文法

```java
import java.util.ArrayList;
import java.util.List;

List<String> names = new ArrayList<>(List.of("bb", "a", "ccc"));
names.sort((a, b) -> a.length() - b.length());
System.out.println(names); // [a, bb, ccc]
```

- 書式は`(引数) -> 式`または`(引数) -> { 文 }`
- `Comparator`・`Runnable`・`Function`などが代表的な関数型インターフェース
- `String::length`のようなメソッド参照で、既存メソッドをそのまま渡せる

## つまずきやすい点

- ラムダ式から参照するローカル変数は、実質的final(再代入されない)でなければならない
- 渡す先の型が決まらないとラムダ式は書けない。`var f = (a) -> a;`のような宣言はできない
- 長い処理をラムダ式に詰め込むと読みにくい。名前のあるメソッドに切り出す

## 実装例(コード)

```java
import java.util.Comparator;
import java.util.List;

List<String> names = List.of("bb", "a", "ccc");
List<String> sorted = names.stream()
    .sorted(Comparator.comparingInt(String::length))
    .toList();
System.out.println(sorted); // [a, bb, ccc]
```
