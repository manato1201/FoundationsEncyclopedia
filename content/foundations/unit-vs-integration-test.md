---
name: 単体テストと結合テストの違い
category: IT知識
subcategory: ソフトウェア工学・開発プロセス
summary: 単体テストは小さな部品を1つだけ、結合テストは部品をつないだ状態を確かめる。
claim: "単体テストは部品を1つ、結合テストは部品のつながりを確かめる。"
operationSteps:
  - label: 確かめたい範囲を決める
    note: 1つの関数やクラスだけか、複数の部品やデータベースを含むかを決める
  - label: 範囲が小さいなら単体テストにする
    note: ほかの部品は、ダミー(モック)に置き換えて、対象だけを確かめる
  - label: つながりを確かめたいなら結合テストにする
    note: 実際の部品どうしやデータベースをつなげて、受け渡しが正しいかを確かめる
  - label: テストの数を配分する
    note: 速くて壊れにくい単体テストを多く、結合テストを必要な分だけ用意する
  - label: 継続的に実行する
    note: 変更のたびに自動で実行して、壊れたらすぐ気づけるようにする
quiz:
  - question: "データベースとのやり取りを含めて、部品のつながりを確かめるテストはどれか"
    choices:
      - "単体テスト"
      - "結合テスト"
      - "静的解析"
    answer: 1
    explanation: "複数の部品や外部の仕組みをつなげて確かめるのが、結合テスト。"
visual:
  kind: compare
  question: 単体テストが全部通っても、つなぐと壊れるのはなぜ?
  columns:
    - id: unit
      label: 単体テスト
      tag: UNIT
      tone: cyan
      units:
        count: 20
        cols: 5
        label: テストの数(多い)
    - id: integ
      label: 結合テスト
      tag: INTEGRATION
      tone: violet
      units:
        count: 4
        cols: 2
        label: テストの数(絞る)
  steps:
    - short: 範囲を決める
      cells:
        unit:
          lit: 1
          order: row
          text: 1つの関数やクラスだけ
        integ:
          lit: 1
          order: row
          text: 部品やDBを含む範囲
      verdict: 確かめたい範囲が小さいか、つながりかで呼び分ける
    - short: 単体は切り離す
      cells:
        unit:
          lit: 20
          order: all
          mark: good
          text: 他はモックに置き換える
          note: 'total_price([100,200], 税10%)=330'
        integ:
          lit: 0
          order: all
          text: ここでは使わない
      verdict: ○ 計算ロジックだけを速く確かめられる
    - short: 結合はつなぐ
      cells:
        unit:
          lit: 20
          order: all
          mark: fair
          text: 受け渡しの誤りは見えない
        integ:
          lit: 4
          order: all
          mark: good
          text: 実際のDBで保存と取得
          note: save後にloadして300
      verdict: 部品どうしの受け渡しや設定の誤りは結合テストで見つかる
    - short: 数を配分する
      cells:
        unit:
          lit: 20
          order: all
          mark: good
          text: 速く壊れにくいので多く
        integ:
          lit: 4
          order: all
          mark: fair
          text: 遅く壊れやすいので絞る
          note: 重要な流れに集中
      verdict: 単体を多く、結合は必要な分だけ用意する
    - short: 継続的に実行
      cells:
        unit:
          lit: 20
          order: all
          mark: good
          text: 変更のたび自動実行
        integ:
          lit: 4
          order: all
          mark: good
          text: 変更のたび自動実行
      verdict: ○ どちらも自動で回し、壊れたらすぐ気づけるようにする
  summary:
    title: 範囲で呼び分ける
    columns:
      - 単体テスト
      - 結合テスト
    rows:
      - label: 範囲
        cells:
          - 1つの関数・クラス
          - 部品・DB・外部サービス
      - label: 速さ
        cells:
          - ○ 速い
          - △ 遅くなりやすい
      - label: 見つける問題
        cells:
          - ロジックの誤り
          - 受け渡し・設定の誤り
      - label: 数
        cells:
          - 多く
          - 絞る
    note: モックに頼りすぎると実際の挙動とずれる。重要なつながりは結合テストで確かめる。
tips:
  - 単体テストが通っても安心せず、重要な流れは結合テストで1本通すとよい
  - 結合テストが遅くなったら、数を絞って重要な流れに集中させると回し続けられる
  - 失敗したとき原因の場所を絞れるよう、単体テストで細かく確かめるとよい
---

## 概要

テストは、確かめる範囲で呼び分ける。**単体テスト**は、関数やクラスなど小さな単位を、ほかから切り離して確かめる。**結合テスト**は、複数の部品や、データベース・外部サービスなどをつなげた状態で確かめる。

## 基礎文法

| 項目 | 単体テスト | 結合テスト |
| --- | --- | --- |
| 範囲 | 小さい(1つの関数やクラス) | 広い(複数の部品・外部の仕組み) |
| 実行の速さ | 速い | 遅くなりやすい |
| 見つけやすい問題 | 部品の中のロジックの誤り | 部品どうしの受け渡し、設定の誤り |

## つまずきやすい点

- どちらか一方では足りない。単体テストが通っても、部品をつなぐと動かないことがあり、結合テストだけでは、原因の場所を絞りにくい
- ダミー(モック)に頼りすぎると、実際の挙動とずれたテストになる。重要なつながりは、結合テストで確かめる
- 結合テストは遅くて壊れやすくなりがち。数を絞り、重要な流れに集中させる

## 実装例(コード)

```python
# 単体テスト: 計算ロジックだけを確かめる
def test_total_price():
    assert total_price([100, 200], tax_rate=0.1) == 330

# 結合テスト: 実際のデータベースを使って、保存と取得がつながるかを確かめる
def test_save_and_load_order(db):
    save_order(db, order_id=1, items=[100, 200])
    assert load_order(db, 1).total == 300
```
