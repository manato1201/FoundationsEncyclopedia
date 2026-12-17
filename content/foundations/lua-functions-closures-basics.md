---
name: 関数とクロージャの基礎
category: プログラミング言語
subcategory: Lua
summary: 関数は値として扱え、外側のローカル変数を捕まえたまま持ち回れる。それがカウンタのような状態保持を可能にする。
operationSteps:
  - label: 関数を定義する
    note: function 名前(引数) ... end の形
  - label: 値を返す
    note: returnで結果を返し、複数値も返せる
  - label: 関数を変数に入れる
    note: 名前のない関数を値として渡せる
  - label: 捕まえた変数を更新する
    note: 呼ぶたびに、定義した場所のlocal変数が更新される
  - label: 状態が続く
    note: 2回目以降も同じ変数が増え続ける
visual:
  kind: trace
  language: lua
  question: make_counter()で作った関数を3回呼ぶと、countはどう増える?
  code: |-
    local function make_counter()
      local count = 0
      return function()
        count = count + 1
        return count
      end
    end
    local c = make_counter()
    print(c())
    print(c())
    print(c())
  vars:
    - id: count
      label: 捕まえた count
    - id: c
      label: c(返された関数)
  panes: [vars, output]
  steps:
    - short: 定義する
      line: 1
      set: { count: "(まだ無い)", c: "(まだ無い)" }
      verdict: make_counterは関数を作って返す関数として定義される
    - short: 値を返す
      line: 8
      set: { count: "0" }
      verdict: make_counter()を呼ぶと、内側の無名関数が外側のcount=0を捕まえたまま返される
    - short: 変数に入れる
      line: 8
      set: { c: "関数(countを保持)" }
      verdict: cには関数が入り、countはその関数だけが触れる状態になる
    - short: 捕まえた変数を更新
      line: 4
      set: { count: "1" }
      output: "1"
      verdict: 1回目のc()でcountが1になり、それが返る
    - short: 状態が続く
      line: 10
      set: { count: "3" }
      output: "2\n3"
      verdict: "○ 2回目・3回目も同じcountが増え続け、2・3と返る"
  summary: 関数は外側のlocal変数を捕まえて持ち回れるので、状態を持つ関数が作れる。
tips:
  - 返り値が複数ある関数は、多重代入で受けると一時テーブルを作らずに済む。
  - 関数をテーブルへ入れて名前で引くと、処理の切り替え表として使える。
  - 捕まえた変数は関数が生きている間残るので、大きなテーブルを掴んだままにしない。
---

## 概要

Luaでは関数も値の一種で、変数に入れたり引数として渡したりできる。関数の中で定義した関数は、外側のローカル変数を「捕まえた」まま持ち回れる(クロージャ)ため、状態を保持する関数が作れる。

## 基礎文法

```lua
local function add(a, b)
  return a + b
end
print(add(2, 3)) -- 5

-- 複数の値を返せる
local function divmod(a, b)
  return math.floor(a / b), a % b
end
local q, r = divmod(17, 5)
print(q, r) -- 3  2

-- 無名関数を変数へ
local double = function(n) return n * 2 end
print(double(21)) -- 42
```

## つまずきやすい点

- 引数が足りないと不足分は`nil`になり、余分な引数は捨てられる。数の間違いがエラーにならない分、注意が要る
- 複数戻り値は、代入や引数の最後の位置でだけ全部が展開される。途中に置くと1つ目だけになる
- `local function`と`function`の違いは、後者がグローバルへ登録される点。原則`local`を付ける

## 実装例(コード)

```lua
local function make_counter()
  local count = 0
  return function()
    count = count + 1
    return count
  end
end

local c1 = make_counter()
local c2 = make_counter()
print(c1()) -- 1
print(c1()) -- 2
print(c2()) -- 1(c1とは別のcountを持つ)
```

## まとめ

関数は値として渡せ、外側の`local`変数を捕まえて状態を持てる。カウンタやコールバックの土台になる仕組み。
