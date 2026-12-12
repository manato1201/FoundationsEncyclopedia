---
name: RAG(検索拡張生成)の基礎
category: IT知識
subcategory: AI基礎
summary: 質問に関係する文章を先に検索して、その内容をAIに渡して答えさせる方法。AIが知らない社内資料などにも答えられる。
claim: "RAGは、答える前に関係する文章を検索して、AIに渡す。"
operationSteps:
  - label: 質問を受け取る
    note: ユーザーの質問を、検索に使える形にする
  - label: 関係する文章を検索する
    note: "質問をベクトルにして、近い文章を資料の中から取り出す(ベクトル検索)"
  - label: 取り出した文章を質問に添える
    note: 検索で見つけた文章を、質問と一緒にAIへ渡す
  - label: AIが文章をもとに答える
    note: 渡された文章を根拠にして回答を作る。根拠として使った箇所を示せると確認しやすい
  - label: 回答と根拠を確認する
    note: 検索で関係ない文章を拾うと、答えもずれる。取り出した文章の質が回答の質を左右する
quiz:
  - question: "RAGで、回答の前に行う処理はどれか"
    choices:
      - "質問に関係する文章を検索して、AIに渡す"
      - "AIの重みをすべて書き換える"
      - "質問を無視して、一般的な文章を作る"
    answer: 0
    explanation: "RAGは検索と生成を組み合わせ、検索で見つけた文章を根拠にして答えさせる。"
visual:
  actors:
    - id: user
      label: 利用者
      note: 社内資料について聞く
    - id: sys
      label: RAGの仕組み
      note: 検索と生成をつなぐ
    - id: docs
      label: 資料
      note: チャンク化して保存済み
    - id: ai
      label: AIモデル
      note: 渡された文章をもとに答える
  kind: sequence
  legend:
    - key: ask
      label: 質問
      mark: '?'
      tone: blue
    - key: search
      label: 検索
      mark: 索
      tone: cyan
    - key: doc
      label: 取り出した文章
      mark: 文
      tone: green
    - key: answer
      label: 回答
      mark: 答
      tone: violet
  messages:
    - from: user
      id: q
      key: ask
      label: 返品期限は何日?
      note: 学習していない社内ルール
      to: sys
    - from: sys
      id: vec
      key: search
      label: 質問をベクトルにして検索
      note: 近いチャンクを探す
      to: docs
    - from: docs
      id: hit
      key: doc
      label: 返品規程の断片3件
      note: 関係する文章だけ取り出す
      to: sys
    - from: sys
      id: prompt
      key: doc
      label: 資料+質問を渡す
      note: この資料を根拠に答えて
      to: ai
    - from: ai
      id: ans
      key: answer
      label: '30日以内です(根拠: 返品規程)'
      note: 根拠の箇所も示す
      to: sys
    - from: sys
      id: relay
      key: answer
      label: '30日以内です(根拠: 返品規程)'
      note: 回答と根拠を利用者へ渡す
      to: user
  question: AIが知らない社内資料の質問に、どう答える?
  steps:
    - send:
        - q
      short: 質問
      verdict: 社内資料の内容は、AIが学習していないことが多い
    - send:
        - vec
      short: 検索
      verdict: 答える前に、質問をベクトルにして関係する文章を探す
    - send:
        - hit
        - prompt
      short: 添える
      verdict: 取り出した断片3件を、質問と一緒にAIへ渡す
    - send:
        - ans
        - relay
      short: 答える
      verdict: ○ 渡された文章を根拠に答えるので、知らない資料にも答えられる
    - short: 確認
      state:
        sys: search
      verdict: △ 関係ない文章を拾うと答えもずれる。取り出した文章の質が回答の質を決める
  summary: RAGは検索で取り出した文章を根拠に答えさせる方法。チャンクの大きさと検索の質が回答を左右し、根拠を示して人が確認できる形にする。
tips:
  - 答えがずれたら、まず取り出された文章が関係あるものか確かめるとよい。
  - チャンクは大きすぎると不要な情報が混ざるので、資料の区切りに合わせて調整する。
  - 回答に根拠の箇所を付けさせ、人が元の資料で確かめられる形にするとよい。
---

## 概要

RAG(Retrieval-Augmented Generation)は、質問に答える前に、関係する文章を資料の中から検索して取り出し、それをAIへの入力に添える方法。AIが学習していない最新の情報や社内の資料でも、渡した文章をもとに答えさせられる。

## 基礎文法

| 段階 | やること |
| --- | --- |
| 準備 | 資料を小さな単位(チャンク)に分けて、ベクトルにして保存する |
| 検索 | 質問をベクトルにして、近いチャンクを取り出す |
| 生成 | 取り出したチャンクと質問をAIへ渡し、回答を作らせる |

## つまずきやすい点

- 検索で関係ない文章を取り出すと、回答もずれる。回答の質は、検索の質に強く左右される
- チャンクの大きさは、大きすぎると不要な情報が混ざり、小さすぎると文脈が切れる。資料に合わせて調整する
- RAGを使っても、AIが取り出した文章を誤って読むことはある。根拠の箇所を示して、人が確認できるようにしておく

## 実装例(コード)

```python
# 流れだけを示す擬似コード(関数名は説明用)
chunks = search_similar_chunks(question, top_k=3)  # ベクトル検索
prompt = f"次の資料だけを根拠に答えてください。\n資料: {chunks}\n質問: {question}"
answer = ask_model(prompt)
```
