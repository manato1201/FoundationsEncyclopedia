---
name: メタテーブルの基礎
category: プログラミング言語
subcategory: Lua
summary: テーブルの標準的な振る舞い(演算子、存在しないキーへのアクセス等)をカスタマイズする仕組み。
operationSteps:
  - label: "テーブルを作る"
    note: "通常のテーブルは、標準の動きをする"
  - label: "メタテーブルを設定する"
    note: "setmetatable で、別のテーブルを紐づける"
  - label: "特別なキーで動きを決める"
    note: "__index・__add など、メタメソッドを定義する"
  - label: "存在しないキーは__indexに従う"
    note: "__indexがテーブルならその先を探し、関数なら呼び出す"
  - label: "演算子などをカスタマイズする"
    note: "足し算や比較に、独自の動きを与えられる"
visual:
  directed: true
  edges:
    - from: v1
      id: m1
      label: setmetatable
      to: vec
    - from: v2
      id: m2
      label: setmetatable
      to: vec
    - from: vec
      id: idx
      label: __index
      to: vec
    - from: vec
      id: add
      label: __add
      to: v3
  kind: graph
  legend:
    - key: own
      label: 自分の値
      mark: 自
      tone: blue
    - key: meta
      label: メタテーブル
      mark: メ
      tone: violet
    - key: result
      label: 演算の結果
      mark: 結
      tone: green
  nodes:
    - id: v1
      label: v1
      x: 15
      'y': 30
    - id: v2
      label: v2
      x: 15
      'y': 75
    - id: vec
      label: Vector2
      x: 55
      'y': 50
    - hidden: true
      id: v3
      label: v3
      x: 88
      'y': 50
  question: v1 + v2や、無いキーへのアクセスは、どこを探しに行く?
  steps:
    - nodes:
        v1: own
        v2: own
      notes:
        v1: x=1, y=2
        v2: x=3, y=4
      short: テーブルを作る
      verdict: v1とv2はxとyだけを持つ通常のテーブル
    - edges:
        m1: meta
        m2: meta
      nodes:
        vec: meta
      short: メタテーブル設定
      verdict: setmetatableで両方にVector2を紐づける
    - edges:
        idx: meta
      focus:
        - vec
      notes:
        vec: __indexと__add
      short: 特別なキー
      verdict: __indexと__addが動きを決める特別なキーになる
    - focus:
        - v1
        - vec
      short: 無いキーを探す
      verdict: v1に無いキーは__indexの先、Vector2側を探しに行く
    - edges:
        add: result
      nodes:
        v3: result
      notes:
        v3: x=4, y=6
      short: 演算子を変える
      verdict: ○ v1 + v2は__addが呼ばれ、x=4、y=6のv3になる
  summary: メタテーブルは__indexや__addなどのメタメソッドで、無いキーや演算子の振る舞いを決める。
tips:
  - __indexにテーブルを置くか関数を置くかで動きが変わる。まずどちらか確かめる
  - 振る舞いが分からないテーブルは、setmetatableの紐づけ先をたどってから中身を読む
  - 継承の流儀はエンジンごとに違うので、Lua自体の仕様と混ぜて覚えないようにする
---

## 概要

メタテーブルは、あるテーブルに対して「演算子`+`が使われたらどうするか」「存在しないキーにアクセスされたらどうするか」といった特殊な振る舞いを定義するための、別のテーブル。Luaでオブジェクト指向的なクラス・継承を実現する際の土台としても使われる。

## 基礎文法

```lua
local Vector2 = {}
Vector2.__index = Vector2 -- 存在しないキーへのアクセスをVector2自身にフォールバックさせる

function Vector2.new(x, y)
    return setmetatable({ x = x, y = y }, Vector2)
end

function Vector2.__add(a, b) -- +演算子をオーバーロードする
    return Vector2.new(a.x + b.x, a.y + b.y)
end

local v1 = Vector2.new(1, 2)
local v2 = Vector2.new(3, 4)
local v3 = v1 + v2 -- __addが呼ばれる。v3.x == 4, v3.y == 6
```

- `__index`: 存在しないキーへの読み取りアクセスをフォールバックさせる(クラスのメソッド探索の基盤)
- `__add`/`__sub`/`__eq`等: 各種演算子のオーバーロード

## つまずきやすい点

- `__index`にテーブルではなく関数を指定すると、キーが見つからないたびにその関数が呼ばれる(動的な計算プロパティのように使える)。テーブルを指定した場合との挙動の違いを理解していないと、意図しない振る舞いになる
- メタテーブルを多用しすぎると、あるテーブルの実際の振る舞いが「そのテーブル自身の定義」だけでは分からなくなり、メタテーブルの連鎖を追わないと理解できないコードになりがちである
- ゲームエンジンへの組み込みスクリプトとしてLuaを使う場合、メタテーブルを使った継承の実装パターンはエンジン・フレームワークごとに独自の流儀があることが多い。Lua自体の仕様と、利用しているエンジンの流儀を区別して学ぶ必要がある

## 実装例(コード)

```lua
-- 継承の例: EnemyがVector2likeの基本テーブルを継承する
local Base = { greet = function(self) print("Hello from " .. self.name) end }
local Enemy = setmetatable({ name = "Slime" }, { __index = Base })
Enemy:greet() -- "Hello from Slime"
```
