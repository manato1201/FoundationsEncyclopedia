---
name: トークンとコンテキストウィンドウ
category: IT知識
subcategory: AI基礎
summary: AIは文章を「トークン」という単位で数える。一度に扱えるトークン数の上限がコンテキストウィンドウ。
claim: "AIが一度に読める量は、文字数ではなくトークン数で決まる。"
operationSteps:
  - label: 文章をトークンに分ける
    note: 単語や文字の一部など、モデルごとの決まりで文章を小さな単位に分ける
  - label: トークン数を数える
    note: 入力のトークン数と、出力のトークン数の合計が使用量になる
  - label: コンテキストウィンドウと比べる
    note: 一度に扱える最大のトークン数。会話の履歴や添付した資料も、この中に入る
  - label: 上限を超えそうなら減らす
    note: 古い履歴を要約する、資料を必要な部分だけに絞る、などで収める
quiz:
  - question: "コンテキストウィンドウに含まれるものはどれか"
    choices:
      - "質問だけ"
      - "質問・会話の履歴・添付した資料・回答など、モデルが一度に扱う内容"
      - "モデルの重みのデータ"
    answer: 1
    explanation: "モデルが一度に参照できるトークン全体の上限で、入力も出力も含めて数える。"
visual:
  approx: true
  bars:
    - id: history
      label: 会話の履歴
      tone: blue
    - id: docs
      label: 添付した資料
      tone: blue
    - id: question
      label: 今回の質問
      tone: blue
    - id: answer
      label: 回答の見込み
      tone: amber
    - id: total
      label: 合計
      tone: pink
  kind: bars
  legend:
    - key: in
      label: 入力トークン
      mark: 入
      tone: blue
    - key: out
      label: 出力の見込み
      mark: 出
      tone: amber
    - key: limit
      label: 上限8000
      mark: 限
      tone: pink
  max: 9000
  question: 長い履歴と資料を渡すと、上限にどう近づく?
  scaleLabel: コンテキストウィンドウの上限8000(例)
  steps:
    - focus:
        - question
      labels:
        question: '120'
      short: トークンに分ける
      values:
        answer: 0
        docs: 0
        history: 0
        question: 120
        total: 0
      verdict: 文章はモデルごとの決まりでトークンに分かれる。文字数とは一致しない
    - labels:
        answer: '800'
        docs: '4000'
        history: '3500'
      short: 数を数える
      values:
        answer: 800
        docs: 4000
        history: 3500
      verdict: 履歴3500+資料4000+質問120+回答の見込み800が使用量になる
    - focus:
        - total
      labels:
        total: 8420>8000
      short: 上限と比べる
      values:
        total: 8420
      verdict: × 合計8420が上限8000を超えた。古い内容の切り捨てやエラーになる
    - focus:
        - history
        - docs
        - total
      labels:
        docs: 絞って2500
        history: 要約して900
        total: '4320'
      short: 減らして収める
      values:
        docs: 2500
        history: 900
        total: 4320
      verdict: ○ 履歴を要約し資料を必要な部分だけに絞ると、合計4320で上限に収まる
  summary: 一度に扱える量は文字数ではなくトークン数で決まり、履歴・資料・質問・回答のすべてが上限に入る。上限が大きくても長すぎる文章は取りこぼしが起きる。
  unit: トークン
tips:
  - 長い資料を渡す前に、モデルのトークナイザーでトークン数を数えて確かめる。
  - 会話が長くなったら、古い履歴を要約して上限に近づかない形にするとよい。
  - 上限に収まっても取りこぼしは起きるので、資料は必要な部分だけに絞るとよい。
---

## 概要

大規模言語モデルは、文章を**トークン**という小さな単位に分けて処理する。1トークンが何文字に当たるかは、モデルと言語で変わる。一度に扱えるトークン数の上限を**コンテキストウィンドウ**と呼び、会話の履歴や添付した資料、回答もこの上限の中に入る。

## 基礎文法

| 用語 | 意味 |
| --- | --- |
| トークン | モデルが文章を数える小さな単位 |
| コンテキストウィンドウ | 一度に扱える最大のトークン数 |
| 入力 / 出力 | どちらもトークンとして数える。料金や上限の計算に使われる |

## つまずきやすい点

- 文字数とトークン数は一致しない。同じ文字数でも、言語や内容によってトークン数は変わる
- 上限に近づくと、古い内容が切り捨てられたり、エラーになったりする。長い会話では、要約して減らす工夫が要る
- 上限が大きいことと、長い文章を正確に読めることは別。長すぎると、途中の情報を取りこぼす場合がある

## 実装例(コード)

```python
# トークン数の見積もりの考え方(実際の数は、使うモデルのトークナイザーで数える)
limit = 8000          # 例: コンテキストウィンドウの上限(モデルごとに異なる)
used = input_tokens + expected_output_tokens
if used > limit:
    print("履歴の要約や、資料の絞り込みが必要")
```
