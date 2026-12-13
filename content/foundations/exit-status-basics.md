---
name: "終了ステータスの基礎"
category: IT知識
subcategory: "Linux・シェル操作"
summary: "コマンドは終了時に0から255の数値を返し、0が成功、それ以外が失敗を表す。シェルの条件分岐や&&・||はこの値で動く。"
operationSteps:
  - label: "失敗するコマンドを実行する"
    menuPath: "false"
  - label: "終了ステータスを確認する"
    menuPath: "echo $?"
  - label: "成功するコマンドを実行する"
    menuPath: "true"
  - label: "終了ステータスが0になることを確認する"
    menuPath: "echo $?" 
visual:
  kind: trace
  question: "$? の値は、直前のコマンドでどう決まる?"
  language: bash
  code: |
    false
    echo $?
    true
    echo $?
  vars: [{ id: status, label: "$? (直前の終了ステータス)" }]
  panes: [vars, output]
  steps:
    - { line: 1, set: { status: "1" }, verdict: "falseは失敗を表す1を返して終了する" }
    - { line: 2, output: "1", verdict: "$?には直前のコマンドの終了ステータスが入っている" }
    - { line: 3, set: { status: "0" }, verdict: "trueは成功を表す0を返して終了する" }
    - { line: 4, output: "0", verdict: "○ 0が成功、それ以外が失敗という約束で統一されている" }
  summary: "成功は0、失敗は0以外。&&や||やifはこの値を見て分岐する。" 
tips:
  - "$?は直後のコマンドで上書きされるため、使うならすぐ変数へ退避する"
  - "grepは一致なしで1、エラーで2を返すなど、値に意味があるコマンドもある"
  - "set -eと組み合わせると失敗時点で止められるが、条件式の中など効かない場所もある"
---

## 概要

Unix系のコマンドは、終了時に0から255の範囲の数値(終了ステータス)を親プロセスへ返す。0が成功、それ以外が失敗という約束が全体で共有されており、シェルの `if` や `&&`、`||` はこの値を見て分岐する。

## 基礎文法

```bash
true; echo $?    # 0
false; echo $?   # 1

mkdir -p work && echo "作成できた"   # 成功したときだけ次を実行
cd missing_dir || echo "移動できなかった"  # 失敗したときだけ次を実行

if grep -q ERROR app.log; then
  echo "エラーが見つかった"
fi
```

- `$?`: 直前に実行したコマンドの終了ステータス
- `A && B`: Aが成功(0)ならBを実行
- `A || B`: Aが失敗(0以外)ならBを実行

## つまずきやすい点

- `$?` はコマンドを実行するたびに上書きされる。`echo` で確認した直後に参照しても、それは `echo` 自身のステータスになる。必要なら直後に変数へ退避する
- 失敗の値にも意味があるコマンドがある。たとえばgrepは「一致なし」で1、「読み取りエラー等」で2を返す。一律に失敗として扱うと切り分けを誤る
- パイプライン全体の終了ステータスは、既定では最後のコマンドのものになる。途中の失敗も検知したい場合はbashの `set -o pipefail` を使う

## 操作例

```bash
false
status=$?
echo "status=$status"   # status=1

grep -q "ERROR" app.log || echo "ERRORは見つからなかった"
```

スクリプトの先頭で `set -e` を付けると、失敗したコマンドの時点でスクリプトが終了し、エラーを見落としたまま進む事故を減らせる。
