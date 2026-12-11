---
name: git resetとgit revertの違い
category: IT知識
subcategory: バージョン管理
summary: resetは履歴を巻き戻し、revertは「打ち消す変更」を新しいコミットとして追加する。共有したブランチでは、revertを使う。
claim: "resetは履歴を書き換え、revertは履歴を残したまま打ち消す。"
operationSteps:
  - label: 取り消したいコミットを確認する
    note: "git log で、対象のコミットを確認する"
  - label: まだ共有していないなら reset を使える
    note: "ローカルだけのコミットは、git reset でブランチの位置を戻せる(履歴が書き換わる)"
  - label: 共有済みなら revert を使う
    note: "git revert は、変更を打ち消す新しいコミットを追加する。履歴は書き換わらない"
  - label: 結果を確認する
    note: "git log と git status で、履歴と作業ツリーの状態を確かめる"
  - label: 共有ブランチに push する
    note: revertなら、通常のpushで共有できる。resetした履歴は、強制pushが必要になり、他の人に影響する
quiz:
  - question: "すでに他の人と共有したブランチで、コミットを取り消す方法として安全なのはどれか"
    choices:
      - "git reset して強制 push する"
      - "git revert で打ち消すコミットを追加する"
      - "リポジトリを削除して作り直す"
    answer: 1
    explanation: "revertは履歴を書き換えず、他の人の履歴と食い違わない。"
visual:
  kind: compare
  question: 共有したコミットを取り消すなら、resetとrevertのどちら?
  legend:
    - key: commit
      label: 履歴に残るコミット
      tone: blue
      mark: C
  columns:
    - id: reset
      label: git reset
      tag: 履歴を巻き戻す
      tone: amber
      units:
        count: 5
        cols: 5
        label: コミットの並び
    - id: revert
      label: git revert
      tag: 打ち消しを追加
      tone: green
      units:
        count: 5
        cols: 5
        label: コミットの並び
  steps:
    - short: 対象確認
      cells:
        reset:
          lit: 4
          text: 4つ目を取り消したい
        revert:
          lit: 4
          text: 4つ目を取り消したい
      verdict: git logで対象を確認する。履歴には4つのコミットがある
    - short: 未共有ならreset
      cells:
        reset:
          lit: 3
          mark: good
          text: 位置を戻して3つに
          note: 履歴が書き換わる
        revert:
          lit: 4
          mark: fair
          text: こちらでも消せる
      verdict: ○ まだ共有していないローカルだけなら、resetで巻き戻してよい
    - short: 共有済みならrevert
      cells:
        reset:
          lit: 3
          mark: poor
          text: 他人の履歴と食い違う
        revert:
          lit: 5
          mark: good
          text: 打ち消しが5つ目に付く
      verdict: ○ 共有済みならrevert。履歴は残り、変更だけが打ち消される
    - short: 結果確認
      cells:
        reset:
          lit: 3
          text: logとstatusで確認
        revert:
          lit: 5
          text: logとstatusで確認
      verdict: どちらもgit logとgit statusで、履歴と作業ツリーを確かめる
    - short: push
      cells:
        reset:
          lit: 3
          mark: poor
          text: 強制pushが必要
        revert:
          lit: 5
          mark: good
          text: 通常のpushで共有
      verdict: revertなら通常のpushで済む。resetした履歴の共有は他の人に影響する
  summary:
    columns:
      - reset
      - revert
    rows:
      - label: 履歴
        cells:
          - 書き換わる
          - 残る
      - label: 向く場面
        cells:
          - ○ 未共有のローカル
          - ○ 共有済みブランチ
tips:
  - reset --hardの前にgit statusで、消える未コミット変更が無いか確かめるとよい。
  - コミットだけ取り消して変更を残したいときは、--softや--mixedを選ぶと作業を失わない。
  - 消しすぎたときはgit reflogで戻れることが多いので、慌てて作り直さないとよい。
---

## 概要

コミットを取り消す方法は2つある。**git reset**は、ブランチの位置を過去のコミットに戻すことで、履歴そのものを書き換える。**git revert**は、指定したコミットの変更を打ち消す**新しいコミット**を追加するので、履歴は残る。

## 基礎文法

| コマンド | 履歴 | 向く場面 |
| --- | --- | --- |
| `git reset` | 書き換わる(コミットが消えたように見える) | まだ共有していないローカルのコミット |
| `git revert` | そのまま残る(打ち消しのコミットが増える) | すでに共有したブランチ |

resetには、作業ツリーとステージの扱いが変わるモードがある。

| オプション | 意味 |
| --- | --- |
| `--soft` | コミットだけ戻す(変更はステージに残る) |
| `--mixed`(既定) | コミットとステージを戻す(変更は作業ツリーに残る) |
| `--hard` | 作業ツリーの変更も破棄する(未保存の変更が失われる) |

## つまずきやすい点

- `git reset --hard` は、コミットしていない変更も消える。実行前に、変更を保存してあるかを確認する
- 共有したブランチでresetすると、他の人の履歴と食い違い、強制pushが必要になる。共有後は、revertを使う
- 消えたように見えるコミットも、`git reflog` でしばらくは探して戻せることが多い

## 実装例(コード)

```bash
# 直前のコミットを、履歴を残したまま打ち消す
git revert HEAD

# ローカルだけの直前のコミットを取り消す(変更は作業ツリーに残す)
git reset --mixed HEAD~1
```
