---
name: メタプログラミングの基礎
category: プログラミング言語
subcategory: Ruby
masteryBadge: advanced
summary: 実行時にクラスやメソッドの定義そのものを操作する、Rubyの柔軟性を象徴する技法。
operationSteps:
  - label: "クラスやメソッドも実行時のオブジェクト"
    note: "定義そのものを、プログラムから操作できる"
  - label: "define_methodでメソッドを作る"
    note: "実行時に、名前を指定して、メソッドを定義する"
  - label: "sendで名前から呼び出す"
    note: "メソッド名を、変数で指定して、呼び出せる"
  - label: "method_missingで未定義の呼び出しを受ける"
    note: "存在しない名前の呼び出しを、動的に処理できる"
  - label: "使いすぎに注意する"
    note: "読みにくく、デバッグしにくくなる。必要な場面に絞る"
visual:
  kind: tree
  mode: tree
  question: get_nameを定義していないのに、なぜ呼べてしまう?
  legend:
    - key: defined
      label: 定義済みメソッド
      tone: blue
      mark: 定
    - key: generated
      label: 実行時に生成
      tone: green
      mark: 生
    - key: missing
      label: 未定義の呼び出し
      tone: pink
      mark: 未
  items:
    - id: cls
      label: AttributeBuilder
      note: クラスも実行時のオブジェクト
    - id: name
      label: name / name=
      parent: cls
      hidden: true
    - id: hp
      label: hp / hp=
      parent: cls
      hidden: true
    - id: mp
      label: mp / mp=
      parent: cls
      hidden: true
    - id: dyn
      label: DynamicAttributes
      note: method_missingの別例
      hidden: true
    - id: getname
      label: get_name(未定義)
      parent: dyn
      hidden: true
    - id: mm
      label: method_missing
      parent: dyn
      hidden: true
      note: 受け止めて処理
  valueLabel: 由来
  steps:
    - short: 実行時
      verdict: ○ クラス定義自体が実行されるコードなので操作できる
      state:
        cls: defined
      values:
        cls: class定義
      focus:
        - cls
    - short: define_method
      verdict: ○ [:name,:hp,:mp]を回して読み書きメソッドを生成する
      reveal:
        - name
        - hp
        - mp
      state:
        name: generated
        hp: generated
        mp: generated
      values:
        name: define_method
        hp: define_method
        mp: define_method
      run:
        - name
        - hp
        - mp
    - short: send
      verdict: ○ sendならメソッド名を変数で指定して呼べる
      values:
        name: send(:name)でも呼べる
      focus:
        - name
    - short: method_missing
      verdict: △ 別例のDynamicAttributesでは、get_nameは未定義でもmethod_missingが受けて"nameの値"を返す（AttributeBuilderとは別のクラス）
      reveal:
        - dyn
        - getname
        - mm
      state:
        getname: missing
        mm: defined
      values:
        getname: 定義なし
        mm: get_を捕捉
      focus:
        - getname
        - mm
    - short: 注意
      verdict: △ 静的に読めなくなる代償があるので、必要な場面に絞る
      state:
        cls: missing
      values:
        cls: 補完・ジャンプが効かない
      focus:
        - cls
  summary:
    title: 動的に作る2つの手
    columns:
      - define_method
      - method_missing
    rows:
      - label: メソッドは実在するか
        cells:
          - ○ 生成後は実在
          - △ 実在しない
      - label: 読みやすさ
        cells:
          - △ 生成箇所を探す
          - × 静的に読めない
    note: 対応できない名前はsuperでNoMethodErrorに戻す
tips:
  - method_missingでは対応できない名前を必ずsuperへ流し、エラーを握りつぶさないとよい。
  - 通常の定義で済むものは動的生成にせず、DSLなど必要な場面だけに絞るとよい。
  - 生成したメソッドは、respond_to?やmethodsで実在するか確かめてから使うとよい。
---

## 概要

メタプログラミングは、「コードを書くコード」を書く技法。Rubyはクラス定義自体が実行時のコードであるという特性上、メタプログラミングと非常に親和性が高く、`method_missing`や`define_method`を使って動的にメソッドを生成するライブラリ(Ruby on Railsの`ActiveRecord`等)が広く使われている。

## 基礎文法

```ruby
class DynamicAttributes
  def method_missing(name, *args)
    # 定義されていないメソッド呼び出しをここで捕捉できる
    if name.to_s.start_with?("get_")
      attr = name.to_s.sub("get_", "")
      "#{attr}の値"
    else
      super
    end
  end
end

DynamicAttributes.new.get_name # => "nameの値" (get_nameというメソッドは定義していない)
```

- `method_missing`: 未定義のメソッド呼び出しを横取りする
- `define_method`: 実行時に動的にメソッドを定義する

## つまずきやすい点

- `method_missing`を使うと、実際に呼び出せるメソッドが静的なコードから読み取れなくなる。IDEの補完やコードジャンプが効かなくなり、コードの可読性・保守性を犠牲にする代償が大きい
- `method_missing`をオーバーライドする際、対応できないメソッド名に対しては必ず`super`を呼んで元の挙動(`NoMethodError`)にフォールバックさせる必要がある。忘れると本来のエラーが握りつぶされ、デバッグが困難になる
- 過度なメタプログラミングは「魔法のように動くが中身が読めないコード」を生みやすい。動的な生成が本当に必要な場面(DSLの構築等)に限定し、通常のメソッド定義で済む場面では使わないのが望ましい

## 実装例(コード)

```ruby
class AttributeBuilder
  [:name, :hp, :mp].each do |attr|
    define_method(attr) { instance_variable_get("@#{attr}") }
    define_method("#{attr}=") { |value| instance_variable_set("@#{attr}", value) }
  end
end
```
