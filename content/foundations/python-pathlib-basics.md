---
name: pathlibでパスを扱う
category: プログラミング言語
subcategory: Python
summary: "ファイルパスを文字列でなくPathオブジェクトとして組み立て、分解し、読み書きする標準ライブラリ。"
operationSteps:
  - label: "/演算子でパスを組み立てる"
    note: "文字列連結ではなく部品をつなぐ"
  - label: "名前・幹・拡張子を取り出す"
    note: "name・stem・suffixで分解できる"
  - label: "親ディレクトリをたどる"
    note: "parentで1つ上、partsで全要素が見える"
  - label: "拡張子だけ差し替える"
    note: "with_suffixは元のPathを変えず新しいPathを返す"
  - label: "元のPathは変わらない"
    note: "差し替えの結果を受け取って使う"
visual:
  kind: trace
  question: "data/notes.txtは、どう分解され、どう差し替えられる?"
  language: python
  code: |
    from pathlib import Path

    p = Path("data") / "notes.txt"
    print(p.name, p.stem, p.suffix)
    print(p.parent, p.parts)
    print(p.with_suffix(".md").name)
    print(p.name)
  vars:
    - { id: p, label: "p" }
    - { id: name, label: "p.name / stem / suffix" }
    - { id: changed, label: "with_suffixの結果" }
  panes: [vars, output]
  steps:
    - short: "組み立てる"
      line: 3
      set: { p: "Path('data/notes.txt')" }
      verdict: "/演算子で部品をつなぎ、区切り文字は環境に合わせて扱われる"
    - short: "分解"
      line: 4
      set: { name: "notes.txt / notes / .txt" }
      output: "notes.txt notes .txt"
      verdict: "nameはファイル名、stemは拡張子なし、suffixは拡張子"
    - short: "親をたどる"
      line: 5
      output: "data ('data', 'notes.txt')"
      verdict: "parentは1つ上のdata、partsは要素の並びを返す"
    - short: "差し替える"
      line: 6
      set: { changed: "Path('data/notes.md')" }
      output: "notes.md"
      verdict: "with_suffixは拡張子を替えた新しいPathを返す"
    - short: "元は不変"
      line: 7
      output: "notes.txt"
      verdict: "○ 元のpは変わらない。Pathは不変として扱い、結果を受け取る"
  summary: "Pathは組み立て・分解・差し替えをメソッドで表し、元の値は変えずに新しいPathを返す。"
tips:
  - "read_textやwrite_textではencodingを明示し、環境の既定値に文字コードを委ねない。"
  - "with_suffixの結果は受け取って使う。元のPathは変わらないので、代入し忘れに注意する。"
  - "存在確認と読み取りを分けすぎず、無ければ例外になる前提で書くかexistsで分岐するか決める。"
---

## 概要

`pathlib`は、ファイルパスを文字列ではなく`Path`オブジェクトとして扱う標準ライブラリ。組み立ては`/`演算子、分解は`name`や`suffix`などの属性、読み書きや検索はメソッドで行う。文字列の切り貼りで起きがちな区切り文字や拡張子の扱いの間違いを減らせる。

## 基礎文法

```python
from pathlib import Path

p = Path("data") / "notes.txt"
print(p.name, p.stem, p.suffix)        # notes.txt notes .txt
print(p.parent, p.parts)               # data ('data', 'notes.txt')
print(p.with_suffix(".md").name)       # notes.md(元のpは変わらない)
print(Path("archive.tar.gz").suffix)   # .gz
print(Path("archive.tar.gz").suffixes) # ['.tar', '.gz']
```

- `with_name("todo.txt")`はファイル名だけ、`with_suffix(".md")`は拡張子だけを差し替えた新しい`Path`を返す
- `Path.cwd()`は現在の作業ディレクトリ、`Path.home()`はホームディレクトリ
- `exists()`・`is_file()`・`is_dir()`で状態を確かめられる

## 実装例(コード)

```python
from pathlib import Path

root = Path("work")
(root / "sub").mkdir(parents=True, exist_ok=True)
f = root / "sub" / "a.txt"
f.write_text("hello\n", encoding="utf-8")
print(f.read_text(encoding="utf-8").strip())  # hello
print(sorted(x.name for x in root.rglob("*.txt")))  # ['a.txt']
```

## よくある誤解

- `p.with_suffix(".md")`は`p`自体を変更しない。結果を受け取らないと何も起きていないように見える
- `.gitignore`のようなドットファイルは、`suffix`が空文字列で全体が`stem`になる。拡張子のつもりで扱うとずれる
- `read_text()`の文字コード既定値は環境に依存する。明示しないと、別の環境で文字化けや例外の原因になる

## まとめ

パスは文字列ではなく`Path`として組み立て・分解・差し替える。読み書きと検索もメソッドに寄せ、`encoding`の明示と「結果を受け取る」ことだけ守れば、パス操作の定型ミスを避けられる。
