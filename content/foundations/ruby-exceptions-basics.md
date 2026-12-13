---
name: 例外処理(begin/rescue/ensure)の基礎
category: プログラミング言語
subcategory: Ruby
summary: raiseで例外を投げ、rescueで種類ごとに受け止め、ensureで後片付けを必ず実行する仕組み。
operationSteps:
- label: 例外が起きうる処理
  note: 割り算など失敗しうる箇所をbeginで囲む
- label: 例外が発生する
  note: 0除算でZeroDivisionErrorが投げられる
- label: rescueで受け止める
  note: 種類を指定して処理を分ける
- label: ensureで後片付け
  note: 成否によらず必ず実行される
- label: 処理を続ける
  note: 例外を処理すればプログラムは止まらない
visual:
  kind: graph
  directed: true
  question: 10/0で例外が出ると、流れはどこを通って終わる?
  legend:
  - key: normal
    label: 通常の流れ
    tone: blue
    mark: →
  - key: thrown
    label: 例外
    tone: pink
    mark: 投
  - key: done
    label: 必ず通る
    tone: green
    mark: ✓
  nodes:
  - id: beg
    label: begin
    x: 10
    y: 50
  - id: div
    label: 10 / 0
    x: 32
    y: 50
  - id: assign
    label: resultへ代入
    x: 54
    y: 84
  - id: rescue
    label: rescue
    x: 56
    y: 20
  - id: ensure
    label: ensure
    x: 78
    y: 42
  - id: puts
    label: 処理の続き
    x: 92
    y: 76
  edges:
  - from: beg
    to: div
  - from: div
    to: assign
  - from: div
    to: rescue
  - from: assign
    to: ensure
  - from: rescue
    to: ensure
  - from: ensure
    to: puts
  steps:
  - short: 囲む
    nodes:
      beg: normal
    focus:
    - beg
    verdict: 失敗しうる処理をbeginで囲む
  - short: 例外発生
    nodes:
      div: thrown
      assign: thrown
    edges:
      beg>div: normal
    focus:
    - div
    - assign
    notes:
      assign: 代入は起きない
    verdict: 10/0でZeroDivisionErrorが投げられ、代入の道には進まない
  - short: rescue
    nodes:
      rescue: normal
    edges:
      div>rescue: thrown
    focus:
    - rescue
    notes:
      rescue: result = -1
    verdict: 種類が一致するrescue節に入り、resultは-1になる
  - short: ensure
    nodes:
      ensure: done
    edges:
      rescue>ensure: done
    focus:
    - ensure
    notes:
      ensure: 後片付け
    verdict: ensure節は成否によらず必ず実行される
  - short: 続ける
    nodes:
      puts: done
    edges:
      ensure>puts: done
    focus:
    - puts
    notes:
      puts: result=-1
    verdict: ○ 例外を処理したのでプログラムは止まらず、result=-1のまま次へ進む
  summary: rescueで種類ごとに受け止め、ensureの後片付けは必ず通る。
tips:
- rescueで全例外を握り潰すと不具合が見えなくなる。種類を指定して受ける
- ファイルの後片付けはブロック付きopenに任せるとensureを書かずに済む
- 自作例外はStandardErrorを継承する。rescueの既定はStandardError系だけ受ける
---

## 概要

例外処理は、失敗した箇所から処理を中断し、受け止める場所へ制御を移す仕組み。Rubyでは`begin`で囲み、`rescue`で例外の種類ごとに受け止め、`ensure`で後片付けを必ず実行する。

## 基礎文法

```ruby
begin
  result = 10 / 0
rescue ZeroDivisionError
  result = -1
ensure
  puts "後片付け"  # 成否によらず実行される
end
```

自分で例外を投げるには`raise`を使う。例外クラスは`StandardError`を継承して定義するのが慣例で、`rescue`で種類を省略すると`StandardError`系だけを受け止める。

```ruby
class InvalidAgeError < StandardError; end

begin
  raise InvalidAgeError, "年齢が不正"
rescue InvalidAgeError => e
  puts e.message  # 年齢が不正
end
```

## つまずきやすい点

- 種類を指定しない`rescue`で全てを受け止めると、本来直すべき不具合まで握り潰してしまう。想定する例外の種類を指定する
- `ensure`は`return`で抜ける場合も実行される。ファイルや接続の後片付けはここに置くか、ブロック付きの`File.open`に任せる
- メソッド全体を囲む場合は`begin`を省略して`def`直下に`rescue`を書ける

## 実装例(コード)

```ruby
def parse_age(text)
  age = Integer(text)
  raise ArgumentError, "負の年齢" if age.negative?
  age
rescue ArgumentError => e
  puts "入力エラー: #{e.message}"
  nil
end

p parse_age("20")   # 20
p parse_age("abc")  # 入力エラーと表示してnil
```
