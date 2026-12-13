---
name: "要件定義の基礎(機能要件と非機能要件)"
category: "IT知識"
subcategory: "ソフトウェア工学・開発プロセス"
summary: "作るものの要求を、機能要件と非機能要件に分け、検証できる形で書き留める工程。曖昧な要望をそのまま実装に渡さないための翻訳作業。"
operationSteps:
  - label: "関係者から要望を集める"
    note: "利用者・運用者・発注者の声を分けて聞く"
  - label: "機能要件に分ける"
    note: "システムが何をするかを列挙する"
  - label: "非機能要件を数値で決める"
    note: "性能・可用性・セキュリティを測れる形にする"
  - label: "優先順位と範囲外を決める"
    note: "作らないものも明記する"
  - label: "受け入れ条件で合意する"
    note: "どうなれば完成かを先に決める"
visual:
  kind: zones
  question: "集めた要望は、どう仕分けされて合意になる?"
  legend:
    - { key: raw, label: "生の要望", tone: gray, mark: "?" }
    - { key: func, label: "機能要件", tone: blue, mark: "機" }
    - { key: nonfunc, label: "非機能要件", tone: violet, mark: "非" }
    - { key: out, label: "範囲外", tone: pink, mark: "外" }
    - { key: agreed, label: "合意済み", tone: green, mark: "○" }
  zones:
    - { id: hearing, label: "ヒアリング", note: "要望の置き場" }
    - { id: spec, label: "要件定義書", note: "仕分け先" }
    - { id: agreed, label: "合意・受け入れ条件" }
  items:
    - { id: search, label: "商品を検索したい" }
    - { id: fast, label: "検索は速く" }
    - { id: recommend, label: "おすすめ表示" }
    - { id: backup, label: "障害でも止まらない" }
  steps:
    - short: "集める"
      place: { search: hearing, fast: hearing, recommend: hearing, backup: hearing }
      state: { search: raw, fast: raw, recommend: raw, backup: raw }
      zoneFocus: [hearing]
      verdict: "要望はまだ検証できない言い方のまま集まる"
    - short: "機能要件"
      place: { search: spec }
      state: { search: func }
      highlight: [search]
      verdict: "○ 「商品名で検索し、一覧を返す」のように動作として書く"
    - short: "非機能要件"
      place: { fast: spec, backup: spec }
      state: { fast: nonfunc, backup: nonfunc }
      highlight: [fast, backup]
      verdict: "△ 「速く」「止まらない」は数値化して初めて要件になる"
    - short: "範囲外"
      state: { recommend: out }
      highlight: [recommend]
      verdict: "おすすめ表示は今回は作らない、と明記して期待のずれを防ぐ"
    - short: "合意"
      place: { search: agreed, fast: agreed, backup: agreed }
      state: { search: agreed, fast: agreed, backup: agreed }
      zoneFocus: [agreed]
      verdict: "○ 「検索は通常時2秒以内」「月間稼働率99.9%」のように数値化し、受け入れ条件とセットで合意した3件だけが開発の対象になる"
  summary: "要望を機能・非機能・範囲外に仕分けし、検証できる形にしてから合意する。"
tips:
  - "「速く」「使いやすく」が出たら、測り方と目標値をその場で聞き返すとよい"
  - "作らないものを文書に残すと、後からの「当然あると思った」を防げる"
  - "受け入れ条件は要件と対で書き、テスト項目へそのまま転用できる形にするとよい"
---

## 概要

要件定義は、関係者の要望を「システムが何をするか(機能要件)」と「どの水準で動くか(非機能要件)」に分け、検証できる形で書き留める工程。設計や実装の前に、作るものと作らないものを合意しておくための翻訳作業である。

## 仕組み

- **機能要件**: 入力に対してシステムが行う動作。例「商品名で検索し、一致する商品の一覧を返す」
- **非機能要件**: 性能・可用性・セキュリティ・運用などの水準。例「検索結果は通常時2秒以内に返す」「計画停止を除き月間稼働率99.9%」のように数値で書く
- **受け入れ条件**: その要件を満たしたと判断する確認方法。テスト項目の元になる

数値の例はあくまで書き方の見本で、目標値は案件ごとに決める。

## つまずきやすい点

- 「速い」「止まらない」のような形容詞のまま合意すると、完成後に合否を判定できない。測り方と目標値まで決める
- 機能要件だけを並べて非機能要件を後回しにすると、性能や可用性の作り直しが終盤に発生しやすい
- 範囲外を書かないと、関係者ごとに「当然含まれる」範囲がずれたまま進む

## 操作例

要望「検索を速くしてほしい」を要件に直す例。

1. 誰が・どの画面で・何件規模のデータを検索するかを聞く
2. 「商品10万件に対し、検索結果の表示開始まで通常時2秒以内」のように条件と数値を付ける
3. 計測方法(本番相当データでの計測など)を受け入れ条件として併記する
