---
name: モジュールとrequireの基礎
category: プログラミング言語
subcategory: Lua
summary: ファイル末尾でテーブルをreturnし、requireで読み込む。読み込み結果はキャッシュされ、2回目は再実行されない。
operationSteps:
- label: モジュールを書く
  note: 関数をテーブルに入れてreturnする
- label: requireで読み込む
  note: モジュール名を指定して読み込む
- label: 関数を使う
  note: テーブルのフィールドとして呼ぶ
- label: 2回目のrequire
  note: キャッシュが返り、ファイルは再実行されない
- label: 同じテーブルを共有
  note: package.loadedに保持された実体を共有する
visual:
  kind: zones
  question: 同じモジュールを2回requireすると、何が起きる?
  legend:
  - key: load
    label: ファイル実行
    tone: amber
    mark: 実
  - key: cache
    label: キャッシュ
    tone: green
    mark: 蔵
  - key: ref
    label: 参照
    tone: blue
    mark: 参
  zones:
  - id: file
    label: mymath.lua
    note: ファイル
  - id: cache
    label: package.loaded
    note: キャッシュ
  - id: main
    label: main.lua
    note: 使う側
  items:
  - id: table
    label: 関数入りテーブル
  - id: ref1
    label: 1回目の参照
  - id: ref2
    label: 2回目の参照
  steps:
  - short: モジュールを書く
    place:
      table: file
      ref1: null
      ref2: null
    state:
      table: load
    zoneFocus:
    - file
    verdict: mymath.luaは関数入りテーブルをreturnする
  - short: 読み込む
    place:
      table: cache
      ref1: main
    state:
      table: cache
      ref1: ref
    highlight:
    - table
    - ref1
    verdict: 初回はファイルが実行され、戻り値がpackage.loadedにキャッシュされる
  - short: 関数を使う
    highlight:
    - ref1
    verdict: 受け取ったテーブルのaddを呼んで使う
  - short: 2回目
    place:
      ref2: cache
    state:
      ref2: ref
    highlight:
    - ref2
    - table
    verdict: ○ 2回目はファイルへ行かず、キャッシュの同じテーブルを指す
  - short: 共有
    place:
      ref2: main
    highlight:
    - ref1
    - ref2
    - table
    verdict: 両方の参照が、キャッシュにある同じテーブルを共有する
  summary: requireは初回だけファイルを実行し、以降はキャッシュされたテーブルを返す。
tips:
- モジュール側でグローバル変数を作ると他所を汚す。localテーブルに閉じ込める
- requireの名前はドット区切りがパスに対応する。require("a.b")はa/b.luaを探す
- 読み直したい場合はpackage.loadedの該当キーをnilにしてからrequireする
---

## 概要

Luaのモジュールは、関数や値を入れたテーブルをファイル末尾で`return`する形が基本。読み込み側は`require`でそのテーブルを受け取る。読み込み結果は`package.loaded`にキャッシュされ、同じモジュールの2回目以降の`require`ではファイルが再実行されない。

## 基礎文法

```lua
-- mymath.lua
local M = {}

function M.add(a, b)
  return a + b
end

return M
```

```lua
-- main.lua
local mymath = require("mymath")
print(mymath.add(2, 3))  -- 5
```

`require("a.b")`は`a/b.lua`のようなパスを探す。探す場所は`package.path`に並んだパターンで決まる。

## つまずきやすい点

- モジュール内で`local`を付けずに変数や関数を定義するとグローバルを汚し、他のモジュールと衝突する。公開するものはテーブルに入れ、内部用は`local`にする
- キャッシュされるため、ファイルを書き換えても同じ実行中は古いモジュールが使われ続ける。読み直す場合は`package.loaded["mymath"] = nil`としてから再度`require`する
- `return`を書き忘れると`require`の戻り値は`true`になり、関数が呼べない

## 実装例(コード)

```lua
-- counter.lua
local M = { count = 0 }
function M.increment()
  M.count = M.count + 1
  return M.count
end
return M
```

```lua
-- main.lua側で2回requireしても同じテーブルを共有する
local a = require("counter")
local b = require("counter")
print(a.increment(), b.count)  -- 1  1
```
