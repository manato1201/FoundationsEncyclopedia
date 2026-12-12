---
name: for/whileループの基礎
category: プログラミング言語
subcategory: C#
masteryBadge: done
summary: C#はfor/while/do-while/foreachの4種類のループ構文を持つ。用途に応じた使い分けが基本。
operationSteps:
  - label: "ループの種類を選ぶ"
    note: "for・while・do-while・foreachから、目的に合うものを選ぶ"
  - label: "条件を確認する"
    note: "条件が真のあいだ、繰り返す"
  - label: "本体を実行する"
    note: "処理を行う"
  - label: "値を更新する"
    note: "カウンターなどを進める"
  - label: "breakとcontinueで制御する"
    note: "途中で抜ける、次の回へ進む"
visual:
  kind: trace
  language: csharp
  question: continue と break で、敵の走査はどこで止まる?
  code: |-
    var enemies = new[] {
        new { Name = "スライム", IsDead = false, IsBoss = false },
        new { Name = "ゴブリン", IsDead = true, IsBoss = false },
        new { Name = "ボス", IsDead = false, IsBoss = true },
        new { Name = "ドラゴン", IsDead = false, IsBoss = false } };
    foreach (var enemy in enemies)
    {
        if (enemy.IsDead) continue;
        if (enemy.IsBoss) { FocusCamera(enemy); break; }
        Attack(enemy);
    }
  vars:
    - id: enemy
      label: enemy
    - id: attacked
      label: 攻撃した敵
    - id: focused
      label: カメラの対象
  panes:
    - vars
    - output
  steps:
    - short: 種類を選ぶ
      line: 6
      set:
        enemy: スライム
        attacked: スライム
      verdict: 全要素を順に見るので foreach を選ぶ。1体目のスライムを攻撃する
    - short: 条件を確認
      line: 8
      set:
        enemy: ゴブリン
      verdict: 次のゴブリンは IsDead が true なので、continue の条件に当たる
    - short: 本体を実行
      line: 8
      verdict: continue でこの周回だけを飛ばし、倒れたゴブリンは攻撃しない
    - short: 次へ進む
      line: 9
      set:
        enemy: ボス
      verdict: インデックス管理なしに次の要素へ進み、enemy はボスになる
    - short: breakで抜ける
      line: 9
      set:
        focused: ボス
      verdict: ○ ボスにカメラを合わせて break。残りのドラゴンは処理されない
  summary: 回数が決まれば for、条件で回すなら while、必ず1回なら do-while、全要素なら foreach。continue は周回を飛ばし、break は全体を抜ける。
tips:
  - foreachで走査中のコレクションを変更するなら、コピーを走査するか変更対象を集めてループ後に反映するとよい。削除をその場で行うなら逆順のforを使う。
  - 本体を必ず1回実行したい場面だけ do-while を使い、それ以外は前判定の while と使い分けるとよい。
  - 無限ループが疑わしいときは、continue の前にカウンター更新が飛ばされていないか確かめるとよい。
---

## 概要

C#には`for`・`while`・`do-while`・`foreach`という4種類のループ構文がある。[forループの実行フロー](/foundations/for-loop-flow)で扱った「初期化→条件判定→本体実行→更新」という構造は`for`文の中に凝縮されており、`while`文はその中の「条件判定→本体実行」の部分だけを繰り返す、より単純な構造を持つ。

## 基礎文法

```csharp
// for: 回数が決まっている繰り返しに向く
for (int i = 0; i < 5; i++)
{
    Debug.Log(i);
}

// while: 条件が満たされる間繰り返す(回数が事前に決まっていない場合に向く)
int hp = 100;
while (hp > 0)
{
    hp -= 10;
}

// do-while: 本体を必ず1回は実行してから条件を判定する
int input;
do
{
    input = ReadInput();
} while (input != -1);

// foreach: コレクションの各要素を順に処理する(インデックス管理が不要)
foreach (var item in items)
{
    Debug.Log(item);
}
```

## つまずきやすい点

- `while`は「条件判定が先」(前判定)、`do-while`は「本体実行が先」(後判定)という違いがある。`do-while`は少なくとも1回は本体が実行されることが保証される点が`while`と異なる
- `foreach`でコレクションを走査しながら、そのコレクション自体に要素を追加・削除しようとすると、`InvalidOperationException`が発生する。走査中の変更が必要な場合は、インデックスを使う`for`文に切り替えるか、別のコレクションにコピーしてから走査する
- `break`はループ全体を抜け、`continue`はその周回だけをスキップして次の周回へ進む。この2つの違いを取り違えると、意図した回数だけ処理をスキップできず無限ループに陥ることがある

## 実装例(コード)

```csharp
// breakとcontinueの使い分けの例
foreach (var enemy in enemies)
{
    if (enemy.IsDead) continue; // 死亡した敵はスキップして次へ
    if (enemy.IsBoss)
    {
        FocusCamera(enemy);
        break; // ボスを見つけたらそこでループ全体を終了
    }
}
```
