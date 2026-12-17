---
name: Procとlambdaの基礎
category: プログラミング言語
subcategory: Ruby
summary: ブロックをオブジェクト化したのがProc。lambdaは引数の数に厳しく、returnが自分の中だけで完結する。
operationSteps:
  - label: Procを作る
    note: Proc.newやprocで、ブロックを値として持つ
  - label: callで呼び出す
    note: 変数に入れた処理を後から実行できる
  - label: lambdaを作る
    note: ->(引数) { } の形で書ける
  - label: 引数の厳しさを比べる
    note: lambdaは引数の数が合わないとエラーになる
  - label: returnの範囲を比べる
    note: Procのreturnは外のメソッドまで抜ける
visual:
  kind: trace
  language: ruby
  question: Procとlambdaでreturnを書くと、どこまで戻ってしまう?
  code: |-
    def wp
      p = Proc.new { return "proc" }
      p.call
      "最後"
    end
    def wl
      l = -> { return "lambda" }
      l.call
      "最後"
    end
    puts wp
    puts wl
  vars:
    - id: proc_result
      label: Proc側
    - id: lambda_result
      label: lambda側
  panes: [vars, stack, output]
  steps:
    - short: Procを作る
      line: 2
      set: { proc_result: "実行中", lambda_result: "まだ" }
      stack: [{ fn: "wp", note: "Procを値化" }]
      verdict: ブロックがProcオブジェクトとして変数pに入る
    - short: callで呼ぶ
      line: 3
      stack: [{ fn: "wp", note: "p.call" }]
      verdict: p.callで中のreturnが実行される
    - short: lambdaを作る
      line: 7
      set: { proc_result: "proc" }
      stack: [{ fn: "wl", note: "lambda作成" }]
      verdict: Procのreturnはwp自体を終わらせ、最後の行に進まない
    - short: 引数の厳しさ
      line: 8
      stack: [{ fn: "wl", note: "l.call" }]
      verdict: "この呼び出しは引数0個で一致する。数が合わないとlambdaはArgumentErrorになる(Procは緩い)"
    - short: returnの範囲
      line: 12
      set: { lambda_result: "最後" }
      output: "proc
最後"
      stack: [{ fn: "トップ", note: "出力済み" }]
      verdict: "○ lambdaのreturnはlambdaの中だけで終わり、メソッドは最後まで進む"
  summary: lambdaは引数とreturnの振る舞いが通常のメソッドに近く、Procはブロックそのまま。
tips:
  - 新しく書くコールバックは、引数チェックの効くlambdaを既定にすると事故が減る。
  - メソッドへブロックとして渡し直すときは、引数に&を付けて展開する。
  - シンボルをブロック化する&:upcaseのような省略記法もProcの応用である。
---

## 概要

ブロックは通常その場でメソッドへ渡すだけだが、オブジェクト化すると変数に入れて後から呼んだり、複数渡したりできる。そのオブジェクトが`Proc`で、`lambda`はメソッドに近い厳密な振る舞いを持つ特別なProc。

## 基礎文法

```ruby
double = Proc.new { |n| n * 2 }
double.call(21) # 42

triple = ->(n) { n * 3 } # lambdaの短い書き方
triple.call(14)          # 42
triple.lambda?           # true

# 引数の数: lambdaは厳密、Procは緩い
# triple.call()      # ArgumentError
loose = proc { |a, b| [a, b] }
loose.call(1)        # [1, nil](足りない分はnil)
```

## つまずきやすい点

- `return`の範囲が最大の違い。Procの中の`return`は、それを定義したメソッド自体から戻ってしまう。lambdaの`return`はlambdaの中だけで終わる
- 引数の数が合わないとき、lambdaはエラー、Procは`nil`で埋めたり余りを捨てたりする
- ブロックを引数として受け取る`def foo(&block)`の`block`はProc。`yield`の代わりに`block.call`でも呼べる

## 実装例(コード)

```ruby
def with_proc
  p = Proc.new { return "procから戻る" }
  p.call
  "メソッドの最後"
end

def with_lambda
  l = -> { return "lambdaから戻る" }
  l.call
  "メソッドの最後"
end

puts with_proc   # procから戻る
puts with_lambda # メソッドの最後

# コールバックを2つ渡す例(lambdaなら複数渡せる)
def run(on_ok, on_ng, ok)
  ok ? on_ok.call : on_ng.call
end
run(-> { puts "成功" }, -> { puts "失敗" }, true) # 成功
```

## まとめ

処理を値として持ち回るならProc、メソッドらしく厳密に扱うならlambda。迷ったらlambdaを既定にし、ブロックの緩さが必要な場面だけProcを使う。
