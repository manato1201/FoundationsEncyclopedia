---
name: "Test Frameworkの基礎(Unity)"
category: ツール別
subcategory: "Unity"
summary: "Edit ModeとPlay Modeのテストを書いて、ゲームの動きを自動で確かめる。"
operationSteps:
  - label: "テスト用のアセンブリを用意する"
    note: "テストのコードを、専用のフォルダとアセンブリに置く"
  - label: "テストを書く"
    note: "NUnitの属性([Test])を付けた、関数を書く"
  - label: "Edit Modeかplay Modeかを選ぶ"
    note: "ロジックだけを試すならEdit Mode。実行中の動きを試すならPlay Mode"
  - label: "Test Runnerで実行する"
    note: "Test Runnerの画面で、テストを実行して、結果を見る"
  - label: "失敗を直して繰り返す"
    note: "失敗したテストの原因を直し、もう一度実行する"
visual:
  columns:
    - id: edit
      label: Edit Mode
      tag: EDIT
      tone: green
      units:
        cols: 4
        count: 8
        label: ロジックの単体テスト
    - id: play
      label: Play Mode
      tag: PLAY
      tone: amber
      units:
        cols: 4
        count: 8
        label: 実行中の動き
  kind: compare
  question: Edit ModeとPlay Modeでは、テストで確かめられる範囲はどう違う?
  steps:
    - cells:
        edit:
          lit: 1
          text: 置き場所を用意
        play:
          lit: 1
          text: 置き場所を用意
      short: アセンブリ
      verdict: テスト専用のフォルダとアセンブリを用意する
    - cells:
        edit:
          lit: 4
          mark: good
          text: ダメージ計算を検証
        play:
          lit: 2
          text: まだ書いていない
      short: テスト作成
      verdict: '[Test] を付け、hp100から30引いて70になるか Assert で確かめる'
    - cells:
        edit:
          lit: 6
          mark: good
          text: 実行せず高速
        play:
          lit: 4
          mark: fair
          text: △ 実行が必要
      short: モード選択
      verdict: ロジックだけなら Edit Mode、実行中の動きなら Play Mode を選ぶ
    - cells:
        edit:
          lit: 8
          mark: good
          text: 全件パス
        play:
          lit: 6
          mark: fair
          text: △ 時間がかかる
      short: 実行
      verdict: Test Runner で実行し、結果を一覧で見る
    - cells:
        edit:
          lit: 8
          mark: good
          text: 再実行も高速
        play:
          lit: 8
          mark: good
          text: 動きを検証済み
      short: 失敗修正
      verdict: 失敗の原因を直して再実行する。Play Mode は重要な部分に絞る
  summary:
    columns:
      - Edit Mode
      - Play Mode
    rows:
      - cells:
          - ○ ロジック
          - ○ 実行中の動き
        label: 対象
      - cells:
          - ○ 高速
          - △ 遅くなりやすい
        label: 速さ
tips:
  - ロジックを MonoBehaviour から分けておくと、Edit Mode で高速にテストしやすくなる
  - Play Mode テストは遅くなりやすいので、重要な部分に絞って本数を抑えるとよい
  - 失敗したら Test Runner の結果から原因を特定し、直して同じテストを再実行して確かめる
---

## 概要

**Test Framework**は、Unityでテストを書いて実行する仕組み。ゲームのロジックを確かめる**Edit Modeテスト**と、実行中の動きを確かめる**Play Modeテスト**がある。結果は**Test Runner**で確認する。

## 基礎文法

| 種類 | 用途 |
| --- | --- |
| Edit Mode | ロジックの単体テスト(ゲームを実行せず) |
| Play Mode | 実行中の動きを確かめる(UnityTest) |

## つまずきやすい点

- ロジックを、MonoBehaviourから分けておくと、Edit Modeでテストしやすい
- Play Modeのテストは、遅くなりやすい。重要な部分に絞る
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```csharp
using NUnit.Framework;

public class DamageTests
{
    [Test]
    public void Damage_ReducesHp()
    {
        int hp = 100;
        hp -= 30;
        Assert.AreEqual(70, hp);
    }
}
```
