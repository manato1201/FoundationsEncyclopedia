---
name: 文字列の基礎
category: プログラミング言語
subcategory: Ruby
summary: "二重引用符では式展開とエスケープが効き、単一引用符ではほぼそのまま。破壊的メソッドの!にも注意。"
operationSteps:
  - label: 文字列を作る
    note: 二重引用符と単一引用符で扱いが違う
  - label: 式展開で埋め込む
    note: "#{} の中に式を書くと値が差し込まれる"
  - label: 連結と繰り返し
    note: + でつなぎ、* で繰り返す
  - label: 分割と結合
    note: splitで配列へ、joinで文字列へ戻す
  - label: 破壊的メソッドに注意する
    note: "!付きは元の文字列そのものを書き換える"
visual:
  kind: trace
  language: ruby
  question: nameをupcase!したあと、元の変数の中身はどうなっている?
  code: |-
    name = "alice"
    greeting = "こんにちは、#{name}さん"
    puts greeting
    puts "a" + "b", "ab" * 3
    parts = "a,b,c".split(",")
    puts parts.join("-")
    name.upcase!
    puts name
  vars:
    - { id: name, label: name }
    - { id: greeting, label: greeting }
    - { id: parts, label: parts }
  panes: [vars, output]
  steps:
    - short: 作る
      line: 1
      set: { name: "alice", greeting: "(まだ)", parts: "(まだ)" }
      verdict: 二重引用符で文字列を作る
    - short: 式展開
      line: 2
      set: { greeting: "こんにちは、aliceさん" }
      verdict: "#{} の中の name が値に置き換わって埋め込まれる"
    - short: 連結と繰り返し
      line: 4
      output: "こんにちは、aliceさん
ab
ababab"
      verdict: '"a" + "b" は "ab"、"ab" * 3 は "ababab" になる'
    - short: 分割と結合
      line: 6
      set: { parts: '["a", "b", "c"]' }
      output: "a-b-c"
      verdict: split(",") で配列になり、join("-") でつなぎ直せる
    - short: 破壊的メソッド
      line: 8
      set: { name: "ALICE" }
      output: "ALICE"
      verdict: "○ upcase! は新しい文字列でなく name 自身を書き換える"
  summary: 式展開は二重引用符だけ。!付きメソッドは元の文字列を書き換える。
tips:
  - 式展開もエスケープも要らない文字列は単一引用符で意図を明確にできる。
  - 文字列の連結を繰り返す場面では<<やjoinの方が無駄な生成を減らせる。
  - frozen_string_literalが有効な環境では、文字列リテラルは書き換えられない。
---

## 概要

Rubyの文字列は、二重引用符`"..."`と単一引用符`'...'`で扱いが違う。二重引用符では式展開`#{}`と`\n`などのエスケープが効き、単一引用符ではほぼ書いたままになる。

## 基礎文法

```ruby
name = "alice"
greeting = "こんにちは、#{name}さん" # 式展開
puts greeting                        # こんにちは、aliceさん
puts 'こんにちは、#{name}さん'        # そのまま表示される

"ab" + "cd"   # "abcd"(連結)
"ab" * 3      # "ababab"(繰り返し)
"a,b,c".split(",")        # ["a", "b", "c"]
["a", "b", "c"].join("-") # "a-b-c"
"  hi  ".strip            # "hi"(前後の空白を除去)
```

- 数値から文字列へは`to_s`、文字列から数値へは`to_i` / `to_f`
- 比較は`==`で中身を比べる。`equal?`は同じオブジェクトかどうか

## つまずきやすい点

- `upcase`は新しい文字列を返し元はそのまま、`upcase!`は元を書き換える。`!`付きは変化が無かったときに`nil`を返すものもある
- `"abc" + 123`はエラー。連結前に`123.to_s`するか式展開`"abc#{123}"`を使う
- 同じ内容の文字列リテラルでも、書くたびに別オブジェクトになるのが既定の挙動

## 実装例(コード)

```ruby
line = "apple,100"
name, price = line.split(",")
puts "#{name}は#{price.to_i * 2}円(2個分)" # appleは200円(2個分)

words = []
words << "Ruby"
words << "文字列"
puts words.join(" / ") # Ruby / 文字列
```

## まとめ

埋め込みが要るなら二重引用符と式展開、分割・結合は`split` / `join`。`!`付きメソッドが元を書き換える点だけは常に意識する。
