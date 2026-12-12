---
name: psとkillによるプロセス管理
category: IT知識
subcategory: Linux・シェル操作
summary: 実行中のプロセスを確認し、必要に応じて終了させるための基本的なコマンド操作。
operationSteps:
  - label: プロセス一覧を確認する
    menuPath: "ps aux"
  - label: 問題のあるプロセスのPIDを特定する
    menuPath: "ps aux | grep node"
  - label: まずSIGTERMで穏やかに終了要求する
    menuPath: "kill <PID>"
  - label: 終了しなければSIGKILLで強制終了する
    menuPath: "kill -9 <PID>"
    note: 後片付けの機会を与えないため、最終手段として使う
visual:
  actors:
    - id: user
      label: 自分
      note: ターミナル
    - id: node
      label: node
      note: PID 1234
    - id: db
      label: DB
      note: 書き込み中
  kind: sequence
  legend:
    - key: check
      label: 確認
      mark: 見
      tone: gray
    - key: term
      label: SIGTERM(穏やかな要求)
      mark: 頼
      tone: amber
    - key: kill
      label: SIGKILL(強制)
      mark: ×
      tone: pink
    - key: gone
      label: 終了した
      mark: ○
      tone: green
  messages:
    - from: user
      id: ps
      key: check
      label: ps aux | grep node
      note: PID 1234 を特定
      to: user
    - from: user
      id: term
      key: term
      label: kill 1234
      note: 'SIGTERM: 終了してください'
      to: node
    - from: node
      id: cleanup
      key: gone
      label: 後片付けして終了
      note: ファイルを閉じてから終わる
      to: node
    - from: user
      id: kill9
      key: kill
      label: kill -9(最終手段)
      note: "別例: DBへ送ると後片付けの機会なし"
      to: db
  question: kill と kill -9 は、プロセスに何を送っている?
  steps:
    - send:
        - ps
      short: 一覧確認
      verdict: ps aux で実行中プロセスと PID の一覧を見る
    - short: PID特定
      state:
        node: check
      verdict: grep node で絞り、対象は PID 1234 だと特定する
    - send:
        - term
        - cleanup
      short: SIGTERM
      state:
        node: gone
      verdict: ○ kill はシグナル送信。SIGTERMは終了要求で、対応していれば後片付けして終われる
    - send:
        - kill9
      short: SIGKILL
      state:
        db: kill
      verdict: × 別例として、kill -9は即強制終了。書き込み中のDBではデータ破損の恐れがある
  summary: kill はシグナルを送るコマンド。まず SIGTERM で穏やかに頼み、SIGKILL は終了しないときの最終手段にする。
tips:
  - kill の前に ps で PID とコマンド名を確かめると、別のプロセスを止める事故を防げる
  - ポートを掴んだプロセスは lsof -i :3000 で見つけてから止めるとよい
  - 親を止めても子が残ることがあるので、止めたあと ps で残りがないか確かめるとよい
---

## 概要

Linux上で動いている全てのプログラムは「プロセス」として管理されており、それぞれ固有のプロセスID(PID)を持つ。`ps`コマンドで現在実行中のプロセスの一覧を確認し、問題があれば`kill`コマンドでシグナルを送って終了させる、というのが基本的なプロセス管理の流れ。

## 基礎文法

```bash
ps aux             # 実行中の全プロセスを詳細表示
ps aux | grep node  # "node"を含むプロセスだけに絞り込む

kill 1234           # PID 1234のプロセスへSIGTERM(穏やかな終了要求)を送る
kill -9 1234         # PID 1234のプロセスへSIGKILL(強制終了)を送る
```

## つまずきやすい点

- `kill`という名前から「強制終了させるコマンド」と誤解されがちだが、実際にはプロセスへ「シグナル」を送るコマンドであり、デフォルトのSIGTERMは「終了してください」という穏やかな要求。プロセス側はこのシグナルを受け取って、後片付け(ファイルのクローズ等)をしてから終了できる
- `kill -9`(SIGKILL)は、プロセスに後片付けの機会を与えずに即座に強制終了させる。データベースのようなプロセスに対して安易に使うと、書き込み中のデータが破損する可能性がある。まずは通常の`kill`(SIGTERM)を試し、それでも終了しない場合の最終手段として使うのが基本
- 親プロセスを`kill`しても、子プロセスが自動的に終了するとは限らない。子プロセスだけが取り残されて動き続ける孤立プロセスが発生することがあり(ゾンビは終了済みだが親に回収されていない状態)、プロセスグループを意識した終了処理が必要な場合がある

## 実装例(コード)

```bash
# 特定のポートを使っているプロセスを見つけて終了させる例
lsof -i :3000        # ポート3000を使っているプロセスを確認
kill $(lsof -t -i :3000)  # そのプロセスを終了させる
```
