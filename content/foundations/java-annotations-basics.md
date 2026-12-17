---
name: アノテーション
category: プログラミング言語
subcategory: Java
summary: コードに@でメタデータを付ける仕組み。コンパイラの検査や、フレームワーク・実行時の読み取りに使われる。
operationSteps:
  - label: "@で注釈を付ける"
    note: "クラス・メソッド・フィールドなどに付ける"
  - label: "コンパイラが検査する"
    note: "@Overrideは上書きになっていなければエラー"
  - label: "保持期間を決める"
    note: "SOURCE・CLASS・RUNTIMEの3段階"
  - label: "自作アノテーションを定義する"
    note: "@interfaceで宣言する"
  - label: "読み取る側が処理する"
    note: "実行時に読むにはRUNTIME保持が要る"
visual:
  kind: zones
  question: "付けたアノテーションは、いつまで残って誰が読む?"
  legend:
    - { key: source, label: "ソースだけ", tone: gray, mark: "源" }
    - { key: compile, label: "コンパイル検査", tone: blue, mark: "検" }
    - { key: runtime, label: "実行時に読める", tone: green, mark: "実" }
  zones:
    - { id: src, label: "ソースコード", note: ".java" }
    - { id: cls, label: "クラスファイル", note: ".class" }
    - { id: run, label: "実行時", note: "リフレクション" }
  items:
    - { id: override, label: "@Override" }
    - { id: deprecated, label: "@Deprecated" }
    - { id: custom, label: "@Tag(RUNTIME)" }
  steps:
    - { place: { override: src, deprecated: src, custom: src }, state: { override: source, deprecated: source, custom: source }, verdict: "3つのアノテーションをソースに付けた状態から始める" }
    - { place: { override: src }, state: { override: compile }, highlight: [override], verdict: "○ @Overrideはコンパイラが検査し、上書きでなければエラーになる" }
    - { place: { deprecated: cls, custom: cls, override: null }, state: { deprecated: runtime, custom: runtime }, verdict: "SOURCE保持の@Overrideはクラスファイルに残らない。@Deprecatedと@TagはRUNTIME保持" }
    - { place: { custom: run }, state: { custom: runtime }, highlight: [custom], verdict: "自作アノテーションは@interfaceで定義し、@Retention(RUNTIME)なら実行時まで残る" }
    - { place: { deprecated: run }, state: { deprecated: runtime }, verdict: "○ @DeprecatedもRUNTIME保持で実行時に読める。読む側がいて初めて意味を持つ" }
  summary: "アノテーションは付けるだけでは何もしない。コンパイラやフレームワークなど、読む側が処理して初めて効く。"
tips:
  - "実行時に読みたいアノテーションは@Retention(RetentionPolicy.RUNTIME)が必須"
  - "@Overrideは付け忘れても動くが、付けると上書きミスをコンパイル時に捕まえられる"
  - "付けられる場所は@Targetで制限できる。想定外の場所への付与を防げる"
---

## 概要

アノテーションは、クラス・メソッド・フィールドなどに`@名前`の形でメタデータ(コードについての情報)を付ける仕組み。付けるだけではプログラムの動作は変わらず、コンパイラ・フレームワーク・ツールなど「読む側」が解釈して初めて意味を持つ。

## 基礎文法

```java
public class Child extends Parent {
    @Override // 親のメソッドを上書きしていることをコンパイラが検査する
    public String greet() {
        return "hello";
    }

    @Deprecated // 非推奨であることを示す。使う側に警告が出る
    public void oldMethod() {
    }
}
```

自作する場合は`@interface`で宣言し、保持期間(`@Retention`)と付けられる場所(`@Target`)を指定する。

```java
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Retention(RetentionPolicy.RUNTIME) // 実行時まで残す
@Target(ElementType.METHOD)         // メソッドにだけ付けられる
@interface Tag {
    String value();
}
```

## よくある誤解

- アノテーション自体が処理を実行するわけではない。フレームワークが読み取って処理を組み立てる、という分担である
- 保持期間には`SOURCE`(ソースだけ)・`CLASS`(クラスファイルまで)・`RUNTIME`(実行時まで)の3段階があり、既定は`CLASS`である

## つまずきやすい点

- 実行時にリフレクションで読みたいのに`@Retention(RUNTIME)`を付け忘れると、読み取れずに「付いていない」ように見える
- `@Override`は省略可能だが、付けると「上書きのつもりが別メソッドになっていた」ミスをコンパイルエラーにできる
- アノテーションの要素に使える型は、プリミティブ・`String`・`Class`・enum・他のアノテーションと、それらの配列に限られる

## 実装例(コード)

```java
// 上の@Tag定義と同じファイル(または同じパッケージ)に置く
import java.lang.reflect.Method;

public class Main {
    @Tag("important")
    static void run() {
    }

    public static void main(String[] args) throws Exception {
        Method m = Main.class.getDeclaredMethod("run");
        Tag tag = m.getAnnotation(Tag.class); // RUNTIME保持なので読める
        System.out.println(tag.value()); // important
    }
}
```

## まとめ

アノテーションはコードへの注釈で、効くかどうかは読む側次第。`@Override`のようなコンパイラ検査と、RUNTIME保持して実行時に読む使い方の2つが柱。
