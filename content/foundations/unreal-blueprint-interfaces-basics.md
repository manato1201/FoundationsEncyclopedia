---
name: "Blueprintインターフェースの基礎"
category: ツール別
subcategory: "UnrealEngine"
summary: "種類の違うオブジェクトに、同じ呼び出しで、それぞれの動きをさせる。"
operationSteps:
  - label: "共通で呼びたい操作を決める"
    note: "「調べる」「開く」など、複数のオブジェクトに共通する操作を決める"
  - label: "インターフェースを作る"
    note: "その操作を、関数として宣言する、インターフェースを作る"
  - label: "各クラスで実装する"
    note: "ドアや宝箱など、各Blueprintが、インターフェースを追加し、中身を実装する"
  - label: "呼び出し側からメッセージを送る"
    note: "相手の種類を知らなくても、インターフェースの関数を呼べる"
  - label: "実装していない相手は何もしない"
    note: "未実装の相手には、呼んでも、何も起きない"
visual:
  actors:
    - id: player
      label: プレイヤー
      note: 呼び出し側
    - id: door
      label: ドア
      note: 開く
    - id: chest
      label: 宝箱
      note: 中身を出す
    - id: wall
      label: 壁
      note: 実装なし
  kind: sequence
  legend:
    - key: impl
      label: Interactを実装
      mark: 実
      tone: green
    - key: none
      label: 未実装
      mark: 無
      tone: gray
  messages:
    - from: player
      id: m1
      label: Interact
      note: ドアが開く
      to: door
    - from: player
      id: m2
      label: Interact
      note: 中身が出る
      to: chest
    - from: player
      id: m3
      label: Interact
      note: 何も起きない
      to: wall
  question: ドアと宝箱に、同じ「調べる」で何が起きる?
  steps:
    - short: 操作を決める
      verdict: 「調べる」という共通の操作を、まず1つ決める
    - short: 宣言を作る
      state:
        chest: impl
        door: impl
      verdict: インターフェースにInteractという関数の形だけを宣言する
    - short: 各クラスで実装
      state:
        wall: none
      verdict: ドアは開く、宝箱は中身を出すと、中身は各クラスが書く
    - send:
        - m1
        - m2
      short: メッセージを送る
      verdict: プレイヤーは相手の種類を知らなくても、同じInteractを送れる
    - send:
        - m3
      short: 未実装の相手
      verdict: △ 壁は実装していないので、呼んでも何も起きない
  summary: 呼び出しの形は1つ、中身は各クラス。呼び出し側は相手の種類を知らなくてよい。
tips:
  - 呼んでも何も起きないときは、相手にインターフェースが追加されているかまず確かめる
  - 相手の型ごとに分岐が増えたら、共通の呼び出しに寄せられないか見直すとよい
  - 操作の名前は「調べる」のように意味で決め、相手の種類を名前に含めないとよい
---

## 概要

**Blueprintインターフェース**は、**共通の呼び出しの形**を決める仕組み。ドアも宝箱も「調べる」という呼び出しに、**それぞれの動き**で応える。呼び出し側は、相手の具体的な種類を、知らなくてよい。

## 基礎文法

| 要素 | 役割 |
| --- | --- |
| インターフェース | 呼び出しの形(関数の宣言)だけを決める |
| 実装 | 各クラスが、その中身を書く |

## つまずきやすい点

- 呼び出す相手が、インターフェースを追加していないと、何も起きない
- キャスト(型の変換)を多用するより、結びつきを弱くできる
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```text
# 流れ
インターフェースに「Interact」を作る → ドア・宝箱が実装する → プレイヤーが相手に「Interact」を送る
```
