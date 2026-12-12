---
name: パイプとリダイレクトの基礎
category: IT知識
subcategory: Linux・シェル操作
masteryBadge: done
summary: あるコマンドの出力を、別のコマンドの入力やファイルへつなぎ替える、シェル操作の基本構文。
operationSteps:
  - label: 最初のコマンドを実行する
    menuPath: "cat access.log"
  - label: パイプで次のコマンドへつなぐ
    menuPath: "| grep \"ERROR\""
    note: 標準出力が次のコマンドの標準入力になる
  - label: 必要ならリダイレクトでファイルへ出力する
    menuPath: "> output.txt"
  - label: 最終的な結果を確認する
visual:
  edges:
    - from: cat.out
      id: e1
      label: '|'
      to: grep.in
    - from: grep.out
      id: e2
      label: '|'
      to: wc.in
    - from: wc.out
      id: e3
      label: '>'
      to: file.in
  kind: nodes
  legend:
    - key: flow
      label: データが流れている
      mark: →
      tone: green
    - key: saved
      label: ファイルへ保存
      mark: 保
      tone: amber
  nodes:
    - col: 0
      id: cat
      label: cat access.log
      outputs:
        - out
      tag: 標準出力
    - col: 1
      id: grep
      inputs:
        - in
      label: grep "ERROR"
      outputs:
        - out
      tag: 標準入力→出力
    - col: 2
      id: wc
      inputs:
        - in
      label: wc -l
      outputs:
        - out
      tag: 件数を数える
    - col: 3
      id: file
      inputs:
        - in
      label: output.txt
      tag: リダイレクト先
  question: cat access.log | grep ERROR | wc -l で、データはどう流れる?
  steps:
    - short: cat実行
      show:
        - cat
      values:
        cat.out: 全行
      verdict: cat は access.log の全行を標準出力へ流す
    - connect:
        - e1
      flow:
        - e1
      short: パイプ接続
      show:
        - grep
      state:
        grep: flow
      values:
        grep.in: 全行
        grep.out: ERRORの行だけ
      verdict: ○ | で標準出力が次の標準入力になる。grep が ERROR の行だけ残す
    - connect:
        - e2
        - e3
      flow:
        - e2
        - e3
      short: ファイルへ
      show:
        - wc
        - file
      state:
        file: saved
      values:
        file.in: 件数を保存
        wc.out: 件数
      verdict: '> output.txt で結果をファイルへ。> は上書き、>> は追記'
    - focus:
        - file
      short: 結果確認
      verdict: ○ ERROR の件数が output.txt に残る。wcのエラーも同じファイルへなら2>&1。全体のエラーは各コマンドかサブシェルでまとめてリダイレクトする
  summary: パイプは標準出力を次の標準入力へつなぎ、リダイレクトは入出力をファイルへつなぎ替える。2>&1 の順序は左から評価される。
tips:
  - ログを残すときは > か >> かを声に出して確かめると、上書き事故を防げる
  - 途中のコマンドの失敗も検知したいときは、bashでは set -o pipefail を付けるとよい
  - 単一コマンドのエラーも同じファイルへ残すときは > all.log 2>&1 の順で書くとよい
---

## 概要

シェル(bash等)には、標準入力・標準出力・標準エラー出力という3つの基本的な入出力の流れがある。パイプ(`|`)は、あるコマンドの標準出力を別のコマンドの標準入力へ直接つなぎ、リダイレクト(`>`、`<`)は、標準入出力をファイルへつなぎ替える。

## 基礎文法

```bash
cat access.log | grep "ERROR" | wc -l   # ログからERRORを含む行を抽出し、その件数を数える

echo "Hello" > output.txt   # 標準出力をファイルへ書き込む(上書き)
echo "World" >> output.txt  # 標準出力をファイルへ追記する

sort < input.txt             # ファイルの内容を標準入力として渡す

command 2> error.log         # 標準エラー出力だけをファイルへリダイレクト
command > all.log 2>&1       # 標準出力・標準エラー出力の両方を同じファイルへ
```

## つまずきやすい点

- `>`は上書き、`>>`は追記という違いを混同すると、意図せず既存のログファイルの内容を消してしまうことがある
- `2>&1`の順序は重要。`command > all.log 2>&1`は正しく両方をリダイレクトするが、`command 2>&1 > all.log`は意図通りに動かない(この時点では標準エラー出力はまだ元の出力先を指しているため)。リダイレクトは左から右に順番に評価されるという理解が必要
- パイプで繋いだコマンドのうち、途中のコマンドが失敗しても、パイプ全体の終了ステータスはデフォルトでは最後のコマンドの結果だけを見る。途中の失敗も検知したい場合はbashの`set -o pipefail`のような設定が必要になる（POSIX shでは使えない）

## 実装例(コード)

```bash
# パイプで複数のコマンドを組み合わせて集計する例
cat access.log | awk '{print $1}' | sort | uniq -c | sort -rn | head -10
```
