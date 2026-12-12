---
name: Stream APIの基礎
category: プログラミング言語
subcategory: Java
summary: コレクションに対するフィルタ・変換・集計を宣言的に書けるJava 8以降の機能。C#のLINQに近い発想。
operationSteps:
  - label: コレクションからStreamを作る
    menuPath: ".stream()"
  - label: filterで絞り込む
    note: 条件に合う要素だけを残す(中間操作、まだ実行されない)
  - label: mapで変換する
    note: 各要素を別の形に変換する(中間操作、まだ実行されない)
  - label: collectで結果を確定させる
    note: 終端操作が呼ばれた時点で、初めて中間操作がまとめて実行される
visual:
  kind: zones
  question: filterとmapを書いた時点で、処理はもう動いている?
  legend:
    - key: src
      label: 元の要素
      tone: gray
      mark: 元
    - key: kept
      label: 条件に合う(予定)
      tone: green
      mark: ○
    - key: dropped
      label: 条件に合わない(予定)
      tone: pink
      mark: ×
    - key: converted
      label: 変換予定
      tone: cyan
      mark: 変
  zones:
    - id: list
      label: names(List)
      note: Alice, Bob, Charlie, Dave
    - id: pipe
      label: Stream(中間操作)
      note: filter → map。遅延評価
    - id: result
      label: result(List)
      note: collectで確定
  items:
    - id: alice
      label: Alice
    - id: bob
      label: Bob
    - id: charlie
      label: Charlie
    - id: dave
      label: Dave
  steps:
    - short: Streamを作る
      place:
        alice: list
        bob: list
        charlie: list
        dave: list
      state:
        alice: src
        bob: src
        charlie: src
        dave: src
      zoneFocus:
        - list
      verdict: names.stream()で4要素のStreamを作る。まだ何も処理されない
    - short: filter
      place:
        alice: pipe
        charlie: pipe
        dave: pipe
        bob: null
      state:
        alice: kept
        charlie: kept
        dave: kept
        bob: dropped
      zoneFocus:
        - pipe
      verdict: 図は予定のプレビュー。長さ3超が残りBobは外れるはずだが、実行はまだ先
    - short: map
      state:
        alice: converted
        charlie: converted
        dave: converted
      highlight:
        - alice
        - charlie
        - dave
      zoneFocus:
        - pipe
      verdict: toUpperCaseで大文字化する指定を積むだけ。変換はまだ行われていない
    - short: collect
      place:
        alice: result
        charlie: result
        dave: result
      zoneFocus:
        - result
      verdict: ○ collectで初めて実行され、ALICE・CHARLIE・DAVEのListが確定する。Streamは再利用不可
  summary: filterとmapは遅延評価で、collectなどの終端操作で初めて実行される。Streamは一度きり。
tips:
  - 処理が走らないと感じたら、collectなど終端操作を書き忘れていないかまず確かめる
  - 同じStreamを2回使いたくなったら、元のListからstream()を呼び直して作り直す
  - parallelStreamは要素数が少ない場合や副作用がある場合は遅くなりうるので、測ってから使う
---

## 概要

Stream APIは、コレクションの要素に対する一連の操作(絞り込み・変換・集計)を、for文を使わず宣言的なメソッドチェーンとして書ける機能。[C#のLINQ](/foundations/csharp-linq-basics)と発想は近いが、Streamは一度しか使えない(消費型)という違いがある。

## 基礎文法

```java
List<String> names = List.of("Alice", "Bob", "Charlie", "Dave");

List<String> result = names.stream()
    .filter(name -> name.length() > 3) // 絞り込み
    .map(String::toUpperCase)          // 変換
    .sorted()                          // 並び替え
    .collect(Collectors.toList());     // Listとして収集
```

- `filter`: 条件に合う要素だけを残す
- `map`: 各要素を別の形に変換する
- `collect`: Stream操作の結果を`List`/`Set`/`Map`等に集約する

## つまずきやすい点

- Streamは一度`collect`や`forEach`などの終端操作を行うと消費され、再利用できない。同じStreamに対して2回操作しようとすると`IllegalStateException`が発生する
- `filter`や`map`のような中間操作は遅延評価される。終端操作が呼ばれるまで実際には何も実行されないため、「Streamを組み立てた時点で処理が走るはず」という思い込みでデバッグに詰まることがある(Pythonのジェネレータの遅延評価と同じ発想)
- 並列Stream(`parallelStream()`)は簡単に並列処理を書けるように見えるが、要素数が少ない場合や、操作の中に副作用(共有状態への書き込み)がある場合は、逐次処理より遅くなったり、データ競合を起こしたりすることがある

## 実装例(コード)

```java
// 集計の例: 名前の合計文字数を求める
int totalLength = names.stream()
    .mapToInt(String::length)
    .sum();
```
