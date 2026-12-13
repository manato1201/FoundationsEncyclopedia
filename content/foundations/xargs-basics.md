---
name: "xargsの基礎"
category: IT知識
subcategory: "Linux・シェル操作"
summary: "標準入力で受け取った文字列を、コマンドの引数へ変換して実行する道具。findの結果をまとめて別のコマンドへ渡す場面で使われる。"
operationSteps:
  - label: "対象ファイルの一覧を作る"
    menuPath: "find . -name '*.log'"
  - label: "パイプでxargsへ渡す"
    menuPath: "| xargs"
  - label: "xargsが引数に並べてコマンドを実行する"
    menuPath: "ls -l ファイル1 ファイル2 ..."
  - label: "実行結果を確認する"
    note: "対象は.logファイルだけで、引数として渡ったものが処理される"
visual:
  kind: nodes
  question: "findの出力は、どうやってlsの引数になる?"
  legend:
    - { key: flow, label: "データが流れている", tone: green, mark: "→" }
  nodes:
    - { id: find, label: "find . -name '*.log'", col: 0, outputs: ["out"], tag: "一覧を出力" }
    - { id: xargs, label: "xargs ls -l", col: 1, inputs: ["in"], outputs: ["out"], tag: "引数へ変換" }
    - { id: ls, label: "ls -l ./a.log ./b.log", col: 2, inputs: ["in"], tag: "実行される形" }
  edges:
    - { id: e1, from: "find.out", to: "xargs.in", label: "|" }
    - { id: e2, from: "xargs.out", to: "ls.in" }
  steps:
    - show: [find]
      values: { "find.out": "./a.log、./b.log(各行)" }
      verdict: "findは一致したパスを1行ずつ標準出力へ出す"
    - show: [xargs]
      connect: [e1]
      flow: [e1]
      values: { "xargs.in": "2行のパス" }
      verdict: "パイプで渡された行を、xargsが読み取る"
    - show: [ls]
      connect: [e2]
      flow: [e2]
      state: { ls: flow }
      verdict: "xargsがパスを引数に並べ、ls -l ./a.log ./b.logとして実行する"
    - focus: [ls]
      verdict: "○ 対象は.logファイルだけ。引数として渡ったものが処理される"
  summary: "標準入力の文字列を引数へ変えるのがxargs。パイプだけでは引数にならない。" 
tips:
  - "スペースを含むファイル名では、find -print0とxargs -0の組を使う"
  - "実行前にxargs echoを挟むと、組み立てられるコマンドを確認できる"
  - "引数が多すぎる場合はxargsが自動で複数回に分けて実行する"
---

## 概要

パイプは標準出力を次のコマンドの標準入力へつなぐが、多くのコマンドは対象を引数で受け取る。xargsは標準入力で読んだ文字列を引数へ変換し、指定したコマンドを実行する道具で、この隙間を埋める。

## 基礎文法

```bash
find . -name '*.log' | xargs ls -l
# 一致した各ログファイルに対して ls -l が実行される

echo "a.txt b.txt" | xargs cat
# cat a.txt b.txt として実行される
```

- コマンドを省略すると `echo` が使われる
- 入力は空白と改行で区切られ、引用符やバックスラッシュも解釈されるのが既定の動作

## つまずきやすい点

- ファイル名にスペースや改行が含まれると、既定の区切りでは1つの名前が複数の引数に割れてしまう。`find ... -print0 | xargs -0 ...` の組で、NUL文字区切りにすると安全
- 入力が空の場合、xargsはコマンドを1回実行してしまうことがある(GNU xargsでは `-r` で抑止できる)
- 引数がコマンドライン長の上限を超える場合は、xargsが自動で複数回に分けて実行する。1回だけ実行される前提の処理では注意が要る

## 操作例

```bash
mkdir -p xargstest && cd xargstest
touch a.log b.log c.txt
find . -name '*.log' | xargs ls -l
# a.logとb.logの情報が表示される(c.txtは対象外)
```

削除のような破壊的な操作の前に、`xargs echo` で組み立てられる引数を確認する習慣が有効。
