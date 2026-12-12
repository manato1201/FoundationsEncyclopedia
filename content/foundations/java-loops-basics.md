---
name: for/whileループの基礎
category: プログラミング言語
subcategory: Java
masteryBadge: done
summary: JavaはC#と同様、for/while/do-while/拡張for(foreach相当)の4種類のループ構文を持つ。
operationSteps:
  - label: "ループの種類を選ぶ"
    note: "for・while・do-while・拡張forから選ぶ"
  - label: "条件を確認する"
    note: "条件が真のあいだ、繰り返す"
  - label: "本体を実行する"
    note: "処理を行う"
  - label: "値を更新する"
    note: "カウンターを進める"
  - label: "breakとcontinueで制御する"
    note: "抜ける、次の回へ進む"
visual:
  kind: trace
  language: java
  question: i < 5 のforは、何回回って何が出力される?
  code: |-
    for (int i = 0; i < 5; i++) {
        if (i == 2) continue;
        if (i == 4) break;
        System.out.println(i);
    }
    List<Integer> scores = List.of(90, 80, 70);
    for (int score : scores) {
        System.out.println(score);
    }
  vars:
    - id: i
      label: i
    - id: cond
      label: i < 5
    - id: score
      label: score
  panes:
    - vars
    - output
  steps:
    - short: 種類を選ぶ
      line: 1
      set:
        i: '0'
      verdict: 回数が決まるならfor、要素を順に見るなら拡張forを選ぶ
    - short: 条件
      line: 1
      set:
        cond: 0 < 5 は true
      verdict: 条件が真のあいだ本体を繰り返す
    - short: 本体
      line: 4
      output: '0'
      verdict: i=0で0を出力する
    - short: 更新
      line: 1
      set:
        i: '2'
        cond: 2 < 5 は true
      output: '1'
      verdict: i++で進み、i=1で1を出力して次はi=2
    - short: breakとcontinue
      line: 3
      set:
        i: '4'
        score: 90 → 80 → 70
      output: |-
        3
        90
        80
        70
      verdict: ○ 本体は5回入り、i=2はcontinue、i=4でbreak。出力は0,1,3。拡張forは90,80,70を順に出す
  summary: forは初期化・条件・更新で回り、continueは次の回へ、breakは脱出。拡張forは要素を順に処理する。
tips:
  - 拡張forの走査中に要素を増減すると例外になるので、削除はIteratorのremoveで行う
  - 多重ループを一気に抜けたいときは、フラグ変数よりラベル付きbreakの方が読みやすい
  - forの初期化や更新に式を詰め込みすぎたら、whileに書き直して条件を1か所に集めるとよい
---

## 概要

Javaのループ構文は[C#のfor/whileループの基礎](/foundations/csharp-loops-basics)と非常によく似ており、伝統的な`for`・`while`・`do-while`に加え、コレクションを簡潔に走査できる「拡張for文」(C#の`foreach`に相当)を持つ。

## 基礎文法

```java
// 伝統的なfor
for (int i = 0; i < 5; i++) {
    System.out.println(i);
}

// while
int hp = 100;
while (hp > 0) {
    hp -= 10;
}

// do-while: 本体を必ず1回は実行する
int input;
do {
    input = readInput();
} while (input != -1);

// 拡張for文(for-each): コレクションの各要素を順に処理する
List<Integer> scores = List.of(90, 80, 70);
for (int score : scores) {
    System.out.println(score);
}
```

## つまずきやすい点

- 拡張for文でコレクションを走査しながら、そのコレクションに要素を追加・削除しようとすると`ConcurrentModificationException`が発生する。これは[Collectionsフレームワークの基礎](/foundations/java-collections-basics)で触れた`Iterator`の`remove()`メソッドを使うことで安全に回避できる
- ラベル付き`break`(`outer: for (...) { for (...) { break outer; } }`)を使うと、多重ループから一気に抜けられる。この構文を知らないと、フラグ変数を使った冗長な脱出処理を書いてしまいがちになる
- Javaの`for`文の3つの部分(初期化、条件、更新)には、カンマ区切りで複数の式を書ける(`for (int i = 0, j = 10; i < j; i++, j--)`)。あまり多用すると可読性が落ちるため、複雑になる場合は`while`文に書き直す方が読みやすいことが多い

## 実装例(コード)

```java
// ラベル付きbreakで多重ループから一気に抜ける例
outer:
for (int i = 0; i < 5; i++) {
    for (int j = 0; j < 5; j++) {
        if (i * j > 6) {
            break outer;
        }
    }
}
```
