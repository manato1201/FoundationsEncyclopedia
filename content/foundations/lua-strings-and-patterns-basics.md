---
name: 文字列とパターンの基礎
category: プログラミング言語
subcategory: Lua
summary: stringライブラリで検索・切り出し・置換を行う。パターンは正規表現とは別物で、%dなどのクラスと繰り返し記号で書く。
operationSteps:
- label: 文字列を用意する
  note: 対象の文字列を変数に入れる
- label: matchで取り出す
  note: パターンに合う部分を取り出す
- label: findで位置を探す
  note: 合う部分の開始と終了の位置が返る
- label: gsubで置換する
  note: 合う部分を別の文字列に置き換える
- label: 結果を確認する
  note: 置換回数も一緒に返る
visual:
  kind: grid
  question: "\"abc123def\"から数字を取り出し、置換するとどうなる?"
  rows: ["元の文字列", "結果"]
  cols: ["1", "2", "3", "4", "5", "6", "7", "8", "9"]
  rowLabel: "段"
  colLabel: "文字の位置"
  legend:
    - { key: digit, label: "数字 %d+ に合う", tone: amber, mark: "数" }
    - { key: result, label: "取り出し・置換の結果", tone: green, mark: "結" }
  steps:
    - short: "文字列"
      values: { "0,0": "a", "0,1": "b", "0,2": "c", "0,3": "1", "0,4": "2", "0,5": "3", "0,6": "d", "0,7": "e", "0,8": "f" }
      verdict: "対象はabc123def。9文字を1マスずつ並べた"
    - short: "match"
      cells: { "0,3": digit, "0,4": digit, "0,5": digit, "1,3": result, "1,4": result, "1,5": result }
      values: { "1,3": "1", "1,4": "2", "1,5": "3" }
      focus: ["0,3", "0,5"]
      verdict: "%d+は数字の1回以上の繰り返しで、123が取り出せる"
    - short: "find"
      focus: ["0,3", "0,5"]
      callout: { value: "4〜6", label: "開始と終了の位置" }
      verdict: "数字部分は4文字目から6文字目にある"
    - short: "gsub"
      clear: true
      values: { "0,0": "a", "0,1": "b", "0,2": "c", "0,3": "1", "0,4": "2", "0,5": "3", "0,6": "d", "0,7": "e", "0,8": "f", "1,0": "a", "1,1": "b", "1,2": "c", "1,3": "NUM", "1,6": "d", "1,7": "e", "1,8": "f" }
      cells: { "0,3": digit, "0,4": digit, "0,5": digit, "1,3": result }
      focus: ["1,3"]
      verdict: "数字の3マスがNUMの1かたまりに置き換わり、置換は1回"
    - short: "確認"
      callout: { value: "abcNUMdef", label: "置換結果(回数1)" }
      verdict: "○ 取り出した値123と位置4〜6、続けて置換結果abcNUMdefと回数1が出力される"
  summary: "%d+のようなパターンで、取り出し・位置検索・置換ができる。"
tips:
- パターンは正規表現ではない。|による選択や{n,m}の繰り返しは書けない
- '%は特殊文字のエスケープ。%そのものを探すなら%%と書く'
- 文字列の添字は1始まり。string.sub(s,1,3)は先頭3文字を返す
---

## 概要

Luaの文字列操作は`string`ライブラリで行う。検索や置換に使うパターンは正規表現ではなくLua独自の記法で、`%d`(数字)や`%a`(英字)などの文字クラスと、`+`(1回以上)・`*`(0回以上)などの繰り返し記号を組み合わせる。

## 基礎文法

```lua
local s = "abc123def"
print(string.match(s, "%d+"))   -- 123(合う部分を取り出す)
print(string.find(s, "%d+"))    -- 4  6(開始と終了の位置)
print(string.gsub(s, "%d+", "NUM"))  -- abcNUMdef  1
print(string.sub(s, 1, 3))      -- abc(1始まりの添字)
print(#s)                       -- 9(長さ)
```

メソッド形式`s:match("%d+")`とも書ける。キャプチャ`()`を使うと、合った部分の一部だけを取り出せる。

```lua
local key, value = string.match("name=Aki", "(%w+)=(%w+)")
print(key, value)  -- name  Aki
```

## つまずきやすい点

- パターンは正規表現ではない。`|`による選択や`{n,m}`形式の繰り返しは使えない
- `%`自体を探す場合は`%%`と書く。`.`は任意の1文字を表すため、ピリオドを探すなら`%.`と書く
- 文字列の添字は1始まりで、負の添字は末尾から数える。`string.sub(s, -3)`は末尾3文字を返す

## 実装例(コード)

```lua
local line = "hp=80, mp=30"
for key, value in string.gmatch(line, "(%w+)=(%d+)") do
  print(key, value)  -- hp 80 / mp 30
end
```
