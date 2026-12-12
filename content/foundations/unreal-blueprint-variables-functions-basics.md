---
name: "Blueprintの変数と関数の基礎"
category: ツール別
subcategory: "UnrealEngine"
summary: "変数でデータを持ち、関数で処理をまとめる。Blueprintの基本の部品。"
operationSteps:
  - label: "変数を作る"
    note: "型(整数・実数・真偽・文字列など)を選んで、変数を作る"
  - label: "デフォルト値を設定する"
    note: "初期の値を決める。公開すると、エディタから調整できる"
  - label: "ノードで値を読み書きする"
    note: "Get・Setのノードで、変数の値を取得・変更する"
  - label: "関数にまとめる"
    note: "繰り返し使う処理を、関数として、ひとまとまりにする"
  - label: "入力と出力を決める"
    note: "関数が受け取る値(入力)と、返す値(出力)を設定する"
visual:
  code: |-
    変数 Health : 実数 = 100(公開)
    変数 IsAlive : 真偽 = true

    関数 TakeDamage(入力 Amount)
      Set Health = Health - Amount
      出力 Health

    Event Hit:
      TakeDamage(30) を呼ぶ
      Get Health を表示する
  kind: trace
  language: Blueprint
  panes:
    - vars
    - output
  question: Healthを関数で減らすと、値はどう変わる?
  steps:
    - line: 1
      set:
        health: '100'
      short: 変数を作る
      verdict: 型を選んで変数を作る。Healthは実数で100を持つ
    - line: 2
      set:
        alive: 'true'
      short: 初期値と公開
      verdict: 初期値を決め、公開すると配置したオブジェクトごとに調整できる
    - line: 9
      set:
        amount: '30'
      short: 読み書き
      verdict: Getで読み、Setで書き換える。入力Amountに30が入る
    - line: 4
      short: 関数にまとめる
      verdict: 減らす処理をTakeDamageという関数にまとめ、繰り返し使える
    - line: 10
      output: Health = 70
      set:
        amount: null
        health: '70'
      short: 入出力を決める
      verdict: ○ 入力30を受け取り、Healthは100から70になって出力される
  summary: 変数=型のある入れ物、関数=入力と出力を持つ処理のまとまり。
  vars:
    - id: health
      label: Health
    - id: alive
      label: IsAlive
    - id: amount
      label: Amount(入力)
tips:
  - 配置ごとに変えたい値は公開し、エディタから調整できるようにするとよい
  - ノードが広がったら繰り返す処理を関数に分け、見通しを保つとよい
  - 軽く、呼ぶたびに同じ値を返す処理はPure関数に。出力が読まれるたび再評価される点に注意
---

## 概要

Blueprintでは、**変数**でデータを持ち、**関数**で処理をまとめる。変数には型があり、**関数**は入力と出力を持てる。同じ処理を何度も使うときは、関数にすると、見通しがよくなる。

## 基礎文法

| 要素 | 役割 |
| --- | --- |
| 変数 | データを入れる入れ物(型がある) |
| 関数 | 処理をまとめたもの(入力・出力を持てる) |
| Pure関数 | 状態を変えず値を返す関数。出力が読まれるたびに再評価される |

## つまずきやすい点

- 変数を公開(Instance Editable)すると、配置したオブジェクトごとに、値を変えられる
- ノードが大きく広がったら、関数や、折りたたみで整理する。見通しが悪いと、直しにくい
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```text
# Blueprintでの操作
変数を作る → 型を選ぶ → Get / Setノードで使う → 繰り返す処理を関数にする
```
