---
name: "シェルのワイルドカード展開(グロブ)の基礎"
category: IT知識
subcategory: "Linux・シェル操作"
summary: "*.txtのようなパターンは、コマンドが受け取る前にシェルが一致するファイル名の一覧へ展開する。コマンド自身はパターンを見ていない、という点が要点。"
operationSteps:
  - label: "パターンを含むコマンドを入力する"
    menuPath: "ls *.txt"
  - label: "シェルが一致する名前を探す"
  - label: "一致しないファイルは含まれない"
  - label: "展開後の引数でコマンドが実行される" 
visual:
  kind: zones
  question: "ls *.txt のとき、ls が受け取る引数は何?"
  legend:
    - { key: pattern, label: "パターン", tone: amber, mark: "*" }
    - { key: matched, label: "パターンに一致", tone: green, mark: "合" }
    - { key: excluded, label: "一致しない", tone: gray, mark: "×" }
  zones:
    - { id: dir, label: "ディレクトリ", note: "ファイル置き場" }
    - { id: match, label: "シェルの照合", note: "*.txtと比べる" }
    - { id: args, label: "lsの引数", note: "コマンドへ渡る" }
  items:
    - { id: a, label: "a.txt" }
    - { id: b, label: "b.txt" }
    - { id: c, label: "c.log" }
    - { id: d, label: "d.md" }
    - { id: pat, label: "*.txt" }
  steps:
    - place: { a: dir, b: dir, c: dir, d: dir, pat: match }
      state: { pat: pattern }
      highlight: [pat]
      verdict: "入力されたのはパターン*.txt。まだlsは実行されていない"
    - place: { a: match, b: match }
      state: { a: matched, b: matched }
      highlight: [a, b, pat]
      verdict: ".txtで終わるa.txtとb.txtが照合の場所へ集まる"
    - state: { c: excluded, d: excluded }
      highlight: [c, d]
      verdict: "c.logとd.mdは一致しないので、ディレクトリに残る"
    - place: { a: args, b: args, pat: null }
      highlight: [a, b]
      verdict: "○ lsが受け取るのはa.txtとb.txt。パターン自体は渡らない"
  summary: "展開するのはシェル。コマンドは展開後のファイル名一覧だけを受け取る。"
tips:
  - "echo *.txtと打つと、シェルが展開した結果をechoの出力で確認できる"
  - "パターンに一致がない場合の挙動はシェル設定で変わるため、スクリプトでは注意する"
  - "ドットで始まる隠しファイルは、通常*には一致しない"
---

## 概要

シェルでは `*.txt` や `data?.csv` のようなパターン(グロブ)を書くと、コマンドが実行される前にシェルがカレントディレクトリ等から一致するファイル名を探し、引数をその一覧へ置き換える。コマンド自身はパターンを見ておらず、展開後の名前だけを受け取る。

## 基礎文法

```bash
ls *.txt        # .txtで終わるファイルの一覧
ls data?.csv    # ?は任意の1文字。data1.csvやdataA.csvに一致
ls [ab]*.txt    # aかbで始まる.txtファイル
echo *.txt      # 展開結果の確認だけに使える
```

- `*`: 空文字を含む任意の文字列(ただしパス区切りの`/`はまたがない)
- `?`: パス区切り等を除く任意の1文字
- `[...]`: 括弧内のいずれか1文字

## つまずきやすい点

- 展開するのはシェルなので、パターンを引用符で囲むと展開されず、文字列そのものが引数になる。`find -name "*.txt"` で引用符が必要なのは、パターンをfind側に渡したいため
- 一致するファイルがない場合、bashの既定ではパターン文字列がそのまま引数になる。存在しないファイル名としてエラーになる原因の1つ
- ドットで始まる隠しファイルは通常 `*` に一致しない。`.*` のように明示する必要がある
- 展開結果にスペースを含むファイル名があっても、1つの引数として正しく渡る。変数展開の分割とは挙動が違う

## 操作例

```bash
mkdir -p globtest && cd globtest
touch a.txt b.txt c.log
echo *.txt   # a.txt b.txt と表示される
ls *.txt     # 同じ2ファイルが対象になる
```

まず `echo` で展開結果を見てから、同じパターンを削除や移動のコマンドに使うと事故を防げる。
