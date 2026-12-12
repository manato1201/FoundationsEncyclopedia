---
name: 配列の基礎
category: プログラミング言語
subcategory: Java
masteryBadge: done
summary: Javaの配列は固定長で、C#の配列と非常によく似た性質を持つ。可変長にはArrayListを使う。
operationSteps:
  - label: 固定長で宣言する
    note: new int[5]で要素数5、0で初期化される
  - label: 添字で代入する
    note: scores[0] = 100、添字は0始まり
  - label: lengthで要素数を知る
    note: フィールドなので括弧は付けない
  - label: 範囲外は実行時例外
    note: ArrayIndexOutOfBoundsExceptionになる
  - label: コピーはArraysを使う
    note: Arrays.copyOfで新しい配列を作る
visual:
  kind: trace
  language: java
  question: scores[5] に書こうとすると、どうなる?
  code: |-
    int[] scores = new int[5];
    scores[0] = 100;
    int length = scores.length;
    // scores[5] = 60; は例外
    int[] copy = Arrays.copyOf(scores, scores.length);
  vars:
    - id: scores
      label: scores
    - id: length
      label: length
    - id: copy
      label: copy
  panes:
    - vars
    - output
  steps:
    - short: 宣言
      line: 1
      set:
        scores: '[0, 0, 0, 0, 0]'
      verdict: 要素数5で固定され、全要素が0で初期化される
    - short: 代入
      line: 2
      set:
        scores: '[100, 0, 0, 0, 0]'
      verdict: 添字は0始まり。scores[0]に100が入る
    - short: length
      line: 3
      set:
        length: '5'
      verdict: ○ lengthはフィールドで5。length()と書くとコンパイルエラー
    - short: 範囲外
      line: 4
      output: (コメントを外した場合) ArrayIndexOutOfBoundsException
      verdict: × 添字5は範囲外。コメントを外すと実行時例外で止まり、後続の行には進まない
    - short: コピー
      line: 5
      set:
        copy: '[100, 0, 0, 0, 0]'
      verdict: ○ 例外の行はコメントのままなのでここへ進み、Arrays.copyOfで別配列にコピーできる。要素数を変えたいならArrayList
  summary: 配列は固定長で添字0始まり。lengthはフィールド、範囲外はArrayIndexOutOfBoundsException。
tips:
  - 要素数は、配列はlengthフィールド、Stringはlength()、ArrayListはsize()と分けて覚える
  - Object[]にString[]を入れる共変性は実行時例外の元なので、型をそろえて宣言するとよい
  - 要素数が後から増える見込みなら、最初からArrayListで書いて移し替えの手間を避ける
---

## 概要

Javaの配列は[C#の配列の基礎](/foundations/csharp-arrays-basics)と非常によく似ており、宣言時にサイズが固定される連続領域。参照型として扱われ、要素数を後から変更したい場合は[Collectionsフレームワーク](/foundations/java-collections-basics)の`ArrayList`を使うのが実務的。

## 基礎文法

```java
int[] scores = new int[5];         // 要素数5の配列(各要素は0で初期化される)
int[] fixedScores = {90, 80, 70};   // 初期値付き

scores[0] = 100;    // インデックスは0始まり
int length = scores.length; // 要素数の取得(メソッドではなくフィールド)
```

- `int[] arr`と`int arr[]`はどちらも有効な記法だが、前者(型の後に`[]`を付ける)がJavaの慣習として推奨される

## つまずきやすい点

- 配列の要素数は`scores.length`という「フィールド」であり、C#の`Length`(プロパティ)や、[ArrayListの`.size()`](/foundations/java-collections-basics)(メソッド)とは書き方が異なる。この3つを混同して`scores.length()`や`list.length`と書いてしまうコンパイルエラーは初学者に非常に多い
- 配列の範囲外アクセスは`ArrayIndexOutOfBoundsException`という実行時例外になる。C#の`IndexOutOfRangeException`と役割は同じだが、名前が異なるため、エラーメッセージを検索する際に注意が必要
- 配列は共変性(covariance、`Object[]`に`String[]`を代入できる)を持つが、この柔軟性が実行時エラーの原因になることがある。`Object[] objs = new String[3]; objs[0] = 42;`のようなコードは、コンパイルは通るが実行時に`ArrayStoreException`が発生する

## 実装例(コード)

```java
// 配列のコピーはArraysユーティリティクラスを使うのが一般的
int[] original = {1, 2, 3};
int[] copy = Arrays.copyOf(original, original.length);
```
