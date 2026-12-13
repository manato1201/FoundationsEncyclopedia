---
name: エディタのPythonスクリプトの基礎
category: ツール別
subcategory: UnrealEngine
summary: エディタ作業をPythonで自動化する仕組み。大量のアセット操作や一括処理を手作業から置き換える。
operationSteps:
- label: プラグインを有効にする
  note: Python Editor Script Pluginを有効化する
- label: アセットを読み込む
  note: パスを指定してアセットを読み込む
- label: 一括で操作する
  note: 名前変更や設定変更などをまとめて行う
- label: 保存する
  note: 変更したアセットを保存する
- label: ログで確認する
  note: 出力ログで結果と失敗を確認する
visual:
  kind: zones
  question: "100個のアセットを、手作業なしで直すには?"
  legend:
    - { key: raw, label: "未処理", tone: gray, mark: "未" }
    - { key: done, label: "処理済み", tone: green, mark: "済" }
    - { key: check, label: "要確認", tone: amber, mark: "確" }
  zones:
    - { id: src, label: "元アセット", note: "100個" }
    - { id: python, label: "Python", note: "一括処理" }
    - { id: saved, label: "保存済み", note: "変更が確定" }
    - { id: log, label: "ログ", note: "結果と失敗" }
  items:
    - { id: b1, label: "1〜25個目" }
    - { id: b2, label: "26〜50個目" }
    - { id: b3, label: "51〜75個目" }
    - { id: b4, label: "76〜100個目" }
    - { id: logitem, label: "結果・失敗一覧" }
  steps:
    - short: "有効化"
      place: { b1: src, b2: src, b3: src, b4: src, logitem: null }
      state: { b1: raw, b2: raw, b3: raw, b4: raw }
      zoneFocus: [python]
      verdict: "Python Editor Script Pluginを有効にすると、エディタでPythonが使える"
    - short: "読み込む"
      place: { b1: python, b2: python, b3: python, b4: python }
      highlight: [b1, b2, b3, b4]
      verdict: "パスを指定して100個をまとめて読み込む。対象の一覧も取得できる"
    - short: "一括操作"
      state: { b1: done, b2: done, b3: done, b4: done }
      highlight: [b1, b2, b3, b4]
      verdict: "名前や設定の変更をループでまとめて行う。手作業の繰り返しを置き換える"
    - short: "保存"
      place: { b1: saved, b2: saved, b3: saved, b4: saved }
      zoneFocus: [saved]
      verdict: "変更したアセットは保存しないと残らない。保存までスクリプトに含める"
    - short: "ログ確認"
      place: { logitem: log }
      state: { logitem: check }
      highlight: [logitem]
      verdict: "○ 結果と失敗をログに出し、処理漏れがないか確認できるようにする"
  summary: "プラグインを有効化し、読み込み→一括操作→保存→ログ確認までをスクリプトで回す。"
tips:
- いきなり全件に適用せず、対象一覧をログに出して件数と内容を確認してから実行するとよい
- 取り消せるよう、変更はScopedEditorTransactionで囲むとエディタのUndoに載せられる
- 失敗したアセットをログに残し、成功件数と合わせて後から追えるようにするとよい
---

## 概要

Unreal Editorでは、Python Editor Script Pluginを有効にすると、エディタ作業をPythonスクリプトで自動化できる。大量のアセットの名前変更、設定の一括変更、レベル内のActorの整理など、手作業では繰り返しになる処理に向いている。ゲーム実行時ではなく、エディタ上での作業自動化が目的。

## 仕組み

- `import unreal`でエディタ用APIにアクセスする
- `unreal.load_asset`でパスを指定してアセットを読み込む
- アセット一覧の取得や保存は`unreal.EditorAssetLibrary`の関数を使う
- 結果は`unreal.log`で出力ログに残せる

## つまずきやすい点

- 変更しても保存しなければアセットに残らない。保存まで含めて1つの流れにする
- 対象の取り違えで意図しないアセットまで変更しやすい。まず対象一覧と件数をログで確認する
- エディタ用APIはゲーム実行時には使えない。製品ビルドに入るコードと混ぜない

## 実装例(コード)

```python
import unreal

asset = unreal.load_asset("/Game/Materials/TestMaterial")
if asset:
    unreal.log("読み込んだアセット: " + asset.get_name())
    unreal.EditorAssetLibrary.save_loaded_asset(asset)
```
