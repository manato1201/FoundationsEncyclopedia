---
name: "Blueprint同士のやり取り(キャスト)の基礎"
category: ツール別
subcategory: "UnrealEngine"
summary: "別のBlueprintへアクセスするには、型を確かめるキャスト、インターフェース、ディスパッチャーなどがある。"
operationSteps:
  - label: "やり取りの目的を決める"
    note: "値を読む・関数を呼ぶ・出来事を知らせるなど、目的を決める"
  - label: "相手の型が分かっているならキャストを使う"
    note: "Castで、相手を、特定の型として扱えるかを確認し、その型の機能を使う"
  - label: "型を限定したくないならインターフェースを使う"
    note: "共通の呼び出しを、複数の型で使える"
  - label: "出来事を知らせるならディスパッチャーを使う"
    note: "登録した相手へ、通知を送る"
  - label: "結びつきの強さを考える"
    note: "キャストの多用は、結びつきを強め、読み込みも増やす。目的に合うものを選ぶ"
visual:
  columns:
    - id: cast
      label: キャスト
      tag: CAST
      tone: amber
      units:
        cols: 4
        count: 4
        label: 相手の型
    - id: iface
      label: インターフェース
      tag: IFACE
      tone: green
      units:
        cols: 4
        count: 4
        label: 相手の型
    - id: disp
      label: ディスパッチャー
      tag: EVENT
      tone: cyan
      units:
        cols: 4
        count: 4
        label: 登録した相手
  kind: compare
  question: 相手の型が分からないとき、どの方法で呼ぶ?
  steps:
    - cells:
        cast:
          lit: 0
          text: 型が決まっている相手に
        disp:
          lit: 0
          text: 出来事をみんなに知らせる
        iface:
          lit: 0
          text: 型が違っても同じ呼び出し
      short: 目的を決める
      verdict: 値を読む・関数を呼ぶ・知らせる、のどれかで方法が決まる
    - cells:
        cast:
          lit: 1
          mark: good
          order: row
          text: BP_Player（とそのサブクラス）だけ成功し機能を使える
        disp:
          lit: 0
          text: まだ使っていない
        iface:
          lit: 0
          text: まだ使っていない
      short: キャスト
      verdict: Cast To BP_Playerが成功した相手（サブクラス含む）だけ、その型の機能を呼べる
    - cells:
        cast:
          lit: 1
          mark: fair
          text: 型ごとにキャストが増える
        disp:
          lit: 0
          text: まだ使っていない
        iface:
          lit: 3
          mark: good
          order: row
          text: ドア・宝箱・敵に同じ呼び出し
      short: インターフェース
      verdict: 共通の呼び出しなら、型が違う3種類にも同じ形で届く
    - cells:
        cast:
          lit: 1
          mark: fair
          text: 1対1の呼び出し向き
        disp:
          lit: 4
          mark: good
          order: all
          text: 登録した全員へ一斉に通知
        iface:
          lit: 3
          mark: fair
          text: 呼ぶ側が相手を知る
      short: ディスパッチャー
      verdict: 出来事の通知は、登録した相手全員へ一度に届く
    - cells:
        cast:
          lit: 1
          mark: poor
          text: 多用で結びつきと読み込みが増える
        disp:
          lit: 4
          mark: good
          text: 通知先を知らなくてよい
        iface:
          lit: 3
          mark: good
          text: 相手の型を知らなくてよい
      short: 結びつき
      verdict: △ キャストは便利だが、多用すると結びつきが強くなる
  summary:
    columns:
      - キャスト
      - インターフェース
      - ディスパッチャー
    rows:
      - cells:
          - ○ 型が決まっている
          - ○ 型が違っても同じ呼び出し
          - ○ 出来事の通知
        label: 向く場面
      - cells:
          - × 強くなる
          - ○ 弱い
          - ○ 弱い
        label: 結びつき
tips:
  - キャストを使うときはCast Failedの経路にも処理を用意し、失敗時に何も起きないか確かめる
  - 型が増えるたびにキャストが増える形になったら、インターフェースへの置き換えを検討するとよい
  - 通知先が増減する場面ではディスパッチャーを使い、呼ぶ側に相手を持たせないとよい
---

## 概要

Blueprintから別のBlueprintへ働きかけるには、いくつか方法がある。**キャスト**は、相手を特定の型として扱えるかを確かめて、その型の機能を使う。**インターフェース**は共通の呼び出し、**ディスパッチャー**は通知に向く。

## 基礎文法

| 方法 | 向く場面 |
| --- | --- |
| キャスト | 相手の型が決まっていて、その機能を使いたい |
| インターフェース | 型が違っても、同じ呼び出しをしたい |
| ディスパッチャー | 出来事を、登録した相手へ知らせたい |

## つまずきやすい点

- キャストに失敗すると、「Cast Failed」の経路へ進む。失敗の場合の処理も用意する
- キャストの先のクラスは、読み込みが必要になる。多用すると、結びつきや、メモリの負荷が増える
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```text
# 流れ
Overlapした相手 → Cast To BP_Player → 成功したらプレイヤーの機能を呼ぶ / 失敗したら何もしない
```
