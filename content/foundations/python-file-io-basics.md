---
name: ファイル入出力の基礎(Python)
category: プログラミング言語
subcategory: Python
summary: openのモードと文字コードを指定し、withで確実に閉じながらテキストを読み書きする基礎。
operationSteps:
  - label: "書き込みモードで開く"
    note: "wは上書き、aは追記、rは読み取り"
  - label: "テキストを書き込む"
    note: "writeで文字列をファイルへ入れる"
  - label: "withを抜けて閉じる"
    note: "閉じることで書き込みが確定する"
  - label: "読み取りモードで開く"
    note: "encodingを指定して読み直す"
  - label: "行のリストとして受け取る"
    note: "read().splitlines()で改行を外す"
visual:
  kind: grid
  question: "書いた2行は、閉じて読み直すとどう戻ってくる?"
  legend:
    - { key: old, label: "既存の中身", tone: gray, mark: "旧" }
    - { key: writing, label: "書き込み中", tone: amber, mark: "W" }
    - { key: saved, label: "保存済み", tone: green, mark: "S" }
    - { key: loaded, label: "読み込み済み", tone: blue, mark: "R" }
    - { key: gone, label: "外れた改行", tone: pink, mark: "×" }
  rows: ["1行目", "2行目"]
  cols: ["文字", "改行"]
  rowLabel: "memo.txt"
  colLabel: "中身"
  steps:
    - { short: "開く", cells: { "0,0": old, "0,1": old, "1,0": old, "1,1": old }, values: { "0,0": "旧", "0,1": "⏎", "1,0": "旧", "1,1": "⏎" }, callout: { value: "mode 'w'" }, verdict: "wで開いた瞬間に、既存の中身は消える" }
    - { short: "書く", clear: true, cells: { "0,0": writing, "0,1": writing, "1,0": writing, "1,1": writing }, values: { "0,0": "a", "0,1": "⏎", "1,0": "b", "1,1": "⏎" }, verdict: "writeで'a'と'b'の2行をファイルへ入れる" }
    - { short: "閉じる", cells: { "0,0": saved, "0,1": saved, "1,0": saved, "1,1": saved }, callout: { value: "保存済み" }, verdict: "withを抜けると自動で閉じ、書き込みが確定する" }
    - { short: "読む", cells: { "0,0": loaded, "0,1": loaded, "1,0": loaded, "1,1": loaded }, callout: { value: "utf-8" }, verdict: "encodingを指定して読み直し、2行がメモリへ戻る" }
    - { short: "行リスト", cells: { "0,1": gone, "1,1": gone }, values: { "0,1": "×", "1,1": "×" }, focus: ["0,0", "1,0"], callout: { value: "['a', 'b']" }, verdict: "○ splitlines()で改行が外れ、行のリストになる" }
  summary: "モードで開き方を決め、encodingを明示し、withで閉じるまでが型である。"
tips:
  - encoding='utf-8'を毎回書き、実行環境の既定の文字コードに結果を左右されないようにする。
  - 大きなファイルはread()で全部読まず、for line in fで1行ずつ処理するとよい。
  - 上書きしたくないときはwでなくxかaを選び、既存ファイルの扱いを先に決める。
---

## 概要

ファイル入出力は `open(パス, モード, encoding=...)` で開き、読み書きして閉じる流れ。`with` 文を使うと、例外が起きても確実に閉じられる。パス操作には `pathlib.Path` も使える。

## 基礎文法

```python
from pathlib import Path

path = Path("memo.txt")
path.write_text("a\nb\n", encoding="utf-8")
lines = path.read_text(encoding="utf-8").splitlines()
print(lines)  # ['a', 'b']
```

- モードは `r`(読み取り)、`w`(上書き)、`a`(追記)、`x`(新規作成のみ)。`b` を付けるとバイナリになる
- `encoding` を省略すると環境依存の既定値になるため、明示するのが安全
- `with open(path, encoding="utf-8") as f:` の形が基本で、ブロックを抜けると閉じる

## つまずきやすい点

- `w` モードで開いた瞬間に既存の中身は消える。追記したいときは `a` を使う
- 閉じ忘れると、書き込みがディスクへ反映されないまま終わることがある
- 相対パスは実行時のカレントディレクトリ基準になる。スクリプトの場所基準ではない

## 実装例(コード)

```python
with open("memo.txt", "w", encoding="utf-8") as f:
    f.write("a\nb\n")

with open("memo.txt", encoding="utf-8") as f:
    for line in f:
        print(line.rstrip("\n"))  # a、b の順に表示される(行末の空白は残す)
```
