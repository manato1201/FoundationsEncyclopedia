---
name: 転置インデックスの基礎
category: IT知識
subcategory: データベース
summary: 文書ごとに語を持つ代わりに、語ごとに「その語を含む文書の一覧」を持つことで、全文検索を高速にする索引。
operationSteps:
  - label: 文書を語に分ける
    note: 文書1はcatとdog、文書2はdogとbird、文書3はcatとbirdに分ける
  - label: 語ごとに文書一覧を作る
    note: catは文書1と3、dogは文書1と2、birdは文書2と3に現れる
  - label: 検索語を引く
    note: catとbirdの両方を含む文書を探すため、2つの一覧を取り出す
  - label: 一覧同士を突き合わせる
    note: 共通する文書番号だけを残す(AND検索)
  - label: 結果を返す
    note: 両方を含むのは文書3だけ
visual:
  kind: grid
  question: catとbirdの両方を含む文書は、どう絞り込む?
  legend:
    - { key: posting, label: その語を含む, tone: blue, mark: "●" }
    - { key: query, label: 検索語の行, tone: amber, mark: "検" }
    - { key: hit, label: 両方に共通, tone: green, mark: "✓" }
  rows: [cat, dog, bird]
  cols: [文書1, 文書2, 文書3]
  rowLabel: 語
  colLabel: 文書
  steps:
    - short: 語に分ける
      values: { "0,0": "●", "0,2": "●" }
      cells: { "0,0": posting, "0,2": posting }
      focus: ["0,0", "0,2"]
      verdict: まずcatの行。catを含むのは文書1と文書3
    - short: 一覧を作る
      values: { "1,0": "●", "1,1": "●", "2,1": "●", "2,2": "●" }
      cells: { "1,0": posting, "1,1": posting, "2,1": posting, "2,2": posting }
      verdict: dogは文書1と2、birdは文書2と3。語から文書へ引ける形になった
    - short: 検索語を引く
      cells: { "0,0": query, "0,2": query, "2,1": query, "2,2": query }
      focus: ["0,2", "2,2"]
      verdict: catの一覧{1,3}とbirdの一覧{2,3}を取り出す
    - short: 突き合わせる
      cells: { "0,2": hit, "2,2": hit }
      focus: ["0,2", "2,2"]
      callout: { value: "{1,3} ∩ {2,3}", label: AND検索 }
      verdict: 共通するのは文書3だけ。全文書を読み直さずに済む
    - short: 結果
      callout: { value: 文書3, label: catとbirdを含む }
      verdict: ○ 語ごとの一覧の集合演算で、全文検索の候補が絞れる
  summary: 語→文書一覧(ポスティングリスト)を持つと、検索は一覧の集合演算になる。
tips:
  - 語の分け方(形態素解析やn-gram)が検索の当たり外れを決める。言語に合う方式を選ぶ
  - 文書の更新時は古い語の一覧から外す必要があり、反映の遅れが起きやすい
  - 出現位置や頻度も一緒に持つと、フレーズ検索や関連度順の並び替えに使える
---

## 概要

転置インデックスは全文検索の土台。「文書→含まれる語」という向きを逆転させ、「語→その語を含む文書の一覧(ポスティングリスト)」を持つ。検索時は文書を全部読む代わりに、検索語の一覧同士を突き合わせる。

## 仕組み

- 登録時に文書を語へ分割し、語ごとに文書番号の一覧へ追加する
- AND検索は一覧の共通部分、OR検索は合併、NOT検索は差集合で表せる
- 一覧に出現位置や頻度を添えると、フレーズ検索や関連度スコアの計算に使える

```python
docs = {1: "cat dog", 2: "dog bird", 3: "cat bird"}
index = {}
for doc_id, text in docs.items():
    for word in text.split():
        index.setdefault(word, set()).add(doc_id)
print(index["cat"] & index["bird"])  # {3}
```

## つまずきやすい点

- B+木のような「値の範囲」で引く索引とは別物。文章の中の語を探すための構造
- 日本語は語の区切りが自明でないため、分割方式の選択が検索品質に直結する
- 索引は元データとは別に作られるため、更新の反映タイミング次第で検索結果が古くなることがある

## まとめ

転置インデックスは「語から文書を引く」逆向きの対応表。集合演算で候補を絞れることが、全文検索の速さの正体。
