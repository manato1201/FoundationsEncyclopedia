---
name: Gitのブランチ操作(checkout -b → commit → merge)
category: IT知識
subcategory: バージョン管理
masteryBadge: done
summary: 機能追加のたびにブランチを切り、変更を積み重ねてから本流に統合する基本ワークフロー。
operationSteps:
  - label: mainからブランチを作る
    note: git checkout -b feature/add-login で、mainから分岐して移動する
  - label: ファイルを編集してaddする
    note: ログイン画面のファイルを書き、git add . でステージに入れる
  - label: ブランチにコミットする
    note: 変更をfeatureブランチの履歴に記録する。mainはまだ変わらない
  - label: mainへ戻る
    note: git checkout main で本流に戻る。featureの変更はまだ入っていない
  - label: mergeで統合する
    note: git merge --no-ff feature/add-login で、マージコミットを作って変更をmainに取り込む
visual:
  kind: graph
  directed: true
  question: featureブランチの変更は、mainにどう入る?
  legend:
    - key: main
      label: mainのコミット
      tone: blue
      mark: M
    - key: feature
      label: featureのコミット
      tone: amber
      mark: F
    - key: merged
      label: マージコミット
      tone: green
      mark: ✓
  nodes:
    - id: m1
      label: 初期
      x: 12
      'y': 30
    - id: m2
      label: 土台
      x: 38
      'y': 30
    - id: f1
      label: 画面
      x: 62
      'y': 72
      hidden: true
    - id: f2
      label: 認証
      x: 82
      'y': 72
      hidden: true
    - id: m3
      label: 統合
      x: 88
      'y': 30
      hidden: true
  edges:
    - from: m1
      to: m2
    - from: m2
      to: f1
      hidden: true
    - from: f1
      to: f2
      hidden: true
    - from: m2
      to: m3
      hidden: true
    - from: f2
      to: m3
      hidden: true
  steps:
    - short: 分岐
      nodes:
        m1: main
        m2: main
      notes:
        m2: feature/add-login を作成
      focus:
        - m2
      verdict: mainの「土台」からfeature/add-loginを切る。main自体は動かない
    - short: 編集とadd
      notes:
        m2: 編集+add(未コミット)
      focus:
        - m2
      verdict: ファイルを編集してaddしても、まだコミットは増えていない
    - short: コミット
      nodes:
        f1: feature
        f2: feature
      edges:
        m2>f1: feature
        f1>f2: feature
      notes:
        m2: mainはここ
        f2: ログイン画面を追加
      focus:
        - f2
      verdict: 「画面」「認証」の2コミットがfeature側にだけ積まれる
    - short: mainへ戻る
      focus:
        - m2
      verdict: git checkout main。mainは「土台」のままで、ログイン機能は入っていない
    - short: merge
      nodes:
        m3: merged
      edges:
        m2>m3: merged
        f2>m3: merged
      notes:
        m3: mainの先端
      focus:
        - m3
      verdict: ○ --no-ffでマージコミット「統合」を作り、featureの履歴を残したままmainが進む
  summary: ブランチで並行作業し、完成したらmergeで本流へ。mainを直接触らないのが基本形。
tips:
  - 作業を始める前にgit branch --show-currentで、いまmainにいないか確かめる習慣が事故を防ぐ。
  - 同じ箇所を両方で触るとコンフリクトになるので、長引くブランチはmainをこまめに取り込むとよい。
  - mergeは履歴を残しrebaseは積み直す。共有ブランチでは履歴を書き換えるrebaseを避けるとよい。
---

## 概要

Gitでの開発では、`main`ブランチを直接変更するのではなく、機能ごとに新しいブランチを作成(`checkout -b`)してそこで変更・コミットを重ね、完成したら`main`へ統合(`merge`)するのが基本的なワークフロー。これにより、複数の変更を並行して進めても互いに干渉しにくくなる。

## 基礎文法

```bash
git checkout -b feature/add-login   # mainから分岐した新しいブランチを作成して移動
# ... ファイルを編集 ...
git add .
git commit -m "ログイン画面を追加"    # 変更をブランチに記録
git checkout main
git merge --no-ff feature/add-login  # マージコミットを作ってmainに統合(付けないとfast-forwardになる)
```

## つまずきやすい点

- `merge`はfeatureブランチの変更履歴をそのまま残す(マージコミットが作られることが多い)のに対し、`rebase`は履歴を書き換えてmainの先端に積み直す。両者の違いを理解せずに使うと、共有ブランチの履歴を壊してしまうことがある
- マージ時に同じ箇所を両方のブランチで変更していると「コンフリクト」が発生し、手動で解決する必要がある
- ブランチを作らずに`main`で直接作業を進めてしまうと、複数の変更が同時に走った際に取り消し・切り分けが困難になる

## 実装例(コード)

このエントリはCSSステップアニメーション(ブランチ作成→変更→コミット→マージの4ステップ)で可視化されています。詳細ページの可視化ペインを参照してください。
