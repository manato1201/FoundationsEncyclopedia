---
name: シンボルとは
category: プログラミング言語
subcategory: Ruby
masteryBadge: review
summary: 文字列に似ているが、同じ名前なら常に同一のオブジェクトを指す、Ruby独自の軽量な識別子。
operationSteps:
  - label: "シンボルを書く"
    note: ":name のように、コロンを付ける"
  - label: "同じ名前は同じオブジェクト"
    note: "同じシンボルは、常に1つのオブジェクトを指す"
  - label: "文字列は通常、毎回別のオブジェクト"
    note: "通常は同じ内容の文字列でも別のオブジェクトになる（凍結文字列リテラルでは再利用）"
  - label: "ハッシュのキーに使う"
    note: "{ name: \"A\" } のように、キーとして、よく使う"
  - label: "識別子として軽い"
    note: "比較が速く、メモリも節約できる"
visual:
  kind: compare
  question: ':activeと"active"は、見た目が同じなのに何が違う?'
  columns:
    - id: sym
      label: シンボル :active
      tag: SYMBOL
      tone: green
      units:
        count: 6
        cols: 6
        label: オブジェクト
    - id: str
      label: 文字列 "active"
      tag: STRING
      tone: amber
      units:
        count: 6
        cols: 6
        label: オブジェクト
  steps:
    - short: 書く
      verdict: ○ :activeと書くと、名前を表すオブジェクトになる
      cells:
        sym:
          lit: 1
          mark: good
          text: ':active が1つ'
        str:
          lit: 1
          mark: fair
          text: '"active" が1つ'
    - short: 同一
      verdict: ○ :activeを何度書いても同じ1つを指す(object_idが一致)
      cells:
        sym:
          lit: 1
          mark: good
          text: 書くたび同じ1つを指す
          note: object_id一致
        str:
          lit: 3
          order: row
          mark: fair
          text: 書くたび増えていく
    - short: 文字列
      verdict: △ 文字列は通常、同じ内容でも毎回別のオブジェクトになる
      cells:
        sym:
          lit: 1
          mark: good
          text: 増えない
        str:
          lit: 6
          order: row
          mark: poor
          text: 通常は6回書けば6個できる
          note: 通常はobject_id不一致（frozen_string_literal有効時は同じ凍結文字列が再利用される）
    - short: キー
      verdict: '○ { name: "Alice" } のようにハッシュのキーで頻出する'
      cells:
        sym:
          lit: 2
          mark: good
          text: 'name: role: がキー'
        str:
          lit: 2
          mark: fair
          text: '"name"もキーにできる'
    - short: 軽い
      verdict: ○ 同一性の比較で済むため、識別子として軽い
      cells:
        sym:
          lit: 1
          mark: good
          text: 名前・識別子向き
        str:
          lit: 6
          mark: fair
          text: 値そのもの向き
  summary:
    title: 使い分け
    columns:
      - シンボル
      - 文字列
    rows:
      - label: 向いているもの
        cells:
          - ○ 名前・識別子
          - ○ 値そのもの
      - label: '==で比べると'
        cells:
          - × 文字列とは常にfalse
          - × シンボルとは常にfalse
    note: 外部データのキーは文字列のことが多い
tips:
  - 値が取れないときは、キーがシンボルか文字列かを確認し、両対応の取り出しにするとよい。
  - ユーザー入力をto_symで増やし続けず、名前として決まったものだけシンボルにするとよい。
  - 速さだけで選ばず、名前・識別子として使う場面にシンボルを絞るとよい。
---

## 概要

シンボル(`:name`のように`:`から始まる)は、文字列に似た「名前を表すオブジェクト」だが、文字列とは異なり同じ名前のシンボルは常に同一のオブジェクトを指す(イミュータブルで、一度作られたら使い回される)。ハッシュのキーやメソッド名の参照など、「値そのものではなく名前・識別子として使いたい」場面で好んで使われる。

## 基礎文法

```ruby
status = :active   # シンボル
name = "active"    # 文字列(見た目の値は同じでも別物)

status.object_id == :active.object_id # true (同じシンボルは常に同一オブジェクト)
name.object_id == "active".object_id  # false (毎回新しい文字列オブジェクトが作られる)

# ハッシュのキーとして頻出
user = { name: "Alice", role: :admin }
```

## つまずきやすい点

- シンボルと文字列は`==`で比較すると常にfalseになる(`:active == "active"`はfalse)。外部から受け取ったデータ(JSON等)は文字列キーになっていることが多く、シンボルキーのハッシュと混同すると値が取得できないバグになりやすい
- シンボルはイミュータブルであり、一度作られると基本的にガベージコレクションされない(Rubyのバージョンによって挙動は異なる)。ユーザー入力のような動的な値を安易に`to_sym`でシンボル化し続けると、メモリを圧迫することがある
- 「文字列より速いから」という理由だけでシンボルを多用すると、意味が異なるものを同じ扱いにしてしまうことがある。あくまで「名前・識別子」として使うのが適切な場面に限定するのがよい

## 実装例(コード)

```ruby
# 文字列キーとシンボルキーが混在するハッシュへの安全なアクセス例
def get_role(user)
  user[:role] || user["role"] || :guest
end
```
