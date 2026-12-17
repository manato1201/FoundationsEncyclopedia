---
name: 配列とハッシュの基礎
category: プログラミング言語
subcategory: Ruby
summary: 順序で並べる配列と、キーで引くハッシュ。どちらもリテラルで書け、要素の追加・取得・走査が基本操作。
operationSteps:
  - label: 配列を作る
    note: "[ ] に要素を並べ、添字は0から数える"
  - label: 配列へ追加・取得する
    note: "<< で末尾へ足し、[添字] で取り出す"
  - label: ハッシュを作る
    note: "{ キー: 値 } で対応を書く"
  - label: ハッシュを引く・足す
    note: "[:キー] で読み、代入で新しい対応を足す"
  - label: eachで走査する
    note: 配列は要素、ハッシュはキーと値の組が渡る
visual:
  kind: grid
  question: 配列とハッシュに要素を足していくと、中身はどう見える?
  legend:
    - { key: arr, label: "配列の要素", tone: blue, mark: "配" }
    - { key: hash, label: "ハッシュの対応", tone: green, mark: "鍵" }
    - { key: added, label: "足した要素", tone: amber, mark: "+" }
  rows: ["fruits(配列)", "price(ハッシュ)"]
  cols: ["0 / :apple", "1 / :banana", "2 / :melon"]
  rowLabel: 変数
  colLabel: 添字 / キー
  steps:
    - short: 配列を作る
      cells: { "0,0": arr, "0,1": arr }
      values: { "0,0": "apple", "0,1": "banana" }
      verdict: 'fruits = ["apple", "banana"]。添字は0と1'
    - short: 追加・取得
      cells: { "0,2": added }
      values: { "0,2": "melon" }
      focus: ["0,2"]
      verdict: 'fruits << "melon" で末尾に足り、fruits[2] は "melon"'
    - short: ハッシュを作る
      cells: { "1,0": hash, "1,1": hash }
      values: { "1,0": "100", "1,1": "80" }
      verdict: "price = { apple: 100, banana: 80 }。キーはシンボル"
    - short: 引く・足す
      cells: { "1,2": added }
      values: { "1,2": "500" }
      focus: ["1,0", "1,2"]
      verdict: "price[:apple] は100。price[:melon] = 500 で対応が増える"
    - short: 走査する
      cells: { "0,0": arr, "1,0": hash }
      verdict: "○ eachでは配列は要素が、ハッシュはキーと値の組が順に渡る"
  summary: 配列は添字(0から)、ハッシュはキーで引く。追加は<<と代入、走査はeach。
tips:
  - 無いキーを引くとnilが返る。fetchを使うと例外で気づける。
  - 文字列の配列は%w[apple banana]と書くと引用符とカンマを省ける。
  - ハッシュのキーはシンボルに統一すると、文字列キーとの取り違えを防げる。
---

## 概要

配列は値を順序で並べる入れ物、ハッシュはキーと値の対応表。Rubyではどちらもリテラル(`[ ]`と`{ }`)で直接書け、設定やデータの受け渡しの中心になる。

## 基礎文法

```ruby
fruits = ["apple", "banana"]
fruits << "melon"        # 末尾へ追加
fruits[0]                # "apple"(添字は0から)
fruits[-1]               # "melon"(負の添字は末尾から)
fruits.length            # 3

price = { apple: 100, banana: 80 }  # キーはシンボル
price[:apple]            # 100
price[:melon] = 500      # 新しい対応を追加
price[:grape]            # nil(無いキーはnil)
```

- 配列の範囲外の添字はエラーでなく`nil`が返る
- ハッシュの`{ apple: 100 }`は`{ :apple => 100 }`の省略記法
- どちらも`each`で走査でき、配列は要素、ハッシュはキーと値の組が渡る

## つまずきやすい点

- `{ "apple" => 100 }`と`{ apple: 100 }`はキーが文字列かシンボルかで別物。`price["apple"]`では引けない
- 配列を代入してもコピーはされない。`b = a`のあと`b << x`すると`a`にも増える。複製は`dup`
- `fruits[10]`のような範囲外アクセスは`nil`になるため、添字の間違いに気づきにくい

## 実装例(コード)

```ruby
price = { apple: 100, banana: 80, melon: 500 }
fruits = %w[apple banana melon]

total = 0
fruits.each do |name|
  total += price[name.to_sym]
end
puts total # 680

price.each do |name, yen|
  puts "#{name}: #{yen}円"
end
```

## まとめ

順序が意味を持つなら配列、名前で引くならハッシュ。添字は0から、無い要素・キーは`nil`、という2点を押さえれば基本操作は一通り使える。
