---
name: マージコンフリクトの解決
category: IT知識
subcategory: バージョン管理
masteryBadge: next
summary: 同じ箇所を異なる形で変更した2つの履歴を統合しようとした際に発生する、Gitが自動解決できない状態。
operationSteps:
  - label: mergeまたはrebaseを実行する
  - label: 競合箇所にマーカーが挿入される
    menuPath: "<<<<<<< / ======= / >>>>>>>"
  - label: マーカーを見て正しい内容に編集する
    note: マーカー自体も削除する
  - label: 解決を確定する
    menuPath: "git add <ファイル> && git commit"
visual:
  kind: trace
  language: text
  question: <<<<<<< のマーカーが出たファイルは、どう直す?
  code: |-
    const title =
    <<<<<<< HEAD
      "ログイン";
    =======
      "サインイン";
    >>>>>>> feature-branch
  vars:
    - id: state
      label: ファイルの状態
    - id: head
      label: HEAD側(自分)
    - id: feat
      label: feature側(相手)
    - id: keep
      label: 残す内容
  steps:
    - short: merge実行
      line: 1
      set:
        state: 競合が発生
      verdict: mergeすると、同じ行を両方で変えていたためGitが自動で決められない
    - short: マーカー挿入
      line: 2
      set:
        head: '"ログイン"'
        feat: '"サインイン"'
      verdict: <<<<<<< HEADから>>>>>>>の間に、自分側と相手側の両方が並ぶ
    - short: 編集
      line: 3
      set:
        keep: '"ログイン"(意図を確認して採用)'
        state: マーカーを消して1つに
      verdict: 残す内容を決めて書き換え、マーカー自体も全部削除する
    - short: 確定
      set:
        state: 解決済みとして記録
      output: git add title.js && git commit
      verdict: ○ git addで解決済みにし、commitで統合が完了する
  summary: マーカーの間が競合箇所。内容を1つに決め、マーカーを消してaddするまでが解決。
tips:
  - コミット前にgit diff --stagedで、<<<<<<<が残っていないか確かめる習慣が混入を防ぐ。
  - 自分側か相手側かを機械的に選ばず、周辺コードを読んで両方の意図を汲むとよい。
  - 競合が頻発するなら、ブランチを短くしてmainをこまめに取り込む運用に変えるとよい。
---

## 概要

マージコンフリクト(競合)は、`merge`や`rebase`の際に、同じファイルの同じ箇所が両方の履歴で異なる形に変更されており、Gitが「どちらを採用すべきか」を自動的に判断できない状態。人間が手動でどちらを残す(または両方を組み合わせる)かを決める必要がある。

## 基礎文法

コンフリクトが起きたファイルには、以下のようなマーカーが挿入される:

```
<<<<<<< HEAD
現在のブランチ(自分側)の内容
=======
マージしようとしている側の内容
>>>>>>> feature-branch
```

解決の手順:

1. コンフリクトしたファイルを開き、マーカーを確認する
2. 残したい内容に書き換え、マーカー自体を削除する
3. `git add <ファイル>`でコンフリクト解決済みとしてマークする
4. `git commit`(mergeの場合)または`git rebase --continue`(rebaseの場合)で続行する

## つまずきやすい点

- マーカーの削除を忘れてそのままコミットしてしまうと、`<<<<<<<`のような文字列がコードやコンテンツにそのまま残ってしまう。コミット前に差分(`git diff --staged`)を確認する習慣が有効
- 「自分の変更を優先」「相手の変更を優先」を機械的に選ぶだけでなく、両方の意図を汲んで統合すべき場面が多い。特にロジックの変更が絡むコンフリクトは、周辺のコードを読んで意味を理解した上で解決する必要がある
- 頻繁にコンフリクトが起きるのは、同じファイルを長期間触り続ける複数のブランチが並行して存在している兆候であることが多い。ブランチのライフサイクルを短くする、こまめに`main`を取り込むといった運用面の対策も有効

## 実装例(コード)

```bash
# マージ中断してやり直したい場合
git merge --abort

# rebase中断してやり直したい場合
git rebase --abort
```
