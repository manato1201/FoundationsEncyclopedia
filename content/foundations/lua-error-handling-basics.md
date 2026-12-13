---
name: エラー処理(pcall)の基礎
category: プログラミング言語
subcategory: Lua
summary: errorで例外を投げ、pcallで保護付き呼び出しをして成否と結果を受け取る。失敗してもプログラムを止めずに済む。
operationSteps:
- label: 失敗しうる関数を用意
  note: errorで例外を投げる関数を定義する
- label: pcallで呼ぶ
  note: 保護付きで呼び、成否が返る
- label: 失敗時の戻り値を見る
  note: falseとエラーメッセージが返る
- label: 成功時の戻り値も見る
  note: trueと結果(10÷2なら5.0)が返る
- label: 分岐して続ける
  note: 失敗時は代替処理に切り替える
visual:
  kind: graph
  directed: true
  question: "errorを投げる関数をpcallで呼ぶと、どちらへ進む?"
  legend:
    - { key: call, label: "呼び出し", tone: blue, mark: "呼" }
    - { key: fail, label: "失敗の道", tone: pink, mark: "×" }
    - { key: ok, label: "成功の道", tone: green, mark: "○" }
    - { key: cont, label: "分岐して続行", tone: violet, mark: "続" }
  nodes:
    - { id: div, label: "divide", x: 10, y: 50 }
    - { id: pcall, label: "pcall", x: 34, y: 50 }
    - { id: err, label: "error", x: 34, y: 12, hidden: true }
    - { id: falsev, label: "false", x: 58, y: 12, hidden: true }
    - { id: msg, label: "理由", x: 82, y: 12, hidden: true }
    - { id: truev, label: "true", x: 58, y: 88, hidden: true }
    - { id: five, label: "5.0", x: 82, y: 88, hidden: true }
    - { id: cont, label: "続行", x: 94, y: 50, hidden: true }
  edges:
    - { from: div, to: pcall }
    - { from: pcall, to: err }
    - { from: err, to: falsev }
    - { from: falsev, to: msg }
    - { from: pcall, to: truev }
    - { from: truev, to: five }
    - { from: msg, to: cont }
    - { from: five, to: cont }
  steps:
    - short: "関数を用意"
      nodes: { div: call, pcall: call }
      edges: { "div>pcall": call }
      notes: { div: "0で割るとerror", pcall: "保護付きで呼ぶ" }
      focus: [div, pcall]
      verdict: "divideは0で割るとerrorを投げる。pcallに渡すのは関数そのもの"
    - short: "pcallで呼ぶ"
      nodes: { err: fail }
      edges: { "pcall>err": fail }
      notes: { err: "例外をここで止める" }
      focus: [pcall, err]
      verdict: "pcall(divide, 10, 0)は例外を止め、プログラムは落ちない"
    - short: "成否"
      nodes: { falsev: fail, msg: fail }
      edges: { "err>falsev": fail, "falsev>msg": fail }
      notes: { falsev: "1つ目の戻り値", msg: "0で割れない" }
      focus: [falsev, msg]
      verdict: "失敗時はfalseとエラーメッセージが返る"
    - short: "成功時"
      nodes: { truev: ok, five: ok }
      edges: { "pcall>truev": ok, "truev>five": ok }
      notes: { truev: "1つ目の戻り値", five: "10÷2の結果" }
      focus: [truev, five]
      verdict: "成功時(10÷2)はtrueと結果5.0が返る"
    - short: "分岐"
      nodes: { cont: cont }
      edges: { "msg>cont": cont, "five>cont": cont }
      focus: [cont]
      verdict: "○ 成否で分岐すれば、失敗しても代替処理へ進んで止まらない"
  summary: "pcallは成否と結果(または理由)を返し、失敗を通常の分岐で扱える。"
tips:
- pcallの第1戻り値を確認せず結果を使うと、失敗時にメッセージ文字列を掴む
- errorのメッセージには位置情報が付く。第2引数0で位置なしにもできる
- スタックトレースが欲しい場合はxpcallにハンドラを渡す
---

## 概要

Luaのエラーは`error`で投げられ、保護なしではプログラムが停止する。`pcall`(protected call)は関数を保護付きで呼び、成功すれば`true`と結果、失敗すれば`false`とエラーメッセージを返すため、失敗を通常の分岐で扱える。

## 基礎文法

```lua
local function divide(a, b)
  if b == 0 then error("0で割れない") end
  return a / b
end

local ok, result = pcall(divide, 10, 0)
if ok then
  print("結果:", result)
else
  print("失敗:", result)  -- エラーメッセージ
end
```

`error`のメッセージには既定でファイル名と行番号が付く。スタックトレース付きで処理したい場合は、ハンドラ関数を渡せる`xpcall`を使う。

## つまずきやすい点

- `pcall`の第1戻り値を確認せずに第2戻り値を使うと、失敗時にエラーメッセージ文字列を結果と誤認する
- `pcall`に渡すのは関数そのもので、呼び出し結果ではない。`pcall(divide(10, 0))`と書くと、保護の外で先にエラーになる
- `assert`は条件が偽のときにエラーを投げる簡易形。入力検証の失敗を例外にしたい場面で使える

## 実装例(コード)

```lua
local function load_config(text)
  local value = tonumber(text)
  if value == nil then error("数値ではない: " .. text) end
  return value
end

local ok, config = pcall(load_config, "abc")
print(ok, config)  -- falseとメッセージ
```
