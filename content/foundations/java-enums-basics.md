---
name: enum(列挙型)
category: プログラミング言語
subcategory: Java
summary: 決まった選択肢の集合を型として表す。定数はそれぞれがインスタンスで、フィールドやメソッドも持てる。
operationSteps:
  - label: "定数を並べて宣言する"
    note: "enum Status { READY, RUNNING, DONE }"
  - label: "定数に値を持たせる"
    note: "コンストラクタでフィールドを初期化する"
  - label: "変数へ代入する"
    note: "定数そのものがインスタンスとして入る"
  - label: "名前と値を取り出す"
    note: "定数名とフィールドの両方が使える"
  - label: "valuesとvalueOfで変換する"
    note: "一覧取得・文字列からの復元・==比較"
visual:
  kind: trace
  language: java
  question: "Status.RUNNINGは、どんな値として扱われる?"
  panes: [vars, output]
  code: |-
    enum Status {
        READY("待機"), RUNNING("実行中"), DONE("完了");
        final String label;
        Status(String label) { this.label = label; }
    }
    Status s = Status.RUNNING;
    System.out.println(s + ":" + s.label);
    System.out.println(Status.values().length);
    System.out.println(Status.valueOf("DONE") == Status.DONE);
  vars:
    - { id: s, label: "s" }
    - { id: vals, label: "values()" }
  steps:
    - { line: 1, set: { s: "未代入" }, short: "宣言", verdict: "READY・RUNNING・DONEの3つだけが存在できる型になる" }
    - { line: 2, set: { s: "各定数がlabelを持つ" }, short: "値を持つ", verdict: "定数ごとにコンストラクタが呼ばれ、labelが初期化される" }
    - { line: 6, set: { s: "RUNNING" }, short: "代入", verdict: "変数sには定数RUNNINGそのもの(インスタンス)が入る" }
    - { line: 7, output: "RUNNING:実行中", short: "表示", verdict: "○ 名前とフィールドlabelの両方を取り出せる" }
    - { line: 9, set: { vals: "[READY, RUNNING, DONE]" }, output: "3\ntrue", short: "変換と比較", verdict: "○ values()で一覧、valueOfで文字列から戻せ、比較は==でよい" }
  summary: "enumの定数はインスタンス。値を持たせられ、==で比較でき、不正な選択肢が型で防げる。"
tips:
  - "ordinal()の数値を保存に使うと定数の追加で意味がずれる。名前か専用コードを使う"
  - "switchのcaseは定数名だけ書くのが基本。Status.READYの形はJava 21以降で使える"
  - "選択肢が増える可能性がある外部入力は、valueOfの例外を捕まえて扱う"
---

## 概要

`enum`は、取りうる値が決まった集合だけに限られる型。状態・曜日・方向のように「選択肢が固定されている」ものを、文字列や整数の定数ではなく型として表すことで、不正な値の混入をコンパイル時に防ぐ。

Javaのenum定数は、単なる名前ではなくインスタンスである。フィールドやメソッドを持たせられるため、定数ごとに表示名やコードを対応付ける用途にも向く。

## 基礎文法

```java
enum Status {
    READY("待機"), RUNNING("実行中"), DONE("完了");

    final String label;

    Status(String label) { // コンストラクタは暗黙にprivate
        this.label = label;
    }
}

Status s = Status.RUNNING;
System.out.println(s.label);            // 実行中
System.out.println(s.name());           // RUNNING
System.out.println(Status.values().length); // 3
System.out.println(Status.valueOf("DONE")); // DONE
```

## よくある誤解

- enumは整数の別名ではない。`Status.RUNNING == 1`のような比較は書けない
- 新しいインスタンスを`new Status(...)`で作ることはできない。存在するのは宣言した定数だけである

## つまずきやすい点

- `ordinal()`は宣言順の番号を返すが、定数を途中に追加すると番号がずれる。保存や通信には名前(`name()`)か専用のコード値を使う
- `valueOf`に存在しない文字列を渡すと`IllegalArgumentException`になる。外部入力では例外処理が要る
- `switch`でenumを分岐するとき、caseには通常`READY`のように定数名だけを書く(`Status.READY`の修飾形はJava 21以降)

## 実装例(コード)

```java
enum Status { READY, RUNNING, DONE }

public class Main {
    public static void main(String[] args) {
        Status s = Status.RUNNING;
        String msg = switch (s) {
            case READY -> "待機中";
            case RUNNING -> "実行中";
            case DONE -> "完了";
        };
        System.out.println(msg); // 実行中
        System.out.println(s == Status.RUNNING); // true
    }
}
```

## まとめ

enumは固定の選択肢を型にする仕組みで、定数は値を持てるインスタンス。比較は`==`、一覧は`values()`、文字列からの復元は`valueOf()`が基本。
