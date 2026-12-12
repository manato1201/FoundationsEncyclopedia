---
name: モジュールとMix-in
category: プログラミング言語
subcategory: Ruby
summary: インスタンス化できない名前空間・機能のまとまりを、クラスに「取り込む」ことで多重継承に似た効果を得る仕組み。
operationSteps:
  - label: "moduleでメソッドをまとめる"
    note: "インスタンス化できない、機能のまとまりを作る"
  - label: "includeでクラスに取り込む"
    note: "クラスに、メソッドが加わる(Mix-in)"
  - label: "複数のモジュールを取り込む"
    note: "1つのクラスに、複数の機能を足せる"
  - label: "名前空間としても使う"
    note: "クラス名の衝突を、避ける"
  - label: "継承の代わりに機能を組み合わせる"
    note: "単一継承の制限を、Mix-inで補う"
visual:
  kind: tree
  mode: stack
  question: Moneyに比較のメソッドを書いていないのに、greater_than?が使えるのはなぜ?
  legend:
    - key: own
      label: クラス自身
      tone: blue
      mark: 自
    - key: mix
      label: Mix-inしたモジュール
      tone: green
      mark: 混
    - key: parent
      label: 親クラス
      tone: gray
      mark: 親
  items:
    - id: money
      label: Money
      note: <=>だけ定義
    - id: comp
      label: Comparable2
      note: greater_than?を持つ
      hidden: true
    - id: enum
      label: Enumerable2
      note: averageを持つ
      hidden: true
    - id: ns
      label: 名前空間
      note: 同名クラスの区別
      hidden: true
    - id: object
      label: Object
      note: 単一継承の親
  valueLabel: 探索順
  steps:
    - short: module
      verdict: ○ Comparable2はインスタンス化できない機能のまとまり
      reveal:
        - comp
      order:
        - comp
        - money
        - enum
        - object
        - ns
      state:
        comp: mix
        money: own
        object: parent
      values:
        comp: 定義しただけ
      focus:
        - comp
    - short: include
      verdict: ○ includeでgreater_than?がMoneyのメソッドとして使える
      order:
        - money
        - comp
        - enum
        - object
        - ns
      values:
        money: 1番目
        comp: 2番目
        object: 3番目
      run:
        - money
        - comp
    - short: 複数
      verdict: ○ 取り込み順の例としてEnumerable2も足せて、後から入れた方が先に探される（averageを使うにはsumとcountの定義が別途必要）
      reveal:
        - enum
      order:
        - money
        - enum
        - comp
        - object
        - ns
      state:
        enum: mix
      values:
        money: 1番目
        enum: 2番目
        comp: 3番目
        object: 4番目
      focus:
        - enum
    - short: 名前空間
      verdict: ○ モジュールは同名クラスの衝突を避ける区切りにもなる（名前空間用は祖先チェーンに入らない）
      reveal:
        - ns
      order:
        - money
        - enum
        - comp
        - object
        - ns
      enabled:
        ns: false
      values:
        ns: 区切り（探索順に入らない）
      focus:
        - ns
    - short: 組み合わせ
      verdict: ○ 親はObject1つでも、機能はモジュールで組み合わせられる
      order:
        - money
        - enum
        - comp
        - object
        - ns
      result: 'Money.new(100).greater_than?(Money.new(50)) # true'
      run:
        - money
        - enum
        - comp
  summary: 単一継承の制限を、includeしたモジュールの積み重ね(祖先チェーン)で補う
tips:
  - 同名メソッドの優先が怪しいときは、ancestorsで探索順をその場で確かめるとよい。
  - インスタンスへ足すならinclude、クラス自身へ足すならextendと分けて使うとよい。
  - モジュールはComparableのように責務を1つに絞り、由来を追える大きさに保つとよい。
---

## 概要

モジュール(`module`)は、クラスと似ているがインスタンス化できない、メソッドや定数のまとまり。`include`でクラスに取り込む(Mix-inする)と、そのモジュールのメソッドがクラスのインスタンスメソッドとして使えるようになる。Rubyは単一継承の言語だが、Mix-inにより複数のモジュールの機能を1つのクラスに組み合わせられる。

## 基礎文法

```ruby
module Comparable2
  def greater_than?(other)
    (self <=> other) > 0
  end
end

class Money
  include Comparable2
  attr_reader :amount
  def initialize(amount) = @amount = amount
  def <=>(other) = amount <=> other.amount
end

Money.new(100).greater_than?(Money.new(50)) # true
```

- `include`: インスタンスメソッドとしてMix-inする
- `extend`: そのオブジェクト(またはクラス自身)の特異メソッド・クラスメソッドとしてMix-inする

## つまずきやすい点

- 複数のモジュールを`include`すると、メソッド探索順序(祖先チェーン、`ancestors`メソッドで確認可能)によって、同名メソッドがあった場合にどちらが優先されるかが決まる。後から`include`したモジュールの方が優先されるという順序を意識していないと、意図しないメソッドが呼ばれることがある
- `include`と`extend`を混同しやすい。「インスタンスに機能を足したいのか、クラス自身(クラスメソッド)に機能を足したいのか」で使い分けが必要
- モジュールを多用しすぎると、あるメソッドが実際にはどのモジュール由来なのかを追うのが難しくなる。Rubyの標準ライブラリの`Comparable`や`Enumerable`のように、明確に単一の責務を持つモジュールに限定するのが望ましい

## 実装例(コード)

```ruby
module Enumerable2
  def average
    sum.to_f / count
  end
end

class NumberList
  include Enumerable2
  # sumやcountを自前で実装する必要はなく、Array由来の実装を利用する構成も可能
end
```
