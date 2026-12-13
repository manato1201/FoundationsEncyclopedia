---
name: クラスと継承の基礎
category: プログラミング言語
subcategory: Ruby
summary: classでデータと振る舞いをまとめ、initializeで初期化し、<で継承して共通部分を引き継ぐ。
operationSteps:
- label: クラスを定義する
  note: class名は大文字で始める
- label: initializeで初期化する
  note: newのときに呼ばれ、インスタンス変数を入れる
- label: メソッドを定義する
  note: defで振る舞いを書く
- label: 継承する
  note: < 親クラスで共通部分を引き継ぐ
- label: 上書きとsuper
  note: 同名メソッドで上書きし、superで親を呼べる
visual:
  kind: tree
  mode: tree
  question: DogはAnimalから何を引き継ぎ、何を上書きする?
  valueLabel: 状態
  legend:
  - key: inherit
    label: 引き継いだ
    tone: blue
  - key: override
    label: 上書きした
    tone: amber
  items:
  - id: animal
    label: Animal
    tag: class
  - id: dog
    label: Dog
    parent: animal
    tag: class
  - id: cat
    label: Cat
    parent: animal
    tag: class
    hidden: true
  steps:
  - values:
      animal: 'speak="..."'
    short: クラス定義
    verdict: Animalにnameとspeakを定義する
  - values:
      animal: name="ポチ"(Animalの例)
    focus:
    - animal
    short: initialize
    verdict: Animal.new("ポチ")でinitializeが呼ばれ@nameに入る
  - state:
      dog: inherit
    values:
      dog: 'speak="..."'
    focus:
    - dog
    short: メソッド
    verdict: Dogは親のspeakをそのまま引き継ぐ
  - reveal:
    - cat
    state:
      cat: inherit
    values:
      cat: 'speak="..."'
    short: 継承
    verdict: CatもAnimalを継承し、共通部分を共有する
  - state:
      dog: override
    values:
      dog: 'speak="ワン"'
    focus:
    - dog
    short: 上書き
    verdict: ○ Dogがspeakを上書きすると「ワン」が返り、Catは親のまま
  summary: 共通部分は親に置いて継承し、違う部分だけ子で上書きする。
tips:
- インスタンス変数は@付き。attr_readerを書くと読み取りメソッドが自動で生える
- initializeでsuperを呼ぶと親の初期化も実行される。呼び忘れに注意する
- Rubyの継承は単一継承。横断的な機能はモジュールのincludeで混ぜる
---

## 概要

クラスはデータ(インスタンス変数)と振る舞い(メソッド)をまとめる単位。`new`でインスタンスを作ると`initialize`が呼ばれて初期化される。`<`で継承すると、親クラスのメソッドを引き継ぎ、違う部分だけ上書きできる。

## 基礎文法

```ruby
class Animal
  attr_reader :name

  def initialize(name)
    @name = name
  end

  def speak
    "..."
  end
end

class Dog < Animal
  def speak
    "ワン"
  end
end

dog = Dog.new("ポチ")
puts dog.name   # ポチ
puts dog.speak  # ワン
```

`attr_reader :name`は`@name`を返すメソッドを自動定義する。親のメソッドを呼びたい場合は`super`を使う。

## つまずきやすい点

- インスタンス変数は`@`付きで書く。`@`を付け忘れるとローカル変数になり、メソッドをまたいで保持されない
- 子クラスの`initialize`で親の初期化も必要なら`super`を呼ぶ。呼び忘れると親側のインスタンス変数が未設定になる
- Rubyは単一継承のみ。複数の機能を混ぜたい場合はモジュールを`include`する

## 実装例(コード)

```ruby
class Counter
  def initialize
    @count = 0
  end

  def increment
    @count += 1
  end

  attr_reader :count
end

c = Counter.new
c.increment
c.increment
puts c.count  # 2
```
