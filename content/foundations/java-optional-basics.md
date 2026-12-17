---
name: Optionalによる「無いかもしれない値」
category: プログラミング言語
subcategory: Java
summary: 値があるか無いかを型で表し、nullチェック漏れを減らす。主にメソッドの戻り値で使い、mapやorElseでつなぐ。
operationSteps:
  - label: "無い場合が来る"
    note: "素の参照ではnullが返ってくる"
  - label: "Optionalで包む"
    note: "of・ofNullable・emptyで作る"
  - label: "mapで変換する"
    note: "値があるときだけ関数が適用される"
  - label: "orElseで既定値を使う"
    note: "無いときの代わりを指定する"
  - label: "getを使わず表示する"
    note: "空でも例外にならず、isPresentはfalseになる"
visual:
  kind: trace
  language: java
  question: "名前が無いとき、mapとorElseを通すと何が表示される?"
  panes: [vars, output]
  code: |-
    String found = null;
    Optional<String> name = Optional.ofNullable(found);
    Optional<Integer> len = name.map(String::length);
    String display = name.orElse("名無し");
    System.out.println(display);
    System.out.println(len.isPresent());
  vars:
    - { id: found, label: "found" }
    - { id: name, label: "name" }
    - { id: len, label: "len" }
    - { id: display, label: "display" }
  steps:
    - { line: 1, set: { found: "null" }, short: "nullが来る", verdict: "検索結果が無い場合、素のStringではnullが返ってくる" }
    - { line: 2, set: { name: "Optional.empty" }, short: "包む", verdict: "ofNullableはnullを空のOptionalに変える。ofはnullで例外" }
    - { line: 3, set: { len: "Optional.empty" }, short: "map", verdict: "○ 値が無いのでlengthは呼ばれず、空のまま伝わる" }
    - { line: 4, set: { display: "\"名無し\"" }, short: "orElse", verdict: "○ 無いときの代わりとして「名無し」が取り出される" }
    - { line: 6, output: "名無し\nfalse", short: "表示", verdict: "get()を呼ばずに済むので、空でも例外にならない" }
  summary: "Optionalは「無いかもしれない」を戻り値の型に書く仕組み。mapとorElseで、無い場合の行き先を先に決める。"
tips:
  - "orElseの引数は常時評価される。重い既定値の生成はorElseGetで遅らせる"
  - "Optionalをフィールドや引数の型にするのは推奨されない。主に戻り値で使う"
  - "isPresentとgetの組み合わせはnullチェックの書き換えにすぎない。mapでつなぐ"
---

## 概要

`Optional<T>`は、「値があるかもしれないし、無いかもしれない」ことを型で表すクラス。メソッドの戻り値に使うことで、呼び出し側に「無い場合」の処理を意識させ、`NullPointerException`の原因になるnullチェック漏れを減らす。

## 基礎文法

```java
import java.util.Optional;

Optional<String> a = Optional.of("Aoi");       // nullを渡すと例外
Optional<String> b = Optional.ofNullable(null); // 空のOptionalになる
Optional<String> c = Optional.empty();          // 明示的に空

String display = b.orElse("名無し");            // 無ければ既定値
Optional<Integer> len = a.map(String::length);  // あれば変換、無ければ空のまま
a.ifPresent(name -> System.out.println(name));  // あれば実行
```

- `map`: 値があるときだけ関数を適用し、結果をOptionalで包み直す
- `filter`: 条件を満たさなければ空にする
- `orElse` / `orElseGet`: 無いときの既定値を返す。`orElseGet`は必要になるまで生成を遅らせる
- `orElseThrow`: 無ければ例外を投げる

## よくある誤解

- Optional自体がnullになることは避ける。空を表すときは`Optional.empty()`を返し、Optional型の変数にnullを入れない
- `get()`で取り出すだけなら、nullチェックを書き換えただけになる。`map`や`orElse`でつなぐのが本来の使い方

## つまずきやすい点

- 空のOptionalに`get()`を呼ぶと`NoSuchElementException`になる
- `orElse(重い処理())`は、値がある場合でも引数が評価されてしまう。遅らせたい場合は`orElseGet(() -> 重い処理())`
- フィールドやメソッド引数の型にOptionalを使うのは一般に推奨されない。主に「戻り値が無いかもしれない」場面の道具である

## 実装例(コード)

```java
import java.util.Optional;

public class Main {
    static Optional<String> findName(int id) {
        return id == 1 ? Optional.of("Aoi") : Optional.empty();
    }

    public static void main(String[] args) {
        String msg = findName(2)
            .map(name -> "こんにちは、" + name + "さん")
            .orElse("こんにちは、ゲストさん");
        System.out.println(msg); // こんにちは、ゲストさん
    }
}
```

## まとめ

Optionalは「無いかもしれない」を型に書く仕組みで、主戦場はメソッドの戻り値。`map`で変換をつなぎ、`orElse`系で無い場合の行き先を決める。
