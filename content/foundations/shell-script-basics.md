---
name: "シェルスクリプトの基礎(変数・条件・ループ)"
category: IT知識
subcategory: "Linux・シェル操作"
summary: "コマンドをファイルに並べて自動化する。変数・if・for と、引数・終了コードを覚えると、日常の作業を1回の実行にまとめられる。"
claim: "シェルスクリプトは、コマンドを並べたファイル。変数は必ず引用符で囲んで使う。"
operationSteps:
  - label: "ファイルを作って先頭を書く"
    note: "1行目に `#!/usr/bin/env bash`(シバン)を書き、使うシェルを指定する"
  - label: "変数と引数を使う"
    note: "`name=\"app\"`(= の前後に空白を入れない)で代入し、`\"$name\"`・`\"$1\"`(最初の引数)で使う"
  - label: "ifで条件分岐する"
    note: "`if [ -f \"$file\" ]; then ... fi` のように、ファイルの有無などで分岐する"
  - label: "forで繰り返す"
    note: "`for f in *.txt; do ... done` で、該当するファイルごとに同じ処理を行う"
  - label: "実行権限を付けて実行する"
    note: "`chmod +x run.sh` のあと `./run.sh` で実行する。終了コードは `$?` で見られる"
quiz:
  - question: "変数 file に入った値を使うとき、安全な書き方はどれか"
    choices:
      - "$file"
      - "\"$file\""
      - "{file}"
    answer: 1
    explanation: "引用符がないと、空白を含む値が複数の単語に分かれてしまう。変数は、\"$file\" のように囲んで使う。"
visual:
  code: |-
    #!/usr/bin/env bash
    set -euo pipefail
    name="${1:-world}"
    echo "hello, $name"
    for f in *.txt; do
      echo "処理: $f"
    done
  kind: trace
  language: bash
  panes:
    - vars
    - output
  question: ./run.sh app と実行すると、変数はどう変わっていく?
  steps:
    - line: 1
      set:
        arg1: '"app"'
      short: シバン
      verdict: 1行目のシバンで使うシェルを指定する。引数 app が $1 に入る
    - line: 2
      short: setで止まる
      verdict: set -euo pipefail で、失敗や未定義変数で止まるようにする
    - line: 4
      output: hello, app
      set:
        name: '"app"'
      short: 変数と引数
      verdict: ○ 3行目でnameに代入し、4行目のechoでhello, appを出す。${1:-world} は引数があればそれ、なければ world。= の前後に空白は入れない
    - line: 6
      output: |-
        処理: a.txt
        処理: b.txt
      set:
        f: '"a.txt" → "b.txt"'
      short: forループ
      verdict: ○ a.txtとb.txtがある場合、*.txt のファイルごとに同じ処理を繰り返す。該当がなければ*.txtのまま1回処理されるので注意。変数は "$f" と囲む
    - line: 7
      set:
        f: '"b.txt"'
        status: 0(成功)
      short: 実行
      verdict: ○ chmod +x run.sh のあと ./run.sh で実行。結果は $? で確かめる
  summary: シェルスクリプトはコマンドを並べたファイル。変数は引用符で囲み、set -euo pipefail で失敗時に止まるようにする。
  vars:
    - id: arg1
      label: $1(引数)
    - id: name
      label: name
    - id: f
      label: f(ループ変数)
    - id: status
      label: $?(終了コード)
tips:
  - 新しいスクリプトは冒頭に set -euo pipefail を書いてから処理を足すとよい
  - rm など破壊的な行は、まず echo で対象を表示して確かめてから実行するとよい
  - Windows で編集したファイルは改行コードを LF にしてからサーバーへ置くとよい
---

## 概要

シェルスクリプトは、ターミナルで打つコマンドをファイルに書いて、まとめて実行できるようにしたもの。バックアップ・ビルド・デプロイなど、繰り返す作業の自動化に使う。パイプやリダイレクト([パイプとリダイレクトの基礎](/foundations/shell-pipes-and-redirects))はそのまま使える。ここでは、Bashを前提にする。

## 基礎文法

```bash
#!/usr/bin/env bash
set -euo pipefail          # エラーで止める・未定義の変数を禁止する

name="${1:-world}"         # 第1引数。なければ "world"
echo "hello, $name"

if [ -f "memo.txt" ]; then
  echo "memo.txt があります"
else
  echo "ありません"
fi

for f in *.txt; do
  echo "処理: $f"
done
```

| 書き方 | 意味 |
| --- | --- |
| `$1` `$2` | 引数 |
| `$?` | 直前のコマンドの終了コード(0が成功) |
| `[ -f x ]` / `[ -d x ]` | ファイルがある / ディレクトリがある |
| `$(コマンド)` | コマンドの出力を、値として取り込む |

## つまずきやすい点

- 代入の`=`の前後に、空白を入れてはいけない(`name = "x"`は、コマンドとして解釈され、エラーになる)
- 変数は`"$var"`と引用符で囲む。囲まないと、空白を含む値や、空の値で、動作が変わる
- `[ ]`の中は、前後に空白が必要(`[ -f "$x" ]`)。空白がないと、エラーになる
- `set -e`を付けないと、途中のコマンドが失敗しても、続きが実行される。破壊的な処理(`rm`など)の前は、特に注意する
- Windowsの改行コード(CRLF)で保存すると、Linuxで正しく動かない。LFで保存する

## 実装例(コード)

```bash
#!/usr/bin/env bash
set -euo pipefail

# 引数のディレクトリにある .log ファイルの行数を数える
dir="${1:-.}"
for f in "$dir"/*.log; do
  [ -e "$f" ] || continue          # 該当ファイルがなければ飛ばす
  echo "$f: $(wc -l < "$f") 行"
done
```
