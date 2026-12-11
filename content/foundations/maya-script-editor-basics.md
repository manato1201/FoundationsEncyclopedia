---
name: "スクリプトエディタの基礎(Maya)"
category: DCC
subcategory: "Maya"
summary: "操作の履歴がコマンドとして表示される。コマンドを見て覚え、スクリプトで自動化できる。"
operationSteps:
  - label: "スクリプトエディタを開く"
    note: "上の履歴の欄と、下の入力の欄がある画面を開く"
  - label: "操作を行って履歴を見る"
    note: "Mayaで操作すると、対応するコマンドが、履歴に表示される"
  - label: "コマンドを選んで入力欄へ移す"
    note: "履歴の中の、使いたいコマンドを、入力欄へコピーする"
  - label: "実行して動作を確かめる"
    note: "入力欄のコマンドを実行して、同じ操作が再現されるかを見る"
  - label: "繰り返す操作をスクリプトにまとめる"
    note: "コマンドを並べて、ボタンなどへ登録すれば、手作業を自動化できる"
visual:
  kind: sequence
  question: 手作業の操作は、どう自動化に変わる?
  legend:
    - key: hist
      label: 履歴に記録
      tone: blue
      mark: 歴
    - key: run
      label: 実行
      tone: green
      mark: 実
  actors:
    - id: user
      label: 操作する人
    - id: editor
      label: スクリプトエディタ
    - id: scene
      label: シーン
  messages:
    - id: open
      from: user
      to: editor
      label: エディタを開く
      note: 上=履歴、下=入力
    - id: op
      from: user
      to: scene
      label: 立方体を作る
      note: polyCube
      key: run
    - id: log
      from: scene
      to: editor
      label: コマンドが履歴に出る
      key: hist
    - id: copy
      from: editor
      to: editor
      label: 履歴を入力欄へコピー
      key: hist
    - id: rerun
      from: editor
      to: scene
      label: 実行して再現
      key: run
    - id: auto
      from: editor
      to: scene
      label: まとめて自動実行
      note: ボタン登録
      key: run
  steps:
    - short: 開く
      send:
        - open
      verdict: 上の履歴の欄と、下の入力の欄がある
    - short: 操作して履歴を見る
      send:
        - op
        - log
      state:
        editor: hist
      verdict: ○ 操作に対応するコマンドが履歴に表示される
    - short: 入力欄へ移す
      send:
        - copy
      verdict: 使いたいコマンドを履歴から入力欄へコピーする
    - short: 実行して確かめる
      send:
        - rerun
      state:
        scene: run
      verdict: ○ 同じ操作がコマンドだけで再現される
    - short: スクリプトにまとめる
      send:
        - auto
      verdict: ○ 並べてボタンへ登録すれば手作業を自動化できる
  summary: 操作がコマンドとして記録されるので、履歴から覚えて自動化へつなげられる。
tips:
  - 入力欄のタブがMELかPythonか、使う言語に合っているか先に確かめるとよい
  - 履歴に出ない操作もあるため、出ないときはドキュメントで調べるとよい
  - よく使うコマンド列はボタンへ登録し、再利用できる形にするとよい
---

## 概要

**スクリプトエディタ**は、Mayaで行った操作が、**コマンドとして記録**される画面。上の欄にはその履歴が、下の欄には、自分で書くコマンドを入れる。操作に対応するコマンドを知る手がかりになり、繰り返す作業を、自動化できる。

## 基礎文法

| 部分 | 役割 |
| --- | --- |
| 履歴の欄 | 実行されたコマンドが表示される |
| 入力の欄 | コマンドを書いて実行する(MELまたはPython) |

## つまずきやすい点

- MELとPythonでは、書き方が異なる。入力欄のタブを、使う言語に合わせる
- 履歴にすべての操作が出るわけではない。出ない操作は、ドキュメントで調べる
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import maya.cmds as cmds

print(cmds.ls(selection=True))  # 選択中のオブジェクトの名前を表示する
```
