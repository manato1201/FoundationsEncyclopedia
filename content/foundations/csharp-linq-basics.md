---
name: LINQの基礎(Where/Select/OrderBy)
category: プログラミング言語
subcategory: C#
masteryBadge: done
summary: コレクション操作を宣言的に記述するC#の標準機能。UnityのC#スクリプトでも頻出する。
operationSteps:
  - label: "コレクションを用意する"
    note: "リストや配列などの、元になるデータ"
  - label: "Whereで条件に合うものを絞る"
    note: "条件を満たす要素だけを取り出す"
  - label: "Selectで値を変換する"
    note: "各要素を、別の形へ変換する"
  - label: "OrderByで並べ替える"
    note: "指定したキーで、並べ替える"
  - label: "ToListなどで結果を確定する"
    note: "実行はここで行われる(遅延評価)"
visual:
  kind: trace
  language: csharp
  question: Where と Select と OrderBy は、いつ実行される?
  code: |-
    var enemies = new[] {
        new { Name = "ゴブリン", Hp = 0 },
        new { Name = "オーク", Hp = 30 },
        new { Name = "スライム", Hp = 10 } };
    var query = enemies
        .Where(e => e.Hp > 0)
        .Select(e => e.Name)
        .OrderBy(name => name);
    var result = query.ToList();
  vars:
    - id: enemies
      label: enemies
    - id: query
      label: query
    - id: result
      label: result
  panes:
    - vars
    - output
  steps:
    - short: 用意する
      line: 1
      set:
        enemies: 3体(Hp 0/30/10)
      verdict: 元のデータはゴブリン・オーク・スライムの3体になる
    - short: Whereで絞る
      line: 6
      set:
        query: 未実行(遅延評価)
      verdict: Hp > 0 で絞る条件を書いただけ。まだ列挙されていないので実行されない
    - short: Selectで変換
      line: 7
      verdict: 残った敵を名前だけに変換する条件を、チェーンに足す
    - short: OrderByで並べる
      line: 8
      verdict: 名前順に並べ替える条件まで書いても、query はまだ未実行のまま
    - short: 確定する
      line: 9
      set:
        result: '[オーク, スライム]'
      verdict: ○ ToList() で初めて実行され、Hp 0 のゴブリンが除かれた [オーク, スライム] になる
  summary: LINQ は条件をチェーンで書き、ToList や foreach で列挙されたときに初めて実行される(遅延評価)。
tips:
  - 同じクエリを何度も列挙するなら、先に ToList して結果を使い回すと再走査を避けられる。
  - 毎フレーム走る処理では LINQ のアロケーションが GC 負荷になるので、頻度を確かめるとよい。
  - クエリ構文とメソッド構文は混ぜず、チームでどちらかに寄せると読みやすくなる。
---

## 概要

LINQ(Language Integrated Query)は、配列やリストなどのコレクションに対して「何をするか」を宣言的に書ける機能。for文でインデックスを回して手続き的に書く代わりに、`Where`(絞り込み)・`Select`(変換)・`OrderBy`(並び替え)といったメソッドをチェーンして意図を直接表現できる。

## 基礎文法

```csharp
var aliveEnemies = enemies
    .Where(e => e.Hp > 0)
    .OrderBy(e => e.DistanceToPlayer)
    .Select(e => e.Name)
    .ToList();
```

- `Where`: 条件に合う要素だけを残す
- `Select`: 各要素を別の形に変換する(射影)
- `OrderBy`/`OrderByDescending`: 指定したキーで並び替える
- 遅延評価(遅延実行)される。`ToList()`や`foreach`で実際に列挙されるまで処理は走らない

## つまずきやすい点

- 遅延評価を理解せず同じクエリを何度も列挙すると、その都度コレクションを再走査してしまい無駄なコストが発生する
- `foreach`ループ内でLINQを多用すると、Unityのようにフレームごとに実行される処理では毎フレームのアロケーションが増えGCの負荷になりやすい
- クエリ構文(`from x in ... select x`)とメソッド構文(`.Where(...).Select(...)`)は等価だが、混在させると可読性が落ちる

## 実装例(コード)

```csharp
List<int> scores = new() { 55, 80, 42, 91, 67 };
var passingSorted = scores.Where(s => s >= 60).OrderByDescending(s => s).ToList();
// [91, 80, 67]
```
