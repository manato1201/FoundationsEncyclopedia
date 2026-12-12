---
name: "キーワード検索と意味検索の違い"
category: IT知識
subcategory: "AI基礎"
summary: "言葉が一致するものを探すキーワード検索と、意味が近いものを探す意味検索の、得意なことの違い。"
claim: "キーワード検索は言葉の一致を、意味検索は意味の近さを探す。"
operationSteps:
  - label: "探したい内容を考える"
    note: "固有名詞や型番のように、言葉そのものを探したいのか、言い回しが違っても意味が近いものを探したいのかを分ける"
  - label: "キーワード検索: 言葉の一致を調べる"
    note: "入力した語が、文書の中に含まれているかを調べる。表記が違うと言い換えを取りこぼしやすい"
  - label: "意味検索: ベクトルにして近さを調べる"
    note: "文章をベクトルにして、意味が近い文書を探す。言い回しが違っても、見つかりやすい"
  - label: "結果を比べる"
    note: "意味検索は、関係の薄い結果を拾う場合がある。キーワード検索は、言い換えに弱い"
  - label: "併用して補い合う"
    note: "両方を組み合わせる(ハイブリッド検索)と、それぞれの弱点を補える"
quiz:
  - question: "型番のように、厳密な一致が必要な検索に向きやすいのはどれか"
    choices:
      - "キーワード検索"
      - "意味検索だけ"
      - "どちらも向かない"
    answer: 0
    explanation: "言葉そのものの一致を調べるキーワード検索は、型番に向く。"
visual:
  columns:
    - id: kw
      label: キーワード検索
      tag: 言葉の一致
      tone: cyan
      units:
        cols: 4
        count: 12
        label: 文書（点灯は目安）
    - id: sem
      label: 意味検索
      tag: 意味の近さ
      tone: violet
      units:
        cols: 4
        count: 12
        label: 文書（点灯は目安）
  kind: compare
  question: 「返品の方法」で検索すると、どちらが何を見つける?
  steps:
    - cells:
        kw:
          lit: 3
          order: row
          text: 型番など言葉そのものを探す
        sem:
          lit: 3
          order: row
          text: 言い回しが違っても意味で探す
      short: 探し方を分ける
      verdict: 固有名詞を探すのか、意味が近いものを探すのかを先に分ける。点灯数は実際の件数ではなく、拾う広さの相対的な目安
    - cells:
        kw:
          lit: 4
          mark: fair
          order: row
          text: 「返品」を含む文書だけ見つかる
        sem:
          lit: 3
          order: row
          text: まだ検索していない
      short: 言葉の一致
      verdict: △ 「返却の手続き」と書かれた文書は、言葉が違うため取りこぼしやすい
    - cells:
        kw:
          lit: 4
          order: row
          text: 一致した文書のまま
        sem:
          lit: 7
          mark: good
          order: row
          text: 「返却の手続き」も見つかる
      short: 意味の近さ
      verdict: ○ ベクトルの近さで探すので、言い換えでも見つかりやすい
    - cells:
        kw:
          lit: 4
          mark: good
          order: row
          text: 型番・エラーコードは確実
        sem:
          lit: 9
          mark: fair
          order: row
          text: 関係の薄い結果も混ざる
      short: 結果を比べる
      verdict: △ 意味検索は拾いすぎ、キーワード検索は言い換えに弱い
    - cells:
        kw:
          lit: 6
          mark: good
          order: row
          text: 厳密な一致を担当
        sem:
          lit: 7
          mark: good
          order: row
          text: 言い換えを担当
      short: 併用する
      verdict: ○ ハイブリッド検索で弱点を補い合う。スコアの合わせ方の調整は要る
  summary:
    columns:
      - キーワード検索
      - 意味検索
    rows:
      - cells:
          - 言葉の一致
          - 意味の近さ
        label: 探し方
      - cells:
          - 型番・固有名詞・完全一致
          - 言い換え・曖昧な質問
        label: 得意
      - cells:
          - 表記の揺れ・言い換え
          - 厳密な一致・拾いすぎ
        label: 弱い点
tips:
  - 型番やエラーコードの検索では、意味検索だけに任せず言葉の一致も確かめるとよい。
  - 言い換えが多い社内文書では、代表的な言い回しで検索して漏れを確かめる。
  - 併用する場合は、両方の結果の並べ方を実際の質問で調整して確かめる。
---

## 概要

**キーワード検索**は、入力した語が文書に含まれているかを探す。**意味検索**は、文章を数値の並び(ベクトル)にして、意味の近さで探す。たとえば「返品の方法」で、「返却の手続き」を含む文書を見つけるのは、意味検索が得意。

## 基礎文法

| 観点 | キーワード検索 | 意味検索 |
| --- | --- | --- |
| 探し方 | 言葉の一致 | 意味の近さ |
| 得意 | 型番・固有名詞・完全一致 | 言い換え・曖昧な質問 |
| 弱い点 | 表記の揺れ・言い換え | 固有名詞の厳密な一致 |

## つまずきやすい点

- 意味検索でも、必ず正しい結果が出るわけではない。関係の薄い結果が混ざる場合がある
- 型番やエラーコードのように、厳密な一致が必要なものは、キーワード検索のほうが確実
- 両方を組み合わせる場合は、結果の並べ方(スコアの合わせ方)を調整する必要がある

## 実装例(コード)

```python
# 擬似コード: ハイブリッド検索
keyword_hits = keyword_search(query)
semantic_hits = vector_search(embed(query))
results = merge(keyword_hits, semantic_hits)
```
