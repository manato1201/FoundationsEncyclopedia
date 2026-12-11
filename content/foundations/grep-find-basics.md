---
name: grepとfindの基礎
category: IT知識
subcategory: Linux・シェル操作
summary: grepは「ファイルの中身」から、findは「ファイル名や条件」から、目的のものを探すコマンド。
claim: "中身を探すならgrep、ファイルを探すならfind。"
operationSteps:
  - label: 何を探すかを決める
    note: 文字列(中身)を探すのか、ファイル(名前・種類・更新日)を探すのかを分ける
  - label: ファイルを探すならfindを使う
    note: "例: find . -name \"*.md\" で、名前が .md で終わるファイルを探す"
  - label: 中身を探すならgrepを使う
    note: "例: grep -rn \"TODO\" src で、srcの下のファイルから TODO を含む行を探す"
  - label: 結果を絞り込む
    note: パイプでつないで、さらに別のコマンドで絞り込める
  - label: 見つかった場所を確認する
    note: ファイル名と行番号を手がかりに、該当の箇所を開く
quiz:
  - question: "ファイルの中身から、特定の文字列を含む行を探すコマンドはどれか"
    choices:
      - "find"
      - "grep"
      - "ls"
    answer: 1
    explanation: "grepはファイルの内容を検索する。findはファイルを名前や条件で探す。"
visual:
  columns:
    - id: grep
      label: grep(中身)
      tag: CONTENT
      tone: green
      units:
        cols: 4
        count: 12
        label: ファイルの中の行
    - id: find
      label: find(ファイル)
      tag: FILES
      tone: blue
      units:
        cols: 4
        count: 12
        label: フォルダの中のファイル
  kind: compare
  question: 「TODO を含む行」と「.md ファイル」は、どちらで探す?
  steps:
    - cells:
        find:
          lit: 0
          text: ファイル自体を探すならこちら
        grep:
          lit: 0
          text: 文字列を探すならこちら
      short: 何を探すか
      verdict: 中身(文字列)か、ファイル(名前・種類・更新日)かで道具が分かれる
    - cells:
        find:
          lit: 4
          mark: good
          note: .md で終わる4ファイル
          order: diagonal
          text: find . -name "*.md"
        grep:
          lit: 0
          text: 中身は見ない
      short: findで探す
      verdict: ○ find は名前の条件でファイルを拾う。中身は開かない
    - cells:
        find:
          lit: 4
          order: all
          text: 対象はファイルのまま
        grep:
          lit: 3
          mark: good
          note: TODO を含む3行+行番号
          order: row
          text: grep -rn "TODO" src
      short: grepで探す
      verdict: ○ grep は行の中身を見て、-n で行番号まで出す
    - cells:
        find:
          lit: 2
          order: row
          text: .md のうち該当だけ
        grep:
          lit: 1
          note: find の結果を xargs で渡す
          order: row
          text: パイプでさらに絞る
      short: 絞り込む
      verdict: find で絞ったファイルへ grep をかける組み合わせが効く
    - cells:
        find:
          lit: 1
          order: all
          text: 該当ファイルが1つに定まる
        grep:
          lit: 1
          mark: good
          order: all
          text: ファイル名:行番号で開く
      short: 場所を確認
      verdict: ○ ファイル名と行番号を手がかりに、該当箇所を直接開ける
  summary: 中身を探すなら grep、ファイルを探すなら find。find で対象を絞ってから grep する組み合わせも定番。
tips:
  - 検索が遅いときは node_modules など巨大なフォルダを除外してから探すとよい
  - 記号そのものを探すときは grep -F を付けると、正規表現として解釈されずに済む
  - ワイルドカードは引用符で囲むと、シェルに展開されず find へそのまま渡る
---

## 概要

大量のファイルから目的のものを探すとき、2つのコマンドを使い分ける。**grep**はファイルの中身(文字列)を検索し、**find**はファイルそのものを、名前・種類・更新日などの条件で探す。

## 基礎文法

| コマンド | 探す対象 | 例 |
| --- | --- | --- |
| grep | ファイルの中身 | `grep -rn "TODO" src` |
| find | ファイル(名前・条件) | `find . -name "*.md"` |

grepのよく使うオプション:

| オプション | 意味 |
| --- | --- |
| -r | フォルダの下を再帰的に探す |
| -n | 行番号を表示する |
| -i | 大文字と小文字を区別しない |

## つまずきやすい点

- ワイルドカード(`*.md`)は、シェルに展開されないよう、引用符で囲むと意図どおりに動く
- grepの検索語は、正規表現として扱われる。記号(`.` や `*`)をそのまま探したいときは、`-F`を付けるか、エスケープする
- 巨大なフォルダ(`node_modules` など)を検索すると遅い。除外する指定を付けるか、最初から対象のフォルダを絞る

## 実装例(コード)

```bash
# 拡張子が .md のファイルのうち、「ステップ」を含む行を探す
find . -name "*.md" -print0 | xargs -0 grep -n "ステップ"
```
