---
name: Null許容参照型
category: プログラミング言語
subcategory: C#
masteryBadge: review
summary: 参照型が「nullになりうるか」を型システムで表現し、コンパイル時にnull参照例外の芽を摘む機能。
operationSteps:
  - label: "機能を有効にする"
    note: "プロジェクトで、Null許容参照型を有効にする"
  - label: "nullを許す型に?を付ける"
    note: "string? は、null かもしれない型。string は、null でない型"
  - label: "コンパイラが警告する"
    note: "null の可能性があるものを、そのまま使うと、警告が出る"
  - label: "nullを確認してから使う"
    note: "if や ?. で、null でないことを確かめる"
  - label: "実行前に問題を見つける"
    note: "NullReferenceException を、事前に減らせる"
visual:
  kind: trace
  language: csharp
  question: string? の nickname をそのまま使うと、どうなる?
  code: |-
    #nullable enable
    string name = "Player";
    string? nickname = null;
    // nickname.Length は警告が出る
    if (nickname != null)
    {
        Console.WriteLine(nickname.Length);
    }
  vars:
    - id: name
      label: name(string)
    - id: nickname
      label: nickname(string?)
  panes:
    - vars
    - output
  steps:
    - short: 有効にする
      line: 1
      verdict: '#nullable enable で、null 許容の注釈と警告が有効になる'
    - short: '?を付ける'
      line: 3
      set:
        name: '"Player"'
        nickname: 'null'
      verdict: string の name は非null、string? の nickname は null を許す型になる
    - short: 警告する
      line: 4
      verdict: △ null の可能性がある nickname.Length をそのまま使うと、コンパイラが警告する
    - short: 確認して使う
      line: 5
      verdict: if (nickname != null) の中では null でないことが分かり、警告なしで使える
    - short: 事前に防ぐ
      line: 7
      verdict: ○ 実行時の NullReferenceException の芽を、コンパイル時の警告で減らせる
  summary: string と string? を区別し、null チェックなしの参照に警告を出す。静的解析なので、! を付けた箇所ではその警告が抑えられ、実行時の安全性は保証されない。
tips:
  - 警告を ! で消す前に、本当に null でない根拠があるか確かめるとよい。
  - 既存プロジェクトではファイル単位で段階的に有効化すると、警告の山を少しずつ減らせる。
  - 注釈のない古い外部APIの戻り値は、非null型でも null が返りうる前提で受けるとよい。
---

## 概要

C# 8.0で導入されたNull許容参照型(Nullable Reference Types)は、`string`のような参照型が「nullを許容するか」を型注釈で明示する機能。`string`は非null、`string?`はnullを許容する型として区別され、コンパイラが「nullチェックなしでの参照」に警告を出せるようになる。

## 基礎文法

```csharp
#nullable enable

string name = "Player"; // 非null: nullを代入しようとすると警告
string? nickname = null; // null許容: 明示的にnullを許容

void PrintNickname()
{
    Console.WriteLine(nickname.Length); // 警告: nicknameがnullの可能性がある
    if (nickname != null)
    {
        Console.WriteLine(nickname.Length); // OK: nullチェック後なので警告なし
    }
}
```

## つまずきやすい点

- あくまで静的解析による警告であり、実行時の安全性を保証するものではない。`!`(null許容抑制演算子)で警告を握りつぶすと、その箇所では警告が抑えられ、実行時の安全性は保証されない
- 既存プロジェクトに後から`#nullable enable`を導入すると、大量の警告が一度に出ることが多い。ファイル単位・プロジェクト単位で段階的に有効化していくのが現実的
- 外部ライブラリ(null許容注釈が付いていない古いAPI等)との境界では、実際にはnullが返ってくるのに非null型として扱われてしまうことがあり、注意が必要

## 実装例(コード)

```csharp
public class PlayerProfile
{
    public required string Id { get; init; } // 非null、初期化必須
    public string? DisplayName { get; set; }  // null許容
}
```
