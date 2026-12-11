---
name: "Vimの基礎(モードと最小の操作)"
category: IT知識
subcategory: "Linux・シェル操作"
summary: "ターミナルで使えるエディタ。入力するモードと、コマンドを入れるモードが分かれている。開く・書く・保存して終了するまでを覚える。"
claim: "Vim は、文字を打つモード(挿入)と、コマンドを打つモード(ノーマル)を切り替えて使う。"
operationSteps:
  - label: "ファイルを開く"
    note: "`vim memo.txt` で開く。最初はノーマルモードで、キーを押しても文字は入力されない"
  - label: "iで挿入モードに入る"
    note: "i を押すと、カーソルの位置から文字を入力できる(画面下に INSERT と表示される)"
  - label: "Escでノーマルモードへ戻る"
    note: "入力が終わったら Esc。移動・削除・コピーなどの編集は、ノーマルモードで行う"
  - label: "コマンドで保存する"
    note: "`:w` と入力して Enter を押すと、ファイルを保存する"
  - label: "コマンドで終了する"
    note: "`:q` で終了、`:wq` で保存して終了、`:q!` で保存せずに終了する"
quiz:
  - question: "Vim に入って、文字が入力できないとき、まず何を押すべきか"
    choices:
      - "i(挿入モードに入る)"
      - "Ctrl+C"
      - "Enter"
    answer: 0
    explanation: "起動直後はノーマルモード。i などで挿入モードに入ってから、文字を入力する。"
visual:
  columns:
    - id: normal
      label: ノーマル
      tag: NORMAL
      tone: blue
      units:
        cols: 3
        count: 6
        label: キーの役割
    - id: insert
      label: 挿入
      tag: INSERT
      tone: green
      units:
        cols: 3
        count: 6
        label: キーの役割
    - id: visual
      label: ビジュアル
      tag: VISUAL
      tone: violet
      units:
        cols: 3
        count: 6
        label: キーの役割
    - id: cmdline
      label: コマンドライン
      tag: COMMAND
      tone: amber
      units:
        cols: 3
        count: 6
        label: キーの役割
  kind: compare
  question: 同じキーでも、モードで何が起きるか変わる?
  steps:
    - cells:
        cmdline:
          lit: 0
          text: まだ入っていない
        insert:
          lit: 0
          text: まだ入っていない
        normal:
          lit: 6
          mark: fair
          note: キーを押しても文字は入らない
          order: all
          text: vim memo.txt 直後はここ
        visual:
          lit: 0
          text: まだ入っていない
      short: ファイルを開く
      verdict: 起動直後はノーマルモード。文字が入らないのは故障ではない
    - cells:
        cmdline:
          lit: 0
          text: ': で入る'
        insert:
          lit: 6
          mark: good
          note: 画面下に INSERT 表示
          order: row
          text: hello と入力できる
        normal:
          lit: 0
          text: i で離れる
        visual:
          lit: 0
          text: v で入る
      short: iで挿入
      verdict: ○ i を押すと挿入モード。カーソル位置から文字を入力できる
    - cells:
        cmdline:
          lit: 0
          text: ': で入る'
        insert:
          lit: 0
          text: Esc で離れる
        normal:
          lit: 6
          mark: good
          note: yy コピー、p 貼り付け、u 戻す
          order: all
          text: h j k l 移動、dd 削除
        visual:
          lit: 2
          order: row
          text: v で範囲を選べる
      short: Escで戻る
      verdict: ○ Esc でノーマルへ。移動・削除・コピーはこちらで行う
    - cells:
        cmdline:
          lit: 3
          mark: good
          order: row
          text: ':w + Enter で保存'
        insert:
          lit: 0
          text: 入力は終わり
        normal:
          lit: 0
          text: ': を押して移る'
        visual:
          lit: 0
          text: 選択は終わり
      short: ':wで保存'
      verdict: ': を押すとコマンドライン。:w で保存する'
    - cells:
        cmdline:
          lit: 6
          mark: good
          note: ':q! は保存せず終了'
          order: all
          text: ':wq 保存して終了'
        insert:
          lit: 0
          text: '-'
        normal:
          lit: 0
          text: 終了の起点
        visual:
          lit: 0
          text: '-'
      short: ':wqで終了'
      verdict: ○ :wq で保存して終了。変更があると :q は断られる
  summary: Vim はモードでキーの意味が変わる。i で挿入、Esc でノーマル、:w で保存、:wq で保存して終了が最小の流れ。
tips:
  - 終了できないときは Esc を押してから :q! か :wq を打つと、必ず抜けられる
  - ノーマルモードのキーが効かないときは、IME がオンになっていないか確かめるとよい
  - 練習は vimtutor で行うと、モードの切り替えを手で覚えられる
---

## 概要

Vim(ヴィム)は、サーバーに接続したときなど、ターミナルだけの環境でよく使われるテキストエディタ。多くのLinuxに入っている`vi`と互換性があり、SSH([SSHの基礎](/foundations/ssh-basics))で入ったサーバーで、設定ファイルを直すのに役立つ。特徴は**モード**があること。キーの意味が、いまのモードで変わる。

## 基礎文法

| モード | 入り方 | できること |
| --- | --- | --- |
| ノーマル | 起動時、または Esc | 移動・削除・コピー・コマンド |
| 挿入 | i(カーソル前)・a(後)・o(下に新しい行) | 文字の入力 |
| ビジュアル | v | 範囲を選ぶ |
| コマンドライン | `:` | 保存・終了・検索置換 |

- 移動(ノーマル): `h`(左)`j`(下)`k`(上)`l`(右)。矢印キーも使える
- 編集(ノーマル): `dd`(1行削除)・`yy`(1行コピー)・`p`(貼り付け)・`u`(元に戻す)
- 検索: `/語` で検索、`n` で次の候補

## つまずきやすい点

- 「終了できない」が最初の壁。`Esc`を押してノーマルモードに戻り、`:q!`(破棄して終了)か`:wq`(保存して終了)を入力する
- 変更があると、`:q`は断られる。保存するか、`:q!`で破棄するかを選ぶ
- 日本語の入力方式(IME)がオンのままだと、ノーマルモードのキーが効かない。Escで戻ったときは、IMEをオフにする
- 読み取り専用のファイルや、権限のないファイルは、保存できない。`sudo`を付けて開き直す必要があることがある([ファイルパーミッション](/foundations/linux-file-permissions))

## 実装例(コード)

```bash
vim memo.txt
# i を押す → 「hello」と入力 → Esc → :wq と入力して Enter
cat memo.txt        # hello

vim +10 memo.txt    # 10 行目にカーソルを置いて開く
vimtutor            # 付属の練習用チュートリアル(入っていれば)
```
