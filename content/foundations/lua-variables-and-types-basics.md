---
name: 変数と型の基礎
category: プログラミング言語
subcategory: Lua
summary: localで宣言し、型は値の側に付く。nil・真偽値・数値・文字列・テーブルなど8種の型をtype()で確かめる。
operationSteps:
  - label: localで宣言する
    note: localを付けないとグローバル変数になる
  - label: 値に型が付く
    note: 同じ変数へ別の型の値を入れ直せる
  - label: nilで「無い」を表す
    note: 未定義の変数を読むとnilが返る
  - label: 真偽の判定を知る
    note: falseとnilだけが偽、それ以外は真
  - label: type()で確かめる
    note: 型名の文字列が返る
visual:
  kind: grid
  question: 同じ変数xへ違う型の値を入れ直すと、type(x)はどう変わる?
  legend:
    - { key: num, label: "数値", tone: blue, mark: "数" }
    - { key: str, label: "文字列", tone: green, mark: "文" }
    - { key: nilv, label: "nil(無い)", tone: gray, mark: "無" }
  rows: ["x の値", "type(x)"]
  cols: ["local x = 42", 'x = "hi"', "x = nil", "if x then"]
  rowLabel: 状態
  colLabel: 代入の流れ
  steps:
    - short: localで宣言
      cells: { "0,0": num }
      values: { "0,0": "42" }
      verdict: local x = 42 で、この範囲だけの変数を作る
    - short: 型は値に付く
      cells: { "0,1": str }
      values: { "0,1": '"hi"' }
      verdict: 同じxへ文字列を入れ直せる。型は変数でなく値の側にある
    - short: nilを入れる
      cells: { "0,2": nilv }
      values: { "0,2": "nil" }
      verdict: x = nil で「値が無い」状態に戻る
    - short: 真偽の判定
      cells: { "0,3": nilv }
      values: { "0,3": "偽として扱う" }
      verdict: falseとnilだけが偽。0や空文字列は真として扱われる
    - short: typeで確かめる
      cells: { "1,0": num, "1,1": str, "1,2": nilv }
      values: { "1,0": '"number"', "1,1": '"string"', "1,2": '"nil"' }
      verdict: '○ type(x) は "number" / "string" / "nil" のように型名を返す'
  summary: localで宣言し、型は値に付く。偽はfalseとnilだけ。
tips:
  - localを付け忘れるとグローバルになり、思わぬ場所と干渉するので常に付ける。
  - 数値と文字列の連結は..で、数値は自動で文字列に変換される。
  - 整数と小数はどちらもnumber型で、割り算/は浮動小数点数の結果になる(表示は版による)。
---

## 概要

Luaの変数は`local`で宣言するのが基本で、型は変数ではなく値の側に付く。型は`nil`・真偽値・数値・文字列・関数・テーブルなど8種類あり、`type()`で名前を確かめられる。

## 基礎文法

```lua
local x = 42
print(type(x))   -- number
x = "hi"         -- 別の型を入れ直せる
print(type(x))   -- string
x = nil
print(type(x))   -- nil

local t = { 1, 2, 3 }
print(type(t))   -- table
print(type(print)) -- function

if 0 then print("0は真") end        -- 表示される
if "" then print("空文字列も真") end -- 表示される
```

- `local`を付けない代入はグローバル変数になる。意図しない干渉を避けるため原則`local`
- 未定義の変数やテーブルの無いキーを読むと、エラーでなく`nil`が返る
- 文字列の連結は`..`、長さは`#文字列`。`#テーブル`は配列部分の長さの目安で、キーと値の組の数ではない

## つまずきやすい点

- 他の言語と違い、`0`や空文字列`""`は真。偽になるのは`false`と`nil`だけ
- `1 == "1"`は偽。数値と文字列は自動では変換されない(連結`..`のときだけ数値が文字列化される)
- 整数同士の割り算`7 / 2`は`3.5`になる。切り捨てが要る場面では`math.floor`などを使う

## 実装例(コード)

```lua
local hp = 100
local name = "Alice"
print(name .. " HP:" .. hp) -- Alice HP:100

local poisoned = nil
if poisoned then
  print("毒状態")
else
  print("通常") -- こちらが表示される
end

local score = "250"
print(tonumber(score) + 50) -- 300(明示的に数値化)
```

## まとめ

宣言は`local`、型は値に付き、`type()`で確かめる。偽は`false`と`nil`だけ、という判定の違いがLuaのつまずきどころ。
