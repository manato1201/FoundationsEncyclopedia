---
name: ゲームエンジンでのLua組み込みスクリプティング
category: プログラミング言語
subcategory: Lua
summary: 軽量・高速・組み込みやすいという特性から、多くのゲームエンジンでスクリプト言語として採用されてきた背景。
operationSteps:
  - label: "エンジンがLuaを組み込む"
    note: "ゲームエンジンの、プログラムの中に、Luaの実行環境を持つ"
  - label: "エンジンの機能をLuaへ公開する"
    note: "エンジン側の関数を、Luaから呼べるようにする"
  - label: "スクリプトを読み込む"
    note: "ゲームの実行中に、Luaのファイルを読み込む"
  - label: "イベントでLuaの関数を呼ぶ"
    note: "ゲームの出来事に応じて、Luaの関数が呼ばれる"
  - label: "再起動せずに書き換える"
    note: "再読み込みの仕組みがあれば、スクリプトを差し替えて調整を速く繰り返せる"
visual:
  items:
    - id: state
      label: lua_State
    - id: fn
      label: spawnEnemy
    - id: code
      label: スクリプト
    - id: call
      label: 呼び出し
  kind: zones
  legend:
    - key: engine
      label: エンジン側(C++)
      mark: C
      tone: blue
    - key: script
      label: スクリプト側(Lua)
      mark: L
      tone: green
    - key: changed
      label: 書き換えた版
      mark: 新
      tone: amber
  question: script.luaのspawnEnemy("Slime", 10, 10)は、どこで実行される?
  steps:
    - highlight:
        - state
      place:
        state: cpp
      short: Luaを組み込む
      state:
        state: engine
      verdict: エンジン本体の中にLuaの実行環境lua_Stateを持つ
    - highlight:
        - fn
      place:
        fn: lua
      short: 機能を公開
      state:
        fn: engine
      verdict: C++のspawnEnemyをlua_registerでLuaから呼べるようにする
    - highlight:
        - code
      place:
        code: lua
      short: 読み込む
      state:
        code: script
      verdict: luaL_dofileでscript.luaを実行中に読み込む
    - highlight:
        - call
      place:
        call: cpp
      short: イベントで呼ぶ
      state:
        call: script
      verdict: ○ spawnEnemy("Slime", 10, 10)がC++側の処理を動かす
    - highlight:
        - code
      place:
        code: file
      short: 書き換える
      state:
        code: changed
      verdict: ○ 再読み込みの仕組みがあれば、script.luaを差し替えて再起動せず調整できる
  summary: 軽量なLuaをエンジンに組み込み、機能を公開してスクリプトから呼ぶことで、調整を速く繰り返せる。
  zones:
    - id: cpp
      label: エンジン本体
      note: C++で書かれた本体
    - id: lua
      label: Lua実行環境
      note: lua_State
    - id: file
      label: script.lua
      note: 外部ファイル
tips:
  - 値の受け渡しの定型作業が多い場合は、sol2のようなバインディングで置き換えられないか確かめる
  - 無限ループ対策は実行ステップ上限やデバッグフックで打ち切り、長時間処理はyieldするコルーチンへ分ける
  - C++側オブジェクトをLuaに渡すときは、破棄のタイミングと参照の保持期間をそろえて設計する
---

## 概要

Luaは、C言語で実装されたインタプリタが非常に軽量かつ高速で、ホストとなるアプリケーション(C/C++で書かれたゲームエンジン本体)に組み込みやすい設計を持つ。この特性から、World of WarcraftのUIスクリプト、Roblox、多くの独自ゲームエンジンでスクリプト言語として採用されてきた。

## 基礎文法

C++側からLuaスクリプトを実行する典型的な流れ:

```cpp
lua_State* L = luaL_newstate();
luaL_openlibs(L); // 標準ライブラリを読み込む

// C++の関数をLuaから呼べるように登録する
lua_register(L, "spawnEnemy", lua_spawnEnemy);

luaL_dofile(L, "script.lua"); // Luaスクリプトを実行
```

```lua
-- script.lua側からC++側の関数を呼び出せる
spawnEnemy("Slime", 10, 10)
```

## つまずきやすい点

- LuaとC++の間で値を受け渡す際、Luaのスタックベースの呼び出し規約(`lua_pushnumber`、`lua_tostring`等)に沿ってデータを積み下ろしする必要があり、C++側のバインディングコードが煩雑になりがち。`sol2`のようなバインディングライブラリを使うと、この定型作業を大幅に減らせる
- スクリプト側で無限ループや非常に重い処理を書かれると、ゲーム全体がフリーズする。実行ステップ数の上限やデバッグフックで打ち切れるようにし、長時間処理はyieldする[コルーチン](/foundations/lua-coroutines-basics)に分割するなど、暴走を防ぐ設計が必要になる
- C++側のオブジェクトのライフタイム(いつ破棄されるか)と、Lua側がそのオブジェクトへの参照をいつまで保持するかの管理を誤ると、Lua側が既に破棄されたC++オブジェクトを参照してクラッシュする「ダングリング参照」の問題が起きやすい

## 実装例(コード)

```cpp
// sol2ライブラリを使った簡潔なバインディング例
sol::state lua;
lua.open_libraries(sol::lib::base);
lua.set_function("spawnEnemy", [](std::string name, int x, int y) {
    // C++側のロジック
});
```
