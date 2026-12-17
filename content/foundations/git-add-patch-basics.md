---
name: git add -pの基礎(ハンク単位のステージング)
category: IT知識
subcategory: バージョン管理
summary: 1ファイル内の変更をハンク(塊)ごとに選び、関係のある変更だけをステージしてコミットを分ける操作。
operationSteps:
  - label: 1ファイルに2種類の変更がある
    note: 機能修正と無関係な整形が混ざっている
  - label: git add -pを実行する
    note: ハンクごとにy/nを聞かれる
  - label: 必要なハンクにyと答える
    note: その塊だけがステージされる
  - label: 不要なハンクにnと答える
    note: 作業ツリーに未ステージで残る
  - label: ステージ分だけコミットする
    note: 残りは次のコミットに回せる
visual:
  kind: zones
  question: 同じファイルの2つの変更は、どうやって別々にコミットできる?
  legend:
    - { key: edited, label: 未ステージ, tone: amber, mark: M }
    - { key: staged, label: ステージ済み, tone: blue, mark: S }
    - { key: committed, label: コミット済み, tone: green, mark: 済 }
  zones:
    - { id: work, label: 作業ツリー, note: f.txtの未ステージの差分 }
    - { id: stage, label: ステージ, note: 次のコミットに入る分 }
    - { id: commit, label: コミット, note: 記録された分 }
  items:
    - { id: fix, label: "機能修正(1行目)" }
    - { id: fmt, label: "整形のみ(10行目)" }
  steps:
    - short: 混在
      place: { fix: work, fmt: work }
      state: { fix: edited, fmt: edited }
      zoneFocus: [work]
      verdict: 同じf.txtに目的の違う変更が2か所ある
    - short: add -p
      highlight: [fix, fmt]
      callout: { value: "y / n", label: ハンクごとに質問 }
      verdict: git add -pはファイル全体ではなくハンクごとに質問する
    - short: y
      place: { fix: stage }
      state: { fix: staged }
      highlight: [fix]
      verdict: ○ 1行目のハンクにyと答えると、その塊だけステージされる
    - short: n
      highlight: [fmt]
      zoneFocus: [work]
      verdict: 10行目のハンクにnと答えると、整形は作業ツリーの差分として残る
    - short: コミット
      place: { fix: commit }
      state: { fix: committed }
      highlight: [fix, fmt]
      verdict: ○ 機能修正だけがコミットされ、整形は次のコミットに分けられる
  summary: add -pは変更の塊ごとに選ぶ。コミットの意味を1つに保つための道具。
tips:
  - 質問への答えはy(入れる)/n(入れない)/q(終了)/s(さらに分割)が基本
  - ステージ内容はgit diff --cached、残りはgit diffで分けて確認できる
  - 近すぎる変更は1ハンクにまとまる。sで分割できない場合はeで手編集もできる
---

## 概要

`git add <ファイル>` はファイル全体をステージするが、`git add -p` は変更の塊(ハンク)ごとに「ステージするか」を質問する。1つのファイルに機能修正と整形のような無関係な変更が混ざったとき、意味のある単位でコミットを分けるために使う。[ステージングエリア](/foundations/git-staging-area-basics)の「入れるかどうか」を、ファイルより細かい粒度で選ぶ操作である。

## 仕組み

```bash
git add -p f.txt
# ハンクが表示され、Stage this hunk [y,n,q,a,d,...]? と聞かれる
# 1行目の変更に y、10行目の変更に n と答える

git diff --cached   # ステージされた分(1行目だけ)
git diff            # 残っている分(10行目だけ)
git commit -m "機能修正"
```

主な答えは `y`(このハンクを入れる)、`n`(入れない)、`q`(ここで終了)、`a`(このハンクと残り全部入れる)、`d`(このハンクと残り全部入れない)、`s`(ハンクをさらに分割する)である。ハンクは変更箇所の近さで自動的に区切られるため、離れた変更ほど分けやすい。

## つまずきやすい点

- 変更箇所が近いと1つのハンクにまとまり、`s` でも分割できないことがある。その場合は `e` で差分を手編集するか、変更自体を分けて書き直す
- ステージしたハンクと残したハンクが互いに依存していると、コミット単体では動かない中間状態になる。コミット後にテストが通るか確認する
- 新規ファイル(未追跡)は `add -p` の対象にならない。先に `git add -N` で意図だけ登録する方法がある

## よくある誤解

「コミットはファイル単位でしか分けられない」わけではない。ステージングは変更の塊単位で選べるため、同じファイルでも目的別にコミットできる。

## まとめ

add -pでハンクごとに y/n を選び、`git diff --cached` で確認してからコミットする。1コミット1目的を保つための基本操作である。
