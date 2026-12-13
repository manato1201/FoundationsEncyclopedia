---
name: コレクションの選び方
category: プログラミング言語
subcategory: C#
summary: Listは順序のある並び、Dictionaryはキーで引く辞書、HashSetは重複のない集合。検索の方法と重複の扱いで選ぶ。
operationSteps:
  - label: "10件で検索する"
    note: "List は添字でアクセスでき、検索は先頭からの線形走査になる"
  - label: "100件に増やす"
    note: "List の検索は件数に比例して比較が増える"
  - label: "キーで引く"
    note: "Dictionary はキーから平均ほぼ一定回数で引ける"
  - label: "1000件で比べる"
    note: "件数が増えるほど線形走査の不利が開く"
  - label: "用途で選ぶ"
    note: "並びは List、キー検索は Dictionary、重複除去は HashSet"
visual:
  kind: bars
  question: "要素が増えると、検索の比較回数はどう開く?"
  approx: "List の Contains は最悪の場合の比較回数。Dictionary は平均の目安"
  unit: "回"
  scaleLabel: "比較回数の目安(最悪・平均)"
  max: 1000
  bars:
    - { id: list, label: "List.Contains(最悪)", tone: amber }
    - { id: dict, label: "Dictionary(平均)", tone: green }
  steps:
    - { short: "10件", values: { list: 10, dict: 1 }, verdict: "10件なら List の線形走査でも最悪10回の比較で済む" }
    - { short: "100件", values: { list: 100, dict: 1 }, verdict: "100件では List は最悪100回、Dictionary は平均ほぼ1回のまま" }
    - { short: "キー検索", values: { list: 100, dict: 1 }, focus: [dict], verdict: "キーで引く用途では、件数が増えるほど Dictionary が有利になる" }
    - { short: "1000件", values: { list: 1000, dict: 1 }, focus: [list], verdict: "1000件では List は最悪1000回の比較になる" }
    - { short: "選択", values: { list: 1000, dict: 1 }, verdict: "○ 並びは List、キー検索は Dictionary、重複除去は HashSet と用途で選ぶ" }
  summary: "List の検索は件数に比例し、Dictionary は平均ほぼ一定。重複を許さない集合には HashSet を使う。"
tips:
  - Dictionary のキーに使う型は、Equals と GetHashCode が一貫している必要がある。
  - List の途中の挿入と削除は要素の移動が起きる。頻繁なら LinkedList なども検討する。
  - HashSet は重複を自動で除くため、既出チェックの用途では List より意図が伝わる。
---

## 概要

コレクションは要素の持ち方が異なる標準の入れ物群。順序のある並びの`List<T>`、キーで引く`Dictionary<TKey, TValue>`、重複のない集合の`HashSet<T>`が代表で、検索の方法と重複の扱いで選ぶ。

## 基礎文法

```csharp
using System;
using System.Collections.Generic;

var list = new List<int> { 3, 1, 2 };
var dict = new Dictionary<string, int> { ["a"] = 1 };
var set = new HashSet<int> { 1, 1, 2 };
Console.WriteLine($"{list.Count} {dict["a"]} {set.Count}"); // 3 1 2
```

- `List<T>`は添字アクセスが速く、検索は線形走査になる
- `Dictionary<TKey, TValue>`はキーから平均ほぼ一定時間で引ける
- `HashSet<T>`は重複を自動で除き、所属判定が速い

## つまずきやすい点

- `Dictionary`に無いキーを添字で引くと例外になる。`TryGetValue`で安全に引く
- 走査中にコレクションを変更すると例外になる。変更は走査の外で行う
- キーに使う型の`Equals`と`GetHashCode`が一貫していないと、検索が失敗する

## 実装例(コード)

```csharp
if (dict.TryGetValue("a", out int value)) {
    Console.WriteLine(value);
}
```
