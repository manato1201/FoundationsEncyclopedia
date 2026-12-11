---
name: ハルシネーションと確認の方法
category: IT知識
subcategory: AI基礎
summary: AIがもっともらしい誤りを答えることがある。出典の確認と、検証できる形で使うことが対策になる。
claim: "AIの答えは、もっともらしくても誤ることがある。確認できる形で使う。"
operationSteps:
  - label: AIが答えを出す
    note: 文章は自然でも、内容が正しいとは限らない
  - label: 事実や数字を取り出す
    note: 固有名詞・日付・数値・コードなど、確認できる部分を洗い出す
  - label: 出典や実行結果で確認する
    note: 公式ドキュメントで調べる、コードを実行する、テストを通す、などで確かめる
  - label: 確認できないものは使わない
    note: 根拠が見つからない内容は、採用せず、別の方法で調べ直す
  - label: 確認できる形で頼む
    note: 根拠の箇所を示させる、資料を渡して答えさせる(RAG)と、確認が楽になる
quiz:
  - question: "ハルシネーションへの対策として適切なものはどれか"
    choices:
      - "文章が自然なら正しいと判断する"
      - "事実や数字を、出典や実行結果で確認する"
      - "同じ質問を一度だけして、答えをそのまま使う"
    answer: 1
    explanation: "文章の自然さは正しさの根拠にならない。確認できる部分を確かめてから使う。"
visual:
  items:
    - id: fn
      label: 関数名 fetch_all()
    - id: date
      label: 発売日 2024-03-01
    - id: code
      label: add(2,3)のコード
  kind: zones
  legend:
    - key: claim
      label: 未確認の主張
      mark: '?'
      tone: gray
    - key: ok
      label: 確認できた
      mark: ○
      tone: green
    - key: ng
      label: 根拠なし
      mark: ×
      tone: pink
  question: 自然な文章の答えは、そのまま使ってよい?
  steps:
    - place:
        code: answer
        date: answer
        fn: answer
      short: 答えが出る
      state:
        code: claim
        date: claim
        fn: claim
      verdict: 関数名・日付・コードを含む答えが返った。もっともらしさは正しさではない
      zoneFocus:
        - answer
    - place:
        code: check
        date: check
        fn: check
      short: 事実を取り出す
      verdict: 固有名詞・日付・数値・コードなど、確認できる部分を洗い出す
      zoneFocus:
        - check
    - highlight:
        - fn
        - code
      short: 出典と実行で確認
      state:
        code: ok
        date: ok
        fn: ng
      verdict: △ コードはテストが通り、日付は公式資料と一致。関数名は出典に無かった
      zoneFocus:
        - check
    - place:
        code: adopt
        date: adopt
        fn: drop
      short: 根拠なしは使わない
      verdict: ○ 確認できた2つだけ採用し、存在しない関数名は使わない
      zoneFocus:
        - adopt
        - drop
    - short: 確認できる形で頼む
      verdict: 資料を渡して根拠の箇所を示させると、次からは確認が楽になる
      zoneFocus:
        - answer
  summary: 答えを主張ごとに分け、出典や実行結果で確認できたものだけ採用する。根拠を示させる頼み方にすると確認の手間が減る。
  zones:
    - id: answer
      label: AIの答え
      note: 文章は自然でも正しいとは限らない
    - id: check
      label: 確認
      note: 出典・実行・テストで確かめる
    - id: adopt
      label: 採用
      note: 根拠が示せるものだけ
    - id: drop
      label: 使わない
      note: 根拠が見つからないもの
tips:
  - 答えの中の固有名詞・日付・数値を先に抜き出し、出典で確かめてから使うとよい。
  - AIが書いたコードは、説明が自然でもテストを通してから採用する。
  - 資料を渡して根拠の箇所を示させると、読み違いを人が確かめやすくなる。
---

## 概要

**ハルシネーション**は、AIが事実と違う内容を、もっともらしい文章で答える現象。存在しない関数名や、実在しない資料を示すこともある。自然な文章で書かれるため、誤りに気づきにくい。

## 基礎文法

| 対策 | 内容 |
| --- | --- |
| 出典で確認 | 公式ドキュメントや一次資料で、事実や数字を確かめる |
| 実行で確認 | コードは実行し、テストを通して挙動を確かめる |
| 根拠を示させる | 資料を渡して、その範囲で答えさせる(RAG)。根拠の箇所も示させる |
| 人が最終確認 | 重要な判断は、人が結果を確認してから採用する |

## つまずきやすい点

- 「もっともらしさ」と「正しさ」は別。文章が自然でも、内容が誤っていることはある
- 資料を渡しても、読み違いは起こる。根拠の箇所を確認できるようにしておく
- 対策をしても、誤りがゼロになるわけではない。誤りが起きる前提で、確認の手順を決めておく

## 実装例(コード)

```python
# AIが書いたコードは、採用の前に必ずテストで確かめる
def test_add():
    assert add(2, 3) == 5

# テストが通らないコードは、説明が自然でも採用しない
```
