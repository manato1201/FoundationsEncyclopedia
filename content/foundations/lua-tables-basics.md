---
name: テーブルの基礎
category: プログラミング言語
subcategory: Lua
masteryBadge: done
summary: 配列にも連想配列にもなる、Lua唯一のデータ構造。この単純さがゲームエンジン組み込みに向く理由の1つ。
operationSteps:
  - label: "テーブルを作る"
    note: "t = {} で、空のテーブルを作る"
  - label: "配列として使う"
    note: "t[1], t[2] のように、番号で並べる(1から始まる)"
  - label: "連想配列として使う"
    note: "t.name = \"A\" のように、キーと値を持たせる"
  - label: "両方を混ぜられる"
    note: "1つのテーブルで、配列と連想配列を併用できる"
  - label: "pairsとipairsで回る"
    note: "pairsは全キーを順序不定で、ipairsは番号の並びを順番に取り出す"
visual:
  colLabel: キー
  cols:
    - '[1]'
    - '[2]'
    - '[3]'
    - name
    - hp
  kind: grid
  legend:
    - key: array
      label: 配列部分(番号)
      mark: 番
      tone: blue
    - key: hash
      label: 連想部分(キー)
      mark: 鍵
      tone: green
    - key: scan
      label: 走査で取り出す
      mark: 取
      tone: amber
  question: 1つのテーブルに番号の並びと名前の値を混ぜると、どう読める?
  rowLabel: テーブル
  rows:
    - t
  steps:
    - focus:
        - 0,0
      short: 作る
      verdict: t = {}で空のテーブルを1つ作る
    - cells:
        0,0: array
        0,1: array
        0,2: array
      focus:
        - 0,0
      short: 配列として
      values:
        0,0: Sort
        0,1: Search
        0,2: Tree
      verdict: t[1]は"Sort"で、番号は0でなく1から始まる
    - cells:
        0,3: hash
        0,4: hash
      focus:
        - 0,3
        - 0,4
      short: 連想配列として
      values:
        0,3: Alice
        0,4: '100'
      verdict: t.nameは"Alice"、t.hpは100と名前で読める
    - focus:
        - 0,0
        - 0,1
        - 0,2
        - 0,3
        - 0,4
      short: 混ぜられる
      verdict: ○ 番号の並びと名前の値が同じテーブルに同居する
    - cells:
        0,0: scan
        0,1: scan
        0,2: scan
      focus:
        - 0,0
        - 0,1
        - 0,2
      short: pairsとipairs
      verdict: ipairsは番号部分だけ順に、pairsは全キーを順序不定で回る
  summary: Luaのデータ構造はテーブル1つだけで、番号でも名前でも同じ入れ物に持てる。
tips:
  - 配列の先頭はt[1]と書く。0から数える言語の癖でt[0]を先頭にしない
  - 順序が要る走査はipairs、全キー走査はpairsと使い分け、pairsの順序に頼らない
  - 途中の要素にnilを入れると長さが不定になるので、削除は詰め直す方法を先に決める
---

## 概要

Luaには配列・連想配列・構造体・オブジェクトといった区別がなく、これら全てを「テーブル(table)」という単一のデータ構造で表現する。数値インデックスでアクセスすれば配列のように、文字列キーでアクセスすれば連想配列のように振る舞う。

## 基礎文法

```lua
local list = {"Sort", "Search", "Tree"} -- 配列のように使う(インデックスは1始まり)
print(list[1]) -- "Sort"

local player = { name = "Alice", hp = 100 } -- 連想配列のように使う
print(player.name) -- "Alice" (player["name"]と同義)

for i, value in ipairs(list) do
    print(i, value) -- 配列部分を順番に走査
end

for key, value in pairs(player) do
    print(key, value) -- 全てのキーを走査(順序は保証されない)
end
```

## つまずきやすい点

- Luaの配列インデックスは0ではなく1から始まる。他の多くの言語(C系統)から来た開発者が最も頻繁につまずくポイントの1つ
- `ipairs`は「1から始まる連続した数値キー」の部分だけを順番通りに走査するのに対し、`pairs`は数値キー・文字列キーを含む全要素を走査するが順序は保証されない。この違いを理解せずに使うと、意図しない要素が抜け落ちる・順序が入れ替わるといった問題が起きる
- テーブルの途中の要素に`nil`を代入すると、そこから先が「配列」として認識されなくなることがある(`#`演算子で取得できる長さが不定になる)。要素を削除したい場合は、詰め直すか別の方法を検討する必要がある

## 実装例(コード)

```lua
-- テーブルをオブジェクトのように使う(クラスのようなものを模倣する)
local Enemy = {}
Enemy.__index = Enemy

function Enemy.new(name, hp)
    local self = setmetatable({}, Enemy)
    self.name, self.hp = name, hp
    return self
end
```
