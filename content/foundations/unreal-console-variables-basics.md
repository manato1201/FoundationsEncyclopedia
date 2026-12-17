---
name: Console Variableとコンソールコマンドの基礎
category: ツール別
subcategory: UnrealEngine
summary: 実行中に値を読み書きできるConsole Variableと、統計表示などのコマンドで、動作確認と調整を行う。
operationSteps:
  - label: "コンソールを開く"
    note: "設定されたキーで、コマンド入力欄を開く"
  - label: "統計を表示する"
    note: "stat fpsなどで、フレームレートなどの数値を画面に出す"
  - label: "値を書き換える"
    note: "r.ScreenPercentageのように、描画などの設定を実行中に変える"
  - label: "自分の変数を定義する"
    note: "C++でConsole Variableを定義し、調整値を外から変えられるようにする"
  - label: "出荷ビルドの扱いを決める"
    note: "チート扱いのコマンドは、製品版で使えないようにする"
visual:
  kind: sequence
  question: "実行中のゲームの設定を、止めずに変えるにはどうする?"
  legend:
    - { key: input, label: "入力", tone: amber, mark: "入" }
    - { key: applied, label: "反映済み", tone: green, mark: "反" }
  actors:
    - { id: dev, label: "開発者", note: "入力する側" }
    - { id: console, label: "コンソール", note: "受け付け" }
    - { id: engine, label: "エンジン", note: "反映する側" }
  messages:
    - { id: m1, from: dev, to: console, label: "コンソールを開く", key: input }
    - { id: m2, from: dev, to: console, label: "stat fps", note: "統計表示を依頼", key: input }
    - { id: m3, from: console, to: engine, label: "FPSを表示", key: applied }
    - { id: m4, from: dev, to: console, label: "r.ScreenPercentage 50", note: "描画解像度を下げる", key: input }
    - { id: m5, from: console, to: engine, label: "解像度を反映", key: applied }
    - { id: m6, from: dev, to: console, label: "MyGame.DebugDraw 1", note: "自作の変数", key: input }
  steps:
    - send: [m1]
      short: "開く"
      verdict: "設定されたキーでコンソールを開き、コマンドを受け付ける状態にする"
    - send: [m2, m3]
      short: "統計表示"
      state: { engine: applied }
      verdict: "stat fpsでフレームレートが画面に出る。重さの確認の入口になる"
    - send: [m4, m5]
      short: "値を変更"
      verdict: "r.ScreenPercentage 50で描画解像度を下げ、負荷の変化をその場で比べる"
    - send: [m6]
      short: "自作変数"
      verdict: "C++で定義した自分のConsole Variableも、同じ欄から書き換えられる"
    - short: "出荷時の扱い"
      state: { console: applied }
      verdict: "○ チート扱いのものは製品版で使えなくし、開発用と出荷用を分ける"
  summary: "コンソールから統計表示と値の変更をその場で行い、自作の調整値も同じ仕組みに乗せる。"
tips:
  - 重さの調査は、まずstat系の表示で数値を見てから仮説を立てる
  - 調整値をConsole Variableにすると、再コンパイルなしで比べられる
  - チート扱いのコマンドが製品版に残っていないか、出荷前に確かめる
---

## 概要

**Console Variable(CVar)**は、実行中に名前で読み書きできる設定値。開発中にコンソールを開いて値を書き換えると、ゲームを止めずに描画解像度やデバッグ表示などを切り替えられる。`stat fps`のような**コンソールコマンド**と合わせて、動作確認と調整の入口になる。

## 基礎文法

| 入力例 | 意味 |
| --- | --- |
| `stat fps` | フレームレートなどの統計を表示する |
| `r.ScreenPercentage 50` | 描画解像度の割合を50%に下げる |
| `t.MaxFPS 30` | フレームレートの上限を設定する |
| 変数名だけ入力 | 現在の値を表示する |

名前の先頭の文字は分野の目安で、`r.`は描画(Rendering)系に多い。自分の調整値も、C++でConsole Variableとして定義すれば同じ欄から変更できる。

## つまずきやすい点

- 書き換えた値は、その場の確認用であり、再起動で元に戻ることがある。恒久的な設定はプロジェクト設定や設定ファイル側に書く
- よくある誤解は「コンソールは開発者専用で製品版には無い」こと。チート扱いのコマンドは製品版で無効化されるが、扱いを決めずに残すと意図しない操作を許すことがある
- 値を変えて速くなった・遅くなったという判断は、`stat`系の数値とセットで見る。感覚だけで決めない
- [statによるプロファイリング](/foundations/unreal-stat-profiling-basics)と組み合わせると、値の変更前後を数値で比べられる

## 実装例(コード)

```cpp
#include "HAL/IConsoleManager.h"

// 自分の調整値をConsole Variableとして定義する例
static TAutoConsoleVariable<int32> CVarDebugDraw(
    TEXT("MyGame.DebugDraw"),
    0,
    TEXT("デバッグ描画の有効・無効"),
    ECVF_Cheat); // チート扱いにすると製品版では変更できない

// 使う側では、その都度現在の値を読む
bool IsDebugDrawEnabled()
{
    return CVarDebugDraw.GetValueOnGameThread() != 0;
}
```

## まとめ

Console Variableは実行中に読み書きできる設定値で、コンソールコマンドと合わせて確認と調整をその場で行える。自作の調整値も同じ仕組みに乗せ、出荷時の扱いを決めておくのが要点。
