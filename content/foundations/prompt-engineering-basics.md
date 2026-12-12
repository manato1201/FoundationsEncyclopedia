---
name: "プロンプトの書き方の基礎"
category: IT知識
subcategory: "AI基礎"
summary: "AIへの指示は、目的・前提・形式を具体的に書くと、意図に近い答えが返りやすい。"
claim: "AIへの指示は、目的・前提・形式を具体的に伝える。"
operationSteps:
  - label: "目的を書く"
    note: "何をしてほしいのか(要約・分類・コード作成など)を、はっきり書く"
  - label: "前提や背景を添える"
    note: "対象の読者、使う場面、守るべき条件など、判断に必要な情報を伝える"
  - label: "出力の形式を指定する"
    note: "箇条書き・表・JSONなど、ほしい形を指定する"
  - label: "例を示す"
    note: "期待する入力と出力の例を1つ2つ見せると、意図が伝わりやすい"
  - label: "結果を見て指示を直す"
    note: "意図とずれていたら、足りなかった情報を追加して、やり直す"
quiz:
  - question: "プロンプトに含めると、意図が伝わりやすくなるものはどれか"
    choices:
      - "目的・前提・出力の形式"
      - "長いだけの雑談"
      - "相手の個人情報"
    answer: 0
    explanation: "何を、どんな条件で、どんな形でほしいのかを具体的に伝える。"
visual:
  columns:
    - id: vague
      label: 曖昧な指示
      tag: 目的だけ
      tone: amber
      units:
        cols: 4
        count: 12
        label: 答えの要素
    - id: clear
      label: 具体的な指示
      tag: 目的+前提+形式+例
      tone: green
      units:
        cols: 4
        count: 12
        label: 答えの要素
  kind: compare
  question: 「要約して」だけの指示は、どうなる?
  steps:
    - cells:
        clear:
          lit: 4
          order: row
          text: 「3行で要約して」と目的を明記
        vague:
          lit: 4
          order: row
          text: 「要約して」だけ
      short: 目的を書く
      verdict: どちらも目的は伝わるが、読み手や形式はまだ決まっていない
    - cells:
        clear:
          lit: 8
          order: row
          text: 「読者は初心者」と前提を添える
        vague:
          lit: 4
          mark: fair
          order: row
          text: 読み手が分からず専門用語だらけ
      short: 前提を添える
      verdict: △ 前提が無いと、誰向けの言葉で書くかをAIが推測する
    - cells:
        clear:
          lit: 10
          order: row
          text: 「箇条書き、各行30文字以内」
        vague:
          lit: 6
          mark: poor
          order: row
          text: 長文が返り、そのまま使えない
      short: 形式を指定
      verdict: × 形式の指定が無いと、ほしい形と違う答えが返りやすい
    - cells:
        clear:
          lit: 12
          mark: good
          order: all
          text: 入力と出力の例を1つ見せる
        vague:
          lit: 6
          mark: poor
          order: row
          text: 意図とずれたまま
      short: 例を示す
      verdict: ○ 例があると、言葉で説明しにくい意図も伝わる
    - cells:
        clear:
          lit: 12
          mark: good
          order: all
          text: ずれを直して再実行する
        vague:
          lit: 8
          mark: fair
          order: row
          text: 足りない情報を後から足す
      short: 結果を見て直す
      verdict: ○ 1回で意図どおりにならないことも多い。結果を見て指示を調整するのが前提
  summary:
    columns:
      - 曖昧な指示
      - 具体的な指示
    note: 指示を長くしすぎると大事な条件が埋もれる。重要な条件をはっきり目立たせる。
    rows:
      - cells:
          - 目的だけ
          - 目的・前提・形式・例
        label: 含むもの
      - cells:
          - 長さも形も推測まかせ
          - 意図に近い形で返りやすい
        label: 答え
tips:
  - 指示は目的・前提・形式の3点がそろっているか、送る前に確かめるとよい。
  - 形式が決まっている作業では、入力と出力の例を1つ添えると意図が伝わりやすい。
  - うまくいった指示は保存し、条件だけ差し替えて再利用するとよい。
---

## 概要

AIに作業を頼むときの指示文を**プロンプト**と呼ぶ。曖昧な指示では、曖昧な答えが返りやすい。**目的・前提・形式**を具体的に書き、必要なら例を添えると、意図に近い答えを得やすい。

## 基礎文法

| 要素 | 例 |
| --- | --- |
| 目的 | 次の文章を3行で要約する |
| 前提 | 読む人は、初心者のエンジニア |
| 形式 | 箇条書きで、各行は30文字以内 |

## つまずきやすい点

- 1回で意図どおりにならないことも多い。結果を見て、足りない情報を足しながら、調整する
- 指示が長すぎると、重要な点が埋もれる。大事な条件を、はっきり目立たせる
- AIの答えは、誤りを含むことがある。重要な内容は、必ず確認する

## 実装例(コード)

```text
あなたは、初心者向けの技術解説の担当です。
次の文章を、3つの箇条書きで要約してください。
各行は30文字以内にしてください。

文章: ...
```
