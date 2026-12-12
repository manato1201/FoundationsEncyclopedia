---
name: MELスクリプティングの基礎
category: DCC
subcategory: Maya
summary: Mayaに古くから組み込まれているスクリプト言語。多くの内部機能がMELコマンドとして実装されている。
operationSteps:
  - label: "スクリプトエディタを開く"
    note: "MELのタブで、コマンドを入力できるようにする"
  - label: "コマンドを入力する"
    note: "`polyCube;` のように、コマンドを書く"
  - label: "変数やループを使う"
    note: "`$i` のような変数や、forループで、処理を繰り返す"
  - label: "オブジェクトを操作する"
    note: "選択やノードの属性を、コマンドで読み書きする"
  - label: "スクリプトを保存して再利用する"
    note: "ファイルに保存して、あとから呼び出す"
visual:
  kind: trace
  question: 選択した2つを複製するループは、どう回る?
  language: mel
  code: |-
    string $selected[] = `ls -selection`;
    for ($obj in $selected) {
        duplicate -name ($obj + "_copy") $obj;
    }
  vars:
    - id: sel
      label: $selected
    - id: obj
      label: $obj
  panes:
    - vars
    - output
  steps:
    - short: エディタを開く
      line: 1
      verdict: スクリプトエディタのMELタブでコマンドを入力できる
    - short: コマンド入力
      line: 1
      set:
        sel: '{pCube1, pSphere1}'
      verdict: 後方引用符で囲むと、コマンドの結果を値として受け取れる
    - short: ループ1回目
      line: 3
      set:
        obj: pCube1
      output: pCube1_copy
      verdict: 1つ目の複製pCube1_copyができる
    - short: ループ2回目
      line: 3
      set:
        obj: pSphere1
      output: pSphere1_copy
      verdict: 2つ目も同じ処理で複製され、繰り返しが自動化される
    - short: 保存して再利用
      line: 4
      verdict: ○ ループ後は$objに最後のpSphere1が残る。保存は概念の話で、ファイルに保存すれば次回も使える
  summary: MELはメニュー操作の裏側のコマンド。多くの操作は履歴に出る(Echo All Commandsで増える)ので逆引きできる。
tips:
  - 多くのメニュー操作は対応するMELがログに出る。出ない場合はEcho All Commandsを有効にする
  - 込み入ったロジックはMELだと読みにくくなるので、Pythonへの移行を検討する
  - 戻り値を受け取る後方引用符の構文を、変数への代入で確かめて覚える
---

## 概要

MEL(Maya Embedded Language)は、Mayaに標準で組み込まれた、最も歴史の長いスクリプト言語。Mayaのメニュー操作の多くは、内部的にMELコマンドの実行として実装されており、繰り返し行う操作の自動化やカスタムツールの作成に使われる。近年はPythonでのスクリプティング([Maya Python APIの基礎](/foundations/maya-python-scripting-basics))が主流になりつつあるが、MELの理解は既存のツール資産を読み解く上で今も有用。

## 基礎文法

```mel
// 選択したオブジェクトを一括で複製する例
string $selected[] = `ls -selection`;
for ($obj in $selected) {
    duplicate -name ($obj + "_copy") $obj;
}

// スクリプトエディタでコマンドの実行履歴を確認できる
// (メニュー操作をすると、対応するMELコマンドがログに表示される)
```

## つまずきやすい点

- Mayaの「スクリプトエディタ」では、多くのメニュー操作で対応するMELコマンドが履歴に表示される(出ない操作はEcho All Commandsを有効にすると見える場合がある)。この仕組みを使うと、「このメニュー操作は内部的にどのコマンドを呼んでいるか」を逆引きでき、スクリプト化の出発点として非常に有用
- MELの配列や変数の型付けは、Pythonのような近代的な言語と比べて制約が多く、複雑なロジックを書こうとすると可読性が落ちやすい。込み入った処理はPythonへの移行を検討するのが実務的な判断になることが多い
- MELコマンドの実行結果を後方引用符(`` ` ``)で囲むと値として受け取れるという独特の構文がある。この構文に不慣れだと、コマンドの戻り値をどう扱えばよいか分かりにくいことがある

## 実装例(コード)

```mel
// 選択中のオブジェクトの名前を一覧表示する
string $sel[] = `ls -selection`;
for ($name in $sel) {
    print($name + "\n");
}
```
